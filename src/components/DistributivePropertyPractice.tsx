// src/components/DistributivePropertyPractice.tsx
import React, { useEffect, useMemo, useRef, useState } from 'react';

declare global {
  interface Window {
    MathJax?: any;
  }
}

type Frac = { n: number; d: number }; // n/d, d>0

const gcd = (a: number, b: number): number => {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
};

const norm = (f: Frac): Frac => {
  let n = f.n;
  let d = f.d;
  if (d < 0) {
    n = -n;
    d = -d;
  }
  const g = gcd(n, d);
  return { n: n / g, d: d / g };
};

const add = (a: Frac, b: Frac): Frac => norm({ n: a.n * b.d + b.n * a.d, d: a.d * b.d });
const sub = (a: Frac, b: Frac): Frac => norm({ n: a.n * b.d - b.n * a.d, d: a.d * b.d });
const mul = (a: Frac, b: Frac): Frac => norm({ n: a.n * b.n, d: a.d * b.d });

const fracEquals = (a: Frac, b: Frac) => {
  const A = norm(a);
  const B = norm(b);
  return A.n === B.n && A.d === B.d;
};

const fmtFracTex = (f: Frac): string => {
  const x = norm(f);
  if (x.d === 1) return `${x.n}`;
  return String.raw`\dfrac{${x.n}}{${x.d}}`;
};

const randInt = (lo: number, hi: number) => Math.floor(Math.random() * (hi - lo + 1)) + lo;
const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
const randomNonZeroInt = (lo: number, hi: number) => {
  let x = 0;
  while (x === 0) x = randInt(lo, hi);
  return x;
};

const randomFrac = (nAbsMax: number, denOptions: number[]): Frac => {
  const d = pick(denOptions);
  const n = randomNonZeroInt(-nAbsMax, nAbsMax);
  return norm({ n, d });
};

type Mode = 'distribute' | 'factor';

type Problem =
  | {
      mode: 'distribute'; // A*(B ± C)
      A: Frac;
      B: Frac;
      C: Frac;
      op: '+' | '-';
      result: Frac;
    }
  | {
      mode: 'factor'; // A*B ± B*C = B*(A ± C)
      A: Frac;
      B: Frac; // common factor
      C: Frac;
      op: '+' | '-';
      result: Frac;
    };

const DEN_OPTIONS = [3, 4, 5, 6, 8, 9, 10, 12];

const buildProblem = (mode: Mode): Problem => {
  if (mode === 'distribute') {
    const A = randomFrac(9, DEN_OPTIONS);
    const B = randomFrac(13, DEN_OPTIONS);
    const C = randomFrac(13, DEN_OPTIONS);
    const op: '+' | '-' = Math.random() < 0.5 ? '+' : '-';
    const inside = op === '+' ? add(B, C) : sub(B, C);
    const result = mul(A, inside);
    return { mode: 'distribute', A, B, C, op, result };
  }

  // factor mode: A*B ± B*C (B common)
  // Make B look "nice" like 13/25 etc by biasing denominators a bit
  const B = randomFrac(13, pick([[5, 10], [6, 12], [8, 4], [9, 3], [10, 5], DEN_OPTIONS] as number[][]));
  const A = randomFrac(9, DEN_OPTIONS);
  const C = randomFrac(9, DEN_OPTIONS);
  const op: '+' | '-' = Math.random() < 0.5 ? '+' : '-';
  const part = op === '+' ? add(A, C) : sub(A, C);
  const result = mul(B, part);
  return { mode: 'factor', A, B, C, op, result };
};

const parseUserAnswer = (raw: string): { ok: boolean; value?: Frac; error?: string } => {
  const s = raw.trim().replace(/\s+/g, '');
  if (!s) return { ok: false, error: 'Vui lòng nhập đáp án.' };

  const m = s.match(/^([+-]?\d+)\/([+-]?\d+)$/);
  if (m) {
    const n = Number(m[1]);
    const d = Number(m[2]);
    if (!Number.isFinite(n) || !Number.isFinite(d)) return { ok: false, error: 'Đáp án không hợp lệ.' };
    if (d === 0) return { ok: false, error: 'Mẫu số không được bằng 0.' };
    return { ok: true, value: norm({ n, d }) };
  }

  if (/^[+-]?\d+$/.test(s)) {
    const n = Number(s);
    return { ok: true, value: { n, d: 1 } };
  }

  return { ok: false, error: 'Nhập dạng phân số a/b hoặc số nguyên.' };
};

export const DistributivePropertyPractice: React.FC = () => {
  const [mode, setMode] = useState<Mode>('distribute');
  const [prob, setProb] = useState<Problem>(() => buildProblem('distribute'));

  const [answer, setAnswer] = useState<string>('');
  const [checked, setChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [msg, setMsg] = useState<string>('');
  const [showSolution, setShowSolution] = useState(false);

  const wrapRef = useRef<HTMLDivElement | null>(null);

  // MathJax typeset helper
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

  const problemTex = useMemo(() => {
    const op = prob.op === '+' ? '+' : '-';
    if (prob.mode === 'distribute') {
      return String.raw`B=\left(${fmtFracTex(prob.A)}\right)\cdot\left(${fmtFracTex(prob.B)}\ ${op}\ ${fmtFracTex(prob.C)}\right)`;
    }
    // factor: A*B ± B*C (B common) — match image style
    return String.raw`B=\left(${fmtFracTex(prob.A)}\right)\cdot ${fmtFracTex(prob.B)}\ ${op}\ ${fmtFracTex(prob.B)}\cdot\left(${fmtFracTex(prob.C)}\right)`;
  }, [prob]);

  const solution = useMemo(() => {
    const opSym = prob.op === '+' ? '+' : '-';

    if (prob.mode === 'distribute') {
      const A = prob.A;
      const B = prob.B;
      const C = prob.C;

      const left = mul(A, B);
      const right = mul(A, C);
      const final = prob.op === '+' ? add(left, right) : sub(left, right);

      const step0 = String.raw`B=\left(${fmtFracTex(A)}\right)\cdot\left(${fmtFracTex(B)}\ ${opSym}\ ${fmtFracTex(C)}\right)`;
      const step1 = String.raw`=\left(${fmtFracTex(A)}\right)\cdot ${fmtFracTex(B)}\ ${opSym}\ \left(${fmtFracTex(A)}\right)\cdot ${fmtFracTex(C)}`;
      const step2 = String.raw`=${fmtFracTex(left)}\ ${opSym}\ ${fmtFracTex(right)}`;
      const step3 = String.raw`=${fmtFracTex(final)}`;

      return { final, steps: [step0, step1, step2, step3], label: 'Áp dụng tính chất phân phối' as const };
    }

    // factor mode: A*B ± B*C = B*(A ± C)
    const A = prob.A;
    const B = prob.B; // common
    const C = prob.C;

    const inside = prob.op === '+' ? add(A, C) : sub(A, C);
    const final = mul(B, inside);

    const step0 = String.raw`B=\left(${fmtFracTex(A)}\right)\cdot ${fmtFracTex(B)}\ ${opSym}\ ${fmtFracTex(B)}\cdot\left(${fmtFracTex(C)}\right)`;
    const step1 = String.raw`=${fmtFracTex(B)}\cdot\left(${fmtFracTex(A)}\ ${opSym}\ ${fmtFracTex(C)}\right)`;
    const step2 = String.raw`=${fmtFracTex(B)}\cdot ${fmtFracTex(inside)}`;
    const step3 = String.raw`=${fmtFracTex(final)}`;

    return { final, steps: [step0, step1, step2, step3], label: 'Đặt nhân tử chung' as const };
  }, [prob]);

  useEffect(() => {
    typeset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [problemTex, showSolution, checked, mode]);

  const resetUI = () => {
    setAnswer('');
    setChecked(false);
    setIsCorrect(null);
    setMsg('');
    setShowSolution(false);
  };

  const newProblem = () => {
    setProb(buildProblem(mode));
    resetUI();
  };

  const changeMode = (m: Mode) => {
    setMode(m);
    setProb(buildProblem(m));
    resetUI();
  };

  const handleCheck = () => {
    const p = parseUserAnswer(answer);
    if (!p.ok || !p.value) {
      setMsg(p.error || 'Đáp án không hợp lệ.');
      setIsCorrect(false);
      setChecked(true);
      return;
    }

    const ok = fracEquals(p.value, solution.final);
    setIsCorrect(ok);
    setChecked(true);
    setMsg(ok ? '✅ Đúng rồi!' : '❌ Chưa đúng. Xem lời giải để sửa nhé.');
  };

  return (
    <div className="calculator-container" ref={wrapRef}>
      <h2>Tính chất phân phối / đặt nhân tử chung – Luyện tập</h2>

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 10 }}>
        <button
          className={`tab-button ${mode === 'distribute' ? 'active' : ''}`}
          type="button"
          onClick={() => changeMode('distribute')}
        >
          Mode 1: $A\cdot(B\pm C)$
        </button>
        <button
          className={`tab-button ${mode === 'factor' ? 'active' : ''}`}
          type="button"
          onClick={() => changeMode('factor')}
        >
          Mode 2: $A\cdot B \pm B\cdot C$
        </button>
      </div>

      <p style={{ marginBottom: 14, color: '#0f766e' }}>
        {mode === 'distribute' ? (
          <span>{`Mục tiêu: $a\\cdot(b\\pm c)=a\\cdot b\\pm a\\cdot c$`}</span>
        ) : (
          <span>{`Mục tiêu: $a\\cdot b\\pm b\\cdot c=b\\cdot(a\\pm c)$`}</span>
        )}
      </p>

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
        <button className="btn" onClick={newProblem} type="button">
          🎲 Tạo bài mới
        </button>
        <button
          className="btn"
          onClick={() => setShowSolution((v) => !v)}
          type="button"
          style={{ background: '#0ea5e9' }}
        >
          {showSolution ? 'Ẩn lời giải' : 'Xem lời giải'}
        </button>
      </div>

      <div style={{ background: '#f0fdfa', border: '2px solid #5eead4', borderRadius: 12, padding: 16 }}>
        <p style={{ margin: 0, fontWeight: 800, color: '#0d9488' }}>Đề bài:</p>

        <div style={{ marginTop: 10, fontSize: '1.2rem', lineHeight: 1.8 }}>
          {`$${problemTex}$`}
        </div>

        <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end', marginTop: 14, flexWrap: 'wrap' }}>
          <div style={{ minWidth: 260 }}>
            <label style={{ display: 'block', fontWeight: 700, marginBottom: 6 }}>Nhập kết quả (a/b hoặc số nguyên):</label>
            <input
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Ví dụ: -14/25 hoặc 3"
              style={{ width: '100%' }}
            />
          </div>

          <button className="btn" onClick={handleCheck} type="button" style={{ height: 44 }}>
            Kiểm tra
          </button>
        </div>

        {checked && (
          <div
            style={{
              marginTop: 12,
              padding: 12,
              borderRadius: 10,
              background: isCorrect ? '#dcfce7' : '#fee2e2',
              border: `2px solid ${isCorrect ? '#86efac' : '#fca5a5'}`,
              color: isCorrect ? '#166534' : '#991b1b',
              fontWeight: 800
            }}
          >
            {msg}
          </div>
        )}
      </div>

      {showSolution && (
        <div className="result-box" style={{ marginTop: 16 }}>
          <h3>Lời giải ({solution.label})</h3>
          <div className="result-content" style={{ lineHeight: 1.9 }}>
            <p style={{ margin: '8px 0' }}>{`$${solution.steps[0]}$`}</p>

            {mode === 'distribute' ? (
              <p style={{ margin: '8px 0' }}>
                <b>Bước 1:</b> Áp dụng $a(b\\pm c)=ab\\pm ac$
              </p>
            ) : (
              <p style={{ margin: '8px 0' }}>
                <b>Bước 1:</b> Đặt nhân tử chung ${`$${fmtFracTex((prob as any).B)}$`}
              </p>
            )}

            <p style={{ margin: '8px 0' }}>{`$${solution.steps[1]}$`}</p>

            <p style={{ margin: '8px 0' }}>
              <b>Bước 2:</b> Tính trong ngoặc / tính từng phép
            </p>
            <p style={{ margin: '8px 0' }}>{`$${solution.steps[2]}$`}</p>

            <p style={{ margin: '8px 0' }}>
              <b>Bước 3:</b> Kết quả
            </p>
            <p style={{ margin: '8px 0', fontSize: '1.25rem', fontWeight: 900, color: '#0d9488' }}>
              {`$${solution.steps[3]}$`}
            </p>
          </div>
        </div>
      )}

      <div style={{ marginTop: 18, padding: 14, background: '#eff6ff', borderRadius: 12 }}>
        <p style={{ margin: 0, color: '#1e40af', fontWeight: 800 }}>Gợi ý nhanh</p>
        {mode === 'distribute' ? (
          <p style={{ margin: '8px 0 0 0', color: '#1e40af' }}>
            Gặp dạng <b>nhân với (tổng/hiệu)</b> → hãy <b>phân phối</b>.
          </p>
        ) : (
          <p style={{ margin: '8px 0 0 0', color: '#1e40af' }}>
            Thấy <b>chung một thừa số</b> ở 2 hạng tử → <b>đặt nhân tử chung</b>.
          </p>
        )}
      </div>
    </div>
  );
};
