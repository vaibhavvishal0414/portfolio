import { content } from "../../../content";
import CaseStudy from "./case";

export function generateStaticParams() {
  return (content.work || []).map((p) => ({ slug: p.slug }));
}

/* `params` is a Promise from Next 15 onward, and awaiting it is not
   optional: reading `params.slug` straight off it gives undefined, the
   lookup below finds no project, and the page renders as a blank white
   screen with no error in the console. Which is exactly what this page
   did in production until it was caught. */
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = (content.work || []).find((x) => x.slug === slug);
  if (!p) return { title: content.name };
  return {
    title: `${p.title} — ${content.name}`,
    description: p.overview,
  };
}

export default async function Page({ params }) {
  const { slug } = await params;
  return <CaseStudy slug={slug} />;
}
