import React, { useEffect, useMemo, useRef, useState } from 'react';

declare global {
  interface Window {
    nerdamer: any;
    MathJax?: any;
  }
}

type Term = { exp: number; coef: number };

const toNum = (s: string): number => {
  const n = Number(String(s).replace(',', '.').trim());
  return Number.isFinite(n) ? n : NaN;
};

const fmt = (x: number, maxDecimals = 6): string => {
  if (!Number.isFinite(x)) return String(x);
  const s = x.toFixed(maxDecimals);
  return s.replace(/\.0+$/, '').replace(/(\.\d*?)0+$/, '$1');
};

const stripPrefix = (raw: string): string => {
  const s = raw.trim();
  const eq = s.indexOf('=');
  return eq >= 0 ? s.slice(eq + 1).trim() : s;
};

const normalizeForNerdamer = (raw: string): string => {
  let s = stripPrefix(raw);
  s = s.replace(/\s+/g, '');
  s = s.replace(/(\d)([a-zA-Z])/g, '$1*$2');
  s = s.replace(/(\d)\(/g, '$1*(');
  s = s.replace(/\)\(/g, ')*(');
  s = s.replace(/\^/g, '**');
  s = s.replace(/X/g, 'x');
  return s;
};

const extractTermsFromNerdamer = (expr: string): Term[] => {
  const nerdamer = window.nerdamer;
  const expanded = nerdamer(`expand(${expr})`);
  const poly: string = expanded.toString();

  const normalized: string = poly.replace(/-/g, '+-');
  const parts: string[] = normalized
    .split('+')
    .map((part: string) => part.trim())
    .filter((part: string) => Boolean(part));

  const terms: Term[] = [];

  for (const p of parts) {
    const t: string = p.replace(/\*/g, '');
    let coef = 0;
    let exp = 0;

    if (t.includes('x')) {
      const m = t.match(/x\^(\d+)/);
      exp = m ? parseInt(m[1], 10) : 1;

      const beforeX = t.split('x')[0];
      if (beforeX === '' || beforeX === '+') coef = 1;
      else if (beforeX === '-') coef = -1;
      else coef = toNum(beforeX);
    } else {
      exp = 0;
      coef = toNum(t);
    }

    if (!Number.isFinite(coef)) continue;

    const found = terms.find((tt: Term) => tt.exp === exp);
    if (found) found.coef += coef;
    else terms.push({ exp, coef });
  }

  return terms;
};

const maxDegree = (terms: Term[]): number => {
  let m = 0;
  for (const t of terms) m = Math.max(m, t.exp);
  return m;
};

const buildCoeffMap = (terms: Term[]): Record<number, number> => {
  const map: Record<number, number> = {};
  for (const t of terms) map[t.exp] = (map[t.exp] ?? 0) + t.coef;
  return map;
};

const firstNonZeroIndex = (exps: number[], map: Record<number, number>) => {
  const idx = exps.findIndex((e: number) => Math.abs(map[e] ?? 0) > 1e-12);
  return idx >= 0 ? idx : 0;
};

const cellLatex = (coef: number, exp: number, isFirst: boolean): string => {
  if (Math.abs(coef) < 1e-12) return '';

  const sign = coef >= 0 ? (isFirst ? '' : '+') : '-';
  const abs = Math.abs(coef);

  const coefStr =
    exp === 0
      ? fmt(abs)
      : Math.abs(abs - 1) < 1e-12
        ? ''
        : fmt(abs);

  const varStr =
    exp === 0 ? '' : exp === 1 ? 'x' : `x^{${exp}}`;

  return `${sign}${coefStr}${varStr}`;
};

export const MultiplyPolynomials: React.FC = () => {
  const [pInput, setPInput] = useState<string>('P(x)=2x+3');
  const [qInput, setQInput] = useState<string>('Q(x)=x+1');

  const [error, setError] = useState<string>('');
  const [show, setShow] = useState<boolean>(false);

  const [pTerms, setPTerms] = useState<Term[]>([]);
  const [qTerms, setQTerms] = useState<Term[]>([]);
  const [prodTerms, setProdTerms] = useState<Term[]>([]);

  const [renderKey, setRenderKey] = useState<number>(0);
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
  }, [renderKey, show]);

  const handleMultiply = () => {
    setError('');
    setShow(false);

    if (!pInput.trim() || !qInput.trim()) {
      setError('Vui lòng nhập cả P(x) và Q(x).');
      setRenderKey((k: number) => k + 1);
      return;
    }

    if (typeof window.nerdamer === 'undefined') {
      setError('Đang tải thư viện nerdamer... vui lòng thử lại sau vài giây.');
      setRenderKey((k: number) => k + 1);
      return;
    }

    try {
      const pNorm = normalizeForNerdamer(pInput);
      const qNorm = normalizeForNerdamer(qInput);

      const pT = extractTermsFromNerdamer(pNorm);
      const qT = extractTermsFromNerdamer(qNorm);
      const prodT = extractTermsFromNerdamer(`(${pNorm})*(${qNorm})`);

      setPTerms(pT);
      setQTerms(qT);
      setProdTerms(prodT);

      setShow(true);
      setRenderKey((k: number) => k + 1);
    } catch (e: any) {
      setError(`Không thể nhân đa thức. Lỗi: ${e?.message || 'Vui lòng kiểm tra cú pháp.'}`);
      setRenderKey((k: number) => k + 1);
    }
  };

  const verticalLatex = useMemo<string>(() => {
    if (!show) return '';

    // Map hệ số
    const pMap = buildCoeffMap(pTerms);
    const qMap = buildCoeffMap(qTerms);

    const pDeg = maxDegree(pTerms);
    const qDeg = maxDegree(qTerms);
    const prodDeg = maxDegree(prodTerms);

    // Chọn cột theo max bậc của tích để các dòng thẳng nhau
    const deg = Math.max(pDeg, qDeg, prodDeg);

    // exps cho bảng: deg..0
    const exps: number[] = Array.from({ length: deg + 1 }, (_: unknown, i: number) => deg - i);

    // Dòng P/Q (dạng đặt theo cột hệ số-hạng tử)
    const pFirst = firstNonZeroIndex(exps, pMap);
    const qFirst = firstNonZeroIndex(exps, qMap);

    const pRow = exps.map((e: number, idx: number) => cellLatex(pMap[e] ?? 0, e, idx === pFirst)).join(' & ');
    const qRow = exps.map((e: number, idx: number) => cellLatex(qMap[e] ?? 0, e, idx === qFirst)).join(' & ');

    // Các dòng trung gian: nhân P với từng hạng tử của Q
    // Làm theo cách “nhân từng hạng tử” + dịch bậc.
    // Lấy các hạng tử Q theo exp tăng dần (hằng -> bậc cao) để giống cách đặt dọc phổ biến
    const qSorted = [...qTerms].filter(t => Math.abs(t.coef) > 1e-12).sort((a, b) => a.exp - b.exp);

    const partialRows: string[] = qSorted.map((qt: Term) => {
      // partial = P * (qt.coef * x^{qt.exp})
      // hệ số của từng bậc: pMap[e-qt.exp]*qt.coef (vì dịch sang trái theo qt.exp)
      const cells = exps.map((e: number) => {
        const baseExp = e - qt.exp;
        const baseCoef = baseExp >= 0 ? (pMap[baseExp] ?? 0) : 0;
        const coef = baseCoef * qt.coef;
        return coefCellForPartial(coef, e);
      });

      // để dấu +/− đẹp: ta không muốn mỗi ô có +/− lẻ loi quá, nhưng vẫn phải giữ đúng cột
      // => dùng dạng “ký hiệu trong từng ô” giống cộng/trừ: +2x^2, -3x,...
      // Cột đầu sẽ bỏ dấu +
      const firstIdx = cells.findIndex((s: string) => s !== '');
      const fixed = cells.map((s: string, idx: number) => fixLeadingPlus(s, idx === (firstIdx < 0 ? 0 : firstIdx)));
      return fixed.join(' & ');
    });

    // Dòng tổng (tích đã rút gọn)
    const prodMap = buildCoeffMap(prodTerms);
    const prodFirst = firstNonZeroIndex(exps, prodMap);
    const prodRow = exps.map((e: number, idx: number) => cellLatex(prodMap[e] ?? 0, e, idx === prodFirst)).join(' & ');

    // Spec cột
    const colSpec = exps.map(() => 'c').join(' ');

    // Dựng array kiểu đặt dọc: P trên, dòng "× Q", gạch ngang, các partial, gạch ngang, kết quả
    // Dòng ×Q: để giống mẫu, ta hiển thị ký hiệu nhân trước Q
    const qRowWithTimes = String.raw`\times\;Q(x)=`;

    const partialBlock =
      partialRows.length > 0
        ? partialRows.map((r: string) => String.raw` & ${r} \\`).join('\n')
        : '';

    return String.raw`\begin{array}{l|${colSpec}}
P(x)= & ${pRow} \\
${qRowWithTimes} & ${qRow} \\
\hline
${partialBlock}
\hline
P(x)\cdot Q(x)= & ${prodRow}
\end{array}`;
  }, [show, pTerms, qTerms, prodTerms]);

  return (
    <div className="calculator-container" ref={boxRef}>
      <h2>Nhân hai đa thức một biến (đặt dọc)</h2>

      <p style={{ marginBottom: 16, color: '#0f766e' }}>
        {'Hiển thị theo mẫu đặt dọc: nhân từng hạng tử rồi cộng (hỗ trợ bậc cao).'}
      </p>

      <div className="input-group">
        <label>{'Đa thức $P(x)$:'}</label>
        <input
          value={pInput}
          onChange={(e) => {
            setPInput(e.target.value);
            setShow(false);
            setError('');
            setRenderKey((k: number) => k + 1);
          }}
          placeholder="Ví dụ: P(x)=2x+3 hoặc 3x^2-5x+1"
        />
      </div>

      <div className="input-group">
        <label>{'Đa thức $Q(x)$:'}</label>
        <input
          value={qInput}
          onChange={(e) => {
            setQInput(e.target.value);
            setShow(false);
            setError('');
            setRenderKey((k: number) => k + 1);
          }}
          placeholder="Ví dụ: Q(x)=x+1 hoặc -3x^2-2x-7"
        />
      </div>

      <button className="btn" onClick={handleMultiply}>
        Nhân đa thức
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

      {show && (
        <div className="result-box">
          <h3>Kết quả (đặt dọc):</h3>
          <div className="result-content">
            <div>{`$${verticalLatex}$`}</div>
          </div>
        </div>
      )}
    </div>
  );
};

// ===== Helpers cho dòng partial (giữ đúng cột) =====
function coefCellForPartial(coef: number, exp: number): string {
  if (Math.abs(coef) < 1e-12) return '';

  const sign = coef >= 0 ? '+' : '-';
  const abs = Math.abs(coef);

  const coefStr =
    exp === 0
      ? fmt(abs)
      : Math.abs(abs - 1) < 1e-12
        ? ''
        : fmt(abs);

  const varStr =
    exp === 0 ? '' : exp === 1 ? 'x' : `x^{${exp}}`;

  return `${sign}${coefStr}${varStr}`;
}

function fixLeadingPlus(cell: string, isLeading: boolean): string {
  if (!cell) return '';
  if (!isLeading) return cell;
  // bỏ dấu + ở ô đầu tiên khác 0
  return cell.startsWith('+') ? cell.slice(1) : cell;
}
