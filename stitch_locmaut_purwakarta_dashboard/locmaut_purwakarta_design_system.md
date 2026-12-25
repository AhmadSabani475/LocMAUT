---
name: "LocMAUT Purwakarta"
description: "Clean, authoritative decision-support interface in Deep Navy (#0F172A) and Cobalt Blue (#2563EB) over crisp white and soft slate surfaces with Poppins typography."
---

## Overview

LocMAUT Purwakarta is a Decision Support System (SPK) for MSME Branch Location selection in Purwakarta Regency using the Multi-Attribute Utility Theory (MAUT) method. The visual language pairs Deep Navy (`#0F172A`) structural anchors with Cobalt Blue (`#2563EB`) as the sole accent color across active states, primary buttons, status badges, and top-ranked highlights over clean `#FFFFFF` cards and `#F8FAFC` surfaces.

## Colors

Strictly 2-color brand palette (plus neutral whites and soft grays):

- **Primary (Deep Navy):** `#0F172A` for sidebar navigation, headings, and high-contrast typography.
- **Accent (Cobalt Blue):** `#2563EB` as the sole accent color for active navigation states, primary MAUT calculation buttons, valid weight status badges, and top-ranked location highlights. Crisp `#FFFFFF` ink sits on `#2563EB` (5.16:1 contrast), while `#1D4ED8` sits on soft cobalt tints (`#EFF6FF`) for readable badges.
- **Surface & Borders:** `#F8FAFC` canvas background, `#FFFFFF` elevated cards, and `#E2E8F0` 1px borders.

```yaml
colors:
  primary: "#0F172A"
  on-primary: "#FFFFFF"
  navy-deep: "#0F172A"
  on-navy-deep: "#FFFFFF"
  accent: "#2563EB"
  on-accent: "#FFFFFF"
  accent-tint: "#EFF6FF"
  on-accent-tint: "#1D4ED8"
  surface: "#F8FAFC"
  on-surface: "#0F172A"
  surface-card: "#FFFFFF"
  on-surface-card: "#0F172A"
  surface-subtle: "#F1F5F9"
  on-surface-subtle: "#334155"
  on-surface-muted: "#475569"
  outline: "#E2E8F0"
  outline-strong: "#CBD5E1"
  primary-tint: "#EFF6FF"
  on-primary-tint: "#1D4ED8"
```

## Typography

**Poppins** is used across all headings, labels, and tabular data for a clean geometric sans-serif hierarchy—bold headings, medium labels, and regular table text with `tabular-nums` on all numeric metrics. **Spline Sans Mono** is available for compact matrix codes or formula expressions when needed.

```yaml
typography:
  headline-lg:
    fontFamily: "Poppins"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.3px
  headline-md:
    fontFamily: "Poppins"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: -0.2px
  headline-sm:
    fontFamily: "Poppins"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.1px
  title-md:
    fontFamily: "Poppins"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Poppins"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Poppins"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Poppins"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Poppins"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Poppins"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.4px
  mono-sm:
    fontFamily: "Spline Sans Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop-first dashboard layout with a fixed 264px left sidebar navigation and a fluid main content area (`max-w-7xl` inner container) with generous whitespace. Uses a strict 4px/8px spacing rhythm.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 32px
  page-margin: 32px
```

## Elevation & Depth

Cards sit on `#FFFFFF` over the `#F8FAFC` canvas, separated by crisp 1px `#E2E8F0` borders and ultra-soft ambient shadows (`0 1px 3px rgba(15, 23, 42, 0.04), 0 4px 12px rgba(15, 23, 42, 0.03)`). No heavy drop shadows, no glassmorphism, no decorative gradients.

## Shapes

Generous 12px rounded corners (`rounded-md` / `12px`) on all dashboard cards, sidebar containers, and data tables; 8px (`rounded`) on buttons and inputs; pill (`9999px`) on status badges.

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  full: 9999px
```

## Motion & Micro-interaction

Snappy, purposeful transitions on hover, focus, and row highlight states. Interactive feedback completes in 150ms without layout-shifting animations.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

Clear, objective Indonesian administrative and analytical terminology tailored for MSME decision-makers in Purwakarta Regency. Headings use Title Case; table headers include units in parentheses; numeric values use consistent decimal precision (`0.7081` for MAUT scores, `1.00` for total weight) and `tabular-nums`.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
