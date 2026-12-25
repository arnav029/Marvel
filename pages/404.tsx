import Link from "next/link";
import Head from "next/head";
export default function Missing() {
  return (
    <main className="wrap page">
      <Head>
        <title>Page not found · VerseAtlas</title>
      </Head>
      <h1>Off the map</h1>
      <p>This entry isn’t in the atlas.</p>
      <Link className="btn primary" href="/">
        Return to the atlas
      </Link>
    </main>
  );
}
