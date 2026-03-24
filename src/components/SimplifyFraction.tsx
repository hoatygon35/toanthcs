import React, { useState, useEffect } from 'react';
import { MathService } from '../services/MathService';

export const SimplifyFraction: React.FC = () => {
  const [numerator, setNumerator] = useState<string>('');
  const [denominator, setDenominator] = useState<string>('');
  const [simplified, setSimplified] = useState<{ num: number; den: number } | null>(null);
  const [showResult, setShowResult] = useState(false);

  const handleSimplify = () => {
    const num = parseInt(numerator);
    const den = parseInt(denominator);
    
    if (isNaN(num) || isNaN(den)) {
      alert('Vui lòng nhập đầy đủ tử số và mẫu số');
      return;
    }

    if (den === 0) {
      alert('Mẫu số không thể bằng 0');
      return;
    }

    const result = MathService.simplifyFraction(num, den);
    setSimplified(result);
    setShowResult(true);
  };

  useEffect(() => {
    if (showResult && (window as any).MathJax) {
      (window as any).MathJax.typesetPromise();
    }
  }, [showResult]);

  return (
    <div className="calculator-container">
      <h2>Rút Gọn Phân Số</h2>
      <p style={{ marginBottom: '20px', color: '#0f766e' }}>
        Rút gọn phân số về dạng tối giản
      </p>

      <div className="input-group">
        <label>Tử số:</label>
        <input
          type="number"
          value={numerator}
          onChange={(e) => setNumerator(e.target.value)}
          placeholder="Nhập tử số"
        />
      </div>

      <div className="input-group">
        <label>Mẫu số:</label>
        <input
          type="number"
          value={denominator}
          onChange={(e) => setDenominator(e.target.value)}
          placeholder="Nhập mẫu số"
        />
      </div>

      <button className="btn" onClick={handleSimplify}>
        Rút Gọn
      </button>

      {showResult && simplified && (
        <div className="result-box">
          <h3>Kết quả:</h3>
          <div className="result-content">
            <p>{`Phân số ban đầu: $\\dfrac{${numerator}}{${denominator}}$`}</p>
            <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#0d9488', margin: '20px 0' }}>
              {`Phân số tối giản: $\\dfrac{${simplified.num}}{${simplified.den}}$`}
            </p>
            {(numerator === simplified.num.toString() && denominator === simplified.den.toString()) ? (
              <p style={{ color: '#059669' }}>Phân số đã ở dạng tối giản!</p>
            ) : (
              <div style={{ marginTop: '20px', padding: '15px', background: '#f0fdfa', borderRadius: '8px' }}>
                <p><strong>Cách rút gọn:</strong></p>
                <p>{`ƯCLN của $${numerator}$ và $${denominator}$ là $${MathService.gcd(parseInt(numerator), parseInt(denominator))}$`}</p>
                <p>{`Chia cả tử và mẫu cho ƯCLN: $\\dfrac{${numerator} \\div ${MathService.gcd(parseInt(numerator), parseInt(denominator))}}{${denominator} \\div ${MathService.gcd(parseInt(numerator), parseInt(denominator))}} = \\dfrac{${simplified.num}}{${simplified.den}}$`}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
