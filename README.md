# FixIt Home: clickable prototype

The brief asked for a Figma file. This folder is an HTML/CSS/JS version of it: real, clickable screens at 390 × 844, built from one shared design system.

## Open it

Serve the folder and open it in a browser. Fonts load from Google Fonts.

```bash
cd ~/Downloads/fixit-home && python3 -m http.server 8765
# then open http://localhost:8765/
```

Opening `index.html` directly from disk also works in most browsers. The gallery pages need the server.

| Page (Figma page in the brief) | File |
|---|---|
| Prototype | `index.html`: phone frame, main-flow links, "Simulate" switches for error states, EN/AR and light/dark switches, a jump menu for all 63 screens and states |
| Design System | `design-system.html`: color variables (light and dark), type scale, spacing and radius tokens, the icon set, every component variant in EN and AR, and the hotline data table |
| Screens EN | `gallery.html?lang=en`: every screen and state, LTR. A Light/Dark switch is at the top |
| Screens AR | `gallery.html?lang=ar`: the same screens, RTL and mirrored |

Click any screen in a gallery to open it in the live prototype.

## Where things live

- `css/tokens.css`: all color, type, spacing, radius and motion variables. Dark mode swaps the values here.
- `css/app.css`: component styles. They use logical properties, so RTL mirrors automatically.
- `js/data.js`: **the only place to edit content**: the brand hotline table (`BRANDS`), appliances and their five brands, diagnoses and repair steps, the FAQ and prices.
- `js/ui.js`: reusable components. The screens and the Design System page both use them.
- `js/screens.js`, `js/overlays.js`: screens, bottom sheets and modals.
- `js/app.js`: state, navigation (250 ms ease-out transitions), actions, and the screen presets used by the galleries.

## Design decisions to review

- **Unsafe repairs** (microwave, water heater, or a "burning smell" answer): the red banner shows and "Find a technician" becomes the primary button. "Start guided fix" becomes the secondary button "See safe checks only", and those steps cover outside checks only.
- **Brand support card:** "Call now" is primary only in the full card (Find a technician, the brand sheet, "Stop, call a pro"). When the card is embedded in a screen that already has a main action, the button is secondary, so each screen keeps one primary button.
- **Success screen:** "All steps done!" first asks "Did it work?". "Fixed it!" only appears after the user taps Yes.
- **Paywall:** appears once, after the first finished repair ("Back to home"). It is also reachable from the free-diagnoses meter, Profile and the free-limit sheet.
- **Problem screen:** "Diagnose" is always enabled. It needs at least one of photo, note or problem chip; otherwise an inline hint explains what to add. Model number is optional.
- **Follow-up questions:** they appear one at a time, max 3, on the Diagnosing screen while analysis runs, and every one can be skipped.
- **Brand logo placeholders:** use the Latin initial in both languages (for example "L" for LG / إل جي), because real brand marks are Latin.
- **"Available now / Closed":** shown only for brands whose hours are confirmed, computed in Cairo time.
- **Prices:** EGP 79 per month or EGP 569 per year (40% off 12 × 79). These are placeholders.

## Not verified

The hotline numbers, hours and sources were copied from the brief as given. They were not re-checked against the brand sites. Each card keeps the note "Verify the number on the brand's official site".
