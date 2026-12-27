---
name: Halve
description: Premium daily logic-puzzle web app — a 6×6 binary Latin-square puzzle rendered as a physical tabletop object on warm paper.
colors:
  paper: "#ECEDE6"
  card: "#F7F6EF"
  surface: "#FAF8F1"
  ink: "#1B1A17"
  ink-soft: "#3B322C"
  ink-2: "#5B584E"
  ink-3: "#8A8578"
  clay: "#C96F4A"
  clay-dark: "#A85A38"
  clay-light: "#E49B77"
  sage: "#7D9B76"
  sage-dark: "#5F7D59"
  sage-light: "#A3BC9A"
  butter: "#F0D48A"
  butter-dark: "#D9B96A"
  butter-given: "#F4E6BC"
  error: "#B3402E"
  focus: "#1B1A17"
  on-clay: "#FFF6EC"
  on-sage: "#FBFDF9"
  btn-base: "#DCD5C6"
  clay-base: "#8A4527"
  sage-base: "#4C6647"
typography:
  display:
    fontFamily: "Fraunces, serif"
    fontSize: "clamp(38px, 6vw, 56px)"
    fontWeight: 600
    lineHeight: 1
    fontVariation: "'SOFT' 100, 'WONK' 1"
  title:
    fontFamily: "Fraunces, serif"
    fontSize: "32px"
    fontWeight: 600
    lineHeight: 1
    fontVariation: "'SOFT' 100, 'WONK' 1"
  body:
    fontFamily: "Karla, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.65
  button:
    fontFamily: "Karla, sans-serif"
    fontSize: "15px"
    fontWeight: 700
  label:
    fontFamily: "Space Mono, monospace"
    fontSize: "11px"
    fontWeight: 700
    letterSpacing: "0.18em"
rounded:
  sm: "12px"
  md: "16px"
  lg: "22px"
  xl: "28px"
  pill: "999px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "5": "20px"
  "6": "24px"
  "8": "32px"
  "10": "40px"
  "12": "48px"
  "16": "64px"
components:
  button:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-soft}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    padding: "12px 26px"
    height: "48px"
  button-butter:
    backgroundColor: "{colors.butter}"
    textColor: "{colors.ink-soft}"
  button-sage:
    backgroundColor: "{colors.sage-dark}"
    textColor: "{colors.on-sage}"
  button-clay:
    backgroundColor: "{colors.clay-dark}"
    textColor: "{colors.on-clay}"
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "24px"
  chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "6px 14px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "14px 18px"
---

# Design system — Halve

<!-- impeccable:design-map -->
Name: Halve
Colors: paper #ECEDE6, card #F7F6EF, surface #FAF8F1, ink #1B1A17, ink-soft #3B322C, ink-2 #5B584E, ink-3 #8A8578, clay #C96F4A, clay-dark #A85A38, clay-light #E49B77, sage #7D9B76, sage-dark #5F7D59, sage-light #A3BC9A, butter #F0D48A (+9 more in the frontmatter)
Fonts: Fraunces (display, title); Karla (body, button); Space Mono (label)
Type sizes: display clamp(38px, 6vw, 56px), title 32px, body 16px, button 15px, label 11px
Spacing: 1 4px, 2 8px, 3 12px, 4 16px, 5 20px, 6 24px, 8 32px, 10 40px, 12 48px, 16 64px
Radius: sm 12px, md 16px, lg 22px, xl 28px, pill 999px
Rules:
- The Two-Symbol Rule. Clay is always X and sage is always O — never swap or recolour them; the colour cue and the shape cue agree.
- The Error-Only Rule. Error red (`#B3402E`) marks rule violations only and is never used as decoration.
- The Paper-Only Rule. The palette is light-only; there is no dark theme in this direction.
Full: .impeccable/design-full.md (read a section when you need its detail)
