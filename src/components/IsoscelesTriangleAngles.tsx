import React, { useEffect, useMemo, useRef, useState } from 'react';

declare global {
  interface Window {
    MathJax?: any;
  }
}

type TriName = { A: string; B: string; C: string };

const TRI_NAMES: TriName[] = [
  { A: 'A', B: 'B', C: 'C' },
  { A: 'M', B: 'N', C: 'P' },
  { A: 'D', B: 'E', C: 'F' },
  { A: 'X', B: 'Y', C: 'Z' },
  { A: 'H', B: 'K', C: 'L' },
  { A: 'P', B: 'Q', C: 'R' }
];

const randInt = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

const pickOne = <T,>(arr: T[]) => arr[randInt(0, arr.length - 1)];

const toNumber = (v: string) => {
  const n = Number(String(v).replace(',', '.').trim());
  return Number.isFinite(n) ? n : NaN;
};

type GivenType = 'vertex' | 'base';

export const IsoscelesTriangleAngles: React.FC = () => {
  const [tri, setTri] = useState<TriName>(() => pickOne(TRI_NAMES));
  const [apex, setApex] = useState<'A' | 'B' | 'C'>('A');
  const [givenType, setGivenType] = useState<GivenType>('base');
  const [givenAngle, setGivenAngle] = useState<number>(40);

  const [ans1, setAns1] = useState('');
  const [ans2, setAns2] = useState('');
  const [checked, setChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  const [renderKey, setRenderKey] = useState(0);
  const boxRef = useRef<HTMLDivElement | null>(null);

  const label = (v: 'A' | 'B' | 'C') => (v === 'A' ? tri.A : v === 'B' ? tri.B : tri.C);

  // LaTeX ký hiệu góc: \widehat{A}
  const hat = (vLabel: string) => `\\widehat{${vLabel}}`;

  // luôn có đúng 2 đỉnh đáy
  const baseVertices = useMemo((): { b1: 'A' | 'B' | 'C'; b2: 'A' | 'B' | 'C' } => {
    if (apex === 'A') return { b1: 'B', b2: 'C' };
    if (apex === 'B') return { b1: 'A', b2: 'C' };
    return { b1: 'A', b2: 'B' };
  }, [apex]);

  const { b1, b2 } = baseVertices;

  const correctAngles = useMemo(() => {
    if (givenType === 'vertex') {
      const V = givenAngle;
      const B = (180 - V) / 2;
      return { vertex: V, base1: B, base2: B };
    } else {
      const B = givenAngle;
      const V = 180 - 2 * B;
      return { vertex: V, base1: B, base2: B };
    }
  }, [givenType, givenAngle]);

  // ======= sinh số đẹp =======
  const randomEven = (minEven: number, maxEven: number) => randInt(minEven / 2, maxEven / 2) * 2;
  const randomStep = (min: number, max: number, step: 5 | 10) => randInt(min / step, max / step) * step;
  // ===========================

  // typeset khi renderKey/checked đổi
  useEffect(() => {
    const mj = (window as any).MathJax;
    const node = boxRef.current;
    if (!mj || !node) return;

    try {
      if (typeof mj.typesetClear === 'function') mj.typesetClear([node]);
      mj.typesetPromise?.([node]).catch((e: any) => console.log(e));
    } catch (e) {
      console.log(e);
    }
  }, [renderKey, checked]);

  const newProblem = () => {
    // reset sạch UI trước
    setAns1('');
    setAns2('');
    setChecked(false);
    setIsCorrect(null);

    const triName = pickOne(TRI_NAMES);
    const chosenApex = pickOne(['A', 'B', 'C'] as const);
    const gt: GivenType = Math.random() < 0.5 ? 'vertex' : 'base';

    let angle = 40;
    if (gt === 'vertex') {
      angle = randomEven(20, 120); // góc đỉnh chẵn
      if (180 - angle <= 0) angle = 40;
    } else {
      const step: 5 | 10 = Math.random() < 0.5 ? 5 : 10;
      angle = randomStep(20, 80, step); // góc đáy bội 5/10
      if (180 - 2 * angle <= 0) angle = 30;
    }

    setTri(triName);
    setApex(chosenApex);
    setGivenType(gt);
    setGivenAngle(angle);

    // ép MathJax render lại
    setRenderKey((k) => k + 1);
  };

  const check = () => {
    const n1 = toNumber(ans1);
    const n2 = toNumber(ans2);

    const base = correctAngles.base1;
    const vertex = correctAngles.vertex;

    if (!Number.isFinite(n1) || !Number.isFinite(n2)) {
      setChecked(true);
      setIsCorrect(false);
      setRenderKey((k) => k + 1);
      return;
    }

    const remain: number[] = givenType === 'vertex' ? [base, base] : [vertex, base];
    const user = [n1, n2].sort((a, b) => a - b);
    const corr = remain.sort((a, b) => a - b);

    const ok = Math.abs(user[0] - corr[0]) < 1e-2 && Math.abs(user[1] - corr[1]) < 1e-2;

    setChecked(true);
    setIsCorrect(ok);
    setRenderKey((k) => k + 1);
  };

  const apexLabel = label(apex);
  const b1Label = label(b1);
  const b2Label = label(b2);
  const triName = `${label('A')}${label('B')}${label('C')}`;

  const problemNode = useMemo(() => {
    if (givenType === 'vertex') {
      return (
        <>
          <span>{`Cho tam giác ${triName} cân tại ${apexLabel}. Biết `}</span>
          <span>{`$${hat(apexLabel)} = ${givenAngle}^\\circ$`}</span>
          <span>{`. Tính `}</span>
          <span>{`$${hat(b1Label)}$`}</span>
          <span>{` và `}</span>
          <span>{`$${hat(b2Label)}$`}</span>
          <span>.</span>
        </>
      );
    }
    return (
      <>
        <span>{`Cho tam giác ${triName} cân tại ${apexLabel}. Biết `}</span>
        <span>{`$${hat(b1Label)} = ${givenAngle}^\\circ$`}</span>
        <span>{`. Tính `}</span>
        <span>{`$${hat(apexLabel)}$`}</span>
        <span>{` và `}</span>
        <span>{`$${hat(b2Label)}$`}</span>
        <span>.</span>
      </>
    );
  }, [givenType, triName, apexLabel, b1Label, b2Label, givenAngle]);

  const solutionLines = useMemo(() => {
    const B = correctAngles.base1;
    const V = correctAngles.vertex;

    if (givenType === 'vertex') {
      return [
        `Vì tam giác ${triName} cân tại ${apexLabel} nên $${hat(b1Label)} = ${hat(b2Label)}$.`,
        `Ta có $${hat(apexLabel)} + ${hat(b1Label)} + ${hat(b2Label)} = 180^\\circ$.`,
        `Suy ra $${givenAngle}^\\circ + 2${hat(b1Label)} = 180^\\circ \\Rightarrow 2${hat(b1Label)} = ${
          180 - givenAngle
        }^\\circ$.`,
        `Vậy $${hat(b1Label)} = ${hat(b2Label)} = \\dfrac{${180 - givenAngle}}{2}^\\circ = ${B}^\\circ$.`
      ];
    }

    return [
      `Vì tam giác ${triName} cân tại ${apexLabel} nên $${hat(b1Label)} = ${hat(b2Label)} = ${givenAngle}^\\circ$.`,
      `Ta có $${hat(apexLabel)} + ${hat(b1Label)} + ${hat(b2Label)} = 180^\\circ$.`,
      `Suy ra $${hat(apexLabel)} = 180^\\circ - 2\\cdot ${givenAngle}^\\circ = ${V}^\\circ$.`
    ];
  }, [givenType, correctAngles, triName, apexLabel, b1Label, b2Label, givenAngle]);

  const answerLatex = useMemo(() => {
    const B = correctAngles.base1;
    const V = correctAngles.vertex;

    if (givenType === 'vertex') {
      return `$${hat(b1Label)} = ${B}^\\circ,\\ ${hat(b2Label)} = ${B}^\\circ$`;
    }
    return `$${hat(apexLabel)} = ${V}^\\circ,\\ ${hat(b2Label)} = ${B}^\\circ$`;
  }, [givenType, correctAngles, apexLabel, b1Label, b2Label]);

  return (
    <div className="calculator-container">
      <h2>Tam giác cân – tính các góc</h2>

      {/* ✅ không còn "dư \" vì không dùng \\ trong text */}
      <p style={{ marginBottom: 16, color: '#0f766e' }}>
        {'Bài tự sinh: ký hiệu góc dạng $\\widehat{A}$; dấu độ dùng $^\\circ$; số đo đẹp (đỉnh chẵn / đáy bội 5-10).'}
      </p>

      <button className="btn" onClick={newProblem}>
        🎲 Tạo bài mới
      </button>

      <div
        ref={boxRef}
        style={{
          marginTop: 16,
          background: '#f0fdfa',
          border: '2px solid #5eead4',
          borderRadius: 12,
          padding: 16
        }}
      >
        <div style={{ fontWeight: 700, color: '#0d9488', marginBottom: 10 }}>Đề bài:</div>

        <div style={{ lineHeight: 1.9 }}>{problemNode}</div>

        <div style={{ marginTop: 14, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <input
            value={ans1}
            onChange={(e) => setAns1(e.target.value)}
            placeholder="Nhập góc cần tìm thứ 1 (độ)"
            style={{ minWidth: 240 }}
          />
          <input
            value={ans2}
            onChange={(e) => setAns2(e.target.value)}
            placeholder="Nhập góc cần tìm thứ 2 (độ)"
            style={{ minWidth: 240 }}
          />
          <button className="btn" onClick={check}>
            Kiểm tra
          </button>
        </div>

        {checked && (
          <div style={{ marginTop: 14 }}>
            <div
              style={{
                padding: 12,
                borderRadius: 10,
                background: isCorrect ? '#ecfdf5' : '#fee2e2',
                border: `2px solid ${isCorrect ? '#86efac' : '#fca5a5'}`,
                color: isCorrect ? '#065f46' : '#991b1b',
                fontWeight: 700
              }}
            >
              {isCorrect ? '✅ Đúng rồi!' : '❌ Chưa đúng.'}
            </div>

            <div
              style={{
                marginTop: 10,
                background: 'white',
                borderRadius: 10,
                padding: 12,
                border: '2px solid #99f6e4'
              }}
            >
              <div style={{ fontWeight: 700, color: '#0d9488', marginBottom: 8 }}>Lời giải:</div>

              <div style={{ lineHeight: 1.9 }}>
                {solutionLines.map((line, idx) => (
                  <div key={idx}>
                    {line}
                    {idx !== solutionLines.length - 1 && <br />}
                  </div>
                ))}
              </div>

              <div style={{ marginTop: 10, fontWeight: 700, color: '#065f46' }}>
                Đáp án: {answerLatex}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
