# World Capitals Globe (Prototype 001)

A high-performance 2D/3D map visualization system built on top of the CesiumJS virtual globe framework. This prototype tracks, maps, and interacts with world capital geospatial coordinates using optimized local fallback databases and isolated asset management arrays.

## 🚀 Architectural Configurations
* **Local Database Engine:** Bypasses external API restrictions using an offline `capitals.json` database layer.
* **Asset Optimization:** Cesium static structures are served directly from the localized `public/assets/cesium/` framework path to maintain zero dependency bloating.
* **Cinematic Frame Handler:** Integrates a thread-safe `CesiumAnimationEngine` mapped straight to the pre-render frame loop event stack.

## 🛠️ Local Development Setup & Deployment

Ensure you have your environment dependencies installed globally before firing the runtime tracker engine:

```bash
# 1. Install localized runtime packages and build tooling
npm install

# 2. Install the quick deployment shortcut tool globally
npm install -g gh-pages

# 3. Fire up the local Vite development environment 
npm run dev

# 4. Deploy changes live to GitHub Pages instantly
npm run build
gh-pages -d dist

