---
name: Sridhar Malladi Portfolio
description: A living charcoal studio for useful tools and small experiments.
colors:
  ground: "#25272c"
  ground-deep: "#202227"
  surface: "#303239"
  ink: "#f1eee7"
  muted: "#b5b3bd"
  line: "rgba(227, 220, 236, .17)"
  lavender: "#c4b4d6"
  pink: "#e0b6c3"
  ribbon-lilac: "#b8a5c7"
  ribbon-blue: "#929eb7"
  image-light: "#eee5fa"
  ribbon-lilac-edge: "#b8a5c755"
  ribbon-pink-edge: "#e0b6c333"
  ribbon-blue-edge: "#929eb744"
  ribbon-sheen: "#c4b4d615"
  image-light-wash: "#eee5fa12"
  status-ground: "#25272cf2"
  action-rule: "#c4b4d65c"
  hero-scrim-center: "#25272cdd"
  hero-scrim-edge: "#25272c80"
  reading-scrim: "rgba(37, 39, 44, .65)"
typography:
  display:
    fontFamily: '"Schibsted Grotesk Variable", "Helvetica Neue", sans-serif'
    fontSize: "clamp(80px, 10vw, 152px)"
    fontWeight: 450
    lineHeight: 0.95
    letterSpacing: "-0.04em"
  headline:
    fontFamily: '"Schibsted Grotesk Variable", "Helvetica Neue", sans-serif'
    fontSize: "48px"
    fontWeight: 450
    lineHeight: 1
    letterSpacing: "-0.035em"
  project-title:
    fontFamily: '"Schibsted Grotesk Variable", "Helvetica Neue", sans-serif'
    fontSize: "clamp(25px, 2.9vw, 43px)"
    fontWeight: 450
    lineHeight: 1.08
    letterSpacing: "-0.035em"
  body:
    fontFamily: '"Schibsted Grotesk Variable", "Helvetica Neue", sans-serif'
    fontSize: "18px"
    lineHeight: 1.7
  label:
    fontFamily: '"Schibsted Grotesk Variable", "Helvetica Neue", sans-serif'
    fontSize: "13px"
  status:
    fontSize: "9px"
  status-open:
    fontSize: "10px"
  technology:
    fontSize: "11px"
  action:
    fontSize: "12px"
  teaser-mobile-open:
    fontSize: "14px"
    lineHeight: 1.5
  intro-mobile:
    fontSize: "15px"
    lineHeight: 1.65
  summary-mobile:
    fontSize: "16px"
    lineHeight: 1.65
  intro:
    fontSize: "17px"
    lineHeight: 1.65
  project-title-open:
    fontSize: "clamp(38px, 5vw, 68px)"
    fontWeight: 450
    lineHeight: 1.08
    letterSpacing: "-0.035em"
  project-title-mobile-open:
    fontSize: "37px"
    fontWeight: 450
    lineHeight: 1.08
    letterSpacing: "-0.035em"
  headline-mobile:
    fontSize: "36px"
    fontWeight: 450
    lineHeight: 1
    letterSpacing: "-0.035em"
  display-mobile:
    fontSize: "clamp(68px, 16.6vw, 115px)"
    fontWeight: 450
    lineHeight: 0.99
    letterSpacing: "-0.04em"
rounded:
  control: "4px"
  project: "5px"
  preview: "8px"
  tag: "30px"
spacing:
  compact: "8px"
  small: "12px"
  medium: "24px"
  large: "28px"
  section-heading: "48px"
  frame-mobile: "20px"
  frame-tablet: "36px"
  frame-desktop: "56px"
components:
  navigation-link:
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    height: "44px"
  project-toggle:
    textColor: "{colors.ink}"
    typography: "{typography.project-title}"
    height: "48px"
  project-link:
    textColor: "{colors.ink}"
    padding: "7px 0"
    height: "44px"
  project-link-hover:
    textColor: "{colors.pink}"
  demo-button:
    backgroundColor: "{colors.lavender}"
    textColor: "{colors.ground-deep}"
    rounded: "{rounded.control}"
    padding: "12px 16px"
    height: "48px"
  demo-button-hover:
    backgroundColor: "{colors.pink}"
  technology-tag:
    textColor: "{colors.lavender}"
    rounded: "{rounded.tag}"
    padding: "7px 12px"
---

# Design System: Sridhar Malladi Portfolio

## Overview

**Creative North Star: "The Living Studio"**

A continuous charcoal field carries translucent moving ribbons and the actual work. Warm ivory type, lavender annotations, and soft pink signals keep the atmosphere comfortable while real product screenshots provide the visual evidence.

The portfolio is an experience: a large kinetic headline introduces a suspended ReadHelp preview, then a compact project index opens into generous showcases. The same image moves between states; controls remain quiet and direct links remain visible. Every project and factual detail survives the change of visual world.

**Key Characteristics:**

- Continuous charcoal, warm type, and restrained pastel signals.
- Translucent ribbons that remain active at rest.
- Real project images that transform into expanded showcases.
- One grotesk voice with large type and generous outer margins.
- Complete static content and reduced-motion fallbacks.

## Colors

The palette pairs a comfortable dark ground with warm ivory and low-chroma lavender and pink.

### Primary

- **Lavender** (#c4b4d6): Project tags, toggle affordances, selection, and demo-button fill.
- **Soft Pink** (#e0b6c3): Focus outlines, wordmark petals, live dots, hover accents, and navigation underlines.

### Neutral

- **Charcoal** (#25272c): Continuous page ground.
- **Deep Charcoal** (#202227): Demo-button text and embedded-demo background.
- **Slate** (#303239): Email-copy error surface.
- **Warm Ivory** (#f1eee7): Primary text and status labels.
- **Quiet Lilac Gray** (#b5b3bd): Supporting copy, clock label, captions, and footer.
- **Translucent Lilac Rule** (rgba(227, 220, 236, .17)): Dividers, tag borders, and toggle outlines.

Ribbon fallback edges use #b8a5c755, #e0b6c333, and #929eb744; their base hues are #b8a5c7, #e0b6c3, and #929eb7. The static sheen uses #c4b4d615, and the image light uses #eee5fa12. Status backplates use #25272cf2 and action rules #c4b4d65c. The hero's local radial scrim moves from #25272cdd through #25272c80 to transparent; the work reading scrim is rgba(37, 39, 44, .65). These alpha values preserve the continuous field while holding type against moving light.

**The Continuous Field Rule.** Keep charcoal continuous across the page; use typography, thin rules, real images, and local depth to separate content.

## Typography

**Display / Body / Label Font:** Schibsted Grotesk Variable, Helvetica Neue, sans-serif. One variable grotesk carries both the large statement and small utility text.

### Hierarchy

- **Display:** 450 weight, clamp(80px, 10vw, 152px), .95 line-height, -.04em tracking. At 760px and below: clamp(68px, 16.6vw, 115px), .99 line-height.
- **Headline:** 450 weight, 48px, 1 line-height, -.035em tracking; 36px on mobile.
- **Project title:** 450 weight, clamp(25px, 2.9vw, 43px), 1.08 line-height, -.035em tracking. Expanded: clamp(38px, 5vw, 68px). Mobile: 25px closed and 37px expanded.
- **Body:** Summaries use 18px at 1.7; below 1100px use 16px, with 1.65 line-height on mobile. The hero introduction uses 17px at 1.65, reduced to 15px on mobile.
- **Label:** Navigation and supporting labels use 13px; project tags use 11px, external project actions 12px, and technology tags 11px.
- **Small type variants:** 9px is reserved for image status; 10px serves expanded status, motion control, mobile clock, and mobile project tags. Technology tags, mobile captions, teasers, footer, and project actions use 11px. Desktop clock, footer, and demo/source/close actions use 12px. An expanded mobile teaser uses 14px at 1.5. Mobile wordmark and hero introduction use 15px; body and narrow-screen summaries use 16px. The wordmark, introduction, and expanded desktop teaser use 17px.

**The One Voice Rule.** Use Schibsted Grotesk Variable throughout; create hierarchy with the established size, weight, and spacing rather than a second decorative font.

## Layout

The centered frame is min(1320px, calc(100% - 112px)). At 1100px and below, side margins become 36px; at 760px and below, they become 20px. The masthead is a 104px three-column grid, changing to a 112px two-row arrangement on mobile.

The hero is calc(100svh - 104px), with a 720px minimum and 1050px maximum. Copy occupies 64% and begins at 22% of the hero height; the preview is 46% wide, offset right and rotated -5deg. Mobile gives copy full width at 8% from the top and places the 86%-wide preview near the bottom of a hero with a 730px minimum.

The work section uses 70px top and 120px bottom padding; mobile uses 44px and 72px. Closed project rows align 176px media, fluid copy, and 145px actions, with a clamp(28px, 4vw, 64px) column gap. Expanded rows use a .7:1.3 content split plus the action column, with 44px by 56px gaps. Mobile closed rows use a 76px thumbnail column; open rows become one column in heading, action, image, detail order.

## Elevation & Depth

Depth belongs to product imagery and the moving ribbon field. Text, navigation, and the project index remain flat.

### Shadow Vocabulary

- **Hero preview:** 15px 36px 65px #14141c66.
- **Expanded image:** 18px 32px 56px #11131d59.
- **Static ribbon sheen:** inset 0 22px 28px #c4b4d615.

The fixed, pointer-transparent ribbon field contains three folded shader planes. Its canvas fades in over 1.2s; static translucent curves remain available for reduced motion, save-data, WebGL failure, or context loss. Rendering pauses when the page is hidden or the visitor presses Pause background. Device pixel ratio is capped at 1 on narrow screens and 1.5 otherwise. A full-width .65 charcoal reading scrim shields work text; a local radial scrim shields hero copy without creating a visible panel.

**The Evidence Depth Rule.** Apply lift, perspective, and tilt to real project images; keep controls and prose grounded on the charcoal field.

## Shapes

Rounded corners are small and material-specific: 8px on the hero preview, 5px on project images, and 4px on demo controls and status labels. Technology tags use a 30px radius. The toggle is a 30px circle, reduced to 25px on mobile; its plus rotates 45deg in the open state. One-pixel dividers define the project index without outer card containers.

## Components

### Masthead and navigation

A thin lower rule, compact botanical wordmark, Central clock, and plain links create a quiet header. Navigation gaps are 28px, reduced to 24px on mobile. Pink 1px underlines reveal over .3s using cubic-bezier(.16, 1, .3, 1). Global keyboard focus is a 2px pink outline with 6px offset. Email retains its copy success and fallback-address states; the error surface is 240px wide with 16px padding.

### Living field and hero preview

Three translucent ribbons move continuously behind the content. A fixed 40px-minimum pause/resume control appears only when WebGL is ready; it uses 10px muted text, 8px by 12px padding, a thin rule, and 30px corners. Its aria-pressed state reflects playback, and reduced motion hides it. The preview shows the real ReadHelp screenshot and links directly to its demo. GSAP introduces masked headline lines over 1.25s and the preview over 1.35s; scrolling offsets the two text lines in opposing directions and raises the preview. Lenis is the sole smooth-scroll engine, with a 1.05s duration, and defers to reduced-motion preferences.

### Transforming project row

The title is a real button with aria-expanded and aria-controls. Existing details exit over .15s with .015s stagger before layout changes. Opening a showcase moves the same image and interpolates heading font size through GSAP FLIP over .85s with power4.inOut, repositions neighboring rows, and reveals details over .5s with .065s stagger at a .36s timeline offset. The external project action remains available in both states. Escape closes the open showcase and returns focus to its title. Before enhancement, project details remain visible and nonfunctional enhancement controls stay hidden.

Only an expanded screenshot responds to mouse tilt, with 7deg vertical and 9deg horizontal ranges. Coarse pointers and reduced motion suppress that transform. ReadHelp and Experiment Verdict expose opt-in live demos; source links preserve their original destinations.

### Demo button and technology tags

The 48px demo control uses lavender fill, deep-charcoal text, 12px by 16px padding, and 4px corners; hover changes its fill to soft pink. Technology tags use transparent fill, a thin lilac rule, lavender 11px text, and 7px by 12px padding. They are metadata, not controls.

### Footer

A thin top rule separates a quiet two-ended footer. It uses muted 12px type, a 120px minimum height, and 28px top and 42px bottom padding; text becomes 11px on mobile.

## Do's and Don'ts

### Do:

- **Do** use #25272c as the continuous page ground and #f1eee7 for primary text.
- **Do** preserve real project images, content, destinations, and direct external actions.
- **Do** let the same screenshot transform between the compact index and expanded showcase.
- **Do** keep reduced motion, static ribbon fallbacks, keyboard focus, and Escape close behavior complete.
- **Do** use the existing 1100px and 760px layout breakpoints.

### Don't:

- **Don't** reintroduce the discarded porcelain optical-bench identity.
- **Don't** add outer cards, repeated panel chrome, or competing decorative objects to the project index.
- **Don't** add another font family or another smooth-scroll engine.
- **Don't** require pointer tilt or WebGL to understand or access the work.
- **Don't** replace screenshots with invented project imagery or add unsupported claims.
