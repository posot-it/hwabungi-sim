# 화분기 실기 작업형 시뮬레이션

화학분석기사 실기 작업형(인산염 흡광광도법)을 클릭으로 연습하는 웹앱입니다.
기구 고르기, 저울 달기, 피펫 조작부터 검량선·오차율 계산까지 14단계로 연습하고,
피펫 · 저울 손 연습 페이지에서 피펫필러와 전자저울만 따로 연습할 수 있습니다.

## 실행

```bash
npm install
npm run dev      # 개발 서버
npm run build    # dist/ 에 정적 파일 생성
npm run preview  # 빌드 결과 미리 보기
npm run lint
```

## 구조

```
index.html              작업형 시뮬레이션 마크업
pipette.html            피펫 · 저울 손 연습 마크업
vite.config.js          두 페이지를 함께 빌드하는 설정
src/
  utils/dom.js          DOM 헬퍼, HTML 이스케이프
  sim/                  작업형 시뮬레이션
    main.js             진입점
    styles.css          화면 스타일
    data.js             기구·시약 카드, 시험장 위치, 14단계 데이터
    items.js            카드 이름·아이콘 찾기
    formula.js          답안지 식 계산, 숫자 표시
    app.js              단계 진행, 실험대, 저울, 답안지, 검량선 그래프
  pipette/              피펫 · 저울 손 연습
    main.js             진입점
    styles.css          화면 스타일
    data.js             피펫 모양, 모드 설명, 저울 목표값
    app.js              피펫필러 조작, 전자저울, 모드 전환
public/                 OG 썸네일
```

단계 내용을 고치려면 `src/sim/data.js`의 `STEPS`를 수정하면 됩니다.

## 배포

Vercel에서 이 저장소로 새 프로젝트를 만들고 Root Directory를 `pt-sim`으로 지정하면 Vite 프로젝트로 자동 인식됩니다.
프로젝트 이름을 `hwabungi-pt-sim`으로 하면 주소가 `https://hwabungi-pt-sim.vercel.app`이 되어, `index.html`과 `pipette.html`의 `og:url`, `og:image`와 맞습니다.
StackBlitz에서는 `stackblitz.com/github/posot-it/hwabungi-sim/tree/main/pt-sim`으로 열 수 있습니다.
