## Music Tools

统一音乐练习工作台，包含：

- 五线谱音名训练：高音谱号、低音谱号、基础/扩展音域和键盘快捷答题。
- 音程与调性练习：钢琴键盘上的音程与级数听辨。
- 节奏训练：多种节奏型、参考节拍和稳定度统计。
- 音程助记：按音程分类查看十二调键盘位置。

## Demo

[打开音乐工具](https://auyang.gddg08.top/music-tools/)

[Auyang 的奇妙主页](https://auyang.gddg08.top/)

## Development

项目是无构建步骤的纯静态页面，可以直接使用任意静态 HTTP 服务预览。

```powershell
python -m http.server 8765
npm test
```

打开 `http://127.0.0.1:8765/`。`npm test` 会检查音高与谱表坐标、训练页结构以及统一导航路由。
