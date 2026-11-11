# Nova Plus Webpack

一个基于 Vue 3 和 TypeScript 的组件库构建示例。项目以 Webpack 5 打包，并提供与 `vite-build-packages` 对应的组件源码：代码编辑器、JSON 虚拟表格和表单占位组件。

> 本仓库的重点是“如何用 Webpack 构建并发布 Vue 组件库”。它不是一个开箱即用的完整业务后台模板。

## 特性

- Vue 3 组件库，源码使用 TypeScript 编写。
- 支持全量注册及具名导入。
- 提供 `CodeXpert`（Monaco 编辑器封装）、`JsonVirtualTable`（基于 VXE Table）和 `JsonForm`。
- 一次构建输出 ESM、CommonJS 与 UMD 三种格式，以及独立 CSS 和字体资源。
- 将 Vue、VXE Table、Monaco、SortableJS 与 UUID 作为外部依赖，避免在宿主应用中重复打包。

## 要求

- Node.js 18 或更高版本
- Vue `^3.3.4`
- 使用 `JsonVirtualTable` 时需要 `vxe-table@4.3.9`

## 安装

发布到 npm 后，使用包名安装：

```bash
npm install nova-plus-webpack
```

如果项目尚未发布，可在本仓库执行 `npm install`，再使用工作区链接或本地包路径进行验证。

## 使用方式

### 全量注册

全量注册会同时安装 VXE Table，并注册所有组件。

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
</script>

<template>
  <CodeXpert :options="{ value: 'const answer = 42', language: 'javascript' }" />
  <JsonVirtualTable :options="{ columns: [], data: [] }" />
</template>
```

样式会在构建时输出至 `style/` 目录。使用发行包时，请按所选模块格式引入相应的 CSS，例如 `style/es.css`、`style/cjs.css` 或 `style/umd.css`。

## 组件

| 组件 | 用途 | 主要依赖 |
| --- | --- | --- |
| `CodeXpert` | Monaco Editor 的 Vue 封装，支持补全、语法高亮、主题与悬浮信息。 | `monaco-editor` |
| `JsonVirtualTable` | 支持列配置、事件转发和排序能力的虚拟表格。 | `vxe-table`、`sortablejs` |
| `JsonForm` | JSON 表单组件预留实现，目前仅提供基础组件壳。 | Vue |

所有组件及其公开类型均从包根路径导出：

```ts
import type { JsonVirtualProps, CompletionItem } from 'nova-plus-webpack'
```

## 构建产物

执行 `npm run build` 后会生成如下目录：

```text
dist/
├── es/index.mjs          # ESM
├── lib/index.cjs         # CommonJS
├── umd/nova-plus.js      # 浏览器 UMD
├── style/                # 各格式对应的 CSS
└── assets/               # 字体等静态资源
```

UMD 使用 `NovaPlus` 作为全局变量名。它依赖全局的 `Vue`、`VXETable`、`monaco`、`Sortable` 和 `uuid`，因此在浏览器直接使用 UMD 文件时需要先加载这些依赖。

## 本地开发

```bash
# 安装依赖
npm install

# 启动示例应用（http://localhost:3000）
npm run dev

# 生成 ESM、CommonJS、UMD 产物
npm run build

# 分格式构建
npm run build:es6
npm run build:cjs
npm run build:umd

# 代码检查与测试
npm run lint
npm test
```

## 项目结构

```text
packages/
├── components/           # 可发布组件
├── utils/                # 组件共享工具函数
└── index.ts              # 插件入口与具名导出
scripts/
├── webpack.config.*.js   # 开发与三种发布格式的 Webpack 配置
└── defaultConfig/        # 发布包元数据
examples/                 # 本地开发示例
```

## 发布前检查

发布前建议至少完成以下检查：

```bash
npm run build
npx tsc --noEmit
```

确认 `dist/` 中的入口、CSS 和静态资源完整后，再执行 `npm run pub`。

## License

MIT
