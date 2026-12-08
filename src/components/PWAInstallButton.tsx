import React, { useState } from "react";
import { Download, Smartphone, WifiOff, X } from "lucide-react";
import { useOnlineStatus, usePWAInstall } from "../hooks/usePWA";

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex items-center gap-2 rounded-2xl border border-emerald-400/40 bg-[#0A161A]/85 px-4 py-2.5 font-mono text-xs font-semibold text-emerald-300 transition-colors hover:border-emerald-400 hover:text-[#ECFDF5] whitespace-nowrap shrink-0"
      >
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Install App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center gap-2 rounded-2xl border border-emerald-400/40 bg-[#0A161A]/85 px-4 py-2.5 font-mono text-xs font-semibold text-emerald-300 transition-colors hover:border-emerald-400 hover:text-[#ECFDF5] whitespace-nowrap shrink-0"
        >
          <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Install on iOS</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
            <div className="lockin-glass w-full max-w-sm rounded-3xl p-6">
              <div className="flex items-center justify-between">
                <h3 className="font-display-block text-xl font-bold text-[#ECFDF5]">
                  Install LOCKIN on iPhone
                </h3>
                <button
                  type="button"
                  aria-label="Close guide"
                  onClick={() => setShowIOSGuide(false)}
                  className="rounded-xl border border-emerald-400/20 p-1.5 text-slate-300 hover:text-[#ECFDF5]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                1. Tap the <strong className="text-[#ECFDF5]">Share</strong> button in
                Safari&apos;s toolbar.
                <br />
                2. Scroll down and tap{" "}
                <strong className="text-[#ECFDF5]">Add to Home Screen</strong>.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full rounded-2xl border border-emerald-400 bg-emerald-500 py-2.5 font-mono text-xs font-bold text-[#050A0C] uppercase hover:bg-emerald-400"
              >
                Got It
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="lockin-pop fixed top-28 right-4 z-40 inline-flex items-center gap-2 rounded-2xl border border-orange-400/50 bg-[#050A0C]/95 px-4 py-2 font-mono text-xs font-semibold text-orange-300 shadow-xl backdrop-blur-md md:top-4"
    >
      <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
      <span>Offline Mode · Progress saved on your device</span>
    </div>
  );
};
