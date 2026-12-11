import { useEffect, useRef, useState, useMemo } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { BlogPost } from "@/data/photos";
import { useLanguage } from "@/lib/LanguageContext";
import { Navigation, MapPin, X, RotateCcw } from "lucide-react";
import { KeyCapButton, KeyCapSocket } from "@/components/ui/KeyCapButton";
import { PolaroidCard } from "./PolaroidCard";
import { motion, AnimatePresence } from "motion/react";

interface BlogMapProps {
  posts: BlogPost[];
}

const getColor = (str: string) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash % 360);
  return `hsl(${hue}, 85%, 60%)`;
};

// In-memory cache for detected image aspect ratios (naturalWidth / naturalHeight) matching Featured PolaroidCard
const mapRatioCache = new Map<string, number>();

export function BlogMap({ posts }: BlogMapProps) {
  const { t } = useLanguage();
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const [zoom] = useState(4);
  const [center] = useState({ lng: 18.64, lat: 54.35 }); // Default to Gdansk
  const [currentZoom, setCurrentZoom] = useState(zoom);

  // Filters
  const [regionFilter, setRegionFilter] = useState<
    "all" | "tricity" | "outside"
  >("all");
  const [countryFilter, setCountryFilter] = useState<
    "all" | "poland" | "outside"
  >("all");

  // Selected group of posts for overlay modal (> 2 polaroid cards)
  const [selectedModalGroup, setSelectedModalGroup] = useState<
    BlogPost[] | null
  >(null);

  // Close modal on Escape key
  useEffect(() => {
    if (!selectedModalGroup) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedModalGroup(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedModalGroup]);

  const postsWithLocation = useMemo(
    () => posts.filter((p) => !!p.location),
    [posts],
  );

  const filteredPosts = useMemo(() => {
    return postsWithLocation.filter((post) => {
      const regionMatch =
        regionFilter === "all" || post.region === regionFilter;
      const countryMatch =
        countryFilter === "all" || post.country === countryFilter;
      return regionMatch && countryMatch;
    });
  }, [postsWithLocation, regionFilter, countryFilter]);

  // Group posts by proximity based on zoom level
  const groupedPosts = useMemo(() => {
    const groups: BlogPost[][] = [];
    const thresholdBase = 11.2; // Degrees at zoom 0 (approx 40px on 1024px map)
    const threshold = thresholdBase / Math.pow(2, currentZoom);

    filteredPosts.forEach((post) => {
      if (!post.location) return;

      let found = false;
      for (const group of groups) {
        const first = group[0];
        if (!first.location) continue;

        // Simple Euclidean distance on lat/lng (with basic lat compression)
        const latDiff = post.location.lat - first.location.lat;
        const lngDiff =
          (post.location.lng - first.location.lng) *
          Math.cos((post.location.lat * Math.PI) / 180);
        const dist = Math.sqrt(latDiff * latDiff + lngDiff * lngDiff);

        if (dist < threshold) {
          group.push(post);
          found = true;
          break;
        }
      }

      if (!found) {
        groups.push([post]);
      }
    });
    return groups;
  }, [filteredPosts, currentZoom]);

  const markers = useRef<maplibregl.Marker[]>([]);

  useEffect(() => {
    if (map.current) return;
    if (!mapContainer.current) return;

    map.current = new maplibregl.Map({
      container: mapContainer.current,
      style: "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json",
      center: [center.lng, center.lat],
      zoom: zoom,
    });

    map.current.addControl(new maplibregl.NavigationControl(), "top-right");

    // Update zoom state when map is zoomed
    map.current.on("zoomend", () => {
      if (map.current) {
        setCurrentZoom(map.current.getZoom());
      }
    });
  }, [center, zoom]);

  useEffect(() => {
    if (!map.current) return;

    // Clear existing markers
    markers.current.forEach((m) => m.remove());
    markers.current = [];

    // Add new markers
    groupedPosts.forEach((group) => {
      const firstPost = group[0];
      if (!firstPost.location) return;

      const color = getColor(firstPost.id);
      const isModalTarget = group.length > 2;

      const el = document.createElement("div");
      el.className = "custom-marker";
      el.style.width = isModalTarget ? "34px" : "30px";
      el.style.height = isModalTarget ? "34px" : "30px";
      el.style.cursor = "pointer";

      // Create inner container
      const inner = document.createElement("div");
      Object.assign(inner.style, {
        background: "#1D1D1D",
        border: isModalTarget ? `2px solid ${color}` : "1px solid #303030",
        borderRadius: "50%",
        width: "100%",
        height: "100%",
        display: "flex",
        gap: "2px",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: `0 0 ${isModalTarget ? "18px" : "15px"} ${color}${isModalTarget ? "aa" : "80"}`,
        transition: "transform 0.2s, box-shadow 0.2s",
        color: `${color}`,
      });

      // Add hover effects
      inner.onmouseenter = () => {
        inner.style.transform = "scale(1.2)";
        if (isModalTarget) {
          inner.style.boxShadow = `0 0 24px ${color}dd`;
        }
      };
      inner.onmouseleave = () => {
        inner.style.transform = "scale(1)";
        if (isModalTarget) {
          inner.style.boxShadow = `0 0 18px ${color}aa`;
        }
      };

      // Count span
      const countSpan = document.createElement("span");
      Object.assign(countSpan.style, {
        fontWeight: "bold",
        fontSize: "13px",
        fontFamily: "ui-monospace, monospace",
        marginRight: group.length > 1 ? "2px" : "0",
      });
      countSpan.textContent = group.length > 1 ? group.length.toString() : "";

      // Icon
      const svg = document.createElement("div");
      svg.innerHTML = `
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.75" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
            <circle cx="12" cy="10" r="3"></circle>
        </svg>
      `;

      inner.appendChild(svg.firstElementChild as Node);
      inner.appendChild(countSpan);
      el.appendChild(inner);

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([firstPost.location.lng, firstPost.location.lat])
        .addTo(map.current!);

      // Behavior branch:
      // If > 2 cards: show overlay modal on click
      // If <= 2 cards: show standard map popup
      if (isModalTarget) {
        el.title = `${group.length} stories — Click to open gallery`;
        el.addEventListener("click", (e) => {
          e.stopPropagation();
          setSelectedModalGroup(group);
        });
      } else {
        // Popup content for 1 or 2 cards
        const popupContent = document.createElement("div");
        const isMultiple = group.length > 1;
        popupContent.className = isMultiple
          ? "polaroid-map-popup-grid"
          : "polaroid-map-popup-single";

        const imagesHtml = group
          .map((p) => {
            const place = p.city || p.place || "";
            const cachedRatio = mapRatioCache.get(p.coverImage);
            const initialAspect = cachedRatio ? cachedRatio.toFixed(3) : "3/2";

            return `
              <a href="/blog/${p.id}" class="polaroid-map-card group" onmousemove="const r = this.getBoundingClientRect(); const nx = Math.max(0, Math.min(1, (event.clientX - r.left) / r.width)); const ny = Math.max(0, Math.min(1, (event.clientY - r.top) / r.height)); this.style.setProperty('--x', (nx * 100) + '%'); this.style.setProperty('--y', (ny * 100) + '%'); this.style.setProperty('--shine-x', ((1 - nx) * 100) + '%'); this.style.setProperty('--shine-y', ((1 - ny) * 100) + '%');" style="display: flex; flex-direction: column; text-decoration: none; position: relative; background: #FAF9F6; border-radius: 8px; padding: 10px 10px 12px 10px; box-shadow: 0 16px 32px -8px rgba(0,0,0,0.65), 0 6px 16px -4px rgba(0,0,0,0.35); border: 1px solid rgba(0,0,0,0.08); transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.25s ease; box-sizing: border-box; cursor: pointer; width: 100%; overflow: hidden;">
                <!-- Authentic Polaroid Photo Aperture -->
                <div class="polaroid-photo-aperture" style="position: relative; width: 100%; aspect-ratio: ${initialAspect}; overflow: hidden; background: #e5e5e5; border-radius: 4px; box-shadow: inset 0 1px 3px rgba(0,0,0,0.12); border: 1px solid rgba(0,0,0,0.1); transition: aspect-ratio 0.25s ease;">
                  <img src="${p.coverImage}" alt="${p.title}" onload="if (this.naturalWidth && this.naturalHeight && this.parentElement) { const r = this.naturalWidth / this.naturalHeight; this.parentElement.style.aspectRatio = r.toFixed(3); }" style="width: 100%; height: 100%; object-fit: cover; display: block; transition: transform 0.35s ease;" class="polaroid-img" />
                  <div style="position: absolute; inset: 0; background: linear-gradient(135deg, rgba(0,0,0,0.04) 0%, transparent 50%, rgba(255,255,255,0.22) 100%); pointer-events: none;"></div>
                  <div class="polaroid-map-shine" style="position: absolute; inset: 0; pointer-events: none; opacity: 0; transition: opacity 0.25s ease; background: linear-gradient(115deg, transparent 20%, rgba(255,255,255,0.06) 36%, rgba(255,255,255,0.48) 49%, rgba(255,255,255,0.58) 51%, rgba(255,255,255,0.08) 64%, transparent 80%); background-size: 240% 240%; background-position: var(--shine-x, 50%) var(--shine-y, 50%); mix-blend-mode: screen;"></div>
                  <div class="polaroid-map-light" style="position: absolute; inset: 0; pointer-events: none; opacity: 0; transition: opacity 0.25s ease; background: radial-gradient(circle 160px at var(--x, 50%) var(--y, 50%), rgba(255,255,255,0.42), rgba(255,255,255,0.12) 45%, transparent 75%); mix-blend-mode: soft-light;"></div>
                </div>

                <!-- Polaroid Bottom Chin -->
                <div style="margin-top: 10px; display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 0 2px; min-height: 38px; position: relative; z-index: 2;">
                  <div style="min-width: 0; flex: 1;">
                    <h4 style="margin: 0; font-family: ui-sans-serif, system-ui, -apple-system, sans-serif; font-weight: 600; font-size: 12.5px; color: #171717; letter-spacing: -0.015em; line-height: 1.3; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${p.title}">
                      ${p.title}
                    </h4>
                    ${
                      place
                        ? `
                      <div style="display: flex; align-items: center; gap: 3px; font-family: ui-sans-serif, system-ui, sans-serif; font-size: 9.5px; font-weight: 500; color: #737373; text-transform: uppercase; letter-spacing: 0.05em; margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#737373" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink: 0;">
                          <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path>
                          <circle cx="12" cy="10" r="3"></circle>
                        </svg>
                        <span style="overflow: hidden; text-overflow: ellipsis;">${place}</span>
                      </div>
                    `
                        : `
                      <div style="font-family: ui-monospace, monospace; font-size: 9px; color: #a3a3a3; margin-top: 2px;">
                        ${p.date}
                      </div>
                    `
                    }
                  </div>

                  <div style="flex-shrink: 0; width: 28px; height: 28px; border-radius: 6px; border: 1px solid rgba(0,0,0,0.12); color: #404040; background: transparent; display: flex; align-items: center; justify-content: center; transition: all 0.15s ease;" class="polaroid-action-btn">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <path d="m7 7 10 10"></path>
                      <path d="M17 7v10H7"></path>
                    </svg>
                  </div>
                </div>

                <div class="polaroid-map-card-light" style="position: absolute; inset: 0; border-radius: 8px; pointer-events: none; opacity: 0; transition: opacity 0.25s ease; background: radial-gradient(circle 200px at var(--x, 50%) var(--y, 50%), rgba(255,255,255,0.35), rgba(255,248,230,0.1) 45%, transparent 75%); z-index: 3;"></div>
              </a>
            `;
          })
          .join("");

        popupContent.innerHTML = imagesHtml;

        popupContent.querySelectorAll(".polaroid-img").forEach((el) => {
          const img = el as HTMLImageElement;
          const applyRatio = () => {
            if (img.naturalWidth && img.naturalHeight && img.parentElement) {
              const ratio = img.naturalWidth / img.naturalHeight;
              mapRatioCache.set(img.src, ratio);
              img.parentElement.style.aspectRatio = ratio.toFixed(3);
            }
          };
          if (img.complete && img.naturalWidth) {
            applyRatio();
          } else {
            img.addEventListener("load", applyRatio);
          }
        });

        const popup = new maplibregl.Popup({
          offset: 25,
          closeButton: true,
          maxWidth: isMultiple ? "520px" : "290px",
        }).setDOMContent(popupContent);

        marker.setPopup(popup);

        // Cluster zoom logic when popup is small
        if (group.length > 1) {
          const hasMultipleCoordinates = group.some(
            (p) =>
              p.location &&
              (p.location.lat !== firstPost.location?.lat ||
                p.location.lng !== firstPost.location?.lng),
          );

          if (hasMultipleCoordinates) {
            el.addEventListener("click", (e) => {
              const m = map.current;
              if (!m) return;

              const currentZoomLevel = m.getZoom();
              if (currentZoomLevel < 17 && firstPost.location) {
                e.stopPropagation();
                m.flyTo({
                  center: [firstPost.location.lng, firstPost.location.lat],
                  zoom: Math.min(currentZoomLevel + 2, 18),
                  duration: 800,
                });
              }
            });
          }
        }
      }

      markers.current.push(marker);
    });
  }, [groupedPosts]);

  // Handle fit bounds only when filters change, not on every zoom/cluster update
  useEffect(() => {
    if (!map.current || filteredPosts.length === 0) return;

    const bounds = new maplibregl.LngLatBounds();
    filteredPosts.forEach((p) => {
      if (p.location) bounds.extend([p.location.lng, p.location.lat]);
    });
    map.current.fitBounds(bounds, { padding: 50, maxZoom: 10 });
  }, [filteredPosts]);

  const hasActiveFilters = countryFilter !== "all" || regionFilter !== "all";

  const handleResetFilters = () => {
    setCountryFilter("all");
    setRegionFilter("all");
  };

  return (
    <div className="flex flex-col w-full">
      {/* 1. Compact KeyCap Filter Bar Outside & Above Map */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-2 sm:p-2.5 bg-neutral-950/85 backdrop-blur-md border border-white/10 rounded-2xl mb-3 shadow-lg">
        {/* Filter Groups */}
        <div className="flex flex-wrap items-center gap-3 sm:gap-5">
          {/* Country KeyCap Segment */}
          <div className="flex items-center gap-1.5 px-2">
            <span className="text-[10px] uppercase font-bold text-neutral-400 shrink-0 tracking-wider">
              {t.blog.allCountries}:
            </span>
            <KeyCapSocket className="p-0.5 gap-0.5">
              <KeyCapButton
                type="button"
                size="sm"
                withSocket={false}
                specular={false}
                active={countryFilter === "all"}
                variant="dark"
                onClick={() => setCountryFilter("all")}
                innerClassName="px-2.5 py-1 text-[11px]"
              >
                All
              </KeyCapButton>
              <KeyCapButton
                type="button"
                size="sm"
                withSocket={false}
                specular={false}
                active={countryFilter === "poland"}
                variant="dark"
                onClick={() => setCountryFilter("poland")}
                innerClassName="px-2.5 py-1 text-[11px]"
              >
                {t.blog.poland}
              </KeyCapButton>
              <KeyCapButton
                type="button"
                size="sm"
                withSocket={false}
                specular={false}
                active={countryFilter === "outside"}
                variant="dark"
                onClick={() => setCountryFilter("outside")}
                innerClassName="px-2.5 py-1 text-[11px]"
              >
                {t.blog.outsidePoland}
              </KeyCapButton>
            </KeyCapSocket>
          </div>

          {/* Region KeyCap Segment */}
          <div className="flex items-center gap-1.5 px-2">
            <span className="text-[10px] uppercase font-bold text-neutral-400 shrink-0 tracking-wider">
              {t.blog.allRegions}:
            </span>
            <KeyCapSocket className="p-0.5 gap-0.5">
              <KeyCapButton
                type="button"
                size="sm"
                withSocket={false}
                specular={false}
                active={regionFilter === "all"}
                variant="dark"
                onClick={() => setRegionFilter("all")}
                innerClassName="px-2.5 py-1 text-[11px]"
              >
                All
              </KeyCapButton>
              <KeyCapButton
                type="button"
                size="sm"
                withSocket={false}
                specular={false}
                active={regionFilter === "tricity"}
                variant="dark"
                onClick={() => setRegionFilter("tricity")}
                innerClassName="px-2.5 py-1 text-[11px]"
              >
                {t.blog.tricity}
              </KeyCapButton>
              <KeyCapButton
                type="button"
                size="sm"
                withSocket={false}
                specular={false}
                active={regionFilter === "outside"}
                variant="dark"
                onClick={() => setRegionFilter("outside")}
                innerClassName="px-2.5 py-1 text-[11px]"
              >
                {t.blog.outsideTricity}
              </KeyCapButton>
            </KeyCapSocket>
          </div>

          {/* Clear Filter Button if active */}
          {hasActiveFilters && (
            <KeyCapButton
              type="button"
              size="sm"
              withSocket={false}
              specular={false}
              variant="dark"
              onClick={handleResetFilters}
              innerClassName="px-2 py-1 text-[11px] text-amber-400 gap-1"
              title="Reset filters"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </KeyCapButton>
          )}
        </div>

        {/* Counter Badge */}
        <div className="flex items-center gap-1.5 px-3 py-1 bg-white/5 border border-white/10 rounded-lg text-xs text-neutral-300 shrink-0 ml-auto">
          <Navigation className="w-3.5 h-3.5 text-amber-400" />
          <span className="font-bold text-white">{filteredPosts.length}</span>
        </div>
      </div>

      {/* 2. Map Container with Modal Overlay Support */}
      <div className="relative bg-neutral-900 shadow-2xl border border-white/10 rounded-2xl w-full h-[600px] overflow-hidden">
        {/* MapLibre DOM Target */}
        <div ref={mapContainer} className="w-full h-full" />

        {/* 3. Interactive Modal Overlay for Pins with > 2 Polaroid Cards */}
        <AnimatePresence>
          {selectedModalGroup && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0 z-40 flex flex-col bg-neutral-950/85 backdrop-blur-xl p-3 sm:p-5"
              onClick={() => setSelectedModalGroup(null)}
            >
              <motion.div
                initial={{ scale: 0.96, y: 12, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                exit={{ scale: 0.96, y: 12, opacity: 0 }}
                transition={{ type: "spring", stiffness: 380, damping: 28 }}
                className="flex flex-col w-full h-full bg-[#121214] border border-white/15 rounded-xl overflow-hidden shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Modal Header */}
                <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-white/10 bg-neutral-900/90 shrink-0">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-amber-400/10 border border-amber-400/30 text-amber-400">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm sm:text-base font-bold text-white tracking-tight flex items-center gap-2">
                        <span>
                          {selectedModalGroup[0]?.city ||
                            selectedModalGroup[0]?.place ||
                            "Location Stories"}
                        </span>
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/10 text-neutral-300 font-normal">
                          {selectedModalGroup.length}{" "}
                          {t.blog.multiplePhotos || "stories"}
                        </span>
                      </h3>
                    </div>
                  </div>

                  {/* Close KeyCap Button */}
                  <KeyCapButton
                    size="icon-sm"
                    withSocket={false}
                    variant="dark"
                    onClick={() => setSelectedModalGroup(null)}
                    aria-label="Close modal"
                    className="w-7 h-7"
                  >
                    <X className="w-3.5 h-3.5 text-neutral-300" />
                  </KeyCapButton>
                </div>

                {/* Modal Polaroid Cards Grid */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-6 scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent">
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
                    {selectedModalGroup.map((post, idx) => (
                      <div key={post.id} className="flex justify-center">
                        <PolaroidCard
                          url={post.coverImage}
                          title={post.title}
                          place={post.city || post.place}
                          blogPostId={post.id}
                          index={idx}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Custom Styles for MapLibre Popups (Used for pins with 1-2 cards) */}
      <style>{`
        .maplibregl-popup-content {
          background: rgba(14, 14, 16, 0.85) !important;
          backdrop-filter: blur(16px) !important;
          -webkit-backdrop-filter: blur(16px) !important;
          border: 1px solid rgba(255, 255, 255, 0.15) !important;
          border-radius: 16px !important;
          padding: 10px !important;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.85), 0 0 0 1px rgba(0, 0, 0, 0.5) !important;
        }
        .maplibregl-popup-tip {
          border-top-color: rgba(14, 14, 16, 0.9) !important;
        }
        .maplibregl-popup-close-button {
          color: rgba(255, 255, 255, 0.7) !important;
          font-size: 16px !important;
          padding: 4px 8px !important;
          top: 6px !important;
          right: 6px !important;
          border-radius: 6px !important;
          transition: all 0.15s ease !important;
        }
        .maplibregl-popup-close-button:hover {
          color: #ffffff !important;
          background: rgba(255, 255, 255, 0.15) !important;
        }
        .polaroid-map-popup-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(190px, 220px));
          align-items: start;
          gap: 12px;
          max-height: 460px;
          overflow-y: auto;
          padding: 3px;
          scrollbar-width: thin;
          scrollbar-color: rgba(255, 255, 255, 0.25) transparent;
        }
        @media (max-width: 520px) {
          .polaroid-map-popup-grid {
            grid-template-columns: minmax(190px, 240px);
            max-height: 380px;
          }
        }
        .polaroid-map-popup-single {
          display: grid;
          grid-template-columns: minmax(210px, 250px);
          padding: 2px;
        }
        .polaroid-map-popup-grid::-webkit-scrollbar {
          width: 4px;
        }
        .polaroid-map-popup-grid::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.25);
          border-radius: 4px;
        }
        .polaroid-map-card:hover {
          transform: translateY(-3px) !important;
          box-shadow: 0 24px 44px -8px rgba(0, 0, 0, 0.75), 0 8px 20px -4px rgba(0, 0, 0, 0.4) !important;
        }
        .polaroid-map-card:hover .polaroid-img {
          transform: scale(1.04);
        }
        .polaroid-map-card:hover .polaroid-action-btn {
          background: #e5e5e5 !important;
          color: #0a0a0a !important;
          border-color: rgba(0, 0, 0, 0.25) !important;
          transform: scale(1.04);
        }
        .polaroid-map-card:hover .polaroid-map-shine,
        .polaroid-map-card:hover .polaroid-map-light,
        .polaroid-map-card:hover .polaroid-map-card-light {
          opacity: 1 !important;
        }
      `}</style>
    </div>
  );
}

export default BlogMap;
