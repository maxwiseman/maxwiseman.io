"use client";

import {
  createContext,
  useLayoutEffect,
  useState,
  type ReactNode,
} from "react";
import { gpu, type Pose } from "../lattice/gpu";
import type { Mesh } from "../lattice/mesh";
import { palette } from "../palette";
import { sample } from "../lattice/sample";
import { cellScale } from "../lattice/entrance";
import { models, type ProjectSlug } from "./models";

const slugs = Object.keys(models) as ProjectSlug[];

// The project layout owns one WebGL context. Each visible figure gets a
// copy of its rendered frame and keeps it while another figure is drawn.
function createStage() {
  const views = slugs.map((slug) => ({ ...models[slug] }));
  const meshes = new Map<number, Mesh>();
  const pose: Pose = {
    index: 0,
    rig: 0,
    yaw: 0,
    pitch: 0,
    turn: 0,
    size: 1,
    action: 0,
    time: 0,
    motion: false,
    columns: 88,
    entrance: 1,
  };
  let buffer: HTMLCanvasElement | undefined;
  let renderer: ReturnType<typeof gpu> | undefined;
  let controller: AbortController | undefined;
  function setup() {
    buffer = document.createElement("canvas");
    const gl = buffer.getContext("webgl2", { antialias: false });
    if (!gl) return;
    renderer = gpu(gl, views);
    controller = new AbortController();
    const { signal } = controller;
    buffer.addEventListener(
      "webglcontextlost",
      (event) => {
        event.preventDefault();
        renderer = undefined;
      },
      { signal },
    );
    buffer.addEventListener(
      "webglcontextrestored",
      () => {
        renderer = gpu(gl, views);
      },
      { signal },
    );
  }
  return {
    draw(
      ctx: CanvasRenderingContext2D,
      slug: ProjectSlug,
      yaw: number,
      pitch: number,
      compact: boolean,
      entrance: number,
    ) {
      const w = ctx.canvas.width;
      if (!buffer) setup();
      pose.columns = compact ? 62 : 88;
      pose.entrance = entrance;
      pose.index = slugs.indexOf(slug);
      const view = views[pose.index]!;
      view.yaw = yaw;
      view.pitch = pitch;
      if (renderer && buffer) {
        if (buffer.width !== w || buffer.height !== w)
          buffer.width = buffer.height = w;
        renderer.pose(pose);
        ctx.drawImage(buffer, 0, 0);
      } else {
        const mesh = meshes.get(pose.index) ?? view.build();
        meshes.set(pose.index, mesh);
        ctx.clearRect(0, 0, w, w);
        ctx.fillStyle = palette().ink;
        for (const { x, y, size } of sample(mesh, view, pose.columns)) {
          const side = size * cellScale(x, y, pose.columns, entrance);
          ctx.fillRect(
            (x - side / 2) * w,
            (y - side / 2) * w,
            side * w,
            side * w,
          );
        }
      }
    },
    destroy() {
      controller?.abort();
      renderer?.destroy();
      renderer = buffer = undefined;
      meshes.clear();
    },
  };
}
export type Stage = ReturnType<typeof createStage>;
export const ProjectStage = createContext<Stage | null>(null);
export function StageProvider({ children }: { children: ReactNode }) {
  const [stage] = useState(createStage);
  useLayoutEffect(() => () => stage.destroy(), [stage]);
  return (
    <ProjectStage.Provider value={stage}>{children}</ProjectStage.Provider>
  );
}
