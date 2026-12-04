# Jenko Palmer website

Portfolio site for the musician Jenko Palmer. Two pages: **Home + Releases** (merged: his figure, latest release with a player, then the full catalogue) and **About**. Creative direction: "Ink & Voltage" — a hand-drawn pen line and lightning run through everything; Home + Releases is dark and electric, About is warm paper and daylight.

## Which skill to use

The repo has two groups of design skills in `.claude/skills/` that overlap on motion. Use them by scale:

- **`awwwards`** — the whole site and its big moments: concept, art direction, type and colour system, the signature moment (figure drawing itself + lightning), scroll (Lenis + GSAP ScrollTrigger), page transitions, preloader, performance budget, and the final self-score / audit.
- **Emil Kowalski's skills** (`animate`, `choreograph`, `review-animations`, `improve-animations`, `animation-performance`, `gestures`, `emil-design-eng`, …) — interface parts: buttons and their hover/press states, player controls, release filters, the Gallery/Focus view switch, drag interactions, tooltips, and reviews of those.

## When they disagree

- **Cinematic or hero moments** (intro figure trace, page transitions, section reveals, the darkroom transition into About) follow `awwwards` timing: longer, expressive entrances are fine.
- **Anything the visitor operates** (buttons, play/pause, filters, menus, cursor feedback) follows Emil's rules: under 300 ms, `ease-out` for entrances, never `ease-in`.
- When reviewing motion with `review-animations` or `improve-animations`, do not flag hero or transition moments only for being over 300 ms; judge them by `awwwards` `references/05-motion.md`.
- Both agree on, and nothing overrides: `prefers-reduced-motion` respected everywhere, 60 fps on a mid-range phone, mobile designed rather than shrunk, and no autoplaying sound.
