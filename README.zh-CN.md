# 曦门

[English](README.md) · **简体中文**

**[在浏览器中观看](https://loaff123.github.io/dawngate-fleet/?lang=zh)**　·　[下载工程](https://github.com/loaff123/dawngate-fleet/archive/refs/heads/main.zip)　·　[设计说明](设计说明.md)

[![37 艘战舰在蓝色行星上空展开，前卫舰从两翼掠过](preview/fleet.jpg)](https://loaff123.github.io/dawngate-fleet/?lang=zh)

《曦门》是一部用 Three.js 和 WebGL 2 实时渲染的无声体素短片，每轮 80 秒，片尾接回开场。

一艘 32 格长的小艇沿着旗舰的装甲缝飞行。等镜头拉远，才看得出这艘旗舰有 1,120 格长。再跟着小艇穿过机库，绕过舰桥上的立体航图，沿七层动力中庭向上，追着一道金光抵达舰首主炮。

| 30 秒 · 舰桥 | 52 秒 · 碎裂 | 77 秒 · 加速 |
| --- | --- | --- |
| ![悬浮在舰桥中枢的立体航图](preview/bridge.jpg) | ![光束沿岩面裂口切开陨石](preview/impact.jpg) | ![舰队展开护盾，推进器依次增强](preview/departure.jpg) |

## 观看

推荐在支持 WebGL 2、启用硬件加速的桌面版 Chrome 中观看。首次载入会生成模型、星空和行星，约需几秒。影片自动循环，按 **F11** 全屏。上面的截图只用于展示，片中的舰体、光效和运动全部由代码生成。

从右上角选择 **English / 中文** 可原地切换语言。点「短片介绍」可以查看故事简介。控件会自动隐去，移动鼠标、轻触画面或按 Tab 即可唤回。导出时控件会完全隐藏。

## 本地运行

完整解压工程。Windows 上安装了 Node.js 和 Chrome 后，双击 **启动舰队.cmd**，放映时保留命令行窗口。也可以从项目根目录运行以下命令。

```sh
node serve.cjs
```

启动器会在 `127.0.0.1` 上选择空闲端口。也可用静态 HTTP 服务器播放。所需依赖都在工程内，无需构建或安装 npm 包。

## 逐帧查看

在播放页的浏览器控制台运行。以下示例定位到第 50 秒的主炮命中画面。

```js
const film = window.videoExport
const { frames } = await film.begin('tour', { fps: 60 })
await film.frame(3000)
```

运行 `film.end()` 恢复播放。3 fps 预览有 240 帧，60 fps 全片有 4,800 帧，序号从 0 开始。画布尺寸随浏览器窗口变化，最高为 3840 × 2160。

## 制作

- 战舰造型、灯光和运动都由代码生成。
- 创作题目来自 [Wendystar0628 的题集](https://github.com/Wendystar0628/AI-All-Round-Bench) 中的《星际战舰编队》。视觉参考含《双翎》的静帧，本页图片均来自《曦门》的实际渲染。
- [Three.js r180](https://threejs.org/) · [Three.js 的 MIT 许可](vendor/LICENSE)
