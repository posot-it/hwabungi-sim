# 화분기 실기 필답형 학습노트

화학분석기사 실기 필답형을 파트별·단원별로 풀어 보는 웹앱입니다.
기출 정리 250문항과 예상문제 50문항, O/X 채점, 오답노트, 랜덤 퀴즈를 제공합니다.
풀이 기록은 브라우저 localStorage에만 저장됩니다.

## 실행

```bash
npm install
npm run dev      # 개발 서버
npm run build    # dist/ 에 정적 파일 생성
npm run lint
```

## 구조

```
index.html              페이지 마크업 (헤더, 모달)
src/
  main.js               진입점
  styles.css            Tailwind + 전역 스타일
  state.js              앱 상태와 localStorage 저장
  router.js             탭별 화면 렌더링
  header.js             테마, D-Day, 모드 전환
  modals.js             D-Day 설정, CSV 가져오기 / JSON 내보내기
  spectrum.js           IR · ¹H NMR · MS 스펙트럼 SVG
  config.js             이론 사이트 주소
  views/                홈, 문항 풀이, 퀴즈, 오답 노트
  utils/                DOM 헬퍼, 텍스트·수식 포맷
  data/                 문항 데이터
public/                 OG 썸네일 등 정적 파일
```

문항을 고치려면 `src/data/writtenQuestions.json`을 수정하면 됩니다.
이론 정리와 암기 카드는 같은 저장소의 `pt-theory` 사이트로 옮겼어요.

## 배포

Vercel에서 Root Directory를 `pt-test`로 지정하면 Vite 프로젝트로 자동 인식됩니다.
프로젝트 이름은 `hwabungi-pt-test`, 주소는 https://hwabungi-pt-test.vercel.app 예요. 예전 주소 hwabungi-sim.vercel.app 도 같은 사이트로 열려요.
StackBlitz에서는 `stackblitz.com/github/posot-it/hwabungi-sim/tree/main/pt-test`로 열 수 있습니다.
