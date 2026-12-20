/* =========================================
   초등 4학년 교과서식 SVG 꺾은선그래프 엔진
   - 5칸마다 굵은 모눈선 (수학 교과서 스타일)
   - 교과서식 이중 물결선(생략 기호)
   - 점 클릭 보조선 / 구간 강조 / 사잇값 표시
   - 태블릿 터치 친화적 점 찍기 인터랙션
   ========================================= */

const GraphRenderer = (() => {
  const SVG_NS = "http://www.w3.org/2000/svg";

  function el(tag, attrs = {}, text = null) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      node.setAttribute(k, String(v));
    }
    if (text !== null) node.textContent = text;
    return node;
  }

  /**
   * 교과서식 꺾은선그래프 SVG 생성
   * @param {Object} config - 그래프 설정 (labels, values, yMin, yMax, gridStep, majorEvery, waveStart 등)
   * @param {Object} options - 인터랙션/강조 옵션
   */
  function createLineGraph(config, options = {}) {
    const {
      labels,
      values = [],
      yMin = 0,
      yMax,
      gridStep,
      majorEvery = 5,
      waveStart = null,
      xLabel = "",
      yUnit = "",
      midpointMarker = null
    } = config;

    const {
      interactiveInspect = false, // 미션 1, 2: 점 탭하면 보조선 표시
      selectedInspectIdx = null,
      onInspectPoint = null,
      highlightPointIdx = null,
      highlightSegment = null, // [fromIdx, toIdx]
      revealMidpoint = false,
      // 미션 3: 직접 점 찍기 모드
      plottingMode = false,
      plottingLocked = false,
      userPoints = [], // 길이 labels.length, 값은 숫자 또는 null
      pointStatuses = [], // 'correct' | 'wrong' | null
      onPlotPoint = null,
      activeGuideCol = null, // 방금 찍은 열의 수평 보조선
      highlightEmptyZone = false // 미션 2 물결선 OFF일 때 빈 공간 강조
    } = options;

    const W = 560;
    const H = 370;
    const pad = { top: 40, right: 56, bottom: 58, left: 68 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;

    const hasWave = waveStart !== null && waveStart > 0;
    const baseValue = hasWave ? waveStart : yMin;
    const numRows = Math.round((yMax - baseValue) / gridStep);
    const waveBandRows = hasWave ? 2 : 0; // 물결선 영역 높이 (모눈 2칸 분량)
    const totalVisualRows = numRows + waveBandRows;

    const rowH = plotH / totalVisualRows;
    const yBottom = pad.top + plotH;
    const yWaveTop = hasWave ? yBottom - waveBandRows * rowH : yBottom;

    // 값 -> SVG y 좌표 변환
    function valueToY(val) {
      if (hasWave) {
        if (val <= 0) return yBottom;
        const rowsAboveWave = (val - waveStart) / gridStep;
        return yWaveTop - rowsAboveWave * rowH;
      }
      const rows = (val - yMin) / gridStep;
      return yBottom - rows * rowH;
    }

    // 열 인덱스 -> SVG x 좌표 변환 (양옆 여백 반 칸씩)
    const colCount = labels.length;
    const colSpacing = plotW / (colCount + 1);
    function colToX(idx) {
      return pad.left + colSpacing * (idx + 1);
    }

    const svg = el("svg", {
      viewBox: `0 0 ${W} ${H}`,
      role: "img",
      "aria-label": `${xLabel}별 그래프`
    });

    // 배경 사각형
    svg.appendChild(
      el("rect", {
        x: pad.left,
        y: pad.top,
        width: plotW,
        height: plotH,
        fill: "#ffffff"
      })
    );

    // 미션 2 물결선 OFF 시 0~130 빈 공간 부드럽게 표시
    if (highlightEmptyZone && !hasWave) {
      const emptyTopY = valueToY(130);
      svg.appendChild(
        el("rect", {
          x: pad.left,
          y: emptyTopY,
          width: plotW,
          height: yBottom - emptyTopY,
          fill: "rgba(251, 191, 36, 0.14)"
        })
      );
      svg.appendChild(
        el(
          "text",
          {
            x: pad.left + plotW / 2,
            y: (emptyTopY + yBottom) / 2 + 5,
            "text-anchor": "middle",
            fill: "#b45309",
            "font-size": "15",
            "font-weight": "800"
          },
          "여기는 자료가 없는 텅 빈 공간이에요! (0 ~ 130cm)"
        )
      );
    }

    // 세로 모눈선 (각 항목 위치)
    for (let i = 0; i < colCount; i++) {
      const x = colToX(i);
      svg.appendChild(
        el("line", {
          x1: x,
          y1: pad.top,
          x2: x,
          y2: yBottom,
          stroke: "#cbd5e1",
          "stroke-width": 1.2
        })
      );
    }

    // 가로 모눈선 (5칸마다 굵은 교과서 스타일)
    for (let r = 0; r <= numRows; r++) {
      const val = baseValue + r * gridStep;
      const y = yWaveTop - r * rowH;
      const isMajor = r % majorEvery === 0;

      svg.appendChild(
        el("line", {
          x1: pad.left,
          y1: y,
          x2: pad.left + plotW,
          y2: y,
          stroke: isMajor ? "#64748b" : "#dbe4f0",
          "stroke-width": isMajor ? 1.8 : 1
        })
      );

      // 주요 눈금 숫자 표시
      if (isMajor) {
        svg.appendChild(
          el(
            "text",
            {
              x: pad.left - 10,
              y: y + 5,
              "text-anchor": "end",
              fill: "#1e293b",
              "font-size": "14",
              "font-weight": "800"
            },
            String(val)
          )
        );
      }
    }

    // 외곽 축 선 (세로축, 가로축, 우측/상단 테두리) - 물결선보다 먼저 그려 축도 물결선으로 끊어지게 표현
    svg.appendChild(
      el("line", {
        x1: pad.left,
        y1: pad.top,
        x2: pad.left,
        y2: yBottom,
        stroke: "#1e293b",
        "stroke-width": 2.4
      })
    );
    svg.appendChild(
      el("line", {
        x1: pad.left,
        y1: yBottom,
        x2: pad.left + plotW,
        y2: yBottom,
        stroke: "#1e293b",
        "stroke-width": 2.4
      })
    );
    svg.appendChild(
      el("line", {
        x1: pad.left + plotW,
        y1: pad.top,
        x2: pad.left + plotW,
        y2: yBottom,
        stroke: "#94a3b8",
        "stroke-width": 1.4
      })
    );
    svg.appendChild(
      el("line", {
        x1: pad.left,
        y1: pad.top,
        x2: pad.left + plotW,
        y2: pad.top,
        stroke: "#94a3b8",
        "stroke-width": 1.4
      })
    );

    // 물결선 렌더링 (교과서식 이중 물결선)
    if (hasWave) {
      const midWaveY = (yWaveTop + yBottom) / 2;
      const waveAmp = 5;
      const waveGap = 11;

      function buildWavePath(centerY, xStart, xEnd) {
        const segs = 14;
        const stepX = (xEnd - xStart) / segs;
        let d = `M ${xStart} ${centerY}`;
        for (let s = 0; s < segs; s++) {
          const x1 = xStart + stepX * (s + 0.5);
          const x2 = xStart + stepX * (s + 1);
          const cy = s % 2 === 0 ? centerY - waveAmp : centerY + waveAmp;
          d += ` Q ${x1} ${cy}, ${x2} ${centerY}`;
        }
        return d;
      }

      const topWaveY = midWaveY - waveGap / 2;
      const botWaveY = midWaveY + waveGap / 2;

      // 물결선 사이를 흰색으로 가려 세로선과 세로축이 끊긴 교과서 느낌 구현
      svg.appendChild(
        el("rect", {
          x: pad.left - 8,
          y: topWaveY - 1,
          width: plotW + 14,
          height: waveGap + 2,
          fill: "#ffffff"
        })
      );

      svg.appendChild(
        el("path", {
          d: buildWavePath(topWaveY, pad.left - 8, pad.left + plotW + 4),
          fill: "none",
          stroke: "#7c3aed",
          "stroke-width": 2.4,
          "stroke-linecap": "round"
        })
      );
      svg.appendChild(
        el("path", {
          d: buildWavePath(botWaveY, pad.left - 8, pad.left + plotW + 4),
          fill: "none",
          stroke: "#7c3aed",
          "stroke-width": 2.4,
          "stroke-linecap": "round"
        })
      );

      // 물결선 배지 안내
      svg.appendChild(
        el("rect", {
          x: pad.left + plotW - 144,
          y: midWaveY - 12,
          width: 138,
          height: 24,
          rx: 12,
          fill: "#f5f3ff",
          stroke: "#c4b5fd",
          "stroke-width": 1.4
        })
      );
      svg.appendChild(
        el(
          "text",
          {
            x: pad.left + plotW - 75,
            y: midWaveY + 4,
            "text-anchor": "middle",
            fill: "#6d28d9",
            "font-size": "11.5",
            "font-weight": "800"
          },
          `물결선 (0~${waveStart} 생략)`
        )
      );

      // 맨 아래 0 눈금 숫자
      svg.appendChild(
        el(
          "text",
          {
            x: pad.left - 10,
            y: yBottom + 5,
            "text-anchor": "end",
            fill: "#1e293b",
            "font-size": "14",
            "font-weight": "800"
          },
          "0"
        )
      );
    }

    // 축 단위 및 이름
    if (yUnit) {
      svg.appendChild(
        el(
          "text",
          {
            x: pad.left - 10,
            y: pad.top - 14,
            "text-anchor": "end",
            fill: "#334155",
            "font-size": "13.5",
            "font-weight": "800"
          },
          `(${yUnit})`
        )
      );
    }

    if (xLabel) {
      svg.appendChild(
        el(
          "text",
          {
            x: pad.left + plotW + 10,
            y: yBottom + 5,
            "text-anchor": "start",
            fill: "#334155",
            "font-size": "13",
            "font-weight": "800"
          },
          `(${xLabel})`
        )
      );
    }

    // 가로축 항목 라벨
    for (let i = 0; i < colCount; i++) {
      const x = colToX(i);
      svg.appendChild(
        el(
          "text",
          {
            x,
            y: yBottom + 24,
            "text-anchor": "middle",
            fill: "#1e293b",
            "font-size": "13.5",
            "font-weight": "800"
          },
          labels[i]
        )
      );
    }

    // ==================== 데이터 렌더링 (조회/퀴즈 모드) ====================
    if (!plottingMode && values && values.length > 0) {
      const coords = values.map((v, i) => ({ x: colToX(i), y: valueToY(v), v, i }));

      // 꺾은선 연결
      const polyPoints = coords.map((p) => `${p.x},${p.y}`).join(" ");
      svg.appendChild(
        el("polyline", {
          points: polyPoints,
          fill: "none",
          stroke: "#2563eb",
          "stroke-width": 3.5,
          "stroke-linejoin": "round",
          "stroke-linecap": "round"
        })
      );

      // 특정 구간 강조 (Q3 정답 시)
      if (highlightSegment) {
        const [a, b] = highlightSegment;
        svg.appendChild(
          el("line", {
            x1: coords[a].x,
            y1: coords[a].y,
            x2: coords[b].x,
            y2: coords[b].y,
            stroke: "#f59e0b",
            "stroke-width": 7,
            "stroke-linecap": "round",
            opacity: 0.85
          })
        );
      }

      // 사잇값 물음표 마커 (Q4)
      if (midpointMarker) {
        const p1 = coords[midpointMarker.fromIdx];
        const p2 = coords[midpointMarker.toIdx];
        const mx = (p1.x + p2.x) / 2;
        const my = (p1.y + p2.y) / 2;

        // 세로 점선 (x축 오후 2시 위치)
        svg.appendChild(
          el("line", {
            x1: mx,
            y1: my,
            x2: mx,
            y2: yBottom,
            stroke: "#f59e0b",
            "stroke-width": 2,
            "stroke-dasharray": "5,4"
          })
        );

        // 정답 공개 시 가로 보조선도 표시
        if (revealMidpoint) {
          svg.appendChild(
            el("line", {
              x1: pad.left,
              y1: my,
              x2: mx,
              y2: my,
              stroke: "#16a34a",
              "stroke-width": 2.4,
              "stroke-dasharray": "5,4"
            })
          );
        }

        // 하단 라벨
        svg.appendChild(
          el(
            "text",
            {
              x: mx,
              y: yBottom + 44,
              "text-anchor": "middle",
              fill: "#d97706",
              "font-size": "12.5",
              "font-weight": "800"
            },
            midpointMarker.label
          )
        );

        // 물음표 또는 정답 동그라미
        svg.appendChild(
          el("circle", {
            cx: mx,
            cy: my,
            r: 13,
            fill: revealMidpoint ? "#16a34a" : "#f59e0b",
            stroke: "#ffffff",
            "stroke-width": 2.5
          })
        );
        svg.appendChild(
          el(
            "text",
            {
              x: mx,
              y: my + 5,
              "text-anchor": "middle",
              fill: "#ffffff",
              "font-size": revealMidpoint ? "11.5" : "15",
              "font-weight": "900"
            },
            revealMidpoint ? String(midpointMarker.expectedValue) : "?"
          )
        );
      }

      // 보조선 (사용자가 점을 눌렀거나 정답 강조 시)
      const guideIdx =
        selectedInspectIdx !== null ? selectedInspectIdx : highlightPointIdx;
      if (guideIdx !== null && coords[guideIdx]) {
        const gp = coords[guideIdx];
        svg.appendChild(
          el("line", {
            x1: pad.left,
            y1: gp.y,
            x2: gp.x,
            y2: gp.y,
            stroke: "#ef4444",
            "stroke-width": 2.2,
            "stroke-dasharray": "6,4"
          })
        );
        svg.appendChild(
          el("line", {
            x1: gp.x,
            y1: gp.y,
            x2: gp.x,
            y2: yBottom,
            stroke: "#ef4444",
            "stroke-width": 2,
            "stroke-dasharray": "6,4"
          })
        );
        // 왼쪽 축 위 빨간 화살표 표시 (눈금을 스스로 읽도록 숫자는 안 띄움, 단 정답 강조일 때는 띄움)
        svg.appendChild(
          el("circle", {
            cx: pad.left,
            cy: gp.y,
            r: 5,
            fill: "#ef4444"
          })
        );
      }

      // 데이터 점들
      coords.forEach((p) => {
        const isHighlighted =
          p.i === highlightPointIdx || p.i === selectedInspectIdx;

        // 터치하기 쉽도록 투명 히트 영역 (반지름 22px)
        const group = el("g", {
          style: interactiveInspect ? "cursor: pointer;" : ""
        });

        if (isHighlighted) {
          group.appendChild(
            el("circle", {
              cx: p.x,
              cy: p.y,
              r: 13,
              fill: "rgba(239, 68, 68, 0.2)"
            })
          );
        }

        group.appendChild(
          el("circle", {
            cx: p.x,
            cy: p.y,
            r: isHighlighted ? 7.5 : 6.2,
            fill: isHighlighted ? "#ef4444" : "#2563eb",
            stroke: "#ffffff",
            "stroke-width": 2.2
          })
        );

        if (interactiveInspect && onInspectPoint) {
          const hit = el("circle", {
            cx: p.x,
            cy: p.y,
            r: 22,
            fill: "transparent"
          });
          hit.addEventListener("click", () => onInspectPoint(p.i));
          group.appendChild(hit);
        }

        svg.appendChild(group);
      });
    }

    // ==================== 직접 점 찍기 모드 (미션 3) ====================
    if (plottingMode) {
      // 1) 이미 찍힌 점들을 선으로 잇기 (인접한 두 점이 모두 찍혀 있을 때)
      for (let i = 0; i < colCount - 1; i++) {
        if (userPoints[i] !== null && userPoints[i] !== undefined &&
            userPoints[i + 1] !== null && userPoints[i + 1] !== undefined) {
          svg.appendChild(
            el("line", {
              x1: colToX(i),
              y1: valueToY(userPoints[i]),
              x2: colToX(i + 1),
              y2: valueToY(userPoints[i + 1]),
              stroke: "#2563eb",
              "stroke-width": 3.5,
              "stroke-linecap": "round"
            })
          );
        }
      }

      // 2) 방금 찍은 점의 수평 눈금 보조선 (스스로 눈금 세기 도우미)
      if (
        activeGuideCol !== null &&
        userPoints[activeGuideCol] !== null &&
        userPoints[activeGuideCol] !== undefined
      ) {
        const gx = colToX(activeGuideCol);
        const gy = valueToY(userPoints[activeGuideCol]);
        svg.appendChild(
          el("line", {
            x1: pad.left,
            y1: gy,
            x2: gx,
            y2: gy,
            stroke: "#3b82f6",
            "stroke-width": 2,
            "stroke-dasharray": "5,4",
            opacity: 0.85
          })
        );
        svg.appendChild(
          el("circle", {
            cx: pad.left,
            cy: gy,
            r: 4.5,
            fill: "#3b82f6"
          })
        );
      }

      // 3) 격자 교차점 클릭/터치 영역 생성 (잠겨있지 않을 때)
      if (!plottingLocked && onPlotPoint) {
        const hitW = Math.min(colSpacing * 0.86, 76);
        const hitH = Math.max(rowH, 16);

        for (let i = 0; i < colCount; i++) {
          const cx = colToX(i);
          for (let r = 0; r <= numRows; r++) {
            const val = baseValue + r * gridStep;
            const cy = yWaveTop - r * rowH;

            const cellGroup = el("g", { style: "cursor: pointer;" });
            // 아주 은은한 교차점 가이드 점
            cellGroup.appendChild(
              el("circle", {
                cx,
                cy,
                r: 2.3,
                fill: "rgba(37, 99, 235, 0.22)"
              })
            );

            // 넓은 터치 영역
            const hitRect = el("rect", {
              x: cx - hitW / 2,
              y: cy - hitH / 2,
              width: hitW,
              height: hitH,
              fill: "transparent"
            });

            hitRect.addEventListener("click", () => {
              onPlotPoint(i, val);
            });

            cellGroup.appendChild(hitRect);
            svg.appendChild(cellGroup);
          }
        }
      }

      // 4) 사용자가 찍은 점 표시
      for (let i = 0; i < colCount; i++) {
        const val = userPoints[i];
        if (val === null || val === undefined) continue;

        const cx = colToX(i);
        const cy = valueToY(val);
        const status = pointStatuses[i];

        let fill = "#2563eb";
        let halo = "rgba(37, 99, 235, 0.2)";
        if (status === "correct") {
          fill = "#16a34a";
          halo = "rgba(22, 163, 74, 0.25)";
        } else if (status === "wrong") {
          fill = "#dc2626";
          halo = "rgba(220, 38, 38, 0.25)";
        }

        svg.appendChild(el("circle", { cx, cy, r: 13, fill: halo, "pointer-events": "none" }));
        svg.appendChild(
          el("circle", {
            cx,
            cy,
            r: 7.5,
            fill,
            stroke: "#ffffff",
            "stroke-width": 2.4,
            "pointer-events": "none"
          })
        );

        // 채점 표시 아이콘 (✓ / ✗)
        if (status === "correct" || status === "wrong") {
          svg.appendChild(
            el(
              "text",
              {
                x: cx,
                y: cy - 14,
                "text-anchor": "middle",
                fill,
                "font-size": "14",
                "font-weight": "900",
                "pointer-events": "none"
              },
              status === "correct" ? "✓" : "✗"
            )
          );
        }
      }

      // 물결선 켜기 전 잠금 오버레이 (실습 2 초기 상태)
      if (plottingLocked) {
        svg.appendChild(
          el("rect", {
            x: pad.left,
            y: pad.top,
            width: plotW,
            height: plotH,
            fill: "rgba(248, 250, 252, 0.72)"
          })
        );
        svg.appendChild(
          el("rect", {
            x: pad.left + 44,
            y: pad.top + plotH / 2 - 36,
            width: plotW - 88,
            height: 72,
            rx: 16,
            fill: "#ffffff",
            stroke: "#c4b5fd",
            "stroke-width": 2.5
          })
        );
        svg.appendChild(
          el(
            "text",
            {
              x: pad.left + plotW / 2,
              y: pad.top + plotH / 2 - 4,
              "text-anchor": "middle",
              fill: "#5b21b6",
              "font-size": "15",
              "font-weight": "800"
            },
            "왼쪽의 ‘~ 물결선 넣기’ 버튼을 먼저 눌러 주세요!"
          )
        );
        svg.appendChild(
          el(
            "text",
            {
              x: pad.left + plotW / 2,
              y: pad.top + plotH / 2 + 19,
              "text-anchor": "middle",
              fill: "#64748b",
              "font-size": "13",
              "font-weight": "700"
            },
            "0~20℃ 빈 공간을 줄이면 점을 훨씬 쉽게 찍을 수 있어요."
          )
        );
      }
    }

    return svg;
  }

  /**
   * Q1 개념 비교용 미니 일러스트 (막대그래프 vs 꺾은선그래프)
   */
  function createConceptCompareView() {
    const wrap = document.createElement("div");
    wrap.className = "concept-cards-stage";
    wrap.innerHTML = `
      <div class="mini-concept-box">
        <h4>📊 막대그래프</h4>
        <svg viewBox="0 0 180 120" aria-label="막대그래프 예시">
          <line x1="22" y1="100" x2="165" y2="100" stroke="#334155" stroke-width="2"/>
          <line x1="22" y1="18" x2="22" y2="100" stroke="#334155" stroke-width="2"/>
          <rect x="38" y="45" width="24" height="55" rx="4" fill="#60a5fa"/>
          <rect x="78" y="28" width="24" height="72" rx="4" fill="#34d399"/>
          <rect x="118" y="60" width="24" height="40" rx="4" fill="#fbbf24"/>
          <text x="50" y="114" text-anchor="middle" font-size="11" font-weight="700" fill="#475569">사과</text>
          <text x="90" y="114" text-anchor="middle" font-size="11" font-weight="700" fill="#475569">딸기</text>
          <text x="130" y="114" text-anchor="middle" font-size="11" font-weight="700" fill="#475569">포도</text>
        </svg>
        <p><strong>항목별 수의 크기</strong>를<br/>서로 비교할 때 좋아요</p>
      </div>
      <div class="mini-concept-box">
        <h4>📈 꺾은선그래프</h4>
        <svg viewBox="0 0 180 120" aria-label="꺾은선그래프 예시">
          <line x1="22" y1="100" x2="165" y2="100" stroke="#334155" stroke-width="2"/>
          <line x1="22" y1="18" x2="22" y2="100" stroke="#334155" stroke-width="2"/>
          <polyline points="40,78 72,62 104,35 136,48" fill="none" stroke="#2563eb" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="40" cy="78" r="4.5" fill="#2563eb"/>
          <circle cx="72" cy="62" r="4.5" fill="#2563eb"/>
          <circle cx="104" cy="35" r="4.5" fill="#2563eb"/>
          <circle cx="136" cy="48" r="4.5" fill="#2563eb"/>
          <text x="40" y="114" text-anchor="middle" font-size="11" font-weight="700" fill="#475569">1일</text>
          <text x="72" y="114" text-anchor="middle" font-size="11" font-weight="700" fill="#475569">2일</text>
          <text x="104" y="114" text-anchor="middle" font-size="11" font-weight="700" fill="#475569">3일</text>
          <text x="136" y="114" text-anchor="middle" font-size="11" font-weight="700" fill="#475569">4일</text>
        </svg>
        <p><strong>시간에 따라 계속 변하는 양</strong>을<br/>살펴볼 때 좋아요</p>
      </div>
    `;
    return wrap;
  }

  return {
    createLineGraph,
    createConceptCompareView
  };
})();
