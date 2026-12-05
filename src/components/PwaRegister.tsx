"use client";
import { useEffect } from "react";

/** Service worker register করে — PWA offline support-এর জন্য।
 *  Localhost/dev-এ register হয় না: dev chunk cache হয়ে পুরনো code
 *  আটকে রাখে (hydration mismatch-এর কারণ হতে পারে)। */
export function PwaRegister() {
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
    if (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") return;
    const register = () => {
      navigator.serviceWorker.register("/sw.js").catch(() => { /* offline support ছাড়াই অ্যাপ চলবে */ });
    };
    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });
  }, []);
  return null;
}
