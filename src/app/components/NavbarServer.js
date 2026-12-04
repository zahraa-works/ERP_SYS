import React from 'react';
import Link from 'next/link';
import NavButtons from './NavButtons';

export default function NavbarServer() {
  return (
    <nav className="relative w-full overflow-hidden bg-[#2C221E] px-6 py-4 shadow-2xl border-b border-[#5c4033]/40" dir="ltr">
      
      <div className="absolute inset-0 bg-gradient-to-r from-[#4A3525] via-[#3A2A1D] to-[#2C221E] z-0 pointer-events-none"></div>

      <div className="relative z-10 flex w-full items-center justify-between gap-8">
        
        <div className="flex items-center gap-8 shrink-0">
          <Link href="/" className="text-xl font-extrabold tracking-wider text-[#F5EBE6]">
            GLOBAL<span className="text-[#D4A373]">_ERP</span>
          </Link>
          
          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-[#E3D5CA]">
            <Link href="/products" className="hover:text-white transition">Products</Link>
            <Link href="/about" className="hover:text-white transition">About</Link>
          </div>
        </div>

        <NavButtons />

      </div>
    </nav>
  );
}