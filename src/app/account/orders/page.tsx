import { supabaseServer } from "@/lib/supabase/server";
import LoginPrompt from "@/components/LoginPrompt";
import OrdersClient, { type OrderWithItems } from "@/components/OrdersClient";

export const metadata = { title: "My orders" };
export const dynamic = "force-dynamic";

export default async function Orders() {
  let user: { id: string } | null = null;
  let orders: OrderWithItems[] = [];
  try {
    const sb = supabaseServer();
    user = (await sb.auth.getUser()).data.user;
    if (user) {
      orders = ((
        await sb
          .from("orders")
          .select("*, order_items(product_name,size,color,qty)")
          .eq("user_id", user.id)
          .eq("is_test", false)
          .order("created_at", { ascending: false })
      ).data ?? []) as OrderWithItems[];
    }
  } catch {
    user = null;
  }

  if (!user) return <LoginPrompt text="Please log in to see your orders." />;

  return (
    <section className="mx-auto max-w-3xl px-4 py-10 md:px-8">
      <h1 className="font-display text-3xl font-bold tracking-tight">My Orders</h1>
      <OrdersClient orders={orders} />
    </section>
  );
}
