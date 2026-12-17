import Listing from "@/components/Listing";
export const metadata = { title: "Best sellers" };
export default function Page() {
  return <Listing title="Best sellers" filter={(p) => !!p.best} />;
}
