import React, { useEffect, useMemo, useRef, useState } from 'react';

declare global {
  interface Window {
    MathJax?: any;
  }
}

const INCH_TO_CM = 2.54;

const randInt = (lo: number, hi: number) => Math.floor(Math.random() * (hi - lo + 1)) + lo;
const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

const fmt = (x: number, decimals = 6) => {
  if (!Number.isFinite(x)) return String(x);
  const s = x.toFixed(decimals);
  return s.replace(/\.0+$/, '').replace(/(\.\d*?)0+$/, '$1');
};

// d = 0.5 -> decimals 0
// d = 0.05 -> decimals 1
// d = 0.005 -> decimals 2
// d = 0.01 -> decimals 2
const decimalsFromAccuracy = (d: number) => {
  if (d <= 0) return 0;
  // theo SGK: d=0.05 -> 1 chữ số thập phân, d=0.005 -> 2 chữ số ...
  // Quy luật: decimals = ceil(-log10(2d))  (vì làm tròn đến 10^-k có sai số <= 0.5*10^-k)
  // => 0.5*10^-k <= d  => 10^-k <= 2d => k >= -log10(2d)
  const k = Math.ceil(-Math.log10(2 * d));
  return Math.max(0, k);
};

const roundByAccuracySGK = (x: number, d: number) => {
  const dec = decimalsFromAccuracy(d);
  const pow = Math.pow(10, dec);
  return Math.round(x * pow) / pow;
};

type Problem = {
  inches: number;
  d: number;
  exactCm: number;
  decimals: number;
  roundedCm: number;
};

const genProblem = (): Problem => {
  const inches = pick([randInt(18, 32), randInt(33, 45), randInt(46, 60), randInt(61, 75)]);
  // chọn d theo kiểu SGK hay gặp
  const d = pick([0.5, 0.05, 0.005, 0.01, 0.1]);

  const exactCm = inches * INCH_TO_CM;
  const decimals = decimalsFromAccuracy(d);
  const roundedCm = roundByAccuracySGK(exactCm, d);

  return { inches, d, exactCm, decimals, roundedCm };
};

export const InchToCmAccuracyPractice: React.FC = () => {
  const [prob, setProb] = useState<Problem>(() => genProblem());
  const [ans, setAns] = useState<string>('');
  const [checked, setChecked] = useState(false);
  const [ok, setOk] = useState<boolean | null>(null);
  const [msg, setMsg] = useState<string>('');
  const [showSolution, setShowSolution] = useState(false);

  const wrapRef = useRef<HTMLDivElement | null>(null);

  const statement = useMemo(() => {
    return `Một chiếc ti vi có đường chéo dài ${prob.inches} inch. Hãy tính độ dài đường chéo theo đơn vị cm với độ chính xác d = ${fmt(
      prob.d,
      3
    )} (cho biết 1 inch ≈ 2,54 cm).`;
  }, [prob.inches, prob.d]);

  const questionTex = useMemo(() => {
    return String.raw`d=${fmt(prob.d, 3)}\ \text{cm},\quad 1\ \text{inch}\approx 2.54\ \text{cm}`;
  }, [prob.d]);

  const roundingText = useMemo(() => {
    // d=0.05 => decimals=1 => "làm tròn đến chữ số thập phân thứ nhất"
    if (prob.decimals === 0) return 'làm tròn đến hàng đơn vị';
    if (prob.decimals === 1) return 'làm tròn đến chữ số thập phân thứ nhất';
    if (prob.decimals === 2) return 'làm tròn đến chữ số thập phân thứ hai';
    if (prob.decimals === 3) return 'làm tròn đến chữ số thập phân thứ ba';
    return `làm tròn đến ${prob.decimals} chữ số thập phân`;
  }, [prob.decimals]);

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
  }, [prob, showSolution, checked]);

  const newProblem = () => {
    setProb(genProblem());
    setAns('');
    setChecked(false);
    setOk(null);
    setMsg('');
    setShowSolution(false);
  };

  const parseNumber = (s: string): number | null => {
    const t = s.trim().replace(',', '.');
    if (!t) return null;
    const v = Number(t);
    if (!Number.isFinite(v)) return null;
    return v;
  };

  const handleCheck = () => {
    const v = parseNumber(ans);
    if (v === null) {
      setChecked(true);
      setOk(false);
      setMsg('Vui lòng nhập một số (cm).');
      return;
    }

    // chấm theo làm tròn "đến số chữ số thập phân" suy ra từ d
    const target = prob.roundedCm;
    const pass = Math.abs(v - target) < 1e-9;

    setChecked(true);
    setOk(pass);
    setMsg(pass ? '✅ Đúng rồi!' : `❌ Sai. Đáp án đúng: ${fmt(target, prob.decimals)} cm.`);
  };

  const solutionLines = useMemo(() => {
    const inches = prob.inches;
    const exact = prob.exactCm;
    const d = prob.d;
    const dec = prob.decimals;
    const rounded = prob.roundedCm;

    return {
      line1: String.raw`S = ${inches}\cdot 2.54 = ${exact.toFixed(4)}\ \text{(cm)}`,
      line2: String.raw`Vì\ d=${fmt(d, 3)}\Rightarrow\ ${roundingText}.`,
      line3: String.raw`S \approx ${fmt(rounded, dec)}\ \text{cm}`
    };
  }, [prob, roundingText]);

  return (
    <div className="calculator-container" ref={wrapRef}>
      <h2>Đổi inch → cm (làm tròn theo độ chính xác d)</h2>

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
        <p style={{ marginTop: 10, lineHeight: 1.7 }}>{statement}</p>

        <div style={{ marginTop: 8, color: '#0f766e', fontWeight: 700 }}>
          {`$${questionTex}$`}
        </div>

        <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end', marginTop: 14, flexWrap: 'wrap' }}>
          <div style={{ minWidth: 260 }}>
            <label style={{ display: 'block', fontWeight: 700, marginBottom: 6 }}>
              Nhập kết quả (cm) – {roundingText}:
            </label>
            <input
              value={ans}
              onChange={(e) => {
                setAns(e.target.value);
                setChecked(false);
                setOk(null);
                setMsg('');
              }}
              placeholder="Ví dụ: 81.3"
              style={{ width: '100%' }}
            />
            <small style={{ color: '#64748b' }}>Có thể nhập dấu phẩy: 81,3</small>
          </div>

          <button className="btn" type="button" onClick={handleCheck} style={{ height: 44 }}>
            Kiểm tra
          </button>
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
              fontWeight: 800
            }}
          >
            {msg}
          </div>
        )}
      </div>

      {showSolution && (
        <div className="result-box" style={{ marginTop: 16 }}>
          <h3>Lời giải (theo SGK, dùng dấu xấp xỉ)</h3>
          <div className="result-content" style={{ lineHeight: 1.9 }}>
            <p style={{ margin: '8px 0' }}>{`$${solutionLines.line1}$`}</p>
            <p style={{ margin: '8px 0' }}>{`$${solutionLines.line2}$`}</p>
            <p style={{ margin: '8px 0', fontSize: '1.25rem', fontWeight: 900, color: '#0d9488' }}>
              {`$${solutionLines.line3}$`}
            </p>

            <div style={{ marginTop: 10, padding: 12, background: '#eff6ff', borderRadius: 10 }}>
              <b>Đáp án:</b> {fmt(prob.roundedCm, prob.decimals)} cm
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
