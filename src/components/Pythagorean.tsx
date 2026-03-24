import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MathService } from '../services/MathService';

declare global {
  interface Window {
    MathJax?: any;
  }
}

type Mode = 'find_c' | 'find_a' | 'find_b';

const toNum = (s: string) => {
  const n = Number(String(s).replace(',', '.').trim());
  return Number.isFinite(n) ? n : NaN;
};

const fmt = (x: number, maxDecimals = 3) => {
  if (!Number.isFinite(x)) return String(x);
  const s = x.toFixed(maxDecimals);
  return s.replace(/\.0+$/, '').replace(/(\.\d*?)0+$/, '$1');
};

export const Pythagorean: React.FC = () => {
  const [mode, setMode] = useState<Mode>('find_c');

  const [sideA, setSideA] = useState<string>('');
  const [sideB, setSideB] = useState<string>('');
  const [sideC, setSideC] = useState<string>(''); // cạnh huyền nhập khi cần

  const [result, setResult] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [error, setError] = useState<string>('');

  const boxRef = useRef<HTMLDivElement | null>(null);
  const [renderKey, setRenderKey] = useState(0);

  const a = useMemo(() => toNum(sideA), [sideA]);
  const b = useMemo(() => toNum(sideB), [sideB]);
  const c = useMemo(() => toNum(sideC), [sideC]);

  // ✅ MathJax render ngay từ input + khi đổi mode / kết quả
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
  }, [renderKey, showResult, mode]);

  const resetOutput = () => {
    setError('');
    setResult(null);
    setShowResult(false);
  };

  const handleCalculate = () => {
    resetOutput();

    const mustPositive = (x: number) => Number.isFinite(x) && x > 0;

    try {
      if (mode === 'find_c') {
        if (!mustPositive(a) || !mustPositive(b)) {
          setError('Vui lòng nhập hai cạnh góc vuông a, b là số dương.');
          setRenderKey((k) => k + 1);
          return;
        }

        const hyp = MathService.pythagoreanHypotenuse(a, b);
        setResult(hyp);
        setShowResult(true);
        setRenderKey((k) => k + 1);
        return;
      }

      if (mode === 'find_a') {
        if (!mustPositive(b) || !mustPositive(c)) {
          setError('Vui lòng nhập b và c là số dương.');
          setRenderKey((k) => k + 1);
          return;
        }
        if (c <= b) {
          setError('Cạnh huyền c phải lớn hơn cạnh góc vuông b.');
          setRenderKey((k) => k + 1);
          return;
        }

        const val = Math.sqrt(c * c - b * b);
        setResult(val);
        setShowResult(true);
        setRenderKey((k) => k + 1);
        return;
      }

      // find_b
      if (!mustPositive(a) || !mustPositive(c)) {
        setError('Vui lòng nhập a và c là số dương.');
        setRenderKey((k) => k + 1);
        return;
      }
      if (c <= a) {
        setError('Cạnh huyền c phải lớn hơn cạnh góc vuông a.');
        setRenderKey((k) => k + 1);
        return;
      }

      const val = Math.sqrt(c * c - a * a);
      setResult(val);
      setShowResult(true);
      setRenderKey((k) => k + 1);
    } catch (e: any) {
      setError(e?.message || 'Có lỗi xảy ra. Vui lòng kiểm tra dữ liệu.');
      setRenderKey((k) => k + 1);
    }
  };

  const title = useMemo(() => {
    if (mode === 'find_c') return 'Tính cạnh huyền $c$';
    if (mode === 'find_a') return 'Tính cạnh góc vuông $a$';
    return 'Tính cạnh góc vuông $b$';
  }, [mode]);

  const formula = useMemo(() => {
    if (mode === 'find_c') return '$c^2 = a^2 + b^2 \\Rightarrow c = \\sqrt{a^2 + b^2}$';
    if (mode === 'find_a') return '$c^2 = a^2 + b^2 \\Rightarrow a = \\sqrt{c^2 - b^2}$';
    return '$c^2 = a^2 + b^2 \\Rightarrow b = \\sqrt{c^2 - a^2}$';
  }, [mode]);

  const explainLines = useMemo(() => {
    if (!showResult || result == null) return [];

    const lines: string[] = [];
    if (mode === 'find_c') {
      const a2 = a * a;
      const b2 = b * b;
      const sum = a2 + b2;

      lines.push(`Ta có: $c^2 = a^2 + b^2$`);
      lines.push(`$c^2 = (${fmt(a)})^2 + (${fmt(b)})^2 = ${fmt(a2)} + ${fmt(b2)} = ${fmt(sum)}$`);
      lines.push(`$c = \\sqrt{${fmt(sum)}} = ${fmt(result)}$`);
      return lines;
    }

    if (mode === 'find_a') {
      const c2 = c * c;
      const b2 = b * b;
      const diff = c2 - b2;

      lines.push(`Ta có: $a^2 = c^2 - b^2$`);
      lines.push(`$a^2 = (${fmt(c)})^2 - (${fmt(b)})^2 = ${fmt(c2)} - ${fmt(b2)} = ${fmt(diff)}$`);
      lines.push(`$a = \\sqrt{${fmt(diff)}} = ${fmt(result)}$`);
      return lines;
    }

    // find_b
    const c2 = c * c;
    const a2 = a * a;
    const diff = c2 - a2;

    lines.push(`Ta có: $b^2 = c^2 - a^2$`);
    lines.push(`$b^2 = (${fmt(c)})^2 - (${fmt(a)})^2 = ${fmt(c2)} - ${fmt(a2)} = ${fmt(diff)}$`);
    lines.push(`$b = \\sqrt{${fmt(diff)}} = ${fmt(result)}$`);
    return lines;
  }, [showResult, result, mode, a, b, c]);

  return (
    <div className="calculator-container" ref={boxRef}>
      <h2>Định Lý Pythagore</h2>

      <p style={{ marginBottom: '14px', color: '#0f766e' }}>
        {'Tam giác vuông: $c^2 = a^2 + b^2$ (c là cạnh huyền)'}
      </p>

      {/* Chọn dạng bài */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
        <button
          className={`tab-button ${mode === 'find_c' ? 'active' : ''}`}
          onClick={() => {
            setMode('find_c');
            resetOutput();
            setRenderKey((k) => k + 1);
          }}
        >
          Tính $c$
        </button>
        <button
          className={`tab-button ${mode === 'find_a' ? 'active' : ''}`}
          onClick={() => {
            setMode('find_a');
            resetOutput();
            setRenderKey((k) => k + 1);
          }}
        >
          Tính $a$
        </button>
        <button
          className={`tab-button ${mode === 'find_b' ? 'active' : ''}`}
          onClick={() => {
            setMode('find_b');
            resetOutput();
            setRenderKey((k) => k + 1);
          }}
        >
          Tính $b$
        </button>
      </div>

      <div style={{ marginBottom: 10, fontWeight: 700, color: '#0d9488' }}>{title}</div>
      <div style={{ marginBottom: 14 }}>{formula}</div>

      {/* Inputs theo mode */}
      {mode === 'find_c' && (
        <>
          <div className="input-group">
            <label>{'Cạnh góc vuông $a$:'}</label>
            <input
              type="number"
              value={sideA}
              onChange={(e) => {
                setSideA(e.target.value);
                setRenderKey((k) => k + 1);
              }}
              placeholder="Nhập độ dài a"
              step="any"
            />
          </div>

          <div className="input-group">
            <label>{'Cạnh góc vuông $b$:'}</label>
            <input
              type="number"
              value={sideB}
              onChange={(e) => {
                setSideB(e.target.value);
                setRenderKey((k) => k + 1);
              }}
              placeholder="Nhập độ dài b"
              step="any"
            />
          </div>
        </>
      )}

      {mode === 'find_a' && (
        <>
          <div className="input-group">
            <label>{'Cạnh góc vuông $b$:'}</label>
            <input
              type="number"
              value={sideB}
              onChange={(e) => {
                setSideB(e.target.value);
                setRenderKey((k) => k + 1);
              }}
              placeholder="Nhập độ dài b"
              step="any"
            />
          </div>

          <div className="input-group">
            <label>{'Cạnh huyền $c$:'}</label>
            <input
              type="number"
              value={sideC}
              onChange={(e) => {
                setSideC(e.target.value);
                setRenderKey((k) => k + 1);
              }}
              placeholder="Nhập độ dài c"
              step="any"
            />
          </div>
        </>
      )}

      {mode === 'find_b' && (
        <>
          <div className="input-group">
            <label>{'Cạnh góc vuông $a$:'}</label>
            <input
              type="number"
              value={sideA}
              onChange={(e) => {
                setSideA(e.target.value);
                setRenderKey((k) => k + 1);
              }}
              placeholder="Nhập độ dài a"
              step="any"
            />
          </div>

          <div className="input-group">
            <label>{'Cạnh huyền $c$:'}</label>
            <input
              type="number"
              value={sideC}
              onChange={(e) => {
                setSideC(e.target.value);
                setRenderKey((k) => k + 1);
              }}
              placeholder="Nhập độ dài c"
              step="any"
            />
          </div>
        </>
      )}

      <button className="btn" onClick={handleCalculate}>
        Tính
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
            fontWeight: 700
          }}
        >
          ⚠️ {error}
        </div>
      )}

      {showResult && result != null && (
        <div className="result-box">
          <h3>Kết quả:</h3>
          <div className="result-content">
            {mode === 'find_c' && (
              <>
                <p>{`Biết $a = ${fmt(a)}$, $b = ${fmt(b)}$`}</p>
                <p style={{ fontSize: '1.35rem', fontWeight: 'bold', color: '#0d9488', margin: '16px 0' }}>
                  {`$c = ${fmt(result)}$`}
                </p>
              </>
            )}

            {mode === 'find_a' && (
              <>
                <p>{`Biết $b = ${fmt(b)}$, $c = ${fmt(c)}$`}</p>
                <p style={{ fontSize: '1.35rem', fontWeight: 'bold', color: '#0d9488', margin: '16px 0' }}>
                  {`$a = ${fmt(result)}$`}
                </p>
              </>
            )}

            {mode === 'find_b' && (
              <>
                <p>{`Biết $a = ${fmt(a)}$, $c = ${fmt(c)}$`}</p>
                <p style={{ fontSize: '1.35rem', fontWeight: 'bold', color: '#0d9488', margin: '16px 0' }}>
                  {`$b = ${fmt(result)}$`}
                </p>
              </>
            )}

            <div style={{ marginTop: 14, padding: 12, background: '#f0fdfa', borderRadius: 10 }}>
              <p style={{ fontWeight: 800, color: '#0d9488' }}>Cách tính:</p>
              {explainLines.map((line, idx) => (
                <div key={idx} style={{ lineHeight: 1.9 }}>
                  {line}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
