import Listing from "@/components/Listing";
export const metadata = { title: "Women" };
export default function Page() {
  return <Listing title="Women" filter={(p) => p.audience === "women"} />;
}
