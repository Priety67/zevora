import { brand } from "@/config/brand";
import { money } from "@/lib/orders";

export type OrderEmailItem = {
  product_name: string;
  size?: string;
  color?: string;
  qty: number;
  price: number;
};

export async function sendOrderConfirmationEmail(params: {
  to: string;
  orderNo: string;
  customerName?: string | null;
  items: OrderEmailItem[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  addressText: string;
}) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey || !params.to) return;

  const from = process.env.RESEND_FROM_EMAIL?.trim() || "Zevora Clothes <support@zevoraclothes.shop>";
  const trackUrl = `${brand.site}/account/orders/${encodeURIComponent(params.orderNo)}`;

  const rowsHtml = params.items
    .map(
      (it) => `
      <tr>
        <td style="padding:8px 0;border-bottom:1px solid #eee;font-size:14px;">
          <strong>${it.product_name}</strong><br/>
          <span style="color:#666;font-size:12px;">${[it.size && `Size ${it.size}`, it.color, `Qty ${it.qty}`].filter(Boolean).join(" · ")}</span>
        </td>
        <td style="padding:8px 0;border-bottom:1px solid #eee;text-align:right;font-size:14px;">
          ${money(it.price * it.qty)}
        </td>
      </tr>`
    )
    .join("");

  const html = `
  <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#15181C;background:#f8f9fa;">
    <div style="background:#ffffff;border-radius:16px;padding:24px;border:1px solid #eaeaea;">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:16px;">
        <img src="https://zevoraclothes.shop/logo.jpg" alt="Zevora" width="36" height="36" style="border-radius:8px;" />
        <span style="font-size:18px;font-weight:bold;letter-spacing:-0.3px;">Zevora Clothes</span>
      </div>
      <h1 style="margin:0 0 8px;font-size:22px;">Order Confirmed!</h1>
      <p style="margin:0 0 16px;color:#555;font-size:14px;">
        Hi ${params.customerName || "there"}, thank you for shopping with <strong>Zevora Clothes</strong>. Your payment has been verified.
      </p>
      <div style="background:#f3f5f6;border-radius:10px;padding:12px 16px;margin-bottom:18px;font-size:13px;">
        <strong>Order ID:</strong> ${params.orderNo}<br/>
        <strong>Delivery To:</strong> ${params.addressText}
      </div>
      <table style="width:100%;border-collapse:collapse;">
        ${rowsHtml}
      </table>
      <div style="margin-top:14px;font-size:13px;color:#444;">
        <div style="display:flex;justify-content:space-between;margin-bottom:4px;"><span>Subtotal:</span> <strong>${money(params.subtotal)}</strong></div>
        ${params.discount > 0 ? `<div style="display:flex;justify-content:space-between;margin-bottom:4px;color:#059669;"><span>Discount:</span> <strong>-${money(params.discount)}</strong></div>` : ""}
        <div style="display:flex;justify-content:space-between;margin-bottom:8px;"><span>Delivery:</span> <strong>${params.deliveryFee === 0 ? "Free" : money(params.deliveryFee)}</strong></div>
        <div style="display:flex;justify-content:space-between;font-size:16px;border-top:1px solid #ddd;padding-top:8px;"><span>Total Paid:</span> <strong>${money(params.total)}</strong></div>
      </div>
      <div style="margin-top:24px;text-align:center;">
        <a href="${trackUrl}" style="display:inline-block;background:#15181C;color:#ffffff;text-decoration:none;padding:12px 24px;border-radius:999px;font-size:14px;font-weight:bold;">
          Track Your Order
        </a>
      </div>
      <p style="margin-top:20px;font-size:12px;color:#888;text-align:center;">
        Need help? Reply to this email or reach us at support@zevoraclothes.shop
      </p>
    </div>
  </div>`;

  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [params.to],
      reply_to: "support@zevoraclothes.shop",
      subject: `Order Confirmed (${params.orderNo}) — Zevora Clothes`,
      html,
    }),
  }).catch(() => {});
}
