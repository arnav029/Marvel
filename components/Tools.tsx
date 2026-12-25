import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import {
  Check,
  Copy,
  Download,
  Shuffle,
  ExternalLink,
  Trash2,
  ChevronDown,
} from "lucide-react";
import { Planet } from "./Planet";
import {
  timeline,
  world,
  variant,
  variants,
  variantTitle,
  lab,
  href,
  appearances,
  person,
  empty,
  worlds,
  question,
  dayKey,
  chronology,
  works,
} from "../lib/atlas";
import { Rows, useAtlas } from "./Shell";
import { Selector } from "./Catalog";

export function Compare() {
  const router = useRouter(),
    { p } = useAtlas(),
    [copied, set] = useState("");
  const a = variant(String(router.query.a)) || variant("peter-prime");
  const b = variant(String(router.query.b)) || variant("miles-ultimate");
  const pair = [a, b],
    url = lab(a.id, b.id);
  const rows = pair.map((v) => {
    const first = appearances(v, empty)[0];
    return {
      Identity: person(v.person).name,
      "Mantle / role": v.mantle,
      Continuity: world(v.world).name,
      Medium: world(v.world).medium,
      Origin: v.origin,
      Abilities: v.abilities,
      Limits: v.limit,
      Team: v.team || "Not documented here",
      "Earliest work in atlas": first.name + " (" + first.year + ")",
    };
  });
  const preview = pair.map(variantTitle).join(" vs. ");
  return (
    <div className="wrap page compare">
      <h1>Compare identities</h1>
      <p>Select two incarnations. Violet marks differences in their entries.</p>
      <div className="two">
        {pair.map((v, i) => (
          <label className="picker" key={i}>
            <Planet w={world(v.world)} />
            <span>
              {person(v.person).name}
              <small>{world(v.world).name}</small>
            </span>
            <ChevronDown />
            <select
              aria-label={"Incarnation " + (i + 1)}
              value={v.id}
              onChange={(e) => {
                set("");
                router.push(
                  i ? lab(a.id, e.target.value) : lab(e.target.value, b.id),
                  undefined,
                  { shallow: true, scroll: false },
                );
              }}
            >
              {variants
                .slice()
                .sort((x, y) => variantTitle(x).localeCompare(variantTitle(y)))
                .map((x) => (
                  <option key={x.id} disabled={x === pair[1 - i]} value={x.id}>
                    {variantTitle(x)}
                  </option>
                ))}
            </select>
          </label>
        ))}
      </div>
      {a === b ? (
        <p>Choose a different second incarnation.</p>
      ) : (
        <>
          {(Object.keys(rows[0]) as (keyof (typeof rows)[0])[]).map((k) => (
            <div
              key={k}
              className={
                "comparison " + (rows[0][k] !== rows[1][k] ? "diff" : "")
              }
            >
              <h3>{k}</h3>
              <div className="two">
                {rows.map((r, i) => (
                  <div key={i}>{r[k]}</div>
                ))}
              </div>
            </div>
          ))}
          <h3>Sources & appearances</h3>
          <div className="two">
            {pair.map((v) => (
              <div key={v.id}>
                <Link className="more" href={href(v.id)}>
                  Open profile
                </Link>
                {appearances(v, p).map((w) => (
                  <Link className="cite" key={w.id} href={href(w.id)}>
                    {w.name}
                  </Link>
                ))}
              </div>
            ))}
          </div>
          <section>
            <h2>Share comparison</h2>
            <p>{preview}</p>
            <button
              className="btn"
              onClick={async () => {
                const link = location.origin + url;
                try {
                  await navigator.clipboard.writeText(link);
                  set("Link copied");
                } catch {
                  set(link);
                }
              }}
            >
              <Copy />
              Copy link
            </button>{" "}
            <span role="status">{copied}</span>
          </section>
        </>
      )}
    </div>
  );
}
export function Timeline() {
  const [scope, filter] = useState("mcu"),
    [story, set] = useState(false);
  return (
    <div className="wrap page narrow">
      <h1>Timeline</h1>
      <div className="filters">
        <Selector value={scope} onChange={filter} />
        <div className="actions">
          {["Release order", "Story order"].map((s, i) => (
            <button
              aria-pressed={story === !!i}
              className={"btn " + (story === !!i ? "selected" : "")}
              key={s}
              onClick={() => set(!!i)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
      <p>
        {story
          ? "Relative order within this continuity. Years refer to release."
          : "Listed by release year. Comic years follow issue dating. Entries in the same year may overlap."}{" "}
        {scope === "mcu" && (
          <a className="more" href={chronology}>
            Disney+ guide <ExternalLink />
          </a>
        )}
      </p>
      {timeline(scope, story).map((w) => (
        <Link key={w.id} className="event" href={href(w.id)}>
          <small>
            {w.year}
            {story &&
              (!w.order ? " · Story order unknown" : " · Sequence " + w.order)}
            {w.cast.some((v) => variant(v).world !== scope)
              ? " · Crossover"
              : ""}
          </small>
          <h3>{w.name}</h3>
          <p>{w.summary}</p>
        </Link>
      ))}
    </div>
  );
}
export function Collection() {
  const { p, update, open } = useAtlas();
  return (
    <div className="wrap page narrow">
      <h1>My collection</h1>
      <p>
        {worlds.filter((w) => p.trail.includes(w.id)).length} realities explored
        · {p.seen.length} works completed · {Object.keys(p.answers).length}{" "}
        daily questions answered
      </p>
      <h2>Bookmarks</h2>
      {p.saved.length ? (
        <Rows ids={p.saved} />
      ) : (
        <p>Tap the bookmark on a profile, story or guide to save it here.</p>
      )}
      <section>
        <h2>Watched or read</h2>
        <Rows ids={p.seen} />
      </section>
      <section>
        <h2>Exploration history</h2>
        <Rows ids={p.trail} />
      </section>
      <section>
        <p>Progress is stored only in this browser.</p>
        <div className="actions">
          <button className="btn" onClick={() => open("settings")}>
            Spoiler settings
          </button>
          <a
            download="verseatlas.json"
            className="btn"
            href={
              "data:application/json;charset=utf-8," +
              encodeURIComponent(JSON.stringify(p, null, 2))
            }
          >
            <Download />
            Export
          </a>
          <button
            className="btn"
            onClick={() => {
              if (
                confirm(
                  "Delete all bookmarks, history, settings and progress on this device?",
                )
              )
                update(empty);
            }}
          >
            <Trash2 />
            Reset
          </button>
        </div>
      </section>
    </div>
  );
}
export function Discover() {
  const { p, update } = useAtlas(),
    [today, set] = useState(""),
    router = useRouter();
  useEffect(() => set(dayKey()), []);
  if (!today) return null;
  const q = question(today),
    answer = p.answers[today],
    shift = Number(today.slice(-2)) % 4;
  const choices = q.options.slice(shift).concat(q.options.slice(0, shift));
  return (
    <div className="wrap page narrow">
      <div className="eyebrow">Daily challenge · {today}</div>
      <h1>{q.question}</h1>
      {choices.map((id) => (
        <button
          key={id}
          className={"choice " + (answer === id ? "selected" : "")}
          disabled={!!answer}
          onClick={() => update({ answers: { ...p.answers, [today]: id } })}
        >
          {person(id).name}
          {answer && id === q.answer && <Check />}
        </button>
      ))}
      {answer && (
        <section role="status">
          <h2>
            {q.answer === answer
              ? "Correct!"
              : "Answer · " + person(q.answer).name}
          </h2>
          <p>{person(q.answer).summary}</p>
          <Rows ids={[q.source]} />
        </section>
      )}
      <section>
        <button
          className="btn primary"
          onClick={() => {
            const newWorks = works.filter((w) => !p.trail.includes(w.id)),
              options = newWorks.length ? newWorks : works;
            router.push(
              href(options[Math.floor(Math.random() * options.length)].id),
            );
          }}
        >
          <Shuffle />
          Discover a story
        </button>
      </section>
    </div>
  );
}
export function About() {
  return (
    <article className="wrap page narrow">
      <h1>About VerseAtlas</h1>
      <p>
        An independent, unofficial Marvel fan atlas by Arnav Patil. Unaffiliated
        with Marvel, Disney or Sony. Character and story rights belong to their
        respective owners. The celestial artwork and imagined landscapes were
        generated for this site.
      </p>
      <h2>How to read the atlas</h2>
      <p>
        Realities are grouped by continuity. Planet colors and orbits are
        navigation aids. A shared name or adaptation alone doesn’t establish a
        crossover. Guide paths are our editorial recommendations.
      </p>
      <p>
        Story pages cite the film or comic issue directly. Profiles summarize
        selected appearances, including our interpretations of limitations.
        Earliest appearance means earliest among works indexed here. Comic years
        can reflect cover dates. Unknown chronology stays unranked.
      </p>
      <h2>Reading and viewing references</h2>
      {[
        [chronology, "Disney+ · Marvel viewing guide"],
        [
          "https://share.marvel.com/comics/discover/1020/spider-verse-the-complete-event",
          "Marvel · Spider-Verse",
        ],
        [
          "https://share.marvel.com/comics/discover/1029/ghost-spider",
          "Marvel · Ghost-Spider",
        ],
        [
          "https://www.gamesradar.com/marvel-multiverse-earth-616-mcu/",
          "GamesRadar+ · Earth-616",
        ],
        [
          "https://www.sonypictures.com/movies/spidermanintothespiderverse",
          "Sony · Into the Spider-Verse",
        ],
      ].map(([url, label]) => (
        <a className="cite" key={url} href={url}>
          {label} ↗
        </a>
      ))}
      <h2>Spoilers & privacy</h2>
      <p>
        Introductions and public premises are visible. Marked revelations are
        filtered before display. The files are public, so this preference only
        controls the interface. Your history stays in local storage. Export or
        clear it in <Link href="/collection/">My collection</Link>.
      </p>
      <a className="btn" href="https://github.com/arnav029/Marvel/issues/new">
        Suggest a correction <ExternalLink />
      </a>
    </article>
  );
}
