import {
  meshVertex,
  meshFragment,
  squareVertex,
  squareFragment,
} from "./shaders";
import { palette } from "../palette";
import { match } from "./match";
import type { Camera, Mesh } from "./mesh";

export type Pose = {
  index: number;
  rig?: number;
  turn: number;
  // Drag from the reader, on top of the chapter’s own turn.
  spin?: number;
  size: number;
  yaw: number;
  pitch: number;
  time: number;
  action: number;
  motion: boolean;
  columns: number;
  entrance: number;
};

export function gpu(
  gl: WebGL2RenderingContext,
  scenes: readonly (Camera & { build: () => Mesh })[],
) {
  const dispose: (() => void)[] = [];
  function program(vertex: string, fragment: string, capture = false) {
    const p = gl.createProgram()!;
    dispose.push(() => gl.deleteProgram(p));
    for (const [kind, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(kind)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
        throw Error(gl.getShaderInfoLog(shader) ?? "Shader failed");
      gl.attachShader(p, shader);
      gl.deleteShader(shader);
    }
    if (capture)
      gl.transformFeedbackVaryings(
        p,
        ["positionAndSize"],
        gl.INTERLEAVED_ATTRIBS,
      );
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS))
      throw Error(gl.getProgramInfoLog(p) ?? "WebGL link failed");
    return p;
  }
  function buffer() {
    const handle = gl.createBuffer()!;
    dispose.push(() => gl.deleteBuffer(handle));
    return handle;
  }
  function array() {
    const vao = gl.createVertexArray()!;
    dispose.push(() => gl.deleteVertexArray(vao));
    gl.bindVertexArray(vao);
    return vao;
  }
  function attribute(
    location: number,
    data: WebGLBuffer,
    stride = 0,
    offset = 0,
  ) {
    gl.bindBuffer(gl.ARRAY_BUFFER, data);
    gl.vertexAttribPointer(location, 4, gl.FLOAT, false, stride, offset);
    gl.enableVertexAttribArray(location);
  }

  const mesh = program(meshVertex, meshFragment);
  const lattice = program(squareVertex, squareFragment, true);
  function upload(index: number) {
    const model = scenes[index]!.build(),
      kept = dispose.length,
      vao = array();
    const vertices = buffer();
    for (const [i, data, values] of [
      [0, vertices, model.vertices],
      [1, buffer(), model.joints],
    ] as const) {
      attribute(i, data);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(values), gl.STATIC_DRAW);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffer());
    gl.bufferData(
      gl.ELEMENT_ARRAY_BUFFER,
      new Uint16Array(model.triangles),
      gl.STATIC_DRAW,
    );
    // Collect this model’s buffers so it can be replaced on its own.
    const owned = dispose.splice(kept);
    return {
      vao,
      vertices,
      count: model.triangles.length,
      clear: () => owned.forEach((f) => f()),
    };
  }
  // A long project list shares one context. Upload each mesh on first use.
  const models: (ReturnType<typeof upload> | undefined)[] = [];
  dispose.push(() => models.forEach((model) => model?.clear()));
  // Build a scene again the next time it is drawn.
  function forget(index: number) {
    models[index]?.clear();
    models[index] = undefined;
  }
  // Toys move on the CPU, a few thousand vertices at a time.
  function move(index: number, vertices: Float32Array) {
    const model = (models[index] ??= upload(index));
    gl.bindBuffer(gl.ARRAY_BUFFER, model.vertices);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.DYNAMIC_DRAW);
  }
  const particles = array(),
    pairs = buffer();
  attribute(0, pairs, 32);
  attribute(1, pairs, 32, 16);
  gl.bindVertexArray(null);
  const saved = buffer();
  const target = gl.createFramebuffer()!,
    depth = gl.createRenderbuffer()!,
    surface = gl.createTexture()!;
  dispose.push(() => {
    gl.deleteFramebuffer(target);
    gl.deleteTexture(surface);
    gl.deleteRenderbuffer(depth);
  });
  let columns = 0,
    count = 0,
    capacity = 0;
  const meshLocation = (name: string) => gl.getUniformLocation(mesh, name);
  const dotLocation = (name: string) => gl.getUniformLocation(lattice, name);
  const camera = meshLocation("camera"),
    framing = meshLocation("framing"),
    time = meshLocation("clock"),
    motion = meshLocation("motion"),
    action = meshLocation("action"),
    scene = meshLocation("scene");
  const foreground = dotLocation("foreground"),
    size = dotLocation("size"),
    pixels = dotLocation("pixels"),
    pitch = dotLocation("columns"),
    progress = dotLocation("progress"),
    entrance = dotLocation("entrance"),
    orbit = dotLocation("orbit");

  function resize(n: number) {
    columns = n;
    const side = n * 3;
    gl.bindTexture(gl.TEXTURE_2D, surface);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RG8,
      side,
      side,
      0,
      gl.RG,
      gl.UNSIGNED_BYTE,
      null,
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      surface,
      0,
    );
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, side, side);
    gl.framebufferRenderbuffer(
      gl.FRAMEBUFFER,
      gl.DEPTH_ATTACHMENT,
      gl.RENDERBUFFER,
      depth,
    );
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
      throw Error("Lattice depth buffer unavailable");
    // A flight can still have the denser source model's point count after
    // a breakpoint change or a live density adjustment.
    if (n * n > capacity) {
      capacity = n * n;
      gl.bindBuffer(gl.TRANSFORM_FEEDBACK_BUFFER, saved);
      gl.bufferData(
        gl.TRANSFORM_FEEDBACK_BUFFER,
        16 * capacity,
        gl.DYNAMIC_READ,
      );
      gl.bindBuffer(gl.TRANSFORM_FEEDBACK_BUFFER, null);
    }
  }

  // Capture the actual rendered 3D positions. Only read them back on a
  // chapter change, including when switching destinations during a flight.
  function points(t: number, silent = false) {
    gl.useProgram(lattice);
    gl.bindVertexArray(t < 0 ? null : particles);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(
      gl.SRC_ALPHA,
      gl.ONE_MINUS_SRC_ALPHA,
      gl.ONE,
      gl.ONE_MINUS_SRC_ALPHA,
    );
    if (silent) gl.enable(gl.RASTERIZER_DISCARD);
    else {
      const colors = palette();
      const bg = colors.background;
      gl.uniform1f(foreground, colors.foreground);
      gl.clearColor(bg, bg, bg, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }
    gl.uniform1f(progress, t);
    gl.uniform1i(pitch, columns);
    gl.uniform1f(pixels, gl.drawingBufferWidth);
    gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, saved);
    gl.beginTransformFeedback(gl.POINTS);
    gl.drawArrays(gl.POINTS, 0, count);
    gl.endTransformFeedback();
    gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, null);
    if (silent) gl.disable(gl.RASTERIZER_DISCARD);
  }

  function pose(p: Pose, silent = false) {
    const model = (models[p.index] ??= upload(p.index)),
      view = scenes[p.index]!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    if (columns !== p.columns) resize(p.columns);
    gl.viewport(0, 0, columns * 3, columns * 3);
    gl.disable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT);
    gl.useProgram(mesh);
    gl.bindVertexArray(model.vao);
    gl.uniform2f(
      camera,
      view.yaw + p.turn + (p.spin ?? 0) + p.yaw * 0.84,
      view.pitch + p.pitch * 0.84,
    );
    gl.uniform3f(
      framing,
      (view.x * 0.001 - 0.5) * Math.cos(p.turn),
      view.y * 0.001 - 0.5,
      view.scale,
    );
    gl.uniform1f(time, p.time);
    gl.uniform1f(action, p.action);
    gl.uniform1i(scene, p.rig ?? p.index);
    gl.uniform1f(motion, p.motion ? 1 : 0);
    gl.drawElements(gl.TRIANGLES, model.count, gl.UNSIGNED_SHORT, 0);
    gl.useProgram(lattice);
    gl.uniform1f(size, p.size);
    gl.uniform1f(entrance, p.entrance);
    gl.uniform2f(orbit, p.yaw * 0.16, p.pitch * 0.16);
    count = columns * columns;
    points(-1, silent);
  }
  function snapshot() {
    const positions = new Float32Array(4 * count);
    gl.bindBuffer(gl.TRANSFORM_FEEDBACK_BUFFER, saved);
    gl.getBufferSubData(gl.TRANSFORM_FEEDBACK_BUFFER, 0, positions);
    gl.bindBuffer(gl.TRANSFORM_FEEDBACK_BUFFER, null);
    return positions;
  }
  function prepare(destination: Pose) {
    const source = snapshot();
    pose(destination, true);
    const data = match(source, snapshot());
    gl.bindBuffer(gl.ARRAY_BUFFER, pairs);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
    count = data.length / 8;
  }
  return {
    pose,
    prepare,
    move,
    forget,
    fly: (t: number) => points(t),
    destroy: () => dispose.forEach((clear) => clear()),
  };
}
