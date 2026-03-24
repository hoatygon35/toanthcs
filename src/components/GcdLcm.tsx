import React, { useState, useEffect } from 'react';
import { MathService } from '../services/MathService';

export const GcdLcm: React.FC = () => {
  const [num1, setNum1] = useState<string>('');
  const [num2, setNum2] = useState<string>('');
  const [gcd, setGcd] = useState<number>(0);
  const [lcm, setLcm] = useState<number>(0);
  const [factors1, setFactors1] = useState<{ prime: number; power: number }[]>([]);
  const [factors2, setFactors2] = useState<{ prime: number; power: number }[]>([]);
  const [showResult, setShowResult] = useState(false);

  const handleCalculate = () => {
    const a = parseInt(num1);
    const b = parseInt(num2);
    
    if (isNaN(a) || isNaN(b) || a <= 0 || b <= 0) {
      alert('Vui lòng nhập hai số nguyên dương');
      return;
    }

    const gcdResult = MathService.gcd(a, b);
    const lcmResult = MathService.lcm(a, b);
    const factors1Result = MathService.primeFactorization(a);
    const factors2Result = MathService.primeFactorization(b);
    
    setGcd(gcdResult);
    setLcm(lcmResult);
    setFactors1(factors1Result);
    setFactors2(factors2Result);
    setShowResult(true);
  };

  useEffect(() => {
    if (showResult && (window as any).MathJax) {
      (window as any).MathJax.typesetPromise?.().catch((err: any) => console.log(err));
    }
  }, [showResult]);

  const formatFactorization = (factors: { prime: number; power: number }[]) => {
    if (factors.length === 0) return '';
    return factors.map(f => 
      f.power === 1 ? `${f.prime}` : `${f.prime}^{${f.power}}`
    ).join('.');
  };

  const getCommonAndUniquePrimes = () => {
    const allPrimes = new Set<number>();
    factors1.forEach(f => allPrimes.add(f.prime));
    factors2.forEach(f => allPrimes.add(f.prime));
    
    const primes = Array.from(allPrimes).sort((a, b) => a - b);
    
    const analysis = primes.map(prime => {
      const power1 = factors1.find(f => f.prime === prime)?.power || 0;
      const power2 = factors2.find(f => f.prime === prime)?.power || 0;
      const minPower = Math.min(power1, power2);
      const maxPower = Math.max(power1, power2);
      
      let type = '';
      if (power1 > 0 && power2 > 0) {
        type = 'chung';
      } else if (power1 > 0) {
        type = `riêng của ${num1}`;
      } else {
        type = `riêng của ${num2}`;
      }
      
      return {
        prime,
        power1,
        power2,
        minPower,
        maxPower,
        type,
        isCommon: power1 > 0 && power2 > 0
      };
    });
    
    return analysis;
  };

  const formatGcdFactorization = () => {
    const analysis = getCommonAndUniquePrimes();
    const gcdFactors = analysis
      .filter(a => a.isCommon && a.minPower > 0)
      .map(a => a.minPower === 1 ? `${a.prime}` : `${a.prime}^{${a.minPower}}`);
    
    return gcdFactors.length > 0 ? gcdFactors.join('.') : '1';
  };

  const formatLcmFactorization = () => {
    const analysis = getCommonAndUniquePrimes();
    const lcmFactors = analysis
      .filter(a => a.maxPower > 0)
      .map(a => a.maxPower === 1 ? `${a.prime}` : `${a.prime}^{${a.maxPower}}`);
    
    return lcmFactors.join('.');
  };

  return (
    <div className="calculator-container">
      <h2>Tìm ƯCLN và BCNN</h2>
      <p style={{ marginBottom: '20px', color: '#0f766e' }}>
        Tìm Ước chung lớn nhất (ƯCLN) và Bội chung nhỏ nhất (BCNN) của hai số
      </p>

      <div className="input-group">
        <label>Số thứ nhất:</label>
        <input
          type="number"
          value={num1}
          onChange={(e) => setNum1(e.target.value)}
          placeholder="Ví dụ: 24"
        />
      </div>

      <div className="input-group">
        <label>Số thứ hai:</label>
        <input
          type="number"
          value={num2}
          onChange={(e) => setNum2(e.target.value)}
          placeholder="Ví dụ: 36"
        />
      </div>

      <button className="btn" onClick={handleCalculate}>
        Tính ƯCLN và BCNN
      </button>

      {showResult && (
        <div className="result-box">
          <h3>Kết quả:</h3>
          <div className="result-content">
            
            {/* Bước 1: Phân tích ra thừa số nguyên tố */}
            <div style={{ marginTop: '20px', padding: '15px', background: '#f0fdfa', borderRadius: '8px' }}>
              <p style={{ fontWeight: 'bold', marginBottom: '10px', color: '#0d9488' }}>
                Bước 1: Phân tích ra thừa số nguyên tố
              </p>
              <p>{`$${num1} = ${formatFactorization(factors1)}$`}</p>
              <p>{`$${num2} = ${formatFactorization(factors2)}$`}</p>
            </div>

            {/* Bước 2: Phân loại thừa số */}
            <div style={{ marginTop: '20px', padding: '15px', background: '#ecfdf5', borderRadius: '8px' }}>
              <p style={{ fontWeight: 'bold', marginBottom: '10px', color: '#059669' }}>
                Bước 2: Phân loại các thừa số nguyên tố
              </p>
              {getCommonAndUniquePrimes().map((item, index) => (
                <p key={index}>
                  {`• Thừa số $${item.prime}$: `}
                  {item.power1 > 0 && `có trong $${num1}$ (số mũ $${item.power1}$)`}
                  {item.power1 > 0 && item.power2 > 0 && ', '}
                  {item.power2 > 0 && `có trong $${num2}$ (số mũ $${item.power2}$)`}
                  {` → Thừa số ${item.type}`}
                </p>
              ))}
            </div>

            {/* Bước 3: Tính ƯCLN */}
            <div style={{ marginTop: '20px', padding: '15px', background: '#fef3c7', borderRadius: '8px' }}>
              <p style={{ fontWeight: 'bold', marginBottom: '10px', color: '#92400e' }}>
                Bước 3: Tính ƯCLN
              </p>
              <p><strong>Quy tắc:</strong> ƯCLN = Tích các thừa số chung với số mũ nhỏ nhất</p>
              <p>{`ƯCLN = $${formatGcdFactorization()} = ${gcd}$`}</p>
            </div>

            {/* Bước 4: Tính BCNN */}
            <div style={{ marginTop: '20px', padding: '15px', background: '#dbeafe', borderRadius: '8px' }}>
              <p style={{ fontWeight: 'bold', marginBottom: '10px', color: '#1e40af' }}>
                Bước 4: Tính BCNN
              </p>
              <p><strong>Quy tắc:</strong> BCNN = Tích tất cả các thừa số (chung và riêng) với số mũ lớn nhất</p>
              <p>{`BCNN = $${formatLcmFactorization()} = ${lcm}$`}</p>
            </div>

            {/* Kết quả cuối cùng */}
            <div style={{ marginTop: '25px', padding: '20px', background: 'linear-gradient(135deg, #0d9488 0%, #0f766e 100%)', borderRadius: '12px', color: 'white' }}>
              <p style={{ fontSize: '1.3rem', fontWeight: 'bold', margin: '10px 0' }}>
                {`$\\text{ƯCLN}(${num1}, ${num2}) = ${gcd}$`}
              </p>
              <p style={{ fontSize: '1.3rem', fontWeight: 'bold', margin: '10px 0' }}>
                {`$\\text{BCNN}(${num1}, ${num2}) = ${lcm}$`}
              </p>
            </div>

            {/* Ghi chú */}
            <div style={{ marginTop: '20px', padding: '15px', background: '#f0fdfa', borderRadius: '8px' }}>
              <p><strong>📝 Kiểm tra:</strong></p>
              <p>{`$\\text{ƯCLN}.\\text{BCNN} = ${gcd}.${lcm} = ${gcd * lcm}$`}</p>
              <p>{`$${num1}.${num2} = ${parseInt(num1) * parseInt(num2)}$`}</p>
              <p style={{ color: '#059669', fontWeight: 'bold', marginTop: '5px' }}>
                {gcd * lcm === parseInt(num1) * parseInt(num2) ? '✓ Đúng!' : '✗ Sai!'}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
