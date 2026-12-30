# npm 发布指南

本仓库根目录 `package.json` 标记为 `"private": true`，不可直接在根目录执行 `npm publish`。发布脚本会先将完整产物构建到输出目录（默认 `dist/`），再从该目录执行发布。

## 首次准备

1. 注册并验证 npm 账号。
2. 在 npm 账号设置中启用双因素认证（2FA）。
3. 登录并确认当前 CLI 身份：

```bash
npm login --auth-type=web
npm whoami
```

请勿将 npm token 提交到 `.npmrc`、`.env` 或仓库历史中。

## 发布前检查

在仓库根目录执行完整验证：

```bash
npm ci
npm run lint
npm run format:check
npm run type-check
npm test
npm run build
```

构建完成后，预览实际会上传的文件清单（或运行发布 dry-run）：

```bash
cd dist
npm pack --dry-run
cd ..

# 或通过发布脚本执行 dry-run
NPM_DRY_RUN=true npm run pub:node
```

产物包应只包含 `es/`、`lib/`、`umd/`、`style/`、`assets/`、`.d.ts` / `.d.ts.map`、`package.json` 与 `README.md`，不应包含源码、`examples/`、`.env` 或 `scripts/`。

## 版本与发布

选择一条命令递增版本、构建并发布：

```bash
npm run pub:patch  # 1.0.0 -> 1.0.1
npm run pub:minor  # 1.0.0 -> 1.1.0
npm run pub:major  # 1.0.0 -> 2.0.0
```

上述命令会在仓库根目录递增版本并创建 Git commit 与 tag，随后自动执行 `npm run build` 并通过 `scripts/publish.js` 从 `dist/` 发布。发布前请确认工作区干净，发布后推送 commit 与 tag：

```bash
git push --follow-tags
```

若版本号已手动更新，仅需构建并发布当前版本：

```bash
npm run pub
```

## 2FA / OTP 支持

`scripts/publish.js` 支持通过环境变量 `NPM_OTP` 传入 6 位动态验证码：

```bash
NPM_OTP=123456 npm run pub:patch
```

如果版本号已经递增且构建完成，请勿重复运行 `pub:patch`，直接从现有构建产物发布即可：

```bash
NPM_OTP=123456 npm run pub:node
```

## 发布后验证

```bash
npm view nova-plus-webpack version
npm view nova-plus-webpack dist-tags
```

也可在临时项目中安装指定版本验证 ESM、CJS、TypeScript 类型与样式表现：

```bash
npm install nova-plus-webpack@<version>
```

## 常见问题

### 包名或版本已存在

npm 不允许覆盖已发布的“包名 + 版本”，请递增版本号后重新发布；不要依赖 `npm unpublish` 复用版本号。

### 取消发布

如需撤销误发布的包（受 npm 政策限制），可执行：

```bash
npm run unpub
```

`scripts/unpublish.js` 会动态读取 `package.json` 中的 `name` 字段。
