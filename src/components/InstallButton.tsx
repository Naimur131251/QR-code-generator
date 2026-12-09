"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Download } from "lucide-react";
import { toast } from "sonner";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const subscribe = () => () => {};
const getMountedSnapshot = () => true;
const getServerMountedSnapshot = () => false;

export function InstallButton() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(
    null,
  );
  const [installed, setInstalled] = useState(false);
  const mounted = useSyncExternalStore(
    subscribe,
    getMountedSnapshot,
    getServerMountedSnapshot,
  );
  const inApp =
    mounted &&
    (window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone ===
        true);
  const isIos = mounted && /iphone|ipad|ipod/i.test(window.navigator.userAgent);

  useEffect(() => {
    const alreadyInstalled =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone ===
        true;
    if (alreadyInstalled) return;
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setDeferred(null);
      toast.success("NScan ইনস্টল হয়ে গেছে");
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (!mounted || installed || inApp) return null;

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
