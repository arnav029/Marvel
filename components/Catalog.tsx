import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Columns2,
  ExternalLink,
  EyeOff,
  Search,
} from "lucide-react";
import {
  groups,
  entry,
  href,
  people,
  variants,
  worlds,
  works,
  guides,
  search,
  unique,
  incarnations,
  world,
  variant,
  work,
  neighbors,
  cast,
  appearances,
  claims,
  visible,
  lab,
  toggle,
  crossovers,
} from "../lib/atlas";
import { Back, Rows, Save, useAtlas } from "./Shell";
import { GuideCards } from "./Explore";
import { Planet } from "./Planet";

export function Selector({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <select
      aria-label="Continuity"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      {worlds.map((w) => (
        <option key={w.id} value={w.id}>
          {w.name} · {w.label}
        </option>
      ))}
    </select>
  );
}
export function IndexPage({ section }: { section: string }) {
  const [q, set] = useState(""),
    [scope, filter] = useState(""),
    [team, choose] = useState("");
  const characters = section === "characters";
  const results = search(q);
  const filtered = variants.filter(
    (v) => (!scope || scope === v.world) && (!team || v.team === team),
  );
  const ids = (characters ? people : works)
    .filter(
      (x) =>
        (!q || results.some((e) => e.id === x.id)) &&
        (characters
          ? filtered.some((v) => v.person === x.id)
          : !scope || work(x.id).world === scope),
    )
    .map((x) => x.id);
  return (
    <div className="wrap page">
      <h1>{groups[section]}</h1>
      {section === "guides" ? (
        <>
          <p>
            Follow an editorial path through the atlas. Check off each issue or
            film as you go.
          </p>
          <GuideCards all />
        </>
      ) : (
        <>
          <div className="filters">
            <label className="field">
              <Search />
              <input
                type="search"
                aria-label="Filter by name"
                placeholder={
                  characters ? "Search names or aliases" : "Search titles"
                }
                value={q}
                onChange={(e) => set(e.target.value)}
              />
            </label>
            <select
              aria-label="Continuity"
              value={scope}
              onChange={(e) => filter(e.target.value)}
            >
              <option value="">All realities</option>
              {worlds.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
            {characters && (
              <select
                aria-label="Team"
                value={team}
                onChange={(e) => choose(e.target.value)}
              >
                <option value="">All teams</option>
                {unique(variants.map((v) => v.team).filter(Boolean)).map(
                  (t) => (
                    <option key={t}>{t}</option>
                  ),
                )}
              </select>
            )}
          </div>
          {!ids.length ? (
            <p>No matches. Try a different name or reality.</p>
          ) : (
            <div className="grid">
              <Rows ids={ids} />
            </div>
          )}
        </>
      )}
    </div>
  );
}
function Seen({ id }: { id: string }) {
  const { p, update } = useAtlas(),
    on = p.seen.includes(id);
  return (
    <button
      className={"btn " + (on ? "selected" : "")}
      aria-pressed={on}
      onClick={() => update({ seen: toggle(p.seen, id) })}
    >
      {on && <Check />}
      {on
        ? "Completed"
        : world(work(id).world).medium === "Comics"
          ? "Mark as read"
          : "Mark as watched"}
    </button>
  );
}
function Block({ title, ids }: { title: string; ids: string[] }) {
  return ids.length ? (
    <section>
      <h2>{title}</h2>
      <Rows ids={ids} />
    </section>
  ) : null;
}
export function GuideDetail({ id }: { id: string }) {
  const g = guides.find((x) => x.id === id)!,
    { p } = useAtlas(),
    count = g.steps.filter((s) => p.seen.includes(s.work)).length;
  return (
    <article className="wrap page narrow">
      <Back />
      <img alt="" className="banner" src={"/guide" + g.art + ".webp"} />
      <div className="row">
        <h1>{g.name}</h1>
        <Save id={id} />
      </div>
      <p>{g.summary}</p>
      <label>
        {count} of {g.steps.length} completed
        <progress value={count} max={g.steps.length} />
      </label>
      {g.steps.map((s, i) => (
        <section className="checkpoint" key={s.work}>
          <small>
            STEP {i + 1} · {world(work(s.work).world).name}
          </small>
          <Link href={href(s.work)}>
            <h2>
              {work(s.work).name} <ArrowRight />
            </h2>
          </Link>
          <p>{s.note}</p>
          <Seen id={s.work} />
        </section>
      ))}
    </article>
  );
}
function Story({ id }: { id: string }) {
  const w = work(id),
    { p } = useAtlas(),
    [reveal, set] = useState(false);
  const hidden = claims.find((c) => c.work === id && c.status === "published");
  const shown = reveal ? { ...p, mode: "Reveal all" as const } : p;
  const related = works.filter(
    (x) =>
      x.id !== id &&
      x.world === w.world &&
      cast(x, p).some((v) => cast(w, p).includes(v)),
  );
  return (
    <>
      <Seen id={id} />
      {hidden && (
        <section className="notice">
          {visible(shown).includes(hidden) ? (
            <>
              <b>Story spoiler</b>
              <p>{hidden.text}</p>
              {reveal && (
                <button className="btn" onClick={() => set(false)}>
                  Hide spoiler
                </button>
              )}
            </>
          ) : (
            <>
              <h3>
                <EyeOff /> Story spoilers hidden
              </h3>
              <button className="btn" onClick={() => set(true)}>
                Reveal spoilers for this story
              </button>
            </>
          )}
        </section>
      )}
      <Block title="Continuity" ids={[w.world]} />
      <Block title="Appears in this story" ids={cast(w, shown)} />
      <Block title="Connected stories" ids={related.map((x) => x.id)} />
      <Block
        title="In these guides"
        ids={guides
          .filter((g) => g.steps.some((s) => s.work === id))
          .map((g) => g.id)}
      />
      <section>
        <h2>Primary source</h2>
        <p>
          {w.name} ({w.year}) ·{" "}
          {world(w.world).medium === "Comics" ? "Marvel Comics" : "Film"}
        </p>
        {w.url && (
          <a className="more" href={w.url}>
            Reference <ExternalLink />
          </a>
        )}
      </section>
    </>
  );
}
export function Detail({ id }: { id: string }) {
  const e = entry(id),
    { p } = useAtlas(),
    w = world(id),
    v = variant(id),
    person = people.find((x) => x.id === id);
  const versions = incarnations(v?.person || id);
  const same = variants.filter(
    (x) => versions.some((y) => y.mantle === x.mantle) && !versions.includes(x),
  );
  const pair = v || versions[0],
    other = versions.find((x) => x !== pair) || same[0];
  const titles = v ? appearances(v, p) : [];
  const links = unique(titles.flatMap((x) => cast(x, p))).filter(
    (x) => x !== id,
  );
  return (
    <article className="wrap page narrow">
      <Back />
      <div className="eyebrow">{groups[e.type]}</div>
      <div className="row">
        <h1>{e.name}</h1>
        <Save id={id} />
      </div>
      <strong className="sub">{e.sub}</strong>
      <p>{w?.summary || person?.summary || v?.origin || work(id)?.summary}</p>
      {w ? (
        <>
          <div className="row">
            <Planet w={w} />
            <p>{w.aliases}</p>
          </div>
          <a className="more" href={w.url}>
            Continuity reference <ExternalLink />
          </a>
          <Block
            ids={variants.filter((x) => x.world === id).map((x) => x.id)}
            title="Inhabitants"
          />
          <Block title="Stories" ids={neighbors(id, p).map((x) => x.id)} />
          {crossovers(id, p).map((x) => (
            <Block
              key={x.id}
              title={"Crossover via " + x.name}
              ids={unique(cast(x, p).map((c) => variant(c).world)).filter(
                (c) => c !== id,
              )}
            />
          ))}
        </>
      ) : pair ? (
        <>
          {other && (
            <Link className="btn primary" href={lab(pair.id, other.id)}>
              <Columns2 />
              Compare versions
            </Link>
          )}
          {v && (
            <>
              <dl>
                <dt>Abilities</dt>
                <dd>{v.abilities}</dd>
                <dt>Limits</dt>
                <dd>{v.limit}</dd>
                {v.team && (
                  <>
                    <dt>Team</dt>
                    <dd>{v.team}</dd>
                  </>
                )}
              </dl>
              <Block title="Identity and reality" ids={[v.person, v.world]} />
              <Block
                title="Appearances & evidence"
                ids={titles.map((x) => x.id)}
              />
              <Block title="Shared appearances" ids={links} />
            </>
          )}
          <Block
            title={v ? "Other incarnations" : "Incarnations"}
            ids={versions.filter((x) => x !== v).map((x) => x.id)}
          />
          <Block
            title="Shared mantle · different people"
            ids={same.map((x) => x.id)}
          />
          {person && (
            <Block
              title="Where to start"
              ids={unique(versions.map((x) => appearances(x, p)[0].id))}
            />
          )}
        </>
      ) : (
        <Story id={id} />
      )}
    </article>
  );
}
