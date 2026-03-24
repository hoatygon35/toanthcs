import React, { useState, useEffect } from 'react';

export const NotableIdentities: React.FC = () => {
  const [selectedIdentity, setSelectedIdentity] = useState<number | null>(null);

  useEffect(() => {
    if ((window as any).MathJax) {
      (window as any).MathJax.typesetPromise?.().catch((err: any) => console.log(err));
    }
  }, [selectedIdentity]);

  const identities = [
    {
      id: 1,
      name: 'Bình phương của một tổng',
      formula: '$(a + b)^2 = a^2 + 2ab + b^2$',
      explanation: 'Bình phương của tổng hai số bằng bình phương số thứ nhất cộng hai lần tích hai số cộng bình phương số thứ hai',
      examples: [
        { problem: '$(x + 3)^2$', solution: '$x^2 + 2.x.3 + 3^2 = x^2 + 6x + 9$' },
        { problem: '$(2x + 1)^2$', solution: '$(2x)^2 + 2.2x.1 + 1^2 = 4x^2 + 4x + 1$' },
        { problem: '$(x + y)^2$', solution: '$x^2 + 2xy + y^2$' }
      ],
      note: 'Chú ý: $(a + b)^2 \\neq a^2 + b^2$'
    },
    {
      id: 2,
      name: 'Bình phương của một hiệu',
      formula: '$(a - b)^2 = a^2 - 2ab + b^2$',
      explanation: 'Bình phương của hiệu hai số bằng bình phương số thứ nhất trừ hai lần tích hai số cộng bình phương số thứ hai',
      examples: [
        { problem: '$(x - 5)^2$', solution: '$x^2 - 2.x.5 + 5^2 = x^2 - 10x + 25$' },
        { problem: '$(3x - 2)^2$', solution: '$(3x)^2 - 2.3x.2 + 2^2 = 9x^2 - 12x + 4$' },
        { problem: '$(x - y)^2$', solution: '$x^2 - 2xy + y^2$' }
      ],
      note: 'Chú ý dấu: hạng tử giữa là $-2ab$'
    },
    {
      id: 3,
      name: 'Hiệu hai bình phương',
      formula: '$a^2 - b^2 = (a - b)(a + b)$',
      explanation: 'Hiệu hai bình phương bằng tích của hiệu và tổng hai số đó',
      examples: [
        { problem: '$x^2 - 9$', solution: '$x^2 - 3^2 = (x - 3)(x + 3)$' },
        { problem: '$4x^2 - 25$', solution: '$(2x)^2 - 5^2 = (2x - 5)(2x + 5)$' },
        { problem: '$49 - y^2$', solution: '$7^2 - y^2 = (7 - y)(7 + y)$' }
      ],
      note: 'Đây là hằng đẳng thức quan trọng nhất để phân tích đa thức'
    },
    {
      id: 4,
      name: 'Lập phương của một tổng',
      formula: '$(a + b)^3 = a^3 + 3a^2b + 3ab^2 + b^3$',
      explanation: 'Lập phương của tổng hai số',
      examples: [
        { problem: '$(x + 2)^3$', solution: '$x^3 + 3.x^2.2 + 3.x.2^2 + 2^3 = x^3 + 6x^2 + 12x + 8$' },
        { problem: '$(x + 1)^3$', solution: '$x^3 + 3x^2 + 3x + 1$' }
      ],
      note: 'Hệ số theo thứ tự: 1, 3, 3, 1'
    },
    {
      id: 5,
      name: 'Lập phương của một hiệu',
      formula: '$(a - b)^3 = a^3 - 3a^2b + 3ab^2 - b^3$',
      explanation: 'Lập phương của hiệu hai số',
      examples: [
        { problem: '$(x - 1)^3$', solution: '$x^3 - 3x^2 + 3x - 1$' },
        { problem: '$(2x - 1)^3$', solution: '$(2x)^3 - 3.(2x)^2.1 + 3.2x.1^2 - 1^3 = 8x^3 - 12x^2 + 6x - 1$' }
      ],
      note: 'Hệ số giống HĐT 4, nhưng xen kẽ dấu $+$ và $-$'
    },
    {
      id: 6,
      name: 'Tổng hai lập phương',
      formula: '$a^3 + b^3 = (a + b)(a^2 - ab + b^2)$',
      explanation: 'Tổng hai lập phương bằng tích của tổng hai số với bình phương thiếu của hiệu',
      examples: [
        { problem: '$x^3 + 8$', solution: '$x^3 + 2^3 = (x + 2)(x^2 - 2x + 4)$' },
        { problem: '$27 + y^3$', solution: '$3^3 + y^3 = (3 + y)(9 - 3y + y^2)$' },
        { problem: '$8x^3 + 1$', solution: '$(2x)^3 + 1^3 = (2x + 1)(4x^2 - 2x + 1)$' }
      ],
      note: 'Nhân tử thứ 2 gọi là "bình phương thiếu": thiếu $2ab$'
    },
    {
      id: 7,
      name: 'Hiệu hai lập phương',
      formula: '$a^3 - b^3 = (a - b)(a^2 + ab + b^2)$',
      explanation: 'Hiệu hai lập phương bằng tích của hiệu hai số với bình phương thiếu của tổng',
      examples: [
        { problem: '$x^3 - 27$', solution: '$x^3 - 3^3 = (x - 3)(x^2 + 3x + 9)$' },
        { problem: '$64 - y^3$', solution: '$4^3 - y^3 = (4 - y)(16 + 4y + y^2)$' },
        { problem: '$x^3 - 1$', solution: '$(x - 1)(x^2 + x + 1)$' }
      ],
      note: 'Chú ý dấu trong nhân tử thứ 2: $a^2 + ab + b^2$'
    }
  ];

  return (
    <div className="calculator-container">
      <h2>7 Hằng Đẳng Thức Đáng Nhớ</h2>
      <p style={{ marginBottom: '20px', color: '#0f766e' }}>
        Học và ghi nhớ các hằng đẳng thức cơ bản lớp 8
      </p>

      {/* Danh sách các hằng đẳng thức */}
      <div style={{ marginBottom: '30px' }}>
        {identities.map((identity) => (
          <div
            key={identity.id}
            style={{
              background: selectedIdentity === identity.id ? '#0d9488' : '#f0fdfa',
              border: '2px solid #5eead4',
              borderRadius: '12px',
              padding: '20px',
              marginBottom: '15px',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              color: selectedIdentity === identity.id ? 'white' : '#134e4a'
            }}
            onClick={() => setSelectedIdentity(selectedIdentity === identity.id ? null : identity.id)}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <h3 style={{ margin: 0, color: selectedIdentity === identity.id ? 'white' : '#0d9488' }}>
                  HĐT {identity.id}: {identity.name}
                </h3>
                <p style={{ margin: '10px 0 0 0', fontSize: '1.2rem', fontWeight: 'bold' }}>
                  {identity.formula}
                </p>
              </div>
              <span style={{ fontSize: '1.5rem' }}>
                {selectedIdentity === identity.id ? '▼' : '▶'}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Chi tiết hằng đẳng thức được chọn */}
      {selectedIdentity !== null && (
        <div className="result-box" style={{ marginTop: '30px' }}>
          <h3>Chi tiết: HĐT {selectedIdentity}</h3>
          <div className="result-content">
            {(() => {
              const identity = identities.find(i => i.id === selectedIdentity);
              if (!identity) return null;

              return (
                <>
                  {/* Công thức */}
                  <div style={{ padding: '20px', background: '#f0fdfa', borderRadius: '8px', marginBottom: '20px' }}>
                    <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#0d9488', textAlign: 'center' }}>
                      {identity.formula}
                    </p>
                    <p style={{ textAlign: 'center', marginTop: '10px', fontStyle: 'italic' }}>
                      {identity.explanation}
                    </p>
                  </div>

                  {/* Ví dụ */}
                  <div style={{ padding: '20px', background: '#ecfdf5', borderRadius: '8px', marginBottom: '20px' }}>
                    <p style={{ fontWeight: 'bold', marginBottom: '15px', color: '#059669', fontSize: '1.1rem' }}>
                      📚 Ví dụ áp dụng:
                    </p>
                    {identity.examples.map((example, index) => (
                      <div key={index} style={{ marginBottom: '15px', paddingLeft: '15px' }}>
                        <p style={{ fontWeight: 'bold', color: '#0d9488' }}>
                          Ví dụ {index + 1}: Khai triển {example.problem}
                        </p>
                        <p style={{ paddingLeft: '20px', fontSize: '1.1rem' }}>
                          {`Giải: ${example.problem} = ${example.solution}`}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Lưu ý */}
                  <div style={{ padding: '15px', background: '#fef3c7', borderRadius: '8px', borderLeft: '4px solid #f59e0b' }}>
                    <p style={{ fontWeight: 'bold', color: '#92400e', marginBottom: '8px' }}>
                      ⚠️ Lưu ý:
                    </p>
                    <p style={{ color: '#92400e' }}>
                      {identity.note}
                    </p>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* Bảng tổng hợp */}
      <div style={{ marginTop: '30px', padding: '20px', background: 'white', borderRadius: '12px', border: '2px solid #5eead4' }}>
        <h3 style={{ color: '#0d9488', marginBottom: '20px' }}>📋 Bảng tổng hợp các hằng đẳng thức</h3>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#0d9488', color: 'white' }}>
                <th style={{ padding: '12px', border: '1px solid #5eead4', textAlign: 'left' }}>STT</th>
                <th style={{ padding: '12px', border: '1px solid #5eead4', textAlign: 'left' }}>Tên</th>
                <th style={{ padding: '12px', border: '1px solid #5eead4', textAlign: 'left' }}>Công thức</th>
              </tr>
            </thead>
            <tbody>
              {identities.map((identity, index) => (
                <tr key={identity.id} style={{ background: index % 2 === 0 ? '#f0fdfa' : 'white' }}>
                  <td style={{ padding: '12px', border: '1px solid #5eead4' }}>{identity.id}</td>
                  <td style={{ padding: '12px', border: '1px solid #5eead4' }}>{identity.name}</td>
                  <td style={{ padding: '12px', border: '1px solid #5eead4' }}>{identity.formula}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mẹo ghi nhớ */}
      <div style={{ marginTop: '30px', padding: '20px', background: '#dbeafe', borderRadius: '12px' }}>
        <h3 style={{ color: '#1e40af', marginBottom: '15px' }}>💡 Mẹo ghi nhớ</h3>
        <div style={{ lineHeight: '1.8' }}>
          <p>• <strong>HĐT 1, 2:</strong> Bình phương có 3 số hạng, hạng tử giữa là $2ab$ hoặc $-2ab$</p>
          <p>• <strong>HĐT 3:</strong> Hiệu hai bình phương = tích của hiệu và tổng (dễ nhất)</p>
          <p>• <strong>HĐT 4, 5:</strong> Lập phương có 4 số hạng, hệ số 1-3-3-1</p>
          <p>• <strong>HĐT 6, 7:</strong> Lập phương có 2 nhân tử, nhân tử thứ 2 là "bình phương thiếu"</p>
          <p>• <strong>Quy tắc dấu:</strong> Chú ý dấu $+$ và $-$ trong từng công thức</p>
        </div>
      </div>
    </div>
  );
};
