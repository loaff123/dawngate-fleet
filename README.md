# 曦门 · Dawngate Fleet

[**▶ 在浏览器中观看 / Watch live**](https://loaff123.github.io/dawngate-fleet/)　·　[下载工程 / Download ZIP](https://github.com/loaff123/dawngate-fleet/archive/refs/heads/main.zip)　·　[设计说明](设计说明.md)

![37 艘战舰在蓝色行星上空展开，前卫舰从两翼掠过](preview/fleet.jpg)

一艘 32 格长的小艇沿着旗舰的装甲缝飞行。等镜头拉远，才看得出这艘旗舰有 1,120 格长。再跟着小艇穿过机库，绕过舰桥上的立体航图，沿七层动力中庭向上，追着一道金光抵达舰首主炮。

An 80-second, silent voxel film rendered in real time with Three.js and WebGL 2. A 32-block skiff skims the hull of a 1,120-block flagship. The camera pulls back to reveal a fleet of 37 ships, then follows the skiff into the hangar. The last shot rejoins the first in flight.

| 30 s · 舰桥 / Bridge | 52 s · 碎裂 / Impact | 77 s · 加速 / Departure |
| --- | --- | --- |
| ![悬浮在舰桥中枢的立体航图](preview/bridge.jpg) | ![光束沿岩面裂口切开陨石](preview/impact.jpg) | ![舰队展开护盾，推进器依次增强](preview/departure.jpg) |

## 观看 / Playback

推荐在支持 WebGL 2 的桌面版 Chrome 中观看。首次载入会生成模型、星空和行星，约需几秒。影片自动循环，按 **F11** 全屏。上面的截图只用于展示，片中的舰体、光效和运动全部由代码生成。

Use desktop Chrome with hardware acceleration. Give the scene a few seconds to build on the first load. Playback starts automatically. Press **F11** for full screen.

### 本地运行 / Run locally

完整解压工程。Windows 上安装了 Node.js 和 Chrome 后，双击 **启动舰队.cmd**，放映时保留命令行窗口。也可以从项目根目录运行以下命令。

On Windows with Node.js and Chrome installed, double-click **启动舰队.cmd**, or run the following command at the project root. Keep the terminal open during playback.

```sh
node serve.cjs
```

The launcher uses an available port on `127.0.0.1`. The film also works on a static HTTP server. All runtime dependencies are included. No build step or npm install is needed.

## 逐帧查看 / Frame access

在播放页的浏览器控制台运行。以下示例定位到第 50 秒的主炮命中画面。

Use the browser console on the playback page to freeze the frame at the 50-second impact.

```js
const film = window.videoExport
const { frames } = await film.begin('tour', { fps: 60 })
await film.frame(3000)
```

运行 `film.end()` 恢复播放。3 fps 预览有 240 帧，60 fps 全片有 4,800 帧，序号从 0 开始。

Call `film.end()` to resume. Frame indices are zero-based. At 60 fps the last index is 4,799. At 3 fps it is 239. The canvas follows the browser viewport up to 3840 × 2160.

## 制作 / Credits

- 使用 OpenAI Codex 制作的原创舰队与镜头。Original procedural modelling, animation and rendering created with OpenAI Codex.
- 创作题目来自 [Wendystar 的 AI-All-Round-Bench](https://github.com/Wendystar0628/AI-All-Round-Bench) 中的《星际战舰编队》。The visual brief included stills from 《双翎》. All images on this page are renders of Dawngate Fleet.
- [Three.js r180](https://threejs.org/) · [MIT license for Three.js](vendor/LICENSE)
