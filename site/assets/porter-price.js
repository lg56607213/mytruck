/* ================================================
   포터 월 납입금 (porter.html · index.html 공통)
   ------------------------------------------------
   새 견적을 받으면 이 파일만 고친다.
   validUntil(한국시간) 이 지나면 금액이 화면에서 저절로 사라지고 상담 문구로 바뀐다.
   유효기간이 끝난 금액으로 광고 손님을 받지 않기 위한 장치다.

   none60 / none48  보증금 0원 · 선납금 0원, 60개월 / 48개월
   dep60            보증금 30%, 60개월   (견적이 없으면 null, 줄이 숨겨진다)
   pre60            선납금 30%, 60개월   (견적이 없으면 null, 줄이 숨겨진다)
   ================================================ */
var MT_PORTER = {
  basis: '2026년 12월 15일',
  validUntil: '2026-12-25',
  validLabel: '2026년 12월 25일',
  buyout: '슈퍼캡 48개월 13,861,800원 · 60개월 12,253,700원, 더블캡 48개월 14,737,000원 · 60개월 13,027,300원',
  super:  { none60: 342000, none48: 356500, dep60: null, pre60: null },
  double: { none60: 362600, none48: 377900, dep60: null, pre60: null }
};

(function () {
  var live = Date.now() <= new Date(MT_PORTER.validUntil + 'T23:59:59+09:00').getTime();
  function val(path) {
    return path.split('.').reduce(function (o, k) { return o ? o[k] : null; }, MT_PORTER);
  }
  function each(sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }
  each('[data-pp]', function (el) {
    var v = val(el.getAttribute('data-pp'));
    el.textContent = live && v ? Number(v).toLocaleString('ko-KR') : '';
  });
  each('[data-pp-text]', function (el) { el.textContent = val(el.getAttribute('data-pp-text')) || ''; });
  each('[data-pp-show]', function (el) { el.hidden = !live; });
  each('[data-pp-hide]', function (el) { el.hidden = live; });
  each('[data-pp-row]', function (el) { el.hidden = !(live && val(el.getAttribute('data-pp-row'))); });
})();
