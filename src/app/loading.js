import React from 'react';

export default function Loading() {
  const customBackgroundUrl = "/image/p1.jpg";

  return (
    <div
      className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden bg-[#2C221E] text-[#F5EBE6]"
      dir="ltr"
    >
      {/* Background Image Layer */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-70 z-0 pointer-events-none"
        style={{ backgroundImage: `url('${customBackgroundUrl}')` }}
      ></div>
      <div className="absolute inset-0 bg-gradient-to-br from-[#4A3525]/70 via-[#3A2A1D]/70 to-[#2C221E]/80 backdrop-blur-[1px] z-0"></div>

      {/* Main Loading Container Card */}
      <div className="max-w-xs w-full bg-[#2C221E]/90 border border-[#5c4033]/60 rounded-3xl p-8 shadow-2xl relative overflow-hidden z-10 backdrop-blur-xl text-center">
        {/* Decorative ambient glows */}
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-[#D4A373]/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-[#8B5A2B]/10 rounded-full blur-3xl pointer-events-none"></div>

        {/* Spinner & Pulse Indicator */}
        <div className="relative z-20 flex flex-col items-center">
          <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-[#4A3525]/80 border border-[#5c4033]/60 shadow-lg shadow-black/30">
            {/* Outer spinning ring */}
            <div className="absolute h-11 w-11 animate-spin rounded-full border-4 border-[#5c4033]/60 border-t-[#D4A373]"></div>
            {/* Inner pulsing dot */}
            <div className="h-3.5 w-3.5 animate-ping rounded-full bg-[#D4A373]/80"></div>
          </div>

          {/* Status Texts */}
          <div className="mt-6 space-y-1.5 animate-pulse">
            <h3 className="text-base font-extrabold text-[#F5EBE6] tracking-wide">
              Loading Data
            </h3>
            <p className="text-xs text-[#E3D5CA]/75">
              Please wait while connecting to the database...
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}