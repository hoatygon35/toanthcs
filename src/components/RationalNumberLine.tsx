// src/components/RationalNumberLine.tsx
import React, { useEffect, useMemo, useRef, useState } from 'react';

declare global {
  interface Window {
    MathJax?: any;
  }
}

type Parsed =
  | { ok: true; value: number; kind: 'fraction'; num: number; den: number; text: string }
  | { ok: true; value: number; kind: 'number'; text: string }
  | { ok: false; error: string };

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

const simplify = (num: number, den: number) => {
  if (den < 0) {
    num = -num;
    den = -den;
  }
  const g = gcd(num, den);
  return { num: num / g, den: den / g };
};

const fmtNum = (x: number, maxDecimals = 6): string => {
  if (!Number.isFinite(x)) return String(x);
  const s = x.toFixed(maxDecimals);
  const t = s.replace(/\.0+$/, '').replace(/(\.\d*?)0+$/, '$1');
  return t === '-0' ? '0' : t;
};

const parseRational = (raw: string): Parsed => {
  const s = raw.trim().replace(/\s+/g, '');
  if (!s) return { ok: false, error: 'Vui lòng nhập một số (vd: -5/4 hoặc 2/3).' };

  const m = s.match(/^([+-]?\d+)\s*\/\s*([+-]?\d+)$/);
  if (m) {
    const n = Number(m[1]);
    const d = Number(m[2]);
    if (!Number.isFinite(n) || !Number.isFinite(d)) return { ok: false, error: 'Dữ liệu không hợp lệ.' };
    if (d === 0) return { ok: false, error: 'Mẫu số không được bằng 0.' };

    const simp = simplify(n, d);
    return {
      ok: true,
      kind: 'fraction',
      num: simp.num,
      den: simp.den,
      value: simp.num / simp.den,
      text: `${simp.num}/${simp.den}`
    };
  }

  const v = Number(s.replace(',', '.'));
  if (!Number.isFinite(v)) return { ok: false, error: 'Không đọc được số. Nhập dạng -5/4 hoặc 2/3 hoặc 1.25.' };
  return { ok: true, kind: 'number', value: v, text: s };
};

// choose a “nice” major step: 1,2,5 * 10^k
const niceMajorStep = (target: number) => {
  const pow = Math.pow(10, Math.floor(Math.log10(target)));
  const x = target / pow;
  let m = 1;
  if (x <= 1) m = 1;
  else if (x <= 2) m = 2;
  else if (x <= 5) m = 5;
  else m = 10;
  return m * pow;
};

export const RationalNumberLine: React.FC = () => {
  const [input, setInput] = useState<string>('2/3');
  const [parsed, setParsed] = useState<Parsed>(() => parseRational('2/3'));
  const [error, setError] = useState<string>('');
  const boxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const p = parseRational(input);
    setParsed(p);
    setError(p.ok ? '' : p.error);
  }, [input]);

  // ✅ Hook này luôn chạy (không đặt sau return)
  const mjLabel = useMemo(() => {
    if (!parsed.ok) return '';
    if (parsed.kind === 'fraction') return String.raw`\dfrac{${parsed.num}}{${parsed.den}}`;
    return parsed.text;
  }, [parsed]);

  const config = useMemo(() => {
    if (!parsed.ok) return null;

    const value = parsed.value;

    // nếu phân số: chia nhỏ theo 1/den
    const frac = parsed.kind === 'fraction';
    const den = frac ? parsed.den : null;

    const minorStep = frac && den ? 1 / den : null;
    const majorStep = frac ? 1 : niceMajorStep(Math.max(0.2, Math.abs(value) / 4));

    // khoảng nhìn đủ rộng và thường có 0
    const baseSpan = frac && den ? Math.max(2, Math.ceil((Math.abs(value) + 1) * 2)) : 4;
    let min = Math.floor((value - baseSpan / 2) / majorStep) * majorStep;
    let max = Math.ceil((value + baseSpan / 2) / majorStep) * majorStep;

    if (min > 0) min = 0;
    if (max < 0) max = 0;

    if (value < min) min = Math.floor(value / majorStep) * majorStep - majorStep;
    if (value > max) max = Math.ceil(value / majorStep) * majorStep + majorStep;

    const ms = minorStep ?? majorStep / 5;

    return { value, min, max, majorStep, minorStep: ms, den: den ?? undefined };
  }, [parsed]);

  // MathJax typeset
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
  }, [mjLabel, config, error]);

  // ----- Render -----
  if (!config) {
    return (
      <div className="calculator-container" ref={boxRef}>
        <h2>Biểu diễn số hữu tỉ trên trục số</h2>
        <div className="input-group">
          <label>Nhập số hữu tỉ:</label>
          <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ví dụ: -5/4 hoặc 2/3" />
        </div>
        {error && (
          <div
            style={{
              background: '#fee2e2',
              border: '2px solid #fca5a5',
              borderRadius: 10,
              padding: 12,
              marginTop: 12,
              color: '#991b1b',
              fontWeight: 700
            }}
          >
            ⚠️ {error}
          </div>
        )}
      </div>
    );
  }

  const W = 920;
  const H = 210;
  const marginL = 60;
  const marginR = 50;
  const axisY = 110;

  const { value, min, max, majorStep, minorStep } = config;
  const scale = (W - marginL - marginR) / (max - min);
  const xToPx = (v: number) => marginL + (v - min) * scale;

  // ticks
  const majorTicks: number[] = [];
  {
    const start = Math.ceil(min / majorStep) * majorStep;
    const end = Math.floor(max / majorStep) * majorStep;
    const n = Math.round((end - start) / majorStep);
    for (let i = 0; i <= n; i++) majorTicks.push(start + i * majorStep);
  }

  const minorTicks: number[] = [];
  {
    const start = Math.ceil(min / minorStep) * minorStep;
    const end = Math.floor(max / minorStep) * minorStep;
    const n = Math.round((end - start) / minorStep);
    for (let i = 0; i <= n; i++) {
      const t = start + i * minorStep;
      const isMajor = Math.abs(t / majorStep - Math.round(t / majorStep)) < 1e-9;
      if (!isMajor) minorTicks.push(t);
    }
  }

  const pointX = xToPx(value);

  return (
    <div className="calculator-container" ref={boxRef}>
      <h2>Biểu diễn số hữu tỉ trên trục số</h2>
      <p style={{ marginBottom: 14, color: '#0f766e' }}>
        Nhập 1 số (vd: <b>-5/4</b>, <b>2/3</b>) → trục chia đều (nếu là phân số thì chia theo <b>1/mẫu số</b>).
      </p>

      <div className="input-group">
        <label>Nhập số hữu tỉ:</label>
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ví dụ: -5/4 hoặc 2/3" />
        <small style={{ color: '#64748b', marginTop: 6, display: 'block' }}>
          Ví dụ nhanh:{' '}
          <button type="button" className="btn" style={{ padding: '6px 10px', marginLeft: 6 }} onClick={() => setInput('-5/4')}>
            -5/4
          </button>{' '}
          <button type="button" className="btn" style={{ padding: '6px 10px', marginLeft: 8 }} onClick={() => setInput('2/3')}>
            2/3
          </button>{' '}
          <button type="button" className="btn" style={{ padding: '6px 10px', marginLeft: 8 }} onClick={() => setInput('7/4')}>
            7/4
          </button>
        </small>
      </div>

      {error && (
        <div
          style={{
            background: '#fee2e2',
            border: '2px solid #fca5a5',
            borderRadius: 10,
            padding: 12,
            marginTop: 12,
            color: '#991b1b',
            fontWeight: 700
          }}
        >
          ⚠️ {error}
        </div>
      )}

      {!error && parsed.ok && (
        <div className="result-box" style={{ marginTop: 16 }}>
          <h3>Trục số:</h3>
          <div className="result-content">
            <div style={{ overflowX: 'auto' }}>
              <svg width={W} height={H}>
                <line x1={marginL} y1={axisY} x2={W - marginR} y2={axisY} stroke="black" strokeWidth={2} />

                <polygon
                  points={`${W - marginR},${axisY} ${W - marginR - 12},${axisY - 6} ${W - marginR - 12},${axisY + 6}`}
                  fill="black"
                />

                {minorTicks.map((t: number, idx: number) => {
                  const px = xToPx(t);
                  return (
                    <g key={`m-${idx}`}>
                      <line x1={px} y1={axisY - 7} x2={px} y2={axisY + 7} stroke="black" strokeWidth={1} />
                    </g>
                  );
                })}

                {majorTicks.map((t: number, idx: number) => {
                  const px = xToPx(t);
                  const isZero = Math.abs(t) < 1e-12;
                  return (
                    <g key={`M-${idx}`}>
                      <line x1={px} y1={axisY - 12} x2={px} y2={axisY + 12} stroke="black" strokeWidth={isZero ? 2.6 : 1.8} />
                      <text x={px} y={axisY + 36} textAnchor="middle" fontSize={16} fontWeight={isZero ? 700 : 400}>
                        {fmtNum(t)}
                      </text>
                    </g>
                  );
                })}

                <circle cx={pointX} cy={axisY} r={6} fill="#ef4444" />

                <line x1={pointX} y1={axisY + 4} x2={pointX} y2={axisY + 48} stroke="black" strokeWidth={2} />
                <polygon
                  points={`${pointX},${axisY + 56} ${pointX - 6},${axisY + 46} ${pointX + 6},${axisY + 46}`}
                  fill="black"
                />
              </svg>
            </div>

            <div style={{ marginTop: 10, padding: 12, background: '#f0fdfa', borderRadius: 10 }}>
              <p style={{ margin: 0 }}>
                <b>Điểm biểu diễn:</b> {`$${mjLabel}$`}
                {parsed.kind === 'fraction' && (
                  <>
                    {' '}
                    <span style={{ color: '#0f766e' }}>
                      (mỗi đoạn nhỏ = {`$\\dfrac{1}{${parsed.den}}$`})
                    </span>
                  </>
                )}
              </p>
              <p style={{ margin: '6px 0 0 0', color: '#0f766e' }}>
                Giá trị thập phân: <b>{fmtNum(parsed.value)}</b> &nbsp;|&nbsp; Bước chia nhỏ: <b>{fmtNum(minorStep)}</b>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
