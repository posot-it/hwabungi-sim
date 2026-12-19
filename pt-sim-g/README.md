# 화분기 실기 작업형 정밀 시뮬레이션

화학분석기사 실기 작업형(인산염 흡광광도법)을 정밀 전자저울과 피펫필러로 연습하는 웹앱입니다.
14단계 실험을 진행하고 답안지에서 검량선·인산 함량·오차율을 채점받으며,
자유 연습실에서 피펫과 전자저울만 따로 연습할 수 있습니다.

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
index.html              페이지 마크업 (헤더, 실험대, 답안지, 모달)
tailwind.config.js      기존 tailwind.config 내용 그대로
src/
  main.js               진입점
  styles.css            Tailwind + 전역 스타일
  app.js                상태, 카드, 약도, 실험대, 단계 진행, 답안지, 그래프, 자유 연습실
  items.js              카드 이름·아이콘 찾기
  engines/
    balance.js          정밀 전자저울
    pipette.js          피펫 · 피펫필러
  data/
    catalog.js          기구·시약·용액 카드, 시험장 위치
    steps.js            14단계 데이터와 단계 목차 이름
  utils/
    dom.js              DOM 헬퍼, HTML 이스케이프
    formula.js          답안지 식 계산, 숫자 표시, 측정값 흔들림
public/                 OG 썸네일
```

단계 내용을 고치려면 `src/data/steps.js`를 수정하면 됩니다.

## 배포

Vercel에서 이 저장소로 새 프로젝트를 만들고 Root Directory를 `pt-sim-g`로 지정하면 Vite 프로젝트로 자동 인식됩니다.
프로젝트 이름을 `hwabungi-pt-sim-g`로 하면 주소가 `https://hwabungi-pt-sim-g.vercel.app`이 되어 `og:url`, `og:image`와 맞습니다.
StackBlitz에서는 `stackblitz.com/github/posot-it/hwabungi-sim/tree/main/pt-sim-g`로 열 수 있습니다.
