import { useEffect, useRef, useState } from "react";
import type { CollectionCard } from "../../../convex/cardModel";
import { HoloCard } from "./HoloCard";

interface Pocket3DModalCardProps {
  card: CollectionCard;
  cardId: string;
  exp: string;
  lang?: string;
  viewTransitionName?: string;
}

export function Pocket3DModalCard({
  card,
  cardId,
  exp,
  lang = "en_US",
  viewTransitionName,
}: Pocket3DModalCardProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    setStatus("loading");
  }, [cardId, exp, lang]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const data = event.data;
      if (!data || typeof data !== "object" || data.type !== "pocket-3d-viewer") {
        return;
      }
      if (data.card && data.card !== cardId) return;
      if (data.status === "ready") {
        setStatus("ready");
      } else if (data.status === "error") {
        setStatus("error");
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [cardId, exp, lang]);

  if (status === "error") {
    return (
      <HoloCard
        card={card}
        isModal={true}
        viewTransitionName={viewTransitionName}
      />
    );
  }

  const viewerSrc = `/pocket-3d-viewer.html?card=${encodeURIComponent(cardId)}&exp=${encodeURIComponent(exp)}&lang=${encodeURIComponent(lang)}`;

  return (
    <div
      className="binder-card binder-card--modal relative select-none"
      style={viewTransitionName ? { viewTransitionName } : undefined}
    >
      {/* 2D Card Image: visible during View Transition morph and while 3D WebGL scene loads */}
      <img
        src={card.image}
        alt={card.name}
        draggable={false}
        className={`w-full h-full object-contain rounded-[inherit] block pointer-events-none transition-opacity duration-200 ease-out drop-shadow-[0_28px_52px_rgba(0,0,0,0.82)] ${
          status === "ready" ? "opacity-0" : "opacity-100"
        }`}
      />

      {/* Subtle loading ring while WebGL 3D shaders & textures stream in */}
      {status === "loading" && (
        <div
          className="absolute inset-0 flex items-center justify-center pointer-events-none z-20"
          aria-hidden="true"
        >
          <div className="w-11 h-11 rounded-full border-3 border-white/25 border-t-cyan-400 animate-spin bg-black/35 backdrop-blur-sm p-2 shadow-lg" />
        </div>
      )}

      {/* CentroPKMN 3D WebGL Viewer anchored with --inset: 0.08 (119.0476% box) so 0deg rest scale matches 2D card 1:1 */}
      <div
        className={`absolute inset-[-9.5238%] w-[119.0476%] h-[119.0476%] z-10 transition-opacity duration-250 ease-out ${
          status === "ready"
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      >
        <iframe
          ref={iframeRef}
          key={`${cardId}-${exp}-${lang}`}
          src={viewerSrc}
          title={`${card.name} 3D View`}
          className="w-full h-full border-0 bg-transparent block"
          allow="accelerometer; gyroscope"
        />
      </div>
    </div>
  );
}
