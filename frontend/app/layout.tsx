import type { Metadata } from "next";
import "./globals.css";
// 공통 레이아웃, 페이지 제목과 전역 CSS
export const metadata: Metadata = {
  title: "주문 운영 | 이커머스 백오피스",
  description: "주문·반품·환불 조회 및 환불 누락 검토",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
