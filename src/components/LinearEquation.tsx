// src/components/LinearEquation.tsx
import React, { useEffect, useMemo, useRef, useState } from 'react';

declare global {
  interface Window {
    MathJax?: any;
  }
}

const fmt = (x: number, maxDecimals = 6) => {
  if (!Number.isFinite(x)) return String(x);
  const s = x.toFixed(maxDecimals);
  const t = s.replace(/\.0+$/, '').replace(/(\.\d*?)0+$/, '$1');
  return t === '-0' ? '0' : t;
};

const numTex = (raw: string) => {
  const v = Number(raw);
  if (!raw || Number.isNaN(v)) return raw || '?';
  return fmt(v);
};

export const LinearEquation: React.FC = () => {
  const [a, setA] = useState<string>('');
  const [b, setB] = useState<string>('');
  const [showResult, setShowResult] = useState(false);

  const wrapRef = useRef<HTMLDivElement | null>(null);

  const coeffA = useMemo(() => Number(a), [a]);
  const coeffB = useMemo(() => Number(b), [b]);

  const isAValid = a.trim() !== '' && Number.isFinite(coeffA);
  const isBValid = b.trim() !== '' && Number.isFinite(coeffB);

  const polyTex = useMemo(() => {
    // P(x) = ax + b
    const A = isAValid ? numTex(a) : 'a';

    const bVal = isBValid ? coeffB : null;
    const bPart =
      bVal === null
        ? '+ b'
        : bVal === 0
          ? ''
          : bVal > 0
            ? `+ ${fmt(bVal)}`
            : `- ${fmt(Math.abs(bVal))}`;

    return String.raw`P(x)=(${A})x ${bPart}`;
  }, [a, b, coeffA, coeffB, isAValid, isBValid]);

  const rootInfo = useMemo(() => {
    if (!isAValid || !isBValid) return null;

    // nghiệm của P(x)=0
    if (coeffA === 0) {
      if (coeffB === 0) return { kind: 'infinite' as const, message: 'P(x) = 0 với mọi x (vô số nghiệm).' };
      return { kind: 'none' as const, message: 'P(x) = b ≠ 0 nên không có nghiệm.' };
    }

    const x0 = -coeffB / coeffA;
    return { kind: 'one' as const, x0 };
  }, [isAValid, isBValid, coeffA, coeffB]);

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
  }, [polyTex, showResult, rootInfo]);

  const handleSolve = () => {
    if (!isAValid || !isBValid) {
      alert('Vui lòng nhập đầy đủ hệ số a và b.');
      return;
    }
    setShowResult(true);
  };

  return (
    <div className="calculator-container" ref={wrapRef}>
      <h2>Tìm nghiệm của đa thức 1 biến</h2>
      <p style={{ marginBottom: 14, color: '#0f766e' }}>
        Đa thức bậc nhất: <b>{`$${polyTex}$`}</b>
      </p>

      <div className="input-group">
        <label>Hệ số $a$:</label>
        <input
          type="number"
          value={a}
          onChange={(e) => {
            setA(e.target.value);
            setShowResult(false);
          }}
          placeholder="Nhập a"
          step="any"
        />
      </div>

      <div className="input-group">
        <label>Hệ số $b$:</label>
        <input
          type="number"
          value={b}
          onChange={(e) => {
            setB(e.target.value);
            setShowResult(false);
          }}
          placeholder="Nhập b"
          step="any"
        />
      </div>

      <button className="btn" onClick={handleSolve} type="button">
        Tìm nghiệm
      </button>

      {showResult && rootInfo && (
        <div className="result-box">
          <h3>Kết quả:</h3>
          <div className="result-content">
            <p style={{ marginBottom: 10 }}>{`Đặt $P(x)=0$:`}</p>
            <p style={{ margin: '6px 0' }}>{`$${polyTex}=0$`}</p>

            {rootInfo.kind === 'one' && (
              <>
                <p style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0d9488', margin: '12px 0' }}>
                  {`Nghiệm: $x = ${fmt(rootInfo.x0)}$`}
                </p>

                <div style={{ marginTop: 14, padding: 14, background: '#f0fdfa', borderRadius: 10 }}>
                  <p style={{ margin: 0, fontWeight: 800 }}>Cách làm:</p>
                  <p style={{ margin: '8px 0 0 0' }}>
                    {`$ax+b=0 \\Rightarrow ax=-b \\Rightarrow x=\\dfrac{-b}{a}$`}
                  </p>
                  <p style={{ margin: '8px 0 0 0' }}>
                    {`$x=\\dfrac{-(${numTex(b)})}{${numTex(a)}} = ${fmt(rootInfo.x0)}$`}
                  </p>
                </div>
              </>
            )}

            {rootInfo.kind === 'none' && (
              <p style={{ fontSize: '1.15rem', fontWeight: 800, color: '#dc2626', marginTop: 12 }}>
                {rootInfo.message}
              </p>
            )}

            {rootInfo.kind === 'infinite' && (
              <p style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0d9488', marginTop: 12 }}>
                {rootInfo.message}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
