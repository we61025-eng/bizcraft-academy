import type { Metadata } from 'next';
import { Noto_Sans_TC, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/components/ThemeProvider';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { getCurrentUser, isDemoMode } from '@/lib/auth';

const notoSans = Noto_Sans_TC({
  subsets: ['latin'],
  weight: ['400', '500', '700', '900'],
  variable: '--font-sans',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '600'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: '商研所 BizCraft — 商業、金融、財務與職場技能互動教學平台',
  description:
    '從零基礎到實戰應用：結合財務公式、互動模擬器與五種題型即時批改測驗的動態商管學習平台。',
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  const demoMode = isDemoMode();

  return (
    <html lang="zh-Hant" suppressHydrationWarning className={`${notoSans.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen flex flex-col font-sans">
        <ThemeProvider>
          <Navbar user={user} demoMode={demoMode} />
          <main className="flex-1">{children}</main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
