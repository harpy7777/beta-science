// src/app/layout.tsx
import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from 'react-hot-toast';

export const metadata: Metadata = {
  title: '인후쌤 과학 | 온라인 시험지 생성기',
  description: '인후쌤의 과학 수업 관리 시스템 온라인 시험지 생성 및 응시 플랫폼',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        {/* ★ 2026-12 파비콘 파랑 — 예전 src/app/icon.svg 는 배포본에 분홍 버전이 남아
            계속 분홍으로 나왔다. 새 이름의 파일(public/favicon-blue.svg)을 직접 연결한다. */}
        <link rel="icon" href="/favicon-blue.svg" type="image/svg+xml" />
        <link
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard/dist/web/static/pretendard.css"
          rel="stylesheet"
        />
      </head>
      <body>
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: '#166534',
              color: '#fff',
              borderRadius: '12px',
              fontFamily: 'Pretendard, sans-serif',
            },
          }}
        />
        {children}
      </body>
    </html>
  );
}
