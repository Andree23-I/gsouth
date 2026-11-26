---
name: southdv.crm
description: Quiet Obsidian Workspace — internal commercial CRM and local prospecting workspace for southdv.studio.
colors:
  cobalt-sky-accent: "oklch(0.710 0.125 230)"
  cobalt-sky-hover: "oklch(0.760 0.125 230)"
  accent-ink: "oklch(0.145 0.010 250)"
  obsidian-canvas: "oklch(0.155 0.008 250)"
  obsidian-chrome: "oklch(0.175 0.008 250)"
  obsidian-surface: "oklch(0.205 0.009 250)"
  obsidian-raised: "oklch(0.235 0.010 250)"
  obsidian-inset: "oklch(0.140 0.007 250)"
  text-primary: "oklch(0.935 0.005 250)"
  text-secondary: "oklch(0.750 0.008 250)"
  text-muted: "oklch(0.580 0.008 250)"
  hairline-subtle: "oklch(0.285 0.010 250)"
  hairline-strong: "oklch(0.360 0.012 250)"
  state-success: "oklch(0.720 0.130 160)"
  state-warning: "oklch(0.780 0.130 75)"
  state-danger: "oklch(0.660 0.170 22)"
typography:
  headline:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "-0.015em"
  title:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: 1.4
  body:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "0.04em"
  mono:
    fontFamily: "IBM Plex Mono, ui-monospace, monospace"
    fontSize: "12px"
    fontWeight: 500
    lineHeight: 1.4
rounded:
  sm: "6px"
  md: "8px"
  lg: "12px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
components:
  button-primary:
    backgroundColor: "{colors.cobalt-sky-accent}"
    textColor: "{colors.accent-ink}"
    rounded: "{rounded.md}"
    padding: "8px 12px"
  button-primary-hover:
    backgroundColor: "{colors.cobalt-sky-hover}"
  button-secondary:
    backgroundColor: "{colors.obsidian-surface}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.md}"
    padding: "6px 10px"
  card-surface:
    backgroundColor: "{colors.obsidian-surface}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.lg}"
    padding: "14px"
  input-well:
    backgroundColor: "{colors.obsidian-inset}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.md}"
    padding: "6px 10px"
  nav-item-active:
    backgroundColor: "{colors.obsidian-surface}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.md}"
    padding: "8px 10px"
---

# Design System: southdv.crm

## Overview

**Creative North Star: "Quiet Obsidian Workspace"**

`southdv.crm` is a high-frequency operational CRM and local prospecting workspace designed in **Operate** mode for daily pipeline triage, geospatial discovery, email outreach, and recurring MRR tracking. Inspired by Linear, Raycast, and Attio, the interface prioritizes calm visual hierarchy and dense scanability so the tool disappears behind commercial decisions.

Depth comes from calibrated OKLCH slate tonal steps rather than decorative glow or heavy shadows. Every surface shares a cool slate-250 neutral axis, leaving a single desaturated cobalt-sky accent to signal active focus and primary actions.

**Key Characteristics:**
- Native dark-mode obsidian surfaces tuned for extended desktop sessions (no pure `#000` or `#fff`).
- Tonal elevation (`L14` inset wells -> `L15.5` canvas -> `L17.5` chrome -> `L20.5` surface -> `L23.5` raised) paired with hairline borders.
- Strictly structured typography pairing humanist `Plus Jakarta Sans` UI copy with `IBM Plex Mono` tabular data.
- Consistent `1.75px` Lucide iconography with zero decorative emojis in controls, `<option>` tags, or map pins.

## Colors

A disciplined single-accent dark slate palette anchored on hue `250` with low chroma (`0.007–0.012`), reserving saturated hues strictly for primary action and semantic status.

### Primary
- **Cobalt Sky Accent** (`oklch(0.710 0.125 230)` / `--accent`): Used for the single primary CTA per view (e.g., `+ Nuovo Lead` in the sidebar, main submit buttons), active icon highlights, focused input rings, and selected focus borders. Transitions to **Cobalt Sky Hover** (`oklch(0.760 0.125 230)` / `--accent-hover`) on pointer hover, paired with **Accent Ink** (`oklch(0.145 0.010 250)` / `--accent-fg`) text.

### Neutral
- **Obsidian Canvas** (`oklch(0.155 0.008 250)` / `--bg-canvas`): Main workspace backdrop behind Kanban boards, tables, and sub-views.
- **Obsidian Chrome** (`oklch(0.175 0.008 250)` / `--bg-chrome`): Persistent left navigation sidebar and top contextual workspace header.
- **Obsidian Surface** (`oklch(0.205 0.009 250)` / `--bg-surface`): Primary containers, Kanban lead cards, table panels, and active sidebar row fill.
- **Obsidian Raised** (`oklch(0.235 0.010 250)` / `--bg-raised`): Elevated popovers, slide-over drawers, hover surfaces, and active segmented toggle pills.
- **Obsidian Inset** (`oklch(0.140 0.007 250)` / `--bg-inset`): Search inputs, filter selects, segmented control tracks, and embedded data wells.
- **Text Primary / Secondary / Muted** (`oklch(0.935 0.005 250)` / `oklch(0.750 0.008 250)` / `oklch(0.580 0.008 250)`): Three-tier ink hierarchy separating entity names, body details, and metadata labels.
- **Hairline Subtle / Strong** (`oklch(0.285 0.010 250)` / `oklch(0.360 0.012 250)`): Crisp `1px` structural borders lighter than surfaces to separate cards and panels without shadows.
- **Semantic States** (`--state-success` `oklch(0.720 0.130 160)`, `--state-warning` `oklch(0.780 0.130 75)`, `--state-danger` `oklch(0.660 0.170 22)`): Reserved strictly for deal closure/MRR health, outreach attention states, and destructive/error feedback.

### Named Rules
**The One Primary Voice Rule.** Solid `--accent` fills appear on at most one primary CTA per view context (`<=10%` surface area); secondary actions stay neutral (`--bg-surface` + `--border-subtle`) so attention never splinters across competing neon buttons.

## Typography

**Body & UI Font:** `Plus Jakarta Sans` (`--font-sans`, weights 400, 500, 600, 700, system sans fallback)
**Label / Data Mono Font:** `IBM Plex Mono` (`--font-mono`, weights 400, 500, 600, monospace fallback)

**Character:** Compact humanist precision for labels and navigation paired with `tabular-nums` monospaced metrics for financial totals, phone numbers, URLs, and dates.

### Hierarchy
- **Headline** (`600`, `16px`, `line-height: 1.35`, tracking `-0.015em`): View titles and top workspace headers.
- **Title** (`600`, `13.5px–14px`, `line-height: 1.4`): Lead card company names, drawer section headers, modal headings.
- **Body** (`400–500`, `13px`, `line-height: 1.45`): Navigation items, table cells, notes, and form fields.
- **Label** (`600`, `11px–12px`, uppercase `0.04em` on section headers): Kanban column counters, table column headers, and sidebar group labels (minimum `11px` for interactive/primary copy).
- **Mono Data** (`500`, `11px–13px`, `tabular-nums`): MRR counters, phone numbers, timestamps, and CSV/lead counts.

### Named Rules
**The Mono Discipline Rule.** `IBM Plex Mono` is reserved exclusively for numeric metrics (`tabular-nums`), phone numbers, dates, and domains; never apply monospace to narrative paragraphs or navigation prose.

## Layout

- **Shell Architecture:** Full-viewport (`h-screen w-screen overflow-hidden`) split layout with a fixed left sidebar (`--bg-chrome`) on `lg+` screens (slide-over drawer on mobile/tablet) paired with a main column containing a compact sticky header (`px-4 py-3`, `--bg-chrome`) and scrollable view canvas (`--bg-canvas`).
- **Spacing Rhythm:** Base `4px` increment grid (`4px`, `8px`, `12px`, `16px`). Card and panel spacing keeps tight operational density (`gap-2` / `gap-3`, padding `12px–16px`).
- **View Switching:** Top workspace segmented switcher (`Kanban` / `Tabella`) toggles pipeline representations inside the main canvas while preserving active search, category, and sorting state.

## Elevation & Depth

This system uses **tonal layering paired with `1px` hairline borders** instead of ambient shadows or neobrutalist offsets. Depth ordering flows upward in lightness (`oklch(0.140)` inset wells < `oklch(0.155)` canvas < `oklch(0.175)` chrome < `oklch(0.205)` cards < `oklch(0.235)` hover/raised popovers), while floating overlays (`--shadow-elevated`: `0 16px 40px -12px oklch(0.05 0.01 250 / 0.65)`) are reserved strictly for modal dialogs and slide-over drawers (`LeadDrawer`).

### Named Rules
**The Hairline-Over-Glow Rule.** Cards and controls separate visually through surface lightness delta and `1px` `--border-subtle` strokes; never stack glow effects, multi-stop drop shadows, or offset neobrutalist shadows on dark SaaS surfaces.

## Shapes

- **Corner Radius Scale:** Crisp, restrained radii — `6px` (`rounded-md`) for badges, view toggle pills, and icon buttons; `8px` (`rounded-lg`) for primary buttons, inputs, selects, and sidebar items; `12px` (`rounded-xl`) for cards, table containers, and summary panels.
- **Form Borders:** Inputs and wells use `--border-subtle` (`oklch(0.285 0.010 250)`) at rest and shift to `--accent` (`oklch(0.710 0.125 230)`) with a `2px` `--accent` focus ring on `:focus-visible`.

## Components

### Buttons
- **Shape:** Medium radius (`8px`, `rounded-lg`).
- **Primary:** Solid `--accent` (`oklch(0.710 0.125 230)`) background, `--accent-fg` (`oklch(0.145 0.010 250)`) semibold `13px` label, `px-3 py-2`; dark-ink text ensures crisp legibility without glow.
- **Hover / Focus:** Background shifts to `--accent-hover` (`oklch(0.760 0.125 230)`); keyboard focus renders a `2px` `--accent` outline ring.
- **Secondary / Ghost:** Secondary uses `--bg-surface` with `1px solid --border-subtle` and `--fg-primary` text (`px-2.5 py-1.5`); ghost buttons stay transparent with `--bg-raised` hover tint.

### Chips
- **Style:** Compact `6px` (`rounded-md`) pill or tag with `--bg-raised` fill or `10%` semantic tint (`--state-success`, `--state-warning`, `--state-danger`), `1px` hairline border, and `11px` medium label.
- **State:** Counts inside sidebar navigation and Kanban column headers use `font-mono tabular-nums` on `--bg-raised` when active.

### Cards / Containers
- **Corner Style:** `8px–12px` (`rounded-lg` for Kanban `LeadCard`, `rounded-xl` for table/panel containers).
- **Background:** `--bg-surface` (`oklch(0.205 0.009 250)`), shifting slightly on hover toward `--bg-raised` (`oklch(0.235 0.010 250)`).
- **Shadow Strategy:** Flat at rest; depth comes from `--border-subtle` and tonal elevation.
- **Border:** `1px solid var(--border-subtle)`, upgrading to `--border-strong` on interactive hover.
- **Internal Padding:** `12px–14px` for dense Kanban cards, `16px` for analytics and outreach panels.

### Inputs / Fields
- **Style:** Recessed `--bg-inset` (`oklch(0.140 0.007 250)`) fill, `1px solid var(--border-subtle)`, `8px` (`rounded-lg`) radius, `12px–13px` text in `--fg-primary` with `--fg-muted` placeholder.
- **Focus:** Border shifts to `--accent` with accessible `:focus-visible` box-shadow outline (`2px solid var(--accent)`).
- **Error / Disabled:** Validation errors tint border with `--state-danger`; disabled states drop opacity without losing label readability.

### Navigation
- **Style & States:** Vertical workspace sidebar (`--bg-chrome`, `border-r` in `--border-subtle`) grouped under muted `11px` uppercase section headings (`PIPELINE & PROSPECTING`, `GESTIONE & OUTREACH`). Active route applies `--bg-surface`, `border` in `--border-subtle`, `--fg-primary` semibold text, and `--accent` icon stroke; inactive rows stay `--fg-secondary` and reveal `--bg-surface/60` on hover. Mobile collapses into a dismissible drawer toggled from the top chrome bar.

## Do's and Don'ts

### Do:
- **Do** use CSS variables (`var(--bg-*)`, `var(--fg-*)`, `var(--border-*)`, `var(--accent)`, `var(--state-*)`) for all UI colors so surface elevation stays coherent.
- **Do** enforce `tabular-nums` and `IBM Plex Mono` on MRR metrics, phone numbers, counts, and timestamps.
- **Do** keep `1.75px` stroke Lucide icons consistent across navigation, pipeline states, `<option>` labels, and map markers.
- **Do** pair `prefers-reduced-motion: reduce` support and subtle `:focus-visible` accessibility rings on every interactive element.

### Don't:
- **Don't** introduce emoji characters in UI chrome, dropdown `<option>` text, buttons, or map markers.
- **Don't** apply neon multi-color button fills, ambient box-shadow glows, or neobrutalist offset shadows (`shadow-neo-blue`) on dark surfaces.
- **Don't** render interactive controls or primary table/card copy below `11px`.
- **Don't** bypass tonal hierarchy with hardcoded `#000`, `#fff`, or off-hue gray/indigo Tailwind defaults on workspace surfaces.
