"use client";
import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { toast } from "sonner";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export function InstallButton() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(
    null,
  );
  const [installed, setInstalled] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const inApp =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone ===
        true;
    if (inApp) {
      setInstalled(true);
      return;
    }
    setIsIos(/iphone|ipad|ipod/i.test(window.navigator.userAgent));
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setDeferred(null);
      toast.success("QR Studio ইনস্টল হয়ে গেছে");
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (!mounted || installed) return null;

  async function install() {
    if (deferred) {
      await deferred.prompt();
      const choice = await deferred.userChoice;
      if (choice.outcome === "accepted") setDeferred(null);
      return;
    }
    if (isIos) {
      toast.info(
        "iPhone: Safari-র নিচের Share বাটন → “Add to Home Screen” চাপলেই ইনস্টল হবে",
      );
    } else {
      toast.info(
        "ব্রাউজারের ⋮ মেনু থেকে “Install app” / “Add to Home screen” বেছে নাও",
      );
    }
  }

  return (
    <button
      type="button"
      onClick={install}
      aria-label="App ইনস্টল করো"
      title="Install app"
      style={{
        display: "grid",
        placeItems: "center",
        width: 40,
        height: 40,
        borderRadius: 12,
        border: "1px solid var(--line)",
        background: "var(--panel)",
        color: "var(--ink)",
        flexShrink: 0,
      }}
    >
      <Download size={18} />
    </button>
  );
}
