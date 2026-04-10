# WORKSPACE IA — Design Brief

**App**: Professional accounting software (ERP contábil) for enterprise accountants | **Theme**: Dark (forced) | **Font display**: Geist Mono | **Font body**: General Sans

## Brand & Tone
Enterprise technology meets cyberpunk minimalism — bold, futuristic, premium. Deep black background (#0A0E27) with neon orange (#FF6B35) and cyan (#00D9FF) accents. Zero skeuomorphism, refined restraint, geometric precision.

## Palette
| Token | OKLCH | Hex | Purpose |
|---|---|---|---|
| background | `0.05 0.01 270` | #0A0E27 | Page bg, deep black |
| foreground | `0.95 0.01 0` | #F2F2F2 | Text, bright white |
| card | `0.12 0.02 260` | #1A1F3A | Glassmorphism cards |
| primary | `0.60 0.22 30` | #FF6B35 | Neon orange, CTA |
| secondary | `0.72 0.20 195` | #00D9FF | Neon cyan, accents |
| muted | `0.32 0.02 260` | #4A4F63 | Disabled, secondary |
| accent | `0.72 0.20 195` | #00D9FF | Focus rings, highlights |
| destructive | `0.57 0.2 25` | #E25555 | Alerts, errors |

## Typography
| Role | Font | Weight | Size | Usage |
|---|---|---|---|---|
| Display/Heading | Geist Mono | 600 | 24–48px | H1–H3, brand |
| Body | General Sans | 400–600 | 14–16px | Text, form labels |
| Mono | Geist Mono | 400–500 | 12–14px | Code, numbers |

## Structural Zones
| Zone | Background | Border | Treatment |
|---|---|---|---|
| **Header** | `--background` | none | No visible header; auth overlay only |
| **Login card (auth)** | `--card / 80%` | `--secondary / 30%` | Glassmorphism, 1px frosted cyan border |
| **Content section** | `--background` | `--border` | Flat, no depth |
| **Sidebar (nav)** | `--sidebar (#0A0E27)` | `--sidebar-border / 15%` | Very dark, blends with bg |

## Signature Detail
**Neon lion logo** — frontal portrait (face + mane only), intricate maze/labyrinth stroke pattern with square LED dots, orange-to-cyan gradient, animated glow pulse (2s cycle). Appears left of login form. Never removes or replaces with other branding.

## Motion & Animation
| Animation | Duration | Easing | Usage |
|---|---|---|---|
| `glow-pulse` | 2s | ease-in-out | Logo, text accents, focus states |
| `float` | 3s | ease-in-out | Optional UI elevation (cards, modals) |
| `fade-in` | 0.25s | ease-out | Page transitions, element entry |

## Login Screen Layout
**Left (50%)**: Neon lion logo (large, `lg` size), glow-pulse animation, centered. **Right (50%)**: Dark glassmorphism card with email/password inputs, "Sign In" button (primary orange with neon-glow shadow), "Workspace IA" branding. 0 spacing between halves, no padding. Fully responsive: stacks on mobile (lion on top, card below).

## Constraints
- No rounded corners on login form (squared edges for industrial feel)
- All links & interactive text use `--secondary` (cyan) with underline hover
- Buttons use `--primary` (orange) unless destructive or secondary
- Shadows use CSS custom `--neon-glow` (orange + cyan combined)
- No gradients in backgrounds — only accent text or logo
- Glassmorphism cards: 0.12 lightness, 30% cyan border, 80% opacity
- Dark mode only; no light mode
