---
name: Sridhar Malladi Portfolio
description: An evidence-led portfolio for useful tools built with data and AI.
colors:
  porcelain: "#e7ebed"
  porcelain-deep: "#d7dde0"
  carbon: "#121618"
  oxidized-steel: "#687177"
  hairline: "rgba(18, 22, 24, 0.18)"
  vermilion: "#c44732"
  deep-navy: "#182533"
  white: "#fff"
typography:
  display:
    fontFamily: '"Schibsted Grotesk Variable", "Helvetica Neue", sans-serif'
    fontSize: "clamp(64px, 8vw, 116px)"
    fontWeight: 520
    lineHeight: 0.91
    letterSpacing: "-0.04em"
  headline:
    fontFamily: '"Schibsted Grotesk Variable", "Helvetica Neue", sans-serif'
    fontSize: "clamp(34px, 4vw, 64px)"
    fontWeight: 520
    lineHeight: 0.98
    letterSpacing: "-0.04em"
  title:
    fontFamily: '"Schibsted Grotesk Variable", "Helvetica Neue", sans-serif'
    fontSize: "18px"
    fontWeight: 540
    lineHeight: 1.35
  body:
    fontFamily: '"Schibsted Grotesk Variable", "Helvetica Neue", sans-serif'
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.65
  label:
    fontFamily: '"Schibsted Grotesk Variable", "Helvetica Neue", sans-serif'
    fontSize: "13px"
    fontWeight: 620
    lineHeight: 1
spacing:
  hairline-offset: "4px"
  compact: "8px"
  small: "12px"
  medium: "18px"
  large: "24px"
  control: "28px"
  frame-mobile: "20px"
  frame-tablet: "32px"
  frame-desktop: "48px"
components:
  masthead-email:
    textColor: "{colors.carbon}"
    typography: "{typography.label}"
    height: "44px"
  project-link:
    textColor: "{colors.carbon}"
    typography: "{typography.label}"
    padding: "0 0 3px"
  project-link-hover:
    textColor: "{colors.vermilion}"
  status-badge:
    backgroundColor: "{colors.carbon}"
    textColor: "{colors.porcelain}"
    padding: "6px 9px"
    height: "28px"
  error-panel:
    backgroundColor: "{colors.porcelain}"
    textColor: "{colors.carbon}"
    padding: "12px"
    width: "224px"
---

# Design System: Sridhar Malladi Portfolio

## Overview

**Creative North Star: "The Precision Optical Bench"**

The portfolio behaves like a calibrated instrument built to examine shipped work. Cool porcelain creates a quiet field; carbon type, oxidized-steel annotations, and strict rules establish measurement and order; one vermilion signal marks attention without becoming decoration. Project screenshots are the specimens, while the fourteen-plane optical assembly is the single spatial expression of the system.

The world is premium through restraint rather than ornament. Square-cut geometry, exposed structure, and measured underlines replace rounded dashboard cards, decorative gradients, and ambient effects. Depth is purposeful and localized: the hero assembly describes the collection, and project media lifts just enough to distinguish evidence from the page.

**Key Characteristics:**

- Instrument-like precision with an editorial reading rhythm.
- A cool neutral field anchored by carbon and one vermilion signal.
- Square-cut, ruled components with no decorative rounding.
- One spatial hero gesture; project evidence stays direct and legible.
- Motion responds to intent and always preserves a complete static state.

## Colors

The palette is cool, mineral, and tightly controlled, with vermilion reserved for signals and moments of intent.

### Primary

- **Vermilion** (#c44732): Marks project tags, live dots, interactive title intent, keyboard focus, selection, and the occasional optical plane.

### Neutral

- **Porcelain** (#e7ebed): The page ground, inverse text, and light optical material.
- **Deep Porcelain** (#d7dde0): Project-media placeholders and the static optical planes that need subtle separation from the page.
- **Carbon** (#121618): Primary type, strong rules, badges, and the optical rail.
- **Oxidized Steel** (#687177): Supporting copy, secondary links, and quiet metadata.
- **Hairline Carbon** (rgba(18, 22, 24, 0.18)): Structural dividers that organize without creating containers.
- **Deep Navy** (#182533): The cool shadow state used in project-media depth and WebGL lighting.
- **White** (#fff): Selection text and direct light in the WebGL scene.

### Named Rules

**The One Signal Rule.** Vermilion is the only chromatic UI accent; use it for state, focus, live status, or one calibrated spatial beat, never as a broad decorative fill.

**The Porcelain Field Rule.** Keep the page on one continuous porcelain field and create hierarchy with rules, type, imagery, and measured depth rather than alternating section backgrounds.

## Typography

**Display / Body / Label Font:** Schibsted Grotesk Variable, Helvetica Neue, sans-serif. One variable grotesk carries the entire experience; width, scale, weight, and tracking create hierarchy without switching voices.

### Hierarchy

- **Display** (520, clamp(64px, 8vw, 116px), 0.91 line-height, -0.04em tracking): The two-line hero statement; on mobile it becomes clamp(54px, 17vw, 74px).
- **Headline** (520, clamp(34px, 4vw, 64px), 0.98 line-height, -0.04em tracking): Project names; on mobile it becomes clamp(34px, 11vw, 46px).
- **Title** (540, 18px, 1.35 line-height): Project teasers; use 17px on mobile.
- **Body** (400, 16px, 1.65 line-height): Project summaries and explanatory copy, held to 48 characters; mobile summaries use 15px at 1.6.
- **Label** (620, 13px): Tags, calls to action, source links, navigation, and tabular time; status badges use the same voice at 11px.

### Named Rules

**The One Voice Rule.** Use Schibsted Grotesk Variable everywhere and create distinction through the established scale and weights; do not introduce a display serif, monospace accent, or second sans family.

## Layout

The shared page frame is `min(1280px, calc(100vw - 96px))`, centered in the viewport. At 1024px and below it becomes `calc(100vw - 64px)`; at 760px and below it becomes `calc(100vw - 40px)`. The masthead uses a three-column grid on larger screens and a two-column, two-row grid on mobile.

The hero occupies 100svh with a 680px minimum, placing copy low-left and the optical assembly across the right side. Project rows use a 7:5 media-to-copy grid with a fluid 40px–112px gap and 40px–72px vertical padding. At 1024px the split tightens to 1.25:0.75 with a 48px gap; at 760px it becomes a single column with a 28px gap and 38px–44px row padding. Work begins after the hero with fluid 88px–152px top space, reduced to 76px on mobile.

**The Ruled Index Rule.** Treat the work collection as one continuous index: a strong carbon top rule and quiet hairline separators, never a grid of floating cards.

## Elevation & Depth

The base interface is flat and structural. Depth belongs only where it clarifies the specimen: project media uses a cool ambient lift, and the hero assembly uses actual WebGL lighting or its flat layered fallback. Navigation, labels, badges, and copy panels do not receive decorative shadows.

### Shadow Vocabulary

- **Specimen Lift** (`0 28px 60px rgba(24, 37, 51, 0.12)`): Project media only.
- **Optical Edge** (`1px solid rgba(18, 22, 24, 0.14)`): Inset media boundary that keeps pale screenshots visible against porcelain.

**The Localized Depth Rule.** If an element is not project evidence or part of the optical assembly, keep it flat on the porcelain field.

## Shapes

The system is square-cut. Project media, controls, badges, error panels, and rules use hard corners; do not add container radii. Thin 1px rules and underlines provide most boundaries. The lone circle is the 6px live-status dot, while the organic wordmark flower is a compact signature rather than a general shape language.

The optical assembly repeats thin rectangular planes on a single rail. Its static fallback preserves that rectilinear rhythm with 1px translucent carbon edges, varied heights, and a restrained mix of porcelain, carbon, and vermilion.

## Components

### Masthead and Wordmark

The masthead is a measured instrument header: 88px minimum height, one hairline lower rule, and a three-part grid. The wordmark pairs an 18px, 620-weight name with a 25px botanical mark; the mark rises 2px on hover or keyboard focus. On mobile, the masthead grows to 112px so navigation can occupy a full second row.

### Navigation Links

Navigation uses 13px text with a 24px gap. Links are visually plain at rest; a 1px underline grows from right to left on hover or focus and reverses its origin when active. The global 2px vermilion focus ring sits 4px outside every focusable control.

### Email Copy Control

The email action looks like the neighboring links but remains a real button with a 44px minimum target on larger screens. Its label becomes “Copied” after success. Failure opens a square 224px porcelain panel with a 1px carbon border, 12px padding, and wrapping address text.

### Optical Assembly

The signature hero component contains fourteen thin planes on one rail, representing the fourteen projects without labels. Fine-pointer devices receive subtle pointer and native-scroll response; touch, reduced-motion, narrow, and WebGL-failure states retain the complete static assembly.

### Project Row

Each row combines a 1.6:1 image specimen with a vertical content stack. Tags lead in vermilion, the title turns vermilion on row intent, and the image scales to 1.025 over 600ms. The action is a 13px, 620-weight measured underline; mobile actions maintain a 44px minimum target.

### Status Badge

Live and source states sit at the lower-right of project media as square carbon badges with porcelain text, a 28px minimum height, and 6px by 9px padding. Live status adds the only circular UI shape: a 6px vermilion dot.

### Footer

The footer is a quiet two-ended row separated from the index by a strong carbon rule. It uses 13px oxidized-steel text, 32px top and 48px bottom padding, and the same measured underline interaction as navigation.

## Do's and Don'ts

### Do:

- **Do** preserve the continuous porcelain field (#e7ebed) and use rules to separate regions.
- **Do** reserve vermilion (#c44732) for state, focus, live status, tags, and tightly bounded spatial emphasis.
- **Do** use Schibsted Grotesk Variable at the established 520–620 display and label weights.
- **Do** keep project screenshots prominent in the 7:5 desktop row and full-width mobile stack.
- **Do** keep every interaction complete with reduced motion, coarse pointers, or no WebGL.
- **Do** use 44px minimum touch targets for actionable mobile text controls.

### Don't:

- **Don't** turn project rows into rounded cards or place them on alternating section fills.
- **Don't** add extra accent colors, decorative gradients, glass effects, or broad vermilion surfaces.
- **Don't** distribute shadows across navigation, text panels, badges, or layout wrappers.
- **Don't** add repeated entrance fades, card tilt, magnetic controls, or scroll-jacking.
- **Don't** introduce a second font family or use monospace as a decorative technology cue.
- **Don't** let the optical assembly obscure the headline, replace project evidence, or become required for comprehension.
