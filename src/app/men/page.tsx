import Listing from "@/components/Listing";
export const metadata = { title: "Men" };
export default function Page() {
  return <Listing title="Men" filter={(p) => p.audience === "men"} />;
}
