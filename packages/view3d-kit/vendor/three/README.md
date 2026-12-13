# three.js（本项目 vendor 副本）

由服务端直接提供，`index.html` 的 importmap 指向：

```json
"three": "/vendor/three/three.module.js",
"three/addons/": "/vendor/three/examples/jsm/"
```

## 为什么不用 CDN

之前 importmap 指向 `cdn.jsdelivr.net`，1.27 MB 的 `three.module.js` 实测**首次请求 16.4 s**，
冷启动时页面白屏、`window.View3D` 长时间为 `undefined`，看起来像卡死。
3D 是核心功能，不该依赖第三方 CDN 的可用性与链路质量，因此改为随仓库分发。

## 为什么主模块不放在 `build/` 下

上游把它放在 `build/`，但仓库 `.gitignore` 与发布打包都把 `build/` 当构建产物**整目录排除**，
结果是文件没进仓库、线上发布后 404，3D 整块挂掉（本地一切正常，很难发现）。
因此这里改放在 `vendor/three/three.module.js`，升级时按下面的命令覆盖即可，不要放回 `build/`。

## 内容

- 版本：**three r160（0.160.0）**，文件原样拷贝，未做任何修改
- 只包含本项目实际用到的部分，不是完整包：
  - `three.module.js`（上游的 `build/three.module.js`）
  - `examples/jsm/controls/OrbitControls.js`
  - `examples/jsm/controls/PointerLockControls.js`
  - `examples/jsm/environments/RoomEnvironment.js`
  - `examples/jsm/renderers/CSS2DRenderer.js`
  - `examples/jsm/geometries/RoundedBoxGeometry.js`
  - `examples/jsm/exporters/GLTFExporter.js`（3D 模型导出 .glb，含它的依赖 `utils/TextureUtils.js`）
  - `examples/jsm/utils/TextureUtils.js`
- 许可证：MIT（见每个文件头部的 license 声明），版权归 three.js 作者所有

## 升级方式

```bash
B=https://cdn.jsdelivr.net/npm/three@<新版本>
curl -s -o vendor/three/three.module.js "$B/build/three.module.js"
for f in controls/OrbitControls.js controls/PointerLockControls.js \
         environments/RoomEnvironment.js renderers/CSS2DRenderer.js \
         geometries/RoundedBoxGeometry.js exporters/GLTFExporter.js \
         utils/TextureUtils.js; do
  curl -s -o "vendor/three/examples/jsm/$f" "$B/examples/jsm/$f"
done
```

升级后要跑一遍 3D 验证（`window.View3D.available()` 为 true、能进出 3D、控制台零报错）。
新增 `three/addons/...` 的 import 时，记得把对应文件一起拷进来，否则浏览器会 404。
