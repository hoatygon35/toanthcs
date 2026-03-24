import React, { useState, useEffect } from 'react';
import { MathService } from '../services/MathService';

export const CircleCalculator: React.FC = () => {
  const [radius, setRadius] = useState<string>('');
  const [area, setArea] = useState<number>(0);
  const [perimeter, setPerimeter] = useState<number>(0);
  const [showResult, setShowResult] = useState(false);

  const handleCalculate = () => {
    const r = parseFloat(radius);
    
    if (isNaN(r) || r <= 0) {
      alert('Vui lòng nhập bán kính hợp lệ');
      return;
    }

    const areaResult = MathService.circleArea(r);
    const perimeterResult = MathService.circlePerimeter(r);
    
    setArea(areaResult);
    setPerimeter(perimeterResult);
    setShowResult(true);
  };

  useEffect(() => {
    if (showResult && (window as any).MathJax) {
      (window as any).MathJax.typesetPromise?.().catch((err: any) => console.log(err));
    }
  }, [showResult]);

  return (
    <div className="calculator-container">
      <h2>Tính Diện Tích và Chu Vi Hình Tròn</h2>
      <p style={{ marginBottom: '20px', color: '#0f766e' }}>
        Tính diện tích và chu vi hình tròn khi biết bán kính
      </p>

      <div className="input-group">
        <label>Bán kính $r$:</label>
        <input
          type="number"
          value={radius}
          onChange={(e) => setRadius(e.target.value)}
          placeholder="Nhập bán kính"
          step="any"
        />
      </div>

      <button className="btn" onClick={handleCalculate}>
        Tính Toán
      </button>

      {showResult && (
        <div className="result-box">
          <h3>Kết quả:</h3>
          <div className="result-content">
            <p>{`Hình tròn có bán kính: $r = ${radius}$`}</p>
            
            <div style={{ margin: '20px 0' }}>
              <p style={{ fontSize: '1.3rem', fontWeight: 'bold', color: '#0d9488' }}>
                {`Diện tích: $S = \\pi r^2 = ${area.toFixed(2)}$`}
              </p>
              <p style={{ fontSize: '1.3rem', fontWeight: 'bold', color: '#0d9488', marginTop: '10px' }}>
                {`Chu vi: $C = 2\\pi r = ${perimeter.toFixed(2)}$`}
              </p>
            </div>

            <div style={{ marginTop: '20px', padding: '15px', background: '#f0fdfa', borderRadius: '8px' }}>
              <p><strong>Công thức:</strong></p>
              <p>{`• Diện tích: $S = \\pi r^2 \\approx 3.14159 \\cdot (${radius})^2$`}</p>
              <p>{`• Chu vi: $C = 2\\pi r \\approx 2 \\cdot 3.14159 \\cdot ${radius}$`}</p>
              <p style={{ marginTop: '10px', fontStyle: 'italic' }}>
                {`(Với $\\pi \\approx 3.14159$)`}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
