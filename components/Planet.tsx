import { CSSProperties } from "react";
import { worlds, World } from "../lib/atlas";
export const colors = [
  "#68b8ff",
  "#ff805d",
  "#d890ff",
  "#ffbf61",
  "#5beadc",
  "#ff83c1",
  "#91acff",
  "#75fdc1",
];
export function Planet({ w }: { w: World }) {
  const i = worlds.indexOf(w);
  return (
    <span
      aria-hidden
      className={"planet planet" + i}
      style={{ "--tone": colors[i] } as CSSProperties}
    >
      <img
        alt=""
        draggable="false"
        src={"/world" + [0, 1, 2, 1, 3, 2, 0, 3][i] + ".webp"}
      />
    </span>
  );
}
