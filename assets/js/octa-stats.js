/* ══════════════════════════════════════════════════════════════
  📊 لوحة الإحصائيات — بتاعتك انت بس
  ══════════════════════════════════════════════════════════════
  بتقولي:
  · كام زائر في 1 يوم / 7 أيام / 30 يوم
  · كام واحد سجّل
  · أكتر صفحة بيتفتح
  · أكتر سهم بيتشاور عليه
  · كام رجع تاني يوم
  ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  function apiBase() {
  try { return (typeof OCTA_API !== 'undefined' && OCTA_API) || ''; }
  catch (e) { return ''; }
  }

  function token() {
  try { return localStorage.getItem('octa_token') || ''; } catch (e) { return ''; }
  }

  function fmt(n) {
  n = Number(n || 0);
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
  if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
  return String(n);
  }

  function esc(s) {
  return String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function bar(label, value, max) {
  var pct = max > 0 ? Math.round(value / max * 100) : 0;
  return '<div class="st-row">' +
  '<span class="st-k">' + esc(label) + '</span>' +
  '<span class="st-bar"><i style="width:' + pct + '%"></i></span>' +
  '<span class="st-v">' + fmt(value) + '</span>' +
  '</div>';
  }

  function block(title, data) {
  if (!data) return '';
  var maxP = (data.top_pages || []).reduce(function (m, x) { return Math.max(m, x[1]); }, 0);
  var maxS = (data.top_stocks || []).reduce(function (m, x) { return Math.max(m, x[1]); }, 0);

  var html = '<div class="st-card"><h3>' + esc(title) + '</h3><div class="st-kpis">' +
  '<div><b>' + fmt(data.visitors) + '</b><span>زائر</span></div>' +
  '<div><b>' + fmt(data.views) + '</b><span>فتح صفحة</span></div>' +
  '<div><b>' + fmt(data.actions) + '</b><span>تفاعل</span></div>' +
  '<div><b>' + fmt(data.signups) + '</b><span>تسجيل</span></div>' +
  '</div>';

  if (data.top_pages && data.top_pages.length) {
  html += '<div class="st-sub">📄 أكتر الصفحات</div>';
  data.top_pages.forEach(function (x) { html += bar(x[0], x[1], maxP); });
  }
  if (data.top_stocks && data.top_stocks.length) {
  html += '<div class="st-sub">📈 أكتر الأسهم</div>';
  data.top_stocks.forEach(function (x) { html += bar(x[0], x[1], maxS); });
  }
  return html + '</div>';
  }


})();
