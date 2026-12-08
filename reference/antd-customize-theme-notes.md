# Ant Design 定制主题 · 对照笔记

> 来源：[定制主题](https://ant.design/docs/react/customize-theme-cn)  
> 用途：宿主引入 Scorpio 设计器时，按同类方式提供主题定制。完整 YAML 角色见 [antd-design.md](./antd-design.md)。

## Ant 核心能力

1. **`theme.token`**：改 Seed（如 `colorPrimary`），算法派生 Alias。  
2. **`theme.algorithm`**：`defaultAlgorithm` / `darkAlgorithm` / `compactAlgorithm`，可组合。  
3. **`theme.components`**：单组件 Token 覆盖，不影响其它组件。  
4. **`theme.cssVar`**：输出 CSS 变量；`zeroRuntime` 可静态提取。  
5. **嵌套 `ConfigProvider`**：局部主题，未改 token 继承父级。  
6. **消费**：`theme.useToken()` / `theme.getDesignToken()`。

## Scorpio 映射（已实现）

| 能力 | API |
|---|---|
| token | `createTheme({ token })` · `applyTheme(overrides, el)` |
| algorithm | `createTheme({ algorithm: 'dark' \| 'compact' })`；可组合；`applyColorMode('dark')` |
| components | `ThemeConfig.components` 字段预留 |
| cssVar | 默认 `--sd-*`；`themeToCss()` 静态导出 |
| ConfigProvider | `<SdConfigProvider :theme="…" />` |
| Theme Editor | `<ThemeEditor v-model:open />`（playground 顶栏） |
| 消费 | `theme.token` / `getThemeToken(theme, key)` |

## 宿主推荐用法

```ts
import { createTheme, SdConfigProvider } from '@scorpio/designer-ui'
import '@scorpio/designer-ui/style.css'

// 生产：最小 Seed 集
const theme = createTheme({
  token: {
    'color-primary': '#1677ff',
    radius: '6px',
    'font-size': '14px',
  },
})
```

```vue
<SdConfigProvider :theme="{ token: { 'color-primary': '#1677ff' } }">
  <FormDesigner />
</SdConfigProvider>
```

保持交互结构、密度、状态反馈；只改必要 Seed，避免绕过 `--sd-*` 写死样式。
