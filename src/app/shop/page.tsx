import Listing from "@/components/Listing";
export const metadata = { title: "Shop all" };
export default function Page() {
  return <Listing title="Shop all" filter={() => true} />;
}
