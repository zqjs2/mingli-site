/* 时家奇门（转盘）基础排局（复用小程序 utils/qimen.js，浏览器版）
   规则来源：节气三元定局（《奇门遁甲统宗》顺逆起例）、拆补法定元（符头支判上中下元）
   仅展示局象，不作任何吉凶判断 */
(function () {
  const { Solar } = window;

  // 二十四节气三元局数：[上, 中, 下]
  const JU_TABLE = {
    '冬至': [1, 7, 4], '小寒': [2, 8, 5], '大寒': [3, 9, 6], '立春': [8, 5, 2],
    '雨水': [9, 6, 3], '惊蛰': [1, 7, 4], '春分': [3, 9, 6], '清明': [4, 1, 7],
    '谷雨': [5, 2, 8], '立夏': [4, 1, 7], '小满': [5, 2, 8], '芒种': [6, 3, 9],
    '夏至': [9, 3, 6], '小暑': [8, 2, 5], '大暑': [7, 1, 4], '立秋': [2, 5, 8],
    '处暑': [1, 4, 7], '白露': [9, 3, 6], '秋分': [7, 1, 4], '寒露': [6, 9, 3],
    '霜降': [5, 8, 2], '立冬': [6, 9, 3], '小雪': [5, 8, 2], '大雪': [4, 7, 1]
  };

  const YANG_JQ = ['冬至', '小寒', '大寒', '立春', '雨水', '惊蛰', '春分', '清明',
    '谷雨', '立夏', '小满', '芒种'];

  // 六仪三奇布盘顺序
  const YI_QI = ['戊', '己', '庚', '辛', '壬', '癸', '丁', '丙', '乙'];

  // 旬首对应的仪
  const XUN_YI = { '甲子': '戊', '甲戌': '己', '甲申': '庚', '甲午': '辛', '甲辰': '壬', '甲寅': '癸' };

  // 九宫名（洛书）
  const GONG_NAME = { 1: '坎', 2: '坤', 3: '震', 4: '巽', 5: '中', 6: '乾', 7: '兑', 8: '艮', 9: '离' };

  // 九星本宫
  const STAR_HOME = { 天蓬: 1, 天芮: 2, 天冲: 3, 天辅: 4, 天禽: 5, 天心: 6, 天柱: 7, 天任: 8, 天英: 9 };

  // 八门本宫
  const MEN_HOME = { 休门: 1, 死门: 2, 伤门: 3, 杜门: 4, 开门: 6, 惊门: 7, 生门: 8, 景门: 9 };

  // 阳遁顺时针宫序（坎→艮→震→巽→离→坤→兑→乾）
  const RING = [1, 8, 3, 4, 9, 2, 7, 6];

  // 九星顺时针顺序
  const STAR_RING = ['天蓬', '天任', '天冲', '天辅', '天英', '天芮', '天柱', '天心'];

  // 八门顺时针顺序
  const MEN_RING = ['休门', '生门', '伤门', '杜门', '景门', '死门', '惊门', '开门'];

  // 八神顺序
  const SHEN_RING = ['值符', '螣蛇', '太阴', '六合', '白虎', '玄武', '九地', '九天'];

  const GAN = '甲乙丙丁戊己庚辛壬癸';
  const ZHI = '子丑寅卯辰巳午未申酉戌亥';

  // ---- 盘面标记（格局，不含吉凶断语）----

  // 六甲旬空亡
  const XUN_KONG = {
    '甲子': ['戌', '亥'], '甲戌': ['申', '酉'], '甲申': ['午', '未'],
    '甲午': ['辰', '巳'], '甲辰': ['寅', '卯'], '甲寅': ['子', '丑']
  };

  // 各宫所辖地支
  const GONG_ZHI = {
    1: ['子'], 2: ['未', '申'], 3: ['卯'], 4: ['辰', '巳'], 5: [],
    6: ['戌', '亥'], 7: ['酉'], 8: ['丑', '寅'], 9: ['午']
  };

  // 地支所在宫
  const ZHI_GONG = { 子: 1, 丑: 8, 寅: 8, 卯: 3, 辰: 4, 巳: 4, 午: 9, 未: 2, 申: 2, 酉: 7, 戌: 6, 亥: 6 };

  // 驿马：三合局的冲位（以时支取）
  const YI_MA = {
    申: '寅', 子: '寅', 辰: '寅',
    寅: '申', 午: '申', 戌: '申',
    巳: '亥', 酉: '亥', 丑: '亥',
    亥: '巳', 卯: '巳', 未: '巳'
  };

  // 六仪击刑：天盘仪落宫与宫支相刑（子刑卯、戌刑未、申刑寅、酉刑午、辰辰自刑、寅刑巳）
  const JI_XING = { 戊: 3, 己: 2, 庚: 8, 辛: 9, 壬: 4, 癸: 4 };

  // 八门五行、九宫五行
  const MEN_WX = { 休门: '水', 生门: '土', 伤门: '木', 杜门: '木', 景门: '火', 死门: '土', 惊门: '金', 开门: '金' };
  const GONG_WX = { 1: '水', 2: '土', 3: '木', 4: '木', 5: '土', 6: '金', 7: '金', 8: '土', 9: '火' };

  // a 克 b
  const KE = { 木: '土', 土: '水', 水: '火', 火: '金', 金: '木' };

  function ringIndex(gong) { return RING.indexOf(gong); }

  function shiftRing(gong, steps) {
    const i = ringIndex(gong);
    if (i < 0) return gong;
    return RING[((i + steps) % 8 + 8) % 8];
  }

  /** 洛书宫序（数字序）用于地盘布干 */
  function numericSeq(startGong, forward) {
    const out = [];
    let g = startGong;
    for (let i = 0; i < 9; i++) {
      out.push(g);
      g = forward ? (g === 9 ? 1 : g + 1) : (g === 1 ? 9 : g - 1);
    }
    return out;
  }

  /** 找当天最近的符头（甲日或己日） */
  function fuTouOf(solar) {
    let s = solar;
    for (let i = 0; i < 6; i++) {
      const l = s.getLunar();
      const dayGan = l.getDayGan();
      if (dayGan === '甲' || dayGan === '己') {
        return { solar: s, gan: dayGan, zhi: l.getDayZhi(), index: i };
      }
      s = s.next(1);
    }
    return null;
  }

  function yuanOf(zhi) {
    if ('子午卯酉'.indexOf(zhi) >= 0) return 0;   // 上元
    if ('寅申巳亥'.indexOf(zhi) >= 0) return 1;   // 中元
    return 2;                                      // 下元
  }

  function hourXunShou(gan, zhi) {
    const gi = GAN.indexOf(gan);
    const zi = ZHI.indexOf(zhi);
    const steps = (gi % 10);
    const shouZhiIdx = ((zi - steps) % 12 + 12) % 12;
    return { gan: '甲', zhi: ZHI[shouZhiIdx], steps, name: '甲' + ZHI[shouZhiIdx] };
  }

  function compute(opts) {
    const { year, month, day, hour, minute = 0 } = opts;
    const solar = Solar.fromYmdHms(year, month, day, hour, minute, 0);
    const lunar = solar.getLunar();

    // 时辰干支
    const timeGan = lunar.getTimeGan();
    const timeZhi = lunar.getTimeZhi();

    // 当前节气（前一节气，拆补法按实际交节换气）
    const jqObj = lunar.getPrevJieQi(true);
    const jqName = jqObj.getName();
    const isYang = YANG_JQ.indexOf(jqName) >= 0;

    // 定元：取本日（或前几日）最近符头
    const ft = fuTouOf(solar);
    const yuan = ft ? yuanOf(ft.zhi) : 0;
    const juList = JU_TABLE[jqName] || [1, 7, 4];
    const ju = juList[yuan];

    // 地盘：三奇六仪按阳顺阴逆布九宫
    const seq = numericSeq(ju, isYang);
    const diPan = {};
    seq.forEach((g, i) => { diPan[g] = YI_QI[i]; });

    // 旬首与值符值使
    const xs = hourXunShou(timeGan, timeZhi);
    const xunYi = XUN_YI[xs.name] || '戊';
    let xunGong = 5;
    Object.keys(diPan).forEach(g => { if (diPan[g] === xunYi) xunGong = Number(g); });
    const xunStarHome = xunGong === 5 ? 2 : xunGong; // 中五寄坤二

    // 值符星：旬首宫本星
    const zhiFuStar = Object.keys(STAR_HOME).find(k => {
      const h = STAR_HOME[k];
      return h === xunStarHome || (xunGong === 5 && h === 5);
    }) || '天禽';

    // 时干所在地盘宫 → 值符星落宫
    let shiGanGong = 5;
    Object.keys(diPan).forEach(g => { if (diPan[g] === timeGan) shiGanGong = Number(g); });
    const zhiFuGong = shiGanGong === 5 ? 2 : shiGanGong;

    // 天盘九星：以值符星为锚，整体旋转
    const starBaseIdx = STAR_RING.indexOf(zhiFuStar === '天禽' ? '天芮' : zhiFuStar);
    const starAt = {};
    for (let i = 0; i < 8; i++) {
      const gong = RING[i];
      const star = STAR_RING[((starBaseIdx - ringIndex(zhiFuGong) + i) % 8 + 8) % 8];
      starAt[gong] = star;
    }
    // 中宫寄坤二：天禽随天芮
    starAt[2] = starAt[2] + '·禽';

    // 天盘干：星带原宫地盘干
    const tianPan = {};
    Object.keys(starAt).forEach(g => {
      const star = starAt[g].split('·')[0];
      const home = STAR_HOME[star] === 5 ? 5 : STAR_HOME[star];
      tianPan[g] = diPan[home];
    });

    // 值使门：旬首门从旬首宫起，按阳顺阴逆数时辰步数
    const zhiShiMen = Object.keys(MEN_HOME).find(k => MEN_HOME[k] === xunStarHome) || '死门';
    const menBaseIdx = MEN_RING.indexOf(zhiShiMen);
    const shiGong = shiftRing(xunGong === 5 ? 2 : xunGong, isYang ? xs.steps : -xs.steps);
    const menAt = {};
    for (let i = 0; i < 8; i++) {
      const gong = RING[i];
      const offset = ringIndex(gong) - ringIndex(shiGong);
      menAt[gong] = MEN_RING[((menBaseIdx + (isYang ? offset : -offset)) % 8 + 8) % 8];
    }

    // 八神：值符神落时干宫，阳顺阴逆
    const shenAt = {};
    for (let i = 0; i < 8; i++) {
      const gong = RING[i];
      const offset = ringIndex(gong) - ringIndex(zhiFuGong);
      shenAt[gong] = SHEN_RING[((isYang ? offset : -offset) % 8 + 8) % 8];
    }

    // 旬空、驿马
    const kongZhi = XUN_KONG[xs.name] || [];
    const maZhi = YI_MA[timeZhi] || '';
    const maGong = ZHI_GONG[maZhi] || 0;

    // 组装九宫
    const cells = [];
    for (let g = 1; g <= 9; g++) {
      const gz = GONG_ZHI[g] || [];
      const ganTian = g === 5 ? '' : tianPan[g];
      const men = g === 5 ? '' : menAt[g];

      const kong = kongZhi.some(z => gz.indexOf(z) >= 0);
      const ma = !!maZhi && gz.indexOf(maZhi) >= 0;
      const xing = !!ganTian && JI_XING[ganTian] === g;
      const po = !!men && KE[MEN_WX[men]] === GONG_WX[g];

      const marks = [];
      if (kong) marks.push({ k: 'kong', t: '空' });
      if (ma) marks.push({ k: 'ma', t: '马' });
      if (xing) marks.push({ k: 'xing', t: '刑' });
      if (po) marks.push({ k: 'po', t: '迫' });

      cells.push({
        gong: g,
        gongName: GONG_NAME[g],
        di: diPan[g],
        tian: ganTian,
        star: g === 5 ? '天禽' : starAt[g],
        men,
        shen: g === 5 ? '' : shenAt[g],
        kong,
        ma,
        xing,
        po,
        marks
      });
    }

    const li = window.ML.cal.lunarInfo(solar);

    return {
      solarText: solar.toYmdHms(),
      lunarText: li.text,
      yearGZ: lunar.getYearInGanZhi(),
      monthGZ: lunar.getMonthInGanZhi(),
      dayGZ: lunar.getDayInGanZhi(),
      timeGZ: timeGan + timeZhi,
      jieQi: jqName,
      yuan: ['上元', '中元', '下元'][yuan],
      fuTou: ft ? (ft.gan + ft.zhi) : '',
      dun: isYang ? '阳遁' : '阴遁',
      ju,
      xunShou: xs.name,
      zhiFuStar,
      zhiShiMen,
      kongZhi,
      kongText: kongZhi.join(''),
      maZhi,
      maGong,
      maText: maZhi ? (maZhi + '（' + GONG_NAME[maGong] + maGong + '宫）') : '',
      cells,
      disclaimer: '本页面按传统时家奇门规则拆补起局，仅展示局象供学习核对，不含任何吉凶、宜忌或预测内容。'
    };
  }

  window.ML = window.ML || {};
  window.ML.qimen = { compute, JU_TABLE };
})();
