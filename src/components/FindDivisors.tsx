import React, { useState, useEffect } from 'react';
import { MathService } from '../services/MathService';

export const FindDivisors: React.FC = () => {
  const [number, setNumber] = useState<string>('');
  const [divisors, setDivisors] = useState<number[]>([]);
  const [showResult, setShowResult] = useState(false);

  const handleCalculate = () => {
    const num = parseInt(number);
    if (isNaN(num) || num <= 0) {
      alert('Vui lòng nhập một số nguyên dương');
      return;
    }
    const result = MathService.findDivisors(num);
    setDivisors(result);
    setShowResult(true);
  };

  useEffect(() => {
    if (showResult && (window as any).MathJax) {
      (window as any).MathJax.typesetPromise?.().catch((err: any) => console.log(err));
    }
  }, [showResult, divisors]);

  const getDetailedExplanation = () => {
    const num = parseInt(number);
    const steps: string[] = [];
    
    steps.push(`Để tìm ước của $${num}$, ta chia $${num}$ cho các số từ $1$ đến $${num}$:`);
    
    for (let i = 1; i <= num; i++) {
      if (num % i === 0) {
        steps.push(`$${num} \\div ${i} = ${num / i}$ (chia hết) $\\Rightarrow$ $${i}$ là ước của $${num}$`);
      }
    }
    
    return steps;
  };

  return (
    <div className="calculator-container">
      <h2>Tìm Ước Của Một Số</h2>
      <p style={{ marginBottom: '20px', color: '#0f766e' }}>
        Nhập một số nguyên dương để tìm tất cả các ước của nó
      </p>

      <div className="input-group">
        <label>Nhập số:</label>
        <input
          type="number"
          value={number}
          onChange={(e) => setNumber(e.target.value)}
          placeholder="Ví dụ: 24"
        />
      </div>

      <button className="btn" onClick={handleCalculate}>
        Tìm Ước
      </button>

      {showResult && (
        <div className="result-box">
          <h3>Kết quả:</h3>
          <div className="result-content">
            <p>{`Số cần tìm: $${number}$`}</p>
            <p>{`Các ước của $${number}$ là:`}</p>
            <p style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#0d9488', marginTop: '10px' }}>
              {`$${divisors.join(', ')}$`}
            </p>
            <p style={{ marginTop: '10px' }}>{`Tổng số ước: $${divisors.length}$`}</p>
            
            <div style={{ marginTop: '25px', padding: '15px', background: '#f0fdfa', borderRadius: '8px' }}>
              <p style={{ fontWeight: 'bold', marginBottom: '10px', color: '#0d9488' }}>
                📝 Cách tìm ước chi tiết:
              </p>
              <div style={{ lineHeight: '1.8' }}>
                {getDetailedExplanation().map((step, index) => (
                  <p key={index} style={{ marginBottom: '5px' }} dangerouslySetInnerHTML={{ __html: step }} />
                ))}
              </div>
            </div>

            <div style={{ marginTop: '20px', padding: '15px', background: '#ecfdf5', borderRadius: '8px' }}>
              <p style={{ fontWeight: 'bold', marginBottom: '10px', color: '#059669' }}>
                💡 Kiến thức:
              </p>
              <p>{`• Ước của số $a$ là số chia hết $a$`}</p>
              <p>{`• Số $1$ là ước của mọi số`}</p>
              <p>• Mọi số đều là ước của chính nó</p>
              <p>{`• Ước luôn luôn nhỏ hơn hoặc bằng số ban đầu`}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
