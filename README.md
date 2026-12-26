# Make Visible　让看不见的东西被看见

**001　游 · Whale in Type**　[Download / 下载互动作品](https://github.com/rudy001/make-visible/archive/refs/heads/main.zip)

![Sunlight moving across the character 游 on the flank of a humpback whale](day.jpg)

“游”是个动词。把它写在鲸的身上，再让一道光从肩头一直游到尾鳍。

拖动鲸鱼，双击放大，看“游”沿着身体的曲面转弯。试着把它换成「海」，然后点一下「夜游」。

The Chinese character **游** means *to swim*. Here it follows the curve of a humpback whale. Move closer, then switch to night and watch the letters drift away.

### Try it / 本地体验

Download and unzip the project. Keep [whale.js](whale.js) next to [index.html](index.html) and open the HTML file in a browser with WebGL 2 enabled. No install, build, remote assets or API keys. Your text and exported print stay in the browser.

下载解压，双击 `index.html`。使用支持 WebGL 2 的浏览器并开启硬件加速。作品使用设备上的字体，字形会有差别。若看见方框，可切换到有中文字形的设备或输入拉丁字母。

| 控制 / Control | 效果 / Result |
| --- | --- |
| 拖动或方向键 · Drag or arrow keys | 转动模型 · Orbit |
| 双击或回车 · Double-click or Enter | 放大或还原 · Zoom |
| 空格 · Space | 暂停或继续 · Pause or swim |
| 换字 · Glyph | 输入一个字 · Set a single glyph |
| 夜游 · Night | 变换光线，放出发光的字 · Release a trail of letters |
| 存图 · PNG | 保存无界面画面 · Save a clean print, 3,200 px on the long edge |

Focus the canvas to use keyboard shortcuts. Reduced motion starts the piece paused.

![Moonlit study with 海, the character for sea, in place of 游](night.jpg)

### Inside the sketch / 画面背后

The mesh has 79,940 triangles. A traveling wave bends the whale while the flippers sweep at a slower rate. The fragment shader follows the curved surface with a glyph texture. A rippling ceiling, shafts of light, drifting particles and a distant shoal give the water depth.

模型由 79,940 个三角形构成。鲸背的字随曲面转动，胸鳍有自己的摆动节奏。水面波纹、光束和鲸身上游动的亮纹由程序绘制。为实时演出设计的光影是艺术化模拟。

Load `whale.js` after a canvas element. Time is in seconds and angles are in radians.

```js
const canvas = document.querySelector('canvas');
canvas.width = 1600;
canvas.height = 900;
const whale = Whale.engine(canvas);
whale.draw(2.93, { glyph: '海', night: 1, angle: -0.29, roll: 0.12 });
```

### Credits / 署名

A creative coding series by [Rudy Guo 郭鑫](https://github.com/rudy001). Inspired by the whale from *Drift* and the typography experiments in *Type Current*. Creative direction by Rudy Guo. Modeling, programming and tests developed with OpenAI Codex.

郭鑫发起系列并提出创作方向。本期延续《游》和《字潮》的实验，由 Codex 协助完成三维造型、代码及测试。
