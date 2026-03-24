import React, { useState } from 'react';

// Import các components - Thêm component mới vào đây
import { FindDivisors } from './components/FindDivisors';
import { PrimeFactorization } from './components/PrimeFactorization';
import { GcdLcm } from './components/GcdLcm';
import { LinearEquation } from './components/LinearEquation';
import { SimplifyFraction } from './components/SimplifyFraction';
import { QuadraticEquation } from './components/QuadraticEquation';
import { Pythagorean } from './components/Pythagorean';
import { NotableIdentities } from './components/NotableIdentities';
import { FactorPolynomial } from './components/FactorPolynomial';
import { CircleCalculator } from './components/CircleCalculator';
import { VideoLearning } from './components/VideoLearning';
import { EqualRatios } from './components/EqualRatios';
import { TriangleThirdAngle } from './components/TriangleThirdAngle';
import { IsoscelesTriangleAngles } from './components/IsoscelesTriangleAngles';
import { LinearSystem2x2 } from './components/LinearSystem2x2';
import { AddPolynomials } from './components/AddPolynomials';
import { SubtractPolynomials } from './components/SubtractPolynomials';
import { MultiplyPolynomials } from './components/MultiplyPolynomials';
import { DividePolynomials } from './components/DividePolynomials';
import { RationalNumberLine } from './components/RationalNumberLine';
import { DistributivePropertyPractice } from './components/DistributivePropertyPractice';
import { ExponentRulesPractice } from './components/ExponentRulesPractice';
import { InchToCmAccuracyPractice } from './components/InchToCmAccuracyPractice';
import { TriangleInequalityCheck } from './components/TriangleInequalityCheck';
import { AngleSideRelationTriangle } from './components/AngleSideRelationTriangle';
import { InverseProportion } from './components/InverseProportion';
import { InverseWorkProblems } from './components/InverseWorkProblems';


type Grade = '6' | '7' | '8' | '9' | 'video';

interface Feature {
  id: string;
  title: string;
  description: string;
  component: React.FC;
}

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Grade>('6');
  const [selectedFeature, setSelectedFeature] = useState<string | null>(null);

  // Cấu hình các chức năng cho từng lớp - Thêm chức năng mới vào đây
  const gradeFeatures: Record<Grade, Feature[]> = {
    '6': [
      {
        id: 'fraction',
        title: 'Rút Gọn Phân Số',
        description: 'Rút gọn phân số về dạng tối giản',
        component: SimplifyFraction
      },
      {
        id: 'divisors',
        title: 'Tìm Ước Của Một Số',
        description: 'Tìm tất cả các ước của một số nguyên dương',
        component: FindDivisors
      },
      {
        id: 'prime',
        title: 'Phân Tích Thừa Số Nguyên Tố',
        description: 'Phân tích một số ra thừa số nguyên tố',
        component: PrimeFactorization
      },
      {
        id: 'gcd-lcm',
        title: 'Tìm ƯCLN và BCNN',
        description: 'Tìm ước chung lớn nhất và bội chung nhỏ nhất',
        component: GcdLcm
      }
    ],
    '7': [
    {
      id: 'equal-ratios',
      title: 'Dãy Tỉ Số Bằng Nhau',
      description: 'Biết x : y = a : b và tổng/hiệu để tìm x, y',
      component: EqualRatios
    },
    {
      id: 'poly-root',
      title: 'Nghiệm Của Đa Thức Một Biến',
      description: 'Tìm nghiệm (giá trị x) làm cho đa thức bằng 0',
      component: LinearEquation // hoặc component mới của bạn
    },
      {
    id: 'triangle-third-angle',
    title: 'Tính Góc Còn Lại Của Tam Giác',
    description: 'Biết 2 góc, tính góc còn lại (tên tam giác ngẫu nhiên)',
    component: TriangleThirdAngle
  },
  {
    id: 'isosceles-angles',
    title: 'Tam Giác Cân – Tính Các Góc',
    description: 'Biết 1 góc (đỉnh/đáy ngẫu nhiên), tính các góc còn lại',
    component: IsoscelesTriangleAngles
  },
      {
        id: 'add-polynomials',
        title: 'Cộng Hai Đa Thức',
        description: 'Nhập P(x), Q(x) và cộng theo cột dọc',
        component: AddPolynomials
      },
      {
  id: 'sub-polynomials',
  title: 'Trừ Hai Đa Thức',
  description: 'Trừ P(x) - Q(x) và đặt theo cột bậc n…0',
  component: SubtractPolynomials
},
      {
  id: 'mul-polynomials',
  title: 'Nhân Hai Đa Thức',
  description: 'Nhân P(x) · Q(x) theo đặt dọc (có bước trung gian)',
  component: MultiplyPolynomials
},
      {
  id: 'div-polynomials',
  title: 'Chia Hai Đa Thức',
  description: 'Chia dài A : B, hiển thị các bước như mẫu',
  component: DividePolynomials
},
      {
  id: 'rational-line',
  title: 'Biểu Diễn Số Hữu Tỉ Trên Trục Số',
  description: 'Nhập -5/4 hoặc 2/3 và đánh dấu trên trục số',
  component: RationalNumberLine
},
      {
  id: 'distributive',
  title: 'Tính Chất Phân Phối (Luyện tập)',
  description: 'Tạo bài ngẫu nhiên, học sinh điền đáp án và xem lời giải',
  component: DistributivePropertyPractice
},
      {
  id: 'exp-rules',
  title: 'Quy tắc lũy thừa (luyện tập)',
  description: 'Nhân/chia cùng cơ số, lũy thừa của lũy thừa',
  component: ExponentRulesPractice
},
      {
  id: 'inch-to-cm-d',
  title: 'Đổi inch → cm (làm tròn theo d)',
  description: 'Tạo bài ngẫu nhiên, nhập đáp án, kiểm tra đúng/sai',
  component: InchToCmAccuracyPractice
},
      {
  id: 'triangle-inequality',
  title: 'Bất đẳng thức tam giác',
  description: 'Kiểm tra bộ ba có lập được tam giác không (cm/dm/m)',
  component: TriangleInequalityCheck
},
      {
        id: 'angle-side-relation',
        title: 'Quan hệ góc – cạnh đối diện (Tam giác)',
        description: 'Cho 3 cạnh hoặc 3 góc, sắp xếp theo thứ tự tăng dần',
        component: AngleSideRelationTriangle
      },
      {
  id: 'inverse-proportion',
  title: 'Tỉ Lệ Nghịch',
  description: 'Tìm hệ số k, biểu diễn a theo b và tính a khi biết b',
  component: InverseProportion
},
      {
  id: 'inverse-work-problems',
  title: 'Toán đố tỉ lệ nghịch (năng suất)',
  description: 'Bài toán người/máy làm việc: n·t = hằng số',
  component: InverseWorkProblems
},


  ],

    '8': [
      {
        id: 'identities',
        title: '7 Hằng Đẳng Thức Đáng Nhớ',
        description: 'Học và ghi nhớ các hằng đẳng thức cơ bản',
        component: NotableIdentities
      },
      {
        id: 'factor',
        title: 'Phân Tích Đa Thức Thành Nhân Tử',
        description: 'Các phương pháp phân tích đa thức',
        component: FactorPolynomial
      },
      {
        id: 'pythagore',
        title: 'Định Lý Pythagore',
        description: 'Tính cạnh huyền của tam giác vuông',
        component: Pythagorean
      }
    ],
    '9': [
      {
        id: 'circle',
        title: 'Tính Diện Tích Hình Tròn',
        description: 'Tính diện tích và chu vi hình tròn',
        component: CircleCalculator
      },
      {
        id: 'quadratic',
        title: 'Giải Phương Trình Bậc Hai',
        description: 'Giải phương trình dạng ax² + bx + c = 0',
        component: QuadraticEquation
      },
      {
        id: 'linear-system-2x2',
        title: 'Giải Hệ PT Bậc Nhất 2 Ẩn',
        description: 'Giải hệ ax+by=c và a\'x+b\'y=c\' (phương pháp cộng)',
        component: LinearSystem2x2
      }
    ],
    'video': [
      {
        id: 'video-learning',
        title: 'Video Học Tập',
        description: 'Các video bài giảng',
        component: VideoLearning
      }
    ]
  };

  const handleFeatureClick = (featureId: string) => {
    setSelectedFeature(featureId);
  };

  const handleBackToMenu = () => {
    setSelectedFeature(null);
  };

  const renderContent = () => {
    if (activeTab === 'video') {
      return <VideoLearning />;
    }

    const features = gradeFeatures[activeTab];

    if (selectedFeature) {
      const feature = features.find((f) => f.id === selectedFeature);
      if (feature) {
        const FeatureComponent = feature.component;
        return (
          <div>
            <button className="back-button" onClick={handleBackToMenu}>
              ← Quay lại danh sách
            </button>
            <FeatureComponent />
          </div>
        );
      }
    }

    return (
      <div>
        <h2 style={{ marginBottom: '20px', color: '#0d9488' }}>
          Chức năng Lớp {activeTab}
        </h2>
        <div className="feature-grid">
          {features.map((feature) => (
            <div
              key={feature.id}
              className="feature-card"
              onClick={() => handleFeatureClick(feature.id)}
            >
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div>
      <header className="app-header">
        <h1>🎓 Toán Học THCS</h1>
        <p>Thầy Phúc Toán Đồng Nai</p>
      </header>

      <div className="tabs">
        <button
          className={`tab-button ${activeTab === '6' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('6');
            setSelectedFeature(null);
          }}
        >
          Lớp 6
        </button>

        <button
          className={`tab-button ${activeTab === '7' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('7');
            setSelectedFeature(null);
          }}
        >
          Lớp 7
        </button>

        <button
          className={`tab-button ${activeTab === '8' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('8');
            setSelectedFeature(null);
          }}
        >
          Lớp 8
        </button>

        <button
          className={`tab-button ${activeTab === '9' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('9');
            setSelectedFeature(null);
          }}
        >
          Lớp 9
        </button>

        <button
          className={`tab-button ${activeTab === 'video' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('video');
            setSelectedFeature(null);
          }}
        >
          📹 Video Học Tập
        </button>
      </div>

      <div className="tab-content">{renderContent()}</div>

      <footer
        style={{
          textAlign: 'center',
          marginTop: '40px',
          padding: '20px',
          color: '#0f766e',
          fontSize: '0.9rem'
        }}
      >
        <p>© 2024 Toán Học THCS - Thầy Phúc Toán Đồng Nai</p>
        <p style={{ marginTop: '5px' }}>Học toán vui, hiểu toán sâu ❤️</p>
      </footer>
    </div>
  );
};

export default App;
