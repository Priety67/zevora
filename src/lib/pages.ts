import { brand } from "@/config/brand";
const P = brand.policy, N = brand.name, D = brand.delivery;
export type Section = { h?: string; p?: string[]; ul?: string[] };
export type Doc = { title: string; intro: string; sections: Section[] };

export const faqs: { group: string; items: { q: string; a: string }[] }[] = [
  { group: "Orders and payments", items: [
    { q: "How do I place an order?", a: "Pick a product, choose size and colour, add it to your bag and go to checkout. You need an account to place an order." },
    { q: "Which payment methods do you accept?", a: "Online payments only: UPI, debit and credit cards and net banking through our payment gateway. We never see or store your card details." },
    { q: "My payment failed but money was deducted. What now?", a: "Do not pay again. A failed payment is normally reversed by your bank automatically. If it is not reversed in a few working days, contact us with your order number and transaction reference." },
    { q: "Can I change my order after placing it?", a: "Yes, until it is dispatched. Contact us as soon as possible with your order number and the change you need." },
  ] },
  { group: "Delivery", items: [
    { q: "How long does delivery take?", a: `We dispatch within ${P.dispatch} and delivery usually takes ${P.delivery} after dispatch. It can take longer for remote PIN codes or during sale periods.` },
    { q: "How much does delivery cost?", a: `Delivery is free on orders above Rs. ${D.freeAbove}. Below that, a delivery fee (currently Rs. ${D.fee}) applies. The exact fee is shown at checkout before you pay.` },
    { q: "How do I track my order?", a: "Open Track order and enter your order number. Once your parcel is handed to the courier you will see the courier name, tracking number and each update." },
  ] },
  { group: "Returns and refunds", items: [
    { q: "What is your return window?", a: `You can request a return within ${P.returnDays} days of delivery for unused items with tags and original packaging.` },
    { q: "When will I get my refund?", a: `After the returned item passes a quick check, the refund goes to your original payment method and usually reaches you within ${P.refund}.` },
    { q: "Can I exchange for a different size?", a: "Yes, subject to stock. Contact us within the return window and we will arrange it." },
  ] },
  { group: "Account and sizing", items: [
    { q: "How do I find my size?", a: "Check the Size guide for measuring tips, and the product page for fit notes such as regular or oversized. If you are between sizes, choose the larger one for oversized styles only if you want an extra baggy fit." },
    { q: "I forgot my password.", a: "On the login page, type your email and tap Forgot password. We will send a reset link." },
  ] },
];

export const docs: Record<string, Doc> = {
  about: { title: `About ${N}`, intro: `${N} makes clothing for men, women and kids around one simple idea: ${brand.tagline.toLowerCase()}.`, sections: [
    { h: "What we make", p: ["Everyday pieces that look good and feel easy: oversized tees, hoodies, jackets, denim, dresses and kidswear. We design for how people really dress now, relaxed, layered and a little bold."] },
    { h: "Made for every season", p: ["Our collections follow the Indian year: warm layers for winter, light breathable fabrics for summer and quick-dry pieces for the rains. Our wardrobe essentials work across seasons, so you can buy less and wear more."] },
    { h: "What you can expect", ul: ["Clear prices with the original price and discount shown.", "Material and washing instructions on every product page.", "Online payments through a trusted gateway, with no card details stored by us.", "Order tracking from dispatch to doorstep."] },
    { h: "Say hello", p: ["Questions, ideas or feedback? Visit the Contact page. We read every message."] },
  ] },
  faq: { title: "Frequently asked questions", intro: "Quick answers about orders, delivery, returns and sizing.", sections: [] },
  "size-guide": { title: "Size guide", intro: "A few minutes with a measuring tape saves you a return.", sections: [
    { h: "How to measure", ul: ["Chest: around the fullest part of your chest, under the arms, keeping the tape level.", "Waist: around your natural waist, just above the belly button.", "Hip: around the fullest part of your hips.", "Length: from the top of the shoulder down to where you want the garment to end.", "Kids: use height first, then age as a guide, as children of the same age vary a lot."] },
    { h: "Understanding fit", ul: ["Regular: follows the body with room to move.", "Oversized: cut wider and longer on purpose. Take your usual size for the intended baggy look.", "Slim: closer to the body. Size up if you prefer comfort."] },
    { h: "Still unsure?", p: ["Compare your measurements with a garment that fits you well, or write to us with your height and weight and we will suggest a size."] },
  ] },
  "shipping-policy": { title: "Shipping policy", intro: `How and when we deliver your ${N} order.`, sections: [
    { h: "Where we deliver", p: ["We deliver to serviceable PIN codes across India. If your PIN code cannot be served you will be told at checkout."] },
    { h: "Dispatch and delivery time", ul: [`Orders are dispatched within ${P.dispatch} of payment confirmation.`, `Delivery usually takes ${P.delivery} after dispatch.`, "Remote areas, festivals, sale periods and weather can add delay."] },
    { h: "Delivery charges", p: [`Delivery is free on orders above Rs. ${D.freeAbove}. Below that, a delivery fee (currently Rs. ${D.fee}) applies. The fee is always shown at checkout before payment.`] },
    { h: "Courier and tracking", p: ["We ship through independent courier partners. After dispatch, the courier name and tracking number are added to your order and shown on the Track order page."] },
    { h: "Delivery attempts", p: ["Please keep your phone reachable. If delivery fails, the courier may retry. After repeated failed attempts the parcel may return to us, and we will contact you about reshipping."] },
    { h: "Address changes", p: ["You can change the delivery address only before dispatch. Contact us quickly with your order number."] },
    { h: "Damaged or wrong item", p: ["If your parcel arrives damaged or you receive the wrong item, contact us within 48 hours of delivery with your order number and clear photos. We will sort it out with a replacement or refund."] },
  ] },
  "returns-refunds": { title: "Returns and refunds", intro: "Not right? Here is how returns and refunds work.", sections: [
    { h: "Return window", p: [`You can request a return within ${P.returnDays} days of delivery.`] },
    { h: "What can be returned", ul: ["Items that are unused, unwashed and unworn.", "Items with all tags and original packaging.", "Items that are not marked non-returnable on the product page."] },
    { h: "How to request a return", ul: ["Contact us with your order number, the item and the reason.", "Share clear photos if the item is damaged, defective or not as described.", "We confirm the return and arrange pickup or tell you where to send it."] },
    { h: "Refunds", p: [`Once the returned item reaches us and passes a quick check, the refund is made to your original payment method. It usually reaches you within ${P.refund}, depending on your bank. Delivery fees are refunded only if the return is due to our error.`] },
    { h: "Exchanges", p: ["Size exchanges are available subject to stock. Contact us within the return window."] },
    { h: "Items we cannot accept", p: ["Used, washed or altered items, items without tags, and items marked non-returnable cannot be returned."] },
  ] },
  "cancellation-policy": { title: "Cancellation policy", intro: "You can cancel an order until it is dispatched.", sections: [
    { h: "Cancelling before dispatch", p: ["Contact us with your order number as soon as possible. If the order has not been dispatched, we cancel it and refund the full amount to your original payment method."] },
    { h: "After dispatch", p: [`Once an order is dispatched it cannot be cancelled. You can still return it under our Returns and refunds policy within ${P.returnDays} days of delivery.`] },
    { h: "Cancellation by us", p: ["We may cancel an order if an item goes out of stock, a payment cannot be verified, or the address cannot be served. You will be informed and refunded in full."] },
    { h: "Refund timeline", p: [`Refunds for cancelled orders usually reach you within ${P.refund}, depending on your bank.`] },
  ] },
  "privacy-policy": { title: "Privacy policy", intro: `How ${N} collects, uses and protects your information.`, sections: [
    { h: "Information we collect", ul: ["Account details: name, email address and password (stored in protected form).", "Order details: items, delivery address, phone number and order history.", "Optional location: only if you tap Use my current location at checkout and allow your browser to share it.", "Consent records: the version of our Terms and Privacy Policy you accepted and when.", "Technical data: basic data needed to keep you logged in and keep the site secure."] },
    { h: "How we use it", ul: ["To create your account and process and deliver your orders.", "To send order updates and respond to your queries.", "To prevent fraud and keep the website secure.", "To improve our products and website."] },
    { h: "Who we share it with", p: ["We share only what is needed with service providers who help us run the store: our hosting and database providers, the payment gateway, and courier partners (name, phone and address for delivery). Card and UPI details are handled by the payment gateway and are never stored by us. We do not sell your personal data."] },
    { h: "How long we keep it", p: ["We keep order and account data as long as needed to serve you and to meet legal and accounting requirements."] },
    { h: "Your choices", ul: ["Ask to see, correct or delete your data by contacting us.", "Location is never accessed without your permission, and you can enter an address manually instead.", "If you enable notifications, you can turn them off in your browser or device settings at any time."] },
    { h: "Security", p: ["We use secure connections and access controls, and customers can see only their own records. No online service is completely risk free, so please use a strong, unique password."] },
    { h: "Changes", p: ["We may update this policy. The latest version is always on this page."] },
  ] },
  terms: { title: "Terms and conditions", intro: `Please read these terms before using ${N}. By creating an account or placing an order, you agree to them.`, sections: [
    { h: "Using the website", p: ["You must provide accurate information and keep your login details private. You are responsible for activity on your account. You must not misuse the site, attempt to access other accounts or admin areas, or interfere with its operation."] },
    { h: "Products and pricing", p: ["We try to show colours, sizes and prices accurately, but screens differ and errors can happen. If a price or detail is wrong, we may cancel the order and refund you in full. Prices are in Indian rupees and shown at checkout before payment."] },
    { h: "Orders", p: ["An order is confirmed only after your payment is verified by our system. We may refuse or cancel orders for stock issues, payment problems or suspected misuse."] },
    { h: "Payments", p: ["Payments are processed by a third-party payment gateway. We do not store your card details."] },
    { h: "Delivery, returns and cancellations", p: ["These are covered by our Shipping policy, Returns and refunds policy and Cancellation policy, which form part of these terms."] },
    { h: "Intellectual property", p: [`All content on this website, including the ${N} name, logo, text and images, belongs to us or our licensors. You may not copy or reuse it without permission.`] },
    { h: "Limitation of liability", p: ["To the extent permitted by law, we are not liable for indirect or consequential loss, or for delays caused by events outside our control such as courier delays or network failures."] },
    { h: "Governing law", p: [`These terms are governed by the laws of ${P.jurisdiction}.`] },
    { h: "Changes and contact", p: ["We may update these terms and will change the version date when we do. For questions, use the Contact page."] },
  ] },
};
