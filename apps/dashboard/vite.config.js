// 看板的构建配置。
//
// three 不从 node_modules 取：仓库里只有一份 three（packages/view3d-kit/vendor/three），
// 工作台和看板必须用同一个实例 —— 两份 three 会让 instanceof 之类的判断失效，
// 而且同一个页面里加载两份 1.3 MB 的 three 纯属浪费。
//
// 用正则而不是字符串别名：字符串 'three' 会把 'three/addons/...' 也吃掉。
import { defineConfig } from 'vite';
import { resolve } from 'node:path';

const THREE = resolve(__dirname, '../../packages/view3d-kit/vendor/three');

export default defineConfig({
  base: './',
  resolve: {
    alias: [
      { find: /^three$/, replacement: resolve(THREE, 'three.module.js') },
      // 末尾的斜杠不能省：正则匹配会把 'three/addons/' 整段换掉
      { find: /^three\/addons\//, replacement: `${resolve(THREE, 'examples/jsm')}/` },
    ],
  },
  // 5199 by default; PORT overrides it when that one is taken.
  server: { port: Number(process.env.PORT) || 5199, strictPort: true },
  build: {
    target: 'safari17',
    outDir: 'dist',
    emptyOutDir: true,
    chunkSizeWarningLimit: 1500,
  },
});
