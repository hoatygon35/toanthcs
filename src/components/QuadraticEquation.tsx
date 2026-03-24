import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MathService } from '../services/MathService';

declare global {
  interface Window {
    MathJax?: any;
  }
}

type QuadResult = { solutions: number[]; delta: number; message: string };

const fmt = (x: number, maxDecimals = 2) => {
  if (!Number.isFinite(x)) return String(x);
  // làm tròn rồi bỏ .00 / số 0 thừa
  const s = x.toFixed(maxDecimals);
  return s.replace(/\.0+$/, '').replace(/(\.\d*?)0+$/, '$1');
};

const fmtInput = (s: string) => {
  const n = Number(String(s).replace(',', '.').trim());
  return Number.isFinite(n) ? n : NaN;
};

const buildQuadraticLatex = (a: number, b: number, c: number) => {
  // dựng ax^2 + bx + c = 0 gọn đẹp, tránh "+ (-2)x"
  const term = (coef: number, body: string, isFirst: boolean) => {
    if (coef === 0) return '';
    const sign = coef > 0 ? (isFirst ? '' : ' + ') : isFirst ? '-' : ' - ';
    const abs = Math.abs(coef);

    // hệ số 1/-1 thì ẩn hệ số (trừ hằng số)
    const coefStr =
      body.length > 0
        ? abs === 1
          ? ''
          : fmt(abs)
        : fmt(abs);

    return `${sign}${coefStr}${body}`;
  };

  const A = term(a, 'x^2', true);
  const B = term(b, 'x', A.length === 0);
  const C = term(c, '', A.length === 0 && B.length === 0);

  const left = (A + B + C).trim() || '0';
  return `${left} = 0`;
};

export const QuadraticEquation: React.FC = () => {
  const [a, setA] = useState<string>('');
  const [b, setB] = useState<string>('');
  const [c, setC] = useState<string>('');

  const [result, setResult] = useState<QuadResult | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [error, setError] = useState<string>('');

  const boxRef = useRef<HTMLDivElement | null>(null);
  const [renderKey, setRenderKey] = useState(0);

  const coeffA = useMemo(() => fmtInput(a), [a]);
  const coeffB = useMemo(() => fmtInput(b), [b]);
  const coeffC = useMemo(() => fmtInput(c), [c]);

  const equationLatex = useMemo(() => {
    if (!Number.isFinite(coeffA) || !Number.isFinite(coeffB) || !Number.isFinite(coeffC)) return '';
    return buildQuadraticLatex(coeffA, coeffB, coeffC);
  }, [coeffA, coeffB, coeffC]);

  const handleSolve = () => {
    setError('');

    if (!Number.isFinite(coeffA) || !Number.isFinite(coeffB) || !Number.isFinite(coeffC)) {
      setError('Vui lòng nhập đầy đủ và đúng định dạng các hệ số a, b, c.');
      setShowResult(false);
      setResult(null);
      setRenderKey((k) => k + 1);
      return;
    }

    const solution = MathService.solveQuadraticEquation(coeffA, coeffB, coeffC);
    setResult(solution);
    setShowResult(true);
    setRenderKey((k) => k + 1);
  };

  // ✅ MathJax render ngay từ đầu + mỗi khi nội dung LaTeX thay đổi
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
  }, [renderKey, showResult, equationLatex]);

  return (
    <div className="calculator-container" ref={boxRef}>
      <h2>Giải Phương Trình Bậc Hai</h2>

      <p style={{ marginBottom: '20px', color: '#0f766e' }}>
        {'Giải phương trình dạng: $ax^2 + bx + c = 0$'}
      </p>

      <div className="input-group">
        <label>{'Hệ số $a$:'}</label>
        <input
          type="number"
          value={a}
          onChange={(e) => {
            setA(e.target.value);
            setRenderKey((k) => k + 1);
          }}
          placeholder="Nhập hệ số a"
          step="any"
        />
      </div>

      <div className="input-group">
        <label>{'Hệ số $b$:'}</label>
        <input
          type="number"
          value={b}
          onChange={(e) => {
            setB(e.target.value);
            setRenderKey((k) => k + 1);
          }}
          placeholder="Nhập hệ số b"
          step="any"
        />
      </div>

      <div className="input-group">
        <label>{'Hệ số $c$:'}</label>
        <input
          type="number"
          value={c}
          onChange={(e) => {
            setC(e.target.value);
            setRenderKey((k) => k + 1);
          }}
          placeholder="Nhập hệ số c"
          step="any"
        />
      </div>

      <button className="btn" onClick={handleSolve}>
        Giải Phương Trình
      </button>

      {error && (
        <div
          style={{
            marginTop: 12,
            padding: 12,
            borderRadius: 10,
            background: '#fee2e2',
            border: '2px solid #fca5a5',
            color: '#991b1b',
            fontWeight: 600
          }}
        >
          ⚠️ {error}
        </div>
      )}

      {showResult && result && (
        <div className="result-box">
          <h3>Kết quả:</h3>
          <div className="result-content">
            {equationLatex && <p>{`Phương trình: $${equationLatex}$`}</p>}

            {/* a != 0: PT bậc hai */}
            {Number.isFinite(coeffA) && coeffA !== 0 && (
              <>
                <p style={{ marginTop: '15px' }}>
                  <strong>{'Tính Delta ($\\Delta$):'}</strong>
                </p>

                <p>
                  {`$\\Delta = b^2 - 4ac = (${fmt(coeffB)})^2 - 4\\cdot(${fmt(coeffA)})\\cdot(${fmt(coeffC)}) = ${fmt(
                    result.delta
                  )}$`}
                </p>

                <p style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#0d9488', margin: '15px 0' }}>
                  {result.message}
                </p>

                {result.solutions.length === 1 && (
                  <p style={{ fontSize: '1.25rem', color: '#0d9488' }}>
                    {`$x = \\dfrac{-b}{2a} = \\dfrac{-(${fmt(coeffB)})}{2\\cdot(${fmt(coeffA)})} = ${fmt(
                      result.solutions[0]
                    )}$`}
                  </p>
                )}

                {result.solutions.length === 2 && (
                  <>
                    <p style={{ fontSize: '1.25rem', color: '#0d9488' }}>
                      {`$x_1 = \\dfrac{-b + \\sqrt{\\Delta}}{2a} = ${fmt(result.solutions[0])}$`}
                    </p>
                    <p style={{ fontSize: '1.25rem', color: '#0d9488' }}>
                      {`$x_2 = \\dfrac{-b - \\sqrt{\\Delta}}{2a} = ${fmt(result.solutions[1])}$`}
                    </p>
                  </>
                )}

                <div style={{ marginTop: '20px', padding: '15px', background: '#f0fdfa', borderRadius: '8px' }}>
                  <p>
                    <strong>Nhận xét:</strong>
                  </p>
                  {result.delta > 0 && <p>{'• $\\Delta > 0$: Phương trình có 2 nghiệm phân biệt'}</p>}
                  {result.delta === 0 && <p>{'• $\\Delta = 0$: Phương trình có nghiệm kép'}</p>}
                  {result.delta < 0 && <p>{'• $\\Delta < 0$: Phương trình vô nghiệm (trong $\\mathbb{R}$)'}</p>}
                </div>
              </>
            )}

            {/* a == 0: PT bậc nhất hoặc vô nghiệm/vô số nghiệm (MathService quyết) */}
            {Number.isFinite(coeffA) && coeffA === 0 && (
              <div style={{ marginTop: 12, padding: 12, borderRadius: 10, background: '#fff7ed', border: '2px solid #fdba74' }}>
                <p style={{ fontWeight: 700, color: '#9a3412' }}>{result.message}</p>
                {/* Nếu MathService trả nghiệm dạng solutions */}
                {result.solutions?.length === 1 && <p>{`$x = ${fmt(result.solutions[0])}$`}</p>}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
