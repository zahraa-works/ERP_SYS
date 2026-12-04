import { Suspense } from 'react';
import AuthSessionLoader from './components/AuthSessionLoader';
import NavbarServer from './components/NavbarServer';
import './globals.css';

function ShellFallback() {
  return (
    <div className="min-h-screen bg-slate-950">
      <div className="w-full h-18 animate-pulse border-b border-slate-800 bg-slate-900" />
    </div>
  );
}

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl">
      <body className="bg-slate-950 text-white m-0 p-0">
        <Suspense fallback={<ShellFallback />}>
          <AuthSessionLoader>
            <NavbarServer />
            <main>{children}</main>
          </AuthSessionLoader>
        </Suspense>
      </body>
    </html>
  );
}
