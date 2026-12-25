import worlds from "../content/worlds.json";
import people from "../content/people.json";
import variants from "../content/variants.json";
import works from "../content/works.json";
import claims from "../content/claims.json";
import guides from "../content/guides.json";
import quiz from "../content/quiz.json";
import Fuse from "fuse.js";

export { worlds, people, variants, works, guides, quiz, claims };
export type Variant = (typeof variants)[number];
export type Work = (typeof works)[number];
export type World = (typeof worlds)[number];
export type Guide = (typeof guides)[number];
export type Profile = {
  saved: string[];
  seen: string[];
  trail: string[];
  mode: "Beginner" | "My list" | "Reveal all";
  answers: Record<string, string>;
};
export const empty: Profile = {
  saved: [],
  seen: [],
  trail: [],
  mode: "Beginner",
  answers: {},
};
export const world = (id: string) => worlds.find((w) => w.id === id)!;
export const person = (id: string) => people.find((w) => w.id === id)!;
export const variant = (id: string) => variants.find((w) => w.id === id)!;
export const work = (id: string) => works.find((w) => w.id === id)!;
export const incarnations = (id: string) =>
  variants.filter((v) => v.person === id);
export const visible = (p: Profile) =>
  claims.filter(
    (c) =>
      c.status === "published" &&
      (p.mode === "Reveal all" ||
        (p.mode === "My list" &&
          c.requires.every((id) => p.seen.includes(id)))),
  );
export function cast(w: Work, p: Profile) {
  return w.cast.concat(
    visible(p)
      .filter((c) => c.work === w.id)
      .flatMap((c) => c.cast),
  );
}
export function appearances(v: Variant, p: Profile) {
  return works
    .filter((w) => cast(w, p).includes(v.id))
    .sort((a, b) => a.year - b.year);
}
export function neighbors(id: string, p: Profile) {
  return works.filter(
    (w) => w.world === id || cast(w, p).some((v) => variant(v).world === id),
  );
}
export function crossovers(id: string, p: Profile) {
  return neighbors(id, p).filter((w) =>
    cast(w, p).some((v) => variant(v).world !== w.world),
  );
}
export function timeline(id: string, story: boolean) {
  return works
    .filter((w) => w.world === id)
    .sort((a, b) =>
      story ? (a.order ?? Infinity) - (b.order ?? Infinity) : a.year - b.year,
    );
}
export const unique = (values: string[]) => [...new Set(values)];
export const variantTitle = (v: Variant) =>
  person(v.person).name + " · " + world(v.world).name;
export const entries = [
  ...worlds.map((w) => ({
    id: w.id,
    name: w.name,
    type: "universes",
    sub: w.label + " · " + w.medium,
    keywords: w.aliases,
  })),
  ...people.map((p) => ({
    id: p.id,
    name: p.name,
    type: "characters",
    sub: unique(incarnations(p.id).map((v) => v.mantle)).join(" · "),
    keywords: [p.aliases, ...incarnations(p.id).map((v) => v.team)].join(" "),
  })),
  ...variants.map((v) => ({
    id: v.id,
    name: person(v.person).name,
    type: "variants",
    sub: [v.mantle, world(v.world).name, world(v.world).medium].join(" · "),
    keywords:
      v.team + " " + world(v.world).label + " " + person(v.person).aliases,
  })),
  ...works.map((w) => ({
    id: w.id,
    name: w.name,
    type: "stories",
    sub: [w.year, world(w.world).name, world(w.world).medium].join(" · "),
    keywords: world(w.world).label,
  })),
  ...guides.map((g) => ({
    id: g.id,
    name: g.name,
    type: "guides",
    sub: g.steps.length + " steps",
    keywords: g.summary,
  })),
];
export type Entry = (typeof entries)[number];
export const entry = (id: string) => entries.find((e) => e.id === id)!;
export function href(id: string) {
  const e = entry(id);
  return "/" + e.type + "/" + e.id + "/";
}
export const pages = [
  "multiverse",
  "characters",
  "stories",
  "guides",
  "timeline",
  "compare",
  "collection",
  "about",
  "discover",
];
export const groups: Record<string, string> = {
  universes: "Realities",
  characters: "Characters",
  variants: "Incarnations",
  stories: "Stories",
  guides: "Guides",
};
const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, "");
let index: Fuse<Entry> | undefined;
export function search(q: string) {
  const term = normalize(q.trim());
  if (!term) return [];
  index ??= new Fuse(entries, {
    keys: ["name", "sub", "keywords"],
    getFn: (item, key) =>
      normalize(item[(Array.isArray(key) ? key[0] : key) as keyof Entry]),
    threshold: 0.29,
    ignoreLocation: true,
  });
  return index.search(term).map((r) => r.item);
}
export function toggle(list: string[], id: string) {
  return list.includes(id) ? list.filter((x) => x !== id) : [id, ...list];
}
export const lab = (a: string, b: string) => "/compare/?a=" + a + "&b=" + b;
export const dayKey = () => new Date().toISOString().slice(0, 10);
export function question(date: string) {
  return quiz[Math.floor(Date.parse(date) / 86400000) % quiz.length];
}
export const chronology =
  "https://www.disneyplus.com/explore/articles/marvel-movies-in-order";
