import { test } from "node:test";
import assert from "node:assert/strict";
import { z } from "zod";
import {
  worlds,
  variants,
  people,
  works,
  claims,
  guides,
  quiz,
  unique,
  empty,
  visible,
  search,
  entries,
  cast,
  world,
  work,
  person,
  variant,
  appearances,
  timeline,
  crossovers,
  neighbors,
} from "../lib/atlas";
const id = z.string().regex(/^[a-z0-9-]+$/);
const text = z.string().trim().min(1);
const refs = z
  .array(id)
  .min(1)
  .refine((xs) => unique(xs).length === xs.length);
const source = z.url({ protocol: /^https$/ });
const entity = z.object({ id, name: text, summary: text });

test("data schemas and stable identifiers", () => {
  z.array(
    entity.extend({
      aliases: text,
      label: text,
      medium: z.enum(["Comics", "Animation", "Live action"]),
      url: source,
    }),
  ).parse(worlds);
  z.array(entity.extend({ aliases: z.string() })).parse(people);
  z.array(
    z.object({
      id,
      world: id,
      person: id,
      mantle: text,
      origin: text,
      abilities: text,
      limit: text,
      team: z.string(),
    }),
  ).parse(variants);
  z.array(
    entity.extend({
      world: id,
      year: z.number().int(),
      cast: refs,
      url: source.nullable(),
      order: z.number().int().positive().nullable(),
    }),
  ).parse(works);
  z.array(
    z.object({
      id,
      work: id,
      status: z.literal("published"),
      requires: refs,
      cast: z.array(id),
      text,
    }),
  ).parse(claims);
  z.array(
    entity.extend({
      art: z.int().min(0).max(2),
      steps: z.array(z.object({ work: id, note: text })).min(2),
    }),
  ).parse(guides);
  z.array(
    z.object({ id, question: text, answer: id, source: id, options: refs }),
  ).parse(quiz);
  const ids = [...entries, ...claims, ...quiz].map((e) => e.id);
  assert.equal(unique(ids).length, ids.length);
});
test("every relationship resolves and has evidence", () => {
  for (const w of worlds) assert.ok(neighbors(w.id, empty).length);
  for (const p of people) assert.ok(variants.some((v) => v.person === p.id));
  for (const v of variants) {
    assert.ok(world(v.world) && person(v.person));
    assert.ok(appearances(v, empty).some((w) => w.world === v.world));
  }
  for (const w of works) {
    assert.ok(world(w.world));
    assert.ok(w.cast.every(variant));
  }
  for (const g of guides) assert.ok(g.steps.every((s) => work(s.work)));
  for (const c of claims) {
    assert.ok(
      work(c.work) && c.requires.every(work) && c.requires.includes(c.work),
    );
    assert.ok(c.cast.every(variant));
  }
  for (const q of quiz) {
    assert.ok(
      q.options.every(person) &&
        q.options.includes(q.answer) &&
        unique(q.options).length === 4,
    );
    assert.ok(
      work(q.source).cast.some((v) => variant(v).person === q.answer),
      q.id,
    );
  }
});
test("search separates 616 and tolerates punctuation and typos", () => {
  for (const id of ["prime", "mcu"])
    assert.ok(search("616").some((e) => e.id === id));
  for (const q of ["Spiderman", "Spider-Man", "Petr Parker"])
    assert.ok(search(q).some((e) => e.id === "peter"));
  assert.ok(search("Ghost-Spider").some((e) => e.id === "gwen"));
});
test("spoiler edges cannot appear in the default graph or search", () => {
  assert.deepEqual(visible(empty), []);
  assert.deepEqual(crossovers("raimi", empty), []);
  for (const claim of claims) {
    const profile = {
      ...empty,
      mode: "My list" as const,
      seen: claim.requires,
    };
    assert.ok(visible(profile).includes(claim));
    assert.ok(!JSON.stringify(entries).includes(claim.text));
    for (const v of claim.cast) {
      assert.ok(!cast(work(claim.work), empty).includes(v));
      assert.ok(cast(work(claim.work), profile).includes(v));
    }
  }
});
test("release and story order stay scoped to the selected world", () => {
  assert.equal(timeline("mcu", true)[0].id, "first");
  assert.equal(timeline("mcu", false)[0].id, "iron");
  assert.ok(timeline("ultimate", false).every((w) => w.world === "ultimate"));
});
