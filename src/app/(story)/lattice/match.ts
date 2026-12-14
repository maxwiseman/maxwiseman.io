// Morton order keeps neighboring rows together without an all-pairs search.
function spread(x: number) {
  x = (x | (x << 8)) & 0x00ff00ff;
  x = (x | (x << 4)) & 0x0f0f0f0f;
  x = (x | (x << 2)) & 0x33333333;
  return (x | (x << 1)) & 0x55555555;
}
function ordered(points: Float32Array) {
  const keys = new Uint32Array(points.length / 4);
  const active: number[] = [];
  for (let i = 0; i < points.length; i += 4) {
    if (points[i + 3]! <= 0) continue;
    const x = Math.round((points[i]! + 1) * 8192),
      y = Math.round((points[i + 1]! + 1) * 8192);
    keys[i / 4] = spread(x) | (spread(y) << 1);
    active.push(i);
  }
  return active.sort((a, b) => keys[a / 4]! - keys[b / 4]!);
}

export function match(a: Float32Array, b: Float32Array) {
  const from = ordered(a),
    to = ordered(b);
  const count = Math.max(from.length, to.length);
  const pairs = new Float32Array(count * 8);
  // Split or merge neighboring squares when the visible surface area changes.
  for (const [cloud, indices, slot] of [
    [a, from, 0],
    [b, to, 4],
  ] as const) {
    let previous = -1;
    for (let j = 0; j < count; j++) {
      const index = indices[Math.floor((j * indices.length) / count)]!;
      const offset = 8 * j + slot;
      pairs[offset] = cloud[index]!;
      pairs[offset + 1] = cloud[index + 1]!;
      pairs[offset + 2] = cloud[index + 2]!;
      pairs[offset + 3] = index === previous ? 0 : cloud[index + 3]!;
      previous = index;
    }
  }
  return pairs;
}
