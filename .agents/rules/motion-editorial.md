---
trigger: always_on
---

# Editorial Fruit Showcase — UI & Motion Standards

## Animation Engine (`motion/react`)
- Always import from `motion/react` (never legacy `framer-motion`).
- Animate ONLY GPU-composited properties (`transform`, `opacity`, `clipPath`). Never animate `width`, `height`, `top`, or `margin`.
- Use `useScroll` + `useTransform` for scroll-linked parallax; never attach raw `window.addEventListener('scroll')` handlers.
- Wrap shared card-to-detail transitions with `<LayoutGroup>` and matching `layoutId` props.
- Use custom quintic ease-out `[0.22, 1, 0.36, 1]` for editorial reveals and spring physics `{ stiffness: 280, damping: 26 }` for tactile UI controls.

## Visual & Editorial Hierarchy
- Pair display serif typography (`Instrument Serif`) with clinical monospace telemetry (`JetBrains Mono`) for Brix, origin, and nutrition specs.
- Drive all accent colors through CSS custom properties (`var(--fruit-primary)`, `var(--fruit-surface)`) so theme shifts transition smoothly via CSS.
- Wrap any dynamic text animations in `aria-label` containers with `aria-hidden="true"` on split spans.