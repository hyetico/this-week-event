# 이번 주 서울

서울시 문화행사 API로 **이번 주에 열리는 서울 문화행사**를 자치구, 분류, 무료 여부로 찾아볼 수 있는 웹 서비스입니다.

- 배포 주소: https://this-week-event.vercel.app
- 데이터 출처: [서울열린데이터광장 · 서울시 문화행사 정보](https://data.seoul.go.kr/dataList/OA-15486/S/1/datasetView.do) (공공누리 1유형)

## 기능

- [ ] 이번 주 행사 목록 (대표 이미지, 행사명, 분류, 자치구, 기간, 무료·유료)
- [ ] 필터 · 검색: 자치구, 분류, 무료만 보기, 행사명 검색 (URL에 저장)
- [ ] 상세 페이지: 장소, 행사 시간, 요금, 이용 대상, 문화포털 링크
- [ ] 즐겨찾기 (localStorage)
- [ ] 로딩 스켈레톤 · 에러 · 결과 없음 화면
- [ ] 반응형(390 · 768 · 1440), 라이트 · 다크 모드

## 기술 스택

| 구분 | 사용 기술 |
| --- | --- |
| 프레임워크 | Next.js (App Router), React |
| 언어 | TypeScript |
| 스타일 | Tailwind CSS |
| 서버 데이터 | TanStack Query (React Query), Next.js Route Handler |
| 배포 | Vercel (서버 지역: 서울 `icn1`) |

## 구조

```
브라우저(목록 · 필터)  →  /api/events (Route Handler)  →  lib/seoul.ts  →  서울시 API
상세 페이지(서버 컴포넌트)  →  lib/seoul.ts  →  서울시 API
```

- 서울시 API를 부르는 코드는 `lib/seoul.ts` 한 곳에만 둡니다.
- API 키는 서버에서만 사용하고, 브라우저는 `/api/events`만 부릅니다.

```
app/
├─ page.tsx                 목록 화면
├─ events/[id]/page.tsx     상세 페이지
├─ api/events/route.ts      Route Handler
└─ providers.tsx            QueryClientProvider
components/                 EventList, EventCard, FilterBar, LikeButton
lib/
├─ seoul.ts                 서울시 API 호출 · 데이터 정리 · 캐시
└─ types.ts                 SeoulEvent 타입
vercel.json                 서버 지역 설정
```

## 실행 방법

1. 패키지를 설치합니다.

   ```bash
   npm install
   ```

2. 프로젝트 루트에 `.env.local`을 만들고 서울열린데이터광장에서 발급받은 인증키를 넣습니다.

   ```
   SEOUL_API_KEY=발급받은_인증키
   ```

3. 개발 서버를 실행하고 http://localhost:3000 을 엽니다.

   ```bash
   npm run dev
   ```

## 환경 변수

| 이름 | 용도 | 공개 여부 |
| --- | --- | --- |
| `SEOUL_API_KEY` | 서울시 Open API 인증키 | 비공개 (서버에서만 사용) |
| `NEXT_PUBLIC_SITE_URL` | 사이트 주소 | 공개 |

API 키에는 `NEXT_PUBLIC_`을 붙이지 않고 서버(Route Handler)에서만 사용해 브라우저에 노출되지 않게 했습니다.

## 겪은 문제와 해결

### 1. 서울시 API가 해외 서버에서 막히는 문제

**문제**
서울시 문화행사 API를 한국에서 부르면 정상으로 응답하지만, 해외 서버에서 부르면 403(접근 거부)이 났습니다.
Vercel은 서버 코드를 기본으로 미국(`iad1`) 지역에서 실행하기 때문에, 배포하면 데이터를 받아 오지 못할 수 있었습니다.

**해결**
프로젝트 루트에 `vercel.json`을 추가해 서버 코드 실행 지역을 서울(`icn1`)로 바꿨습니다.

```json
{ "regions": ["icn1"] }
```

**배운 점**
- 서버 코드가 "어디에서" 실행되는지에 따라 외부 API 응답이 달라질 수 있다.
- 배포 환경 문제는 로컬에서는 보이지 않으므로, 화면을 만들기 전에 빈 화면 상태로 먼저 배포해서 확인했다.

## 다음에 할 것

- 지도에서 행사 위치 보기
- 날짜를 직접 골라 찾기
- 로그인 후 즐겨찾기 저장