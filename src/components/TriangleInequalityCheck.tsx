import React, { useEffect, useMemo, useRef, useState } from 'react';

declare global {
  interface Window {
    MathJax?: any;
  }
}

type Unit = 'cm' | 'dm' | 'm';

type Problem = {
  a: number;
  b: number;
  c: number;
  unit: Unit;
  isTriangle: boolean;
  hard: boolean;
};

const randInt = (lo: number, hi: number) => Math.floor(Math.random() * (hi - lo + 1)) + lo;
const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

const fmtNum = (x: number) => {
  const s = x.toFixed(2);
  return s.replace(/\.0+$/, '').replace(/(\.\d*?)0+$/, '$1');
};

const randStep = (lo: number, hi: number, step: number) => {
  const nLo = Math.ceil(lo / step);
  const nHi = Math.floor(hi / step);
  const k = randInt(nLo, nHi);
  return k * step;
};

const sort3 = (x: number, y: number, z: number) => {
  const arr = [x, y, z].sort((p, q) => p - q);
  return { x: arr[0], y: arr[1], z: arr[2] };
};

const makeTriple = (isTriangle: boolean, hard: boolean) => {
  const a = hard ? randStep(1, 25, 0.1) : randInt(3, 25);
  const b = hard ? randStep(1, 25, 0.1) : randInt(3, 25);

  if (isTriangle) {
    const lo = Math.abs(a - b) + (hard ? 0.1 : 1);
    const hi = a + b - (hard ? 0.1 : 1);

    const c = hard
      ? randStep(Math.max(0.1, lo), Math.max(0.1, hi), 0.1)
      : randInt(Math.max(1, Math.floor(lo)), Math.max(1, Math.floor(hi)));

    return { a, b, c };
  }

  const type = pick<'tooLong' | 'equal' | 'tooShort'>(['tooLong', 'equal', 'tooShort']);

  if (type === 'tooShort') {
    const diff = Math.abs(a - b);
    const c =
      diff <= 0 ? 0 : hard ? randStep(0.1, diff, 0.1) : randInt(1, Math.max(1, Math.floor(diff)));
    return { a, b, c };
  }

  const base = a + b;
  if (type === 'equal') {
    return { a, b, c: hard ? Number(base.toFixed(1)) : Math.round(base) };
  }

  const c = hard
    ? Number((base + randStep(0.1, 8, 0.1)).toFixed(1))
    : Math.round(base) + randInt(1, 12);

  return { a, b, c };
};

const makeProblem = (hard: boolean): Problem => {
  const unit = pick<Unit>(['cm', 'dm', 'm']);
  const isTriangle = Math.random() < 0.5;

  const triple = makeTriple(isTriangle, hard);
  const arr = [triple.a, triple.b, triple.c].sort(() => Math.random() - 0.5);

  return { a: arr[0], b: arr[1], c: arr[2], unit, isTriangle, hard };
};

export const TriangleInequalityCheck: React.FC = () => {
  const [hardMode, setHardMode] = useState(false);
  const [prob, setProb] = useState<Problem>(() => makeProblem(false));

  const [choice, setChoice] = useState<'yes' | 'no' | ''>('');
  const [checked, setChecked] = useState(false);
  const [ok, setOk] = useState<boolean | null>(null);
  const [showSolution, setShowSolution] = useState(false);

  const wrapRef = useRef<HTMLDivElement | null>(null);

  const typeset = () => {
    const mj = (window as any).MathJax;
    const node = wrapRef.current;
    if (!mj || !node) return;
    try {
      if (typeof mj.typesetClear === 'function') mj.typesetClear([node]);
      mj.typesetPromise?.([node]).catch((e: any) => console.log(e));
    } catch (e) {
      console.log(e);
    }
  };

  useEffect(() => {
    typeset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prob, checked, showSolution, hardMode]);

  const newProblem = () => {
    setProb(makeProblem(hardMode));
    setChoice('');
    setChecked(false);
    setOk(null);
    setShowSolution(false);
  };

  const handleCheck = () => {
    if (choice === '') {
      setChecked(true);
      setOk(false);
      return;
    }
    const userSaysTriangle = choice === 'yes';
    const pass = userSaysTriangle === prob.isTriangle;
    setChecked(true);
    setOk(pass);
  };

  const statement = useMemo(() => {
    return `Cho ba độ dài: ${fmtNum(prob.a)}${prob.unit}, ${fmtNum(prob.b)}${prob.unit}, ${fmtNum(prob.c)}${prob.unit}. Hỏi ba độ dài này có thể là độ dài ba cạnh của một tam giác không?`;
  }, [prob]);

  const questionTex = useMemo(() => {
    return String.raw`\text{Ba độ dài: } ${fmtNum(prob.a)}\,\text{${prob.unit}},\ ${fmtNum(prob.b)}\,\text{${prob.unit}},\ ${fmtNum(
      prob.c
    )}\,\text{${prob.unit}}.`;
  }, [prob]);

  const solution = useMemo(() => {
    const { a, b, c, unit } = prob;
    const s = sort3(a, b, c);
    const x = s.x;
    const y = s.y;
    const z = s.z;

    const invalidSide = x <= 0 || y <= 0 || z <= 0;
    const cond = x + y > z;

    const headline =
      cond && !invalidSide
        ? String.raw`\text{Kết luận: Có thể lập được tam giác.}`
        : String.raw`\text{Kết luận: Không thể lập được tam giác.}`;

    // Dòng kiểm tra rõ ràng + căn đẹp
    const checkLine = cond
      ? String.raw`${fmtNum(x)} + ${fmtNum(y)} > ${fmtNum(z)} \ \Rightarrow\ \text{thỏa mãn điều kiện.}`
      : String.raw`\textbf{${fmtNum(x)} + ${fmtNum(y)} \le ${fmtNum(z)}} \ \Rightarrow\ \text{không lập được tam giác.}`;

    // ✅ FIX: bỏ dấu } dư
    const whyWrong = !cond
      ? String.raw`\text{Trường hợp sai vì cạnh lớn nhất } z \text{ thỏa } z \ge x+y.`
      : '';

    return {
      invalidSide,
      headline,
      lines: [
        String.raw`\text{Sắp xếp: } x \le y \le z\ \text{(cùng đơn vị ${unit}).}`,
        String.raw`\text{Điều kiện tam giác (chỉ cần kiểm tra): } x+y>z.`,
        checkLine,
        ...(whyWrong ? [whyWrong] : [])
      ]
    };
  }, [prob]);

  return (
    <div className="calculator-container" ref={wrapRef}>
      <h2>Kiểm tra bộ ba có là ba cạnh tam giác không?</h2>
      <p style={{ marginBottom: 12, color: '#0f766e' }}>
        Dựa vào <b>bất đẳng thức tam giác</b>: tổng độ dài hai cạnh bất kỳ <b>lớn hơn</b> cạnh còn lại.
      </p>

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 12, alignItems: 'center' }}>
        <button className="btn" type="button" onClick={newProblem}>
          🎲 Tạo bài mới
        </button>

        <label style={{ display: 'flex', gap: 8, alignItems: 'center', userSelect: 'none' }}>
          <input
            type="checkbox"
            checked={hardMode}
            onChange={(e) => {
              setHardMode(e.target.checked);
              setProb(makeProblem(e.target.checked));
              setChoice('');
              setChecked(false);
              setOk(null);
              setShowSolution(false);
            }}
          />
          Đề khó (có số thập phân)
        </label>

        <button
          className="btn"
          type="button"
          onClick={() => setShowSolution((v) => !v)}
          style={{ background: '#0ea5e9' }}
        >
          {showSolution ? 'Ẩn lời giải' : 'Xem lời giải'}
        </button>
      </div>

      <div style={{ background: '#f0fdfa', border: '2px solid #5eead4', borderRadius: 12, padding: 16 }}>
        <p style={{ margin: 0, fontWeight: 800, color: '#0d9488' }}>Đề bài:</p>
        <p style={{ marginTop: 10, lineHeight: 1.7 }}>{statement}</p>

        <div style={{ marginTop: 8, color: '#0f766e', fontWeight: 700 }}>
          {`$${questionTex}$`}
        </div>

        <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 14, flexWrap: 'wrap' }}>
          <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input
              type="radio"
              name="tri"
              checked={choice === 'yes'}
              onChange={() => {
                setChoice('yes');
                setChecked(false);
                setOk(null);
              }}
            />
            Có thể lập tam giác
          </label>

          <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input
              type="radio"
              name="tri"
              checked={choice === 'no'}
              onChange={() => {
                setChoice('no');
                setChecked(false);
                setOk(null);
              }}
            />
            Không thể lập tam giác
          </label>

          <button className="btn" type="button" onClick={handleCheck} style={{ height: 42 }}>
            Kiểm tra
          </button>
        </div>

        {checked && (
          <div
            style={{
              marginTop: 12,
              padding: 12,
              borderRadius: 10,
              background: ok ? '#dcfce7' : '#fee2e2',
              border: `2px solid ${ok ? '#86efac' : '#fca5a5'}`,
              color: ok ? '#166534' : '#991b1b',
              fontWeight: 800
            }}
          >
            {choice === ''
              ? '⚠️ Bạn hãy chọn “Có” hoặc “Không” trước.'
              : ok
                ? '✅ Đúng rồi!'
                : '❌ Sai rồi. Hãy xem lời giải để biết bất đẳng thức nào bị vi phạm.'}
          </div>
        )}
      </div>

      {showSolution && (
        <div className="result-box" style={{ marginTop: 16 }}>
          <h3>Lời giải chi tiết</h3>
          <div className="result-content" style={{ lineHeight: 1.9 }}>
            <p style={{ margin: '8px 0', fontWeight: 900, color: '#0d9488' }}>{`$${solution.headline}$`}</p>

            {solution.invalidSide && (
              <p style={{ margin: '8px 0', color: '#991b1b', fontWeight: 800 }}>
                {`$\\textbf{Lưu ý:}\\ \\text{Độ dài cạnh phải là số dương.}$`}
              </p>
            )}

            {solution.lines.map((line, i) => (
              <p key={i} style={{ margin: '8px 0' }}>{`$${line}$`}</p>
            ))}

            {/* Mẹo nhanh: 100% $...$ để MathJax render đúng */}
            <div style={{ marginTop: 10, padding: 12, background: '#eff6ff', borderRadius: 10 }}>
              <b>Mẹo nhanh:</b> Sắp xếp <b>{`$x\\le y\\le z$`}</b> rồi chỉ cần kiểm tra <b>{`$x+y>z$`}</b>.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
