# portfolio-site

> JAKE1266 项目集的 GitHub Pages 落地页 —— 一个可被搜索引擎收录、可分享的入口。

过去 80+ 个仓库分散在 GitHub 上，没有统一入口，外部访问量为 0。这个站点把项目集
变成一个可检索、可按主题筛选的单页，解决「没人看」的结构性问题。

## 特性

- **数据驱动**：`data.js` 由 `_portfolio/audit.json`（GitHub 实测快照）生成，数字不靠手写
- **旗舰优先**：首屏展示 4 个推荐项目，其次是 2 个套件入口，最后是全部工具
- **搜索 + 主题筛选**：纯前端，零依赖
- **可分享链接**：`?topic=数据与配置`、`?q=json` 直接带筛选状态；筛选变化时地址栏实时同步，复制地址即可分享当前视图
- **SEO 友好**：中文 `lang`、`description`、Open Graph、canonical、社交分享卡片 `og:image`（`assets/og-card.png`，1200×630；SVG 源文件为 `og-card.svg`，平台不认 SVG 故页面指向 PNG）
- **无 JS 降级**：`<noscript>` 提示
- **零第三方依赖**：无 CDN、无框架、无构建步骤

## 本地预览

```bash
cd portfolio-site
python -m http.server 8000
# 浏览器打开 http://localhost:8000
```

## 重新生成数据

```bash
node _portfolio/audit.mjs          # 先拉取 GitHub 最新状态
node portfolio-site/tools/build-data.mjs
node portfolio-site/tools/build-og.mjs      # 重新生成 assets/og-card.svg
node portfolio-site/tools/build-og-png.mjs  # 光栅化为 assets/og-card.png(需本机 Edge/Chrome)
node portfolio-site/tools/build-seo.mjs     # 生成 robots.txt / sitemap.xml
node portfolio-site/tools/build-llms-txt.mjs # 生成 llms.txt(给 AI 搜索/助手的机器可读索引)
```

## 部署到 GitHub Pages

仓库设置 → Pages → Source 选 `main` 分支根目录即可。或者把本目录的内容复制到
`JAKE1266.github.io` 仓库。

## 测试

```bash
node --test portfolio-site/test/site.test.mjs
node portfolio-site/test/render-check.mjs
```

## License

[MIT](LICENSE)

全部项目索引：<https://jake1266.github.io/>
