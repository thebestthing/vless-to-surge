# VLESS → Surge 转换模块

把机场通用 VLESS 订阅（base64 `vless://`）转换成 Surge 可用节点。

**不需要一直开着 MitM / Sub-Store。**

## 安装模块（推荐）

在 Surge 中安装模块：

```
https://raw.githubusercontent.com/thebestthing/vless-to-surge/main/vless-to-surge.sgmodule
```

安装后可在模块参数里修改你的订阅链接。

## 使用方法

1. 安装并启用模块
2. 在首页 **面板（Panel）** 找到「VLESS 转换」
3. 点击运行
4. 转换成功后会弹出通知，节点列表会保存到本地
5. 打开 **脚本 → 脚本记录** 或使用 `$persistentStore` 查看完整结果，复制到你的配置 `[Proxy]` 段

也可以手动在脚本里运行 `VLESS Convert`。

## 手动浏览器方式（备用）

如果不想用模块，也可以直接在浏览器控制台运行：

https://raw.githubusercontent.com/thebestthing/vless-to-surge/main/convert.js

## 说明

- 自动过滤流量 / 到期提示节点
- 支持 REALITY + Vision 和 WS + TLS
- 纯本地转换，不依赖常开 MitM

仓库：https://github.com/thebestthing/vless-to-surge
