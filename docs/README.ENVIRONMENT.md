# 环境变量

项目通过 `scripts/env.js`（基于 `dotenv`）加载环境变量。可参考根目录的 `.env.example` 创建本地 `.env` 或 `.env.local` 文件（二者均已被 `.gitignore` 忽略）。

加载优先级（从低到高）：

1. 内置默认值（`scripts/env.js`）
2. `.env`
3. `.env.<NODE_ENV>`
4. `.env.local`
5. `.env.<NODE_ENV>.local`
6. 终端传入的 Shell 环境变量

## 支持的变量

| 变量 | 默认值 | 用途 |
| --- | --- | --- |
| `WEBPACK_APP_TITLE` | `Nova Plus` | 开发示例页面的 HTML `<title>`，通过 `HtmlWebpackPlugin` 与 `DefinePlugin` 注入。 |
| `WEBPACK_APP_SERVER_PORT` | `3000` | Webpack Dev Server 监听端口。 |
| `WEBPACK_APP_SERVER_HOST` | `0.0.0.0` | Webpack Dev Server 监听地址。 |
| `WEBPACK_APP_SERVER_OPEN` | `false` | 启动开发服务器时是否自动打开浏览器（`true` 或 `false`）。 |
| `WEBPACK_APP_BUILD_IDENTIFY` | `""`（空） | 构建输出目录前缀，例如设为 `__` 时输出到 `__dist`。 |
| `WEBPACK_APP_BUILD_OUTPUTDIR` | `dist` | 构建输出目录名称。 |
| `WEBPACK_APP_BUILD_DECLARATIONDIR` | `""`（空） | 类型声明输出子目录；留空时直接输出到构建产物根目录（如 `dist/index.d.ts`）。 |

## 输出目录拼接示例

默认输出目录由 `${WEBPACK_APP_BUILD_IDENTIFY}${WEBPACK_APP_BUILD_OUTPUTDIR}` 拼接得到，默认为 `dist`：

```dotenv
WEBPACK_APP_BUILD_IDENTIFY=__
WEBPACK_APP_BUILD_OUTPUTDIR=dist
# 实际输出目录：__dist
```

构建、清理（`npm run clean`）、类型生成（`npm run build:types`）、产物元数据生成（`npm run build:meta`）与发布脚本（`npm run pub:node`）均统一从 `scripts/env.js` 读取输出目录。

## 注意事项

- 只有以 `WEBPACK_APP_` 开头的变量会通过 `webpack.DefinePlugin` 注入客户端代码，请勿在其中存放密钥或 npm token。
- 如果修改了输出目录前缀或名称，请同步检查 `.gitignore`，避免误提交构建产物。
- 如需生成 Bundle 可视化分析报告，可设置 `ANALYZE=true` 或直接运行 `npm run build:analyze`。
