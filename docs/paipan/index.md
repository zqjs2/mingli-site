---
title: 排盘
hide:
  - navigation
  - toc
---

<div class="pp" id="pp">
<link rel="stylesheet" href="app.css?v=20261204c">
<h1 class="pp-h1">排盘</h1>
<p class="pp-sub">四柱八字 · 六十四卦 · 时家奇门 · 学习卡</p>
<div class="pp-tabs" id="pp-tabs">
<button type="button" class="pp-tab is-on" data-tab="bazi">八字</button>
<button type="button" class="pp-tab" data-tab="gua">六十四卦</button>
<button type="button" class="pp-tab" data-tab="qimen">时家奇门</button>
<button type="button" class="pp-tab" data-tab="cards">学习卡</button>
</div>
<section class="pp-panel is-on" id="pp-p-bazi">
<div class="pp-card">
<div class="pp-field"><span class="pp-label">历法</span><div class="pp-seg" id="pp-caltype"><button type="button" class="is-on" data-cal="lunar">农历</button><button type="button" data-cal="solar">公历</button></div></div>
<div class="pp-field pp-field-block" id="pp-lunar-row"><span class="pp-label">农历生日</span><div class="pp-sel3"><select id="pp-ly" aria-label="农历年"></select><select id="pp-lm" aria-label="农历月"></select><select id="pp-ld" aria-label="农历日"></select></div></div>
<div class="pp-field is-hide" id="pp-solar-row"><span class="pp-label">公历生日</span><input type="date" id="pp-sdate"></div>
<div class="pp-field"><span class="pp-label">时辰</span><select id="pp-shichen" aria-label="时辰"></select></div>
<div class="pp-field"><span class="pp-label">精确时间</span><input type="time" id="pp-time" step="60"></div>
<div class="pp-field"><span class="pp-label">性别</span><div class="pp-seg" id="pp-gender"><button type="button" class="is-on" data-g="1">男</button><button type="button" data-g="0">女</button></div></div>
<button type="button" class="pp-btn" id="pp-bazi-go">开始排盘</button>
<div class="pp-err" id="pp-bazi-err"></div>
</div>
<div id="pp-bazi-out"></div>
</section>
<section class="pp-panel" id="pp-p-gua">
<div class="pp-card">
<input class="pp-search" id="pp-gua-q" type="search" placeholder="搜卦名或卦序，如「乾」「12」" autocomplete="off">
<div class="pp-hint" id="pp-gua-n">按通行本卦序排列，点开看卦象</div>
</div>
<div class="pp-guagrid" id="pp-gua-grid"></div>
</section>
<section class="pp-panel" id="pp-p-qimen">
<div class="pp-card">
<div class="pp-field"><span class="pp-label">历法</span><div class="pp-seg" id="pp-qcaltype"><button type="button" class="is-on" data-cal="lunar">农历</button><button type="button" data-cal="solar">公历</button></div></div>
<div class="pp-field pp-field-block" id="pp-qlunar-row"><span class="pp-label">农历日期</span><div class="pp-sel3"><select id="pp-qly" aria-label="农历年"></select><select id="pp-qlm" aria-label="农历月"></select><select id="pp-qld" aria-label="农历日"></select></div></div>
<div class="pp-field is-hide" id="pp-qsolar-row"><span class="pp-label">公历日期</span><input type="date" id="pp-qsdate"></div>
<div class="pp-field"><span class="pp-label">时辰</span><select id="pp-qshichen" aria-label="时辰"></select></div>
<div class="pp-field"><span class="pp-label">精确时间</span><input type="time" id="pp-qtime" step="60"></div>
<button type="button" class="pp-btn" id="pp-qimen-go">起局</button>
<div class="pp-err" id="pp-qimen-err"></div>
</div>
<div id="pp-qimen-out"></div>
</section>
<section class="pp-panel" id="pp-p-cards">
<div class="pp-chips" id="pp-cards-chips"></div>
<div id="pp-cards-list"></div>
</section>
<div class="pp-foot">
<p>本页是传统术数的学习工具：只按传统历法规则排出盘面、列出卦象与书目，不作任何吉凶、宜忌、预测、化解，也不收集个人身份信息。</p>
<p>排盘引擎沿用小程序版同一套历法库，结果已逐条核对一致。八字以节气定月、晚子时归次日（同小程序口径）。</p>
</div>
</div>
<div class="pp-sheet" id="pp-sheet" aria-hidden="true">
<div class="pp-sheet-mask" data-close="1"></div>
<div class="pp-sheet-body" id="pp-sheet-body"></div>
</div>
<script defer src="lib/lunar.js?v=20261204c"></script>
<script defer src="lib/cal.js?v=20261204c"></script>
<script defer src="lib/bazi.js?v=20261204c"></script>
<script defer src="lib/qimen.js?v=20261204c"></script>
<script defer src="lib/gua.js?v=20261204c"></script>
<script defer src="lib/cards.js?v=20261204c"></script>
<script defer src="app.js?v=20261204c"></script>

