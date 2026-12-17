import Listing from "@/components/Listing";
export const metadata = { title: "Trending now" };
export default function Page() {
  return <Listing title="Trending now" filter={(p) => !!p.trending} />;
}
