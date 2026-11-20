# app

表单设计器与流程设计器的独立前端。验收标准在 `../docs` 与 `../contract`。

```bash
cd forge-designer/app
pnpm install
pnpm dev
```

开发地址：`http://127.0.0.1:5175`。

顶部可在表单设计器和流程设计器之间切换。表单字段来自 `../contract/form-field-props.json`。流程节点和流程设置对齐 `../contract/flow-node-props.json`、`../contract/flow-settings.json`。字典、人员、组织、区划、角色、表单资产走 `@/data`，当前实现是 `src/data/mock.js`。换成真实后端时，只改 `src/data/index.js`。
