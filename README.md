# Dawngate Fleet

**English** · [简体中文](README.zh-CN.md)

**[Watch in your browser](https://loaff123.github.io/dawngate-fleet/)**　·　[Download ZIP](https://github.com/loaff123/dawngate-fleet/archive/refs/heads/main.zip)　·　[Design notes (in Chinese)](设计说明.md)

[![The fleet above a blue planet](preview/fleet.jpg)](https://loaff123.github.io/dawngate-fleet/)

*Dawngate Fleet* is an 80-second silent voxel film rendered in real time with Three.js and WebGL 2.

A 32-block skiff skims the hull of a 1,120-block flagship. The camera pulls back to reveal a fleet of 37 ships, then follows the skiff into the hangar. It swings around the star chart on the bridge, rises through seven decks of the power atrium and follows a streak of gold into the bow cannon. The last shot rejoins the first in flight.

| 30 s · Bridge | 52 s · Impact | 77 s · Departure |
| --- | --- | --- |
| ![Star chart](preview/bridge.jpg) | ![Beam cutting through rock](preview/impact.jpg) | ![Shields and thrusters](preview/departure.jpg) |

## Playback

[Open the film](https://loaff123.github.io/dawngate-fleet/) in desktop Chrome with hardware acceleration enabled. Give it a few seconds to generate the ships, stars and planet. Playback starts automatically and loops. Press **F11** for full screen on Windows.

Open **Film notes** for a short introduction. Use **English / 中文** in the top right to switch languages without restarting. The controls fade when idle. Move the pointer, tap the scene or press Tab to bring them back. They stay hidden during frame export.

## Run locally

Extract the ZIP. On Windows with Node.js and Chrome installed, double-click **启动舰队.cmd**, or run the following command at the project root. Keep the terminal open during playback.

```sh
node serve.cjs
```

The launcher uses an available port on `127.0.0.1`. The film also works on a static HTTP server. All runtime dependencies are included. No build step or npm install is needed.

## Frame access

Use the browser console on the playback page to freeze the frame at the 50-second impact.

```js
const film = window.videoExport
const { frames } = await film.begin('tour', { fps: 60 })
await film.frame(3000)
```

Call `film.end()` to resume. Frame indices are zero-based. At 60 fps the last index is 4,799. At 3 fps it is 239. The canvas follows the browser viewport up to 3840 × 2160.

## Credits

- Code generates the ship geometry, lighting and motion.
- The *Starship Formation* brief (《星际战舰编队》) comes from [Wendystar0628’s benchmark](https://github.com/Wendystar0628/AI-All-Round-Bench). The visual brief included stills from 《双翎》. All images on this page are renders of *Dawngate Fleet*.
- [Three.js r180](https://threejs.org/) · [MIT license for Three.js](vendor/LICENSE)
