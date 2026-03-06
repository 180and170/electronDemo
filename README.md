# Electron + Vite + React + Tailwind Demo

一个基于 `vite + react + electron + tailwindcss` 的桌面应用示例，包含：

- 主 `BrowserWindow` 中挂载多个 `WebContentsView`（3 个面板）
- 面板布局根据主窗口尺寸自动响应（大屏 3 列 / 中屏 2+1 / 小屏 1 列）
- 每个面板内演示 `tooltip`、`modal`、`popover`
- 主窗口尺寸变化时，弹层位置和尺寸会同步更新

## 开发运行

```bash
npm install
npm run dev
```

## 构建前端资源

```bash
npm run build
```