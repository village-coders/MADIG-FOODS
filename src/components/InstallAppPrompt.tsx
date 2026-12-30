"use client";

import React, { useEffect, useState } from "react";
import { Download, X, Share, PlusSquare, Smartphone } from "lucide-react";
import { usePwa } from "./PwaManager";

const DISMISS_KEY = "madig_pwa_prompt_dismissed";

export function InstallAppPrompt() {
  const { canInstall, isInstalled, isIos, promptInstall } = usePwa();
  const [visible, setVisible] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);

  useEffect(() => {
    if (isInstalled) return;
    try {
      if (sessionStorage.getItem(DISMISS_KEY) === "1") return;
    } catch {
      // ignore storage restrictions
    }

    const timer = setTimeout(() => {
      setVisible(true);
    }, 1800);

    return () => clearTimeout(timer);
  }, [isInstalled]);

  if (isInstalled || !visible) return null;

  const handleDismiss = () => {
    setVisible(false);
    try {
      sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // ignore
    }
  };

  const handleInstallClick = async () => {
    if (canInstall) {
      await promptInstall();
      setVisible(false);
      return;
    }
    setShowInstructions((v) => !v);
  };

  return (
    <div className="fixed right-3 bottom-22 left-3 z-40 mx-auto max-w-md animate-fade-up md:right-6 md:bottom-6 md:left-auto">
      <div className="overflow-hidden rounded-3xl border border-[#006B38]/25 bg-white/95 p-4 shadow-2xl shadow-[#006B38]/15 backdrop-blur-lg">
        <div className="flex items-start gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#E4ECE5] bg-white p-1 shadow-2xs">
            <img
              src="/images/madig-logo.jpg"
              alt="MADIG FOODS App"
              className="h-full w-full object-contain"
            />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-extrabold text-[#112218]">
                  Get the MADIG FOODS App
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-[#52665A]">
                  Faster ordering, live shipment stock &amp; 1-tap checkout right from your
                  home screen.
                </p>
              </div>
              <button
                type="button"
                onClick={handleDismiss}
                aria-label="Dismiss install prompt"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F1F5F2] text-[#52665A] transition hover:bg-[#E4ECE5] hover:text-[#112218]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={() => void handleInstallClick()}
                className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#006B38] px-4 text-xs font-bold text-white shadow-xs transition hover:bg-[#00522A] active:scale-[0.98]"
              >
                <Download className="h-3.5 w-3.5" />
                Download App
              </button>
              <button
                type="button"
                onClick={handleDismiss}
                className="h-10 rounded-xl border border-[#DCE8DD] px-3.5 text-xs font-bold text-[#52665A] transition hover:bg-[#F8FAF7]"
              >
                Later
              </button>
            </div>
          </div>
        </div>

        {showInstructions && (
          <div className="mt-3 rounded-2xl border border-[#DCE8DD] bg-[#F8FAF7] p-3 text-xs text-[#112218]">
            {isIos ? (
              <div className="space-y-1.5">
                <p className="font-bold text-[#006B38]">
                  Install on iPhone / iPad (Safari):
                </p>
                <p className="flex items-center gap-1.5 text-[11px] text-[#52665A]">
                  <Share className="h-3.5 w-3.5 shrink-0 text-[#006B38]" />
                  1. Tap the <strong>Share</strong> button at the bottom of Safari.
                </p>
                <p className="flex items-center gap-1.5 text-[11px] text-[#52665A]">
                  <PlusSquare className="h-3.5 w-3.5 shrink-0 text-[#006B38]" />
                  2. Scroll down and tap <strong>&ldquo;Add to Home Screen&rdquo;</strong>.
                </p>
              </div>
            ) : (
              <p className="flex items-start gap-2 text-[11px] text-[#52665A]">
                <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-[#006B38]" />
                <span>
                  Open your browser menu (<strong>⋮</strong>) and tap{" "}
                  <strong>&ldquo;Install App&rdquo;</strong> or{" "}
                  <strong>&ldquo;Add to Home screen&rdquo;</strong> to install MADIG
                  FOODS.
                </span>
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
