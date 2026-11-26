# DESIGN.md — southdv.crm

## 1. Product & Mode
- **Artifact**: Internal Commercial CRM & Local Prospecting Workspace (`southdv.crm`)
- **Mode**: **Operate** (Impeccable) — high-frequency task execution, pipeline triage, geospatial prospecting, email outreach, recurring MRR management.
- **Audience**: Web design studio operator (`southdv.studio`, Salerno).
- **Aesthetic Commitment**: **Quiet Obsidian Workspace** — Swiss-inspired precision dark UI inspired by Linear, Raycast, and Attio. Tool disappears into the task.
- **Signature Move**: Tonal elevation solely via controlled OKLCH lightness steps (`L16 -> L19 -> L22 -> L26`) with crisp hairline borders and zero neon drop-shadows or emoji clutter.

## 2. Typography
- **UI Sans**: `Plus Jakarta Sans` (400, 500, 600, 700) — crisp humanist precision without generic Inter fatigue.
- **Data / Numeric Mono**: `IBM Plex Mono` (400, 500, 600) — reserved strictly for phone numbers, currency (`tabular-nums`), URLs, and dates.
- **Scale & Floors**:
  - Page / Section Title: `16px` (`font-semibold`, tracking `-0.015em`)
  - Card / Entity Title: `13.5px–14px` (`font-semibold`)
  - Body / Table Cell: `13px` (`line-height: 1.45`)
  - Supporting Metadata / Column Header: `11px–12px` (never sub-`11px` for interactive/primary copy)

## 3. OKLCH Color & Elevation System (Dark Mode by Design)
Designed natively for extended desktop & laptop operation (not inverted light mode, never `#000` or `#fff`).

| Role | Token | OKLCH | Purpose |
|---|---|---|---|
| Canvas (Base) | `--bg-canvas` | `oklch(0.155 0.008 250)` | Main app background |
| Sidebar / Chrome | `--bg-chrome` | `oklch(0.175 0.008 250)` | Navigation sidebar & header |
| Surface (Card/Panel) | `--bg-surface` | `oklch(0.205 0.009 250)` | Cards, tables, list panels |
| Surface Raised | `--bg-raised` | `oklch(0.235 0.010 250)` | Hover states, popovers, drawers |
| Inset / Input | `--bg-inset` | `oklch(0.140 0.007 250)` | Text inputs, search wells, code blocks |
| Foreground Primary | `--fg-primary` | `oklch(0.935 0.005 250)` | Headings, primary names |
| Foreground Secondary | `--fg-secondary` | `oklch(0.750 0.008 250)` | Body text, descriptions |
| Foreground Muted | `--fg-muted` | `oklch(0.580 0.008 250)` | Metadata, placeholders |
| Border Subtle | `--border-subtle` | `oklch(0.295 0.010 250)` | Structural separators (lighter than surface) |
| Primary Accent | `--accent` | `oklch(0.710 0.125 230)` | Desaturated studio cobalt-sky for primary CTA & active focus |
| Accent Foreground | `--accent-fg` | `oklch(0.145 0.010 250)` | Text on primary accent buttons |
| Semantic Success | `--state-success` | `oklch(0.720 0.130 160)` | Closed deals, active MRR, synced state |
| Semantic Warning | `--state-warning` | `oklch(0.780 0.130 75)` | Pending outreach, attention |
| Semantic Danger | `--state-danger` | `oklch(0.660 0.170 22)` | Errors, destructive confirmation only |

## 4. Craft Rules & De-slop Audit
- **No emoji icons**: Consistent 1.75px stroke Lucide icons throughout UI controls, `<option>` labels, status indicators, and map markers.
- **Button hierarchy by importance**:
  1. Primary: Solid `--accent` fill (one primary CTA per view).
  2. Secondary: Neutral `--bg-surface` with `--border-subtle`.
  3. Subtle / Ghost: Transparent with hover tint.
  - Never color every secondary action button in competing red/purple/green neon fills.
- **No stacked hairline + wide shadow** or neobrutalist offset shadows (`shadow-neo-blue`) on dark SaaS surfaces.
- **Browser surfaces**: Custom styled scrollbars, selection tint, `tabular-nums`, accessible `:focus-visible` box-shadow ring, and `prefers-reduced-motion` support.
