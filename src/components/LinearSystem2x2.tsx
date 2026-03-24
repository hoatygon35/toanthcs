import React, { useEffect, useMemo, useRef, useState } from 'react';

declare global {
  interface Window {
    MathJax?: any;
  }
}

const fmt = (x: number, maxDecimals = 2) => {
  if (!Number.isFinite(x)) return String(x);
  const s = x.toFixed(maxDecimals);
  return s.replace(/\.0+$/, '').replace(/(\.\d*?)0+$/, '$1');
};

const toNum = (s: string) => {
  const n = Number(String(s).replace(',', '.').trim());
  return Number.isFinite(n) ? n : NaN;
};

export const LinearSystem2x2: React.FC = () => {
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  const [c, setC] = useState('');

  const [a2, setA2] = useState('');
  const [b2, setB2] = useState('');
  const [c2, setC2] = useState('');

  const [error, setError] = useState('');
  const [show, setShow] = useState(false);

  const [renderKey, setRenderKey] = useState(0);
  const boxRef = useRef<HTMLDivElement | null>(null);

  const A = useMemo(() => toNum(a), [a]);
  const B = useMemo(() => toNum(b), [b]);
  const C = useMemo(() => toNum(c), [c]);

  const A2 = useMemo(() => toNum(a2), [a2]);
  const B2 = useMemo(() => toNum(b2), [b2]);
  const C2 = useMemo(() => toNum(c2), [c2]);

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
  }, [renderKey, show]);

  const eq1Latex = useMemo(() => {
    if (![A, B, C].every(Number.isFinite)) return '';
    return `${fmt(A)}x + ${fmt(B)}y = ${fmt(C)}`.replace(/\+\s-\s/g, '- ');
  }, [A, B, C]);

  const eq2Latex = useMemo(() => {
    if (![A2, B2, C2].every(Number.isFinite)) return '';
    return `${fmt(A2)}x + ${fmt(B2)}y = ${fmt(C2)}`.replace(/\+\s-\s/g, '- ');
  }, [A2, B2, C2]);

  const solve = () => {
    setError('');

    if (![A, B, C, A2, B2, C2].every(Number.isFinite)) {
      setError('Vui lòng nhập đầy đủ và đúng định dạng 6 hệ số.');
      setShow(false);
      setRenderKey((k) => k + 1);
      return;
    }

    setShow(true);
    setRenderKey((k) => k + 1);
  };

  const solution = useMemo(() => {
    if (!show) return null;
    const D = A * B2 - A2 * B;
    const Dx = C * B2 - C2 * B;
    const Dy = A * C2 - A2 * C;

    // phân loại
    if (Math.abs(D) < 1e-12) {
      if (Math.abs(Dx) < 1e-12 && Math.abs(Dy) < 1e-12) {
        return { type: 'infinite' as const, D, Dx, Dy };
      }
      return { type: 'none' as const, D, Dx, Dy };
    }

    const x = Dx / D;
    const y = Dy / D;
    return { type: 'unique' as const, D, Dx, Dy, x, y };
  }, [show, A, B, C, A2, B2, C2]);

  // Lời giải theo phương pháp cộng: nhân & trừ để khử 1 ẩn
  const stepsLatex = useMemo(() => {
    if (!solution) return [];

    const lines: string[] = [];
    lines.push(`\\begin{cases} ${eq1Latex} \\\\ ${eq2Latex} \\end{cases}`);

    // chọn khử x nếu A và A2 không đồng thời 0, ngược lại khử y
    const eliminateX = Math.abs(A) > 1e-12 || Math.abs(A2) > 1e-12;

    if (eliminateX && Math.abs(A) > 1e-12 && Math.abs(A2) > 1e-12) {
      // nhân (1) với A2, (2) với A rồi trừ
      const k1 = A2;
      const k2 = A;

      lines.push(`\\text{Nhân (1) với }${fmt(k1)}\\text{ và nhân (2) với }${fmt(k2)}:`);

      const e1 = `${fmt(k1 * A)}x + ${fmt(k1 * B)}y = ${fmt(k1 * C)}`.replace(/\+\s-\s/g, '- ');
      const e2 = `${fmt(k2 * A2)}x + ${fmt(k2 * B2)}y = ${fmt(k2 * C2)}`.replace(/\+\s-\s/g, '- ');

      lines.push(`\\begin{cases} ${e1} \\\\ ${e2} \\end{cases}`);
      lines.push(`\\text{Lấy (1') - (2') để khử }x:`);

      const coefY = k1 * B - k2 * B2;
      const rhs = k1 * C - k2 * C2;
      lines.push(`${fmt(coefY)}y = ${fmt(rhs)}`.replace(/\+\s-\s/g, '- '));

      if (solution.type === 'unique') {
        lines.push(`y = \\dfrac{${fmt(rhs)}}{${fmt(coefY)}} = ${fmt(solution.y)}`);
        lines.push(`\\text{Thế }y\\text{ vào (1): } ${fmt(A)}x + ${fmt(B)}\\cdot(${fmt(solution.y)}) = ${fmt(C)}`);
        const rhs2 = C - B * solution.y;
        lines.push(`${fmt(A)}x = ${fmt(rhs2)}`.replace(/\+\s-\s/g, '- '));
        lines.push(`x = \\dfrac{${fmt(rhs2)}}{${fmt(A)}} = ${fmt(solution.x)}`);
      }
    } else {
      // khử y: nhân (1) với B2, (2) với B rồi trừ
      const k1 = B2;
      const k2 = B;

      lines.push(`\\text{Nhân (1) với }${fmt(k1)}\\text{ và nhân (2) với }${fmt(k2)}:`);

      const e1 = `${fmt(k1 * A)}x + ${fmt(k1 * B)}y = ${fmt(k1 * C)}`.replace(/\+\s-\s/g, '- ');
      const e2 = `${fmt(k2 * A2)}x + ${fmt(k2 * B2)}y = ${fmt(k2 * C2)}`.replace(/\+\s-\s/g, '- ');

      lines.push(`\\begin{cases} ${e1} \\\\ ${e2} \\end{cases}`);
      lines.push(`\\text{Lấy (1') - (2') để khử }y:`);

      const coefX = k1 * A - k2 * A2;
      const rhs = k1 * C - k2 * C2;
      lines.push(`${fmt(coefX)}x = ${fmt(rhs)}`.replace(/\+\s-\s/g, '- '));

      if (solution.type === 'unique') {
        lines.push(`x = \\dfrac{${fmt(rhs)}}{${fmt(coefX)}} = ${fmt(solution.x)}`);
        lines.push(`\\text{Thế }x\\text{ vào (1): } ${fmt(A)}\\cdot(${fmt(solution.x)}) + ${fmt(B)}y = ${fmt(C)}`);
        const rhs2 = C - A * solution.x;
        lines.push(`${fmt(B)}y = ${fmt(rhs2)}`.replace(/\+\s-\s/g, '- '));
        lines.push(`y = \\dfrac{${fmt(rhs2)}}{${fmt(B)}} = ${fmt(solution.y)}`);
      }
    }

    if (solution.type === 'none') {
      lines.push(`\\Rightarrow\\ \\text{Hệ vô nghiệm.}`);
    }
    if (solution.type === 'infinite') {
      lines.push(`\\Rightarrow\\ \\text{Hệ có vô số nghiệm.}`);
    }
    if (solution.type === 'unique') {
      lines.push(`\\Rightarrow\\ (x, y) = (${fmt(solution.x)},\\ ${fmt(solution.y)})`);
    }

    return lines;
  }, [solution, eq1Latex, eq2Latex, A, B, C, A2, B2, C2]);

  return (
    <div className="calculator-container" ref={boxRef}>
      <h2>Giải hệ phương trình bậc nhất 2 ẩn (phương pháp cộng)</h2>
      <p style={{ marginBottom: 16, color: '#0f766e' }}>
        {'Nhập hệ: $\\begin{cases} ax + by = c \\\\ a\'x + b\'y = c\' \\end{cases}$'}
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div style={{ background: '#f0fdfa', padding: 12, borderRadius: 12, border: '2px solid #5eead4' }}>
          <div style={{ fontWeight: 700, color: '#0d9488', marginBottom: 8 }}>{'Phương trình (1): $ax+by=c$'}</div>
          <div className="input-group">
            <label>{'Hệ số $a$:'}</label>
            <input value={a} onChange={(e) => { setA(e.target.value); setRenderKey((k) => k + 1); }} type="number" step="any" />
          </div>
          <div className="input-group">
            <label>{'Hệ số $b$:'}</label>
            <input value={b} onChange={(e) => { setB(e.target.value); setRenderKey((k) => k + 1); }} type="number" step="any" />
          </div>
          <div className="input-group">
            <label>{'Hệ số $c$:'}</label>
            <input value={c} onChange={(e) => { setC(e.target.value); setRenderKey((k) => k + 1); }} type="number" step="any" />
          </div>
        </div>

        <div style={{ background: '#f0fdfa', padding: 12, borderRadius: 12, border: '2px solid #5eead4' }}>
          <div style={{ fontWeight: 700, color: '#0d9488', marginBottom: 8 }}>{'Phương trình (2): $a\'x+b\'y=c\'$'}</div>
          <div className="input-group">
            <label>{'Hệ số $a\'$:'}</label>
            <input value={a2} onChange={(e) => { setA2(e.target.value); setRenderKey((k) => k + 1); }} type="number" step="any" />
          </div>
          <div className="input-group">
            <label>{'Hệ số $b\'$:'}</label>
            <input value={b2} onChange={(e) => { setB2(e.target.value); setRenderKey((k) => k + 1); }} type="number" step="any" />
          </div>
          <div className="input-group">
            <label>{'Hệ số $c\'$:'}</label>
            <input value={c2} onChange={(e) => { setC2(e.target.value); setRenderKey((k) => k + 1); }} type="number" step="any" />
          </div>
        </div>
      </div>

      <button className="btn" onClick={solve} style={{ marginTop: 14 }}>
        Giải hệ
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

      {show && solution && (
        <div className="result-box">
          <h3>Kết quả:</h3>
          <div className="result-content">
            <p>{`Hệ đã nhập: $\\begin{cases} ${eq1Latex} \\\\ ${eq2Latex} \\end{cases}$`}</p>

            <div style={{ marginTop: 12, padding: 12, background: '#f0fdfa', borderRadius: 10, border: '2px solid #99f6e4' }}>
              <div style={{ fontWeight: 800, color: '#0d9488', marginBottom: 8 }}>Lời giải (phương pháp cộng):</div>
              {stepsLatex.map((line, idx) => (
                <div key={idx} style={{ lineHeight: 1.9 }}>
                  {`$${line}$`}
                </div>
              ))}
            </div>

            <div style={{ marginTop: 12, fontWeight: 800, color: '#0d9488', fontSize: '1.1rem' }}>
              {solution.type === 'unique' && `Đáp án: $(x, y) = (${fmt(solution.x)}, ${fmt(solution.y)})$`}
              {solution.type === 'none' && 'Đáp án: Hệ vô nghiệm.'}
              {solution.type === 'infinite' && 'Đáp án: Hệ có vô số nghiệm.'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
