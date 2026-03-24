import React from 'react';

export const VideoLearning: React.FC = () => {
  const videos = [
    {
      id: 'dQw4w9WgXcQ',
      title: 'Toán Lớp 6 - Số Nguyên và Phép Tính',
      grade: 'Lớp 6'
    },
    {
      id: 'dQw4w9WgXcQ',
      title: 'Toán Lớp 7 - Phương Trình Bậc Nhất',
      grade: 'Lớp 7'
    },
    {
      id: 'dQw4w9WgXcQ',
      title: 'Toán Lớp 8 - Phương Trình Bậc Hai',
      grade: 'Lớp 8'
    },
    {
      id: 'dQw4w9WgXcQ',
      title: 'Toán Lớp 9 - Hình Học Không Gian',
      grade: 'Lớp 9'
    },
    {
      id: 'dQw4w9WgXcQ',
      title: 'Mẹo Giải Toán Nhanh - Phần 1',
      grade: 'Tổng hợp'
    },
    {
      id: 'dQw4w9WgXcQ',
      title: 'Bài Tập Nâng Cao THCS',
      grade: 'Tổng hợp'
    }
  ];

  return (
    <div>
      <h2 style={{ marginBottom: '20px', color: '#0d9488' }}>Video Học Tập</h2>
      <p style={{ marginBottom: '30px', fontSize: '1.1rem' }}>
        Thầy Phúc Toán Đồng Nai chia sẻ các video bài giảng hữu ích
      </p>
      
      <div className="video-container">
        {videos.map((video, index) => (
          <div key={index} className="video-card">
            <iframe
              src={`https://www.youtube.com/embed/${video.id}`}
              title={video.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
            <h4>{video.title}</h4>
            <p style={{ color: '#0f766e', marginTop: '5px' }}>
              <strong>{video.grade}</strong>
            </p>
          </div>
        ))}
      </div>

      <div style={{ marginTop: '30px', padding: '20px', background: '#f0fdfa', borderRadius: '12px' }}>
        <p style={{ fontStyle: 'italic', color: '#0f766e' }}>
          💡 <strong>Lưu ý:</strong> Hãy thay thế ID video YouTube thực tế vào mã nguồn 
          để hiển thị các video bài giảng của bạn. ID video hiện tại chỉ là ví dụ.
        </p>
      </div>
    </div>
  );
};
