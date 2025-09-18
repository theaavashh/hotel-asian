import type { Metadata } from 'next';
import { Inter, Bricolage_Grotesque } from 'next/font/google';
import './globals.css';
import { BannerProvider, HotelNavigation, OpeningBanner } from '@repo/ui';
import { Toaster } from 'react-hot-toast';

const inter = Inter({ subsets: ['latin'] });
const bricolageGrotesque = Bricolage_Grotesque({ 
  subsets: ['latin'],
  variable: '--font-bricolage-grotesque'
});

export const metadata: Metadata = {
  title: 'Hotel Asian',
  description: 'Book your stay at our luxurious hotel',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} ${bricolageGrotesque.variable}`}>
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
          <Toaster 
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#363636',
                color: '#fff',
              },
              success: {
                duration: 3000,
                iconTheme: {
                  primary: '#4ade80',
                  secondary: '#fff',
                },
              },
              error: {
                duration: 5000,
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#fff',
                },
              },
            }}
          />
        </BannerProvider>
      </body>
    </html>
  );
}