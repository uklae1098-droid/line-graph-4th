/* =========================================
   초등 4학년 꺾은선그래프 탐험대 - 학습 데이터
   ========================================= */

const APP_DATA = {
  // 미션 1: 개념 퀴즈 (5문제)
  mission1: [
    {
      id: "q1",
      type: "concept-compare",
      chartTitle: "막대그래프 vs 꺾은선그래프",
      helperChip: "💡 두 그래프의 쓰임새를 비교해 보세요",
      question: "다음 중 꺾은선그래프로 나타내기에 가장 알맞은 자료는 무엇인가요?",
      choices: [
        "우리 반 학생들이 좋아하는 과일별 학생 수",
        "5일 동안 매일 오전 9시에 잰 교실의 온도",
        "학교 도서관에 있는 동화책, 과학책, 만화책의 수",
        "운동회 반별 이어달리기 점수"
      ],
      answer: 1,
      hint: "꺾은선그래프는 ‘시간이 지남에 따라 계속 변하는 모습’을 보여줄 때 가장 좋아요!",
      explanation: "정답이에요! 교실의 온도는 시간이 지나면서 계속 변하므로 꺾은선그래프로 나타내면 변화를 한눈에 볼 수 있어요."
    },
    {
      id: "q2",
      type: "line-graph",
      chartTitle: "날짜별 새싹의 키",
      helperChip: "💡 점을 톡! 누르면 눈금 보조선이 생겨요",
      question: "그래프를 보고, 4일째 새싹의 키는 몇 cm인지 찾아보세요.",
      graph: {
        xLabel: "날짜",
        yUnit: "cm",
        labels: ["1일", "2일", "3일", "4일", "5일"],
        values: [4, 6, 8, 11, 14],
        yMin: 0,
        yMax: 15,
        gridStep: 1,
        majorEvery: 5,
        waveStart: null
      },
      choices: ["9 cm", "10 cm", "11 cm", "12 cm"],
      answer: 2,
      highlightPointOnSolve: 3,
      hint: "0에서 5까지 5칸이므로 세로 눈금 한 칸은 1cm예요. ‘4일’ 위의 점을 톡 눌러 왼쪽 눈금을 따라가 보세요!",
      explanation: "정답이에요! 세로 눈금 한 칸이 1cm이므로, 10cm에서 위로 1칸 더 올라간 11cm입니다."
    },
    {
      id: "q3",
      type: "line-graph",
      chartTitle: "요일별 강낭콩의 키",
      helperChip: "💡 선분이 가장 가파르게 올라간 곳을 찾아보세요",
      question: "강낭콩의 키가 하루 동안 가장 많이 자란 때는 언제와 언제 사이인가요?",
      graph: {
        xLabel: "요일",
        yUnit: "cm",
        labels: ["월", "화", "수", "목", "금"],
        values: [6, 8, 10, 16, 18],
        yMin: 0,
        yMax: 20,
        gridStep: 2,
        majorEvery: 5,
        waveStart: null
      },
      choices: [
        "월요일과 화요일 사이",
        "화요일과 수요일 사이",
        "수요일과 목요일 사이",
        "목요일과 금요일 사이"
      ],
      answer: 2,
      highlightSegmentOnSolve: [2, 3],
      hint: "꺾은선그래프에서는 선분이 ‘가장 급하게(가파르게) 기울어진 구간’이 변화가 가장 큰 곳이에요!",
      explanation: "정답이에요! 수요일(10cm)에서 목요일(16cm) 사이에 6cm나 자라서 선분이 가장 가파르게 올라갔어요."
    },
    {
      id: "q4",
      type: "line-graph",
      chartTitle: "어느 날의 시각별 기온",
      helperChip: "💡 물음표(?) 위치를 따라 왼쪽 눈금을 읽어 보세요",
      question: "오후 1시와 오후 3시의 기온을 보고, 조사하지 않은 ‘오후 2시’의 기온은 약 몇 ℃였을지 어림해 보세요.",
      graph: {
        xLabel: "시각",
        yUnit: "℃",
        labels: ["오전 9시", "오전 11시", "오후 1시", "오후 3시", "오후 5시"],
        values: [14, 18, 20, 24, 22],
        yMin: 0,
        yMax: 30,
        gridStep: 2,
        majorEvery: 5,
        waveStart: null,
        midpointMarker: {
          fromIdx: 2,
          toIdx: 3,
          label: "오후 2시(?)",
          expectedValue: 22
        }
      },
      choices: ["18 ℃", "20 ℃", "22 ℃", "26 ℃"],
      answer: 2,
      revealMidpointOnSolve: true,
      hint: "오후 2시는 오후 1시(20℃)와 오후 3시(24℃)의 딱 가운데예요. 선분의 한가운데 높이를 세로 눈금과 맞춰 보세요!",
      explanation: "정답이에요! 오후 1시(20℃)와 오후 3시(24℃)를 이은 선분의 가운데 높이가 22℃이므로, 오후 2시는 약 22℃로 어림할 수 있어요."
    },
    {
      id: "q5",
      type: "line-graph",
      chartTitle: "우리 동네 월별 강수량",
      helperChip: "💡 0에서 50까지 몇 칸인지 먼저 세어 보세요",
      question: "이 그래프에서 세로 눈금 한 칸은 몇 mm이고, 6월의 강수량은 몇 mm인가요?",
      graph: {
        xLabel: "월",
        yUnit: "mm",
        labels: ["3월", "4월", "5월", "6월", "7월"],
        values: [40, 60, 80, 120, 140],
        yMin: 0,
        yMax: 150,
        gridStep: 10,
        majorEvery: 5,
        waveStart: null
      },
      choices: [
        "한 칸: 5mm, 6월: 110mm",
        "한 칸: 10mm, 6월: 120mm",
        "한 칸: 10mm, 6월: 130mm",
        "한 칸: 20mm, 6월: 140mm"
      ],
      answer: 1,
      highlightPointOnSolve: 3,
      hint: "0부터 50까지 5칸으로 나누어져 있어요. 50 ÷ 5를 계산하면 한 칸의 크기를 알 수 있어요!",
      explanation: "정답이에요! 50을 5칸으로 나누면 한 칸은 10mm이고, 6월은 100에서 위로 2칸 올라간 120mm예요."
    }
  ],

  // 미션 2: 물결선 실험 데이터 & 확인 문제
  mission2: {
    graphOff: {
      xLabel: "월",
      yUnit: "cm",
      labels: ["3월", "4월", "5월", "6월", "7월"],
      values: [136, 137, 139, 140, 142],
      yMin: 0,
      yMax: 150,
      gridStep: 10,
      majorEvery: 5,
      waveStart: null
    },
    graphOn: {
      xLabel: "월",
      yUnit: "cm",
      labels: ["3월", "4월", "5월", "6월", "7월"],
      values: [136, 137, 139, 140, 142],
      yMin: 0,
      yMax: 145,
      gridStep: 1,
      majorEvery: 5,
      waveStart: 135
    },
    questions: [
      {
        id: "w1",
        choices: [
          "그래프를 알록달록 예쁘게 꾸미기 위해서",
          "필요 없는 부분을 줄여 변화하는 모습을 뚜렷하게 보기 위해서",
          "세로 눈금의 숫자를 더 크게 바꾸기 위해서"
        ],
        answer: 1,
        explanation: "맞아요! 자료가 없는 아랫부분을 물결선으로 줄이면 작은 변화도 훨씬 뚜렷하게 볼 수 있어요."
      },
      {
        id: "w2",
        choices: [
          "1월~5월 강수량: 10mm, 40mm, 80mm, 120mm, 160mm",
          "월~금 교실 온도: 22℃, 23℃, 25℃, 24℃, 26℃",
          "1일~5일 새싹 키: 1cm, 3cm, 6cm, 9cm, 12cm"
        ],
        answer: 1,
        explanation: "정확해요! 교실 온도는 22℃~26℃ 사이에 모여 있고 0~20℃ 구간이 비어 있어 물결선을 쓰기에 딱 알맞아요."
      }
    ]
  },

  // 미션 3: 직접 그래프 그리기 (2개 실습)
  mission3: [
    {
      id: "draw1",
      badge: "실습 1 / 2 · 기본",
      title: "날짜별 방울토마토 줄기의 키",
      xTitle: "날짜",
      yTitle: "키",
      yUnit: "cm",
      labels: ["1일", "4일", "7일", "10일", "13일"],
      values: [4, 6, 10, 12, 16],
      requiresWaveActivation: false,
      scaleOptions: [1, 2, 5],
      correctScale: 2,
      instruction: "표를 보고 각 날짜의 세로줄에서 알맞은 높이의 모눈 교차점을 <strong>톡!</strong> 눌러 점을 찍어 보세요.",
      graph: {
        xLabel: "날짜",
        yUnit: "cm",
        labels: ["1일", "4일", "7일", "10일", "13일"],
        yMin: 0,
        yMax: 20,
        gridStep: 2,
        majorEvery: 5,
        waveStart: null
      }
    },
    {
      id: "draw2",
      badge: "실습 2 / 2 · 물결선 활용",
      title: "시각별 운동장 기온 변화",
      xTitle: "시각",
      yTitle: "기온",
      yUnit: "℃",
      labels: ["오전 10시", "낮 12시", "오후 2시", "오후 4시", "오후 6시"],
      values: [22, 25, 28, 26, 23],
      requiresWaveActivation: true,
      scaleOptions: [1, 2, 5],
      correctScale: 1,
      instruction: "물결선으로 0~20℃를 줄였어요! 이제 20℃부터 <strong>한 칸에 1℃</strong>씩 세어서 표의 기온을 점으로 찍어 보세요.",
      graphBeforeWave: {
        xLabel: "시각",
        yUnit: "℃",
        labels: ["오전 10시", "낮 12시", "오후 2시", "오후 4시", "오후 6시"],
        yMin: 0,
        yMax: 30,
        gridStep: 2,
        majorEvery: 5,
        waveStart: null
      },
      graph: {
        xLabel: "시각",
        yUnit: "℃",
        labels: ["오전 10시", "낮 12시", "오후 2시", "오후 4시", "오후 6시"],
        yMin: 0,
        yMax: 30,
        gridStep: 1,
        majorEvery: 5,
        waveStart: 20
      }
    }
  ]
};
