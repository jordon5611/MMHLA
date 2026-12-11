"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

function RouteProgressBar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const hideRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const safetyRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const currentUrlRef = useRef<string>("");

  const clearTimers = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (hideRef.current) clearTimeout(hideRef.current);
    if (safetyRef.current) clearTimeout(safetyRef.current);
    timerRef.current = null;
    hideRef.current = null;
    safetyRef.current = null;
  };

  const finishProgress = () => {
    clearTimers();
    setProgress(100);
    hideRef.current = setTimeout(() => {
      setVisible(false);
      setProgress(0);
    }, 260);
  };

  const startProgress = () => {
    clearTimers();
    setVisible(true);
    setProgress(18);
    timerRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 88) return prev;
        const step = prev < 50 ? 12 : prev < 75 ? 6 : 2;
        return Math.min(88, prev + step);
      });
    }, 120);

    safetyRef.current = setTimeout(() => {
      finishProgress();
    }, 5000);
  };

  useEffect(() => {
    const nextUrl = `${pathname}?${searchParams?.toString() || ""}`;
    if (currentUrlRef.current && currentUrlRef.current !== nextUrl) {
      finishProgress();
    }
    currentUrlRef.current = nextUrl;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, searchParams]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }

      const anchor = (e.target as HTMLElement | null)?.closest("a");
      if (!anchor) return;

      const href = anchor.getAttribute("href");
      if (!href || anchor.target === "_blank" || anchor.hasAttribute("download")) return;
      if (href.startsWith("mailto:") || href.startsWith("tel:") || href.startsWith("#")) return;

      try {
        const targetUrl = new URL(href, window.location.href);
        if (targetUrl.origin !== window.location.origin) return;
        if (
          targetUrl.pathname === window.location.pathname &&
          targetUrl.search === window.location.search
        ) {
          return;
        }
        startProgress();
      } catch {
        // Ignore malformed URLs
      }
    };

    document.addEventListener("click", handleClick, true);
    return () => {
      document.removeEventListener("click", handleClick, true);
      clearTimers();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-[100] h-[3px] pointer-events-none bg-transparent"
    >
      <div
        className="h-full bg-gradient-to-r from-gold-600 via-gold-400 to-champagne shadow-[0_0_10px_rgba(152,118,65,0.65)] transition-all duration-200 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

export default function PageLoader() {
  const [showSplash, setShowSplash] = useState(false);
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const alreadySeen = sessionStorage.getItem("mmhla_intro_seen");

    if (alreadySeen || prefersReducedMotion) {
      return;
    }

    sessionStorage.setItem("mmhla_intro_seen", "1");
    setShowSplash(true);

    const fadeTimer = setTimeout(() => {
      setFadingOut(true);
    }, 650);

    const removeTimer = setTimeout(() => {
      setShowSplash(false);
    }, 1050);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(removeTimer);
    };
  }, []);

  return (
    <>
      <Suspense fallback={null}>
        <RouteProgressBar />
      </Suspense>

      {showSplash && (
        <div
          aria-hidden="true"
          className={`fixed inset-0 z-[99] flex flex-col items-center justify-center bg-charcoal transition-opacity duration-500 ease-out ${
            fadingOut ? "opacity-0 pointer-events-none" : "opacity-100"
          }`}
        >
          <div className="flex flex-col items-center px-6">
            <img
              src="/images/logo-dark.png"
              alt="Mian Mohammad Hanif Law Associates"
              className="w-56 sm:w-64 h-auto object-contain animate-pulse"
            />
            <div className="mt-6 w-40 h-[2px] bg-charcoal-700 overflow-hidden rounded-full">
              <div className="h-full w-full bg-gradient-to-r from-gold-600 via-gold-300 to-gold-600 animate-[shimmer_0.75s_ease-in-out_forwards]" />
            </div>
            <p className="mt-3 text-[11px] font-serif uppercase tracking-[0.25em] text-gold-300/80">
              Est. 1992
            </p>
          </div>
        </div>
      )}
    </>
  );
}
