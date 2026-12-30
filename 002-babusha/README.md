# 再看一眼 · One Last Look

让看不见的东西被看见 002　/　Rudy Guo 郭鑫

一阵风从腾格里沙漠吹过来。这一面，4,096 盏灯写出一个「林」字。走到村里，再看一眼。

An installation in code, inspired by three generations restoring the land at Babusha in Gulang County, Gansu, China. From the windward view, 4,096 lights spell 林 (forest). A quarter turn reveals 家 (home). Their positions stay fixed.

## 打开与复核 / Try it

解压后在支持 WebGL 2 的浏览器打开 [index.html](index.html)。向右拖动或按「转到村里」。将角度条停在 45°，观察前后层次。可以保存画面、导出坐标。无外部依赖，无需联网。

Unzip the folder and open [index.html](index.html) in a WebGL 2 browser. Drag right or press the first button. Stop halfway to see the volume. The other buttons save a PNG and a CSV of the points. The work runs offline.

- [lanterns.js](lanterns.js) 在本机字形上求两组视线的交点。可在浏览器控制台使用 `Lanterns.pair('林','家')` 另建一组，结果随设备字体略有差异。
- [fixed.js](fixed.js) 保存与短片片尾相同的 4,096 条记录，每条含 x、y、z 与闪光强度种子。[forest.js](forest.js) 只上传一次坐标，改变观察角度。背景插画是 [night.png](night.png)。
- The point generator uses two projections. With a camera distance of 2.9, the horizontal coordinates are x/(1−z/2.9) and −z/(1−x/2.9). The film and this page use the same fixed point buffer for consistent rendering across devices.

## 故事来源 / Story

郭玺回忆小时候跟着长辈去沙地，长辈种树，他调皮地拔树。多年以后，他临走前看见柠条花开，决定留下治沙。[《民生周刊》当事人访谈](https://paper.people.com.cn/mszk/pc/content/202411/11/content_30031598.html)与[新华社八步沙现场报道](https://www.xinhuanet.com/politics/20240616/38f70a0c2d2247208ea5feaf00711434/c.html)记录了这段经历和当地的改变。

The story draws on published interviews and reporting. The light sculpture is a metaphor. Its points do not represent individual trees or survey measurements. The night scene is an original AI-assisted illustration, not an archival photograph. The interactive work is silent. Code and illustrations made with OpenAI assistance for Rudy Guo's Make Visible series.
