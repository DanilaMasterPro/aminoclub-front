<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Project architecture

- Use Bun for package commands. Do not introduce npm or yarn lockfiles.
- `app/` contains only Next.js route entry points, root layout and global CSS.
- Reusable UI belongs in `components/` (for example `Header`, `Footer`, `Button`).
- `Button` accepts a text `label`, optional `href`, `variant`, `icon="cart"`, and `showArrow`; do not pass nested markup into it.
- All `Button` variants share the base internal padding; only add local spacing overrides for a deliberate component-specific exception.
- Footer link groups omit the underline on every group's final link across all breakpoints.
- Footer social links use a `#fff1dd` circular fill with a subtle border.
- Footer feature icons use 67px artwork cells so their images are not constrained by the text grid.
- Footer feature icons use transparent WebP artwork in `#009003`, generated from the approved design references.
- The Footer quality-and-safety callout reuses the 67px WebP shield icon.
- A page is assembled in `screens/<page>/<Page>Screen.tsx`; UI used by one screen only belongs in its `components/` directory.
- Keep admin route screens directly in `screens/admin/`; put reusable admin UI in `screens/admin/components/` and admin screen state/API logic in `screens/admin/hooks/`, using hook names that identify their owning screen or workflow.
- Put public static assets in `public/` and reference them with root-relative paths (for example `/images/hero.png`).
- Keep temporary data that will later be received from the backend in `mock/`; screen components consume mock data through imports instead of owning it inline.
- For horizontal, touch-friendly carousels use `swiper`; keep their slide data in `mock/` until the corresponding API is connected. Category tabs must filter their mock data and reset the carousel to its first slide.
- Keep each home catalog product's presentational markup in `screens/home/components/ProductCard.tsx`; `Products.tsx` owns only the category tabs and carousel.
- The home catalog currently shows two fixed carousels in `Products.tsx`: proteins (category slug `protein`), then every other category as the amino acids row. A row with no products on sale is not rendered. The category tabs are commented out there, not removed.
- Keep each home testimonial's presentational markup in `screens/home/components/TestimonialCard.tsx`; `Testimonials.tsx` owns only the Swiper configuration.
- Keep the desktop CTA heading and its parent container constrained to 1000px so it wraps naturally in two lines without manual breaks.
- The CTA uses `CAT.png` on desktop and the square `cta-mobile-v2.png` on mobile. Its mobile layout mirrors About: a square image above a `#f8f8f8` copy zone with the same divider, typography, and padding, without a CTA button.
- On mobile, product category tabs remain in one horizontal, touch-scrollable row rather than wrapping.
- On mobile, each product carousel slide fills the full available section width; do not reveal a partial next card.
- Typography uses Inter for interface text and the locally bundled Helvetica Neue where explicitly needed. Only its 400 weight is bundled (a woff2 subset: Latin, Cyrillic, basic punctuation), so keep `font-normal` on that family; add another weight only as a subset woff2.
- Page weight: show raster images through `next/image` (or `getImageProps`), never as a CSS `background-image`, because CSS backgrounds skip the WebP conversion and resizing. Product card videos use `preload="none"` and start on hover only. A changed image in `public/` must get a new file name (optimized copies are cached for 31 days).
- On phones the cookie notice is a single 44px row docked to the bottom; it must not cover the hero CTA.
- The informational popup (`SiteNotice`, admin → Настройки → «Инфо-окно») is rendered by the root layout from the `notice` site setting, on every route except `/admin`. A closed notice is remembered by a hash of its title and text: in `sessionStorage` for "every visit", in `localStorage` for "once". Its text is plain: a blank line starts a paragraph, and spacing grows with the level (paragraphs 12px, heading to text 24px, text to button 32px); short words and numbers are glued to the next word with a non-breaking space.
- The page background is `#F5F3ED`; product cards use `#FCFBF8`.
- Use Tailwind utility classes for component styling; keep `app/globals.css` limited to tokens and global reset rules.
- `ScrollMotion` is the sole global client-side motion layer: it uses Lenis for smooth wheel and anchor scrolling, and GSAP with `IntersectionObserver` for one-time `fadeInUp` reveals on elements marked `data-fade-up` (with optional `data-fade-up-delay`). It observes dynamically rendered cards as well, respects `prefers-reduced-motion`, and must not prevent page scrolling over Swipers.
- Avoid fluid CSS sizing functions in component classes. Use readable Tailwind values (for example `text-xl`, `text-[42px]`, `p-10`) and explicit breakpoint utilities for responsive adjustments.
- Section spacing is owned by `HomeScreen`: normal adjacent sections use the shared gap, while the benefits section adds the same amount as external margin to create a deliberate double interval on desktop only.
- The home hero uses a desktop and a dedicated portrait mobile background (`public/images/hero-v4.png` and `hero-mobile-v3.png`) in one `<picture>`, so only the needed one is downloaded; keep the left side of the desktop asset visually clear for the headline. On mobile, reserve the upper area for the product artwork and place the copy and CTA in the `#f8f8f8` lower zone, using the light button variant.
- The home hero presents an eyebrow, headline, supporting description, and CTA in the same order on desktop; on mobile, its lower copy zone follows the About section's title, divider, body, and 20px-horizontal/32px-vertical padding treatment.
- Keep the home hero headline as a single phrase: use a width constraint instead of manual `<br>` tags, allowing the browser to wrap naturally. On mobile, the hero is content-height based: a 435px product image (400px on narrow screens) sits above the lower copy zone.
