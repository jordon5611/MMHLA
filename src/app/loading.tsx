import React from "react";

export default function Loading() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center bg-ivory px-4">
      <img
        src="/images/logo.png"
        alt="Mian Mohammad Hanif Law Associates"
        className="w-44 sm:w-52 h-auto object-contain opacity-90 animate-pulse"
      />
      <div className="mt-5 flex items-center space-x-3">
        <div className="w-10 h-[1px] bg-gold/50" />
        <span className="text-gold text-xs animate-spin">◆</span>
        <div className="w-10 h-[1px] bg-gold/50" />
      </div>
      <p className="mt-2 text-xs font-serif uppercase tracking-[0.2em] text-charcoal-500">
        Loading
      </p>
    </div>
  );
}
