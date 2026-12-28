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
    fontSize: "clamp(20px, 1.9vw, 28px)"
    fontWeight: 450
    lineHeight: 1.15
    letterSpacing: "-0.025em"
  body:
    fontFamily: '"Schibsted Grotesk Variable", "Helvetica Neue", sans-serif'
    fontSize: "15px"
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
    fontSize: "clamp(28px, 3vw, 44px)"
    fontWeight: 450
    lineHeight: 1.08
    letterSpacing: "-0.035em"
  project-title-mobile-open:
    fontSize: "26px"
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
  project: "6px"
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
    height: "44px"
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

A continuous charcoal field carries pink and lavender petals flowing left to right. Warm ivory type and soft pink signals keep the atmosphere comfortable while real product screenshots provide the visual evidence.

The portfolio opens with its kinetic headline, followed by a boxed project browser. Nothing is selected automatically. Selecting a real screenshot magnifies it into a focused showcase above an independently scrolling grid. Controls remain quiet and direct links remain visible. The supplied portrait is the personal identity in the header and favicon.

**Key Characteristics:**

- Continuous charcoal, warm type, and restrained pastel signals.
- Blossom petals that flow left to right even at rest.
- Real project images that transform into expanded showcases.
- One grotesk voice with large type and generous outer margins.
- Complete static content and reduced-motion fallbacks.

## Colors

The palette pairs a comfortable dark ground with warm ivory and low-chroma lavender and pink.

### Primary

- **Lavender** (#c4b4d6): Project tags, toggle affordances, selection, and demo-button fill.
- **Soft Pink** (#e0b6c3): Flowing petals, focus outlines, live dots, and hover accents.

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
- **Project title:** Tile titles use 450 weight, clamp(20px, 1.9vw, 28px), 1.15 line-height, and -.025em tracking. Showcase titles use clamp(28px, 3vw, 44px). Mobile uses 18px tile titles and 26px showcase titles.
- **Body:** Summaries use 15px at 1.7, with 1.65 line-height on mobile. The hero introduction uses 17px at 1.65, reduced to 15px on mobile.
- **Label:** Navigation and supporting labels use 13px; project tags use 11px, external project actions 12px, and technology tags 11px.
- **Small type variants:** 9px is reserved for image status; 10px serves expanded status, motion control, mobile clock, and mobile project tags. Technology tags, mobile captions, teasers, footer, and project actions use 11px. Desktop clock, footer, and demo/source/close actions use 12px. An expanded mobile teaser uses 14px at 1.5. Mobile wordmark and hero introduction use 15px; body and narrow-screen summaries use 16px. The wordmark, introduction, and expanded desktop teaser use 17px.

**The One Voice Rule.** Use Schibsted Grotesk Variable throughout; create hierarchy with the established size, weight, and spacing rather than a second decorative font.

## Layout

The centered frame is min(1320px, calc(100% - 112px)). At 1100px and below, side margins become 36px; at 760px and below, they become 20px. The masthead is a 104px three-column grid, changing to a 112px two-row arrangement on mobile.

The hero is calc(85svh - 104px), with a 600px minimum and 850px maximum. Copy occupies 85% and begins at 16% of the hero height. Mobile uses calc(76svh - 128px), a 480px minimum, and full-width copy at 14% from the top. The hero contains no project screenshot.

The work section uses 70px top and 120px bottom padding; mobile uses 44px and 72px. A three-column project grid has 16px gaps and a height capped at min(700px, 76svh), with native internal scrolling. Mobile uses two columns, 12px gaps, and a 66svh cap. When selected, a separate showcase appears above the grid, which becomes a 280px browsing shelf (260px on mobile). Shelf tiles condense to 100px thumbnails beside 20px titles and direct links; mobile stacks the thumbnail above a 16px title. Teasers and tags recede in the shelf but remain in the showcase. The showcase body uses a 1.35:1 image/detail split; mobile stacks image then details. Its body scrolls independently if the content exceeds 58svh (57svh on mobile). Both scroll regions bypass Lenis and contain overscroll. Without JavaScript the grid has no height cap, and every summary remains visible.

## Elevation & Depth

Depth belongs to product imagery and the tumbling petal field. Text, navigation, and the project index remain flat.

### Shadow Vocabulary

- **Hero preview:** 15px 36px 65px #14141c66.
- **Expanded image:** 18px 32px 56px #11131d59.
- **Static ribbon sheen:** inset 0 22px 28px #c4b4d615.

The fixed, pointer-transparent Canvas field contains 38 petals on desktop and 22 on narrow screens, drifting left to right with independent vertical paths and tumbling. Static petals remain available for reduced motion, save-data, or missing Canvas support. Rendering pauses when the page is hidden or the visitor presses Pause background. Device pixel ratio is capped at 1 on narrow screens and 1.5 otherwise. A full-width .65 charcoal reading scrim shields work text; a local radial scrim shields hero copy.

**The Evidence Depth Rule.** Apply lift, perspective, and tilt to real project images; keep controls and prose grounded on the charcoal field.

## Shapes

Project tiles and the showcase use 12px corners and a single thin rule. Images have 6px corners; demo controls and status labels have 4px corners. Technology tags use a 30px radius. A lavender outline and slate fill distinguish the selected tile; hover changes the border rather than scaling the entire card.

## Components

### Masthead and navigation

A thin lower rule, the supplied portrait, the name, and the Central clock create a quiet header. The portrait is 48px on desktop and 40px on mobile; its optimized WebP and PNG favicon retain the supplied transparent artwork. LinkedIn, Gmail, and GitHub are locally embedded Material Design Icons from Iconify with accessible labels and 44px targets. Gmail links directly to mailto. Navigation gaps are 12px, reduced to 8px on mobile. Global keyboard focus is a 2px pink outline with 6px offset.

### Living field and hero

Pink and lavender petals move left to right behind the content. A fixed 40px-minimum pause/resume control appears only when Canvas is ready; it uses 10px muted text, 8px by 12px padding, a thin rule, and 30px corners. Its aria-pressed state reflects playback, and reduced motion hides it. GSAP introduces masked headline lines over 1.25s; scrolling offsets the two text lines in opposing directions. Lenis is the sole smooth-scroll engine, with a 1.05s duration, and defers to reduced-motion preferences.

### Project browser and magnified showcase

Each title is a real button with aria-expanded and aria-controls; the screenshot is also a touch/click target. GSAP FLIP magnifies the selected screenshot into the shared showcase over .75s with power4.inOut. Details enter over .45s with a .055s stagger, beginning at .25s. The selected heading receives focus, while Escape or Close returns it to the tile. The grid remains available beneath the showcase and retains its scroll position. Native keyboard scrolling works in the focusable grid region. Switching projects interrupts the previous animation cleanly. Before enhancement, all original summaries and source links remain visible; direct project actions are always present. Reduced motion changes state instantly.

Only the magnified screenshot responds to mouse tilt, with 5deg vertical and 7deg horizontal ranges. Coarse pointers and reduced motion suppress that transform. ReadHelp and Experiment Verdict expose opt-in live demos; source links preserve their original destinations.

### Demo button and technology tags

The 48px demo control uses lavender fill, deep-charcoal text, 12px by 16px padding, and 4px corners; hover changes its fill to soft pink. Technology tags use transparent fill, a thin lilac rule, lavender 11px text, and 7px by 12px padding. They are metadata, not controls.

### Footer

A thin top rule separates a quiet two-ended footer. It uses muted 12px type, a 120px minimum height, and 28px top and 42px bottom padding; text becomes 11px on mobile.

## Do's and Don'ts

### Do:

- **Do** use #25272c as the continuous page ground and #f1eee7 for primary text.
- **Do** preserve real project images, content, destinations, and direct external actions.
- **Do** let the same screenshot transform between the compact index and expanded showcase.
- **Do** keep reduced motion, static petal fallbacks, keyboard focus, and Escape close behavior complete.
- **Do** use the existing 1100px and 760px layout breakpoints.

### Don't:

- **Don't** reintroduce the discarded porcelain optical-bench identity.
- **Don't** add nested cards, competing decorative objects, or automatic featured-project selections. The boxed grid is an explicit user-selected direction.
- **Don't** add another font family or another smooth-scroll engine.
- **Don't** require pointer tilt or WebGL to understand or access the work.
- **Don't** replace screenshots with invented project imagery or add unsupported claims.


## December 2026 portfolio update

The first viewport contains the introduction, city scene, petals, and a right-side credential rail. Projects begin below the fold in a shared dark frame, with HTA and AI Eval first and no category filters. At 900px and below, a Certifications button opens a scrollable panel. Credential logos link to completion records; hover and keyboard focus explain learning outcomes. Planned Hugging Face and AWS entries have no credential links. OpenAI entries include only pathway completions; Anthropic entries are completion badges. City architecture varies in massing, roof form, facade details, and side glazing; trees and residents vary in proportions. Birds follow independent animated routes. Existing pause and reduced-motion behavior applies to the scene.
