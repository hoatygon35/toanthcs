// src/components/DividePolynomials.tsx
import React, { useEffect, useMemo, useRef, useState } from 'react';

declare global {
  interface Window {
    nerdamer: any;
    MathJax?: any;
  }
}

type Term = { exp: number; coef: number };

type Step = {
  productMap: Record<number, number>;
  remainderMap: Record<number, number>;
};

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
  s = s.replace(/X/g, 'x');
  return s;
};

const extractTermsFromNerdamer = (expr: string): Term[] => {
  const nerdamer = window.nerdamer;
  const expanded = nerdamer(`expand(${expr})`);
  const poly: string = expanded.toString(); // ex: "2*x^2+x-1"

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

      const beforeX = t.split('x')[0]; // "", "-", "2", "-3"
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

const cleanupNearZero = (map: Record<number, number>) => {
  for (const k of Object.keys(map)) {
    const e = Number(k);
    if (Math.abs(map[e]) < 1e-12) delete map[e];
  }
};

const buildCoeffMap = (terms: Term[]): Record<number, number> => {
  const map: Record<number, number> = {};
  for (const t of terms) map[t.exp] = (map[t.exp] ?? 0) + t.coef;
  cleanupNearZero(map);
  return map;
};

const degreeOfMap = (map: Record<number, number>): number => {
  const exps = Object.keys(map).map(k => parseInt(k, 10)).filter(n => Number.isFinite(n));
  return exps.length ? Math.max(...exps) : -Infinity; // -Inf nếu 0
};

const leadingTerm = (map: Record<number, number>): { exp: number; coef: number } | null => {
  const deg = degreeOfMap(map);
  if (!Number.isFinite(deg) || deg === -Infinity) return null;
  const coef = map[deg] ?? 0;
  if (Math.abs(coef) < 1e-12) return null;
  return { exp: deg, coef };
};

const addToMap = (dst: Record<number, number>, exp: number, delta: number) => {
  dst[exp] = (dst[exp] ?? 0) + delta;
  if (Math.abs(dst[exp]) < 1e-12) delete dst[exp];
};

const multiplyMapByTerm = (map: Record<number, number>, termCoef: number, termExp: number): Record<number, number> => {
  const res: Record<number, number> = {};
  for (const k of Object.keys(map)) {
    const e = parseInt(k, 10);
    addToMap(res, e + termExp, (map[e] ?? 0) * termCoef);
  }
  cleanupNearZero(res);
  return res;
};

const subtractMapsInPlace = (A: Record<number, number>, B: Record<number, number>) => {
  // A := A - B
  for (const k of Object.keys(B)) {
    const e = parseInt(k, 10);
    addToMap(A, e, -(B[e] ?? 0));
  }
  cleanupNearZero(A);
};

const polyToLatexInline = (map: Record<number, number>): string => {
  const deg = degreeOfMap(map);
  if (!Number.isFinite(deg) || deg === -Infinity) return '0';

  let out = '';
  let first = true;

  for (let e = deg; e >= 0; e--) {
    const c = map[e] ?? 0;
    if (Math.abs(c) < 1e-12) continue;

    const sign = c >= 0 ? (first ? '' : ' + ') : (first ? '-' : ' - ');
    const abs = Math.abs(c);

    const coefStr = (() => {
      if (e === 0) return fmt(abs);
      if (Math.abs(abs - 1) < 1e-12) return '';
      return fmt(abs);
    })();

    const varStr = (() => {
      if (e === 0) return '';
      if (e === 1) return 'x';
      return `x^{${e}}`;
    })();

    out += `${sign}${coefStr}${varStr}`;
    first = false;
  }

  return out.trim() || '0';
};

const rowByDegrees = (map: Record<number, number>, exps: number[]): string => {
  // mỗi cột là 1 bậc, cell chứa "+2x^3" / "-x" / "+5" ... để giống đặt cột
  const firstIdx = exps.findIndex((e) => Math.abs(map[e] ?? 0) > 1e-12);
  const leadIndex = firstIdx >= 0 ? firstIdx : 0;

  const cells = exps.map((e, idx) => {
    const c = map[e] ?? 0;
    if (Math.abs(c) < 1e-12) return '';

    const sign = c >= 0 ? (idx === leadIndex ? '' : '+') : '-';
    const abs = Math.abs(c);

    const coefStr = (() => {
      if (e === 0) return fmt(abs);
      if (Math.abs(abs - 1) < 1e-12) return '';
      return fmt(abs);
    })();

    const varStr = (() => {
      if (e === 0) return '';
      if (e === 1) return 'x';
      return `x^{${e}}`;
    })();

    return `${sign}${coefStr}${varStr}`;
  });

  return cells.join(' & ');
};

export const DividePolynomials: React.FC = () => {
  const [dividendInput, setDividendInput] = useState<string>('x^2+2x-1');
  const [divisorInput, setDivisorInput] = useState<string>('x-1');

  const [error, setError] = useState<string>('');
  const [show, setShow] = useState<boolean>(false);

  const [A, setA] = useState<Record<number, number>>({});
  const [B, setB] = useState<Record<number, number>>({});
  const [Q, setQ] = useState<Record<number, number>>({});
  const [R, setR] = useState<Record<number, number>>({});
  const [steps, setSteps] = useState<Step[]>([]);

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

  const handleDivide = () => {
    setError('');
    setShow(false);

    if (!dividendInput.trim() || !divisorInput.trim()) {
      setError('Vui lòng nhập đủ đa thức bị chia và đa thức chia.');
      setRenderKey((k: number) => k + 1);
      return;
    }

    if (typeof window.nerdamer === 'undefined') {
      setError('Đang tải thư viện nerdamer... vui lòng thử lại sau vài giây.');
      setRenderKey((k: number) => k + 1);
      return;
    }

    try {
      const Amap = buildCoeffMap(extractTermsFromNerdamer(normalizeForNerdamer(dividendInput)));
      const Bmap = buildCoeffMap(extractTermsFromNerdamer(normalizeForNerdamer(divisorInput)));

      const leadB = leadingTerm(Bmap);
      if (!leadB) {
        setError('Đa thức chia không hợp lệ (bằng 0).');
        setRenderKey((k: number) => k + 1);
        return;
      }

      const Rmap: Record<number, number> = { ...Amap };
      const Qmap: Record<number, number> = {};
      const localSteps: Step[] = [];

      let guard = 0;
      while (guard++ < 500) {
        const leadR = leadingTerm(Rmap);
        if (!leadR) break; // R = 0
        if (leadR.exp < leadB.exp) break;

        const qCoef = leadR.coef / leadB.coef;
        const qExp = leadR.exp - leadB.exp;

        addToMap(Qmap, qExp, qCoef);

        const product = multiplyMapByTerm(Bmap, qCoef, qExp);
        subtractMapsInPlace(Rmap, product);

        localSteps.push({
          productMap: product,
          remainderMap: { ...Rmap }
        });
      }

      setA(Amap);
      setB(Bmap);
      setQ(Qmap);
      setR(Rmap);
      setSteps(localSteps);

      setShow(true);
      setRenderKey((k: number) => k + 1);
    } catch (e: any) {
      setError(`Không thể chia đa thức. Lỗi: ${e?.message || 'Vui lòng kiểm tra cú pháp.'}`);
      setRenderKey((k: number) => k + 1);
    }
  };

  const divisionLatex = useMemo<string>(() => {
    if (!show) return '';

    // căn theo bậc của dividend
    const degA = Math.max(0, degreeOfMap(A) === -Infinity ? 0 : degreeOfMap(A));
    const exps: number[] = Array.from({ length: degA + 1 }, (_: unknown, i: number) => degA - i);
    const colSpec = exps.map(() => 'c').join(' ');

    // LEFT: thêm 1 cột ký hiệu (r) + cột bậc (c c c ...)
    // Hàng product có dấu "-" ở cột ký hiệu, các hàng khác để trống.
    const leftRows: string[] = [];

    // Hàng đầu: dividend
    leftRows.push(String.raw` & ${rowByDegrees(A, exps)} \\`);

    for (let i = 0; i < steps.length; i++) {
      // product với dấu trừ
      leftRows.push(String.raw`- & ${rowByDegrees(steps[i].productMap, exps)} \\`);
      leftRows.push(String.raw`\hline`);
      // remainder
      leftRows.push(String.raw` & ${rowByDegrees(steps[i].remainderMap, exps)} \\`);
    }

    // ✅ luôn hiển thị dòng cuối: 0 nếu chia hết, hoặc số dư nếu không
    if (steps.length > 0) {
      const rem = steps[steps.length - 1].remainderMap;
      const isZero = degreeOfMap(rem) === -Infinity;

      leftRows.push(String.raw`\hline`);

      if (isZero) {
        leftRows.push(String.raw` & ${rowByDegrees({ 0: 0 }, exps)} \\`);
      } else {
        leftRows.push(String.raw` & ${rowByDegrees(rem, exps)} \\`);
      }
    }

    // nếu không có bước thì quotient=0, remainder=A
    if (steps.length === 0) {
      leftRows.push(String.raw`- & 0 \\`);
      leftRows.push(String.raw`\hline`);
      leftRows.push(String.raw` & ${rowByDegrees(A, exps)} \\`);
      leftRows.push(String.raw`\hline`);
      leftRows.push(String.raw` & ${rowByDegrees(A, exps)} \\`);
    }

    const leftArray = String.raw`\begin{array}{r|${colSpec}}
${leftRows.join('\n')}
\end{array}`;

    // RIGHT: divisor / quotient
    const rightArray = String.raw`\begin{array}{l}
${polyToLatexInline(B)} \\
\hline
${polyToLatexInline(Q)}
\end{array}`;

    return String.raw`\begin{array}{r|l}
${leftArray} & ${rightArray}
\end{array}`;
  }, [show, A, B, Q, steps]);

  const summaryLatex = useMemo(() => {
    if (!show) return '';
    return String.raw`A = B\cdot Q + R\ \ \text{với}\ \ Q=${polyToLatexInline(Q)},\ R=${polyToLatexInline(R)}.`;
  }, [show, Q, R]);

  return (
    <div className="calculator-container" ref={boxRef}>
      <h2>Chia hai đa thức một biến (chia dài – căn theo bậc, có dấu “−”)</h2>

      <p style={{ marginBottom: 16, color: '#0f766e' }}>
        {'Hiển thị giống vở: hàng tích có dấu “−” ở cột riêng, canh theo bậc n…0.'}
      </p>

      <div className="input-group">
        <label>Đa thức bị chia (A):</label>
        <input
          value={dividendInput}
          onChange={(e) => {
            setDividendInput(e.target.value);
            setShow(false);
            setError('');
            setRenderKey((k: number) => k + 1);
          }}
          placeholder="Ví dụ: x^2+2x-1"
        />
      </div>

      <div className="input-group">
        <label>Đa thức chia (B):</label>
        <input
          value={divisorInput}
          onChange={(e) => {
            setDivisorInput(e.target.value);
            setShow(false);
            setError('');
            setRenderKey((k: number) => k + 1);
          }}
          placeholder="Ví dụ: x-1"
        />
      </div>

      <button className="btn" onClick={handleDivide}>
        Chia đa thức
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
          <h3>Kết quả (chia dài):</h3>
          <div className="result-content">
            <div style={{ overflowX: 'auto' }}>
              <div>{`$${divisionLatex}$`}</div>
            </div>

            <div style={{ marginTop: 14, padding: 12, background: '#f0fdfa', borderRadius: 10 }}>
              <p style={{ margin: 0, fontWeight: 700, color: '#0d9488' }}>Tóm tắt:</p>
              <p style={{ margin: '6px 0 0 0' }}>{`$${summaryLatex}$`}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
