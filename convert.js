// VLESS 机场通用订阅 → Surge [Proxy] 格式转换脚本
// 无需 MitM / Sub-Store 模块
// 
// 使用方法：
// 1. 浏览器打开任意网页 → F12 → Console，粘贴全部代码运行
// 2. 或用 Node.js: node convert.js
// 3. 修改下方 subUrl 为你自己的订阅链接

const subUrl = "https://7777699.xyz/api/v1/owo?OwO=f75ca8bcaf55a3e605bd60d6ec27289b";

async function convert() {
  try {
    const res = await fetch(subUrl);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    
    const base64 = await res.text();
    const decoded = atob(base64.replace(/\s/g, ""));
    const lines = decoded.split(/\r?\n/).filter(l => l.trim().startsWith("vless://"));

    const proxies = [];

    for (const line of lines) {
      try {
        const url = new URL(line);
        let name = decodeURIComponent(url.hash.slice(1) || "未命名节点");

        // 过滤流量、到期等提示节点
        if (/剩余流量|距离下次重置|套餐到期|流量|到期|重置/.test(name)) continue;

        // 清理可能导致配置解析错误的字符
        name = name.replace(/[,=\n\r]/g, " ").trim();

        const uuid = url.username;
        const host = url.hostname;
        const port = url.port || "443";
        const p = Object.fromEntries(url.searchParams);

        let conf = `${name} = vless, ${host}, ${port}, username=${uuid}`;

        if (p.security === "reality") {
          conf += `, flow=${p.flow || "xtls-rprx-vision"}`;
          if (p.sni) conf += `, sni=${p.sni}`;
          if (p.pbk) conf += `, reality-public-key=${p.pbk}`;
          if (p.sid) conf += `, reality-short-id=${p.sid}`;
          if (p.fp) conf += `, client-fingerprint=${p.fp}`;
        } else {
          // WS + TLS 或普通 TLS
          if (p.type === "ws") {
            conf += `, ws=true`;
            if (p.path) conf += `, ws-path=${decodeURIComponent(p.path)}`;
            if (p.host) conf += `, ws-headers=Host:${p.host}`;
          }
          conf += `, tls=true`;
          if (p.sni) conf += `, sni=${p.sni}`;
          if (p.fp) conf += `, client-fingerprint=${p.fp}`;
          if (p.insecure === "1") conf += `, skip-cert-verify=true`;
        }

        proxies.push(conf);
      } catch (e) {
        // 跳过无法解析的行
      }
    }

    const output = proxies.join("\n");
    console.log("===== 复制下面全部内容到 Surge 配置的 [Proxy] 段 =====\n");
    console.log(output);
    console.log(`\n✅ 共转换 ${proxies.length} 个有效节点`);

    if (typeof navigator !== "undefined" && navigator.clipboard) {
      await navigator.clipboard.writeText(output);
      console.log("✅ 已尝试复制到剪贴板");
    }

    return output;
  } catch (err) {
    console.error("转换失败:", err.message || err);
  }
}

convert();
