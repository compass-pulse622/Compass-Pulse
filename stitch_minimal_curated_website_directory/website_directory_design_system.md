---
name: "Website Directory — Design System"
description: "A clean, minimal, light-neutral design system for a curated website directory with crisp white cards, soft ambient shadows, and uncluttered typography."
---

## Overview

A calm, editorial-utility design system built for effortless browsing and discovery. The interface pairs a light, airy neutral canvas with crisp white cards, generous whitespace, and soft rounded geometry. Every surface is restrained so curated websites and their descriptions remain the focal point, free of unnecessary badges, tags, or visual noise.

## Colors

The palette pairs a crisp cobalt primary for interactive links and focus states with a light neutral off-white canvas and pure white card surfaces.

- **Primary:** Used for primary hyperlinks, focus rings, and interactive accents.
- **Surface & Containers:** Off-white page background (`surface`) contrasted with pure white cards and modal surfaces (`surface-container-lowest`).

```yaml
colors:
  light:
    primary: "#0037B0"
    on-primary: "#FFFFFF"
    primary-container: "#1D4ED8"
    on-primary-container: "#CAD3FF"
    secondary: "#4D5B94"
    on-secondary: "#FFFFFF"
    secondary-container: "#B0BEFE"
    on-secondary-container: "#3D4C83"
    tertiary: "#7F2500"
    on-tertiary: "#FFFFFF"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    background: "#FAF8FF"
    on-background: "#1A1B23"
    surface: "#FAF8FF"
    surface-dim: "#D9D9E5"
    surface-bright: "#FAF8FF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F3F2FE"
    surface-container: "#EDEDF9"
    surface-container-high: "#E8E7F3"
    surface-container-highest: "#E2E1ED"
    on-surface: "#1A1B23"
    surface-variant: "#E0E1F4"
    on-surface-variant: "#434655"
    outline: "#747686"
    outline-variant: "#C4C5D7"
    scrim: "#000000"
  dark:
    primary: "#B7C4FF"
    on-primary: "#002682"
    primary-container: "#1D4ED8"
    on-primary-container: "#CAD3FF"
    secondary: "#B7C4FF"
    on-secondary: "#1D2C63"
    secondary-container: "#35437B"
    on-secondary-container: "#A4B2F1"
    tertiary: "#FFB59C"
    on-tertiary: "#5C1900"
    error: "#FFB4AB"
    on-error: "#690005"
    background: "#11131B"
    on-background: "#E2E1ED"
    surface: "#11131B"
    surface-dim: "#11131B"
    surface-bright: "#373942"
    surface-container-lowest: "#0C0E16"
    surface-container-low: "#1A1B23"
    surface-container: "#1E1F27"
    surface-container-high: "#282932"
    surface-container-highest: "#33343D"
    on-surface: "#E2E1ED"
    surface-variant: "#434655"
    on-surface-variant: "#C4C5D7"
    outline: "#8E90A0"
    outline-variant: "#434655"
    scrim: "#000000"
```

## Typography

**Inter** is used across English headings and body copy for clean geometric legibility, crisp numerals, and balanced x-height at small card sizes. **IBM Plex Sans Arabic** is used when the Arabic (RTL) view is active, while website names remain in English. **Source Code Pro** is reserved for any technical snippets if needed.

```yaml
typography:
  display-lg:
    fontFamily: "Inter"
    fontSize: 36px
    fontWeight: 600
    lineHeight: 44px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Inter"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Inter"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Inter"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.15px
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.1px
  arabic-headline:
    fontFamily: "IBM Plex Sans Arabic"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: 0px
  arabic-body:
    fontFamily: "IBM Plex Sans Arabic"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  arabic-label:
    fontFamily: "IBM Plex Sans Arabic"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Source Code Pro"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
```

## Layout & Spacing

A centered, max-width container (`1120px`) with generous horizontal breathing room and an 8px base spacing rhythm. Desktop renders a 3-column responsive grid of horizontal cards (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`), collapsing cleanly to 2 columns on tablet and 1 column on mobile.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 20px
  gutter-xl: 24px
  section: 40px
  page-margin: 32px
```

## Elevation & Depth

Hierarchy relies on tonal contrast between the off-white `surface` and pure white `surface-container-lowest` cards, reinforced by subtle 1px `outline-variant` hairlines and soft, diffused ambient shadows. On hover, cards lift subtly (`-translate-y-0.5`) with a slightly deeper ambient shadow to signal clickability. Detail modals sit above a softly dimmed and blurred scrim (`bg-light-scrim/30 backdrop-blur-sm`) with a crisp elevated shadow.

## Shapes

Smooth, friendly rounded corners throughout: `14px`–`16px` (`lg`) on directory cards and modal surfaces, `10px`–`12px` (`md`) on square website logo thumbnails and search inputs, and `full` pills for compact link buttons.

```yaml
rounded:
  sm: 6px
  DEFAULT: 10px
  md: 12px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Interactions are crisp and understated. Card hover lifts and shadow transitions complete in 150ms with `ease-out`, while modal overlays enter smoothly over 200ms with deceleration. Nothing loops or distracts from reading.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Clear, curated, and unhurried. Descriptions are concise editorial summaries—informative and plain-spoken without marketing hype.
- **Capitalisation:** Title Case for website names and the page heading ("Website Directory"); sentence case for descriptions, search placeholder, and action links ("Visit Website").
- **Restraint:** Never display raw URLs on directory cards, and omit unrequested tags, ratings, counts, or footer clutter.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
- **Searchbar** → `@components/searchbar.html` — `searchbar-standard`, `searchbar-with-suggestions`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
