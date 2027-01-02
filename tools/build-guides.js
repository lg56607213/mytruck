// 안내 글 만들기: tools/guides/*.md 를 읽어 site/guide/<slug>.html 과 목록 site/guide.html 을 만든다.
// 글을 고치거나 새로 쓰면 `node tools/build-guides.js` 를 돌리고 나온 HTML 까지 함께 커밋한다.
// 쓸 수 있는 표기: 머리말(slug, title, short, desc, cta, note), ## 소제목, 표(| a | b |), - 목록, 1. 목록, **굵게**
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SITE = 'https://mytruck.kr';
const DATE = '2026-12-27';

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const inline = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

function parse(file) {
  const src = fs.readFileSync(file, 'utf8');
  const cut = src.indexOf('\n\n');
  const g = {};
  src.slice(0, cut).split('\n').forEach(line => {
    const i = line.indexOf(':');
    g[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  });
  const [ctaText, ctaHref] = g.cta.split('|').map(s => s.trim());
  g.ctaText = ctaText;
  g.ctaHref = ctaHref;
  g.blocks = src.slice(cut + 2).trim().split(/\n{2,}/);
  g.url = `/guide/${g.slug}`;
  return g;
}

function table(lines) {
  const rows = lines.map(l => l.replace(/^\||\|$/g, '').split('|').map(c => inline(c.trim())));
  const [head, ...body] = rows;
  return `<table class="g-t c${head.length}"><thead><tr>${head.map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead>\n<tbody>\n` +
    body.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('\n') + '\n</tbody></table>';
}

function block(b, i) {
  const lines = b.split('\n');
  if (b.startsWith('## ')) return `<h2>${inline(b.slice(3))}</h2>`;
  if (b.startsWith('|')) return table(lines);
  if (b.startsWith('- ')) return `<ul>${lines.map(l => `<li>${inline(l.slice(2))}</li>`).join('')}</ul>`;
  if (/^1\. /.test(b)) return `<ol>${lines.map(l => `<li>${inline(l.replace(/^\d+\. /, ''))}</li>`).join('')}</ol>`;
  return `<p${i === 0 ? ' class="g-lead"' : ''}>${inline(b)}</p>`;
}

const ORG = { '@type': 'Organization', name: '(주)제이디엔드', url: SITE + '/' };

const HEADER = `<header class="site-header">
  <div class="wrap hd">
    <a class="logo" href="/"><b>My<i>truck</i></b><span>화물차 금융 · 특장 원스톱</span></a>
    <button class="burger" type="button" aria-label="메뉴" aria-expanded="false"><span></span><span></span><span></span></button>
    <nav class="gnb">
      <a href="/about">회사소개</a>
      <a href="/products">상품안내</a>
      <a href="/special">특장 · 구조변경</a>
      <a class="on" href="/guide">안내 글</a>
      <a href="/board">게시판</a>
      <a href="/contact">문의하기</a>
      <a class="hd-cta" href="/quote">견적요청하기</a>
    </nav>
  </div>
</header>`;

const FOOTER = `<footer class="site-footer">
  <div class="wrap">
    <div class="ft-top">
      <div class="ft-logo">
        <b>My<i>truck</i></b>
        <p>화물차 금융 · 특장 원스톱</p>
      </div>
      <nav class="ft-nav">
        <a href="/about">회사소개</a>
        <a href="/products">상품안내</a>
        <a href="/special">특장 · 구조변경</a>
        <a href="/guide">안내 글</a>
        <a href="/board">게시판</a>
        <a href="/contact">문의하기</a>
        <a href="/quote">견적요청하기</a>
      </nav>
    </div>
    <div class="ft-info">
      <span class="cname">(주)제이디엔드</span><span class="sep">|</span>대표자 박동천<span class="sep br">|</span>사업자등록번호 766-86-02631<br>
      서울특별시 영등포구 여의대방로 379, 605호<span class="sep br">|</span>대표전화 02-6925-0517<span class="sep">|</span>이메일 jdgp@jdgp.co.kr
      <div class="ft-copy">&copy; 2026 Mytruck. All rights reserved.</div>
    </div>
  </div>
</footer>

<script src="/assets/site.js"></script>
<!-- 네이버 프리미엄 로그분석 (공통) -->
<script type="text/javascript" src="//wcs.naver.net/wcslog.js"></script>
<script type="text/javascript">
if (!wcs_add) var wcs_add = {};
wcs_add["wa"] = "s_2ae8a1ab6bae";
if (!_nasa) var _nasa = {};
if (window.wcs) {
  wcs.inflow("mytruck.kr");
  wcs_do();
}
</script>
</body>
</html>
`;

function head({ title, desc, url, type, ld }) {
  return `<!DOCTYPE html>
<!-- tools/build-guides.js 가 만든 파일입니다. 내용은 tools/guides/*.md 에서 고치세요. -->
<html lang="ko">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)} | Mytruck</title>
<meta name="naver-site-verification" content="ba15a35a7137718109d8a6f28fefdc6672f54ff2">
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}${url}">
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="Mytruck">
<meta property="og:locale" content="ko_KR">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE}${url}">
<script type="application/ld+json">
${JSON.stringify(ld, null, 1)}
</script>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css">
<link rel="stylesheet" href="/assets/style.css">
<link rel="stylesheet" href="/assets/guide.css">
</head>
<body>
${HEADER}
`;
}

function article(g, all) {
  const n = all.indexOf(g);
  const more = [1, 2, 3].map(k => all[(n + k) % all.length]);
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Article', headline: g.title, description: g.desc, datePublished: g.date || DATE, dateModified: g.date || DATE, inLanguage: 'ko-KR', mainEntityOfPage: SITE + g.url, author: ORG, publisher: ORG },
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: '홈', item: SITE + '/' },
        { '@type': 'ListItem', position: 2, name: '안내 글', item: SITE + '/guide' },
        { '@type': 'ListItem', position: 3, name: g.short, item: SITE + g.url },
      ] },
    ],
  };
  return head({ title: g.title, desc: g.desc, url: g.url, type: 'article', ld }) + `
<main class="g-main">
  <article class="wrap g-art">
    <p class="g-crumb"><a href="/guide">안내 글</a></p>
    <h1>${inline(g.title)}</h1>
    <p class="g-date"><time datetime="${g.date || DATE}">${(g.date || DATE).replace(/-/g, '. ')}</time> 작성</p>
${g.blocks.map(block).join('\n')}
    <p class="g-note">${inline(g.note)}</p>
    <div class="g-cta">
      <a class="btn btn-gold" href="${esc(g.ctaHref)}">${inline(g.ctaText)}</a>
      <a class="g-tel" href="tel:0269250517">전화 상담 02-6925-0517</a>
    </div>
    <nav class="g-more" aria-label="다른 안내 글">
      <h2>이어서 볼 글</h2>
      <ul>${more.map(m => `<li><a href="${m.url}">${inline(m.short)}</a></li>`).join('')}</ul>
    </nav>
  </article>
</main>
` + FOOTER;
}

function index(all) {
  const desc = '포터와 봉고3 리스, 저신용, 보험료 할증, 신규 사업자, 냉동탑과 크레인까지 화물차를 마련할 때 많이 묻는 것을 글로 정리했습니다.';
  const ld = {
    '@context': 'https://schema.org', '@type': 'CollectionPage', name: '화물차 리스 안내 글', url: SITE + '/guide', inLanguage: 'ko-KR',
    mainEntity: { '@type': 'ItemList', itemListElement: all.map((g, i) => ({ '@type': 'ListItem', position: i + 1, name: g.title, url: SITE + g.url })) },
  };
  return head({ title: '화물차 리스 안내 글', desc, url: '/guide', type: 'website', ld }) + `
<main class="g-main">
  <div class="wrap g-art">
    <h1>화물차를 마련하기 전에 많이 묻는 것</h1>
    <p class="g-lead">궁금한 제목을 고르시면 답부터 적어 두었습니다.</p>
    <ul class="g-list">
${all.map(g => `      <li><a href="${g.url}"><b>${inline(g.title)}</b><span>${inline(g.desc)}</span></a></li>`).join('\n')}
    </ul>
  </div>
</main>
` + FOOTER;
}

const dir = path.join(__dirname, 'guides');
const all = fs.readdirSync(dir).filter(f => f.endsWith('.md')).sort((a, b) => parseInt(a) - parseInt(b)).map(f => parse(path.join(dir, f)));
const out = path.join(ROOT, 'site', 'guide');
fs.mkdirSync(out, { recursive: true });
all.forEach(g => fs.writeFileSync(path.join(out, g.slug + '.html'), article(g, all)));
fs.writeFileSync(path.join(ROOT, 'site', 'guide.html'), index(all));

// 사이트맵: /guide 로 시작하는 줄을 새로 쓴다
const smPath = path.join(ROOT, 'site', 'sitemap.xml');
const sm = fs.readFileSync(smPath, 'utf8').split('\n').filter(l => !l.includes(SITE + '/guide'));
sm.splice(sm.indexOf('</urlset>'), 0, ...['/guide', ...all.map(g => g.url)].map(u => `  <url><loc>${SITE}${u}</loc></url>`));
fs.writeFileSync(smPath, sm.join('\n'));
console.log(`안내 글 ${all.length}편을 만들었습니다.`);
