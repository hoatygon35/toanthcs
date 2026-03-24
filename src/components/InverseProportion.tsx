import React, { useEffect, useMemo, useRef, useState } from 'react';

declare global {
  interface Window {
    MathJax?: any;
  }
}

type Fraction = { n: number; d: number };

const gcd = (a: number, b: number) => {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x === 0 ? 1 : x;
};

const normFrac = (f: Fraction): Fraction => {
  if (f.d === 0) return { n: f.n, d: f.d };
  let n = f.n;
  let d = f.d;
  if (d < 0) {
    n = -n;
    d = -d;
  }
  const g = gcd(n, d);
  return { n: n / g, d: d / g };
};

const fracFromNumber = (x: number): Fraction => {
  return normFrac({ n: x, d: 1 });
};

const fracDiv = (a: Fraction, b: Fraction): Fraction =>
  normFrac({ n: a.n * b.d, d: a.d * b.n });

const fracToLatex = (f: Fraction): string => {
  const ff = normFrac(f);
  if (ff.d === 1) return `${ff.n}`;
  if (ff.n === 0) return `0`;
  return `\\dfrac{${ff.n}}{${ff.d}}`;
};

const signedInt = (x: number) => (x >= 0 ? `${x}` : `(${x})`);

const randInt = (lo: number, hi: number) =>
  Math.floor(Math.random() * (hi - lo + 1)) + lo;

const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

type Generated = {
  a0: number;
  b0: number;
  k: number;
  bQuery1: number;
  bQuery2: number;
};

const genProblem = (): Generated => {
  const k = pick([
    -60, -48, -42, -40, -36, -30, -28, -24, -20, -18, -15, -12, 12, 15, 18, 20,
    24, 28, 30, 36, 40, 42, 48, 60,
  ]);

  const divisors: number[] = [];
  for (let d = 1; d <= Math.abs(k); d++) {
    if (k % d === 0) {
      divisors.push(d, -d);
    }
  }

  const b0 = pick(divisors.filter((x) => x !== 0));
  const a0 = k / b0;

  let b1 = pick(divisors.filter((x) => x !== 0 && x !== b0));
  let b2 = randInt(-20, 20);
  while (b2 === 0 || b2 === b0 || b2 === b1) b2 = randInt(-20, 20);
  if (Math.abs(b2) === 1 && Math.abs(k) >= 40) b2 = b2 * 2;

  return { a0, b0, k, bQuery1: b1, bQuery2: b2 };
};

export const InverseProportion: React.FC = () => {
  const [a0, setA0] = useState('3');
  const [b0, setB0] = useState('-10');
  const [b1, setB1] = useState('2');
  const [b2, setB2] = useState('14');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const wrapRef = useRef<HTMLDivElement>(null);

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
  }, [show, a0, b0, b1, b2]);

  const parseIntSafe = (s: string) => {
    if (s.trim() === '') return null;
    const v = Number(s);
    if (!Number.isFinite(v)) return null;
    if (!Number.isInteger(v)) return null;
    return v as number;
  };

  const handleSolve = () => {
    setError('');
    const A0 = parseIntSafe(a0);
    const B0 = parseIntSafe(b0);
    const B1 = parseIntSafe(b1);
    const B2 = parseIntSafe(b2);

    if (A0 === null || B0 === null || B1 === null || B2 === null) {
      setError('Vui lòng nhập số nguyên hợp lệ cho a, b và các giá trị b cần tính.');
      setShow(false);
      return;
    }

    if (B0 === 0 || B1 === 0 || B2 === 0) {
      setError('b không được bằng 0 trong bài toán tỉ lệ nghịch.');
      setShow(false);
      return;
    }

    setShow(true);
  };

  const handleRandom = () => {
    const g = genProblem();
    setA0(String(g.a0));
    setB0(String(g.b0));
    setB1(String(g.bQuery1));
    setB2(String(g.bQuery2));
    setError('');
    setShow(false);
  };

  const computed = useMemo(() => {
    const A0 = parseIntSafe(a0);
    const B0 = parseIntSafe(b0);
    const B1 = parseIntSafe(b1);
    const B2 = parseIntSafe(b2);

    if (A0 === null || B0 === null || B1 === null || B2 === null) return null;
    if (B0 === 0 || B1 === 0 || B2 === 0) return null;

    const k = A0 * B0;
    const aAtB1 = fracDiv(fracFromNumber(k), fracFromNumber(B1));
    const aAtB2 = fracDiv(fracFromNumber(k), fracFromNumber(B2));

    return { A0, B0, B1, B2, k, aAtB1, aAtB2 };
  }, [a0, b0, b1, b2]);

  const latexProblem = useMemo(() => {
    if (!computed) return '';
    const { A0, B0, B1, B2 } = computed;

    return String.raw`\text{Cho biết hai đại lượng }a\text{ và }b\text{ tỉ lệ nghịch với nhau và khi }a=${signedInt(
      A0
    )}\text{ thì }b=${signedInt(B0)}.\\[1em]
\textbf{Tính:}\\[0.8em]
\text{a) Hệ số tỉ lệ }k\\[1em]
\text{b) Biểu diễn }a\text{ theo }b\\[1em]
\text{c) Tính }a\text{ khi }b=${signedInt(B1)}\text{ và }b=${signedInt(B2)}`;
  }, [computed]);

  const latexSolution = useMemo(() => {
    if (!computed) return { a: '', b: '', c: '' };
    const { A0, B0, B1, B2, k, aAtB1, aAtB2 } = computed;

    const partA = String.raw`\textbf{a)}\ \text{Vì }a\text{ tỉ lệ nghịch với }b\text{ nên }a\cdot b = k. \\[0.8em]
\text{Ta có: }k=a\cdot b = ${signedInt(A0)}\cdot ${signedInt(B0)} = ${k}. \\[0.8em]
\text{Vậy hệ số tỉ lệ }k=${k}.`;

    const partB = String.raw`\textbf{b)}\ \text{Ta có }a\cdot b = ${k}\text{, suy ra: }a=\dfrac{${k}}{b}.`;

    const calc1 = String.raw`\text{Khi }b=${signedInt(B1)}\text{ thì: }\\[0.5em]
a=\dfrac{${k}}{${signedInt(B1)}}=${fracToLatex(aAtB1)}.`;

    const calc2 = String.raw`\text{Khi }b=${signedInt(B2)}\text{ thì: }\\[0.5em]
a=\dfrac{${k}}{${signedInt(B2)}}=${fracToLatex(aAtB2)}.`;

    const partC = String.raw`\textbf{c)}\ \text{Theo công thức }a=\dfrac{${k}}{b}\text{, ta có:} \\[1em]
${calc1} \\[1em]
${calc2}`;

    return { a: partA, b: partB, c: partC };
  }, [computed]);

  return (
    <div ref={wrapRef} className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold text-center mb-4 text-blue-700">
        Tỉ lệ nghịch (Toán 7) — Tìm k, biểu diễn a theo b, tính a
      </h2>

      <div className="bg-yellow-50 p-4 rounded-lg mb-6 border border-yellow-200">
        <p className="text-center">
          <strong>Lý thuyết:</strong> Nếu a và b tỉ lệ nghịch thì: $a\cdot b = k$ (k là hằng số).
        </p>
      </div>

      <div className="flex gap-3 mb-6">
        <button
          onClick={handleRandom}
          className="flex-1 bg-purple-500 hover:bg-purple-600 text-white font-semibold py-2 px-4 rounded transition"
        >
          🎲 Tạo đề ngẫu nhiên
        </button>
        <button
          onClick={handleSolve}
          className="flex-1 bg-green-500 hover:bg-green-600 text-white font-semibold py-2 px-4 rounded transition"
        >
          ✅ Giải & Xem lời giải
        </button>
      </div>

      <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-6 rounded-xl mb-6 border-2 border-gray-300 shadow-sm">
        <h3 className="font-bold mb-5 text-gray-800 text-xl flex items-center">
          <span className="bg-blue-500 text-white w-8 h-8 rounded-full flex items-center justify-center mr-2 text-sm">✏️</span>
          Nhập dữ kiện
        </h3>
        
        {/* Dữ kiện ban đầu */}
        <div className="bg-white p-5 rounded-xl mb-5 border-2 border-blue-200 shadow-sm">
          <div className="text-sm font-bold text-blue-700 mb-4 uppercase tracking-wide">
            📋 Dữ kiện cho trước:
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Khi $a = $
              </label>
              <input
                type="number"
                value={a0}
                onChange={(e) => setA0(e.target.value)}
                className="w-full border-2 border-blue-300 rounded-xl px-4 py-3 text-lg font-medium focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none transition-all"
                step="1"
                placeholder="Nhập giá trị a"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                thì $b = $
              </label>
              <input
                type="number"
                value={b0}
                onChange={(e) => setB0(e.target.value)}
                className="w-full border-2 border-blue-300 rounded-xl px-4 py-3 text-lg font-medium focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none transition-all"
                step="1"
                placeholder="Nhập giá trị b"
              />
            </div>
          </div>
        </div>

        {/* Các giá trị b cần tính */}
        <div className="bg-white p-5 rounded-xl border-2 border-green-200 shadow-sm">
          <div className="text-sm font-bold text-green-700 mb-4 uppercase tracking-wide">
            🎯 Tính $a$ khi:
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                $b = $
              </label>
              <input
                type="number"
                value={b1}
                onChange={(e) => setB1(e.target.value)}
                className="w-full border-2 border-green-300 rounded-xl px-4 py-3 text-lg font-medium focus:border-green-500 focus:ring-2 focus:ring-green-200 focus:outline-none transition-all"
                step="1"
                placeholder="Nhập giá trị b thứ nhất"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                $b = $
              </label>
              <input
                type="number"
                value={b2}
                onChange={(e) => setB2(e.target.value)}
                className="w-full border-2 border-green-300 rounded-xl px-4 py-3 text-lg font-medium focus:border-green-500 focus:ring-2 focus:ring-green-200 focus:outline-none transition-all"
                step="1"
                placeholder="Nhập giá trị b thứ hai"
              />
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 px-4 py-3 rounded mb-6 shadow">
          <strong className="font-bold">⚠️ Lỗi: </strong>
          <span>{error}</span>
        </div>
      )}

      {computed && (
        <div className="bg-blue-50 p-5 rounded-xl mb-6 border-2 border-blue-200 shadow-sm">
          <h3 className="font-bold mb-3 text-blue-900 text-lg">📝 Đề bài:</h3>
          <div className="bg-white p-5 rounded-lg text-lg leading-relaxed shadow-sm">
            {`$${latexProblem}$`}
          </div>
        </div>
      )}

      {show && computed && (
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-5 rounded-xl border-2 border-blue-200 shadow-md">
          <h3 className="font-bold text-blue-900 mb-4 text-xl flex items-center">
            <span className="bg-blue-500 text-white w-8 h-8 rounded-full flex items-center justify-center mr-2">✓</span>
            Lời giải chi tiết
          </h3>

          <div className="mb-5 p-5 bg-white rounded-xl border-l-4 border-blue-400 shadow-sm">
            {`$${latexSolution.a}$`}
          </div>

          <div className="mb-5 p-5 bg-white rounded-xl border-l-4 border-purple-400 shadow-sm">
            {`$${latexSolution.b}$`}
          </div>

          <div className="mb-5 p-5 bg-white rounded-xl border-l-4 border-orange-400 shadow-sm">
            {`$${latexSolution.c}$`}
          </div>

          <div className="bg-gradient-to-r from-green-100 to-emerald-100 p-5 rounded-xl border-2 border-green-300 shadow-md">
            <strong className="text-green-800 text-xl flex items-center mb-3">
              <span className="bg-green-500 text-white w-8 h-8 rounded-full flex items-center justify-center mr-2">✓</span>
              Kết quả:
            </strong>
            <div className="bg-white p-4 rounded-lg shadow-sm">
              {`$\\begin{aligned}
k &= ${computed.k} \\\\[0.5em]
a &= \\dfrac{${computed.k}}{b} \\\\[0.5em]
a(b=${signedInt(computed.B1)}) &= ${fracToLatex(computed.aAtB1)} \\\\[0.5em]
a(b=${signedInt(computed.B2)}) &= ${fracToLatex(computed.aAtB2)}
\\end{aligned}$`}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
