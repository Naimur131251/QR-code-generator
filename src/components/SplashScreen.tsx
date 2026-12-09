"use client";

import React, { useEffect, useState } from "react";

export default function SplashScreen({ onFinish }: { onFinish?: () => void }) {
  const [isFading, setIsFading] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    // ২ সেকেন্ড পর স্প্ল্যাশ স্ক্রিন ফেড-আউট হওয়া শুরু করবে
    const fadeTimer = setTimeout(() => {
      setIsFading(true);
    }, 2000);

    // ২.৫ সেকেন্ড পর স্ক্রিন থেকে পুরোপুরি সরে যাবে
    const removeTimer = setTimeout(() => {
      setIsVisible(false);
      if (onFinish) onFinish();
    }, 2500);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(removeTimer);
    };
  }, [onFinish]);

  if (!isVisible) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#5B67E8] transition-opacity duration-500 ease-in-out ${
        isFading ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      {/* লোগো কন্টেইনার */}
      <div className="animate-float">
        <svg
          className="h-36 w-36 md:h-40 md:w-40"
          viewBox="0 0 200 200"
          fill="none"
          xmlns="http://w3.org"
        >
          {/* সাদা রাউন্ডেড ব্যাকগ্রাউন্ড */}
          <rect
            className="animate-scale-in origin-center"
            x="28"
            y="28"
            width="136"
            height="136"
            rx="30"
            fill="#FFFFFF"
          />

          {/* উপরের বাম পাশের স্কয়ার */}
          <g className="animate-pop-in opacity-0 [animation-delay:200ms] origin-center">
            <rect
              x="46"
              y="46"
              width="52"
              height="52"
              rx="11"
              stroke="#181924"
              strokeWidth="10"
            />
            <rect x="63" y="63" width="18" height="18" rx="4" fill="#181924" />
          </g>

          {/* উপরের ডান পাশের স্কয়ার */}
          <g className="animate-pop-in opacity-0 [animation-delay:350ms] origin-center">
            <rect
              x="110"
              y="46"
              width="52"
              height="52"
              rx="11"
              stroke="#181924"
              strokeWidth="10"
            />
            <rect x="127" y="63" width="18" height="18" rx="4" fill="#181924" />
          </g>

          {/* নিচের বাম পাশের স্কয়ার */}
          <g className="animate-pop-in opacity-0 [animation-delay:500ms] origin-center">
            <rect
              x="46"
              y="110"
              width="52"
              height="52"
              rx="11"
              stroke="#181924"
              strokeWidth="10"
            />
            <rect x="63" y="127" width="18" height="18" rx="4" fill="#181924" />
          </g>

          {/* নিচের ডান পাশের ৫টি ছোট ডট */}
          <rect
            className="animate-dot-pop opacity-0 [animation-delay:650ms] origin-center"
            x="112"
            y="112"
            width="16"
            height="16"
            rx="4"
            fill="#181924"
          />
          <rect
            className="animate-dot-pop opacity-0 [animation-delay:750ms] origin-center"
            x="146"
            y="112"
            width="16"
            height="16"
            rx="4"
            fill="#181924"
          />
          <rect
            className="animate-dot-pop opacity-0 [animation-delay:850ms] origin-center"
            x="134"
            y="132"
            width="16"
            height="16"
            rx="4"
            fill="#181924"
          />
          <rect
            className="animate-dot-pop opacity-0 [animation-delay:950ms] origin-center"
            x="112"
            y="152"
            width="16"
            height="16"
            rx="4"
            fill="#181924"
          />
          <rect
            className="animate-dot-pop opacity-0 [animation-delay:1050ms] origin-center"
            x="148"
            y="152"
            width="16"
            height="16"
            rx="4"
            fill="#181924"
          />
        </svg>
      </div>
    </div>
  );
}
