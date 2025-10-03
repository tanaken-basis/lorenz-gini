import React, { useMemo, useState } from "react";
import { MathJax, MathJaxContext } from "better-react-mathjax";

/**
 * ローレンツ曲線とジニ係数（台形和）を学ぶ単一ファイルのReactアプリ
 * - Vite の src/App.jsx をこの内容で置き換えて動きます
 * - 数式表示: better-react-mathjax
 * - i18n: translations 辞書 + t(key) 呼び出し
 * - 世帯数: 1〜10、各世帯の所得を編集
 * - 設定変更は即時に反映
 * - ローレンツ曲線下の台形面積の和（×1/2）→ G = 1 - 2A の流れを可視化
 * - 完全平等線とローレンツ曲線に挟まれる領域を塗り分け
 */

// セットアップ
// npm create vite@latest lorenz-gini -- --template react
// cd lorenz-gini
// npm i
// npm i better-react-mathjax
// # src/App.jsx をこのコードで置き換え
// npm run dev

// ===== 多言語テキスト =====
const translations = {
  ja: {
    title: "ローレンツ曲線とジニ係数",
    language: "Language",
    appTitle: "ジニ係数とローレンツ曲線の学習ツール",
    intro: "各世帯の所得を入力するとローレンツ曲線とジニ係数の計算が視覚的に分かります。",
    usage1: "左側のフォームで世帯ごとの所得を入力してください。",
    usage2: "グラフではローレンツ曲線・完全平等線が表示されます。",
    usage3: "表やホバー機能を使って計算の流れを追うことができます。",
    households: "世帯数",
    incomes: "各世帯の所得（並べ替え前）",
    household: "世帯",
    noteSorted: "※ ローレンツ曲線は所得の小さい順に並べ替えて計算します。",
    addRemoveHint: "世帯数は 1〜200 の範囲で調整できます。",
    lorenzCurve: "ローレンツ曲線",
    equalityLine: "完全平等線",
    trapezoids: "台形（曲線下の面積）",
    segment: "区間",
    fromTo: "X_{i-1}→X_i",
    Yi_1: "Y_{i-1}",
    Yi: "Y_i",
    area_i: "台形面積",
    intervalWidth: "区間の幅",
    totalArea: "曲線下の面積 A（台形和）",
    gini: "ジニ係数 G",
    formulas: "数式",
    formulaA1: "\\text{区間: }\\; X_i - X_{i-1} = \\tfrac{1}{n}",
    formulaA2: "\\text{台形: }\\; A_i = \\tfrac{1}{2} (Y_i + Y_{i-1})(X_i - X_{i-1})",
    formulaA3: "\\text{台形和: }\\; A = \\sum_{i=1}^{n}A_i = \\sum_{i=1}^{n} \\tfrac{(Y_i + Y_{i-1})(X_i - X_{i-1})}{2}",
    formulaG: "\\text{ジニ係数: }\\; G = 1 - 2A",
    dataSummary: "データ要約",
    nHouseholds: "\\text{世帯数}\\; n",
    sumIncome: "所得合計",
    meanIncome: "平均所得",
    sortedIncomes: "所得（小さい順）",
    cumulativeRatios: "累積所得比 Y",
    zeroWarning: "全ての所得が 0 です。ジニ係数は定義できません。",
    lorenzTableTitle: "ローレンツ表（所得 / 累積所得 / 累積所得比）",
    col_i: "i",
    col_income: "\\text{所得}",
    col_cum: "\\text{累積所得}",
    col_ratio: "\\text{累積所得比} \\; Y_i",
  },
  en: {
    title: "Lorenz Curve & Gini",
    language: "Language",
    appTitle: "Learning Tool: Gini Coefficient and Lorenz Curve",
    intro: "Enter household incomes to visualize the Lorenz curve and the calculation of the Gini coefficient.",
    usage1: "Use the form on the left to input incomes for each household.",
    usage2: "The graph shows the Lorenz curve and the equality line.",
    usage3: "Use the tables and hover features to follow the calculation process.",
    households: "Households",
    incomes: "Household incomes (before sorting)",
    household: "Household",
    noteSorted: "* The Lorenz curve is computed after sorting incomes ascending.",
    addRemoveHint: "You can adjust the number of households between 1 and 200.",
    lorenzCurve: "Lorenz curve",
    equalityLine: "Equality line",
    trapezoids: "Trapezoids (area under curve)",
    segment: "Segment",
    fromTo: "X_{i-1}→X_i",
    Yi_1: "Y_{i-1}",
    Yi: "Y_i",
    area_i: "Trapezoid area",
    intervalWidth: "Interval width",
    totalArea: "Area under Lorenz curve A (sum of trapezoids)",
    gini: "Gini coefficient G",
    formulas: "Formulas",
    formulaA1: "\\text{Interval: }\\; X_i - X_{i-1} = \\tfrac{1}{n}",
    formulaA2: "\\text{Trapezoid: }\\; A_i = \\tfrac{1}{2} (Y_i + Y_{i-1})(X_i - X_{i-1})",
    formulaA3: "\\text{Sum of trapezoids: }\\; A = \\sum_{i=1}^{n}A_i = \\sum_{i=1}^{n} \\tfrac{(Y_i + Y_{i-1})(X_i - X_{i-1})}{2}",
    formulaG: "\\text{Gini coefficient: }\\; G = 1 - 2A",
    dataSummary: "Data summary",
    nHouseholds: "n\\; \\text{(households)}",
    sumIncome: "Total income",
    meanIncome: "Mean income",
    sortedIncomes: "Incomes (sorted)",
    cumulativeRatios: "Cumulative income ratios Y",
    zeroWarning: "All incomes are 0. Gini is undefined.",
    lorenzTableTitle: "Lorenz table (income / cumulative / ratio)",
    col_i: "i",
    col_income: "\\text{Income}",
    col_cum: "\\text{Cumulative}",
    col_ratio: "\\text{Cumulative ratio} \\; Y_i",
  },
};

function App() {
  // ===== 言語設定 =====
  const [lang, setLang] = useState("ja");
  const t = (key) => (translations[lang] && translations[lang][key]) || key;

  // ===== データ状態 =====
  const [n, setN] = useState(5);
  const [incomes, setIncomes] = useState([1, 2, 3, 4, 10]);

  // n の変更にあわせて incomes 配列の長さを調整
  const updateN = (val) => {
    const clamped = Math.max(1, Math.min(200, Number(val) || 1));
    setN(clamped);
    setIncomes((prev) => {
      const arr = prev.slice(0, clamped);
      while (arr.length < clamped) arr.push(1);
      return arr;
    });
  };

  const updateIncome = (idx, val) => {
    setIncomes((prev) => {
      const next = [...prev];
      const v = Number(val);
      next[idx] = Number.isFinite(v) && v >= 0 ? v : 0;
      return next;
    });
  };

  // ===== 計算ヘルパ =====
  function computeLorenzData(values) {
    const n = values.length;
    const total = values.reduce((a, b) => a + b, 0);
    // 累積比を出すため、所得の小さい順にソート
    const sorted = [...values].sort((a, b) => a - b);
    const cum = [0];
    let s = 0;
    for (let i = 0; i < n; i++) {
      s += sorted[i];
      cum.push(s);
    }
    const X = [];
    const Y = [];
    for (let i = 0; i <= n; i++) {
      X.push(i / n);
      Y.push(total > 0 ? cum[i] / total : 0);
    }
    return { X, Y, sorted, total, cum };
  }

  const { X, Y, sorted, total, cum } = useMemo(
    () => computeLorenzData(incomes.slice(0, n)),
    [incomes, n]
  );

  const mean = useMemo(() => (n > 0 ? total / n : 0), [total, n]);

  // 台形面積（区間 i=1..n）: ((Y_i + Y_{i-1})/2) * (X_i - X_{i-1}); ここで ΔX = 1/n
  const trapezoids = useMemo(() => {
    const arr = [];
    for (let i = 1; i <= n; i++) {
      const dX = 1 / n;
      const area = ((Y[i] + Y[i - 1]) / 2) * dX;
      arr.push({
        i,
        X0: X[i - 1],
        X1: X[i],
        Y0: Y[i - 1],
        Y1: Y[i],
        dX,
        area,
      });
    }
    return arr;
  }, [X, Y, n]);

  const areaUnder = useMemo(
    () => trapezoids.reduce((acc, t) => acc + t.area, 0),
    [trapezoids]
  );

  // Gini: G = 1 - 2A （A はローレンツ曲線下の面積）
  const gini = useMemo(() => {
    if (total === 0) return NaN; // 全て0は未定義
    return Math.max(0, Math.min(1, 1 - 2 * areaUnder));
  }, [areaUnder, total]);

  // ===== SVG 描画 =====
  const width = 640;
  const height = 480;
  const pad = 48;
  const plotW = width - pad * 2;
  const plotH = height - pad * 2;

  const sx = (x) => pad + x * plotW; // [0,1]→SVG X
  const sy = (y) => pad + (1 - y) * plotH; // [0,1]→SVG Y（上向き原点に合わせて反転）

  // Lorenz path
  const lorenzPath = useMemo(() => {
    let d = `M ${sx(0)} ${sy(0)}`;
    for (let i = 1; i <= n; i++) {
      d += ` L ${sx(X[i])} ${sy(Y[i])}`;
    }
    return d;
  }, [X, Y, n]);

  // どの区間 i(=1..n) にホバー中か（null=未ホバー）
  const [hoverIdx, setHoverIdx] = useState(null);

  const lorenzLabel = useMemo(() => {
    const u = 0.6;              // 0～1 の間で配置したい人口累積比
    let i = Math.ceil(u * n);
    i = Math.max(1, Math.min(n, i));
    const x0 = X[i - 1], x1 = X[i];
    const y0 = Y[i - 1], y1 = Y[i];
    const denom = x1 - x0 || 1e-9;
    const tseg = (u - x0) / denom;
    const x = u;                         // ラベルの x は人口比そのもの
    const y = y0 + (y1 - y0) * tseg;     // 区間内で線形補間
    const angle = Math.atan2(y1 - y0, x1 - x0) * (180 / Math.PI); // 傾き角（度）
    return { x, y, angle };
  }, [X, Y, n]);
  // // ===== Lorenzラベルの動的座標（ホバー区間にスナップ、未ホバー時は u≈0.6 ）=====
  // const lorenzLabel = useMemo(() => {
  //   // 1) 参照する区間 i を決める
  //   let i;
  //   if (hoverIdx != null) {
  //     i = Math.max(1, Math.min(n, hoverIdx));
  //   } else {
  //     // 未ホバー時は見やすい位置（u=0.6）の区間を使う
  //     i = Math.max(1, Math.min(n, Math.ceil(0.6 * n)));
  //   }
  //   const x0 = X[i - 1], x1 = X[i];
  //   const y0 = Y[i - 1], y1 = Y[i];
  //   // 2) 区間の中点をラベル位置に
  //   const ux = (x0 + x1) / 2;
  //   const uy = (y0 + y1) / 2;
  //   // 3) 区間の傾き角（度）を計算して文字を回転
  //   const angle = Math.atan2(y1 - y0, x1 - x0) * (180 / Math.PI);
  //   return { x: ux, y: uy, angle };
  // }, [X, Y, n, hoverIdx]);

  // Equality line path (0,0)→(1,1)
  const eqPath = `M ${sx(0)} ${sy(0)} L ${sx(1)} ${sy(1)}`;

  // Shaded area between equality line and Lorenz curve
  // 多角形: equality 上→右端→ Lorenz を逆戻り
  const gapPolygon = useMemo(() => {
    const pts = [];
    // equality line from (0,0) to (1,1)
    for (let i = 0; i <= 1; i++) {
      const x = i; // 0,1
      const y = x; // y=x
      pts.push([sx(x), sy(y)]);
    }
    // lorenz from (1,1) back to (0,0)
    for (let i = n; i >= 0; i--) {
      pts.push([sx(X[i]), sy(Y[i])]);
    }
    return pts.map((p) => p.join(",")).join(" ");
  }, [X, Y, n]);

  // ホバー中の区間に対する「完全平等線とローレンツ曲線に挟まれる領域」ポリゴン
  const hoverGapPolygon = useMemo(() => {
    if (hoverIdx == null) return null;
    const t = trapezoids[hoverIdx];
    if (!t) return null;
    const pts = [
      [sx(t.X0), sy(t.X0)], // equality at X0
      [sx(t.X1), sy(t.X1)], // equality at X1
      [sx(t.X1), sy(t.Y1)], // Lorenz at X1
      [sx(t.X0), sy(t.Y0)], // Lorenz at X0
    ];
    return pts.map((p) => p.join(",")).join(" ");
  }, [hoverIdx, trapezoids]);

  // ホバー区間のX/Yラベル用座標（SVG内テキストで下付き表示）
  const hoverPoints = useMemo(() => {
    if (hoverIdx == null) return null;
    const t = trapezoids[hoverIdx];
    if (!t) return null;
    return {
      i: t.i,
      X0: { x: sx(t.X0), y: sy(0) }, // { x: sx(t.X0), y: sy(t.X0) }, // equality at X_{i-1}
      X1: { x: sx(t.X1), y: sy(0) }, // { x: sx(t.X1), y: sy(t.X1) } // equality at X_i
      Y0: { x: sx(t.X0), y: sy(t.Y0) }, // Lorenz at Y_{i-1}
      Y1: { x: sx(t.X1), y: sy(t.Y1) }, // Lorenz at Y_i
    };
  }, [hoverIdx, trapezoids]);

  // Per-segment trapezoid polygons under Lorenz curve
  const trapezoidPolys = useMemo(() => {
    return trapezoids.map((t) => {
      const { X0, X1, Y0, Y1 } = t;
      const poly = [
        [sx(X0), sy(0)],
        [sx(X1), sy(0)],
        [sx(X1), sy(Y1)],
        [sx(X0), sy(Y0)],
      ]
        .map((p) => p.join(","))
        .join(" ");
      return poly;
    });
  }, [trapezoids]);

  const numberFmt = (v) => (Number.isFinite(v) ? v.toFixed(4) : "—");

  // MathJax
  const mathJaxConfig = {
    loader: { load: ["input/tex", "output/chtml"] },
    tex: {
      inlineMath: [["$", "$"], ["\\(", "\\)"]],
      displayMath: [["$$", "$$"], ["\\[", "\\]"]],
    },
  };

  return (
    <MathJaxContext version={3} config={mathJaxConfig} >
      <div style={{ fontFamily: "ui-sans-serif, system-ui, -apple-system", padding: 16 }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          {/* <h1 style={{ fontSize: 22, margin: 0 }}>{t("title")}</h1> */}
          <div style={{ marginLeft: "auto", marginBottom: 4 }}>
            <label>
              {t("language")}:{" "}
              <select value={lang} onChange={(e) => setLang(e.target.value)}>
                <option value="ja">日本語</option>
                <option value="en">English</option>
              </select>
            </label>
          </div>
        </div>

        {/* 冒頭の説明と使い方 */}
        <div style={{ marginBottom: 16, padding: 12, background: "#f5f5f5", borderRadius: 8 }}>
          <h2 style={{ marginTop: 0, marginBottom: 8 }}>{t("appTitle")}</h2>
          <p style={{ margin: 0, fontSize: 14 }}>
            {t("intro")}
          </p>
          <ul style={{ margin: "4px 0 0 12px", fontSize: 12 }}>
            <li>{t("usage1")}</li>
            <li>{t("usage2")}</li>
            <li>{t("usage3")}</li>
          </ul>
        </div>

        {/* Controls */}
        <section style={{ marginTop: 12, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <div>
            <label style={{ display: "block", marginBottom: 6, fontWeight: 600 }}>
              {t("households")} (1–200)
            </label>
            <input
              type="number"
              min={1}
              max={200}
              value={n}
              onChange={(e) => updateN(e.target.value)}
              style={{ width: "80px", height: "28px", fontSize: 16 }}
            />
            <div style={{ color: "#666", fontSize: 12, marginTop: 4 }}>{t("addRemoveHint")}</div>

            <div style={{ marginTop: 16 }}>
              <div style={{ fontWeight: 600 }}>{t("incomes")}</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: 8, marginTop: 8 }}>
                {Array.from({ length: n }).map((_, i) => (
                  <div key={i} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    <label style={{ fontSize: 12 }}>{t("household")} {i + 1}</label>
                    <input
                      type="number"
                      min={0}
                      step={0.1}
                      value={incomes[i] ?? 0}
                      onChange={(e) => updateIncome(i, e.target.value)}
                      style={{ width: "100px", height: "28px", fontSize: 16 }}
                    />
                  </div>
                ))}
              </div>
              <div style={{ color: "#666", fontSize: 12, marginTop: 6 }}>{t("noteSorted")}</div>
            </div>

            <div style={{ marginTop: 16, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div>
                <div style={{ fontWeight: 600 }}>{t("dataSummary")}</div>
                <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 6 }}>
                  <tbody>
                    <tr>
                      <td style={{ padding: 4, borderBottom: "1px solid #eee" }}><MathJax>{`$${t("nHouseholds")}$`}</MathJax></td>
                      <td style={{ padding: 4, borderBottom: "1px solid #eee" }}>{n}</td>
                    </tr>
                    <tr>
                      <td style={{ padding: 4, borderBottom: "1px solid #eee" }}>{t("sumIncome")}</td>
                      <td style={{ padding: 4, borderBottom: "1px solid #eee" }}>{numberFmt(total)}</td>
                    </tr>
                    <tr>
                      <td style={{ padding: 4, borderBottom: "1px solid #eee" }}>{t("meanIncome")}</td>
                      <td style={{ padding: 4, borderBottom: "1px solid #eee" }}>{numberFmt(mean)}</td>
                    </tr>
                    <tr>
                      <td style={{ padding: 4, borderBottom: "1px solid #eee", verticalAlign: "top" }}>{t("sortedIncomes")}</td>
                      <td style={{ padding: 4, borderBottom: "1px solid #eee" }}>
                        [{sorted.join(", ")}]</td>
                    </tr>
                    {/* <tr>
                      <td>{t("cumulativeRatios")}</td>
                      <td>
                        [{Y.map((yy, i) => `Y${i}=${numberFmt(yy)}`).join(", ")}]
                      </td>
                    </tr> */}
                  </tbody>
                </table>
              </div>

              <div>
                <div style={{ fontWeight: 600 }}>{t("formulas")}</div>
                <div style={{ fontSize: 14, lineHeight: 1.8, marginTop: 6 }}>
                  <MathJax dynamic>{`$${t("formulaA1")}$`}</MathJax>
                  <MathJax dynamic>{`$${t("formulaA2")}$`}</MathJax>
                  <MathJax dynamic>{`$${t("formulaA3")}$`}</MathJax>
                  <MathJax dynamic>{`$${t("formulaG")}$`}</MathJax>
                </div>
              </div>

              {/* ローレンツ表（所得 / 累積 / 累積比） */}
              <div style={{ marginTop: 16 }}>
                <div style={{ fontWeight: 600, marginBottom: 6 }}>{t("lorenzTableTitle")}</div>
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                      <tr style={{ background: "#f5f5f5ff" }}>
                        <th style={th}><MathJax>{`$${t("col_i")}$`}</MathJax></th>
                        <th style={th}><MathJax>{`$${t("col_income")}$`}</MathJax></th>
                        <th style={th}><MathJax>{`$${t("col_cum")}$`}</MathJax></th>
                        <th style={th}><MathJax>{`$${t("col_ratio")}$`}</MathJax></th>
                      </tr>
                    </thead>
                    <tbody>
                      {Array.from({ length: n }).map((trow, idx) => (
                        <tr
                          key={`lorow-${idx}`}
                          onMouseEnter={() => setHoverIdx(idx)}
                          onMouseLeave={() => setHoverIdx(null)}
                          style={{ background: hoverIdx === idx ? "#e3f2fd" : undefined, cursor: "pointer" }}
                        >
                          <td style={td}>{idx + 1}</td>
                          <td style={td}>{numberFmt(sorted[idx])}</td>
                          <td style={td}>{numberFmt(cum[idx + 1])}</td>
                          <td style={td}>{numberFmt(Y[idx + 1])}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div style={{ marginTop: 8, fontWeight: 700, background: "rgba(255, 0, 0, 0.12)", padding: 16 }}>
                {Number.isNaN(gini) ? (
                  <span style={{ color: "#c00" }}>{t("zeroWarning")}</span>
                ) : (
                  <>
                    <div style={{ marginBottom: 12, }}>
                      {t("intervalWidth")}: <span>{numberFmt(1 / n)}</span>
                    </div>
                    <div style={{ marginBottom: 20 }}>
                    {t("totalArea")}: <span>{numberFmt(areaUnder)}</span>
                    </div>
                    <div
                      style={{
                        fontSize: 28,
                        fontWeight: "700",
                        color: "#d32f2f",
                        padding: "8px 12px",
                        border: "2px solid #d32f2f",
                        borderRadius: "8px",
                        display: "inline-block",
                        background: "#fff5f5",
                        boxShadow: "2px 2px 6px rgba(0,0,0,0.1)"
                      }}
                    >
                      {t("gini")}: <span>{numberFmt(gini)}</span>
                    </div>
                  </>
                )}
              </div>

            </div>

          </div>

          {/* Chart */}
          <div>
            <svg width={width} height={height} style={{ background: "#f5f5f5ff", border: "1px solid #eee", borderRadius: 8 }}>
              {/* Axes */}
              <g>
                {/* X and Y axes */}
                <line x1={sx(0)} y1={sy(0)} x2={sx(1)} y2={sy(0)} stroke="#222" strokeWidth={1} />
                <line x1={sx(0)} y1={sy(0)} x2={sx(0)} y2={sy(1)} stroke="#222" strokeWidth={1} />

                {/* Ticks and labels */}
                {[0, 0.2, 0.4, 0.6, 0.8, 1].map((p) => (
                  <g key={`tx-${p}`}>
                    <line x1={sx(p)} y1={sy(0)} x2={sx(p)} y2={sy(0) + 6} stroke="#222" />
                    <text x={sx(p)} y={sy(0) + 18} fontSize={16} textAnchor="middle" color="#222">{p}</text>
                  </g>
                ))}
                {[0, 0.2, 0.4, 0.6, 0.8, 1].map((p) => (
                  <g key={`ty-${p}`}>
                    <line x1={sx(0)} y1={sy(p)} x2={sx(0) - 6} y2={sy(p)} stroke="#222" />
                    <text x={sx(0) - 10} y={sy(p) + 4} fontSize={16} textAnchor="end">{p}</text>
                  </g>
                ))}
              </g>

              {/* Shaded gap between equality and Lorenz */}
              <polygon points={gapPolygon} fill="rgba(255, 0, 0, 0.12)" stroke="none" />

              {/* {hoverGapPolygon && (
                <polygon
                  points={hoverGapPolygon}
                  fill="rgba(255,0,0,0.24)"
                  stroke="#c62828"
                  strokeWidth={1}
                />
              )} */}

              {/* Trapezoids under Lorenz curve */}
              {trapezoidPolys.map((poly, idx) => {
                // const i = idx + 1; // 区間 i=1..n
                const isHover = hoverIdx === idx;
                return (
                  <polygon
                    key={idx}
                    points={poly}
                    fill={
                      isHover
                        ? "rgba(33,150,243,0.30)" // ホバー中は少し濃く
                        : idx % 2 === 0
                          ? "rgba(33,150,243,0.18)"
                          : "rgba(33,150,243,0.10)"
                    }
                    stroke={isHover ? "#1565c0" : "#1e88e5"} // 枠も強調
                    strokeWidth={isHover ? 1 : 0.5}
                    onMouseEnter={() => setHoverIdx(idx)}
                    onMouseLeave={() => setHoverIdx(null)}
                    style={{ cursor: "pointer" }}
                  />
                );
              })}

              {/* Equality line */}
              <path d={eqPath} stroke="#2e7d32" strokeWidth={2} fill="none" />
              <text x={sx(0.72)} y={sy(0.72)} fontSize={16} fill="#2e7d32">{t("equalityLine")}</text>

              {/* Lorenz curve */}
              <path d={lorenzPath} stroke="#e91e63" strokeWidth={3} fill="none" />

              {/* Lorenzラベル（ホバー区間にスナップ可能、傾きに沿って回転可能） */}
              <text
                x={sx(lorenzLabel.x) + 8}
                y={sy(lorenzLabel.y) - 8}
                fontSize={16}
                fill="#e91e63"
              // transform={`rotate(${-lorenzLabel.angle}, ${sx(lorenzLabel.x)}, ${sy(lorenzLabel.y)})`}
              >
                {t("lorenzCurve")}
              </text>

              {/* ホバー中の区間の X_{i-1}, X_i, Y_{i-1}, Y_i ラベルとマーカー */}
              {hoverPoints && (
                <g>
                  {/* equality points (green) */}
                  <circle cx={hoverPoints.X0.x} cy={hoverPoints.X0.y} r={3} fill="#2e7d32" />
                  <circle cx={hoverPoints.X1.x} cy={hoverPoints.X1.y} r={3} fill="#2e7d32" />
                  <text x={hoverPoints.X0.x - 16} y={hoverPoints.X0.y - 8} fontSize={16} fill="#2e7d32">
                    <tspan>X</tspan>
                    <tspan fontSize="9" dy="3">{hoverPoints.i - 1}</tspan>
                  </text>
                  <text x={hoverPoints.X1.x + 4} y={hoverPoints.X1.y - 8} fontSize={16} fill="#2e7d32">
                    <tspan>X</tspan>
                    <tspan fontSize="9" dy="3">{hoverPoints.i}</tspan>
                  </text>


                  {/* lorenz points (pink) */}
                  <circle cx={hoverPoints.Y0.x} cy={hoverPoints.Y0.y} r={3} fill="#e91e63" />
                  <circle cx={hoverPoints.Y1.x} cy={hoverPoints.Y1.y} r={3} fill="#e91e63" />
                  <text x={hoverPoints.Y0.x - 20} y={hoverPoints.Y0.y - 8} fontSize={16} fill="#e91e63">
                    <tspan>Y</tspan>
                    <tspan fontSize="9" dy="3">{hoverPoints.i - 1}</tspan>
                  </text>
                  <text x={hoverPoints.Y1.x + 4} y={hoverPoints.Y1.y - 12} fontSize={16} fill="#e91e63">
                    <tspan>Y</tspan>
                    <tspan fontSize="9" dy="3">{hoverPoints.i}</tspan>
                  </text>
                </g>
              )}

            </svg>

            {/* Trapezoid table */}
            <div style={{ marginTop: 10 }}>
              <div style={{ fontWeight: 600, marginBottom: 6 }}>{t("trapezoids")}</div>
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ background: "#f5f5f5ff" }}>
                      <th style={th}><MathJax>{`$i$`}</MathJax></th>
                      <th style={th}><MathJax>{`$${t("fromTo")}$`}</MathJax></th>
                      <th style={th}><MathJax>{`$${t("Yi_1")}$`}</MathJax></th>
                      <th style={th}><MathJax>{`$${t("Yi")}$`}</MathJax></th>
                      <th style={th}><MathJax>{`$A_i = \\tfrac{1}{2} (Y_i + Y_{i-1})(X_i - X_{i-1})$`}</MathJax></th>
                    </tr>
                  </thead>
                  <tbody>
                    {trapezoids.map((trow, idx) => (
                      <tr
                        key={trow.i}
                        onMouseEnter={() => setHoverIdx(idx)}
                        onMouseLeave={() => setHoverIdx(null)}
                        style={{ background: hoverIdx === idx ? "#e3f2fd" : undefined, cursor: "pointer" }}
                      >
                        <td style={td}>{trow.i}</td>
                        <td style={td}>{`${numberFmt(trow.X0)} → ${numberFmt(trow.X1)}`}</td>
                        <td style={td}>{numberFmt(trow.Y0)}</td>
                        <td style={td}>{numberFmt(trow.Y1)}</td>
                        <td style={td}>{numberFmt(trow.area)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>
      </div >
    </MathJaxContext >
  );
}

const th = { textAlign: "left", padding: 6, borderBottom: "1px solid #eee", whiteSpace: "nowrap" };
const td = { padding: 6, borderBottom: "1px solid #eee", fontVariantNumeric: "tabular-nums" };

export default App;
