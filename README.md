# CodeKitchen

A cooking app where recipes are animated **entirely with code** — no photos, no AI-generated images, and no image files of any kind. Every pan, bubble and wisp of steam is drawn live with the Canvas 2D API.

## Run it

Just open `index.html` in a browser, or serve the folder:

```
npx serve .
```

## What's inside

- `index.html` — page layout, controls, and the "add your own recipe" form
- `styles.css` — all styling (solid colours, no gradients, no external assets)
- `recipes.js` — six built-in recipes, each step tagged with a vessel (pan, pot, bowl, board, oven, plate) and an action (chop, fry, boil, whisk, bake…)
- `app.js` — the animation engine: procedural food drawing, particles (steam, bubbles, sizzle), utensils, the custom-recipe parser

## Add your own recipe

Click **Add your recipe**, paste ingredients and one instruction per line. The parser reads keywords — *chop, dice, boil, fry, whisk, bake, pour, simmer, serve…* — and generates an animated step for each line with the right vessel and utensil.

Try: *"Melt butter and fry the garlic. Boil the pasta. Toss everything together and plate up."*

## Export

The **Export recipe** menu downloads the current recipe as Markdown, plain text, or a styled printable HTML page — or sends it to Print/PDF. **Animation video** records the canvas as a WebM of the whole cook-through. **Focus** (or the `F` key) hides the sidebars for a theatre-sized stage.

Also: live-rendered animated thumbnails on every recipe card, search by name or ingredient, a servings scaler that rescales quantities (exports included), nine built-in recipes (including a blender smoothie), and custom recipes saved in your browser storage (with a delete button on the card).