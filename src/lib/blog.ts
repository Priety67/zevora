export type Post = { slug: string; title: string; description: string; date: string; mins: number; sections: { h: string; p: string[] }[]; links: [string, string][] };
export const posts: Post[] = [
  { slug: "gen-z-fashion-trends-to-wear-this-season", title: "Gen Z Fashion Trends to Wear This Season", description: "Oversized fits, layering and easy streetwear: the Gen Z style ideas worth wearing this season and how to make them your own.", date: "2026-11-26", mins: 3,
    sections: [
      { h: "Relaxed fits are the new default", p: ["Oversized tees, wide-leg trousers and loose hoodies keep showing up in Gen Z wardrobes because they are comfortable and easy to style. The trick is balance: pair one loose piece with something more fitted so the outfit still looks intentional."] },
      { h: "Layering is a style, not just a winter need", p: ["A tee under an open shirt, a hoodie under a jacket, a light knit over a dress. Layers add depth and let one outfit work across mornings and evenings."] },
      { h: "Clean basics, one loud detail", p: ["Neutral colours as a base and one standout piece, such as a bold jacket, a bright dress or a graphic tee, is the simplest way to look put together without effort."] },
      { h: "Comfort that lasts", p: ["Look for breathable fabrics, a fit that lets you move and washing instructions you will actually follow. Clothes you are comfortable in are clothes you wear again."] },
    ], links: [["Shop trending now", "/trending"], ["See new arrivals", "/new-arrivals"]] },
  { slug: "how-to-layer-winter-clothes-without-looking-bulky", title: "How to Layer Winter Clothes Without Looking Bulky", description: "A simple base, mid and outer layer formula for staying warm in winter while keeping your outfit sharp.", date: "2026-11-25", mins: 3,
    sections: [
      { h: "Start with a thin base layer", p: ["A fitted cotton tee or thermal sits against the skin and traps warmth without adding bulk."] },
      { h: "Add one warm middle layer", p: ["A sweater, sweatshirt or fleece hoodie does most of the heating. Choose one thick piece, not three medium ones."] },
      { h: "Finish with a shaped outer layer", p: ["A puffer or jacket that fits across the shoulders keeps the outline neat. Leave it open to show the layers underneath."] },
      { h: "Keep colours and lengths in order", p: ["Stay within two or three colours and let each layer peek out slightly longer than the one above for a clean, deliberate look."] },
    ], links: [["Shop the winter collection", "/collections/winter"]] },
  { slug: "oversized-t-shirt-fit-guide", title: "Oversized T-Shirt Fit Guide: How to Pick the Right Size", description: "How an oversized tee should fit, which size to choose and how to style it for a clean streetwear look.", date: "2026-11-24", mins: 3,
    sections: [
      { h: "What oversized really means", p: ["An oversized tee is cut wider through the chest and longer in the body on purpose, usually with dropped shoulders. It should look relaxed, not like a wrong size."] },
      { h: "Which size should you pick?", p: ["For the intended baggy look, choose your usual size and check the product page fit notes. Go one size up only if you want an extra loose, dramatic fit."] },
      { h: "Check these three points", p: ["Shoulder seam should sit slightly below your shoulder, sleeves should end between elbow and mid-bicep, and the hem should fall around mid-hip."] },
      { h: "Style it", p: ["Pair with straight jeans or wide trousers and clean sneakers. Tucking only the front corner gives shape without losing the relaxed feel."] },
    ], links: [["Browse men", "/men"], ["Size guide", "/size-guide"]] },
  { slug: "monsoon-outfit-ideas-stay-dry-and-stylish", title: "Monsoon Outfit Ideas: Stay Dry and Stylish", description: "Quick-dry fabrics, smart layers and rain-ready outfit ideas for the monsoon season.", date: "2026-11-23", mins: 3,
    sections: [
      { h: "Choose quick-dry fabrics", p: ["Light synthetics and blends dry far faster than heavy denim or thick cotton. Pick tops and trousers that will not stay damp for hours."] },
      { h: "Carry a light shell", p: ["A packable rain jacket or shell protects without the weight. Brighter colours also help you stay visible in dull, grey weather."] },
      { h: "Mind the hemline", p: ["Cropped or ankle-length trousers avoid dragging in puddles. Shorts and midi dresses are practical choices too."] },
      { h: "Dress the kids for it too", p: ["A light rain jacket and a spare set of clothes make school runs and park trips far easier."] },
    ], links: [["Shop the monsoon collection", "/collections/monsoon"], ["Kidswear", "/kids"]] },
  { slug: "build-a-capsule-wardrobe-for-every-season", title: "Build a Capsule Wardrobe for Every Season", description: "A short list of versatile pieces that work in every season so you can buy less and wear more.", date: "2026-11-22", mins: 3,
    sections: [
      { h: "Start with versatile basics", p: ["A few well-fitting tees, one pair of good jeans, one pair of relaxed trousers and a neutral hoodie can be mixed into dozens of outfits."] },
      { h: "Add season-specific layers", p: ["Keep one light jacket for summer evenings and rain, and one warmer layer for winter. Swap these as the weather changes."] },
      { h: "Pick a colour palette", p: ["When most pieces share a palette, everything goes with everything. Add one or two accent colours for personality."] },
      { h: "Buy for wear, not for the sale", p: ["Ask whether you can style a piece at least three ways. If yes, it earns its place in your wardrobe."] },
    ], links: [["Shop all", "/shop"], ["Best sellers", "/best-sellers"]] },
];
