# Trail Meal PWA

一个零构建、离线优先的徒步/露营餐食计划 PWA。打开首页就是工具：输入天数、人数、餐次、热量目标、重量上限、预算和饮食限制，即可生成每日菜单、购物清单、背包食物重量、每日热量表和打印版计划。

## 功能

- 纯 HTML/CSS/JS，无打包、无框架、无后端。
- 按天数、人数、餐次和每人每日热量目标生成餐食计划。
- 同时估算总热量、总重量、总预算、人均每日重量和成本。
- 支持 vegan、vegetarian、gluten-free、nut-free 等饮食标签筛选。
- 内置可编辑食材库，可新增、删除、修改餐次、热量、重量、价格、蛋白质和标签。
- 自动生成按打包组汇总的购物清单。
- 支持本地保存、JSON 导入/导出、CSV 导出和浏览器打印。
- Service Worker 缓存应用外壳，安装后可离线使用。

## 使用工作流

1. 设置 trip 参数：天数、人数、每人每日目标热量、每人每日最大食物重量和预算。
2. 勾选需要规划的餐次，例如早餐、午餐、晚餐和路餐。
3. 勾选饮食限制；所有选中的限制都会同时生效。
4. 查看 Plan 视图，确认每天每餐的食材、热量、重量和成本。
5. 打开 Shopping 视图，按食材组打包采购。
6. 在 Ingredients 视图编辑食材库，让它匹配你自己的补给方式。
7. 使用 Export JSON 备份计划，或用 Import JSON 恢复；出发前可用 Print 打印纸质版。

## 快速开始

```bash
git clone <your-fork-or-local-copy>
cd trail-meal-pwa
npm test
```

本项目不需要构建。开发时可以直接打开 `index.html`，或启动任意静态服务器：

```bash
python -m http.server 8080
```

然后访问 `http://localhost:8080`。Service Worker 需要通过 `http://localhost` 或 HTTPS 运行才会完整启用。

## 测试

测试使用 Node 内置测试运行器，不依赖第三方包：

```bash
npm test
node --check app.js planner.js sw.js tests/smoke.test.js
```

CI 会执行同样的测试和语法检查。

## 部署

把仓库内容部署到任意静态托管即可，例如 GitHub Pages、Netlify、Cloudflare Pages、Vercel 静态站点或普通 Nginx/Apache 目录。需要保证以下文件在同一公开路径下：

- `index.html`
- `styles.css`
- `planner.js`
- `app.js`
- `sw.js`
- `manifest.webmanifest`
- `icon.svg`

HTTPS 部署后，浏览器会允许安装 PWA，并缓存应用外壳供离线使用。

## 数据与隐私

所有计划数据默认保存在浏览器 `localStorage` 中。JSON 导入/导出完全在本地完成，项目没有服务器，也不会上传食材库或计划。

## 限制

- 菜单生成器是轻量启发式算法，不是营养师或医疗建议。
- 目前价格单位默认为应用内的通用货币符号，未做汇率或地区采购价格同步。
- 食材热量、重量和成本依赖内置库或用户录入，出发前应按实际包装校对。
- 离线缓存只覆盖应用文件；浏览器清站点数据会删除本地保存的计划。

## English

Trail Meal PWA is a zero-build, offline-first meal planner for hiking and camping trips. The first screen is the working tool, not a landing page. Enter trip length, people, meals, calorie targets, pack-weight limits, budget, and dietary restrictions to generate a menu, shopping list, pack-food weight estimate, calorie summary, and print-friendly plan.

### Features

- Plain HTML, CSS, and JavaScript. No build step, framework, or backend.
- Plans by days, people, enabled meal slots, and calories per person per day.
- Estimates calories, grams, cost, protein, and per-person-per-day totals.
- Filters ingredients by dietary tags such as vegan, vegetarian, gluten-free, and nut-free.
- Includes an editable ingredient library.
- Creates a grouped shopping list and print view.
- Supports local save, JSON import/export, CSV export, and offline app-shell caching.

### Quick Start

```bash
npm test
python -m http.server 8080
```

Open `http://localhost:8080`. The app can also be opened directly as `index.html`, but Service Worker behavior requires localhost or HTTPS.

### Testing

```bash
npm test
node --check app.js planner.js sw.js tests/smoke.test.js
```

### Deployment

Deploy the repository as a static site. HTTPS is recommended so browsers can install it as a PWA and keep the app shell available offline.

### Limitations

The planner uses a practical heuristic and should not be treated as medical or nutrition advice. Verify food labels, packaging weights, allergies, fuel needs, and route-specific constraints before a trip.

## License

MIT
