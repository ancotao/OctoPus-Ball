# Design System Strategy: Kinetic Precision

## 1. Overview & Creative North Star: "The Digital Athlete"
The "Digital Athlete" is the Creative North Star for this design system. It moves away from the static, boxy layouts of traditional sports apps and toward a fluid, high-tech interface that feels as reactive as a professional athlete. 

We break the "template" look by utilizing **Kinetic Asymmetry**—where large-scale typography and overlapping card elements create a sense of forward momentum. This system rejects rigid, boxed-in grids in favor of a "living" UI that uses facial-recognition-inspired framing, dynamic algorithmic data visualizations, and high-contrast tonal shifts to convey energy, social connectivity, and professional-grade precision.

---

## 2. Colors & Surface Architecture
Our palette transitions from "Active Green" to deep, technical charcoals, creating a high-action environment.

### The "No-Line" Rule
**Borders are strictly prohibited for sectioning.** To define space, designers must use background color shifts. For example, a `surface-container-low` component should sit directly on a `surface` background. The eye should perceive boundaries through tonal change, not structural lines.

### Surface Hierarchy & Nesting
Treat the UI as a series of physical, high-tech layers.
*   **Base Layer (`surface`):** The stadium floor. Use `#f4f6ff`.
*   **Nesting Layer (`surface-container-low`):** Sub-sections or secondary groupings.
*   **Hero Layer (`surface-container-lowest`):** Use this for the most prominent content cards to create a "pop" effect against the slightly darker base.
*   **The "Glass & Gradient" Rule:** For floating navigation or top-tier stats, use `surface-container-highest` with a 70% opacity and a `24px` backdrop blur. This "Glassmorphism" ensures the vibrant energy of the background (or primary green accents) bleeds through, keeping the UI integrated.

### Signature Textures
Apply a subtle linear gradient to main CTAs using `primary` (#006a34) to `primary-container` (#6dfe9c) at a 135-degree angle. This adds a "synthetic sheen" reminiscent of high-end sports gear.

---

## 3. Typography: The Editorial Pulse
The typography system uses a dual-font approach to balance "high-tech" with "high-performance."

*   **Display & Headlines (Lexend):** This variable sans-serif is chosen for its geometric clarity. Use `display-lg` (3.5rem) with tight letter-spacing (-0.02em) for scorelines or hero announcements to mimic sports stadium displays.
*   **Body & Titles (Plus Jakarta Sans):** A modern, crisp face that handles technical data with ease. Its open counters ensure readability during high-speed scrolling.
*   **Tonal Intent:** Use `headline-lg` in `on-background` (#252f3d) for an authoritative, editorial feel. Use `label-sm` in `primary` (#006a34) for metadata to inject "Active Green" energy into the fine print.

---

## 4. Elevation & Depth: Tonal Layering
We do not use shadows to simulate height; we use light and transparency.

*   **The Layering Principle:** Stacking `surface-container-lowest` (#ffffff) on top of `surface-container-low` (#eaf1ff) creates a natural, soft lift.
*   **Ambient Shadows:** If an element must float (e.g., a floating action button), use an extra-diffused shadow: `box-shadow: 0 12px 32px rgba(37, 47, 61, 0.06)`. The shadow color is a tinted version of `on-surface`, never pure black.
*   **The "Ghost Border":** For interactive inputs, if a container needs more definition, use the `outline-variant` token at **15% opacity**. It should feel like a faint HUD (Heads-Up Display) element rather than a solid box.

---

## 5. Components: Technical Execution

### Buttons (The Kinetic Trigger)
*   **Primary:** Uses the `primary` token with `xl` (1.5rem) roundedness. Use `on-primary` for text.
*   **Secondary:** `surface-container-highest` background with `on-surface` text. No border.
*   **Interaction:** On hover, scale the button by 1.02x to simulate physical "energy."

### Cards & Social Feeds
*   **Rule:** Forbid divider lines.
*   **Layout:** Use `xl` (1.5rem) rounded corners. Separate card items using `spacing-6` (1.5rem) of vertical whitespace. 
*   **Algorithm-Frames:** For user avatars or face-recognition elements, use a "Ghost Border" `outline` with a 1px dash to mimic a scanning viewfinder.

### Input Fields
*   **Style:** Minimalist. Use `surface-container-low` as the background fill. 
*   **State:** When active, the "Ghost Border" transitions to 100% opacity `primary` green, and the background shifts to `surface-container-lowest`.

### Live Match Chips
*   **Style:** Use `primary-container` with `on-primary-container` text. These should be `full` (9999px) roundedness to represent the movement of a ball.

---

## 6. Do’s and Don’ts

### Do:
*   **Use Intentional Asymmetry:** Let a player's image break the boundary of a card container to create depth.
*   **Embrace Whitespace:** Use `spacing-10` (2.5rem) and `spacing-12` (3rem) to let high-intensity content breathe.
*   **Layer Surfaces:** Always ask: "Can I define this area with a subtle background color shift instead of a line?"

### Don’t:
*   **Never use 1px solid borders:** They look like templates. If you need a divider, use a 1px height `surface-variant` block that doesn't touch the edges of the container.
*   **Avoid Flat Black:** Use `on-surface` (#252f3d) for text. Pure black (#000000) kills the technical "glow" of the Active Green.
*   **Don't over-shadow:** If the UI looks "heavy," reduce the shadow opacity or remove it entirely in favor of a lighter surface token.