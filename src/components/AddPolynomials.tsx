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
  s = s.replace(/(\d)([a-zA-Z])/g, '$1*$2'); // 3x -> 3*x
  s = s.replace(/(\d)\(/g, '$1*(');         // 2(x+1) -> 2*(x+1)
  s = s.replace(/\)\(/g, ')*(');            // (..)(..) -> (..)*(..)
  s = s.replace(/\^/g, '**');               // ^ -> **
  s = s.replace(/X/g, 'x');                 // X -> x
  return s;
};

const extractTermsFromNerdamer = (expr: string): Term[] => {
  const nerdamer = window.nerdamer;
  const expanded = nerdamer(`expand(${expr})`);
  const poly: string = expanded.toString(); // "3*x^2-7*x-6"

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

      const beforeX = t.split('x')[0]; // "", "-", "3", "-7"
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

const cellLatex = (coef: number, exp: number, isFirstNonZero: boolean): string => {
  if (Math.abs(coef) < 1e-12) return '';

  const sign = coef >= 0 ? (isFirstNonZero ? '' : '+') : '-';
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

export const AddPolynomials: React.FC = () => {
  const [pInput, setPInput] = useState<string>('P(x)=3x^2+4x-1');
  const [qInput, setQInput] = useState<string>('Q(x)=6x^2+5x-1');

  const [error, setError] = useState<string>('');
  const [show, setShow] = useState<boolean>(false);

  const [pTerms, setPTerms] = useState<Term[]>([]);
  const [qTerms, setQTerms] = useState<Term[]>([]);
  const [sTerms, setSTerms] = useState<Term[]>([]);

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

  const handleAdd = () => {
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
      const sT = extractTermsFromNerdamer(`(${pNorm})+(${qNorm})`);

      setPTerms(pT);
      setQTerms(qT);
      setSTerms(sT);

      setShow(true);
      setRenderKey((k: number) => k + 1);
    } catch (e: any) {
      setError(`Không thể cộng đa thức. Lỗi: ${e?.message || 'Vui lòng kiểm tra cú pháp.'}`);
      setRenderKey((k: number) => k + 1);
    }
  };

  const tableLatex = useMemo<string>(() => {
    if (!show) return '';

    const deg = Math.max(maxDegree(pTerms), maxDegree(qTerms), maxDegree(sTerms));
    const pMap = buildCoeffMap(pTerms);
    const qMap = buildCoeffMap(qTerms);
    const sMap = buildCoeffMap(sTerms);

    const exps: number[] = Array.from({ length: deg + 1 }, (_: unknown, i: number) => deg - i);

    // Header: bậc 3, bậc 2, bậc 1, bậc 0
    const headerCells = exps.map((e: number) => `\\text{bậc }${e}`).join(' & ');

    // col spec cho array (c c c ...)
    const colSpec = exps.map(() => 'c').join(' ');

    // Dòng P, Q: dấu +/− theo từng ô (ô đầu có thể không có dấu +)
    // Tìm "ô khác 0 đầu tiên" để bỏ dấu +
    const firstNonZeroIndex = (map: Record<number, number>) => {
      const idx = exps.findIndex((e: number) => Math.abs(map[e] ?? 0) > 1e-12);
      return idx >= 0 ? idx : 0;
    };

    const pFirst = firstNonZeroIndex(pMap);
    const qFirst = firstNonZeroIndex(qMap);
    const sFirst = firstNonZeroIndex(sMap);

    const pRow = exps.map((e: number, idx: number) => cellLatex(pMap[e] ?? 0, e, idx === pFirst)).join(' & ');
    const qRow = exps.map((e: number, idx: number) => cellLatex(qMap[e] ?? 0, e, idx === qFirst)).join(' & ');
    const sRow = exps.map((e: number, idx: number) => cellLatex(sMap[e] ?? 0, e, idx === sFirst)).join(' & ');

    // Không dùng \[ \] — chỉ trả về nội dung array, bên ngoài sẽ bọc bằng $...$
    return String.raw`\begin{array}{l|${colSpec}}
 & ${headerCells} \\
\hline
P(x)= & ${pRow} \\
Q(x)= & ${qRow} \\
\hline
s & ${sRow}
\end{array}`.replace('s', 'P(x)+Q(x)=');
  }, [show, pTerms, qTerms, sTerms]);

  return (
    <div className="calculator-container" ref={boxRef}>
      <h2>Cộng hai đa thức một biến (đặt theo cột bậc)</h2>

      <p style={{ marginBottom: 16, color: '#0f766e' }}>
        {'Căn thẳng theo từng bậc: bậc n, n−1, …, 1, 0 (hỗ trợ bậc 3,4,5...).'}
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
          placeholder="Ví dụ: P(x)=2x^4-x+7"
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
          placeholder="Ví dụ: Q(x)=-x^4+3x^3+2"
        />
      </div>

      <button className="btn" onClick={handleAdd}>
        Cộng đa thức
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
          <h3>Kết quả (đặt theo cột):</h3>
          <div className="result-content">
            {/* ✅ Bọc bằng $...$ để MathJax render, KHÔNG có \[ \] dư */}
            <div>{`$${tableLatex}$`}</div>
          </div>
        </div>
      )}
    </div>
  );
};
