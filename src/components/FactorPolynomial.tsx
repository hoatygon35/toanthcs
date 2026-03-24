import React, { useEffect, useRef, useState } from 'react';

declare global {
  interface Window {
    nerdamer: any;
    MathJax?: any;
  }
}

export const FactorPolynomial: React.FC = () => {
  const [polynomial, setPolynomial] = useState<string>('');
  const [resultTex, setResultTex] = useState<string>(''); // TeX "trần"
  const [steps, setSteps] = useState<string[]>([]);
  const [showResult, setShowResult] = useState(false);
  const [error, setError] = useState<string>('');
  const [renderKey, setRenderKey] = useState(0);

  const mathRef = useRef<HTMLDivElement | null>(null);

  // MathJax re-typeset correctly on each change
  useEffect(() => {
    if (!showResult) return;
    const mj = (window as any).MathJax;
    const node = mathRef.current;
    if (!mj || !node) return;

    try {
      if (typeof mj.typesetClear === 'function') {
        mj.typesetClear([node]);
      }
      mj.typesetPromise?.([node]).catch((err: any) => console.log(err));
    } catch (e) {
      console.log(e);
    }
  }, [showResult, renderKey]);

  // =========================
  // Helpers: normalize input
  // =========================
  const normalizeInputForNerdamer = (raw: string) => {
    let s = raw.trim();
    s = s.replace(/\s+/g, '').replace(/−/g, '-');

    // 3x -> 3*x
    s = s.replace(/(\d)([a-zA-Z])/g, '$1*$2');

    // x( ... ) -> x*( ... )
    s = s.replace(/([a-zA-Z])\(/g, '$1*(');

    // )( -> )*(
    s = s.replace(/\)\(/g, ')*(');

    // )(x -> )*x, )2 -> )*2
    s = s.replace(/\)([a-zA-Z0-9])/g, ')*$1');

    // xy -> x*y
    s = s.replace(/([a-zA-Z])([a-zA-Z])/g, '$1*$2');

    // ^ -> ** for nerdamer
    s = s.replace(/\^/g, '**');

    return s;
  };

  // =========================
  // Helpers: TeX formatting
  // =========================
  const fallbackLatex = (expr: string) => {
    let t = expr;
    t = t.replace(/\*\*/g, '^');
    t = t.replace(/\*/g, '\\cdot ');
    return t;
  };

  const safeToTeX = (exprNerd: string) => {
    try {
      const nerdamer = window.nerdamer;
      const obj = nerdamer(exprNerd);
      if (obj && typeof obj.toTeX === 'function') return obj.toTeX();
      return fallbackLatex(exprNerd);
    } catch {
      return fallbackLatex(exprNerd);
    }
  };

  // ======================================
  // Normalize factor style: (-3+x) -> (x-3), (3+x)->(x+3)
  // ======================================
  const normalizeBinomOrder = (s: string) => {
    const re = /\(\s*([+-]?\d+)\s*\+\s*([a-zA-Z])\s*\)/g;
    return s.replace(re, (_m, cStr, v) => {
      const c = parseInt(cStr, 10);
      if (Number.isNaN(c)) return `(${cStr}+${v})`;
      if (c < 0) return `(${v}${c})`; // x-3
      return `(${v}+${c})`;
    });
  };

  const normalizeFactorString = (factoredStr: string) => {
    let s = factoredStr;
    s = normalizeBinomOrder(s);
    s = s.replace(/\+\s*-\s*/g, '-'); // x+-3 -> x-3
    return s;
  };

  // =========================
  // Steps
  // =========================
  const generateSteps = (originalTex: string, factoredTex: string) => {
    return [`Đa thức ban đầu: $${originalTex}$`, `Kết quả: $${factoredTex}$`];
  };

  // =========================
  // Analyze
  // =========================
  const handleAnalyze = () => {
    setError('');

    if (!polynomial.trim()) {
      setError('Vui lòng nhập đa thức cần phân tích');
      setShowResult(false);
      return;
    }

    try {
      const nerdamer = window.nerdamer;
      if (!nerdamer) {
        setError('Đang tải thư viện toán học... Vui lòng thử lại sau vài giây');
        setShowResult(false);
        return;
      }

      // Hide first to avoid “stale” math
      setShowResult(false);

      const inputN = normalizeInputForNerdamer(polynomial);

      const factoredObj = nerdamer(`factor(${inputN})`);
      let factoredStr = factoredObj.toString();
      factoredStr = normalizeFactorString(factoredStr);

      const originalTex = safeToTeX(inputN);
      const factoredTex = safeToTeX(factoredStr);

      // resultTex = TeX trần, KHÔNG bọc $ ở đây
      setResultTex(factoredTex);
      setSteps(generateSteps(originalTex, factoredTex));

      setRenderKey((k) => k + 1);
      setShowResult(true);
    } catch (err: any) {
      console.error('Lỗi phân tích:', err);
      setError(`Không thể phân tích đa thức này. Lỗi: ${err?.message || 'Vui lòng kiểm tra cú pháp'}`);
      setShowResult(false);
    }
  };

  return (
    <div className="calculator-container">
      <h2>Phân Tích Đa Thức Thành Nhân Tử</h2>
      <p style={{ marginBottom: '20px', color: '#0f766e' }}>
        Nhập đa thức để phân tích tự động
      </p>

      <div className="input-group">
        <label>Nhập đa thức:</label>
        <input
          type="text"
          value={polynomial}
          onChange={(e) => setPolynomial(e.target.value)}
          placeholder="Ví dụ: x^2-2x+1 hoặc x^2-9 hoặc x(x-2)+3(x-2)"
        />
        <small style={{ color: '#64748b', marginTop: '5px', display: 'block' }}>
          💡 Mẹo: Có thể nhập tự nhiên như x^2+3x-4 (không cần dấu *). Dùng ^ cho lũy thừa.
        </small>
      </div>

      <button className="btn" onClick={handleAnalyze}>
        Phân Tích
      </button>

      {error && (
        <div
          style={{
            background: '#fee2e2',
            border: '2px solid #fca5a5',
            borderRadius: '8px',
            padding: '15px',
            marginTop: '15px',
            color: '#991b1b'
          }}
        >
          <p style={{ fontWeight: 'bold', marginBottom: '5px' }}>⚠️ Lỗi:</p>
          <p>{error}</p>
        </div>
      )}

      {showResult && (
        <div className="result-box" ref={mathRef}>
          <h3>Kết quả phân tích:</h3>

          <div className="result-content">
            {/* Result */}
            <div
              key={`result-${renderKey}`}
              style={{
                background: '#ecfdf5',
                padding: '20px',
                borderRadius: '8px',
                marginBottom: '15px'
              }}
            >
              <p style={{ fontSize: '1.3rem', fontWeight: 'bold', color: '#059669', marginBottom: '10px' }}>
                Kết quả:
              </p>

              {/* Display math with $$...$$ */}
              <div style={{ fontSize: '1.35rem', color: '#059669' }}>
                {`$$${resultTex}$$`}
              </div>
            </div>

            {/* Steps */}
            {steps.length > 0 && (
              <div
                key={`steps-${renderKey}`}
                style={{
                  background: 'white',
                  padding: '15px',
                  borderRadius: '8px',
                  border: '2px solid #99f6e4'
                }}
              >
                <p style={{ fontWeight: 'bold', marginBottom: '10px', color: '#0d9488' }}>📝 Các bước thực hiện:</p>
                {steps.map((step, index) => (
                  <p key={index} style={{ marginBottom: '8px', lineHeight: '1.8' }}>
                    {step}
                  </p>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
