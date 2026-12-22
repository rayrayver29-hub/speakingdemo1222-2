# Compatible · 手机店版

[第一关 · 学表达](https://rayrayver29-hub.github.io/speakingdemo1222-2/)　｜　[第二关 · 进店实战](https://rayrayver29-hub.github.io/speakingdemo1222-2/#v2)

请在浏览器中打开上面的课程链接。课程使用模拟录音，不采集声音。

## 部署与维护

页面和素材使用相对路径。入口为根目录的 `index.html`，无需安装依赖。本地预览时，可在仓库根目录运行 `python3 -m http.server 8000`，打开 http://localhost:8000/ 。

第一关的教学视频与定格图分别放在根目录和 `v8/`。第二关视频和场景图在 `trip/`，回听音频在根目录。

线上使用 `gh-pages` 分支。视频采用适合渐进播放的 MP4，开始播放后自动预加载下一段。
