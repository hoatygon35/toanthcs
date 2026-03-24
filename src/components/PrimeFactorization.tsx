import React, { useState, useEffect } from 'react';
import { MathService } from '../services/MathService';

export const PrimeFactorization: React.FC = () => {
  const [number, setNumber] = useState<string>('');
  const [factors, setFactors] = useState<{ prime: number; power: number }[]>([]);
  const [showResult, setShowResult] = useState(false);

  const handleCalculate = () => {
    const num = parseInt(number);
    if (isNaN(num) || num <= 1) {
      alert('Vui lòng nhập một số nguyên lớn hơn 1');
      return;
    }
    const result = MathService.primeFactorization(num);
    setFactors(result);
    setShowResult(true);
  };

  useEffect(() => {
    if (showResult && (window as any).MathJax) {
      (window as any).MathJax.typesetPromise?.().catch((err: any) => console.log(err));
    }
  }, [showResult, factors]);

  const formatFactorization = () => {
    if (factors.length === 0) return '';
    return factors.map(f => 
      f.power === 1 ? `${f.prime}` : `${f.prime}^{${f.power}}`
    ).join('.');
  };

  const getColumnDivision = () => {
    const num = parseInt(number);
    const steps: { value: number; divisor: number }[] = [];
    let current = num;

    for (let i = 2; i <= current; i++) {
      while (current % i === 0) {
        steps.push({ value: current, divisor: i });
        current /= i;
      }
      if (current === 1) break;
    }

    return steps;
  };

  return (
    <div className="calculator-container">
      <h2>Phân Tích Thừa Số Nguyên Tố</h2>
      <p style={{ marginBottom: '20px', color: '#0f766e' }}>
        Phân tích một số ra thừa số nguyên tố
      </p>

      <div className="input-group">
        <label>Nhập số:</label>
        <input
          type="number"
          value={number}
          onChange={(e) => setNumber(e.target.value)}
          placeholder="Ví dụ: 60"
        />
      </div>

      <button className="btn" onClick={handleCalculate}>
        Phân Tích
      </button>

      {showResult && factors.length > 0 && (
        <div className="result-box">
          <h3>Kết quả:</h3>
          <div className="result-content">
            
            {/* Phân tích theo cột dọc */}
            <div style={{ marginTop: '20px', padding: '20px', background: '#f0fdfa', borderRadius: '8px' }}>
              <p style={{ fontWeight: 'bold', marginBottom: '15px', color: '#0d9488' }}>
                Bước 1: Phân tích theo cột dọc
              </p>
              <div style={{ 
                fontFamily: 'monospace', 
                fontSize: '1.2rem', 
                background: 'white', 
                padding: '15px',
                borderRadius: '8px',
                display: 'inline-block',
                lineHeight: '1.8'
              }}>
                {getColumnDivision().map((step, index) => (
                  <div key={index} style={{ display: 'flex', gap: '10px' }}>
                    <span style={{ minWidth: '60px', textAlign: 'right', color: '#0d9488', fontWeight: 'bold' }}>
                      {step.value}
                    </span>
                    <span style={{ color: '#64748b' }}>│</span>
                    <span style={{ color: '#dc2626', fontWeight: 'bold' }}>
                      {step.divisor}
                    </span>
                  </div>
                ))}
                <div style={{ display: 'flex', gap: '10px' }}>
                  <span style={{ minWidth: '60px', textAlign: 'right', color: '#0d9488', fontWeight: 'bold' }}>
                    1
                  </span>
                  <span style={{ color: '#64748b' }}>│</span>
                </div>
              </div>
            </div>

            {/* Kết quả LaTeX */}
            <div style={{ marginTop: '20px', padding: '20px', background: '#ecfdf5', borderRadius: '8px' }}>
              <p style={{ fontWeight: 'bold', marginBottom: '15px', color: '#059669' }}>
                Bước 2: Viết dưới dạng lũy thừa
              </p>
              <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#0d9488', margin: '20px 0', textAlign: 'center' }}>
                {`$${number} = ${formatFactorization()}$`}
              </p>
            </div>

            {/* Chi tiết các thừa số */}
            <div style={{ marginTop: '20px', padding: '15px', background: '#dbeafe', borderRadius: '8px' }}>
              <p style={{ fontWeight: 'bold', marginBottom: '10px', color: '#1e40af' }}>
                📝 Chi tiết các thừa số nguyên tố:
              </p>
              {factors.map((f, i) => (
                <p key={i} style={{ marginLeft: '10px' }}>
                  {`• Thừa số nguyên tố $${f.prime}$ xuất hiện $${f.power}$ lần`}
                </p>
              ))}
            </div>

            {/* Giải thích */}
            <div style={{ marginTop: '20px', padding: '15px', background: '#fef3c7', borderRadius: '8px' }}>
              <p style={{ fontWeight: 'bold', marginBottom: '10px', color: '#92400e' }}>
                💡 Cách đọc:
              </p>
              <p>{`Chia $${number}$ liên tiếp cho các số nguyên tố cho đến khi thương bằng $1$`}</p>
              <p>{`Các số ở cột bên phải (${factors.map(f => `$${f.prime}$`).join(', ')}) là các thừa số nguyên tố`}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
