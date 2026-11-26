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

<!-- impeccable:design-map -->
Name: southdv.crm
Colors: cobalt-sky-accent oklch(0.710 0.125 230), cobalt-sky-hover oklch(0.760 0.125 230), accent-ink oklch(0.145 0.010 250), obsidian-canvas oklch(0.155 0.008 250), obsidian-chrome oklch(0.175 0.008 250) (+11 more in the frontmatter)
Fonts: Plus Jakarta Sans (headline, title, body, label); IBM Plex Mono (mono)
Spacing: xs 4px, sm 8px, md 12px, lg 16px
Radius: sm 6px, md 8px, lg 12px
North Star: "Quiet Obsidian Workspace"
Rules:
- The One Primary Voice Rule. Solid `--accent` fills appear on at most one primary CTA per view context (`<=10%` surface area); secondary actions stay neutral (`--bg-surface` + `--border-subtle`) so attention never splinters across competing neon buttons.
- The Mono Discipline Rule. `IBM Plex Mono` is reserved exclusively for numeric metrics (`tabular-nums`), phone numbers, dates, and domains; never apply monospace to narrative paragraphs or navigation prose.
- The Hairline-Over-Glow Rule. Cards and controls separate visually through surface lightness delta and `1px` `--border-subtle` strokes; never stack glow effects, multi-stop drop shadows, or offset neobrutalist shadows on dark SaaS surfaces.
Don't:
- Don't introduce emoji characters in UI chrome, dropdown `<option>` text, buttons, or map markers.
- Don't apply neon multi-color button fills, ambient box-shadow glows, or neobrutalist offset shadows (`shadow-neo-blue`) on dark surfaces.
- Don't render interactive controls or primary table/card copy below `11px`.
- Don't bypass tonal hierarchy with hardcoded `#000`, `#fff`, or off-hue gray/indigo Tailwind defaults on workspace surfaces.
Do:
- Do use CSS variables (`var(--bg-*)`, `var(--fg-*)`, `var(--border-*)`, `var(--accent)`, `var(--state-*)`) for all UI colors so surface elevation stays coherent.
- Do enforce `tabular-nums` and `IBM Plex Mono` on MRR metrics, phone numbers, counts, and timestamps.
- Do keep `1.75px` stroke Lucide icons consistent across navigation, pipeline states, `<option>` labels, and map markers.
- Do pair `prefers-reduced-motion: reduce` support and subtle `:focus-visible` accessibility rings on every interactive element.
Full: .impeccable/design-full.md (read a section when you need its detail)
