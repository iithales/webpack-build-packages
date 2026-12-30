# JsonVirtualTable

`JsonVirtualTable` 是对 `vxe-table` 中 `VxeGrid` 的轻量封装。除 `VxeGridProps` 外，它增加了包装容器样式、当前行定位与 SortableJS 拖拽配置。

## 前置条件

全局安装 `nova-plus-webpack` 会自动安装 `vxe-table` 并加载其基础样式。按需引入时，请先在应用入口安装 `vxe-table`：

```ts
import { createApp } from 'vue'
import VXETable from 'vxe-table'

createApp(App).use(VXETable)
```

ESM 与 CJS 构建产物默认支持零配置样式自动注入；如使用 UMD 产物或希望显式管理样式，可引入 `nova-plus-webpack/style.css`。

完整的 Grid 配置与事件请参阅 [vxe-table 文档](https://vxetable.cn/#/table/start/install)。本组件使用项目锁定的 `vxe-table` 4.3.9。

## 基础示例

```vue
<template>
  <JsonVirtualTable :options="options" :events="events" />
</template>

<script setup lang="ts">
import { JsonVirtualTable } from 'nova-plus-webpack'
import type { JsonVirtualProps, VxeGridListeners } from 'nova-plus-webpack'

const options: JsonVirtualProps = {
  height: 400,
  columns: [
    { field: 'name', title: '名称' },
    { field: 'age', title: '年龄' },
  ],
  data: [{ id: 1, name: 'Ada', age: 28 }],
}

const events: Partial<VxeGridListeners> = {
  cellClick({ row }) {
    console.log('选中行：', row)
  },
}
</script>
```

事件名可以使用 `vxe-table` 的 `onXxx` 格式，也可以省略前缀（例如 `cellClick` 会自动转换为 `onCellClick`）。

## 扩展选项

`options` 的类型为 `JsonVirtualProps`，继承自 `VxeGridProps`。以下为扩展选项：

| 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `className` | `string` | `json-virtual-box` | 添加到最外层容器的 class。 |
| `ref` | `string` | `tableRef` | 内部 `VxeGrid` 的 ref 名称。 |
| `backgroundConfig` | `{ transparent: boolean } \| { backgroundColor: string }` | `{ transparent: true }` | 包装容器背景。 |
| `hideWrapBorder` | `{ top?, right?, bottom?, left? }` | 四边均为 `false` | 隐藏包装容器指定方向的边框。 |
| `headerHeight` | `number` | `48` | 表头高度，单位为像素。 |
| `currentRow` | `{ key: string; isCurrent: boolean }` | — | 初始化后滚动并选中指定 key 的行。行 key 由 `rowConfig.keyField` 决定，默认是 `id`。 |
| `sortable` | 见下文 | `enabled: false` | 启用行或列拖拽。 |

默认 Grid 配置包括 `border: true`、`showOverflow: true`、`keepSource: true`、`columnConfig.resizable: true` 与空的 `columns`、`data`。传入的配置会覆盖同名默认项。

## 拖拽排序

```ts
const options: JsonVirtualProps = {
  columns: [{ field: 'name', title: '名称' }],
  data: [{ id: 1, name: 'Ada' }],
  sortable: {
    enabled: true,
    disabledRow: false,
    disabledCol: true,
    rowOption: {
      onEnd(event) {
        console.log(event.oldIndex, event.newIndex)
      },
    },
    colOption: null,
  },
}
```

`rowOption` 与 `colOption` 使用 `Sortable.SortableOptions`。组件只创建拖拽行为，不会自动重排 `data` 或 `columns`；请在 `onEnd` 中更新响应式数据。

## 实例方法

通过模板 ref 可获得组件实例：

```vue
<template>
  <JsonVirtualTable ref="tableRef" :options="options" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { JsonTableInstance } from 'nova-plus-webpack'

const tableRef = ref<JsonTableInstance>()

function clearSelection() {
  tableRef.value?.clearSelected()
}
</script>
```

实例提供：

- `table`：底层 `VxeGridInstance`。
- `updateSelect(row, fieldOrColumn)`：选中指定单元格。
- `clearSelected()`：清除当前单元格选中状态。
