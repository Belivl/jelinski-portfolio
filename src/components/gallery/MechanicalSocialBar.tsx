import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { getVisitorId } from "@/lib/visitor";
import { Heart, MessageSquare, Share2, Check, Info } from "lucide-react";
import { KeyButton } from "@/components/gallery/KeyButton";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { MiniCRTDisplay } from "@/components/gallery/MiniCRTDisplay";
import { CONVEX_ENABLED } from "@/lib/convex-status";
import { useLanguage } from "@/lib/LanguageContext";
import { useSiteSettings } from "@/hooks/useSiteSettings";

interface MechanicalSocialBarProps {
  photoId: string;
  onCommentClick?: () => void;
  onInfoClick?: () => void;
  variant?: "desktop" | "mobile";
}

export function MechanicalSocialBar({
  photoId,
  onCommentClick,
  onInfoClick,
  variant = "desktop",
}: MechanicalSocialBarProps) {
  const [visitorId, setVisitorId] = useState<string>("");

  const { t } = useLanguage();
  const { settings } = useSiteSettings();
  const enableLikes = settings.features?.enableLightboxLikes ?? false;
  const enableComments = settings.features?.enableLightboxComments ?? false;
  const enableSharing = settings.features?.enableLightboxSharing ?? false;
  const enableViewTracking = settings.features?.enableLightboxViewTracking ?? true;

  useEffect(() => {
    getVisitorId().then(setVisitorId);
  }, []);

  const stats = useQuery(
    api.stats.getStats,
    CONVEX_ENABLED && enableLikes
      ? {
          photoId,
          visitorId: visitorId || "loading",
        }
      : "skip",
  );

  const commentsCount =
    useQuery(
      api.comments.countApproved,
      CONVEX_ENABLED && enableComments ? { photoId } : "skip",
    ) ?? 0;

  const toggleLike = useMutation(api.stats.toggleLike);
  const registerView = useMutation(api.stats.registerView);

  const likes = stats?.likesCount ?? 0;
  const hasLiked = stats?.hasLiked ?? false;
  const isLoading = stats === undefined && CONVEX_ENABLED && enableLikes; // Only loading if we ACTUALLY expect data

  const hasLoggedView = useRef(false);

  useEffect(() => {
    if (CONVEX_ENABLED && enableViewTracking && photoId && visitorId && !hasLoggedView.current) {
      registerView({ photoId, visitorId }).catch(() => {});
      hasLoggedView.current = true;
    }
  }, [photoId, visitorId, registerView, enableViewTracking]);

  // Reset view logged state when photoId changes
  useEffect(() => {
    hasLoggedView.current = false;
  }, [photoId]);

  const [isCopied, setIsCopied] = useState(false);
  const [isLiking, setIsLiking] = useState(false);

  const handleShare = async () => {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("photoId", photoId);
      await navigator.clipboard.writeText(url.toString());
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy link:", err);
    }
  };

  const handleToggleLike = async () => {
    if (!CONVEX_ENABLED || !enableLikes || isLiking || !visitorId) return;
    setIsLiking(true);

    try {
      await toggleLike({ photoId, visitorId });
    } catch (error) {
      console.error("Error toggling like:", error);
    } finally {
      setIsLiking(false);
    }
  };

  if (variant === "mobile") {
    const hasAnyMobileButton =
      enableLikes || enableComments || enableSharing || Boolean(onInfoClick);

    if (!hasAnyMobileButton) {
      return null;
    }

    return (
      <div className="flex items-center justify-around w-full place-items-center pointer-events-auto py-3 bg-[#141518] border-t-2 border-white/10 shadow-[0_-10px_50px_rgba(0,0,0,0.9),inset_0_1px_1px_rgba(255,255,255,0.05)] rounded-t-2xl px-4 max-w-md mx-auto gap-3">
        {/* Like */}
        {enableLikes && (
          <div className="flex flex-col items-center gap-1.5">
            <KeyButton
              active={hasLiked}
              onClick={handleToggleLike}
              colorScheme={hasLiked ? "orange" : "dark"}
              subLegend="LIKE"
              hasLed={true}
              ledColor="rose"
              aria-label="Like photo"
            >
              <Heart
                className={cn(
                  "w-4 h-4 stroke-[2.5]",
                  hasLiked ? "fill-current text-white" : "text-white/90"
                )}
              />
            </KeyButton>
            <MiniCRTDisplay value={likes} isLoading={isLoading} />
          </div>
        )}

        {/* Comment */}
        {enableComments && (
          <div className="flex flex-col items-center gap-1.5">
            <KeyButton
              onClick={onCommentClick}
              colorScheme="dark"
              subLegend="CHAT"
              aria-label="View comments"
            >
              <MessageSquare className="w-4 h-4 stroke-[2.5] text-white/90" />
            </KeyButton>
            <MiniCRTDisplay value={commentsCount} />
          </div>
        )}

        {/* Share */}
        {enableSharing && (
          <div className="flex flex-col items-center gap-1.5">
            <KeyButton
              onClick={handleShare}
              colorScheme={isCopied ? "orange" : "dark"}
              subLegend={isCopied ? "COPIED" : "SHARE"}
              hasLed={true}
              active={isCopied}
              ledColor="emerald"
              aria-label="Share photo"
            >
              {isCopied ? (
                <Check className="w-4 h-4 stroke-[2.5] text-emerald-300" />
              ) : (
                <Share2 className="w-4 h-4 stroke-[2.5] text-white/90" />
              )}
            </KeyButton>
            <MiniCRTDisplay value={isCopied ? "DONE" : "LINK"} />
          </div>
        )}

        {/* Info */}
        {onInfoClick && (
          <div className="flex flex-col items-center gap-1.5">
            <KeyButton
              onClick={onInfoClick}
              colorScheme="dark"
              subLegend="INFO"
              aria-label="Photo info"
            >
              <Info className="w-4 h-4 stroke-[2.5] text-white/90" />
            </KeyButton>
            <MiniCRTDisplay value="EXIF" />
          </div>
        )}
      </div>
    );
  }

  const hasAnyDesktopButton = enableLikes || enableComments || enableSharing;
  if (!hasAnyDesktopButton) {
    return null;
  }

  return (
    <div className="flex items-center gap-3 py-1">
      {/* LIKE BUTTON + CRT */}
      {enableLikes && (
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="flex flex-col items-center gap-1.5">
              <MiniCRTDisplay value={likes} isLoading={isLoading} />
              <KeyButton
                active={hasLiked}
                onClick={handleToggleLike}
                colorScheme={hasLiked ? "orange" : "dark"}
                subLegend="LIKE"
                hasLed={true}
                ledColor="rose"
                aria-label="Like photo"
              >
                <Heart
                  className={cn(
                    "w-4 h-4 stroke-[2.5]",
                    hasLiked ? "fill-current text-white" : "text-white/90"
                  )}
                />
              </KeyButton>
            </div>
          </TooltipTrigger>
          <TooltipContent side="top">
            <p>{t.tooltips.like}</p>
          </TooltipContent>
        </Tooltip>
      )}

      {/* COMMENT BUTTON + CRT */}
      {enableComments && (
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="flex flex-col items-center gap-1.5">
              <MiniCRTDisplay value={commentsCount} />
              <KeyButton
                onClick={onCommentClick}
                colorScheme="dark"
                subLegend="CHAT"
                aria-label="View comments"
              >
                <MessageSquare className="w-4 h-4 stroke-[2.5] text-white/90" />
              </KeyButton>
            </div>
          </TooltipTrigger>
          <TooltipContent side="top">
            <p>{t.tooltips.comment}</p>
          </TooltipContent>
        </Tooltip>
      )}

      {/* SHARE BUTTON */}
      {enableSharing && (
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="flex flex-col items-center gap-1.5">
              <div className="h-8 w-16" /> {/* Alignment Spacer for CRT */}
              <KeyButton
                onClick={handleShare}
                colorScheme={isCopied ? "orange" : "dark"}
                subLegend={isCopied ? "COPIED" : "SHARE"}
                hasLed={true}
                active={isCopied}
                ledColor="emerald"
                aria-label="Share photo"
              >
                {isCopied ? (
                  <Check className="w-4 h-4 stroke-[2.5] text-emerald-300" />
                ) : (
                  <Share2 className="w-4 h-4 stroke-[2.5] text-white/90" />
                )}
              </KeyButton>
            </div>
          </TooltipTrigger>
          <TooltipContent side="top">
            <p>{isCopied ? "Copied to clipboard!" : t.tooltips.share}</p>
          </TooltipContent>
        </Tooltip>
      )}
    </div>
  );
}
