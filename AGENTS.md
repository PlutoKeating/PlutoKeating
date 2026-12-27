# AGENTS.md — profile-readme

> 全局规范见 `.agents/AGENTS.md`。开工前先读它，再读本文件。

## 这个仓库是什么

PlutoKeating 的 GitHub 主页仓库：根目录 `README.md` 是主页正文，`scripts/` 生成贡献图与星数，`site/` 与 `dist/` 是主页配套的静态站点，发布后由 GitHub Profile 直接渲染。

## 命令

- 安装：`npm ci`
- 构建：`npm run build`（`scripts/build-site.mjs` 生成页面，Tailwind 产出 `dist/style.css`）
- 本地预览：`npm run dev`（构建后在 4173 端口起静态服务）
- 更新星数：`GITHUB_TOKEN=... node scripts/update-stars.mjs`（按 README 里的星数标记回填）

## 目录

| 目录 | 装什么 | 生命周期 |
|---|---|---|
| `.github/` | CI，贡献图定时更新 | 长期 |
| `scripts/` | 站点构建与星数更新脚本 | 长期 |
| `site/` | 站点源文件（模板、JS、CSS 输入、`i18n/` 译文、`art/` 画与截图） | 长期 |
| `dist/` | 构建产物，由 `npm run build` 重建 | gitignore，随构建清空 |
| `node_modules/` | 依赖安装产物 | gitignore，可重建 |
| `design-system/` | 官网的设计系统：颜色、材质、控件、字体、纹理 | 长期 |
| `Quetzalcoatl design system/` | 企业品牌设计系统参考副本（含自己的 AGENTS.md），官网不再引用 | 长期 |
| `video-1024/` | 主页视频素材 | 长期 |

## 文档地图

- 部署：`DEPLOY.md`
- 设计：`DESIGN.md`
- 产品：`PRODUCT.md`

## 本地硬约束

- README 里的星数由 `scripts/update-stars.mjs` 回填，改 README 时保留 `<!-- stars:owner/repo -->` 与 `<!-- /stars -->` 成对标记。
- 增删 README 项目时，同步 `site/i18n/` 下 `ar`、`fr`、`ru`、`es` 四个文件的 `projects`，缺译会让构建失败。README 里的 `### 中文 · English` 是栏目内的分组，译文在同一批文件的 `groups`。
- 增加「即刻体验」项目时，在 `site/art/` 放中英文界面截图，并在 `scripts/build-site.mjs` 的 `frames` 登记画框颜色。
- 改标题或房间短句后，重跑 `scripts/art/subset-font.py`，标题字体只含用到的字。

## 谁能授权

- 发布：push `main` 即更新 GitHub 主页，需本人授权。
- 改仓库可见性：本人。
