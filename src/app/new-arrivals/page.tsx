import Listing from "@/components/Listing";
export const metadata = { title: "New arrivals" };
export default function Page() {
  return <Listing title="New arrivals" filter={(p) => !!p.isNew} />;
}
