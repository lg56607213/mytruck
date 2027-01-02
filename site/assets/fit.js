/* 짐에 맞는 차 찾기 (/fit)
   적재함 길이(mm)와 최대적재량(kg)은 제조사 제원(2027-01-02 확인).
   kg 은 그 차에 실을 수 있는 짐 무게, path 는 truck-data.js 의 가격 위치. */
(function () {
  var B12 = ['기아', '봉고3', '1.2톤 특장차'];
  var CARS = [
    { body: 'open', name: '포터2 일반캡 카고', L: 3110, kg: 1000, path: ['현대', '포터II', '카고', '2WD', '일반캡 스마트'] },
    { body: 'open', name: '봉고3 1.2톤 표준캡 카고', L: 3400, kg: 1200, path: ['기아', '봉고3', '1.2톤 카고', 'LPG 터보 2WD', '표준캡 GL'] },
    { body: 'box', name: '봉고3 1톤 표준캡 하이 내장탑차', L: 3120, kg: 1000, path: ['기아', '봉고3', '1톤 특장차', '내장탑차', '하이 표준캡 초장축 L'] },
    { body: 'box', name: '봉고3 1.2톤 표준캡 내장탑차', L: 3340, kg: 1100, path: B12.concat('내장탑차', '하이 표준캡 초장축 GL') },
    { body: 'wing', name: '봉고3 1톤 킹캡 윙바디', L: 2820, kg: 1000, path: ['기아', '봉고3', '1톤 특장차', '윙바디', '수동식 킹캡 초장축 L라이트'] },
    { body: 'wing', name: '봉고3 1톤 확장형 윙바디', L: 3100, kg: 1000, path: ['기아', '봉고3', '1톤 특장차', '윙바디', '전동식 확장형 킹캡 초장축 GL'] },
    { body: 'wing', name: '봉고3 1.2톤 표준캡 윙바디', L: 3410, kg: 900, path: B12.concat('윙바디', '전동식 표준캡 초장축 GL') },
    { body: 'cold', name: '봉고3 1톤 표준캡 냉동탑차', L: 3020, kg: 1000, path: ['기아', '봉고3', '1톤 특장차', '냉동탑차', '스탠다드 표준캡 초장축 L 듀얼컴프'] },
    { body: 'cold', name: '봉고3 1.2톤 표준캡 냉동탑차', L: 3260, kg: 900, path: B12.concat('냉동탑차', '스탠다드 표준캡 초장축 GL 싱글컴프') }
  ];
  var BODY = { open: '지붕 없는 적재함', box: '탑', wing: '윙바디', cold: '냉동탑' };
  var $ = function (id) { return document.getElementById(id); };
  var num = function (n) { return n.toLocaleString('ko-KR'); };

  function price(car) {
    var o = car.path.reduce(function (d, k) { return d && d[k]; }, TRUCK_DATA);
    return o && o.price ? num(Math.round(o.price / 10000)) + '만원' : '상담 때 안내';
  }

  /* 위에서 내려다본 적재함. 1mm = 1 단위 */
  function draw(L, size, n, label) {
    var cab = 900, W = 1650, pw = size === 1100 ? 1100 : 1200, need = size * n;
    var s = '<svg class="dgm" viewBox="0 0 5500 2250" role="img" aria-label="' + label + '">' +
      '<path d="M' + (cab - 60) + ' 140H330Q120 140 90 420V1370Q120 1650 330 1650H' + (cab - 60) + 'Z" fill="#33445F"/>' +
      '<path d="M420 300Q290 300 270 480V1310Q290 1490 420 1490Z" fill="#8FA3BF"/>' +
      '<rect x="' + cab + '" y="70" width="' + L + '" height="' + W + '" fill="#1B2C48" stroke="#8FA3BF" stroke-width="26"/>';
    for (var i = 0; i < n; i++) {
      var x = cab + i * size, over = (i + 1) * size > L;
      s += '<g><rect x="' + (x + 18) + '" y="' + (70 + (W - pw) / 2) + '" width="' + (size - 36) + '" height="' + pw + '" fill="' + (over ? '#8E3B34' : '#C9A84C') + '"' + (over ? ' fill-opacity=".75" stroke="#FF9C8F" stroke-width="22" stroke-dasharray="70 45"' : '') + '/>' +
        '<text x="' + (x + size / 2) + '" y="985" font-size="300" font-weight="800" text-anchor="middle" fill="' + (over ? '#fff' : '#0A1628') + '">' + (i + 1) + '</text></g>';
    }
    return s + '<path d="M' + cab + ' 1830V1950M' + cab + ' 1890H' + (cab + L) + 'M' + (cab + L) + ' 1830V1950" stroke="#B4BECE" stroke-width="18" fill="none"/>' +
      '<text x="' + (cab + L / 2) + '" y="2170" font-size="210" font-weight="700" text-anchor="middle" fill="#fff">적재함 ' + num(L) + 'mm</text></svg>';
  }

  var S = { size: 1100, n: 3, kg: 250, body: 'wing' }, touched = false;

  function loadText() {
    return '파레트 ' + (S.size === 1100 ? '1,100 x 1,100' : '1,200 x 1,000') + ' ' + S.n + '장, 한 장 ' + S.kg + 'kg, ' + BODY[S.body];
  }

  function render() {
    document.querySelectorAll('.ft-q fieldset').forEach(function (f) {
      f.querySelectorAll('button').forEach(function (b) {
        b.setAttribute('aria-pressed', String(b.dataset.v === String(S[f.dataset.k])));
      });
    });
    var need = S.size * S.n, total = S.kg * S.n, rows, name, why, L;
    var same = CARS.filter(function (c) { return c.body === S.body; });
    var car = same.find(function (c) { return c.L >= need && c.kg >= total; });
    if (car) {
      L = car.L;
      var gap = L - need;
      name = car.name;
      why = gap < 50
        ? '들어가지만 여유가 ' + gap + 'mm뿐입니다. 짐이 파레트 밖으로 나오면 문이 안 닫힐 수 있어 실제 차에서 먼저 재 봐야 합니다.'
        : '제조사가 만들어 파는 차에 그대로 실립니다. 적재함을 따로 늘리지 않으셔도 됩니다.';
      if (total === car.kg) why += ' 무게는 한도와 같아 여유가 없습니다.';
      rows = [['남는 길이', num(gap) + 'mm'], ['짐 무게 / 한도', num(total) + ' / ' + num(car.kg) + 'kg'], ['차량가', price(car)]];
    } else {
      var fitL = same.some(function (c) { return c.L >= need; });
      var longest = same[same.length - 1];
      var big = need > 4340 || total > 2500;
      L = big ? 4850 : 4340;
      name = (big ? '3.5톤급' : '2.5톤급') + (S.body === 'open' ? ' 카고' : '에 ' + BODY[S.body] + (S.body === 'box' || S.body === 'cold' ? '을' : '를') + ' 올리는 특장');
      why = (fitL
        ? '길이는 1톤급에도 맞지만 무게 ' + num(total) + 'kg이 한도를 넘습니다.'
        : '1톤급에서 가장 긴 ' + longest.name + '도 ' + num(need - longest.L) + 'mm가 모자랍니다.') +
        (S.body === 'open' ? '' : ' 짐칸은 파레트에 맞춰 안쪽 길이 ' + num(need) + 'mm가 넘게 제작하고, 장착비를 리스에 넣을 수 있는지 함께 확인합니다.');
      rows = [['필요한 안쪽 길이', num(need) + 'mm'], ['짐 무게', num(total) + 'kg'], ['차량가', '사양 확인 뒤 안내']];
    }
    $('dg').innerHTML = draw(L, S.size, S.n, name + ' 적재함에 파레트 ' + S.n + '장을 놓은 그림');
    $('r-name').textContent = name;
    $('r-why').textContent = why;
    $('r-num').innerHTML = rows.map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join('');
    if (!touched) $('ft-load').value = loadText();
  }

  $('dg-no').innerHTML = draw(3110, 1100, 3, '포터2 일반캡 적재함 3,110mm에는 파레트 세 번째 장이 190mm 모자란 그림');
  $('dg-yes').innerHTML = draw(3410, 1100, 3, '봉고3 1.2톤 표준캡 윙바디 적재함 3,410mm에 파레트 3장이 들어간 그림');
  $('t3').innerHTML = CARS.filter(function (c) { return c.L >= 3300; }).map(function (c) {
    return '<tr><th scope="row">' + c.name + '</th><td>' + num(c.L) + 'mm</td><td>' + (c.L - 3300) + 'mm</td><td>약 ' + Math.floor(c.kg / 3 / 10) * 10 + 'kg</td><td>' + price(c) + '</td></tr>';
  }).join('');

  document.querySelector('.ft-q').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    var k = b.closest('fieldset').dataset.k;
    S[k] = k === 'body' ? b.dataset.v : Number(b.dataset.v);
    render();
  });
  $('ft-load').addEventListener('input', function () { touched = true; });
  render();

  /* 접수는 credit.html 과 같은 방식 */
  if (typeof emailjs !== 'undefined') emailjs.init('5-wSho3g1I9sELOfE');
  $('ftForm').addEventListener('submit', async function (e) {
    e.preventDefault();
    var load = $('ft-load').value.trim(), name = $('ft-name').value.trim(), phone = $('ft-phone').value.trim();
    if (!load) { showToast('싣는 짐을 적어 주세요.'); $('ft-load').focus(); return; }
    if (!name) { showToast('이름을 입력해 주세요.'); $('ft-name').focus(); return; }
    if (phone.replace(/\D/g, '').length < 10) { showToast('연락처를 정확히 입력해 주세요.'); $('ft-phone').focus(); return; }
    if (!$('ft-agree').checked) { showToast('개인정보 수집에 동의해 주세요.'); return; }
    var car = $('r-name').textContent;
    var detail =
      '── 짐에 맞는 차 상담신청 ──\n' +
      '이름       : ' + name + '\n' +
      '연락처     : ' + phone + '\n' +
      '싣는 짐    : ' + load + '\n' +
      '화면 추천  : ' + car + '\n' +
      '유입경로   : ' + mtSourceLabel() + '\n' +
      '신청위치   : 짐에 맞는 차 찾기 페이지';
    $('loading').classList.add('show');
    try {
      mtSaveLead({ form: 'quick', name: name, phone: phone, category: '짐에 맞는 차', car: car, memo: load });
      await mtSendMail({ customer_name: name, customer_email: '-', customer_phone: phone,
        car_full: '짐에 맞는 차 상담 · ' + car, lead_source: mtSourceLabel(),
        quote_detail: detail, message: detail, contact: phone });
      e.target.reset();
      touched = false;
      render();
      mtConversion(0);
      showToast('접수되었습니다. 확인 후 연락드리겠습니다.', true);
    } catch (err) {
      showToast('전송에 실패했습니다. 02-6925-0517 으로 연락 주세요.');
    } finally {
      $('loading').classList.remove('show');
    }
  });
})();
