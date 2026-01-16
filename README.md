# FLAYSHualizer

Chrome-optimized audio-reactive visualizer with TouchDesigner-style aesthetics built with Next.js 15, Three.js, and WebGL2.

## Features

- **Audio Reactivity**: Microphone input with real-time FFT analysis (6 frequency bands)
- **Visual Layers**:
  - Raymarch Blobs: Large SDF metaballs with domain warping and iridescent colors
  - Random 3D Objects: Geometric primitives with audio-reactive shaders (toggle on/off)
  - GPU Particles: 3,000-25,000 particles with audio-reactive motion (toggle on/off)
- **Post-Processing**: Bloom, chromatic aberration, film grain, vignette (all adjustable)
- **Comprehensive UI Controls**:
  - Layer toggles (enable/disable individual layers)
  - Post-FX controls with real-time sliders
  - Show/hide controls panel
- **Preset System**: Save, load, import/export presets
- **Randomization**: Powerful randomize button creates unique visuals every time
  - Randomizes layer combinations, colors, effects, and parameters
  - Wide range variations ensure each preset looks distinctly different
- **MIDI Support**: MIDI CC mapping for real-time parameter control
- **Performance**: 30 FPS target, optimized WebGL2 rendering

## Tech Stack

- Next.js 15 (App Router)
- TypeScript
- Three.js (WebGL2)
- Zustand (State management)
- Zod (Preset validation)
- Tailwind CSS
- Web MIDI API
- Web Audio API

## Getting Started

Install dependencies:

```bash
npm install
```

Run development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and click "LAUNCH VISUALIZER".

## Usage

1. Click "START AUDIO" to enable microphone input
2. Click "RANDOMIZE" to generate completely new random visuals
3. Click "SHOW CONTROLS" to access:
   - Layer toggles (Raymarch Blobs, 3D Objects, Particles)
   - Post-FX controls (Bloom strength, Chromatic aberration, Film grain, Vignette)
4. Load starter presets from the dropdown menu
5. Save your custom presets with "SAVE PRESET"
6. Toggle UI with "HIDE UI" for clean fullscreen output
7. Connect MIDI controller for real-time parameter control (optional)

## Tips

- **Getting varied visuals**: Click RANDOMIZE multiple times - each generates a unique combination
- **Performance**: Toggle off unused layers for better performance
- **Best visuals**: Enable audio and play music for reactive animations
- **Clean output**: Hide UI for recording or presentations

## Project Structure

```
lib/
├── engine/         # Core engines (Audio, Render, MIDI, Preset)
├── layers/         # Visual layers and post-processing
├── shaders/        # GLSL shaders
├── store/          # Zustand state management
├── types/          # TypeScript interfaces
└── utils/          # FPS limiter, etc.
```

## Starter Presets

- **Cyber Blobs**: Heavy raymarch with high bloom
- **Particle Storm**: Dense particles with minimal objects
- **Geometric Chaos**: Many 3D objects with moderate particles
- **Minimal Pulse**: Clean, simple aesthetic
- **Full Stack**: All layers active, balanced settings

## Performance

- Target: 30 FPS stable
- Default render scale: 0.8 (adjustable)
- Optimized for Chrome
- WebGL2 required

## Browser Support

- Chrome/Edge (recommended)
- Firefox (limited MIDI support)
- Safari (limited audio capture)

## License

MIT
