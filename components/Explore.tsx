import { useState, CSSProperties } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Shuffle,
  Orbit,
  Plus,
  Minus,
  Maximize,
  List,
  Map,
  Route,
  Sparkles,
  ChevronRight,
  Target,
  Crosshair,
} from "lucide-react";
import {
  worlds,
  World,
  href,
  guides,
  lab,
  variants,
  crossovers,
  neighbors,
  unique,
  cast,
  variant,
} from "../lib/atlas";
import { Modal, Rows, Save, useAtlas } from "./Shell";

import { Planet, colors } from "./Planet";
const points = [
  [50, 42],
  [18, 19],
  [81, 18],
  [15, 68],
  [83, 67],
];
function Orbits() {
  return (
    <svg
      className="orbits"
      viewBox="0 0 800 560"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden
    >
      <defs>
        <linearGradient id="arc" x1="0" x2="1" y1="0" y2="1">
          <stop stopColor="#ff9769" />
          <stop offset=".47" stopColor="#8c9aff" />
          <stop offset="1" stopColor="#47dfff" />
        </linearGradient>
      </defs>
      <g stroke="#bbbaff" opacity=".24" strokeWidth=".9">
        <ellipse
          cx="400"
          cy="237"
          rx="372"
          ry="169"
          transform="rotate(-22 400 237)"
          strokeDasharray="3 6"
        />
        <ellipse
          cx="400"
          cy="237"
          rx="372"
          ry="168"
          transform="rotate(21 400 237)"
        />
        <ellipse
          cx="400"
          cy="237"
          rx="455"
          ry="204"
          transform="rotate(-22 400 237)"
        />
        <ellipse
          cx="400"
          cy="237"
          rx="493"
          ry="250"
          transform="rotate(20 400 237)"
          strokeDasharray="2 6"
        />
      </g>
      <g stroke="url(#arc)" strokeWidth="1.25">
        <path d="M144 106 Q309 84 400 235 Q545 263 664 375" />
        <path
          d="M120 381 Q186 235 400 235 Q489 66 648 101"
          strokeDasharray="4 5"
        />
        <path opacity=".65" d="M120 381 Q246 388 400 235 Q548 252 648 101" />
      </g>
    </svg>
  );
}
export function GuideCards({ all = false }: { all?: boolean }) {
  const { p } = useAtlas();
  return (
    <div className={"cards " + (all ? "all" : "")}>
      {guides.slice(0, all ? guides.length : 3).map((g) => {
        const done = g.steps.filter((s) => p.seen.includes(s.work)).length;
        return (
          <Link className="card" key={g.id} href={href(g.id)}>
            <img src={"/guide" + g.art + ".webp"} alt="" loading="lazy" />
            <span className="step">
              <Route size={15} />
              {done ? done + " / " : ""}
              {g.steps.length} steps
            </span>
            <strong>
              {g.name}
              <ArrowRight />
            </strong>
          </Link>
        );
      })}
    </div>
  );
}
function Sheet({ w, close }: { w: World; close: () => void }) {
  const { p } = useAtlas();
  return (
    <Modal side close={close} title={w.name}>
      <div className="row">
        <Planet w={w} />
        <span>
          {w.label}
          <small>{w.medium}</small>
        </span>
        <Save id={w.id} />
      </div>
      <p>{w.summary}</p>
      <Link className="btn primary" href={href(w.id)}>
        Explore reality <ArrowRight />
      </Link>
      <h3>Inhabitants</h3>
      <Rows
        ids={variants
          .filter((v) => v.world === w.id)
          .slice(0, 4)
          .map((v) => v.id)}
      />
      <h3>Featured stories</h3>
      <Rows
        ids={neighbors(w.id, p)
          .slice(0, 3)
          .map((v) => v.id)}
      />
      {crossovers(w.id, p).map((work) => (
        <section key={work.id}>
          <h3>
            Crossover via <Link href={href(work.id)}>{work.name}</Link>
          </h3>
          <Rows
            ids={unique(cast(work, p).map((v) => variant(v).world)).filter(
              (x) => x !== w.id,
            )}
          />
        </section>
      ))}
    </Modal>
  );
}
export function Explore({ full }: { full: boolean }) {
  const { p } = useAtlas();
  const [selected, select] = useState<World>(),
    [list, setList] = useState(false),
    [filter, setFilter] = useState("All realities"),
    [zoom, setZoom] = useState(1),
    [offset, move] = useState({ x: 0, y: 0 });
  const [drag, start] = useState<{ x: number; y: number }>();
  const [page, setPage] = useState(0);
  const pool = worlds.filter(
    (w) =>
      filter === "All realities" ||
      filter === w.medium ||
      (filter === "MCU" && w.id === "mcu") ||
      (filter === "Crossovers" && crossovers(w.id, p).length),
  );
  const nodes =
    pool.length <= 5
      ? pool
      : [pool[0], ...pool.slice(1 + page * 4, 5 + page * 4)];
  function reset() {
    setZoom(1);
    move({ x: 0, y: 0 });
  }
  const surprise = () => {
    const unseen = pool.filter((w) => !p.trail.includes(w.id)),
      choices = unseen.length ? unseen : pool;
    select(choices[Math.floor(Math.random() * choices.length)]);
  };
  return (
    <>
      <div className={"space " + (full ? "entire" : "")}>
        <div className="wrap hero">
          {full ? (
            <div className="atlashead">
              <div className="row">
                <h1>Multiverse atlas</h1>
                <button className="btn" onClick={() => setList(!list)}>
                  {list ? <Map /> : <List />}
                  {list ? "Map" : "List"}
                </button>
              </div>
              <div className="actions">
                <select
                  aria-label="Filter realities"
                  value={filter}
                  onChange={(e) => {
                    setFilter(e.target.value);
                    setPage(0);
                    reset();
                  }}
                >
                  {[
                    "All realities",
                    "Comics",
                    "MCU",
                    "Animation",
                    "Live action",
                    "Crossovers",
                  ].map((f) => (
                    <option key={f}>{f}</option>
                  ))}
                </select>
                {pool.length > 5 && !list && (
                  <button
                    className="btn"
                    onClick={() => {
                      setPage(1 - page);
                      reset();
                    }}
                  >
                    {page ? "Previous" : "More"} realities <ChevronRight />
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="intro">
              <div className="eyebrow">
                <Sparkles size={16} /> Interactive atlas
              </div>
              <h1>
                Explore the
                <br />
                <em>Multiverse</em>
              </h1>
              <p>
                Travel through Marvel realities, discover alternate identities,
                and trace the stories that connect them.
              </p>
              <div className="actions">
                <Link className="btn primary" href="/multiverse/">
                  <Orbit />
                  Open atlas
                  <ArrowRight />
                </Link>
                <button className="btn" onClick={surprise}>
                  <Shuffle />
                  Surprise me
                </button>
              </div>
            </div>
          )}
          {list ? (
            <div className="worldlist">
              {pool.map((w) => (
                <button key={w.id} onClick={() => select(w)}>
                  <Planet w={w} />
                  <span>
                    {w.name}
                    <small>
                      {w.label} · {w.medium}
                    </small>
                  </span>
                  <ChevronRight />
                </button>
              ))}
            </div>
          ) : (
            <div
              className="viewport"
              style={{ touchAction: zoom > 1 ? "none" : "pan-y" }}
              onPointerDown={(e) => {
                if (
                  zoom > 1 &&
                  !(e.target as HTMLElement).closest("button,a")
                ) {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  start({ x: e.clientX - offset.x, y: e.clientY - offset.y });
                }
              }}
              onPointerMove={(e) => {
                if (drag) {
                  const clamp = (n: number, length: number) =>
                    Math.max(
                      (-length * (zoom - 1)) / 2,
                      Math.min((length * (zoom - 1)) / 2, n),
                    );
                  move({
                    x: clamp(e.clientX - drag.x, e.currentTarget.clientWidth),
                    y: clamp(e.clientY - drag.y, e.currentTarget.clientHeight),
                  });
                }
              }}
              onLostPointerCapture={() => start(undefined)}
              onPointerUp={() => start(undefined)}
            >
              <div
                className="system"
                style={{
                  transform:
                    "translate(" +
                    offset.x +
                    "px," +
                    offset.y +
                    "px) scale(" +
                    zoom +
                    ")",
                  transition: drag ? "none" : undefined,
                }}
              >
                <Orbits />
                {[
                  [32, 21],
                  [65, 49],
                  [27, 53],
                  [60, 24],
                  [9, 41],
                  [93, 39],
                  [41, 77],
                  [72, 82],
                  [51, 11],
                ].map(([x, y], i) => (
                  <i
                    className="spark"
                    key={i}
                    style={{
                      left: x + "%",
                      top: y + "%",
                      animationDelay: -i * 0.7 + "s",
                    }}
                  />
                ))}
                {nodes.map((w, i) => (
                  <button
                    key={w.id}
                    className={"node n" + i}
                    style={
                      {
                        left: points[i][0] + "%",
                        top: points[i][1] + "%",
                        "--tone": colors[worlds.indexOf(w)],
                      } as CSSProperties
                    }
                    onClick={() => select(w)}
                  >
                    <Planet w={w} />
                    <span className="label">
                      {w.name}
                      <small>{w.label}</small>
                    </span>
                  </button>
                ))}
              </div>
              <div className="controls">
                <button
                  className="icon"
                  aria-label="Zoom in"
                  disabled={zoom >= 2}
                  onClick={() => setZoom(zoom + 0.25)}
                >
                  <Plus />
                </button>
                <button
                  className="icon"
                  aria-label="Zoom out"
                  disabled={zoom <= 1}
                  onClick={() => {
                    setZoom(zoom - 0.25);
                    move({ x: 0, y: 0 });
                  }}
                >
                  <Minus />
                </button>
                {zoom > 1 || full ? (
                  <button
                    className="icon"
                    aria-label="Recenter"
                    onClick={reset}
                  >
                    <Crosshair />
                  </button>
                ) : (
                  <Link
                    className="icon"
                    aria-label="Expand map"
                    href="/multiverse/"
                  >
                    <Maximize />
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
      {selected && <Sheet w={selected} close={() => select(undefined)} />}
      {!full ? (
        <div className="wrap below">
          <div className="row">
            <h2>
              <Route />
              Featured journeys
            </h2>
            <Link className="more" href="/guides/">
              View all guides <ArrowRight />
            </Link>
          </div>
          <GuideCards />
          {p.trail.length > 0 && (
            <section>
              <h2>Continue exploring</h2>
              <Rows ids={p.trail.slice(0, 3)} />
            </section>
          )}
          <div className="extras">
            <Link href={lab("peter-prime", "miles-ultimate")}>
              <Orbit />
              <span>
                Peter Parker vs. Miles Morales
                <small>Compare two Spider-Men</small>
              </span>
              <ArrowRight />
            </Link>
            <Link href="/discover/">
              <Target />
              <span>
                Daily challenge<small>Test your knowledge</small>
              </span>
              <ArrowRight />
            </Link>
          </div>
        </div>
      ) : (
        <div className="wrap below">
          <p>
            Choose a reality to see its connections. Orbits are illustrative.
            Only documented crossovers appear in the details.
          </p>
          <button className="btn" onClick={surprise}>
            <Shuffle />
            Surprise me
          </button>
        </div>
      )}
    </>
  );
}
