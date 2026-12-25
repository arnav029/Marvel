import Head from "next/head";
import type { GetStaticPaths, GetStaticProps } from "next";
import { entries, pages, entry, href } from "../lib/atlas";
import { Explore } from "../components/Explore";
import { Detail, IndexPage, GuideDetail } from "../components/Catalog";
import {
  Compare,
  Timeline,
  Collection,
  About,
  Discover,
} from "../components/Tools";
export const getStaticPaths: GetStaticPaths = async () => ({
  paths: [
    "/",
    ...pages.map((p) => "/" + p),
    ...entries.map((e) => href(e.id).slice(0, -1)),
  ],
  fallback: false,
});
export const getStaticProps: GetStaticProps = async ({ params }) => ({
  props: { path: params?.path || [] },
});
export default function Page({ path }: { path: string[] }) {
  const [section, id] = path;
  const name = id
    ? entry(id).name + (section === "variants" ? " · " + entry(id).sub : "")
    : section
      ? section[0].toUpperCase() + section.slice(1)
      : "Explore the Multiverse";
  return (
    <>
      <Head>
        <title>{name + " · VerseAtlas"}</title>
        <meta
          name="description"
          content="An independent guide to Marvel realities, characters and connected stories."
        />
      </Head>
      <main key={path.join("/")}>
        {!section || section === "multiverse" ? (
          <Explore full={!!section} />
        ) : section === "compare" ? (
          <Compare />
        ) : section === "timeline" ? (
          <Timeline />
        ) : section === "collection" ? (
          <Collection />
        ) : section === "about" ? (
          <About />
        ) : section === "discover" ? (
          <Discover />
        ) : id ? (
          section === "guides" ? (
            <GuideDetail id={id} />
          ) : (
            <Detail id={id} />
          )
        ) : (
          <IndexPage section={section} />
        )}
      </main>
    </>
  );
}
