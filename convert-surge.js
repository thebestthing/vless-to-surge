/**
 * Surge 脚本：将机场通用 VLESS 订阅转换为本地可用节点列表
 * 运行后结果保存在 $persistentStore，并弹出通知
 * 可配合 Panel 或 Cron 使用
 */

const subUrl = $argument || "https://7777699.xyz/api/v1/owo?OwO=f75ca8bcaf55a3e605bd60d6ec27289b";

$httpClient.get(subUrl, (error, response, data) => {
  if (error || response.status !== 200) {
    $notification.post("VLESS 转换失败", "", error ? error.message : `HTTP ${response?.status}`);
    $done();
    return;
  }

  try {
    // 解码 base64
    const decoded = $base64.decode(data.replace(/\s/g, ""));
    const lines = decoded.split(/\r?\n/).filter(l => l.trim().startsWith("vless://"));

    const proxies = [];

    for (const line of lines) {
      try {
        const url = new URL(line);
        let name = decodeURIComponent(url.hash.slice(1) || "未命名节点");

        // 过滤提示节点
        if (/剩余流量|距离下次重置|套餐到期|流量|到期|重置/.test(name)) continue;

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
      } catch (e) {}
    }

    if (proxies.length === 0) {
      $notification.post("VLESS 转换", "", "未解析到有效节点");
      $done();
      return;
    }

    const output = proxies.join("\n");

    // 保存到 persistentStore，方便后续查看或复制
    $persistentStore.write(output, "vless-to-surge-proxies");

    $notification.post(
      "VLESS 转换成功",
      `共 ${proxies.length} 个节点`,
      "结果已保存，可在脚本记录中查看，或手动复制到 [Proxy]"
    );

    // 如果是 Panel 触发，可以返回内容
    $done({
      title: "VLESS 转换",
      content: `成功转换 ${proxies.length} 个节点\n\n${proxies.slice(0, 5).join("\n")}${proxies.length > 5 ? "\n..." : ""}`,
      style: "info"
    });
  } catch (e) {
    $notification.post("VLESS 转换失败", "", e.message || String(e));
    $done();
  }
});
