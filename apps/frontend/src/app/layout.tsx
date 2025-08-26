import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { BannerProvider, HotelNavigation, OpeningBanner } from '@repo/ui';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Hotel Management System',
  description: 'Book your stay at our luxurious hotel',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <HotelNavigation />
        <BannerProvider 
          apiEndpoint="http://localhost:5000/api/banners/active"
          showOnLoad={true}
          delay={2000}
        >
          <OpeningBanner 
            apiEndpoint="http://localhost:5000/api/opening-banner"
            showOnLoad={true}
            delay={1000}
          />
          {children}
        </BannerProvider>
      </body>
    </html>
  );
}