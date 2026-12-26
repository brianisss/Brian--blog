---
title: SCHALE Minecraft 伺服器
date: 2026-12-26 14:45:00
---

<div class="server-page">

<section class="sv-hero sv-reveal">
  <div class="sv-kicker">MINECRAFT JAVA — PAPER 1.21.11</div>
  <h2 class="sv-title">和朋友一起，<br>慢慢蓋一個世界。</h2>
  <p class="sv-sub">私人白名單伺服器，經 Tailscale 連入。原版客戶端就能進，不用裝模組。</p>
  <div class="sv-addr">
    <code id="sv-addr-text">100.101.123.102</code>
    <button type="button" id="sv-copy-btn">複製地址</button>
  </div>
  <div class="sv-stats">
    <div><strong>1.21.11</strong><span>Paper 核心</span></div>
    <div><strong>2,000 格</strong><span>出生點預生成半徑</span></div>
    <div><strong>每日備份</strong><span>保留最近 7 份</span></div>
    <div><strong>30 秒</strong><span>Discord 狀態更新間隔</span></div>
  </div>
</section>

<section class="sv-block sv-reveal">
  <div class="sv-kicker">01 — 這個世界</div>
  <div class="sv-rows">
    <div class="sv-row"><h3>原版就能進</h3><p>插件都在伺服器端。開 Java 版 1.21.11，填地址即可。</p></div>
    <div class="sv-row"><h3>地圖已預生成</h3><p>出生點周圍半徑 2,000 格已用 Chunky 生成完，跑圖不用等地形。</p></div>
    <div class="sv-row"><h3>每日自動備份</h3><p>每天凌晨備份主世界、地獄與終界，保留最近 7 份。</p></div>
  </div>
</section>

<section class="sv-block sv-reveal">
  <div class="sv-kicker">02 — Discord</div>
  <div class="sv-rows">
    <div class="sv-row"><h3>狀態面板</h3><p>在線人數、玩家名單與延遲，每 30 秒自動更新，不用一直點。</p></div>
    <div class="sv-row"><h3>申請白名單</h3><p>面板按鈕填遊戲 ID，管理員批准後即可加入。</p></div>
    <div class="sv-row"><h3>許願插件</h3><p>想要的插件從面板送出，看過再決定裝不裝。</p></div>
  </div>
</section>

<section class="sv-block sv-reveal">
  <div class="sv-kicker">03 — 加入</div>
  <ol class="sv-steps">
    <li><span>1</span><div><strong>安裝 Tailscale</strong><p>到 tailscale.com 下載，用自己的帳號登入。</p></div></li>
    <li><span>2</span><div><strong>接受邀請</strong><p>邀請連結在 Discord 公告裡。接受後，清單會出現 mc-relay。</p></div></li>
    <li><span>3</span><div><strong>申請白名單</strong><p>在 Discord 面板填遊戲 ID，等管理員批准。</p></div></li>
    <li><span>4</span><div><strong>連線</strong><p>多人遊戲新增伺服器，地址 <code>100.101.123.102</code>。</p></div></li>
  </ol>
</section>

<section class="sv-block sv-reveal">
  <div class="sv-kicker">插件</div>
  <div class="sv-rows">
    <div class="sv-row"><h3>Chunky</h3><p>地圖預生成。</p></div>
    <div class="sv-row"><h3>FastAsyncWorldEdit</h3><p>大型建築編輯。</p></div>
  </div>
</section>

<section class="sv-block sv-reveal">
  <div class="sv-kicker">04 — 架構</div>
  <div class="arch-wrap">
    <div class="arch-scene" id="arch-scene" title="拖曳旋轉">
      <div class="arch-world" id="arch-world">
        <div class="arch-layer" data-arch="player" style="--z:200px"><span>玩家</span><small>Java 1.21.11</small></div>
        <div class="arch-layer" data-arch="tailscale" style="--z:150px"><span>Tailscale</span><small>私人網路</small></div>
        <div class="arch-layer" data-arch="relay" style="--z:100px"><span>中繼 CT 103</span><small>Proxmox · 100.101.123.102</small></div>
        <div class="arch-layer" data-arch="paper" style="--z:50px"><span>Paper 伺服器</span><small>世界 · 插件 · 白名單</small></div>
        <div class="arch-layer" data-arch="backup" style="--z:0px"><span>每日備份</span><small>保留最近 7 份</small></div>
        <div class="arch-side" data-arch="bot"><span>Discord Bot</span><small>LXC 104 · 狀態面板</small></div>
      </div>
    </div>
    <div class="arch-list">
      <button type="button" data-arch="player"><strong>玩家</strong><span>原版 Java 客戶端，填地址就能連。</span></button>
      <button type="button" data-arch="tailscale"><strong>Tailscale</strong><span>邀請制私人網路，外面掃不到這個伺服器。</span></button>
      <button type="button" data-arch="relay"><strong>中繼 CT 103</strong><span>跑在家裡 Proxmox 的小容器，把連線轉進伺服器。</span></button>
      <button type="button" data-arch="paper"><strong>Paper 伺服器</strong><span>世界、Chunky 預生成地圖、FastAsyncWorldEdit 與白名單都在這層。</span></button>
      <button type="button" data-arch="bot"><strong>Discord Bot</strong><span>LXC 104 上的面板：狀態、白名單申請、許願插件，每 30 秒更新。</span></button>
      <button type="button" data-arch="backup"><strong>每日備份</strong><span>每天凌晨打包三個世界與設定，保留最近 7 份。</span></button>
    </div>
  </div>
</section>

</div>
