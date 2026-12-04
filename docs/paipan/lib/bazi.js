/* 四柱排盘（复用小程序 utils/bazi.js，浏览器版）
   纯排盘：只输出干支、十神、藏干、纳音、五行个数，不做任何吉凶判断 */
(function () {
  const { Solar } = window;
  const cal = window.ML.cal;

  const GAN_WX = { 甲: '木', 乙: '木', 丙: '火', 丁: '火', 戊: '土', 己: '土', 庚: '金', 辛: '金', 壬: '水', 癸: '水' };
  const ZHI_WX = { 子: '水', 丑: '土', 寅: '木', 卯: '木', 辰: '土', 巳: '火', 午: '火', 未: '土', 申: '金', 酉: '金', 戌: '土', 亥: '水' };

  function wxOfGan(g) { return GAN_WX[g] || ''; }
  function wxOfZhi(z) { return ZHI_WX[z] || ''; }

  function buildPillar(name, ganZhi, shiShenGan, shiShenZhi, hideGan, naYin, diShi, xunKong) {
    return {
      name,
      gan: ganZhi.charAt(0),
      zhi: ganZhi.charAt(1),
      ganzhi: ganZhi,
      ganWx: wxOfGan(ganZhi.charAt(0)),
      zhiWx: wxOfZhi(ganZhi.charAt(1)),
      shiShenGan: shiShenGan || '',
      shiShenZhi: shiShenZhi || [],
      hideGan: hideGan || [],
      naYin: naYin || '',
      diShi: diShi || '',
      xunKong: xunKong || ''
    };
  }

  function compute(opts) {
    const { year, month, day, hour = 0, minute = 0, gender = 1 } = opts;
    const solar = Solar.fromYmdHms(year, month, day, hour, minute, 0);
    const lunar = solar.getLunar();
    const ec = lunar.getEightChar();
    ec.setSect(2);

    const pillars = [
      buildPillar('年柱', ec.getYear(), ec.getYearShiShenGan(), ec.getYearShiShenZhi(),
        ec.getYearHideGan(), ec.getYearNaYin(), ec.getYearDiShi(), ec.getYearXunKong()),
      buildPillar('月柱', ec.getMonth(), ec.getMonthShiShenGan(), ec.getMonthShiShenZhi(),
        ec.getMonthHideGan(), ec.getMonthNaYin(), ec.getMonthDiShi(), ec.getMonthXunKong()),
      buildPillar('日柱', ec.getDay(), '日主', ec.getDayShiShenZhi(),
        ec.getDayHideGan(), ec.getDayNaYin(), ec.getDayDiShi(), ec.getDayXunKong()),
      buildPillar('时柱', ec.getTime(), ec.getTimeShiShenGan(), ec.getTimeShiShenZhi(),
        ec.getTimeHideGan(), ec.getTimeNaYin(), ec.getTimeDiShi(), ec.getTimeXunKong())
    ];

    // 五行个数（天干+地支各计一，仅统计表面，不含藏干）
    const wx = { 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 };
    pillars.forEach(p => {
      if (wx[p.ganWx] !== undefined) wx[p.ganWx]++;
      if (wx[p.zhiWx] !== undefined) wx[p.zhiWx]++;
    });

    // 大运（只给干支与年份区间）
    let yun = null;
    try {
      const y = ec.getYun(gender);
      const daYunList = y.getDaYun().slice(0, 8).map(d => ({
        ganZhi: d.getGanZhi(),
        startAge: d.getStartAge(),
        endAge: d.getEndAge(),
        startYear: d.getStartYear(),
        endYear: d.getEndYear()
      }));
      yun = {
        startYear: y.getStartYear ? y.getStartYear() : 0,
        startMonth: y.getStartMonth ? y.getStartMonth() : 0,
        startDay: y.getStartDay ? y.getStartDay() : 0,
        list: daYunList
      };
    } catch (e) {
      yun = null;
    }

    let jieQi = '';
    try {
      const prev = lunar.getPrevJieQi(true);
      if (prev) jieQi = prev.getName() + ' ' + prev.getSolar().toYmdHms();
    } catch (e) { jieQi = ''; }

    const li = cal.lunarInfo(solar);

    return {
      solarText: solar.toYmdHms(),
      lunarText: li.text,
      shengXiao: li.shengXiao,
      lunarRaw: { year: li.year, month: li.month, day: li.day, timeZhi: li.timeZhi },
      dayMaster: ec.getDayGan(),
      dayMasterWx: wxOfGan(ec.getDayGan()),
      jieQi,
      pillars,
      wuxing: wx,
      yun,
      disclaimer: '本页面仅按传统历法规则展示排盘结果，不含任何吉凶、宜忌、预测或化解内容。'
    };
  }

  window.ML = window.ML || {};
  window.ML.bazi = { compute, wxOfGan, wxOfZhi };
})();
