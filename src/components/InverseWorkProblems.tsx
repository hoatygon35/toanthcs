// src/components/InverseWorkProblems.tsx
import React, { useEffect, useMemo, useRef, useState } from "react";

declare global {
  interface Window {
    MathJax?: any;
  }
}

type UnitTime = "ngày" | "giờ" | "phút";
type ContextKey = "ship" | "field" | "printing" | "tank" | "sewing";

type Problem = {
  ctx: ContextKey;
  n1: number;
  t1: number;
  n2: number;
  t2: number;
  timeUnit: UnitTime;
  workNoun: string;
  agentNoun: string;
  verb: string;
};

function randInt(lo: number, hi: number) {
  return Math.floor(Math.random() * (hi - lo + 1)) + lo;
}

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

const TYPES: Array<{
  key: ContextKey;
  agentNoun: string;
  workNoun: string;
  verb: string;
  timeUnits: UnitTime[];
}> = [
  { key: "ship", agentNoun: "công nhân", workNoun: "một chiếc tàu", verb: "đóng xong", timeUnits: ["ngày"] },
  { key: "field", agentNoun: "máy cày", workNoun: "một thửa ruộng", verb: "cày xong", timeUnits: ["giờ", "ngày"] },
  { key: "printing", agentNoun: "máy in", workNoun: "một lô tờ rơi", verb: "in xong", timeUnits: ["giờ"] },
  { key: "tank", agentNoun: "vòi nước", workNoun: "một bể nước", verb: "bơm đầy", timeUnits: ["phút", "giờ"] },
  { key: "sewing", agentNoun: "tổ may", workNoun: "một đơn hàng áo", verb: "may xong", timeUnits: ["ngày"] },
];

const latexTime = (t: number, unit: UnitTime) => {
  return `${t}\\,\\text{${unit}}`;
};

const genProblem = (): Problem => {
  const type = pick(TYPES);
  const timeUnit = pick(type.timeUnits);

  let n1 = randInt(8, 30);
  let n2 = randInt(6, 24);
  while (n2 === n1) n2 = randInt(6, 24);

  if (Math.random() < 0.75 && n2 > n1) {
    const tmp = n1;
    n1 = n2;
    n2 = tmp;
  }

  const range: [number, number] =
    timeUnit === "ngày" ? [10, 120] : timeUnit === "giờ" ? [3, 48] : [10, 180];

  const lo = range[0];
  const hi = range[1];

  for (let tries = 0; tries < 6000; tries++) {
    const t1 = randInt(lo, hi);
    const prod = n1 * t1;
    if (prod % n2 === 0) {
      const t2 = prod / n2;
      const t2Max = timeUnit === "ngày" ? 250 : timeUnit === "giờ" ? 120 : 500;
      if (t2 > 0 && t2 <= t2Max) {
        return {
          ctx: type.key,
          n1,
          t1,
          n2,
          t2,
          timeUnit,
          agentNoun: type.agentNoun,
          workNoun: type.workNoun,
          verb: type.verb,
        };
      }
    }
  }

  return {
    ctx: "ship",
    n1: 20,
    t1: 60,
    n2: 12,
    t2: 100,
    timeUnit: "ngày",
    agentNoun: "công nhân",
    workNoun: "một chiếc tàu",
    verb: "đóng xong",
  };
};

export const InverseWorkProblems: React.FC = () => {
  const [prob, setProb] = useState<Problem>(() => genProblem());
  const [ans, setAns] = useState<string>("");
  const [checked, setChecked] = useState<boolean>(false);
  const [ok, setOk] = useState<boolean | null>(null);
  const [showSolution, setShowSolution] = useState<boolean>(false);

  const wrapRef = useRef<HTMLDivElement | null>(null);

  const typeset = () => {
    const mj = (window as any).MathJax;
    const node = wrapRef.current;
    if (!mj || !node) return;
    try {
      if (typeof mj.typesetClear === "function") mj.typesetClear([node]);
      mj.typesetPromise?.([node]).catch((e: any) => console.log(e));
    } catch (e) {
      console.log(e);
    }
  };

  useEffect(() => {
    typeset();
  }, [prob, ans, checked, ok, showSolution]);

  const reset = () => {
    setAns("");
    setChecked(false);
    setOk(null);
    setShowSolution(false);
  };

  const newProblem = () => {
    setProb(genProblem());
    reset();
  };

  const handleCheck = () => {
    setChecked(true);
    const v = Number(ans);
    if (!Number.isFinite(v) || v <= 0) {
      setOk(false);
      return;
    }
    setOk(Math.abs(v - prob.t2) < 1e-9);
  };

  const questionLatex = useMemo(() => {
    const { n1, t1, n2, timeUnit, agentNoun, workNoun, verb } = prob;
    
    return `\\textbf{Bài toán:}\\ \\text{Có }${n1}\\,\\text{${agentNoun} (năng suất như nhau) }\\text{${verb} }\\text{${workNoun}}\\text{ trong }${latexTime(t1, timeUnit)}.\\\\ \\text{Hỏi nếu chỉ còn }${n2}\\,\\text{${agentNoun} thì }\\text{${verb} }\\text{${workNoun}}\\text{ trong bao lâu?}`;
  }, [prob]);

  const solutionLines = useMemo(() => {
    const { n1, t1, n2, t2, timeUnit, agentNoun, workNoun, verb } = prob;
    const prod = n1 * t1;

    const s1 = `\\text{Gọi thời gian mà }${n2}\\,\\text{${agentNoun} cần để }\\text{${verb} }\\text{${workNoun}}\\text{ là }x\\,\\text{(${timeUnit})},\\ x>0.`;
    
    const s2 = `\\text{Vì số }\\text{${agentNoun}}\\text{ tỉ lệ nghịch với số }\\text{${timeUnit}}\\text{ hoàn thành nên: }n\\cdot t=\\text{hằng số}.`;
    
    const s3 = `${n1}\\cdot ${t1}=${n2}\\cdot x\\Rightarrow ${prod}=${n2}x.`;
    
    const s4 = `x=\\dfrac{${prod}}{${n2}}=${t2}.`;
    
    const s5 = `\\Rightarrow\\ \\text{Nếu còn }${n2}\\,\\text{${agentNoun} thì họ }\\text{${verb} }\\text{${workNoun}}\\text{ trong }${latexTime(t2, timeUnit)}.`;

    return [s1, s2, s3, s4, s5];
  }, [prob]);

  const questionMath = `$${questionLatex}$`;
  const answerMath = `$${latexTime(prob.t2, prob.timeUnit)}$`;

  return (
    <div className="calculator-container" ref={wrapRef}>
      <h2>Toán đố tỉ lệ nghịch (năng suất như nhau)</h2>
      <p style={{ marginBottom: 12, color: "#0f766e" }}>
        Dạng cơ bản: <b>{"$n\\cdot t = \\text{hằng số}$"}</b>.
      </p>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 12 }}>
        <button className="btn" type="button" onClick={newProblem}>
          🎲 Tạo bài mới
        </button>
        <button
          className="btn"
          type="button"
          onClick={() => setShowSolution((v) => !v)}
          style={{ background: "#0ea5e9" }}
        >
          {showSolution ? "Ẩn lời giải" : "Xem lời giải"}
        </button>
      </div>

      <div style={{ background: "#f0fdfa", border: "2px solid #5eead4", borderRadius: 12, padding: 16 }}>
        <div style={{ fontWeight: 900, color: "#0d9488", marginBottom: 10 }}>Đề bài:</div>
        <div style={{ fontWeight: 700, color: "#0f766e" }}>{questionMath}</div>

        <div style={{ marginTop: 14 }}>
          <label style={{ display: "block", fontWeight: 800, color: "#0d9488", marginBottom: 6 }}>
            {`Nhập thời gian cần tìm (${prob.timeUnit}):`}
          </label>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
            <input
              className="input"
              type="number"
              value={ans}
              onChange={(e) => {
                setAns(e.target.value);
                setChecked(false);
                setOk(null);
              }}
              placeholder={`Ví dụ: ${prob.t2}`}
              step="1"
              style={{ maxWidth: 220 }}
            />
            <button className="btn" type="button" onClick={handleCheck}>
              Kiểm tra
            </button>
          </div>

          {checked && (
            <div
              style={{
                marginTop: 12,
                padding: 12,
                borderRadius: 10,
                background: ok ? "#dcfce7" : "#fee2e2",
                border: `2px solid ${ok ? "#86efac" : "#fca5a5"}`,
                color: ok ? "#166534" : "#991b1b",
                fontWeight: 900,
              }}
            >
              {ok ? "✅ Đúng rồi!" : "❌ Chưa đúng. Hãy xem lời giải để hiểu cách làm."}
            </div>
          )}
        </div>
      </div>

      {showSolution && (
        <div className="result-box" style={{ marginTop: 16 }}>
          <h3>Lời giải chi tiết</h3>
          <div className="result-content" style={{ lineHeight: 1.9 }}>
            {solutionLines.map((line, i) => (
              <p key={i} style={{ margin: "8px 0" }}>
                {`$${line}$`}
              </p>
            ))}

            <div style={{ marginTop: 12, padding: 12, background: "#eff6ff", borderRadius: 10 }}>
              <b>Đáp án:</b> <span style={{ fontWeight: 900 }}>{answerMath}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InverseWorkProblems;
