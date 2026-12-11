import { useState } from "react";
import {
  Map,
  MapControls,
  MapMarker,
  MarkerContent,
} from "@/components/ui/map";
import { KeyCapSocket } from "@/components/ui/KeyCapButton";
import { useLanguage } from "@/lib/LanguageContext";
import { playKeyPress } from "@/lib/mechanicalAudio";

/** The studio location (Sopot) on a map, framed as a camera field monitor. */
export function StudioMapMonitor() {
  const { t } = useLanguage();
  const m = t.contact.map;
  const [infoOpen, setInfoOpen] = useState(true);
  const toggleInfo = () => {
    playKeyPress();
    setInfoOpen((open) => !open);
  };

  return (
    <div className="mt-16 relative w-full rounded-3xl p-1.5 sm:p-2.5 bg-linear-to-b from-[#26282e] via-[#16181b] to-[#0c0d10] border border-neutral-700/60 ">
      {/* Map seated in a recessed slot, like the keycap sockets */}
      <KeyCapSocket className="flex w-full">
        <div className="relative w-full h-[300px] md:h-[420px] rounded-lg overflow-hidden">
          {/* Viewfinder Corner Reticle Brackets */}
          <div className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-white/25 pointer-events-none z-15 rounded-tl-sm" />
          <div className="absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-white/25 pointer-events-none z-15 rounded-tr-sm" />
          <div className="absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-white/25 pointer-events-none z-15 rounded-bl-sm" />
          <div className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-white/25 pointer-events-none z-15 rounded-br-sm" />

          {/* Inner shadow so the map reads as sunk into the slot */}
          <div className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] shadow-[inset_0_3px_10px_rgba(0,0,0,0.9),inset_0_0_24px_rgba(0,0,0,0.6)]" />

          <Map center={[18.56, 54.44]} zoom={10}>
            <MapControls showZoom showCompass />
            <MapMarker longitude={18.5601} latitude={54.4418}>
              <MarkerContent>
                <div className="relative flex flex-col items-center">
                  {/* Info card, open by default; the pin toggles it */}
                  <div
                    id="studio-pin-info"
                    hidden={!infoOpen}
                    onClick={toggleInfo}
                    className="absolute bottom-full left-1/2 mb-3 w-60 -translate-x-1/2"
                  >
                    {/* KeyCap bezel + face */}
                    <div className="rounded-[10px] bg-linear-to-b from-[#4a4a4a] via-[#363636] to-[#242424] p-px shadow-[0_6px_10px_rgba(0,0,0,0.75),0_2px_4px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.3)]">
                      <div className="rounded-[9px] bg-linear-to-b from-[#1b1b1b] to-[#282828] px-3.5 py-3 text-xs shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                        <p className="mb-1.5 font-semibold text-amber-400">
                          {m.pinTitle}
                        </p>
                        <p className="text-[11px] leading-relaxed text-neutral-400">
                          {m.pinText}
                        </p>
                      </div>
                    </div>
                    {/* Pointer, matching the bezel's bottom edge */}
                    <span className="absolute top-full left-1/2 -mt-[5px] size-2.5 -translate-x-1/2 rotate-45 border-r border-b border-[#242424] bg-[#282828]" />
                  </div>

                  <button
                    type="button"
                    onClick={toggleInfo}
                    aria-expanded={infoOpen}
                    aria-controls="studio-pin-info"
                    aria-label={m.pinLabel}
                    className="relative flex flex-col items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-400"
                  >
                    {/* Radar ping ripple */}
                    <span className="pointer-events-none absolute -inset-2.5 rounded-full bg-amber-500/25 animate-ping" />
                    <span className="relative flex h-7 w-7 items-center justify-center rounded-full border-2 border-amber-400 bg-neutral-950 shadow-[0_0_16px_rgba(245,158,11,0.7)]">
                      <span className="h-2.5 w-2.5 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(245,158,11,1)]" />
                    </span>
                    {/* Pin reticle indicator needle */}
                    <span className="h-2 w-0.5 bg-amber-400/90 shadow-[0_0_4px_rgba(245,158,11,0.8)]" />
                  </button>
                </div>
              </MarkerContent>
            </MapMarker>
          </Map>
        </div>
      </KeyCapSocket>
    </div>
  );
}
