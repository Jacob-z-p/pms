# 同频共学 · 伙伴匹配系统前端

移动端 H5 项目，使用 Vue 3、TypeScript、Vite 和 Vant 4。

## 环境要求

使用 Node.js 20.19.x 或更高的 20.x 版本，或 Node.js 22.12.0 及以上。本次初始化使用 Node.js `v22.17.0` 和 npm `10.9.2`。

```bash
node --version
npm --version
```

在 Windows PowerShell 中可以用 `npm.cmd` 运行下文的 npm 命令，例如 `npm.cmd run dev`。

## 初始化过程

### 1. 创建 Vue TypeScript 脚手架

在项目根目录运行以下命令。初始化时，`pms-frontend` 已有空的 `README.md`，所以在目标目录非空的提示中选择了 **Ignore files and continue**，随后用本文替换脚手架的 README。

```bash
npm create vite@9.3.4 pms-frontend -- --template vue-ts --interactive --no-immediate --no-devtools
cd pms-frontend
```

### 2. 安装 Vant 和按需引入插件

```bash
npm install vant@4.10.2
npm install -D unplugin-vue-components@32.1.0 @vant/auto-import-resolver@1.3.0
```

### 3. 配置组件按需引入

在 `vite.config.ts` 中注册组件插件和 Vant 解析器。

```ts
import { VantResolver } from '@vant/auto-import-resolver'
import vue from '@vitejs/plugin-vue'
import Components from 'unplugin-vue-components/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    vue(),
    Components({
      resolvers: [VantResolver()],
      dts: 'src/components.d.ts',
    }),
  ],
})
```

在 Vue 模板中可以直接使用 `<van-button type="primary">确认</van-button>`。插件按需加载模板用到的组件及其样式。生成的 `src/components.d.ts` 随项目保存，供编辑器和首次构建时的 TypeScript 检查使用。新增按需组件后，打开对应页面让 Vite 更新该声明文件。

### 4. 验证移动端入口

将 `index.html` 的页面语言设为 `zh-CN`，保留移动端 viewport，并在 `src/App.vue` 添加 Vant 按钮。点击「验证 Vant 组件」后，页面显示「Vant 组件已就绪」。

## 本地开发

从项目根目录进入 `pms-frontend`，使用锁文件安装依赖并启动开发服务。

```bash
cd pms-frontend
npm ci
npm run dev
```

打开终端显示的地址，默认是 `http://localhost:5173`。可在浏览器开发者工具中切换到手机宽度来检查页面布局。

## 构建与预览

在 `pms-frontend` 目录运行以下命令。

```bash
npm run build
npm run preview
```

构建命令先进行 TypeScript 检查，再输出静态文件至 `dist/`。预览服务默认使用 `http://localhost:4173`，实际地址以终端输出为准。
