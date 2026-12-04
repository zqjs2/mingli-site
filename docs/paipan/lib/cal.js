/* 农历工具（复用小程序 utils/cal.js，浏览器版）
   农历输入、农历/公历互转、农历文字格式化 */
(function () {
  const { Solar, LunarYear } = window;

  const MONTH_NAMES = ['', '正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'];
  const DAY_NAMES = ['', '初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
    '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
    '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十'];

  // 农历月份标签（闰月带“闰”字）
  function monthLabel(m) {
    const abs = Math.abs(m);
    return (m < 0 ? '闰' : '') + MONTH_NAMES[abs] + '月';
  }
  function dayLabel(d) {
    return DAY_NAMES[d] || ('第' + d + '天');
  }

  // 某农历年的全部月份（含闰月），按正月→腊月排列，用于选择器
  function getYearMonths(year) {
    try {
      return LunarYear.fromYear(year).getMonths()
        .filter(m => m.getYear() === year)
        .map(m => ({
          month: m.getMonth(),
          label: monthLabel(m.getMonth()),
          days: m.getDayCount()
        }));
    } catch (e) {
      return [];
    }
  }

  // 生成“年 / 月 / 日”三列选择器数据
  function buildLunarColumns(year, month, day, startYear, endYear) {
    const years = [];
    for (let y = startYear || 1901; y <= (endYear || 2100); y++) years.push(y + '年');
    const months = getYearMonths(year);
    const mn = months.length ? months : [{ month: 1, label: '正月', days: 30 }];
    const dayCount = (mn.find(m => m.month === month) || mn[0]).days;
    const days = [];
    for (let d = 1; d <= dayCount; d++) days.push(dayLabel(d));
    return {
      years,
      months: mn.map(m => m.label),
      days,
      monthMap: mn.map(m => m.month),
      dayMax: dayCount
    };
  }

  // 农历年月日 → 公历
  function lunarToSolar(year, month, day, hour, minute) {
    const l = window.Lunar.fromYmdHms(year, month, day, hour, minute, 0);
    return l.getSolar();
  }

  // 公历 solar 对象 → 农历信息（排盘抬头用）
  function lunarInfo(solar) {
    const lu = solar.getLunar();
    const text = lu.getYearInGanZhi() + '年' + monthLabel(lu.getMonth()) + dayLabel(lu.getDay()) + ' ' + lu.getTimeZhi() + '时';
    return {
      year: lu.getYear(),
      month: lu.getMonth(),
      day: lu.getDay(),
      yearGZ: lu.getYearInGanZhi(),
      monthText: monthLabel(lu.getMonth()),
      dayText: dayLabel(lu.getDay()),
      timeZhi: lu.getTimeZhi(),
      shengXiao: lu.getYearShengXiao(),
      text: text
    };
  }

  // 十二时辰：名称与代表小时（避开交子边界，子取 0 点早子）
  const SHICHEN = [
    { name: '子时', hour: 0, range: '23:00-01:00' },
    { name: '丑时', hour: 2, range: '01:00-03:00' },
    { name: '寅时', hour: 4, range: '03:00-05:00' },
    { name: '卯时', hour: 6, range: '05:00-07:00' },
    { name: '辰时', hour: 8, range: '07:00-09:00' },
    { name: '巳时', hour: 10, range: '09:00-11:00' },
    { name: '午时', hour: 12, range: '11:00-13:00' },
    { name: '未时', hour: 14, range: '13:00-15:00' },
    { name: '申时', hour: 16, range: '15:00-17:00' },
    { name: '酉时', hour: 18, range: '17:00-19:00' },
    { name: '戌时', hour: 20, range: '19:00-21:00' },
    { name: '亥时', hour: 22, range: '21:00-23:00' }
  ];

  // 小时 → 时辰序号
  function hourToShichenIndex(hour) {
    const h = Number(hour);
    if (h === 23 || h === 0) return 0;
    return Math.floor((h + 1) / 2);
  }

  function shichenLabel(index) {
    const s = SHICHEN[index] || SHICHEN[0];
    return s.name;
  }

  function todayLunar() {
    const s = Solar.fromDate(new Date());
    const lu = s.getLunar();
    return { year: lu.getYear(), month: lu.getMonth(), day: lu.getDay() };
  }

  window.ML = window.ML || {};
  window.ML.cal = {
    monthLabel, dayLabel, getYearMonths, buildLunarColumns, lunarToSolar, lunarInfo,
    todayLunar, MONTH_NAMES, DAY_NAMES, SHICHEN, hourToShichenIndex, shichenLabel
  };
})();
