# Design QA — 精选目录、腕表详情与简体中文

## Evidence

- Source visual truth: `/var/folders/l6/jnz69n6d6qg9z02wf8_s8dw40000gp/T/codex-clipboard-b251e336-2232-409a-a463-0fc9689479f0.png`
- Browser-rendered catalogue: `/Users/Mannmo/Documents/天時/website/qa-catalogue-desktop.png`
- Browser-rendered product detail: `/Users/Mannmo/Documents/天時/website/qa-product-detail-desktop.png`
- Browser-rendered mobile product detail: `/Users/Mannmo/Documents/天時/website/qa-product-detail-mobile.png`
- Combined source / implementation comparison: `/Users/Mannmo/Documents/天時/website/qa-comparison-product-flow.png`

## Normalization

- Source pixels: 1689 × 954.
- Desktop catalogue pixels: 1793 × 1132; browser CSS content viewport 1793 × 1132, device scale factor 1.
- Desktop detail pixels: 1793 × 1132; browser CSS content viewport 1793 × 1132, device scale factor 1.
- Mobile detail pixels: 390 × 844; browser CSS viewport 390 × 844, device scale factor 1.
- The source and catalogue implementation represent the same dark-theme watch-selection state. The new detail page is an intentional continuation of that state rather than a source clone.
- State: dark theme, catalogue landing, individual product detail, mobile product detail, mobile navigation, inquiry form and success confirmation.

## Full-view comparison evidence

The combined comparison confirms that the new catalogue preserves the source section's four-column product rhythm, black editorial canvas, warm gold accent, serif product names, monochrome imagery, compact labels and restrained density. The new “全部腕表” header creates a clear destination without changing the established visual language. The detail page reuses the same image, label, typography, colors and square geometry, making the transition from card to product feel continuous.

## Focused-region comparison evidence

The upper product grid and first detail hero are large enough in the combined comparison to judge typography, card proportions, image crops, button hierarchy and route continuity. A separate focused crop was not needed because these elements remain readable at the comparison's original 1800 × 1196 pixels. Mobile detail evidence was inspected independently at 1:1 size.

## Findings

- No actionable P0, P1 or P2 findings remain.
- P3: current product names, descriptions, specifications and availability are realistic concept content and should later be replaced by CMS inventory.

## Required fidelity surfaces

### Fonts and typography

- Chinese UI and body copy use Noto Sans SC / PingFang SC fallbacks; display headings keep the established Cormorant Garamond / serif character.
- Simplified Chinese headings, metadata, buttons, navigation, form labels and status text render without truncation or awkward desktop wrapping.
- Product-detail hierarchy remains clear on mobile: image, label, product name, Chinese title, description, price status and actions.

### Spacing and layout rhythm

- Catalogue grid matches the source's four-card desktop rhythm and collapses safely for narrow screens.
- Detail hero uses a balanced two-column desktop split and a linear mobile stack.
- No horizontal overflow, overlapping buttons or hidden persistent controls were found at 390 × 844.

### Colors and visual tokens

- Existing charcoal, ivory and champagne-gold tokens remain consistent across collection, catalogue, detail, dialog and responsive navigation.
- Primary and secondary actions are visually distinct in both dark and light themes.

### Image quality and asset fidelity

- All product and craftsmanship visuals remain real raster assets with consistent monochrome luxury art direction.
- Product images reuse the collection-card source for route continuity and maintain stable crops.
- No fake illustration, inline SVG, CSS drawing, emoji or placeholder asset was introduced.

### Copy and content

- All user-facing Chinese copy in the source application was converted to Simplified Chinese.
- Product-detail content includes description, price-enquiry status, specifications, private-viewing context and related products.
- “查看全部腕表” is available from the collection, product-detail and related-product contexts.

## Interaction and accessibility checks

- Tested clicking a featured product image/title/detail link into `#/product/:id`.
- Tested “查看全部腕表” into `#/catalogue` and verified four product cards.
- Tested return navigation to `#collection`.
- Tested enquiry dialog inputs, submission and visible success confirmation.
- Tested mobile menu open/close state and Simplified Chinese navigation labels.
- Tested direct route reload at 390 × 844 and verified route-driven scroll-to-top.
- Browser console errors checked: none.

## Comparison history

### Iteration 1

- Earlier finding: **P2 — direct mobile detail reload retained the previous scroll position**, so the product page could open below its intended first view.
- Fix made: added route-driven `window.scrollTo(0, 0)` when catalogue or product routes change.
- Post-fix evidence: `/Users/Mannmo/Documents/天時/website/qa-product-detail-mobile.png` starts at the announcement bar and product hero with `scrollY = 0`.

### Final pass

- Post-fix source/implementation evidence: `/Users/Mannmo/Documents/天時/website/qa-comparison-product-flow.png`.
- No actionable P0, P1 or P2 visual, responsive, interaction, typography, spacing, color, asset or copy findings remain.

## Implementation Checklist

- [x] Featured products open dedicated detail routes.
- [x] Catalogue has a visible “查看全部腕表” entry point.
- [x] All visible website Chinese copy is Simplified Chinese.
- [x] Desktop and mobile product routes are responsive.
- [x] Inquiry flow and mobile navigation remain functional.

final result: passed
