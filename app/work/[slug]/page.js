import { content } from "../../../content";
import CaseStudy from "./case";

export function generateStaticParams() {
  return (content.work || []).map((p) => ({ slug: p.slug }));
}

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
