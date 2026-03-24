import React, { useEffect, useMemo, useRef, useState } from 'react';

declare global {
  interface Window {
    MathJax?: any;
  }
}

type RuleMode = 'mul' | 'div' | 'power';

type Problem =
  | { mode: 'mul'; a: number; m: number; n: number; answer: number }
  | { mode: 'div'; a: number; m: number; n: number; answer: number }
  | { mode: 'power'; a: number; m: number; n: number; answer: number };

const randInt = (lo: number, hi: number) => Math.floor(Math.random() * (hi - lo + 1)) + lo;
const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

const genProblem = (mode: RuleMode): Problem => {
  const bases = [2, 3, 5, 7, 10, 11];
  const a = pick(bases);

  if (mode === 'mul') {
    const m = randInt(1, 9);
    const n = randInt(1, 9);
    return { mode, a, m, n, answer: m + n };
  }

  if (mode === 'div') {
    // đảm bảo m >= n để ra số mũ không âm (chuẩn lớp 7/8)
    const n = randInt(1, 8);
    const m = randInt(n, 12);
    return { mode, a, m, n, answer: m - n };
  }

  // power
  const m = randInt(1, 6);
  const n = randInt(2, 6);
  return { mode: 'power', a, m, n, answer: m * n };
};

export const ExponentRulesPractice: React.FC = () => {
  const [mode, setMode] = useState<RuleMode>('mul');
  const [prob, setProb] = useState<Problem>(() => genProblem('mul'));

  const [inputExp, setInputExp] = useState<string>(''); // học sinh nhập số mũ kết quả
  const [checked, setChecked] = useState(false);
  const [ok, setOk] = useState<boolean | null>(null);
  const [msg, setMsg] = useState<string>('');
  const [showSolution, setShowSolution] = useState(false);

  const wrapRef = useRef<HTMLDivElement | null>(null);

  const resetUI = () => {
    setInputExp('');
    setChecked(false);
    setOk(null);
    setMsg('');
    setShowSolution(false);
  };

  const newProblem = () => {
    setProb(genProblem(mode));
    resetUI();
  };

  const changeMode = (m: RuleMode) => {
    setMode(m);
    setProb(genProblem(m));
    resetUI();
  };

  const questionTex = useMemo(() => {
    if (prob.mode === 'mul') {
      return String.raw`${prob.a}^{${prob.m}}\cdot ${prob.a}^{${prob.n}}=${prob.a}^{\square}`;
    }
    if (prob.mode === 'div') {
      return String.raw`${prob.a}^{${prob.m}}:${prob.a}^{${prob.n}}=${prob.a}^{\square}`;
    }
    // power
    return String.raw`\left(${prob.a}^{${prob.m}}\right)^{${prob.n}}=${prob.a}^{\square}`;
  }, [prob]);

  const solutionTex = useMemo(() => {
    if (prob.mode === 'mul') {
      return [
        String.raw`${prob.a}^{${prob.m}}\cdot ${prob.a}^{${prob.n}}`,
        String.raw`=${prob.a}^{${prob.m}+${prob.n}}`,
        String.raw`=${prob.a}^{${prob.answer}}`
      ];
    }
    if (prob.mode === 'div') {
      return [
        String.raw`${prob.a}^{${prob.m}}:${prob.a}^{${prob.n}}`,
        String.raw`=${prob.a}^{${prob.m}-${prob.n}}`,
        String.raw`=${prob.a}^{${prob.answer}}`
      ];
    }
    return [
      String.raw`\left(${prob.a}^{${prob.m}}\right)^{${prob.n}}`,
      String.raw`=${prob.a}^{${prob.m}\cdot ${prob.n}}`,
      String.raw`=${prob.a}^{${prob.answer}}`
    ];
  }, [prob]);

  const ruleHint = useMemo(() => {
    if (mode === 'mul') return String.raw`$a^m\cdot a^n=a^{m+n}$`;
    if (mode === 'div') return String.raw`$a^m:a^n=a^{m-n}\ (a\neq 0)$`;
    return String.raw`$(a^m)^n=a^{mn}$`;
  }, [mode]);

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
  }, [questionTex, showSolution, checked, mode]);

  const handleCheck = () => {
    const v = Number(inputExp.trim());
    if (inputExp.trim() === '' || !Number.isFinite(v) || !Number.isInteger(v)) {
      setChecked(true);
      setOk(false);
      setMsg('Vui lòng nhập số mũ là một số nguyên.');
      return;
    }
    const ans = prob.answer;
    const pass = v === ans;
    setChecked(true);
    setOk(pass);
    setMsg(pass ? '✅ Đúng rồi!' : `❌ Sai. Số mũ đúng là ${ans}.`);
  };

  return (
    <div className="calculator-container" ref={wrapRef}>
      <h2>Quy tắc lũy thừa – Luyện tập</h2>

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 10 }}>
        <button className={`tab-button ${mode === 'mul' ? 'active' : ''}`} type="button" onClick={() => changeMode('mul')}>
          Nhân cùng cơ số
        </button>
        <button className={`tab-button ${mode === 'div' ? 'active' : ''}`} type="button" onClick={() => changeMode('div')}>
          Chia cùng cơ số
        </button>
        <button className={`tab-button ${mode === 'power' ? 'active' : ''}`} type="button" onClick={() => changeMode('power')}>
          Lũy thừa của lũy thừa
        </button>
      </div>

      <p style={{ marginBottom: 14, color: '#0f766e' }}>
        Quy tắc: <b>{ruleHint}</b>
      </p>

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
        <button className="btn" type="button" onClick={newProblem}>
          🎲 Tạo bài mới
        </button>
        <button className="btn" type="button" onClick={() => setShowSolution((v) => !v)} style={{ background: '#0ea5e9' }}>
          {showSolution ? 'Ẩn lời giải' : 'Xem lời giải'}
        </button>
      </div>

      <div style={{ background: '#f0fdfa', border: '2px solid #5eead4', borderRadius: 12, padding: 16 }}>
        <p style={{ margin: 0, fontWeight: 800, color: '#0d9488' }}>Bài tập:</p>
        <div style={{ marginTop: 10, fontSize: '1.3rem', lineHeight: 1.8 }}>
          {`$${questionTex}$`}
        </div>

        <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end', marginTop: 14, flexWrap: 'wrap' }}>
          <div style={{ minWidth: 260 }}>
            <label style={{ display: 'block', fontWeight: 700, marginBottom: 6 }}>Nhập số mũ (ô vuông):</label>
            <input
              value={inputExp}
              onChange={(e) => {
                setInputExp(e.target.value);
                setChecked(false);
                setOk(null);
                setMsg('');
              }}
              placeholder="Ví dụ: 7"
              style={{ width: '100%' }}
            />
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
          <h3>Lời giải</h3>
          <div className="result-content" style={{ lineHeight: 1.9 }}>
            <p style={{ margin: '8px 0' }}>{`$${solutionTex[0]}$`}</p>
            <p style={{ margin: '8px 0' }}>{`$${solutionTex[1]}$`}</p>
            <p style={{ margin: '8px 0', fontSize: '1.25rem', fontWeight: 900, color: '#0d9488' }}>
              {`$${solutionTex[2]}$`}
            </p>
          </div>
        </div>
      )}

      <div style={{ marginTop: 18, padding: 14, background: '#eff6ff', borderRadius: 12 }}>
        <p style={{ margin: 0, color: '#1e40af', fontWeight: 800 }}>Mẹo</p>
        <p style={{ margin: '8px 0 0 0', color: '#1e40af' }}>
          Cùng cơ số → làm việc với <b>số mũ</b>: cộng / trừ / nhân.
        </p>
      </div>
    </div>
  );
};
