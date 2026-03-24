import React, { useEffect, useRef, useState } from 'react';

declare global {
  interface Window {
    MathJax?: any;
  }
}

type Mode = 'sum' | 'diff'; // sum: x+y, diff: x-y

const toNumber = (v: string) => {
  const n = Number(String(v).replace(',', '.').trim());
  return Number.isFinite(n) ? n : NaN;
};

const fmt = (n: number) => {
  if (!Number.isFinite(n)) return 'NaN';
  const r = Math.round(n * 1e10) / 1e10;
  return Number.isInteger(r) ? String(r) : String(r);
};

export const EqualRatios: React.FC = () => {
  const [aStr, setAStr] = useState('3'); // x tỉ lệ với a
  const [bStr, setBStr] = useState('5'); // y tỉ lệ với b
  const [mode, setMode] = useState<Mode>('sum');
  const [valueStr, setValueStr] = useState('80'); // S hoặc D

  const [error, setError] = useState('');
  const [steps, setSteps] = useState<string[]>([]);
  const [renderKey, setRenderKey] = useState(0);

  const boxRef = useRef<HTMLDivElement | null>(null);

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
  }, [renderKey]);

  const solve = () => {
    setError('');

    const a = toNumber(aStr);
    const b = toNumber(bStr);
    const v = toNumber(valueStr);

    if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(v)) {
      setError('Vui lòng nhập số hợp lệ cho a, b và tổng/hiệu.');
      return;
    }
    if (a === 0 && b === 0) {
      setError('a và b không thể đồng thời bằng 0.');
      return;
    }

    const denom = mode === 'sum' ? a + b : a - b;
    if (denom === 0) {
      setError(mode === 'sum' ? 'Không thể giải vì a + b = 0.' : 'Không thể giải vì a - b = 0 (a = b).');
      return;
    }

    const k = v / denom;
    const x = a * k;
    const y = b * k;

    const stepList: string[] = [];

    // ====== LỜI GIẢI ĐÚNG MẪU ======
    stepList.push('Áp dụng tính chất dãy tỉ số bằng nhau ta có:');

    if (mode === 'sum') {
      // x/a = y/b = (x+y)/(a+b) = S/(a+b) = k
      stepList.push(
        `$$\\frac{x}{${fmt(a)}}=\\frac{y}{${fmt(b)}}=\\frac{x+y}{${fmt(a)}+${fmt(b)}}=\\frac{${fmt(v)}}{${fmt(
          a + b
        )}}=${fmt(k)}$$`
      );
      stepList.push(
        `$$\\frac{x}{${fmt(a)}}=${fmt(k)}\\Rightarrow x=${fmt(a)}\\cdot ${fmt(k)}=${fmt(x)}$$`
      );
      stepList.push(
        `$$\\frac{y}{${fmt(b)}}=${fmt(k)}\\Rightarrow y=${fmt(b)}\\cdot ${fmt(k)}=${fmt(y)}$$`
      );
    } else {
      // x/a = y/b = (x-y)/(a-b) = D/(a-b) = k
      stepList.push(
        `$$\\frac{x}{${fmt(a)}}=\\frac{y}{${fmt(b)}}=\\frac{x-y}{${fmt(a)}-${fmt(b)}}=\\frac{${fmt(v)}}{${fmt(
          a - b
        )}}=${fmt(k)}$$`
      );
      stepList.push(
        `$$\\frac{x}{${fmt(a)}}=${fmt(k)}\\Rightarrow x=${fmt(a)}\\cdot ${fmt(k)}=${fmt(x)}$$`
      );
      stepList.push(
        `$$\\frac{y}{${fmt(b)}}=${fmt(k)}\\Rightarrow y=${fmt(b)}\\cdot ${fmt(k)}=${fmt(y)}$$`
      );
    }

    stepList.push(`Vậy $x=${fmt(x)};\\; y=${fmt(y)}$.`);

    setSteps(stepList);
    setRenderKey((t) => t + 1);
  };

  return (
    <div className="calculator-container">
      <h2>Dãy tỉ số bằng nhau</h2>
      <p style={{ marginBottom: 16, color: '#0f766e' }}>Giải bài toán tỉ lệ theo đúng tính chất dãy tỉ số bằng nhau.</p>

      <div className="input-group">
        <label>x tỉ lệ với:</label>
        <input value={aStr} onChange={(e) => setAStr(e.target.value)} placeholder="vd: 3" />
      </div>

      <div className="input-group">
        <label>y tỉ lệ với:</label>
        <input value={bStr} onChange={(e) => setBStr(e.target.value)} placeholder="vd: 5" />
      </div>

      <div className="input-group">
        <label>Chọn dữ kiện:</label>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 8 }}>
          <button type="button" className={`btn ${mode === 'sum' ? 'active' : ''}`} onClick={() => setMode('sum')}>
            Tổng (x + y)
          </button>
          <button type="button" className={`btn ${mode === 'diff' ? 'active' : ''}`} onClick={() => setMode('diff')}>
            Hiệu (x - y)
          </button>
        </div>
      </div>

      <div className="input-group">
        <label>{mode === 'sum' ? 'Nhập tổng S = x + y:' : 'Nhập hiệu D = x - y:'}</label>
        <input
          value={valueStr}
          onChange={(e) => setValueStr(e.target.value)}
          placeholder={mode === 'sum' ? 'vd: 80' : 'vd: 20'}
        />
        <small style={{ color: '#64748b', marginTop: 5, display: 'block' }}>
          💡 Nếu đề cho “y - x” thì bạn nhập D = x - y (số âm) hoặc đổi lại thứ tự tỉ lệ.
        </small>
      </div>

      <button className="btn" onClick={solve}>
        Giải tìm x, y
      </button>

      {error && (
        <div
          style={{
            background: '#fee2e2',
            border: '2px solid #fca5a5',
            borderRadius: 8,
            padding: 12,
            marginTop: 14,
            color: '#991b1b'
          }}
        >
          <b>⚠️ Lỗi:</b> {error}
        </div>
      )}

      {steps.length > 0 && (
        <div className="result-box" ref={boxRef} style={{ marginTop: 16 }}>
          <h3>Lời giải:</h3>

          <div
            key={renderKey}
            style={{
              background: 'white',
              padding: 14,
              borderRadius: 10,
              border: '2px solid #99f6e4',
              lineHeight: 1.9
            }}
          >
            {steps.map((s, i) => (
              <div key={i} style={{ marginBottom: 10 }}>
                {s}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
