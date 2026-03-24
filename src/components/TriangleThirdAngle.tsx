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

export const TriangleThirdAngle: React.FC = () => {
  const [tri, setTri] = useState<TriName>(() => pickOne(TRI_NAMES));
  const [known1, setKnown1] = useState<number>(50);
  const [known2, setKnown2] = useState<number>(60);
  const [unknownVertex, setUnknownVertex] = useState<'A' | 'B' | 'C'>('C');

  const [answer, setAnswer] = useState('');
  const [checked, setChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  const [renderKey, setRenderKey] = useState(0);
  const boxRef = useRef<HTMLDivElement | null>(null);

  const correct = useMemo(() => {
    const c = 180 - known1 - known2;
    return c;
  }, [known1, known2]);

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
    // tạo 2 góc hợp lệ: tổng < 170 để góc còn lại >= 10
    let a = randInt(20, 80);
    let b = randInt(20, 80);
    while (a + b > 170) {
      a = randInt(20, 80);
      b = randInt(20, 80);
    }

    const triName = pickOne(TRI_NAMES);
    const unk: ('A' | 'B' | 'C')[] = ['A', 'B', 'C'];
    const u = pickOne(unk);

    setTri(triName);
    setKnown1(a);
    setKnown2(b);
    setUnknownVertex(u);

    setAnswer('');
    setChecked(false);
    setIsCorrect(null);
    setRenderKey((k) => k + 1);
  };

  const check = () => {
    const n = toNumber(answer);
    if (!Number.isFinite(n)) {
      setChecked(true);
      setIsCorrect(false);
      setRenderKey((k) => k + 1);
      return;
    }
    // cho phép sai số 0.01
    setChecked(true);
    setIsCorrect(Math.abs(n - correct) < 1e-2);
    setRenderKey((k) => k + 1);
  };

  // Map vertex letters to actual triangle labels
  const V = tri;
  const label = (v: 'A' | 'B' | 'C') => (v === 'A' ? V.A : v === 'B' ? V.B : V.C);

  // Choose which two are known depending on unknownVertex
  const [v1, v2, v3] = useMemo(() => {
    if (unknownVertex === 'A') return (['B', 'C', 'A'] as const);
    if (unknownVertex === 'B') return (['A', 'C', 'B'] as const);
    return (['A', 'B', 'C'] as const);
  }, [unknownVertex]);

  return (
    <div className="calculator-container">
      <h2>Tính góc còn lại của tam giác</h2>
      <p style={{ marginBottom: 16, color: '#0f766e' }}>
        Biết 2 góc của tam giác, hãy tính góc còn lại.
      </p>

      <button className="btn" onClick={newProblem}>🎲 Tạo bài mới</button>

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
        <div style={{ fontWeight: 700, color: '#0d9488', marginBottom: 10 }}>
          Đề bài:
        </div>

        <div style={{ lineHeight: 1.9 }}>
          {`Cho tam giác ${label('A')}${label('B')}${label('C')}. `}
          {`Biết $\\angle ${label(v1)} = ${known1}^\\circ$ và $\\angle ${label(v2)} = ${known2}^\\circ$. `}
          {`Tính $\\angle ${label(v3)}$.`}
        </div>

        <div style={{ marginTop: 14, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder={`Nhập số đo góc ${label(v3)} (độ)`}
            style={{ minWidth: 260 }}
          />
          <button className="btn" onClick={check}>Kiểm tra</button>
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
              {isCorrect ? '✅ Đúng rồi!' : '❌ Chưa đúng.'} Đáp án: {correct}°
            </div>

            <div style={{ marginTop: 10, background: 'white', borderRadius: 10, padding: 12, border: '2px solid #99f6e4' }}>
              <div style={{ fontWeight: 700, color: '#0d9488', marginBottom: 8 }}>Lời giải:</div>
              <div style={{ lineHeight: 1.9 }}>
                {`Ta có $\\angle ${label('A')} + \\angle ${label('B')} + \\angle ${label('C')} = 180^\\circ$.`}<br />
                {`Suy ra $\\angle ${label(v3)} = 180^\\circ - \\angle ${label(v1)} - \\angle ${label(v2)}$.`}<br />
                {`$\\angle ${label(v3)} = 180^\\circ - ${known1}^\\circ - ${known2}^\\circ = ${correct}^\\circ$.`}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
