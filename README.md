# Three.js 2D Shooter (Top-Down)

A minimal top-down 2D shooter built with **Three.js** using an orthographic camera so it feels like a flat arcade game while still using WebGL.

### How to run

- **Option 1 – Quick start (recommended)**  
  From this folder:

  ```bash
  npm install -g serve        # if you don't already have it
  serve .
  ```

  Then open the printed URL in your browser (usually `http://localhost:3000`).

- **Option 2 – Using the provided script**

  ```bash
  npm install          # no local deps, but creates lockfile
  npm run start        # runs `npx serve .`
  ```

> The game is loaded as an ES module and pulls Three.js directly from a CDN, so there are no runtime dependencies to install locally.

### Controls

- **Move**: `WASD` or Arrow keys  
- **Shoot**: `Space`

### Game rules

- You control a small neon ship near the **bottom center** of the screen.
- Enemies spawn at the **top** and fall toward the bottom.
- **Hit enemies with bullets** (fired upward) to gain points.
- If an enemy **reaches the bottom edge** or **hits your ship**, you lose a life.
- When lives reach **0**, the game ends and you can restart from the overlay.

All game logic lives in `main.js`, and the scene is embedded in `index.html` as a small UI shell around the Three.js canvas.

