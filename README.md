# Nova Plus Webpack

一个基于 **Vue 3 + TypeScript + Webpack 5** 的组件库构建与发布项目，功能对标 [`vite-build-packages`](https://github.com/jingpengju391/vite-build-packages)，同时额外保留 UMD 浏览器包输出。

## 特性

- Vue 3 Composition API 组件库，源码使用 TypeScript 编写。
- 支持全量注册、按需导入与子路径导入（`./es/*`、`./lib/*`、`./umd`）。
- 提供 `CodeXpert`（Monaco Editor 封装）、`JsonVirtualTable`（基于 VXE Table）和 `JsonForm`。
- 一次构建完整输出：
  - 按模块拆分的 ESM（`dist/es/**/*.mjs`）与 CommonJS（`dist/lib/**/*.cjs`），支持 Tree-Shaking
  - 浏览器 UMD 单文件包（`dist/umd/nova-plus.js`）
  - 完整的 TypeScript 声明文件与声明 SourceMap（`dist/**/*.d.ts`、`dist/**/*.d.ts.map`）
  - ESM/CJS 零配置样式自动注入（SSR 安全）与统一压缩样式表（`dist/style/index.css`）
  - 版权头 Banner、Terser 生产压缩（自动移除 `console` / `debugger`）与 Brotli（`.br`）预压缩产物
  - 自动生成可发布的 `dist/package.json` 与 `dist/README.md`
- 内置交互式 Element Plus Playground、Webpack Bundle Analyzer 可视化分析、Jest 单元测试、`vue-tsc` 类型校验、ESLint/Prettier 工程化与支持 2FA（`NPM_OTP`）的发布脚本。

## 环境要求

- Node.js 18 或更高版本
- Vue `^3.3.4`
- 使用 `JsonVirtualTable` 时需要 `vxe-table@4.3.9`

## 安装

```bash
npm install nova-plus-webpack
```

## 使用方式

### 全量注册

全量注册会自动安装 VXE Table 并注册所有公开组件：

```ts
import { createApp } from 'vue'
import NovaPlus from 'nova-plus-webpack'
import App from './App.vue'

createApp(App).use(NovaPlus).mount('#app')
```

### 按需导入

```vue
<script setup lang="ts">
import { CodeXpert, JsonVirtualTable } from 'nova-plus-webpack'
import type { JsonVirtualProps, CompletionItem, VxeGridListeners } from 'nova-plus-webpack'
</script>

<template>
  <CodeXpert :options="{ value: 'const answer = 42', language: 'javascript' }" />
  <JsonVirtualTable :options="{ columns: [], data: [] }" />
</template>
```

> ESM 与 CJS 产物会自动注入所需样式（SSR 环境下安全跳过）。若使用 UMD 产物或需要显式引入 CSS，请引入 `nova-plus-webpack/style.css`（对应 `dist/style/index.css`）。

## 组件与文档

| 组件 / 主题 | 说明 | 文档 |
| --- | --- | --- |
| `CodeXpert` | Monaco Editor 的 Vue 3 封装，支持补全、语法高亮、主题与悬浮提示。 | [CodeXpert 文档](./docs/README.CODEXPERT.md) |
| `JsonVirtualTable` | 支持列配置、事件转发和 SortableJS 拖拽排序的虚拟表格。 | [JsonVirtualTable 文档](./docs/README.TABLE.md) |
| `JsonForm` | JSON 表单组件预留实现，目前提供基础组件壳。 | — |
| 环境变量 | 开发服务器与构建输出目录的 `.env` / `.env.local` 配置说明。 | [环境变量指南](./docs/README.ENVIRONMENT.md) |
| 发布流程 | 2FA / `NPM_OTP`、版本递增与发布前检查清单。 | [npm 发布指南](./docs/README.PUBLISH.md) |

## 构建产物

执行 `npm run build` 后默认生成如下目录（可通过 `.env` 调整）：

```text
dist/
├── es/                   # 按模块输出的 ESM (*.mjs, *.mjs.map, *.mjs.br)
├── lib/                  # 按模块输出的 CommonJS (*.cjs, *.cjs.map, *.cjs.br)
├── umd/nova-plus.js      # 浏览器 UMD 单文件包 (+ .map, .br)
├── style/index.css       # 统一压缩样式表 (+ .map, .br)
├── assets/               # 字体等静态资源
├── components/           # 组件 TypeScript 声明文件 (*.d.ts, *.d.ts.map)
├── utils/                # 工具函数 TypeScript 声明文件
├── index.d.ts            # 根入口类型声明
├── package.json          # 剥离开发字段后的可发布 manifest
└── README.md             # 随包分发的说明文档
```

UMD 使用 `NovaPlus` 作为全局变量名，依赖全局的 `Vue`、`VXETable`、`monaco`、`Sortable` 和 `uuid`。

## 本地开发与常用脚本

```bash
# 安装依赖
npm install

# 启动交互式组件 Playground（默认 http://localhost:3000）
npm run dev

# 全量构建（清理 -> ESM -> CJS -> UMD -> .d.ts -> package.json/README -> 摘要横幅）
npm run build

# 分格式构建与分析
npm run build:es6
npm run build:cjs
npm run build:umd
npm run build:types
npm run build:analyze     # 生成 examples/assets/visualizer.html

# 质量校验
npm run lint
npm run format
npm run format:check
npm run type-check
npm test
npm run test:c
```

## 项目结构

```text
packages/                 # 组件库源码与静态资源
examples/                 # 本地开发交互式 Playground
tests/                    # Jest 单元测试与 Mocks
docs/                     # 组件、环境变量与发布指南
scripts/                  # Webpack 配置、环境变量、类型生成与发布脚本
```

## 发布指南

维护者发布流程、2FA 验证码与发布前验证详见 [npm 发布指南](./docs/README.PUBLISH.md)。

## License

MIT
