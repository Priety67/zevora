import Listing from "@/components/Listing";
export const metadata = { title: "Kids" };
export default function Page() {
  return <Listing title="Kids" filter={(p) => p.audience === "kids"} />;
}
