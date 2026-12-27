# VLESS → Surge 转换脚本

把机场通用订阅（base64 的 `vless://` 列表）直接转换成 Surge 可用的 `[Proxy]` 格式。

**不需要 MitM，不需要 Sub-Store 模块。**

## 使用方法

### 方法 1：浏览器（最简单）

1. 打开任意网页，按 `F12` 打开开发者工具
2. 切到 **Console（控制台）**
3. 打开下面链接，复制全部代码：
   https://raw.githubusercontent.com/thebestthing/vless-to-surge/main/convert.js
4. 粘贴到控制台回车运行
5. 把输出的节点配置复制到你的 Surge 配置文件 `[Proxy]` 段即可

### 方法 2：Node.js

```bash
node convert.js
```

### 修改订阅地址

打开 `convert.js`，修改第一行的 `subUrl` 为你自己的机场订阅链接。

## 说明

- 自动过滤「剩余流量」「套餐到期」等提示节点
- 支持 **REALITY + Vision** 和 **WS + TLS** 两种常见格式
- 输出可直接用于 Surge iOS / Mac

仓库地址：https://github.com/thebestthing/vless-to-surge
