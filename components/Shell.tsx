import {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
  ReactNode,
} from "react";
import Link from "next/link";
import Head from "next/head";
import { useRouter } from "next/router";
import {
  Search,
  Bookmark,
  ShieldCheck,
  ShieldAlert,
  X,
  Compass,
  Users,
  Columns2,
  Route,
  Menu,
  Check,
  ChevronRight,
  ArrowLeft,
  BookOpen,
  Orbit,
  Clapperboard,
  PersonStanding,
} from "lucide-react";
import {
  empty,
  Profile,
  entry,
  href,
  search,
  groups,
  toggle,
  works,
  world,
  variant,
} from "../lib/atlas";
import { Planet } from "./Planet";
const key = "verseatlas.v1";
type Panel = "search" | "settings" | "menu" | "";
const Context = createContext<{
  p: Profile;
  update: (x: Partial<Profile>) => void;
  open: (s: Panel) => void;
}>({ p: empty, update: () => {}, open: () => {} });
export const useAtlas = () => useContext(Context);
const nav = [
  ["Explore", "/", Compass],
  ["Characters", "/characters/", Users],
  ["Compare", "/compare/", Columns2],
  ["Timeline", "/timeline/", Orbit],
  ["Guides", "/guides/", Route],
] as const;
export function Modal({
  children,
  close,
  title,
  side = false,
}: {
  children: ReactNode;
  close: () => void;
  title: string;
  side?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    el.querySelector("input")?.focus();
    return () => {
      el.close();
      document.body.style.overflow = previous;
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      className={side ? "side" : ""}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="modal">
        <div className="row">
          <h2>{title}</h2>
          <button className="icon" aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
export function Save({ id }: { id: string }) {
  const { p, update } = useAtlas(),
    on = p.saved.includes(id);
  return (
    <button
      className={"icon framed " + (on ? "selected" : "")}
      aria-pressed={on}
      title={on ? "Remove bookmark" : "Bookmark"}
      aria-label={on ? "Remove bookmark" : "Bookmark"}
      onClick={() => update({ saved: toggle(p.saved, id) })}
    >
      <Bookmark fill={on ? "currentColor" : "none"} />
    </button>
  );
}
export function Rows({ ids }: { ids: string[] }) {
  return (
    <div className="rows">
      {ids.map((id) => {
        const e = entry(id),
          Icon = (
            {
              universes: Orbit,
              characters: Users,
              variants: PersonStanding,
              stories: Clapperboard,
              guides: BookOpen,
            } as Record<string, typeof Orbit>
          )[e.type];
        const reality = world(id) || world(variant(id)?.world);
        return (
          <Link key={id} href={href(id)}>
            {reality ? <Planet w={reality} /> : <Icon />}
            <span>
              {e.name}
              <small>{e.sub}</small>
            </span>
            <ChevronRight />
          </Link>
        );
      })}
    </div>
  );
}
function SearchBox() {
  const [q, set] = useState("");
  const hits = search(q);
  return (
    <>
      <label className="field">
        <Search />
        <input
          type="search"
          value={q}
          onChange={(e) => set(e.target.value)}
          placeholder="Name, alias, title or reality"
          aria-label="Search the atlas"
        />
      </label>
      {!q.trim() || !hits.length ? (
        <>
          <p>
            {q.trim()
              ? "No matches. Try one of these searches."
              : "Popular searches"}
          </p>
          <div className="actions">
            {["Spider-Man", "616", "Avengers", "Loki"].map((v) => (
              <button key={v} onClick={() => set(v)} className="btn">
                {v}
              </button>
            ))}
          </div>
        </>
      ) : (
        Object.entries(groups).map(([type, title]) => {
          const ids = hits.filter((h) => h.type === type).map((h) => h.id);
          return ids.length ? (
            <section key={type}>
              <h3>{title}</h3>
              <Rows ids={ids} />
            </section>
          ) : null;
        })
      )}
    </>
  );
}
function Settings() {
  const { p, update } = useAtlas();
  return (
    <>
      <p>Choose when story outcomes and hidden connections appear.</p>
      {(["Beginner", "My list", "Reveal all"] as const).map((mode, i) => (
        <button
          key={mode}
          className={"choice " + (mode === p.mode ? "selected" : "")}
          onClick={() => {
            if (
              i !== 2 ||
              p.mode === mode ||
              confirm("Reveal all story spoilers across the atlas?")
            )
              update({ mode });
          }}
        >
          <span>
            {mode}
            <small>
              {
                [
                  "Protect all story reveals.",
                  "Reveal only works marked watched or read.",
                  "Show all spoilers, including crossover appearances.",
                ][i]
              }
            </small>
          </span>
          {mode === p.mode && <Check />}
        </button>
      ))}
      {p.mode === "My list" && (
        <>
          <h3>Watched or read</h3>
          {works.map((w) => (
            <label key={w.id} className="check">
              <input
                type="checkbox"
                checked={p.seen.includes(w.id)}
                onChange={() => update({ seen: toggle(p.seen, w.id) })}
              />
              {w.name} ({w.year})
            </label>
          ))}
        </>
      )}
    </>
  );
}
export function Back() {
  const { p } = useAtlas(),
    router = useRouter();
  return (
    <button
      className="back"
      onClick={() => {
        if (window.history.state?.idx > 0) router.back();
        else router.push(p.trail[1] ? href(p.trail[1]) : "/");
      }}
    >
      <ArrowLeft /> Back
    </button>
  );
}
export function Shell({ children }: { children: ReactNode }) {
  const router = useRouter(),
    [panel, open] = useState<Panel>(""),
    [p, set] = useState(empty),
    [ready, init] = useState(false);
  const update = (x: Partial<Profile>) => set((old) => ({ ...old, ...x }));
  const path = router.asPath.split("?")[0],
    seg = path.split("/")[1];
  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(key) || "null");
      if (
        stored &&
        ["saved", "seen", "trail"].every(
          (k) =>
            Array.isArray(stored[k]) &&
            stored[k].every((id: string) => entry(id)),
        ) &&
        stored.answers &&
        ["Beginner", "My list", "Reveal all"].includes(stored.mode)
      )
        set(stored);
    } catch {}
    init(true);
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (!document.querySelector("dialog[open]")) open("search");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem(key, JSON.stringify(p));
      } catch {}
  }, [p, ready]);
  useEffect(() => {
    open("");
    const id = path.split("/")[2];
    if (id && entry(id))
      set((old) => ({
        ...old,
        trail: [id, ...old.trail.filter((x) => x !== id)],
      }));
  }, [path]);
  const active = ["multiverse", "universes", ""].includes(seg)
    ? "/"
    : seg === "variants"
      ? "/characters/"
      : "/" + seg + "/";
  const links = nav.map(([text, url, Icon]) => (
    <Link
      aria-current={active === url ? "page" : undefined}
      key={url}
      href={url}
    >
      <Icon />
      {text}
    </Link>
  ));
  return (
    <Context.Provider value={{ p, update, open }}>
      <Head>
        <link rel="icon" href="/icon.svg" />
        <meta name="theme-color" content="#080913" />
        <meta
          name="viewport"
          content="width=device-width,initial-scale=1,viewport-fit=cover"
        />
      </Head>
      <header>
        <div className="bar wrap">
          <Link className="logo" href="/">
            <img alt="" width="41" height="40" src="/icon.svg" />
            VerseAtlas
          </Link>
          <nav>{links}</nav>
          <div className="tools">
            <button
              className="search"
              aria-label="Search"
              onClick={() => open("search")}
            >
              <Search />
              <span>Search atlas</span>
              <kbd>Ctrl K</kbd>
            </button>
            <Link
              className="icon"
              title="Collection"
              aria-label="Collection"
              href="/collection/"
            >
              <Bookmark />
            </Link>
            <button
              className="icon shield"
              aria-label="Spoiler settings"
              title={"Spoilers · " + p.mode}
              onClick={() => open("settings")}
            >
              {p.mode === "Reveal all" ? (
                <ShieldAlert color="#ffc781" />
              ) : (
                <ShieldCheck />
              )}
            </button>
            <button
              className="icon menu"
              aria-label="Menu"
              onClick={() => open("menu")}
            >
              <Menu />
            </button>
          </div>
        </div>
      </header>
      {children}
      <footer className="wrap">
        <span>
          VerseAtlas · Independent fan project. Unaffiliated with Marvel.
        </span>
        <Link href="/stories/">Stories</Link>
        <Link href="/discover/">Daily quiz</Link>
        <Link href="/about/">Sources & corrections</Link>
      </footer>
      <nav className="tabs">{links}</nav>
      {panel && (
        <Modal
          key={panel}
          close={() => open("")}
          title={
            panel === "search"
              ? "Search atlas"
              : panel === "settings"
                ? "Spoiler settings"
                : "Menu"
          }
        >
          {panel === "search" ? (
            <SearchBox />
          ) : panel === "settings" ? (
            <Settings />
          ) : (
            <div className="rows" onClick={() => open("")}>
              {links}
              <Link href="/stories/">Stories</Link>
              <Link href="/discover/">Daily quiz</Link>
              <Link href="/collection/">My collection</Link>
              <Link href="/about/">Sources & corrections</Link>
              <button
                className="btn"
                onClick={(e) => {
                  e.stopPropagation();
                  open("settings");
                }}
              >
                Spoiler settings
              </button>
            </div>
          )}
        </Modal>
      )}
    </Context.Provider>
  );
}
