/* 排盘 H5 · 交互逻辑
   依赖 lib/ 下由小程序版复用的 lunar / cal / bazi / qimen / gua / cards 模块 */
(function () {
  'use strict';

  var ML = window.ML;
  if (!ML || !ML.cal) return;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var pad = function (n) { return n < 10 ? '0' + n : '' + n; };
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  };

  var WX = { 木: 'wx-mu', 火: 'wx-huo', 土: 'wx-tu', 金: 'wx-jin', 水: 'wx-shui' };

  /* ---------------- 顶部标签 ---------------- */

  var TABS = ['bazi', 'gua', 'qimen', 'cards'];

  function showTab(name, silent) {
    if (TABS.indexOf(name) < 0) name = 'bazi';
    Array.prototype.forEach.call(document.querySelectorAll('.pp-tab'), function (b) {
      b.classList.toggle('is-on', b.getAttribute('data-tab') === name);
    });
    Array.prototype.forEach.call(document.querySelectorAll('.pp-panel'), function (p) {
      p.classList.toggle('is-on', p.id === 'pp-p-' + name);
    });
    if (!silent) {
      try { history.replaceState(null, '', '#' + name); } catch (e) { /* file:// 下忽略 */ }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  $('#pp-tabs').addEventListener('click', function (e) {
    var b = e.target.closest('.pp-tab');
    if (b) showTab(b.getAttribute('data-tab'));
  });

  window.addEventListener('hashchange', function () {
    showTab(location.hash.replace('#', ''), true);
  });

  // 顶栏高度 → 标签吸顶位置
  function syncTop() {
    var h = document.querySelector('.md-header');
    document.documentElement.style.setProperty('--pp-top', (h ? h.offsetHeight : 0) + 'px');
  }

  /* ---------------- 日期 / 时辰 选择器 ---------------- */

  function initPicker(els) {
    var S = ML.cal.SHICHEN;
    var state = { cal: 'lunar', months: [] };

    var yf = document.createDocumentFragment();
    for (var y = 1901; y <= 2100; y++) {
      var o = document.createElement('option');
      o.value = y;
      o.textContent = y + '年';
      yf.appendChild(o);
    }
    els.ly.appendChild(yf);

    var sf = document.createDocumentFragment();
    S.forEach(function (s, i) {
      var op = document.createElement('option');
      op.value = i;
      op.textContent = s.name + ' ' + s.range;
      sf.appendChild(op);
    });
    els.shichen.appendChild(sf);

    function fillMonths(year, want) {
      var ms = ML.cal.getYearMonths(year);
      if (!ms.length) ms = [{ month: 1, label: '正月', days: 30 }];
      state.months = ms.map(function (m) { return m.month; });
      els.lm.innerHTML = ms.map(function (m) {
        return '<option value="' + m.month + '">' + m.label + '</option>';
      }).join('');
      if (want != null) {
        var i = state.months.indexOf(want);
        if (i >= 0) els.lm.selectedIndex = i;
      }
      fillDays();
    }

    function fillDays(want) {
      var year = Number(els.ly.value);
      var month = state.months[els.lm.selectedIndex] || 1;
      var max = ML.cal.buildLunarColumns(year, month, 1, 1901, 2100).dayMax;
      var f = document.createDocumentFragment();
      for (var d = 1; d <= max; d++) {
        var op = document.createElement('option');
        op.value = d;
        op.textContent = ML.cal.dayLabel(d);
        f.appendChild(op);
      }
      els.ld.innerHTML = '';
      els.ld.appendChild(f);
      if (want) els.ld.value = Math.min(want, max);
    }

    els.ly.addEventListener('change', function () {
      fillMonths(Number(els.ly.value), state.months[els.lm.selectedIndex]);
    });
    els.lm.addEventListener('change', function () { fillDays(Number(els.ld.value)); });

    els.shichen.addEventListener('change', function () {
      var s = S[Number(els.shichen.value)] || S[0];
      els.time.value = pad(s.hour) + ':00';
    });
    els.time.addEventListener('change', function () {
      var h = Number((els.time.value || '0:0').split(':')[0]) || 0;
      els.shichen.value = ML.cal.hourToShichenIndex(h);
    });

    // 历法切换
    Array.prototype.forEach.call(els.seg.querySelectorAll('button'), function (b) {
      b.addEventListener('click', function () {
        state.cal = b.getAttribute('data-cal');
        Array.prototype.forEach.call(els.seg.querySelectorAll('button'), function (x) {
          x.classList.toggle('is-on', x === b);
        });
        els.lunarRow.classList.toggle('is-hide', state.cal !== 'lunar');
        els.solarRow.classList.toggle('is-hide', state.cal !== 'solar');
      });
    });

    // 默认值：此刻
    var now = new Date();
    var tl = ML.cal.todayLunar();
    els.ly.value = Math.min(2100, Math.max(1901, tl.year));
    fillMonths(Number(els.ly.value), tl.month);
    els.ld.value = tl.day;
    els.sdate.value = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
    els.shichen.value = ML.cal.hourToShichenIndex(now.getHours());
    els.time.value = pad(now.getHours()) + ':' + pad(now.getMinutes());

    return {
      read: function () {
        var hv = els.time.value || '00:00';
        var hour = Number(hv.split(':')[0]) || 0;
        var minute = Number(hv.split(':')[1]) || 0;
        if (state.cal === 'lunar') {
          var solar = ML.cal.lunarToSolar(
            Number(els.ly.value),
            state.months[els.lm.selectedIndex],
            els.ld.selectedIndex + 1,
            hour, minute
          );
          return { year: solar.getYear(), month: solar.getMonth(), day: solar.getDay(), hour: hour, minute: minute };
        }
        var v = (els.sdate.value || '').split('-');
        if (v.length < 3) throw new Error('empty-date');
        return { year: Number(v[0]), month: Number(v[1]), day: Number(v[2]), hour: hour, minute: minute };
      },
      cal: function () { return state.cal; }
    };
  }

  /* ---------------- 八字 ---------------- */

  var baziPicker = initPicker({
    ly: $('#pp-ly'), lm: $('#pp-lm'), ld: $('#pp-ld'),
    sdate: $('#pp-sdate'), shichen: $('#pp-shichen'), time: $('#pp-time'),
    lunarRow: $('#pp-lunar-row'), solarRow: $('#pp-solar-row'), seg: $('#pp-caltype')
  });

  var gender = 1;

  $('#pp-gender').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    gender = Number(b.getAttribute('data-g'));
    Array.prototype.forEach.call(this.querySelectorAll('button'), function (x) {
      x.classList.toggle('is-on', x === b);
    });
  });

  function metaCard(lines) {
    return '<div class="pp-meta">' + lines.map(function (l) {
      return '<div class="pp-meta-line"><i>' + l[0] + '</i><span>' + esc(l[1]) + '</span></div>';
    }).join('') + '</div>';
  }

  function renderBazi(r) {
    var P = r.pillars;
    var head = '<div class="pp-prow"><span class="pp-td-l"></span>' + P.map(function (p) {
      return '<span class="pp-th">' + p.name + '</span>';
    }).join('') + '</div>';
    var row = function (label, cells) {
      return '<div class="pp-prow"><span class="pp-td-l">' + label + '</span>' + cells.map(function (c) {
        return '<span class="pp-td">' + c + '</span>';
      }).join('') + '</div>';
    };

    var pillars = '<div class="pp-pillars">' + head
      + row('十神', P.map(function (p) { return esc(p.shiShenGan); }))
      + row('天干', P.map(function (p) { return '<b class="pp-big ' + (WX[p.ganWx] || '') + '">' + p.gan + '</b>'; }))
      + row('地支', P.map(function (p) { return '<b class="pp-big ' + (WX[p.zhiWx] || '') + '">' + p.zhi + '</b>'; }))
      + row('藏干', P.map(function (p) { return esc((p.hideGan || []).join('')); }))
      + row('纳音', P.map(function (p) { return esc(p.naYin); }))
      + row('星运', P.map(function (p) { return esc(p.diShi); }))
      + row('空亡', P.map(function (p) { return esc(p.xunKong); }))
      + '</div>';

    var wxRows = ['木', '火', '土', '金', '水'].map(function (k) {
      var n = r.wuxing[k] || 0;
      return '<div class="pp-wx-row ' + WX[k] + '">'
        + '<span>' + k + '</span>'
        + '<span class="pp-wx-track"><span class="pp-wx-fill" style="width:' + (n / 8 * 100) + '%"></span></span>'
        + '<span class="pp-wx-num">' + n + '</span>'
        + '</div>';
    }).join('');

    var wx = '<div class="pp-card"><div class="pp-t">五行个数</div>'
      + '<div class="pp-wx">' + wxRows + '</div>'
      + '<div class="pp-hint">只数四柱天干与地支表面五行，共 8 字，不含藏干</div></div>';

    var dayun = '';
    if (r.yun && r.yun.list && r.yun.list.length) {
      var dy = r.yun.list.filter(function (d) { return d.ganZhi; });
      dayun = '<div class="pp-card"><div class="pp-t">大运</div><div class="pp-dayun">'
        + dy.map(function (d) {
          return '<div class="pp-dy"><div class="pp-dy-gz">' + esc(d.ganZhi || '—') + '</div>'
            + '<div class="pp-dy-age">' + d.startAge + '–' + d.endAge + '岁</div>'
            + '<div class="pp-dy-yr">' + (d.startYear || '') + '</div></div>';
        }).join('')
        + '</div></div>';
    }

    return metaCard([
      ['公历', (r.solarText || '').slice(0, 16)],
      ['农历', r.lunarText],
      ['生肖', r.shengXiao + ' · 日主 ' + r.dayMaster + '（' + r.dayMasterWx + '）'],
      ['节气', (r.jieQi || '').slice(0, 16) || '—']
    ]) + pillars + wx + dayun
      + '<div class="pp-hint">' + esc(r.disclaimer) + '</div>';
  }

  function scrollToResult(out) {
    var tabs = $('#pp-tabs');
    var header = document.querySelector('.md-header');
    var offset = (tabs ? tabs.offsetHeight : 0) + (header ? header.offsetHeight : 0) + 12;
    out.style.scrollMarginTop = offset + 'px';
    if (out.getBoundingClientRect().top > window.innerHeight * 0.55) {
      out.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  $('#pp-bazi-go').addEventListener('click', function () {
    var err = $('#pp-bazi-err');
    var out = $('#pp-bazi-out');
    err.textContent = '';
    var opts;
    try {
      opts = baziPicker.read();
    } catch (e) {
      err.textContent = baziPicker.cal() === 'lunar'
        ? '该农历日期不存在（小月无三十），请重新选择'
        : '请先选择公历日期';
      out.innerHTML = '';
      return;
    }
    try {
      var r = ML.bazi.compute({
        year: opts.year, month: opts.month, day: opts.day,
        hour: opts.hour, minute: opts.minute, gender: gender
      });
      out.innerHTML = renderBazi(r);
      scrollToResult(out);
    } catch (e2) {
      err.textContent = '日期时间有误，请重新选择';
      out.innerHTML = '';
    }
  });

  /* ---------------- 时家奇门 ---------------- */

  var qimenPicker = initPicker({
    ly: $('#pp-qly'), lm: $('#pp-qlm'), ld: $('#pp-qld'),
    sdate: $('#pp-qsdate'), shichen: $('#pp-qshichen'), time: $('#pp-qtime'),
    lunarRow: $('#pp-qlunar-row'), solarRow: $('#pp-qsolar-row'), seg: $('#pp-qcaltype')
  });

  function renderQimen(r) {
    var LAYOUT = [[4, 9, 2], [3, 5, 7], [8, 1, 6]];
    var pan = '<div class="pp-pan">' + LAYOUT.map(function (line) {
      return line.map(function (g) {
        var c = r.cells[g - 1];
        var mid = g === 5
          ? '<div class="pp-c-mid"><span class="pp-c-star">天禽寄坤</span></div>'
          : '<div class="pp-c-mid"><span class="pp-c-star">' + esc(c.star) + '</span>'
            + '<span class="pp-c-tian">' + esc(c.tian) + '</span></div>';
        return '<div class="pp-cell' + (g === 5 ? ' pp-empty-cell' : '') + '">'
          + '<div class="pp-c-top"><span class="pp-c-gong">' + c.gongName + c.gong + '</span><span>' + esc(c.shen) + '</span></div>'
          + mid
          + '<div class="pp-c-bot"><span class="pp-c-men">' + esc(c.men) + '</span>'
          + '<span class="pp-c-di">地' + esc(c.di) + '</span></div>'
          + (c.marks && c.marks.length
            ? '<div class="pp-c-bd">' + c.marks.map(function (m) {
              return '<span class="pp-bd pp-bd-' + m.k + '">' + m.t + '</span>';
            }).join('') + '</div>'
            : '')
          + '</div>';
      }).join('');
    }).join('') + '</div>';

    var meta = metaCard([
      ['公历', (r.solarText || '').slice(0, 16)],
      ['农历', r.lunarText],
      ['四柱', r.yearGZ + '年 ' + r.monthGZ + '月 ' + r.dayGZ + '日 ' + r.timeGZ + '时']
    ]);

    var head = '<div class="pp-card">'
      + '<div class="pp-t">' + esc(r.dun) + r.ju + '局 · ' + esc(r.jieQi) + ' ' + esc(r.yuan) + '</div>'
      + '<div class="pp-meta-line"><i>旬首</i><span>' + esc(r.xunShou) + '</span></div>'
      + '<div class="pp-meta-line"><i>值符</i><span>' + esc(r.zhiFuStar) + '</span></div>'
      + '<div class="pp-meta-line"><i>值使</i><span>' + esc(r.zhiShiMen) + '</span></div>'
      + '<div class="pp-meta-line"><i>符头</i><span>' + esc(r.fuTou || '—') + '</span></div>'
      + '<div class="pp-meta-line"><i>四空</i><span>时 ' + esc(r.kongText || '—')
      + ' · 日 ' + esc(r.kongDay || '—')
      + ' · 月 ' + esc(r.kongMonth || '—')
      + ' · 年 ' + esc(r.kongYear || '—') + '</span></div>'
      + '<div class="pp-meta-line"><i>驿马</i><span>' + esc(r.maText || '—') + '</span></div>'
      + '<div class="pp-meta-line"><i>局象</i><span>九星' + esc(r.starState || '常')
      + ' · 八门' + esc(r.menState || '常') + '</span></div>'
      + '</div>';

    var legend = '<div class="pp-legend">'
      + '<span class="pp-lg"><i class="pp-bd pp-bd-kong">空</i>时旬空亡</span>'
      + '<span class="pp-lg"><i class="pp-bd pp-bd-kongd">空</i>日旬空亡</span>'
      + '<span class="pp-lg"><i class="pp-bd pp-bd-ma">马</i>驿马（时支）</span>'
      + '<span class="pp-lg"><i class="pp-bd pp-bd-xing">刑</i>六仪击刑</span>'
      + '<span class="pp-lg"><i class="pp-bd pp-bd-mu">墓</i>天盘干入墓</span>'
      + '<span class="pp-lg"><i class="pp-bd pp-bd-po">迫</i>门迫（门克宫）</span>'
      + '<span class="pp-lg"><i class="pp-bd pp-bd-zhi">制</i>门制（宫克门）</span>'
      + '<span class="pp-lg"><i class="pp-bd pp-bd-ge">格</i>十干克应</span>'
      + '</div>';

    var geBody = (r.geList && r.geList.length)
      ? r.geList.map(function (x) {
        return '<div class="pp-ge-row"><b>' + esc(x.gongName) + x.gong + '</b>'
          + '<span>' + esc(x.pair) + '</span><em>' + esc(x.name) + '</em></div>';
      }).join('')
      : '<div class="pp-ge-none">本局天盘干与地盘干无相叠成格者'
        + (r.starState === '伏吟' ? '（九星伏吟，天盘干与地盘干逐个相同）' : '') + '</div>';

    var geBlock = '<div class="pp-card pp-gecard"><div class="pp-t">十干克应</div>' + geBody
      + '<div class="pp-hint">格是天盘干加地盘干的固定组合，此处只标组合位置，不论吉凶</div></div>';

    var note = '<div class="pp-note">入墓按天盘干论：乙坤2、丙乾6、丁艮8、戊乾6、己艮8、庚艮8、辛巽4、壬巽4、癸坤2。'
      + '空取旬空，马取时支三合，刑取六仪与宫支相刑。</div>';

    return meta + head + pan + legend + note + geBlock + '<div class="pp-hint">' + esc(r.disclaimer) + '</div>';
  }

  $('#pp-qimen-go').addEventListener('click', function () {
    var err = $('#pp-qimen-err');
    var out = $('#pp-qimen-out');
    err.textContent = '';
    var opts;
    try {
      opts = qimenPicker.read();
    } catch (e) {
      err.textContent = qimenPicker.cal() === 'lunar'
        ? '该农历日期不存在（小月无三十），请重新选择'
        : '请先选择公历日期';
      out.innerHTML = '';
      return;
    }
    try {
      var r = ML.qimen.compute({
        year: opts.year, month: opts.month, day: opts.day,
        hour: opts.hour, minute: opts.minute
      });
      out.innerHTML = renderQimen(r);
      scrollToResult(out);
    } catch (e2) {
      err.textContent = '时间有误，请重新选择';
      out.innerHTML = '';
    }
  });

  /* ---------------- 六十四卦 ---------------- */

  var GUA = ML.gua.list;
  var guaGrid = $('#pp-gua-grid');
  var guaCount = $('#pp-gua-n');

  function renderGua(list) {
    guaGrid.innerHTML = list.map(function (g) {
      return '<button type="button" class="pp-gua" data-no="' + g.no + '">'
        + '<span class="pp-gua-no">' + g.no + '</span>'
        + '<span class="pp-gua-sym">' + g.symbol + '</span>'
        + '<span class="pp-gua-name">' + g.name + '</span>'
        + '</button>';
    }).join('');
    guaCount.textContent = list.length === 64
      ? '按通行本卦序排列，点开看卦象'
      : '找到 ' + list.length + ' 卦，点开看卦象';
  }

  $('#pp-gua-q').addEventListener('input', function () {
    var k = this.value.trim();
    renderGua(k
      ? GUA.filter(function (g) {
        return g.name.indexOf(k) >= 0 || String(g.no).indexOf(k) === 0;
      })
      : GUA);
  });

  var sheet = $('#pp-sheet');
  var sheetBody = $('#pp-sheet-body');

  // 挂到 body 下，避免祖先有 transform 时 fixed 定位失效
  if (sheet && sheet.parentNode !== document.body) document.body.appendChild(sheet);

  function openGua(g) {
    var lines = g.lines.map(function (l) {
      return l.yang ? '<div class="pp-line"></div>' : '<div class="pp-line yin"><i></i><i></i></div>';
    }).join('');
    sheetBody.innerHTML = '<div class="pp-sheet-head">'
      + '<div class="pp-sheet-sym">' + g.symbol + '</div>'
      + '<div><div class="pp-sheet-name">第' + g.no + '卦 · ' + g.name + '</div>'
      + '<div class="pp-sheet-sub">' + g.upper + '上 ' + g.lower + '下 · ' + g.meaning + '</div></div>'
      + '</div>'
      + '<div class="pp-lines">' + lines + '</div>'
      + '<div class="pp-sheet-note">六爻自下而上读，此为上' + g.upper + '下' + g.lower + '之象，通行本第 ' + g.no + ' 卦。'
      + '卦辞、爻辞原文整理中，后续版本开放。</div>';
    sheet.classList.add('is-on');
    sheet.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeGua() {
    sheet.classList.remove('is-on');
    sheet.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  guaGrid.addEventListener('click', function (e) {
    var b = e.target.closest('.pp-gua');
    if (!b) return;
    var no = Number(b.getAttribute('data-no'));
    var g = GUA.filter(function (x) { return x.no === no; })[0];
    if (g) openGua(g);
  });

  sheet.addEventListener('click', function (e) {
    if (e.target === sheet || e.target.getAttribute('data-close')) closeGua();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeGua();
  });

  renderGua(GUA);

  /* ---------------- 学习卡 ---------------- */

  var CARDS = ML.cards.CARDS;
  var groups = ['全部'];
  CARDS.forEach(function (c) {
    if (groups.indexOf(c.group) < 0) groups.push(c.group);
  });

  $('#pp-cards-chips').innerHTML = groups.map(function (g, i) {
    return '<button type="button" class="pp-chip' + (i === 0 ? ' is-on' : '') + '" data-g="' + g + '">' + g + '</button>';
  }).join('');

  function blockHtml(b) {
    if (b.t === 'h') return '<div class="pp-bh">' + esc(b.v) + '</div>';
    if (b.t === 'p') return '<div class="pp-bp">' + esc(b.v) + '</div>';
    if (b.t === 'q') return '<div class="pp-bq">' + esc(b.v) + '</div>';
    if (b.t === 'li') {
      return b.v.map(function (x) { return '<div class="pp-bli">' + esc(x) + '</div>'; }).join('');
    }
    if (b.t === 'kv') {
      var n = (b.head || []).length;
      var cols = n >= 3 ? '1.25fr 0.95fr 1.6fr' : '1.5fr 1fr';
      return '<div class="pp-kv" style="grid-template-columns:' + cols + '">'
        + (b.head || []).map(function (h) { return '<div class="pp-kh">' + esc(h) + '</div>'; }).join('')
        + b.v.map(function (row) {
          return row.map(function (c) { return '<div>' + esc(c) + '</div>'; }).join('');
        }).join('')
        + '</div>';
    }
    return '';
  }

  function renderCards(group) {
    var list = group === '全部' ? CARDS : CARDS.filter(function (c) { return c.group === group; });
    $('#pp-cards-list').innerHTML = list.map(function (c) {
      return '<div class="pp-ci" data-id="' + c.id + '">'
        + '<div class="pp-ci-top"><div class="pp-ci-title">' + esc(c.title) + '</div>'
        + '<div class="pp-ci-badge">' + esc(c.group) + '</div></div>'
        + '<div class="pp-ci-sub">' + esc(c.sub) + '</div>'
        + '<div class="pp-ci-body">' + (c.blocks || []).map(blockHtml).join('') + '</div>'
        + '<div class="pp-more">展开 ▾</div>'
        + '</div>';
    }).join('');
  }

  $('#pp-cards-chips').addEventListener('click', function (e) {
    var b = e.target.closest('.pp-chip');
    if (!b) return;
    Array.prototype.forEach.call(this.querySelectorAll('.pp-chip'), function (x) {
      x.classList.toggle('is-on', x === b);
    });
    renderCards(b.getAttribute('data-g'));
  });

  $('#pp-cards-list').addEventListener('click', function (e) {
    var item = e.target.closest('.pp-ci');
    if (item) item.classList.toggle('is-open');
  });

  renderCards('全部');

  /* ---------------- 初始化 ---------------- */

  syncTop();
  window.addEventListener('resize', syncTop);
  showTab(location.hash.replace('#', '') || 'bazi', true);
})();
