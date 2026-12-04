# 数独挑战

基于 Vue 3、TypeScript、Vite 和 Sass 的移动端优先数独应用。视觉主题使用 `#47A069`、`#A6E488` 和 `#FEE33C`，所有颜色均通过 CSS 原生变量管理。

## 启动

```bash
npm install
npm run dev
```

开发服务默认运行在 `http://localhost:3000`。

```bash
npm run build
npm run preview
```

## 功能

- 四宫格、六宫格、九宫格，以及简单、中等、困难、专家四档难度
- 随机出题并校验唯一解
- 填数、候选数笔记、清除、撤销、提示、暂停和重置
- 同行、同列、同宫及相同数字高亮，错误即时反馈
- 计时、完成进度、错误与提示次数统计
- 自动保存本局进度，支持移动端安全区域和桌面键盘操作
- 完成结算弹窗与响应式桌面布局

## 目录

```text
src/
├── components/       # 页面组件
├── composables/      # 游戏状态与响应式媒体查询
├── game/             # 数独生成、求解与冲突检测
├── styles/           # 全局样式和 CSS 颜色变量
├── App.vue
└── main.ts
```
