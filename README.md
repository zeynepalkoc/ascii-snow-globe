# ASCII Snow Globe

An interactive ASCII snow globe built with React and Vite. Place and move trees, houses, snowmen, gifts, lanterns, candy canes, stars, penguins, gingerbread, moons and mittens, draw a trail of lights, shake the globe and save it as a PNG.

## Run locally

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

Open the local address printed in the terminal. For a production build, run `npm run build`; preview it with `npm run preview`.

## How to use

Select an object from the toolbar and tap inside the globe to place it. Choose the pointer tool to drag objects, or the light tool to draw lights. Use Undo (or Ctrl/Command+Z) to reverse the last placement, move, light trail or reset. Use Shake to set the snow in motion and Reset to clear the scene. The four swatches change the colour theme; the optional text appears on the base.

Animation is rendered locally. The interface uses Google Fonts with system font fallbacks.
