"use client";
import { useEffect } from "react";

/** Service worker register করে — PWA offline support-এর জন্য। */
export function PwaRegister() {
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator))
      return;
    const register = () => {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        /* offline support ছাড়াই অ্যাপ চলবে */
      });
    };
    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });
  }, []);
  return null;
}
