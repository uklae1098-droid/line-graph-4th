/* =========================================
   초등 4학년 꺾은선그래프 탐험대 - 메인 앱 로직
   ========================================= */

(function () {
  // ---------------- 앱 상태 ----------------
  function createInitialState() {
    return {
      activeTab: "mission1",
      // 미션 1
      quizIdx: 0,
      quizSolved: APP_DATA.mission1.map(() => false),
      quizSelectedInspect: null,
      quizShowHint: false,
      // 미션 2
      waveOn: false,
      waveExperimentDone: false,
      waveInspectIdx: null,
      waveQuizSolved: [false, false],
      // 미션 3
      drawIdx: 0,
      drawStates: APP_DATA.mission3.map((p) => ({
        waveEnabled: !p.requiresWaveActivation,
        scaleSolved: false,
        userPoints: p.labels.map(() => null),
        pointStatuses: p.labels.map(() => null),
        activeGuideCol: null,
        solved: false
      })),
      // 완료 시각
      completedAt: null
    };
  }

  let state = createInitialState();

  // ---------------- DOM 참조 ----------------
  const navPills = document.querySelectorAll(".nav-pill");
  const tabPanels = document.querySelectorAll(".tab-panel");

  // ---------------- 완료 여부 계산 ----------------
  function isMission1Done() {
    return state.quizSolved.every(Boolean);
  }

  function isMission2Done() {
    return state.waveExperimentDone && state.waveQuizSolved.every(Boolean);
  }

  function isMission3Done() {
    return state.drawStates.every((d) => d.solved);
  }

  function isAllDone() {
    return isMission1Done() && isMission2Done() && isMission3Done();
  }

  function checkAllCompletedTimestamp() {
    if (isAllDone() && !state.completedAt) {
      const now = new Date();
      const hours = now.getHours();
      const mins = String(now.getMinutes()).padStart(2, "0");
      const ampm = hours < 12 ? "오전" : "오후";
      const h12 = hours % 12 === 0 ? 12 : hours % 12;
      state.completedAt = `${ampm} ${h12}:${mins} 완료`;
    }
  }

  // ---------------- 상단 진행률 & 탭 업데이트 ----------------
  function updateHeaderProgress() {
    checkAllCompletedTimestamp();

    const m1Count = state.quizSolved.filter(Boolean).length;
    const m1Total = APP_DATA.mission1.length;
    const m1Done = isMission1Done();

    const m2Count =
      (state.waveExperimentDone ? 1 : 0) +
      state.waveQuizSolved.filter(Boolean).length;
    const m2Done = isMission2Done();

    const m3Count = state.drawStates.filter((d) => d.solved).length;
    const m3Total = APP_DATA.mission3.length;
    const m3Done = isMission3Done();

    const s1 = document.getElementById("status-mission1");
    const s2 = document.getElementById("status-mission2");
    const s3 = document.getElementById("status-mission3");

    s1.textContent = m1Done ? "완료 ✓" : `${m1Count}/${m1Total}`;
    s2.textContent = m2Done
      ? "완료 ✓"
      : m2Count === 0
      ? "도전 전"
      : `${m2Count}/3`;
    s3.textContent = m3Done ? "완료 ✓" : `${m3Count}/${m3Total}`;

    document.getElementById("nav-mission1").classList.toggle("done", m1Done);
    document.getElementById("nav-mission2").classList.toggle("done", m2Done);
    document.getElementById("nav-mission3").classList.toggle("done", m3Done);

    const allDone = isAllDone();
    document.getElementById("nav-complete").classList.toggle("ready", allDone);

    // 세부 단위 기준 진행률 계산 (5 + 3 + 2 = 10 단계)
    const totalSteps = m1Total + 3 + m3Total;
    const doneSteps = m1Count + m2Count + m3Count;
    const pct = Math.round((doneSteps / totalSteps) * 100);
    const doneMissions = (m1Done ? 1 : 0) + (m2Done ? 1 : 0) + (m3Done ? 1 : 0);

    document.getElementById("overall-progress-fill").style.width = `${pct}%`;
    document.getElementById("overall-progress-text").textContent = allDone
      ? "🎉 100% 완료! 완료 확인 탭에서 도장을 확인하세요"
      : `전체 진행률 ${pct}% (${doneMissions} / 3 미션 완료)`;
  }

  function switchTab(tabName) {
    state.activeTab = tabName;
    navPills.forEach((p) => {
      p.classList.toggle("active", p.dataset.tab === tabName);
    });
    tabPanels.forEach((panel) => {
      panel.classList.toggle("active", panel.id === `panel-${tabName}`);
    });

    if (tabName === "mission1") renderMission1();
    if (tabName === "mission2") renderMission2();
    if (tabName === "mission3") renderMission3();
    if (tabName === "complete") renderCompleteScreen();
  }

  // ==========================================================
  // 미션 1: 개념 퀴즈 렌더링 & 인터랙션
  // ==========================================================
  function renderMission1() {
    const q = APP_DATA.mission1[state.quizIdx];
    const solved = state.quizSolved[state.quizIdx];

    // 상단 문제 번호 점
    const dotsWrap = document.getElementById("quiz-dots");
    dotsWrap.innerHTML = "";
    APP_DATA.mission1.forEach((_, idx) => {
      const btn = document.createElement("button");
      btn.className = "step-dot";
      if (idx === state.quizIdx) btn.classList.add("active");
      if (state.quizSolved[idx]) btn.classList.add("solved");
      btn.textContent = state.quizSolved[idx] ? "✓" : String(idx + 1);
      btn.setAttribute("aria-label", `${idx + 1}번 문제`);
      btn.addEventListener("click", () => {
        state.quizIdx = idx;
        state.quizSelectedInspect = null;
        state.quizShowHint = false;
        renderMission1();
      });
      dotsWrap.appendChild(btn);
    });

    // 좌측 시각화
    document.getElementById("quiz-chart-title").textContent = q.chartTitle;
    document.getElementById("quiz-helper-chip").textContent = q.helperChip;
    const stage = document.getElementById("quiz-svg-stage");
    stage.innerHTML = "";

    if (q.type === "concept-compare") {
      stage.appendChild(GraphRenderer.createConceptCompareView());
    } else {
      const svg = GraphRenderer.createLineGraph(q.graph, {
        interactiveInspect: true,
        selectedInspectIdx: state.quizSelectedInspect,
        onInspectPoint: (ptIdx) => {
          state.quizSelectedInspect =
            state.quizSelectedInspect === ptIdx ? null : ptIdx;
          renderMission1();
        },
        highlightPointIdx: solved && q.highlightPointOnSolve !== undefined ? q.highlightPointOnSolve : null,
        highlightSegment: solved && q.highlightSegmentOnSolve ? q.highlightSegmentOnSolve : null,
        revealMidpoint: solved && Boolean(q.revealMidpointOnSolve)
      });
      stage.appendChild(svg);
    }

    // 우측 문제 & 보기
    document.getElementById("quiz-q-num").textContent = `문제 ${state.quizIdx + 1} / ${APP_DATA.mission1.length}`;
    document.getElementById("quiz-q-text").textContent = q.question;

    const choicesWrap = document.getElementById("quiz-choices");
    choicesWrap.innerHTML = "";
    const nums = ["①", "②", "③", "④"];

    q.choices.forEach((choiceText, cIdx) => {
      const btn = document.createElement("button");
      btn.className = "choice-btn";
      if (solved && cIdx === q.answer) {
        btn.classList.add("correct");
      }
      if (solved) {
        btn.disabled = true;
      }

      btn.innerHTML = `<span class="choice-num">${nums[cIdx]}</span><span>${choiceText}</span>`;
      btn.addEventListener("click", () => handleMission1Choice(cIdx, btn));
      choicesWrap.appendChild(btn);
    });

    // 피드백 / 힌트 박스
    const fb = document.getElementById("quiz-feedback");
    if (solved) {
      fb.className = "feedback-box success";
      fb.textContent = `🎉 ${q.explanation}`;
    } else if (state.quizShowHint) {
      fb.className = "feedback-box hint";
      fb.textContent = `💡 힌트: ${q.hint}`;
    } else {
      fb.className = "feedback-box hidden";
      fb.textContent = "";
    }

    // 하단 버튼
    const hintBtn = document.getElementById("quiz-hint-btn");
    hintBtn.classList.toggle("hidden", solved);

    const prevBtn = document.getElementById("quiz-prev-btn");
    prevBtn.classList.toggle("hidden", state.quizIdx === 0);

    const nextBtn = document.getElementById("quiz-next-btn");
    if (solved) {
      nextBtn.classList.remove("hidden");
      if (state.quizIdx < APP_DATA.mission1.length - 1) {
        nextBtn.textContent = "다음 문제 →";
      } else if (!isMission2Done()) {
        nextBtn.textContent = "미션 2(물결선 실험)로 가기 →";
      } else if (isAllDone()) {
        nextBtn.textContent = "🏆 완료 확인하러 가기 →";
      } else {
        nextBtn.textContent = "미션 3(직접 그리기)로 가기 →";
      }
    } else {
      nextBtn.classList.add("hidden");
    }

    updateHeaderProgress();
  }

  function handleMission1Choice(cIdx, btnEl) {
    const q = APP_DATA.mission1[state.quizIdx];
    const fb = document.getElementById("quiz-feedback");

    if (cIdx === q.answer) {
      state.quizSolved[state.quizIdx] = true;
      state.quizShowHint = false;
      state.quizSelectedInspect = null;
      renderMission1();
    } else {
      btnEl.classList.add("wrong");
      fb.className = "feedback-box error";
      fb.textContent = `아쉬워요! 다시 한 번 생각해 볼까요? (힌트: ${q.hint})`;
    }
  }

  // ==========================================================
  // 미션 2: 물결선 실험실 렌더링 & 인터랙션
  // ==========================================================
  function renderMission2() {
    const btnOff = document.getElementById("btn-wave-off");
    const btnOn = document.getElementById("btn-wave-on");
    btnOff.classList.toggle("active", !state.waveOn);
    btnOn.classList.toggle("active", state.waveOn);

    // 그래프 렌더링
    const stage = document.getElementById("wave-svg-stage");
    stage.innerHTML = "";
    const graphCfg = state.waveOn ? APP_DATA.mission2.graphOn : APP_DATA.mission2.graphOff;
    const svg = GraphRenderer.createLineGraph(graphCfg, {
      interactiveInspect: true,
      selectedInspectIdx: state.waveInspectIdx,
      onInspectPoint: (ptIdx) => {
        state.waveInspectIdx = state.waveInspectIdx === ptIdx ? null : ptIdx;
        renderMission2();
      },
      highlightEmptyZone: !state.waveOn
    });
    stage.appendChild(svg);

    // 비교 설명 배너
    const banner = document.getElementById("wave-compare-banner");
    const bannerText = document.getElementById("wave-compare-text");
    if (state.waveOn) {
      banner.classList.add("on-mode");
      banner.querySelector(".banner-emoji").textContent = "✨";
      bannerText.innerHTML =
        "<strong>물결선 ON!</strong> 필요 없는 0~135cm 구간을 물결선으로 줄였더니, <strong>세로 눈금 한 칸이 1cm</strong>가 되어 매달 키가 얼마나 자랐는지 한눈에 뚜렷하게 보여요!";
    } else {
      banner.classList.remove("on-mode");
      banner.querySelector(".banner-emoji").textContent = "🧐";
      bannerText.innerHTML =
        "지금은 <strong>0cm부터</strong> 그려져 있어서 아래쪽이 텅 비어 있고, 선이 납작해서 변화가 잘 안 보여요. <strong>‘~ 물결선 켜기’</strong>를 눌러 비교해 보세요!";
    }

    // 상단 실험 배지 & 잠금 해제
    const expBadge = document.getElementById("wave-exp-badge");
    const lockNotice = document.getElementById("wave-lock-notice");
    const qWrap = document.getElementById("wave-questions-wrap");

    if (state.waveExperimentDone) {
      expBadge.textContent = isMission2Done()
        ? "미션 2 완료! ✓"
        : "물결선 비교 완료! 아래 2문제를 풀어 보세요";
      expBadge.classList.toggle("done", isMission2Done());
      lockNotice.classList.add("hidden");
      qWrap.classList.remove("locked");
    } else {
      expBadge.textContent = "1단계: ‘~ 물결선 켜기’ 버튼 눌러보기";
      expBadge.classList.remove("done");
      lockNotice.classList.remove("hidden");
      qWrap.classList.add("locked");
    }

    // 확인 문제 2개 렌더링
    const solvedCount = state.waveQuizSolved.filter(Boolean).length;
    document.getElementById("wave-quiz-progress").textContent = `${solvedCount} / 2 완료`;

    APP_DATA.mission2.questions.forEach((wq, qIndex) => {
      const choicesEl = document.getElementById(`wave-q${qIndex + 1}-choices`);
      const fbEl = document.getElementById(`wave-q${qIndex + 1}-feedback`);
      const solved = state.waveQuizSolved[qIndex];
      const nums = ["①", "②", "③"];

      choicesEl.innerHTML = "";
      wq.choices.forEach((text, cIdx) => {
        const btn = document.createElement("button");
        btn.className = "choice-btn";
        if (solved && cIdx === wq.answer) btn.classList.add("correct");
        if (solved) btn.disabled = true;
        btn.innerHTML = `<span class="choice-num">${nums[cIdx]}</span><span>${text}</span>`;
        btn.addEventListener("click", () => {
          if (cIdx === wq.answer) {
            state.waveQuizSolved[qIndex] = true;
            renderMission2();
          } else {
            btn.classList.add("wrong");
            fbEl.className = "feedback-box compact error";
            fbEl.textContent =
              qIndex === 0
                ? "다시 생각해 볼까요? 왼쪽 그래프에서 물결선을 켰을 때 어떤 점이 달라졌나요?"
                : "0부터 숫자가 골고루 퍼진 자료는 물결선이 필요 없어요. 큰 숫자 근처에 모여 있는 자료를 찾아보세요!";
          }
        });
        choicesEl.appendChild(btn);
      });

      if (solved) {
        fbEl.className = "feedback-box compact success";
        fbEl.textContent = `🎉 ${wq.explanation}`;
      } else if (!fbEl.classList.contains("error")) {
        fbEl.className = "feedback-box compact hidden";
      }
    });

    // 미션 3 이동 버튼
    const nextBtn = document.getElementById("wave-to-mission3-btn");
    if (isMission2Done()) {
      nextBtn.classList.remove("hidden");
      nextBtn.textContent = isAllDone()
        ? "🏆 완료 확인하러 가기 →"
        : "미션 3(직접 그리기)로 가기 →";
    } else {
      nextBtn.classList.add("hidden");
    }

    updateHeaderProgress();
  }

  // ==========================================================
  // 미션 3: 직접 그래프 만들어보기
  // ==========================================================
  function renderMission3() {
    const p = APP_DATA.mission3[state.drawIdx];
    const ds = state.drawStates[state.drawIdx];

    // 상단 실습 탭
    APP_DATA.mission3.forEach((_, idx) => {
      const tab = document.getElementById(`draw-tab-${idx}`);
      const done = state.drawStates[idx].solved;
      tab.classList.toggle("active", idx === state.drawIdx);
      tab.classList.toggle("done", done);
      tab.textContent =
        idx === 0
          ? `실습 1: 기본 그래프${done ? " ✓" : ""}`
          : `실습 2: 물결선 그래프${done ? " ✓" : ""}`;
    });

    document.getElementById("draw-problem-badge").textContent = p.badge;
    document.getElementById("draw-problem-title").textContent = p.title;
    document.getElementById("draw-canvas-title").textContent = p.title;

    // 주어진 자료 표 생성
    const tableWrap = document.getElementById("draw-data-table");
    const headerCells = p.labels.map((lbl) => `<th>${lbl}</th>`).join("");
    const valueCells = p.values
      .map((val, i) => {
        const cls = ["val-cell"];
        if (ds.pointStatuses[i] === "correct") cls.push("cell-correct");
        else if (ds.pointStatuses[i] === "wrong") cls.push("cell-wrong");
        else if (ds.userPoints[i] !== null) cls.push("plotted");
        return `<td class="${cls.join(" ")}">${val}</td>`;
      })
      .join("");

    tableWrap.innerHTML = `
      <table class="textbook-table">
        <thead>
          <tr>
            <th>${p.xTitle}</th>
            ${headerCells}
          </tr>
        </thead>
        <tbody>
          <tr>
            <td class="row-head">${p.yTitle} (${p.yUnit})</td>
            ${valueCells}
          </tr>
        </tbody>
      </table>
    `;

    // 물결선 활성화 단계 (실습 2에서 아직 물결선 안 켰을 때)
    const waveStepBox = document.getElementById("draw-wave-step");
    const instrBox = document.getElementById("draw-instruction-box");
    const scaleBox = document.getElementById("draw-scale-check");
    const needWaveClick = p.requiresWaveActivation && !ds.waveEnabled;

    if (needWaveClick) {
      waveStepBox.classList.remove("hidden");
      instrBox.classList.add("hidden");
      scaleBox.classList.add("hidden");
    } else {
      waveStepBox.classList.add("hidden");
      instrBox.classList.remove("hidden");
      instrBox.innerHTML = `✏️ ${p.instruction}`;
      scaleBox.classList.remove("hidden");
    }

    // 세로 눈금 한 칸 확인 칩
    const scaleLabel = document.getElementById("scale-check-label");
    scaleLabel.textContent = ds.scaleSolved
      ? `✅ 맞아요! 세로 눈금 한 칸은 ${p.correctScale}${p.yUnit}예요.`
      : `👀 잠깐 확인! 이 모눈종이에서 세로 눈금 한 칸은 몇 ${p.yUnit}일까요?`;

    const scaleOpts = document.getElementById("scale-options");
    scaleOpts.innerHTML = "";
    p.scaleOptions.forEach((optVal) => {
      const chip = document.createElement("button");
      chip.className = "scale-chip";
      chip.textContent = `${optVal}${p.yUnit}`;
      if (ds.scaleSolved && optVal === p.correctScale) {
        chip.classList.add("correct");
      }
      if (ds.scaleSolved) chip.disabled = true;

      chip.addEventListener("click", () => {
        if (optVal === p.correctScale) {
          ds.scaleSolved = true;
          renderMission3();
        } else {
          chip.classList.add("wrong");
        }
      });
      scaleOpts.appendChild(chip);
    });

    // 찍은 점 개수 칩
    const plottedCount = ds.userPoints.filter((v) => v !== null).length;
    document.getElementById("draw-progress-chip").textContent = ds.solved
      ? "🎉 완성!"
      : `찍은 점: ${plottedCount} / ${p.labels.length}`;

    // 인터랙티브 SVG 모눈종이 렌더링
    const stage = document.getElementById("draw-svg-stage");
    stage.innerHTML = "";
    const graphConfig = needWaveClick ? p.graphBeforeWave : p.graph;

    const svg = GraphRenderer.createLineGraph(graphConfig, {
      plottingMode: true,
      plottingLocked: needWaveClick,
      userPoints: ds.userPoints,
      pointStatuses: ds.pointStatuses,
      activeGuideCol: ds.activeGuideCol,
      onPlotPoint: (colIdx, val) => {
        if (ds.solved) return;
        ds.userPoints[colIdx] = val;
        ds.pointStatuses[colIdx] = null; // 수정 시 이전 오답 표시 해제
        ds.activeGuideCol = colIdx;
        // 피드백 숨김 (다시 채점 유도)
        const fb = document.getElementById("draw-feedback");
        fb.className = "feedback-box hidden";
        renderMission3();
      }
    });
    stage.appendChild(svg);

    // 버튼 상태
    const resetBtn = document.getElementById("draw-reset-btn");
    const checkBtn = document.getElementById("draw-check-btn");
    const nextBtn = document.getElementById("draw-next-btn");

    resetBtn.disabled = needWaveClick || ds.solved;
    checkBtn.classList.toggle("hidden", ds.solved);
    checkBtn.disabled = needWaveClick;

    if (ds.solved) {
      nextBtn.classList.remove("hidden");
      if (state.drawIdx === 0 && !state.drawStates[1].solved) {
        nextBtn.textContent = "실습 2(물결선 그래프)로 가기 →";
      } else if (isAllDone()) {
        nextBtn.textContent = "🏆 모두 완료! 완료 도장 보러 가기 →";
      } else {
        nextBtn.textContent = "완료 확인 화면으로 →";
      }
    } else {
      nextBtn.classList.add("hidden");
    }

    // 이미 완료된 실습 피드백 유지
    const fb = document.getElementById("draw-feedback");
    if (ds.solved) {
      fb.className = "feedback-box success";
      fb.textContent =
        state.drawIdx === 0
          ? "🎉 완벽해요! 표의 값을 모두 정확하게 점으로 찍어 꺾은선그래프를 완성했어요!"
          : "🎉 대단해요! 물결선까지 활용해서 시각별 기온 꺾은선그래프를 멋지게 완성했어요!";
    }

    updateHeaderProgress();
  }

  function handleCheckDrawing() {
    const p = APP_DATA.mission3[state.drawIdx];
    const ds = state.drawStates[state.drawIdx];
    const fb = document.getElementById("draw-feedback");

    // 1) 빈 열이 있는지 확인
    const missingLabels = [];
    p.labels.forEach((lbl, idx) => {
      if (ds.userPoints[idx] === null) missingLabels.push(lbl);
    });

    if (missingLabels.length > 0) {
      fb.className = "feedback-box hint";
      fb.textContent = `아직 점을 찍지 않은 곳이 있어요! (${missingLabels.join(", ")}) 모두 찍은 뒤 채점해 보세요.`;
      return;
    }

    // 2) 정답 비교
    let firstWrongIdx = -1;
    let correctCount = 0;

    p.values.forEach((targetVal, idx) => {
      if (ds.userPoints[idx] === targetVal) {
        ds.pointStatuses[idx] = "correct";
        correctCount++;
      } else {
        ds.pointStatuses[idx] = "wrong";
        if (firstWrongIdx === -1) firstWrongIdx = idx;
      }
    });

    ds.activeGuideCol = null;

    if (correctCount === p.values.length) {
      ds.solved = true;
      ds.scaleSolved = true;
      renderMission3();
    } else {
      const wrongLabel = p.labels[firstWrongIdx];
      const wrongTarget = p.values[firstWrongIdx];
      renderMission3();
      fb.className = "feedback-box error";
      fb.textContent = `조금만 고치면 돼요! 빨간색(✗) 점을 다시 찍어 보세요. 예: ‘${wrongLabel}’의 값은 ${wrongTarget}${p.yUnit}이고, 세로 눈금 한 칸은 ${p.correctScale}${p.yUnit}예요.`;
    }
  }

  // ==========================================================
  // 완료 확인 화면
  // ==========================================================
  function renderCompleteScreen() {
    updateHeaderProgress();

    const incompleteView = document.getElementById("incomplete-view");
    const certView = document.getElementById("certificate-view");

    if (isAllDone()) {
      incompleteView.classList.add("hidden");
      certView.classList.remove("hidden");

      const summaryGrid = document.getElementById("cert-summary-grid");
      summaryGrid.innerHTML = `
        <div class="cert-badge-box">
          <div class="cb-icon">💡</div>
          <div class="cb-title">1. 개념 퀴즈</div>
          <div class="cb-detail">5 / 5 문제 완료 ✓</div>
        </div>
        <div class="cert-badge-box">
          <div class="cb-icon">〰️</div>
          <div class="cb-title">2. 물결선 실험</div>
          <div class="cb-detail">체험 & 확인 완료 ✓</div>
        </div>
        <div class="cert-badge-box">
          <div class="cb-icon">✏️</div>
          <div class="cb-title">3. 직접 그리기</div>
          <div class="cb-detail">2 / 2 그래프 완성 ✓</div>
        </div>
      `;

      document.getElementById("cert-time").textContent = `🕒 ${state.completedAt || "완료됨"}`;
    } else {
      certView.classList.add("hidden");
      incompleteView.classList.remove("hidden");

      const m1Done = isMission1Done();
      const m2Done = isMission2Done();
      const m3Done = isMission3Done();

      const items = [
        {
          tab: "mission1",
          title: "1. 개념 퀴즈",
          done: m1Done,
          stateText: m1Done
            ? "5 / 5 완료 ✓"
            : `${state.quizSolved.filter(Boolean).length} / 5 문제 완료`
        },
        {
          tab: "mission2",
          title: "2. 물결선 실험",
          done: m2Done,
          stateText: m2Done
            ? "실험 & 문제 완료 ✓"
            : state.waveExperimentDone
            ? `확인 문제 ${state.waveQuizSolved.filter(Boolean).length} / 2 완료`
            : "아직 실험 전"
        },
        {
          tab: "mission3",
          title: "3. 직접 그리기",
          done: m3Done,
          stateText: m3Done
            ? "2 / 2 완성 ✓"
            : `${state.drawStates.filter((d) => d.solved).length} / 2 실습 완성`
        }
      ];

      const listEl = document.getElementById("incomplete-checklist");
      listEl.innerHTML = "";
      items.forEach((item) => {
        const card = document.createElement("div");
        card.className = `check-item-card${item.done ? " done" : ""}`;
        card.innerHTML = `
          <div>
            <div class="check-item-title">${item.done ? "✅" : "⬜"} ${item.title}</div>
            <div class="check-item-state">${item.stateText}</div>
          </div>
          <button class="btn ${item.done ? "btn-ghost" : "btn-primary"}">${item.done ? "다시 보기" : "이어서 풀기 →"}</button>
        `;
        card.querySelector("button").addEventListener("click", () => switchTab(item.tab));
        listEl.appendChild(card);
      });
    }
  }

  // ---------------- 이벤트 바인딩 ----------------
  navPills.forEach((pill) => {
    pill.addEventListener("click", () => switchTab(pill.dataset.tab));
  });

  // 미션 1 버튼
  document.getElementById("quiz-hint-btn").addEventListener("click", () => {
    state.quizShowHint = true;
    renderMission1();
  });

  document.getElementById("quiz-prev-btn").addEventListener("click", () => {
    if (state.quizIdx > 0) {
      state.quizIdx--;
      state.quizSelectedInspect = null;
      state.quizShowHint = false;
      renderMission1();
    }
  });

  document.getElementById("quiz-next-btn").addEventListener("click", () => {
    if (state.quizIdx < APP_DATA.mission1.length - 1) {
      state.quizIdx++;
      state.quizSelectedInspect = null;
      state.quizShowHint = false;
      renderMission1();
    } else if (!isMission2Done()) {
      switchTab("mission2");
    } else if (isAllDone()) {
      switchTab("complete");
    } else {
      switchTab("mission3");
    }
  });

  // 미션 2 버튼
  document.getElementById("btn-wave-off").addEventListener("click", () => {
    state.waveOn = false;
    state.waveInspectIdx = null;
    renderMission2();
  });

  document.getElementById("btn-wave-on").addEventListener("click", () => {
    state.waveOn = true;
    state.waveExperimentDone = true;
    state.waveInspectIdx = null;
    renderMission2();
  });

  document.getElementById("wave-to-mission3-btn").addEventListener("click", () => {
    if (isAllDone()) switchTab("complete");
    else switchTab("mission3");
  });

  // 미션 3 버튼
  document.querySelectorAll(".draw-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      state.drawIdx = Number(tab.dataset.drawIdx);
      document.getElementById("draw-feedback").className = "feedback-box hidden";
      renderMission3();
    });
  });

  document.getElementById("draw-enable-wave-btn").addEventListener("click", () => {
    const ds = state.drawStates[state.drawIdx];
    ds.waveEnabled = true;
    renderMission3();
  });

  document.getElementById("draw-reset-btn").addEventListener("click", () => {
    const p = APP_DATA.mission3[state.drawIdx];
    const ds = state.drawStates[state.drawIdx];
    ds.userPoints = p.labels.map(() => null);
    ds.pointStatuses = p.labels.map(() => null);
    ds.activeGuideCol = null;
    document.getElementById("draw-feedback").className = "feedback-box hidden";
    renderMission3();
  });

  document.getElementById("draw-check-btn").addEventListener("click", handleCheckDrawing);

  document.getElementById("draw-next-btn").addEventListener("click", () => {
    if (state.drawIdx === 0 && !state.drawStates[1].solved) {
      state.drawIdx = 1;
      document.getElementById("draw-feedback").className = "feedback-box hidden";
      renderMission3();
    } else {
      switchTab("complete");
    }
  });

  // 처음부터 다시 풀기
  document.getElementById("restart-all-btn").addEventListener("click", () => {
    state = createInitialState();
    const nameInput = document.getElementById("student-name-input");
    if (nameInput) nameInput.value = "";
    ["wave-q1-feedback", "wave-q2-feedback", "draw-feedback"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.className = "feedback-box hidden";
        el.textContent = "";
      }
    });
    switchTab("mission1");
  });

  // 초기 렌더링
  renderMission1();
})();
