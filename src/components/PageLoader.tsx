"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

function RouteTransitionLoader() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [navigating, setNavigating] = useState(false);
  const [fadingOut, setFadingOut] = useState(false);
  const [progress, setProgress] = useState(0);

  const startedAtRef = useRef<number>(0);
  const progressTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const fadeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const safetyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const currentUrlRef = useRef<string>("");

  const clearTimers = () => {
    if (progressTimerRef.current) clearInterval(progressTimerRef.current);
    if (fadeTimerRef.current) clearTimeout(fadeTimerRef.current);
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    if (safetyTimerRef.current) clearTimeout(safetyTimerRef.current);
    progressTimerRef.current = null;
    fadeTimerRef.current = null;
    hideTimerRef.current = null;
    safetyTimerRef.current = null;
  };

  const finishTransition = () => {
    clearTimers();
    const elapsed = Date.now() - startedAtRef.current;
    const minVisibleMs = 320;
    const remaining = Math.max(0, minVisibleMs - elapsed);

    fadeTimerRef.current = setTimeout(() => {
      setProgress(100);
      setFadingOut(true);
      hideTimerRef.current = setTimeout(() => {
        setNavigating(false);
        setFadingOut(false);
        setProgress(0);
      }, 240);
    }, remaining);
  };

  const startTransition = () => {
    clearTimers();
    startedAtRef.current = Date.now();
    setFadingOut(false);
    setNavigating(true);
    setProgress(25);

    progressTimerRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 88) return prev;
        return Math.min(88, prev + (prev < 60 ? 15 : 5));
      });
    }, 90);

    safetyTimerRef.current = setTimeout(() => {
      finishTransition();
    }, 4000);
  };

  useEffect(() => {
    const nextUrl = `${pathname}?${searchParams?.toString() || ""}`;
    if (currentUrlRef.current && currentUrlRef.current !== nextUrl) {
      finishTransition();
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
        startTransition();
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

  if (!navigating) return null;

  return (
    <>
      {/* Top Gold Progress Bar */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 z-[110] h-[4px] pointer-events-none bg-charcoal-900/40"
      >
        <div
          className="h-full bg-gradient-to-r from-gold-500 via-gold-300 to-champagne shadow-[0_0_12px_rgba(216,201,174,0.85)] transition-all duration-200 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Branded Route Transition Overlay */}
      <div
        aria-hidden="true"
        className={`fixed inset-0 z-[105] flex flex-col items-center justify-center bg-charcoal/95 backdrop-blur-sm transition-opacity duration-200 ease-out pointer-events-none ${
          fadingOut ? "opacity-0" : "opacity-100"
        }`}
      >
        <img
          src="/images/logo-dark.png"
          alt="Mian Mohammad Hanif Law Associates"
          className="w-44 sm:w-52 h-auto object-contain animate-pulse"
        />
        <div className="mt-5 w-36 h-[2px] bg-charcoal-700 overflow-hidden rounded-full">
          <div
            className="h-full bg-gradient-to-r from-gold-600 via-gold-300 to-champagne transition-all duration-200 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </>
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
        <RouteTransitionLoader />
      </Suspense>

      {showSplash && (
        <div
          aria-hidden="true"
          className={`fixed inset-0 z-[120] flex flex-col items-center justify-center bg-charcoal transition-opacity duration-500 ease-out ${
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
