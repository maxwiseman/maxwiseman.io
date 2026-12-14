import { Mesh } from "../../lattice/mesh";
import { box, frame } from "../../lattice/parts";
import { dial, rod, turn, type XYZ } from "./solids";

export function buzzer() {
  const m = new Mesh();
  box(m, -301, 90, 266, 602, 192, 530, 0.47, 0.28, 0.68);
  box(m, -312, 74, 277, 624, 31, 554, 0.82, 0.39, 0.73);
  box(m, -299, 279, 264, 598, 23, 528, 0.81);
  for (const x of [-261, 207])
    for (const z of [228, -185]) box(m, x, 302, z, 54, 24, 48, 0.78);
  frame(m, -124, 132, 267, 248, 109, 15, 0.87);
  for (let i = 0; i < 6; i++)
    box(m, -88 + 31 * i, 161, 269, 20, 51, 1, i === 5 ? 0.92 : 0.28);
  for (const x of [-236, 236])
    dial(m, x, 184, 266, [
      [0, 12, 0.38],
      [17, 12, 0.36],
      [23, 10, 0.9],
      [23, 0, 0.8],
    ]);
  // The collar and domed pushbutton.
  const button = m.vertices.length;
  dial(
    m,
    0,
    0,
    0,
    [
      [0, 2, 0.84],
      [249, 2, 0.76],
      [249, 37, 0.86],
      [229, 56, 0.39],
      [215, 57, 0.28],
      [206, 50, 0.82],
      [188, 46, 0.81],
      [188, 118, 0.64],
      [179, 150, 0.72],
      [161, 176, 0.61],
      [126, 194, 0.55],
      [78, 206, 0.42],
      [0, 212, 0.33],
    ],
    64,
  );
  turn(m, button, (x, y, z) => [x, 74 - z, y]);
  // A raised indicator lamp in a cage behind the button.
  for (const x of [-185, 185]) rod(m, [x, 70, -192], [x, -152, -192], 21, 0.65);
  box(m, -218, -187, -146, 436, 42, 92, 0.82);
  box(m, -165, -314, -154, 330, 128, 73, 0.74, 0.4, 0.84);
  box(m, -136, -285, -151, 272, 69, 2, 0.19);
  for (let j = 0; j < 6; j++)
    box(m, -116 + j * 40, -270, -147, 27, 41, 2, j < 4 ? 0.91 : 0.43);
  const wire = (t: number): XYZ => [
    300 + 133 * Math.sin(t * Math.PI),
    247 + 28 * Math.sin(t * 12),
    -107 - 271 * t,
  ];
  for (let i = 0; i < 21; i++)
    rod(m, wire(i / 21), wire((i + 1) / 21), 14, 0.87);
  return m;
}
