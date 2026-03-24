import React, { useEffect, useMemo, useRef, useState } from 'react';

declare global {
  interface Window {
    MathJax?: any;
  }
}

type Mode = 'givenSides' | 'givenAngles';

type TriName = {
  A: string;
  B: string;
  C: string;
};

type Problem = {
  mode: Mode;
  name: TriName;
  AB?: number;
  BC?: number;
  CA?: number;
  angleA?: number;
  angleB?: number;
  angleC?: number;
};

const TRI_NAMES: TriName[] = [
  { A: 'A', B: 'B', C: 'C' },
  { A: 'M', B: 'N', C: 'P' },
  { A: 'D', B: 'E', C: 'F' },
  { A: 'P', B: 'Q', C: 'R' },
  { A: 'X', B: 'Y', C: 'Z' }
];

const randInt = (lo: number, hi: number) => Math.floor(Math.random() * (hi - lo + 1)) + lo;
const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
const distinctInts = (lo: number, hi: number) => {
  const a = randInt(lo, hi);
  let b = randInt(lo, hi);
  while (b === a) b = randInt(lo, hi);
  let c = randInt(lo, hi);
  while (c === a || c === b) c = randInt(lo, hi);
  return [a, b, c];
};

const makeTriangleSides = (): { AB: number; BC: number; CA: number } => {
  for (let tries = 0; tries < 5000; tries++) {
    const [x, y, z] = distinctInts(3, 25).sort((p, q) => p - q);
    if (x + y > z) {
      const arr = [x, y, z].sort(() => Math.random() - 0.5);
      return { AB: arr[0], BC: arr[1], CA: arr[2] };
    }
  }
  return { AB: 7, BC: 8, CA: 9 };
};

const makeTriangleAngles = (): { A: number; B: number; C: number } => {
  for (let tries = 0; tries < 5000; tries++) {
    const A0 = Math.round(randInt(20, 80) / 5) * 5;
    const B0 = Math.round(randInt(20, 80) / 5) * 5;
    const C0 = 180 - A0 - B0;
    if (C0 > 10 && C0 < 150 && C0 % 5 === 0) {
      if (A0 !== B0 && A0 !== C0 && B0 !== C0) return { A: A0, B: B0, C: C0 };
    }
  }
  return { A: 50, B: 60, C: 70 };
};

const sideLabelTex = (name: TriName, side: 'AB' | 'BC' | 'CA') => {
  if (side === 'AB') return `${name.A}${name.B}`;
  if (side === 'BC') return `${name.B}${name.C}`;
  return `${name.C}${name.A}`;
};

const angleLabelTex = (name: TriName, vertex: 'A' | 'B' | 'C') => {
  const v = vertex === 'A' ? name.A : vertex === 'B' ? name.B : name.C;
  return `\\widehat{${v}}`;
};

// AB đối diện góc C; BC đối diện góc A; CA đối diện góc B
const oppositeAngleOfSide = (side: 'AB' | 'BC' | 'CA'): 'A' | 'B' | 'C' => {
  if (side === 'AB') return 'C';
  if (side === 'BC') return 'A';
  return 'B';
};

// góc A đối diện BC; góc B đối diện CA; góc C đối diện AB
const oppositeSideOfAngle = (vertex: 'A' | 'B' | 'C'): 'AB' | 'BC' | 'CA' => {
  if (vertex === 'A') return 'BC';
  if (vertex === 'B') return 'CA';
  return 'AB';
};

const toKey = (arr: string[]) => arr.join('|');

export const AngleSideRelationTriangle: React.FC = () => {
  const [problem, setProblem] = useState<Problem>(() => {
    const name = pick(TRI_NAMES);
    const mode: Mode = Math.random() < 0.5 ? 'givenSides' : 'givenAngles';
    if (mode === 'givenSides') {
      const { AB, BC, CA } = makeTriangleSides();
      return { mode, name, AB, BC, CA };
    }
    const ang = makeTriangleAngles();
    return { mode, name, angleA: ang.A, angleB: ang.B, angleC: ang.C };
  });

  const [sel1, setSel1] = useState<string>('');
  const [sel2, setSel2] = useState<string>('');
  const [sel3, setSel3] = useState<string>('');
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
  }, [problem, checked, ok, showSolution, sel1, sel2, sel3]);

  const resetAnswer = () => {
    setSel1('');
    setSel2('');
    setSel3('');
    setChecked(false);
    setOk(null);
    setShowSolution(false);
  };

  const newProblem = () => {
    const name = pick(TRI_NAMES);
    const mode: Mode = Math.random() < 0.5 ? 'givenSides' : 'givenAngles';
    const next: Problem =
      mode === 'givenSides'
        ? (() => {
            const { AB, BC, CA } = makeTriangleSides();
            return { mode, name, AB, BC, CA };
          })()
        : (() => {
            const ang = makeTriangleAngles();
            return { mode, name, angleA: ang.A, angleB: ang.B, angleC: ang.C };
          })();

    setProblem(next);
    resetAnswer();
  };

  const options = useMemo(() => {
    const name = problem.name;
    if (problem.mode === 'givenSides') {
      return [
        { key: 'A', tex: angleLabelTex(name, 'A') },
        { key: 'B', tex: angleLabelTex(name, 'B') },
        { key: 'C', tex: angleLabelTex(name, 'C') }
      ];
    }
    return [
      { key: 'AB', tex: sideLabelTex(name, 'AB') },
      { key: 'BC', tex: sideLabelTex(name, 'BC') },
      { key: 'CA', tex: sideLabelTex(name, 'CA') }
    ];
  }, [problem]);

  const correctOrder = useMemo(() => {
    if (problem.mode === 'givenSides') {
      const AB = problem.AB ?? 0;
      const BC = problem.BC ?? 0;
      const CA = problem.CA ?? 0;

      const pairs: Array<{ angleKey: 'A' | 'B' | 'C'; sideValue: number }> = [
        { angleKey: oppositeAngleOfSide('BC'), sideValue: BC },
        { angleKey: oppositeAngleOfSide('CA'), sideValue: CA },
        { angleKey: oppositeAngleOfSide('AB'), sideValue: AB }
      ];

      pairs.sort((p, q) => p.sideValue - q.sideValue);
      return pairs.map((p) => p.angleKey);
    }

    const A = problem.angleA ?? 0;
    const B = problem.angleB ?? 0;
    const C = problem.angleC ?? 0;

    const angPairs: Array<{ angleKey: 'A' | 'B' | 'C'; angleValue: number }> = [
      { angleKey: 'A', angleValue: A },
      { angleKey: 'B', angleValue: B },
      { angleKey: 'C', angleValue: C }
    ];
    angPairs.sort((p, q) => p.angleValue - q.angleValue);
    return angPairs.map((p) => oppositeSideOfAngle(p.angleKey));
  }, [problem]);

  const correctKey = useMemo(() => toKey(correctOrder), [correctOrder]);

  const userOrder = useMemo(() => [sel1, sel2, sel3].filter((s) => s.trim().length > 0), [sel1, sel2, sel3]);
  const userKey = useMemo(() => toKey(userOrder), [userOrder]);

  const hasDuplicate = useMemo(() => {
    const a = [sel1, sel2, sel3].filter(Boolean);
    return new Set(a).size !== a.length;
  }, [sel1, sel2, sel3]);

  const canCheck = useMemo(() => sel1 !== '' && sel2 !== '' && sel3 !== '' && !hasDuplicate, [sel1, sel2, sel3, hasDuplicate]);

  const handleCheck = () => {
    setChecked(true);
    if (!canCheck) {
      setOk(false);
      return;
    }
    setOk(userKey === correctKey);
  };

  const texProblem = useMemo(() => {
    const name = problem.name;
    if (problem.mode === 'givenSides') {
      const AB = problem.AB ?? 0;
      const BC = problem.BC ?? 0;
      const CA = problem.CA ?? 0;
      return String.raw`\textbf{Dạng 1: Cho 3 cạnh.}\ \text{Trong }\triangle ${name.A}${name.B}${name.C},\ 
      ${sideLabelTex(name, 'AB')}=${AB},\ ${sideLabelTex(name, 'BC')}=${BC},\ ${sideLabelTex(name, 'CA')}=${CA}.\ 
      \text{Hãy sắp xếp các góc theo thứ tự tăng dần.}`;
    }

    const A = problem.angleA ?? 0;
    const B = problem.angleB ?? 0;
    const C = problem.angleC ?? 0;
    return String.raw`\textbf{Dạng 2: Cho 3 góc.}\ \text{Trong }\triangle ${name.A}${name.B}${name.C},\ 
    ${angleLabelTex(name, 'A')}=${A}^\circ,\ ${angleLabelTex(name, 'B')}=${B}^\circ,\ ${angleLabelTex(name, 'C')}=${C}^\circ.\ 
    \text{Hãy sắp xếp các cạnh theo thứ tự tăng dần.}`;
  }, [problem]);

  const texHint = useMemo(() => String.raw`\textbf{Ghi nhớ: }\ \text{Góc lớn hơn } \Longleftrightarrow \text{ cạnh đối diện lớn hơn.}`, []);

  const solutionTexLines = useMemo(() => {
    const name = problem.name;

    if (problem.mode === 'givenSides') {
      const AB = problem.AB ?? 0;
      const BC = problem.BC ?? 0;
      const CA = problem.CA ?? 0;

      const mapLine = String.raw`\text{Góc đối diện: } 
      ${sideLabelTex(name, 'BC')}\ \text{đối diện } ${angleLabelTex(name, 'A')},\ 
      ${sideLabelTex(name, 'CA')}\ \text{đối diện } ${angleLabelTex(name, 'B')},\ 
      ${sideLabelTex(name, 'AB')}\ \text{đối diện } ${angleLabelTex(name, 'C')}.`;

      const compareLine = String.raw`\text{So sánh các cạnh: }\ 
      ${sideLabelTex(name, 'AB')}=${AB},\ ${sideLabelTex(name, 'BC')}=${BC},\ ${sideLabelTex(name, 'CA')}=${CA}\ 
      \Rightarrow\ \text{sắp xếp tăng dần theo số.}`;

      const orderTex = correctOrder.map((k) => angleLabelTex(name, k as 'A' | 'B' | 'C')).join(' < ');
      const resultLine = String.raw`\textbf{Kết luận: } ${orderTex}.`;

      return [mapLine, compareLine, resultLine];
    }

    const A = problem.angleA ?? 0;
    const B = problem.angleB ?? 0;
    const C = problem.angleC ?? 0;

    const mapLine = String.raw`\text{Cạnh đối diện: } 
    ${angleLabelTex(name, 'A')}\ \text{đối diện } ${sideLabelTex(name, 'BC')},\ 
    ${angleLabelTex(name, 'B')}\ \text{đối diện } ${sideLabelTex(name, 'CA')},\ 
    ${angleLabelTex(name, 'C')}\ \text{đối diện } ${sideLabelTex(name, 'AB')}.`;

    const compareLine = String.raw`\text{So sánh các góc: }\ 
    ${angleLabelTex(name, 'A')}=${A}^\circ,\ ${angleLabelTex(name, 'B')}=${B}^\circ,\ ${angleLabelTex(name, 'C')}=${C}^\circ\ 
    \Rightarrow\ \text{sắp xếp tăng dần theo số.}`;

    const orderTex = correctOrder.map((k) => sideLabelTex(name, k as 'AB' | 'BC' | 'CA')).join(' < ');
    const resultLine = String.raw`\textbf{Kết luận: } ${orderTex}.`;

    return [mapLine, compareLine, resultLine];
  }, [problem, correctOrder]);

  const renderOptionTex = (key: string) => {
    const found = options.find((o) => o.key === key);
    return found ? found.tex : key;
  };

  const chosenTex = useMemo(() => {
    if (!sel1 || !sel2 || !sel3) return String.raw`\text{(chưa đủ)}`;
    return `${renderOptionTex(sel1)} < ${renderOptionTex(sel2)} < ${renderOptionTex(sel3)}`;
  }, [sel1, sel2, sel3, options]);

  const answerTex = useMemo(() => {
    const name = problem.name;
    // correctOrder là key; render thành tex tương ứng
    const texArr = correctOrder.map((k) => {
      if (problem.mode === 'givenSides') return angleLabelTex(name, k as 'A' | 'B' | 'C');
      return sideLabelTex(name, k as 'AB' | 'BC' | 'CA');
    });
    return texArr.join(' < ');
  }, [correctOrder, problem]);

  return (
    <div className="calculator-container" ref={wrapRef}>
      <h2>Quan hệ giữa góc và cạnh đối diện trong tam giác</h2>
      <p style={{ marginBottom: 12, color: '#0f766e' }}>
        Cạnh đối diện với góc lớn hơn thì <b>dài hơn</b> (và ngược lại).
      </p>

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
        <button className="btn" type="button" onClick={newProblem}>
          🎲 Tạo bài mới
        </button>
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
        <div style={{ marginTop: 10, fontWeight: 700, color: '#0f766e' }}>{`$${texProblem}$`}</div>

        <div style={{ marginTop: 10, padding: 10, background: '#ecfeff', borderRadius: 10 }}>
          <div style={{ fontWeight: 800, color: '#0d9488', marginBottom: 6 }}>Mẹo nhớ nhanh</div>
          <div style={{ color: '#0f766e', fontWeight: 700 }}>{`$${texHint}$`}</div>
        </div>

        <div style={{ marginTop: 14 }}>
          <div style={{ fontWeight: 800, color: '#0d9488', marginBottom: 8 }}>
            Chọn thứ tự tăng dần (trái → phải):
          </div>

          {hasDuplicate && (
            <div
              style={{
                marginBottom: 10,
                padding: 10,
                borderRadius: 10,
                background: '#fee2e2',
                border: '2px solid #fca5a5',
                color: '#991b1b',
                fontWeight: 800
              }}
            >
              ⚠️ Không được chọn trùng nhau.
            </div>
          )}

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <select
              className="input"
              value={sel1}
              onChange={(e) => {
                setSel1(e.target.value);
                setChecked(false);
                setOk(null);
              }}
            >
              <option value="">(Chọn 1)</option>
              {options.map((o) => (
                <option key={o.key} value={o.key}>
                  {o.key}
                </option>
              ))}
            </select>

            <span style={{ fontWeight: 900, color: '#0f766e' }}>{`$<$`}</span>

            <select
              className="input"
              value={sel2}
              onChange={(e) => {
                setSel2(e.target.value);
                setChecked(false);
                setOk(null);
              }}
            >
              <option value="">(Chọn 2)</option>
              {options.map((o) => (
                <option key={o.key} value={o.key}>
                  {o.key}
                </option>
              ))}
            </select>

            <span style={{ fontWeight: 900, color: '#0f766e' }}>{`$<$`}</span>

            <select
              className="input"
              value={sel3}
              onChange={(e) => {
                setSel3(e.target.value);
                setChecked(false);
                setOk(null);
              }}
            >
              <option value="">(Chọn 3)</option>
              {options.map((o) => (
                <option key={o.key} value={o.key}>
                  {o.key}
                </option>
              ))}
            </select>

            <button className="btn" type="button" onClick={handleCheck} style={{ height: 42 }}>
              Kiểm tra
            </button>
          </div>

          <div style={{ marginTop: 10, color: '#0f766e', fontWeight: 800 }}>
            Bạn đã chọn: <span style={{ fontWeight: 900 }}>{`$${chosenTex}$`}</span>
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
                fontWeight: 900
              }}
            >
              {canCheck
                ? ok
                  ? '✅ Đúng rồi!'
                  : '❌ Chưa đúng. Bấm “Xem lời giải” để hiểu cách làm.'
                : '⚠️ Hãy chọn đủ 3 mục (không trùng nhau) rồi mới kiểm tra.'}
            </div>
          )}
        </div>
      </div>

      {showSolution && (
        <div className="result-box" style={{ marginTop: 16 }}>
          <h3>Lời giải</h3>
          <div className="result-content" style={{ lineHeight: 1.9 }}>
            {solutionTexLines.map((line, i) => (
              <p key={i} style={{ margin: '8px 0' }}>
                {`$${line}$`}
              </p>
            ))}

            <div style={{ marginTop: 12, padding: 12, background: '#eff6ff', borderRadius: 10 }}>
              <b>Đáp án đúng:</b> <span style={{ fontWeight: 900 }}>{`$${answerTex}$`}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
