# 화분기 실기 이론 정리

화학분석기사 실기 필답형 9개 파트의 핵심 개념, 공식, 암기 카드를 모은 사이트예요.
문제 풀이는 같은 저장소의 `pt-test`(문제집 사이트)에서 해요.
외운 카드 체크와 다크 모드 설정은 브라우저 localStorage에만 저장돼요.

## 실행

```bash
npm install
npm run dev      # 개발 서버
npm run build    # dist/ 에 정적 파일 생성
npm run lint
```

## 구조

```
index.html              페이지 뼈대 (헤더, 푸터)
src/
  main.js               진입점, 다크 모드
  config.js             이 사이트와 문제집 사이트 주소
  router.js             주소(#/part/chroma 등)에 맞는 화면 그리기
  state.js              외운 카드, 테마 저장
  views/                홈, 파트 정리, 암기 카드, 카드 조각
  utils/                DOM 헬퍼, 텍스트·수식 포맷
  data/parts/           파트별 이론 (파트 하나 = 파일 하나)
public/                 OG 썸네일
```

이론을 고치려면 `src/data/parts/` 안의 파트 파일을 수정하면 돼요.
`sections`는 정리 글, `cards`는 암기 카드예요. 수식은 `$...$`(줄 안), `$$...$$`(가운데 정렬)로 써요.

## 주소

- `#/` 홈, `#/cards` 암기 카드 전체
- `#/part/<파트 id 또는 파트 이름>` 파트 정리, 뒤에 `/2`를 붙이면 2번째 주제로 이동

## 배포

Vercel에서 새 프로젝트를 만들고 Root Directory를 `pt-theory`로 지정해요.
프로젝트 이름을 `hwabungi-pt-theory`로 하면 주소가 https://hwabungi-pt-theory.vercel.app 이 되고, `index.html`의 OG 주소와 맞아요.
