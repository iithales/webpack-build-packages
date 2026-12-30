# CodeXpert

`CodeXpert` 是基于 Monaco Editor 的 Vue 3 编辑器组件，支持 Monaco 原生配置、自定义补全、词法高亮、悬浮提示和主题。

## 使用前准备

Monaco 的 Worker 需要由宿主应用的构建工具加载。

### Webpack 5（推荐）

在宿主应用的 Webpack 配置中使用 `monaco-editor-webpack-plugin`：

```js
const MonacoWebpackPlugin = require('monaco-editor-webpack-plugin')

module.exports = {
  plugins: [
    new MonacoWebpackPlugin({
      languages: ['javascript', 'typescript', 'json', 'css', 'html', 'sql'],
    }),
  ],
}
```

### Vite 或自定义 Worker

```ts
import editorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker'

;(self as any).MonacoEnvironment = {
  getWorker() {
    return new editorWorker()
  },
}
```

## 基础示例

```vue
<template>
  <CodeXpert :options="options" :suggestions="suggestions" />
</template>

<script setup lang="ts">
import * as monaco from 'monaco-editor'
import { CodeXpert } from 'nova-plus-webpack'
import type { CompletionItem } from 'nova-plus-webpack'

const options = {
  value: 'const message = "Hello"',
  language: 'javascript',
  automaticLayout: true,
}

const suggestions: CompletionItem[] = [
  {
    label: 'console.log',
    kind: monaco.languages.CompletionItemKind.Function,
    insertText: 'console.log(${1:value})',
    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
    range: undefined,
  },
]
</script>
```

组件容器本身没有固定高度，请为组件或其父容器设置可用高度，例如：

```css
.editor {
  height: 400px;
}
```

## Props

| Prop | 类型 | 说明 |
| --- | --- | --- |
| `options` | `IStandaloneEditorConstructionOptions` | Monaco 编辑器配置，额外支持 `preventDefault`。默认 `language` 为 `cpp`、`automaticLayout` 为 `true`。 |
| `suggestions` | `CompletionItem[]` | 自定义补全项，类型扩展自 Monaco 的 `CompletionItem`。 |
| `triggerCharacters` | `string[]` | 触发补全的字符序列，会与默认值 `.`、`->`、`::` 合并。 |
| `highlightItem` | `HighlightItem[]` | 需要高亮的标签和颜色。 |
| `hoverProvider` | `HoverProvider[]` | 悬浮提示配置。 |
| `theme` | `Partial<monaco.editor.IStandaloneThemeData>` | 自定义 Monaco 主题数据。 |
| `keywords` | `string[]` | 覆盖组件内置的语法高亮关键字。 |

`options` 的其他字段遵循 [Monaco Editor API](https://microsoft.github.io/monaco-editor/docs.html)。

## 类型与实例

```ts
import type {
  CodeEditorXpert,
  CompletionItem,
  HighlightItem,
  HoverProvider,
  IStandaloneEditorConstructionOptions,
} from 'nova-plus-webpack'
```

使用模板 ref 可调用编辑器实例公开的 Monaco 方法：

```vue
<template>
  <CodeXpert ref="editorRef" :options="options" />
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import type { CodeEditorXpert } from 'nova-plus-webpack'

const editorRef = ref<CodeEditorXpert>()

onMounted(() => {
  editorRef.value?.setValue('updated')
  editorRef.value?.focus()
})
</script>
```

除 Monaco 常用实例方法外，组件还提供 `getCompletionContext()` 与 `getIconUrlMapByEditor()`。调用 ref 方法前请确保组件已挂载。

## 注意事项

- `options` 或相关 Props 更新时会重新计算主题、补全和高亮配置，不会重建编辑器实例。
- 当 `preventDefault` 为 `true`（默认值）时，组件会阻止编辑器区域的拖放默认行为。
- ESM / CJS 产物会自动注入组件样式；使用 UMD 产物时需手动引入 `nova-plus-webpack/style.css`。
