# Mytruck — 화물차 리스 · 할부 홈페이지

정적 웹사이트입니다. 서버 없이 정적 파일만으로 동작합니다.
견적요청 · 문의하기 · 빠른상담은 **Cloudflare 메일**(`src/index.js` 의 `/api/notify`)로 회사 메일함에 전달됩니다.
Cloudflare 발송이 실패하면 예전 EmailJS 로 자동으로 다시 보냅니다 (`site/assets/site.js` 의 `mtSendMail`).

- 도메인: **https://mytruck.kr**
- 운영사: (주)제이디엔드
- 호스팅: **Cloudflare Workers** (2026-08-09 Netlify에서 이전) → [INFRA.md](INFRA.md)

## 폴더 구조

```
화물차Online/
├─ site/                  ← 홈페이지 소스 (여기를 수정합니다)
│   ├─ index.html            홈
│   ├─ about.html            회사소개
│   ├─ products.html         상품안내
│   ├─ special.html          특장 · 구조변경 원스톱 (특장비 리스 포함 · 원상복구 없는 반납 · 구조변경 · 래핑)
│   ├─ board.html            게시판
│   ├─ contact.html          문의하기
│   ├─ quote.html            견적요청하기 (6단계 폼)
│   ├─ truck-data.js         차량 데이터 (에이스렌트 견적기 가격표에서 자동 생성)
│   └─ assets/
│       ├─ style.css         공통 디자인
│       ├─ site.js           공통 스크립트 (모바일 메뉴 등)
│       └─ posts.js          게시판 글 데이터  ← 글은 여기에 씁니다
├─ src/index.js           Worker — /api/notify 알림 메일 (나머지 주소는 site 정적 파일)
├─ wrangler.jsonc         Cloudflare Workers 배포 설정
├─ tools/acerent-to-data.js  에이스 견적기 가격표 → truck-data.js 변환기
├─ tools/xlsx-to-data.js  (예전) 엑셀 → truck-data.js 변환기
├─ 화물차 Jason.xlsx       가격표 원본
├─ 데이터갱신.bat          에이스 가격표가 바뀌면 실행
├─ 배포파일준비.bat        (Netlify 시절 잔재 — 지금은 push 하면 자동 배포)
├─ INFRA.md               도메인 · DNS · 리다이렉트 설정
└─ README.md
```

## 페이지 구성

| 페이지 | 내용 |
|---|---|
| **홈** | 히어로 · 강점 3가지 · 상품 3종 요약 · 정비포함 안내 · 진행 절차 4단계 · CTA |
| **회사소개** | 인사말 · 하는 일 · 회사 개요 표 · 오시는 길 |
| **특장 · 구조변경** | 왜 어려운가 · 중개와 다른 점(비교표) · 특장비 포함 · 원상복구 없는 반납 · 구조변경 등록 · 래핑 · 취급 사양 · 절차 · FAQ |
| **상품안내** | 3종 비교표 · 운용리스 / 금융리스 / 할부 상세 · 정비포함 상품(4단계) · 계약 조건 |
| **게시판** | 카테고리 필터(공지 · 상품안내 · 이벤트) · 제목 검색 · 목록 · 상세 · 이전/다음 글 |
| **문의하기** | 연락처 안내 · 문의 폼 (EmailJS 전송) |
| **견적요청하기** | 6단계 폼 — 상품구분 → 내차만들기 → 외주옵션 → 고객정보 → 계약조건 → 견적받기 |

모든 페이지 상단 우측에 골드 색상 **[견적요청하기]** 버튼이 고정으로 붙어 있습니다.

## 견적요청 폼 6단계

1. **상품구분** — 일반 캐피탈사 상품(1~6등급 이내) / 저신용자 상품(면허증만 있으면 가능, 연체 · 신불자 · 개인회생 무관) / 구조변경 · 용도변경 상품(구조변경 비용 리스료 포함, 반납 시 원상복구 제외)
2. **내차만들기** — 제조사 → 차종 구분 → 모델 → 세부사양 → 트림 → 제조사 옵션 → 색상(외장 · 내장, 선택)
   - 트림가 + 선택 옵션가 + 색상 추가금이 실시간 합산되어 **예상 차량가**로 표시됩니다.
   - **가격으로 제안받기** (저신용자 상품에서만 보임) — 희망 월 납입금(40만원 이하 · 50만원 이하 · 70만원 이하 · 70만원 초과) → 차량 종류(카고 · 내장탑 · 그 이외 직접입력). 이 경우 외주옵션을 건너뛰고 고객정보로 갑니다.
3. **외주옵션** — 썬팅 / 블랙박스 / 적재함 바닥 / 공구함 / 파워게이트 + 직접 입력(개수 제한 없음)
4. **고객정보** — 고객 구분(개인 · 개인사업자 · 법인), 상품 종류(운용리스 · 금융리스 · 보험 포함 리스 · 할부), 운영 방법(영업용 · 자가용)
5. **계약조건** — 선납금, 보증금, 계약기간, 연간 주행거리, 보험 가입, 정비 서비스
6. **견적받기** — 이름·상호, 이메일(필수), 연락처(선택), 개인정보 동의 + 신청 내용 요약

---

## 자주 하는 작업

### 게시판에 글 올리기

`site/assets/posts.js` 를 메모장으로 열고, `POSTS = [` 바로 아래에 아래 형식으로 붙여넣으면 됩니다.

```js
  {
    id: 5,                      // 다른 글과 겹치지 않는 숫자
    cat: '공지',                 // 공지 | 상품안내 | 이벤트
    title: '제목을 여기에',
    date: '2026-08-01',
    top: true,                  // 맨 위 고정 (필요 없으면 이 줄 삭제)
    body: `내용을 여기에 씁니다.

줄바꿈은 그대로 화면에 나옵니다.`
  },
```

저장 후 **커밋 → `main` 브랜치에 push** 하면 자동 배포됩니다.

### 가격표(차량 데이터) 갱신하기

차량가, 제조사 옵션, 색상은 **에이스렌트 견적기 가격표를 그대로 씁니다**. 판매는 제이디엔드 마이트럭이 합니다.
원본은 acerent 저장소의 `src/data/quote-data.json` 입니다.

1. acerent 저장소를 mytruck 옆 폴더에 받아 두고 최신으로 맞춥니다 (`git pull`)
2. **`데이터갱신.bat`** 을 더블클릭하면 `site/truck-data.js` 가 자동으로 갱신됩니다
   (직접 실행할 때는 `node tools/acerent-to-data.js [quote-data.json 경로]`)
3. 커밋 후 `main` 브랜치에 push 하면 자동 배포됩니다

- 가져오는 차: 세금구분이 **화물**인 차 전부와 PV5, 레이의 전 라인업
- `포터II 카고` 처럼 구분명이 붙은 차종명은 `카고` 로 줄입니다. 그래서 기존 사진 폴더 이름이 그대로 맞습니다.
- 색상표가 없는 특장차는 같은 차의 카고 색상을 씁니다. 포터II Electric 은 색상표가 아예 없어 색상 선택 칸이 보이지 않습니다.

> 예전 방식(`화물차 Jason.xlsx` → `tools/xlsx-to-data.js`)도 남아 있습니다. 하지만 이 방식을 쓰면 색상이 빠지고 에이스 가격과 어긋납니다.

### 배포하기

수정한 파일을 커밋해서 **`main` 브랜치에 push** 하면 끝입니다.
Cloudflare가 `npx wrangler deploy` 를 자동으로 실행해 `site` 폴더를 배포합니다.

```bash
git add .
git commit -m "게시판 글 추가"
git push
```

> 예전 Netlify 방식(`배포파일준비.bat` → `deploy` 폴더 드래그)은 더 이상 쓰지 않습니다.
> 배포 대상 폴더는 [`wrangler.jsonc`](wrangler.jsonc) 의 `assets.directory` 로 지정되어 있습니다.

---

## 연락처

| 항목 | 값 | 표시 위치 |
|---|---|---|
| 대표전화 | `02-6925-0517` | 전 페이지 푸터, about 회사개요표, contact 연락처 카드 |
| 대표이메일 | `jdgp@jdgp.co.kr` | 위와 동일 |
| 주소 | 서울특별시 영등포구 여의대방로 379, 605호 | 전 페이지 푸터, about, contact |

contact / about 에서는 `tel:` · `mailto:` 링크로 걸려 있어 휴대폰에서 바로 통화·메일 작성이 됩니다.
변경 시에는 메모장의 "모두 바꾸기"로 `site` 폴더의 모든 html 을 한 번에 고치시면 됩니다.

## 광고 링크 · 유입경로 추적

`_redirects` 파일 덕분에 아래 짧은 주소가 모두 동작합니다.

| 주소 | 결과 |
|---|---|
| `mytruck.kr/quote` | 견적요청 폼 (홈 안 거침) |
| `mytruck.kr/q` | 견적요청 폼 |
| `/about` `/products` `/board` `/contact` | 각 페이지 |

광고 채널을 구분하려면 뒤에 `?src=` 를 붙이세요.

```
https://mytruck.kr/quote?src=insta
https://mytruck.kr/quote?src=tiktok
https://mytruck.kr/quote?src=tiktok&utm_campaign=7월할인
```

> `www.` 를 붙여도 동작하고 `?src=` 값도 그대로 보존되지만, 301을 한 번 더 타므로
> 새로 만드는 광고 링크는 위처럼 **`www.` 없이** 쓰는 편이 낫습니다.

붙인 값은 견적·문의 메일의 **유입경로** 항목에 그대로 찍힙니다.

```
유입경로   : tiktok (캠페인 7월할인) · 최초유입 2026-07-31 09:07
```

동작 방식:

- `src`, `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, `ref` 를 인식합니다.
- 홈(`/?src=insta`)으로 들어와 견적 버튼을 눌러도 값이 따라갑니다.
- 값은 브라우저에 저장되어, 나중에 주소를 직접 입력해 다시 들어와도 유지됩니다.
- 광고 표시가 없으면 어디서 넘어왔는지라도 남깁니다 → `외부 유입: instagram.com`
- 아무 정보도 없으면 → `직접 방문`

## EmailJS 설정

```js
const EMAILJS_PUBLIC_KEY  = "5-wSho3g1I9sELOfE";   // 계정 공용 키
const EMAILJS_SERVICE_ID  = "service_1tfrm9f";     // Mytruck (Gmail)
const EMAILJS_TEMPLATE_ID = "template_tiosvos";    // Mytruck 견적신청
```

`quote.html` 과 `contact.html` 이 **같은 템플릿을 함께 사용합니다.**
템플릿 본문은 반드시 코드(HTML) 모드에서 아래처럼 넣어야 줄바꿈이 유지됩니다.

```html
<pre style="font-family:'Courier New',monospace;font-size:13px;line-height:1.7;">
{{quote_detail}}
</pre>
```

| 항목 | 값 |
|---|---|
| Subject | `[Mytruck 견적신청] {{customer_name}} / {{car_full}}` |
| To Email | 견적·문의를 받을 주소 |
| From Name | `Mytruck 견적신청` |
| Reply To | `{{customer_email}}` |

메일 제목의 `{{car_full}}` 자리에 견적요청은 차량명이, 문의하기는 `문의하기 (문의유형)` 이 표시되어 구분됩니다.

무료 플랜은 **월 200건**이며 계정 전체가 공유합니다.

배포 후에는 EmailJS `Account → Security → Allowed Origins` 에
`https://mytruck.kr` 과 `https://www.mytruck.kr` 을 추가해 주세요.

## 도메인 (Cloudflare)

2026-08-09 Netlify에서 Cloudflare로 이전했습니다.
네임서버 · DNS 레코드 · 리다이렉트 룰 등 **대시보드에만 저장되는 설정**은
전부 [INFRA.md](INFRA.md) 에 정리해 두었습니다.

요약하면 `www` 는 301로 apex(`mytruck.kr`)로 넘어가고, HTTPS 인증서는
Cloudflare가 자동 발급·갱신합니다.

> 서브도메인을 새로 추가하려면 DNS 레코드만으로는 부족합니다.
> **Workers 커스텀 도메인 등록까지** 해야 합니다 — 안 하면 HTTP 522가 납니다.
> 자세한 내용은 [INFRA.md](INFRA.md) 참고.
