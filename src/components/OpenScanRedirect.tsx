"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** শুধু installed app (PWA/TWA, standalone mode) থেকে খুললে সরাসরি
 *  scanner-এ পাঠায়। Browser-এ website খুললে home page-ই থাকে। */
export function OpenScanRedirect() {
  const router = useRouter();
  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone ===
        true;
    if (standalone) router.replace("/scan");
  }, [router]);
  return null;
}
