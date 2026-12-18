import type { Metadata } from 'next';
import { ThemeProvider } from '@/components/ThemeProvider';
import './globals.scss';

export const metadata: Metadata = {
  title: 'TaskFlow — Планировщик задач',
  description: 'Красивый планировщик задач с анимациями',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <head>
        {/*
          Выставляем тему до первой отрисовки, чтобы не было вспышки светлой темы
          и не приходилось скрывать всё приложение до монтирования.
        */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('taskflow-theme');if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}document.documentElement.setAttribute('data-theme',t);}catch(e){document.documentElement.setAttribute('data-theme','light');}})();`,
          }}
        />
      </head>
      <body>
        <ThemeProvider>
          <div className="app-root">{children}</div>
        </ThemeProvider>
      </body>
    </html>
  );
}