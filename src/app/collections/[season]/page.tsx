import { notFound } from "next/navigation";
import Listing from "@/components/Listing";
import { seasons } from "@/config/brand";
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(seasons).map((season) => ({ season }));
export default function Page({ params }: { params: { season: string } }) {
  const s = seasons[params.season as keyof typeof seasons]; if (!s) notFound();
  return <Listing title={`${s.label} collection`} filter={(p) => p.season === params.season} />;
}
