import { useState, useEffect } from "react";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { AlertTriangle, Sparkles, X, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

export function BroadcastBanner() {
  const { settings } = useSiteSettings();
  const banner = settings?.broadcastBanner;
  const vacation = settings?.vacation;

  const [dismissedVacation, setDismissedVacation] = useState(false);
  const [dismissedBroadcast, setDismissedBroadcast] = useState(false);

  // Reset dismissal when message content changes
  useEffect(() => {
    setDismissedVacation(false);
  }, [vacation?.message, vacation?.startDate, vacation?.endDate, vacation?.isEnabled]);

  useEffect(() => {
    setDismissedBroadcast(false);
  }, [banner?.text, banner?.isEnabled]);

  const showVacation = Boolean(vacation?.isEnabled && !dismissedVacation);
  const showBroadcast = Boolean(banner?.isEnabled && banner.text && !dismissedBroadcast);

  if (!showVacation && !showBroadcast) return null;

  const typeStyles: Record<string, string> = {
    amber: "from-amber-950/95 via-amber-900/90 to-amber-950/95 border-amber-500/40 text-amber-200",
    emerald: "from-emerald-950/95 via-emerald-900/90 to-emerald-950/95 border-emerald-500/40 text-emerald-200",
    blue: "from-blue-950/95 via-blue-900/90 to-blue-950/95 border-blue-500/40 text-blue-200",
    rose: "from-rose-950/95 via-rose-900/90 to-rose-950/95 border-rose-500/40 text-rose-200",
  };

  const selectedBroadcastStyle =
    typeStyles[banner?.type || "amber"] || typeStyles.amber;

  return (
    <div className="w-full flex flex-col z-50">
      {/* 1. Vacation / Availability Notice */}
      {showVacation && (
        <div className="w-full bg-linear-to-r from-amber-950/95 via-amber-900/90 to-amber-950/95 border-b border-amber-500/40 text-amber-200 text-xs px-4 py-2 backdrop-blur-xl shadow-md">
          <div className="container mx-auto flex items-center justify-between gap-4 max-w-7xl">
            <div className="flex items-center gap-2.5 flex-1 min-w-0">
              <span className="flex h-2 w-2 rounded-full bg-amber-400 animate-ping shrink-0" />
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="font-medium truncate">
                <strong className="text-amber-300">Away Notice:</strong>{" "}
                {vacation?.message || "Currently away on travel assignment."}{" "}
                {vacation?.startDate && vacation?.endDate && (
                  <span className="opacity-90 ml-1 text-[11px] bg-amber-500/20 px-1.5 py-0.5 rounded border border-amber-500/30">
                    {vacation.startDate} — {vacation.endDate}
                  </span>
                )}
              </span>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <Link
                to="/contact"
                className="hidden sm:inline-flex items-center gap-1 font-semibold text-amber-300 hover:text-white underline underline-offset-4 text-xs"
              >
                Inquiries & Schedule <ArrowRight className="w-3 h-3" />
              </Link>
              <button
                onClick={() => setDismissedVacation(true)}
                aria-label="Dismiss vacation notice"
                className="p-1 rounded-md text-amber-400/80 hover:text-white hover:bg-amber-800/40 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Broadcast Announcement Banner */}
      {showBroadcast && (
        <div
          className={`w-full bg-linear-to-r ${selectedBroadcastStyle} border-b text-xs px-4 py-2 backdrop-blur-xl shadow-md`}
        >
          <div className="container mx-auto flex items-center justify-between gap-4 max-w-7xl">
            <div className="flex items-center gap-2.5 flex-1 min-w-0">
              <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0 animate-pulse" />
              <p className="font-medium truncate">{banner?.text}</p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {banner?.linkUrl && (
                <Link
                  to={banner.linkUrl}
                  className="inline-flex items-center gap-1 font-semibold text-white hover:underline underline-offset-4 text-xs"
                >
                  {banner.linkText || "Learn more"}{" "}
                  <ArrowRight className="w-3 h-3" />
                </Link>
              )}
              <button
                onClick={() => setDismissedBroadcast(true)}
                aria-label="Dismiss announcement"
                className="p-1 rounded-md text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
