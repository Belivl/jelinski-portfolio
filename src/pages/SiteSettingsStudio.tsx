import { useState, useEffect } from "react";
import {
  useSiteSettings,
  type SiteSettings,
  FALLBACK_SITE_SETTINGS,
  FALLBACK_SECTIONS_VISIBILITY,
  FALLBACK_CALCULATOR_CONFIG,
} from "@/hooks/useSiteSettings";
import { CLIENT_SHOWCASE_CATEGORIES } from "@/data/home";
import { packageRateRows } from "@/components/sections/featured/useShowcaseCategory";
import { Link, useSearchParams } from "react-router-dom";
import {
  Sliders,
  Music,
  Plane,
  Megaphone,
  ToggleLeft,
  DollarSign,
  Save,
  RotateCcw,
  Layers,
  ExternalLink,
  CheckCircle2,
  Calculator,
  Sparkles,
  MapPin,
  Clock,
  Flower2,
  GalleryHorizontal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { DevPageHeader } from "@/components/dev/DevNav";
import { ZenGardenSettings } from "@/components/dev/ZenGardenSettings";
import { ArtBannerSettings } from "@/components/dev/ArtBannerSettings";

const SERVICE_INFO: Record<string, { label: string; desc: string }> = {
  portrait: {
    label: "Portrait & Editorial",
    desc: "Solo portraits, headshots, editorial lifestyle",
  },
  brand: {
    label: "Brand & Commercial",
    desc: "Commercial lookbooks, lookbooks, campaign productions",
  },
  event: {
    label: "Event & Celebration",
    desc: "Festivals, private events, weddings & conferences",
  },
};

const LOCATION_INFO: Record<string, string> = {
  outdoor: "Tricity Outdoor / Client Location",
  studio: "Professional Studio Rental",
  travel: "Outside Tricity (>30km Travel)",
};

const ADDON_INFO: Record<string, string> = {
  selphyPrints: "Canon Selphy CP1500 On-Site Lab Prints (10x15cm)",
  instaxPrints: "Fujifilm Instax Evo Retro Keepsake Pack",
  mobileStudio: "Mobile Studio Backdrop & Octa Softbox Setup",
  express24: "24-Hour Express Turnaround",
  makeup: "Professional MUA & Hair Styling Partner",
  secondShooter: "Second Photographer (for large events)",
  prints: "Fine-Art Archival Prints Box (15 Prints)",
};

export function SiteSettingsStudio() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { settings, updateSettings } = useSiteSettings();
  
  const initialTab = (searchParams.get("tab") as any) || "obsession";
  const [activeTab, setActiveTab] = useState<
    "obsession" | "vacation" | "banner" | "features" | "sections" | "pricing" | "zen" | "art"
  >(
    ["obsession", "vacation", "banner", "features", "sections", "pricing", "zen", "art"].includes(initialTab)
      ? initialTab
      : "obsession"
  );

  const [pricingSubTab, setPricingSubTab] = useState<"calculator" | "packages">("calculator");

  // Local form state
  const [formData, setFormData] = useState<SiteSettings>({
    ...FALLBACK_SITE_SETTINGS,
    calculatorConfig: { ...FALLBACK_CALCULATOR_CONFIG, serviceTypes: packageRateRows(undefined) },
  });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (settings) {
      setFormData({
        ...settings,
        // One row per package; rows saved under the old shared ids (portrait / brand / event)
        // are converted here and replaced on the next save
        calculatorConfig: {
          ...(settings.calculatorConfig || FALLBACK_CALCULATOR_CONFIG),
          serviceTypes: packageRateRows(settings),
        },
      });
    }
  }, [settings]);

  const handleTabChange = (tab: "obsession" | "vacation" | "banner" | "features" | "sections" | "pricing" | "zen" | "art") => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      await updateSettings({
        obsession: formData.obsession
          ? {
              title: formData.obsession.title || "",
              artist: formData.obsession.artist || "",
              album: formData.obsession.album || undefined,
              url: formData.obsession.url || "",
              isVisible: formData.obsession.isVisible ?? true,
            }
          : undefined,
        vacation: formData.vacation
          ? {
              isEnabled: formData.vacation.isEnabled ?? false,
              startDate: formData.vacation.startDate || "",
              endDate: formData.vacation.endDate || "",
              message: formData.vacation.message || "",
              disableBooking: formData.vacation.disableBooking ?? false,
            }
          : undefined,
        broadcastBanner: formData.broadcastBanner
          ? {
              isEnabled: formData.broadcastBanner.isEnabled ?? false,
              text: formData.broadcastBanner.text || "",
              linkUrl: formData.broadcastBanner.linkUrl || undefined,
              linkText: formData.broadcastBanner.linkText || undefined,
              type: formData.broadcastBanner.type || "amber",
            }
          : undefined,
        features: formData.features
          ? {
              enableBlog: formData.features.enableBlog ?? true,
              enableBooking: formData.features.enableBooking ?? false,
              enableGalleryFilters: formData.features.enableGalleryFilters ?? true,
              enablePriceCalculator: formData.features.enablePriceCalculator ?? true,
              maintenanceMode: formData.features.maintenanceMode ?? false,
              enableLightboxLikes: formData.features.enableLightboxLikes ?? false,
              enableLightboxComments: formData.features.enableLightboxComments ?? false,
              enableLightboxSharing: formData.features.enableLightboxSharing ?? false,
              enableLightboxViewTracking: formData.features.enableLightboxViewTracking ?? true,
              enableSounds: formData.features.enableSounds ?? true,
            }
          : undefined,
        sectionsVisibility: formData.sectionsVisibility,
        pricingOverrides: formData.pricingOverrides?.map((p) => ({
          id: p.id,
          title: p.title,
          pricePLN: Number(p.pricePLN) || 0,
          turnaroundDays: p.turnaroundDays ? Number(p.turnaroundDays) : undefined,
          isActive: p.isActive ?? true,
        })),
        calculatorConfig: formData.calculatorConfig
          ? {
              serviceTypes: (
                formData.calculatorConfig.serviceTypes ||
                FALLBACK_CALCULATOR_CONFIG.serviceTypes
              ).map((s) => ({
                id: s.id,
                baseHours: Number(s.baseHours) || 0,
                basePhotos: Number(s.basePhotos) || 0,
                basePricePLN: Number(s.basePricePLN) || 0,
                basePriceEUR: Number(s.basePriceEUR) || 0,
                hourlyRatePLN: Number(s.hourlyRatePLN) || 0,
                hourlyRateEUR: Number(s.hourlyRateEUR) || 0,
                photoRatePLN: Number(s.photoRatePLN) || 0,
                photoRateEUR: Number(s.photoRateEUR) || 0,
              })),
              locations: (
                formData.calculatorConfig.locations ||
                FALLBACK_CALCULATOR_CONFIG.locations
              ).map((l) => ({
                id: l.id,
                feePLN: Number(l.feePLN) || 0,
                feeEUR: Number(l.feeEUR) || 0,
              })),
              addons: (
                formData.calculatorConfig.addons ||
                FALLBACK_CALCULATOR_CONFIG.addons
              ).map((a) => ({
                id: a.id,
                pricePLN: Number(a.pricePLN) || 0,
                priceEUR: Number(a.priceEUR) || 0,
                isActive: a.isActive ?? true,
              })),
            }
          : undefined,
        zenGarden: formData.zenGarden,
        artBanners: formData.artBanners,
      });
      toast.success("Site configuration updated live!");
    } catch (err: any) {
      toast.error("Failed to save settings: " + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    if (confirm("Reset configuration back to defaults?")) {
      setFormData(FALLBACK_SITE_SETTINGS);
      toast.info("Reset to defaults. Click Save changes to keep them.");
    }
  };

  return (
    <div className="min-h-screen bg-[#07070a] text-white pt-10 pb-24 px-4 sm:px-6">
      <div className="container mx-auto max-w-5xl">
        <DevPageHeader
          title="Site settings"
          icon={Sliders}
          actions={
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={handleReset}
                className="border-white/10 bg-white/5 hover:bg-white/10 text-neutral-300 text-xs h-8"
              >
                <RotateCcw className="w-3.5 h-3.5 mr-1.5" /> Defaults
              </Button>
              <Button
                size="sm"
                onClick={handleSave}
                disabled={isSaving}
                className="bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs h-8 px-4 shadow-md shadow-amber-500/20"
              >
                {isSaving ? (
                  "Saving..."
                ) : (
                  <>
                    <Save className="w-3.5 h-3.5 mr-1.5" /> Save changes
                  </>
                )}
              </Button>
            </>
          }
        />

        {/* Tab Navigation */}
        <div className="flex overflow-x-auto gap-2 p-1.5 bg-neutral-950/80 border border-neutral-800 rounded-2xl mb-8">
          {[
            { id: "obsession", label: "Music", icon: Music, color: "text-blue-400" },
            { id: "vacation", label: "Vacation", icon: Plane, color: "text-amber-400" },
            { id: "banner", label: "Banner", icon: Megaphone, color: "text-emerald-400" },
            { id: "features", label: "Features", icon: ToggleLeft, color: "text-purple-400" },
            { id: "sections", label: "Sections", icon: Layers, color: "text-amber-400" },
            { id: "pricing", label: "Pricing", icon: DollarSign, color: "text-rose-400" },
            { id: "zen", label: "Zen garden", icon: Flower2, color: "text-pink-400" },
            { id: "art", label: "Art banners", icon: GalleryHorizontal, color: "text-amber-400" },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  isActive
                    ? "bg-neutral-800 text-white shadow-md border border-neutral-700"
                    : "text-neutral-400 hover:text-white hover:bg-neutral-900/60"
                }`}
              >
                <Icon className={`w-4 h-4 ${tab.color}`} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab 1: Current Obsession Studio */}
        {activeTab === "obsession" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-6">
              <div className="bg-neutral-900/40 border border-neutral-800 rounded-3xl p-6 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
                  <h3 className="text-sm font-bold flex items-center gap-2">
                    <Music className="w-4 h-4 text-blue-400" /> Current Obsession Song
                  </h3>
                  <label className="flex items-center gap-2 cursor-pointer text-xs">
                    <span className="text-neutral-400">Show on Site:</span>
                    <input
                      type="checkbox"
                      checked={formData.obsession?.isVisible ?? true}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          obsession: {
                            ...formData.obsession!,
                            isVisible: e.target.checked,
                          },
                        })
                      }
                      className="w-4 h-4 rounded accent-amber-500"
                    />
                  </label>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="text-xs text-neutral-400 block mb-1">Track Title</label>
                    <Input
                      value={formData.obsession?.title || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          obsession: {
                            ...formData.obsession!,
                            title: e.target.value,
                          },
                        })
                      }
                      placeholder="e.g. Bird of Paradise"
                      className="bg-neutral-950 border-neutral-800 text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-neutral-400 block mb-1">Artist</label>
                      <Input
                        value={formData.obsession?.artist || ""}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            obsession: {
                              ...formData.obsession!,
                              artist: e.target.value,
                            },
                          })
                        }
                        placeholder="e.g. Graveyard"
                        className="bg-neutral-950 border-neutral-800 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-neutral-400 block mb-1">Album (Optional)</label>
                      <Input
                        value={formData.obsession?.album || ""}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            obsession: {
                              ...formData.obsession!,
                              album: e.target.value,
                            },
                          })
                        }
                        placeholder="e.g. Hisingen Blues"
                        className="bg-neutral-950 border-neutral-800 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-neutral-400 block mb-1">
                      Spotify Player / Embed URL
                    </label>
                    <Input
                      value={formData.obsession?.url || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          obsession: {
                            ...formData.obsession!,
                            url: e.target.value,
                          },
                        })
                      }
                      placeholder="https://open.spotify.com/embed/track/... or https://open.spotify.com/track/..."
                      className="bg-neutral-950 border-neutral-800 text-xs"
                    />
                    <p className="text-[11px] text-neutral-400 mt-1">
                      Tip: Paste either regular Spotify track share links or direct embed URLs. The player automatically converts them.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Live Preview Column */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-neutral-900/40 border border-neutral-800 rounded-3xl p-6">
                <span className="text-xs text-neutral-400 uppercase tracking-wider block mb-4">
                  Player preview
                </span>
                <div className="p-4 bg-neutral-950 rounded-2xl border border-neutral-800 text-center space-y-3">
                  <div>
                    <h4 className="font-bold text-white text-base">
                      {formData.obsession?.title || "Track title"}
                    </h4>
                    <p className="text-xs text-neutral-400">
                      {formData.obsession?.artist || "Artist"}
                      {formData.obsession?.album && ` • ${formData.obsession.album}`}
                    </p>
                  </div>
                  {formData.obsession?.url && (
                    <iframe
                      src={formData.obsession.url}
                      className="w-full h-20 rounded-xl border border-neutral-800"
                      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                      loading="lazy"
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Vacation / Availability Manager */}
        {activeTab === "vacation" && (
          <div className="max-w-2xl bg-neutral-900/40 border border-neutral-800 rounded-3xl p-6 space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <h3 className="text-sm font-bold flex items-center gap-2">
                <Plane className="w-4 h-4 text-amber-400" /> Vacation & Away Mode
              </h3>
              <label className="flex items-center gap-2 cursor-pointer text-xs">
                <span className="font-semibold text-amber-400">Vacation Mode:</span>
                <input
                  type="checkbox"
                  checked={formData.vacation?.isEnabled ?? false}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      vacation: {
                        ...formData.vacation!,
                        isEnabled: e.target.checked,
                      },
                    })
                  }
                  className="w-4 h-4 rounded accent-amber-500"
                />
              </label>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-neutral-400 block mb-1">Start Date</label>
                  <Input
                    type="date"
                    value={formData.vacation?.startDate || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        vacation: {
                          ...formData.vacation!,
                          startDate: e.target.value,
                        },
                      })
                    }
                    className="bg-neutral-950 border-neutral-800 text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs text-neutral-400 block mb-1">Return / End Date</label>
                  <Input
                    type="date"
                    value={formData.vacation?.endDate || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        vacation: {
                          ...formData.vacation!,
                          endDate: e.target.value,
                        },
                      })
                    }
                    className="bg-neutral-950 border-neutral-800 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-neutral-400 block mb-1">Away Notice Message</label>
                <Input
                  value={formData.vacation?.message || ""}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      vacation: {
                        ...formData.vacation!,
                        message: e.target.value,
                      },
                    })
                  }
                  placeholder="e.g. Currently on travel assignment. Responses may be delayed."
                  className="bg-neutral-950 border-neutral-800 text-sm"
                />
              </div>

              <div className="p-4 bg-neutral-950 rounded-2xl border border-neutral-800">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.vacation?.disableBooking ?? false}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        vacation: {
                          ...formData.vacation!,
                          disableBooking: e.target.checked,
                        },
                      })
                    }
                    className="w-4 h-4 rounded accent-amber-500"
                  />
                  <div>
                    <span className="text-xs font-semibold text-white block">
                      Disable New Booking Requests
                    </span>
                    <span className="text-[11px] text-neutral-400 block">
                      Warns clients on the booking/calendar screen that appointments are paused during these dates.
                    </span>
                  </div>
                </label>
              </div>

              <div className="pt-4 border-t border-neutral-800">
                <span className="text-xs text-neutral-400 uppercase tracking-wider block mb-3">
                  Banner preview
                </span>
                <div className="p-3 rounded-xl border border-amber-500/40 text-xs flex items-center justify-between gap-3 bg-linear-to-r from-amber-950/95 via-amber-900/90 to-amber-950/95 text-amber-200 shadow-md">
                  <div className="flex items-center gap-2 truncate">
                    <span className="flex h-2 w-2 rounded-full bg-amber-400 animate-ping shrink-0" />
                    <Plane className="w-3.5 h-3.5 shrink-0 text-amber-400" />
                    <span className="truncate">
                      <strong>Away Notice:</strong>{" "}
                      {formData.vacation?.message || "Currently away on travel assignment."}{" "}
                      {formData.vacation?.startDate && formData.vacation?.endDate && (
                        <span className="text-[11px] bg-amber-500/20 px-1.5 py-0.5 rounded border border-amber-500/30 ml-1">
                          {formData.vacation.startDate} — {formData.vacation.endDate}
                        </span>
                      )}
                    </span>
                  </div>
                  <span className="shrink-0 font-semibold underline underline-offset-4 text-amber-300">
                    Contact
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Broadcast Announcement Bar */}
        {activeTab === "banner" && (
          <div className="max-w-2xl bg-neutral-900/40 border border-neutral-800 rounded-3xl p-6 space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <h3 className="text-sm font-bold flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-emerald-400" /> Top Broadcast Banner
              </h3>
              <label className="flex items-center gap-2 cursor-pointer text-xs">
                <span className="font-semibold text-emerald-400">Show Banner:</span>
                <input
                  type="checkbox"
                  checked={formData.broadcastBanner?.isEnabled ?? false}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      broadcastBanner: {
                        ...formData.broadcastBanner!,
                        isEnabled: e.target.checked,
                      },
                    })
                  }
                  className="w-4 h-4 rounded accent-emerald-500"
                />
              </label>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs text-neutral-400 block mb-1">Announcement Text</label>
                <Input
                  value={formData.broadcastBanner?.text || ""}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      broadcastBanner: {
                        ...formData.broadcastBanner!,
                        text: e.target.value,
                      },
                    })
                  }
                  placeholder="e.g. Now booking weddings for summer 2026"
                  className="bg-neutral-950 border-neutral-800 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-neutral-400 block mb-1">CTA Button Text</label>
                  <Input
                    value={formData.broadcastBanner?.linkText || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        broadcastBanner: {
                          ...formData.broadcastBanner!,
                          linkText: e.target.value,
                        },
                      })
                    }
                    placeholder="e.g. Get in touch"
                    className="bg-neutral-950 border-neutral-800 text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs text-neutral-400 block mb-1">CTA Target URL</label>
                  <Input
                    value={formData.broadcastBanner?.linkUrl || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        broadcastBanner: {
                          ...formData.broadcastBanner!,
                          linkUrl: e.target.value,
                        },
                      })
                    }
                    placeholder="e.g. /contact or /gallery"
                    className="bg-neutral-950 border-neutral-800 text-xs"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-neutral-800">
                <span className="text-xs text-neutral-400 uppercase tracking-wider block mb-3">
                  Banner preview
                </span>
                <div
                  className={`p-3 rounded-xl border text-xs flex items-center justify-between gap-3 bg-linear-to-r ${
                    formData.broadcastBanner?.type === "emerald"
                      ? "from-emerald-950/90 via-emerald-900/70 to-emerald-950/90 border-emerald-500/30 text-emerald-200"
                      : formData.broadcastBanner?.type === "blue"
                        ? "from-blue-950/90 via-blue-900/70 to-blue-950/90 border-blue-500/30 text-blue-200"
                        : formData.broadcastBanner?.type === "rose"
                          ? "from-rose-950/90 via-rose-900/70 to-rose-950/90 border-rose-500/30 text-rose-200"
                          : "from-amber-950/90 via-amber-900/70 to-amber-950/90 border-amber-500/30 text-amber-200"
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <Megaphone className="w-3.5 h-3.5 shrink-0 text-amber-400" />
                    <span className="truncate">
                      {formData.broadcastBanner?.text || "Announcement text preview..."}
                    </span>
                  </div>
                  {formData.broadcastBanner?.linkUrl && (
                    <span className="shrink-0 font-semibold underline underline-offset-4">
                      {formData.broadcastBanner?.linkText || "Learn more"}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Feature Switches */}
        {activeTab === "features" && (
          <div className="max-w-2xl bg-neutral-900/40 border border-neutral-800 rounded-3xl p-6 space-y-4">
            <h3 className="text-sm font-bold flex items-center gap-2 pb-3 border-b border-neutral-800">
              <ToggleLeft className="w-4 h-4 text-purple-400" /> Instant Feature Switches
            </h3>

            <div className="divide-y divide-neutral-800">
              {[
                {
                  key: "enableBooking",
                  title: "Direct Client Booking Page (/book)",
                },
                {
                  key: "enablePriceCalculator",
                  title: "Interactive Price Calculator",
                },
                {
                  key: "enableGalleryFilters",
                  title: "Gallery Advanced Sidebar Filters",
                },
                {
                  key: "maintenanceMode",
                  title: "Maintenance Mode Overlay",
                },
                {
                  key: "enableLightboxLikes",
                  title: "Lightbox Photo Likes",
                },
                {
                  key: "enableLightboxComments",
                  title: "Lightbox Comments Drawer",
                },
                {
                  key: "enableLightboxSharing",
                  title: "Lightbox Photo Sharing",
                },
                {
                  key: "enableLightboxViewTracking",
                  title: "Photo View Analytics Tracking",
                },
                {
                  key: "enableSounds",
                  title: "Website Audio & Mechanical Feedback",
                },
              ].map((feat) => {
                const isEnabled = (formData.features as any)?.[feat.key] ?? false;
                return (
                  <div key={feat.key} className="py-2.5 flex items-center justify-between gap-4">
                    <h4 className="text-xs font-semibold text-white">{feat.title}</h4>
                    <input
                      type="checkbox"
                      checked={isEnabled}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          features: {
                            ...formData.features!,
                            [feat.key]: e.target.checked,
                          },
                        })
                      }
                      className="w-4 h-4 rounded accent-purple-500 cursor-pointer"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 5: Sections Visibility Studio */}
        {activeTab === "sections" && (
          <div className="space-y-6">
            {/* Top Toolbar for Sections */}
            <div className="bg-neutral-900/40 border border-neutral-800 rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-white">Section visibility</h3>
                <p className="text-xs text-neutral-400 mt-1">
                  Hidden sections stay off the live site after you click Save changes.
                </p>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const allTrue: Record<string, boolean> = {};
                    Object.keys(FALLBACK_SECTIONS_VISIBILITY).forEach((k) => {
                      allTrue[k] = true;
                    });
                    setFormData({
                      ...formData,
                      sectionsVisibility: allTrue,
                    });
                    toast.info("All sections marked as visible. Click Save to commit.");
                  }}
                  className="border-neutral-800 bg-neutral-950 hover:bg-neutral-900 text-neutral-300 text-xs h-8"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 mr-1.5 text-emerald-400" /> Show All
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setFormData({
                      ...formData,
                      sectionsVisibility: FALLBACK_SECTIONS_VISIBILITY,
                    });
                    toast.info("Reset section visibility to defaults. Click Save to commit.");
                  }}
                  className="border-neutral-800 bg-neutral-950 hover:bg-neutral-900 text-neutral-300 text-xs h-8"
                >
                  <RotateCcw className="w-3.5 h-3.5 mr-1.5 text-neutral-400" /> Defaults
                </Button>
                <Link
                  to="/dev/sandbox"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-semibold transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Open Sandbox
                </Link>
              </div>
            </div>

            {/* Sections Categorized Grid */}
            {[
              {
                category: "Home",
                sections: [
                  { id: "hero", name: "Hero", page: "/", desc: "Photo slideshow with the portfolio and booking buttons" },
                  { id: "fluid-glass-bar", name: "FluidGlass bar", page: "/", desc: "3D glass bar. The home page doesn't render it at the moment" },
                  { id: "trust-banner", name: "Trust banner", page: "/", desc: "Scrolling film strip: sneak peek, sessions, rating, pricing" },
                  { id: "featured-gallery", name: "Offers", page: "/", desc: "One row per package with photos, price and buttons" },
                  { id: "process-steps", name: "How a session works", page: "/", desc: "One real session in four steps, ending with the client's review" },
                  { id: "testimonials", name: "Testimonials", page: "/", desc: "Client reviews pinned to a corkboard" },
                  { id: "faq-accordion", name: "FAQ", page: "/", desc: "Questions that open to show the answer" },
                  { id: "cta-section", name: "Closing call to action", page: "/", desc: "Booking button over rolling film strips" },
                ],
              },
              {
                category: "Services & Pricing",
                sections: [
                  { id: "packages-preview", name: "Packages", page: "/services", desc: "Package cards with price and a choose button" },
                  { id: "gear-showcase", name: "Gear", page: "/services", desc: "Prints, mobile studio and lights, linking to the calculator" },
                  { id: "pricing-calculator", name: "Price calculator", page: "/services", desc: "Hours, photos, location and extras add up to a quote" },
                  { id: "client-services", name: "Client services", page: "/services", desc: "Service categories. The services page doesn't render it at the moment" },
                ],
              },
              {
                category: "About & Story",
                sections: [
                  { id: "about-console", name: "Console layout", page: "/about", desc: "Viewfinder hero and notes on a light table. Off brings back the original layout" },
                  { id: "about-timeline", name: "Timeline", page: "/about", desc: "Work experience as expandable keys" },
                  { id: "bonsai-zen", name: "Zen garden", page: "/about", desc: "Pixel cherry tree, set up in the Zen garden tab" },
                  { id: "card-binder", name: "Card binder", page: "/about", desc: "Pokémon card binder with page turns" },
                  { id: "current-obsession", name: "Current obsession", page: "/about", desc: "The track you're listening to now" },
                  { id: "playlist-grid", name: "Playlists", page: "/about", desc: "Playlist links from the Google sheet" },
                ],
              },
              {
                category: "Projects & Art",
                sections: [
                  { id: "about-belial", name: "About Belial", page: "/art/projects", desc: "The Belial coin and what the name means" },
                  { id: "project-list", name: "Projects", page: "/art/projects", desc: "Project cards linking to the case studies" },
                  { id: "design-gallery", name: "Design gallery", page: "/art/design", desc: "Graphic design and branding" },
                  { id: "art-gallery", name: "Art gallery", page: "/art/illustration", desc: "Illustrations and paintings" },
                  { id: "threed-gallery", name: "3D gallery", page: "/art/3d", desc: "3D renders" },
                ],
              },
              {
                category: "Contact & Gallery",
                sections: [
                  { id: "postal-inquiry", name: "Inquiry form", page: "/contact", desc: "Four-step letter, sent through EmailJS" },
                  { id: "copyable-inquiry", name: "Copyable inquiry", page: "/contact", desc: "Message template with a copy button. The contact page doesn't render it at the moment" },
                  { id: "contact-socials", name: "Social links", page: "/contact", desc: "Social channels and the studio map" },
                  { id: "blog-list", name: "Stories", page: "/gallery?view=stories", desc: "Postcard grid and map" },
                  { id: "hero-camera-burst", name: "Camera burst", page: "/dev/sandbox", desc: "Camera animation, only in the section sandbox" },
                ],
              },
            ].map((group) => {
              const activeCount = group.sections.filter(
                (s) => (formData.sectionsVisibility?.[s.id] ?? true)
              ).length;

              return (
                <div key={group.category} className="bg-neutral-900/40 border border-neutral-800 rounded-3xl p-6 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-white">{group.category} Sections</h4>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-neutral-800 text-neutral-400 border border-neutral-700">
                        {activeCount} / {group.sections.length} active
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          const updated = { ...(formData.sectionsVisibility || FALLBACK_SECTIONS_VISIBILITY) };
                          group.sections.forEach((s) => {
                            updated[s.id] = true;
                          });
                          setFormData({ ...formData, sectionsVisibility: updated });
                        }}
                        className="text-[11px] text-neutral-400 hover:text-emerald-400 transition-colors"
                      >
                        Enable All
                      </button>
                      <span className="text-neutral-700">•</span>
                      <button
                        onClick={() => {
                          const updated = { ...(formData.sectionsVisibility || FALLBACK_SECTIONS_VISIBILITY) };
                          group.sections.forEach((s) => {
                            updated[s.id] = false;
                          });
                          setFormData({ ...formData, sectionsVisibility: updated });
                        }}
                        className="text-[11px] text-neutral-400 hover:text-rose-400 transition-colors"
                      >
                        Disable All
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {group.sections.map((sec) => {
                      const isVisible = formData.sectionsVisibility?.[sec.id] ?? true;

                      return (
                        <div
                          key={sec.id}
                          className={`p-4 rounded-2xl border transition-all flex flex-col justify-between gap-3 ${
                            isVisible
                              ? "bg-neutral-950 border-neutral-800 hover:border-neutral-700"
                              : "bg-neutral-950/40 border-neutral-850 opacity-60 hover:opacity-100"
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-1.5">
                              <h5 className="text-xs font-bold text-white truncate">{sec.name}</h5>
                              <span
                                className={`text-[9px] px-1.5 py-0.5 rounded border ${
                                  isVisible
                                    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                                    : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                                }`}
                              >
                                {isVisible ? "Visible" : "Hidden"}
                              </span>
                            </div>
                            <p className="text-[11px] text-neutral-400 line-clamp-2 leading-relaxed mb-2">
                              {sec.desc}
                            </p>
                          </div>

                          <div className="pt-2 border-t border-neutral-800/80 flex items-center justify-between gap-2">
                            <Link
                              to={`/dev/sandbox?section=${sec.id}`}
                              className="text-[10px] text-neutral-400 hover:text-amber-400 flex items-center gap-1 transition-colors"
                              title="Preview in the section sandbox"
                            >
                              <ExternalLink className="w-3 h-3" /> Sandbox
                            </Link>

                            <label className="flex items-center gap-2 cursor-pointer select-none">
                              <span className="text-[11px] text-neutral-300">Show:</span>
                              <input
                                type="checkbox"
                                checked={isVisible}
                                onChange={(e) => {
                                  setFormData({
                                    ...formData,
                                    sectionsVisibility: {
                                      ...(formData.sectionsVisibility || FALLBACK_SECTIONS_VISIBILITY),
                                      [sec.id]: e.target.checked,
                                    },
                                  });
                                }}
                                className="w-4 h-4 rounded accent-amber-500 cursor-pointer"
                              />
                            </label>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Tab 6: Pricing & Calculator Controls */}
        {activeTab === "pricing" && (
          <div className="space-y-6">
            {/* Sub-tab switcher */}
            <div className="flex items-center justify-between p-2 bg-neutral-900/60 border border-neutral-800 rounded-2xl">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPricingSubTab("calculator")}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                    pricingSubTab === "calculator"
                      ? "bg-amber-500 text-neutral-950 shadow-md"
                      : "text-neutral-400 hover:text-white"
                  }`}
                >
                  <Calculator className="w-3.5 h-3.5" />
                  Interactive Calculator Rates
                </button>
                <button
                  type="button"
                  onClick={() => setPricingSubTab("packages")}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                    pricingSubTab === "packages"
                      ? "bg-rose-500 text-white shadow-md"
                      : "text-neutral-400 hover:text-white"
                  }`}
                >
                  <DollarSign className="w-3.5 h-3.5" />
                  Curated Packages Overrides
                </button>
              </div>

              <a
                href="/services#calculator"
                target="_blank"
                rel="noreferrer"
                className="hidden sm:inline-flex items-center gap-1.5 text-xs text-amber-400 hover:text-amber-300 font-medium px-3 py-1.5 rounded-lg hover:bg-amber-500/10 transition-colors"
              >
                <span>View Live Calculator</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Sub-tab 1: Interactive Calculator */}
            {pricingSubTab === "calculator" && (
              <div className="space-y-6">
                {/* 1. Service Types Configuration */}
                <div className="bg-neutral-900/40 border border-neutral-800 rounded-3xl p-6 space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-neutral-800">
                    <div>
                      <h3 className="text-sm font-bold flex items-center gap-2 text-white">
                        <Clock className="w-4 h-4 text-amber-400" />
                        1. Session Types Base & Hourly/Photo Rates
                      </h3>
                      <p className="text-xs text-neutral-400 mt-1">
                        One row per package. The base price, hours and photos here are what the Featured section, package cards, calculator and inquiry show.
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        if (confirm("Reset all calculator rates back to factory defaults?")) {
                          setFormData({
                            ...formData,
                            calculatorConfig: {
                              ...FALLBACK_CALCULATOR_CONFIG,
                              serviceTypes: packageRateRows(undefined),
                            },
                          });
                          toast.info("Calculator reset to defaults. Click Save changes to keep them.");
                        }
                      }}
                      className="border-neutral-800 text-xs text-neutral-400 hover:text-white shrink-0 gap-1.5"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Reset Calculator
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 gap-6">
                    {(
                      formData.calculatorConfig?.serviceTypes ||
                      FALLBACK_CALCULATOR_CONFIG.serviceTypes
                    ).map((service, index) => {
                      const pkg = CLIENT_SHOWCASE_CATEGORIES.find((c) => c.id === service.id);
                      const info = SERVICE_INFO[service.id] || {
                        label: pkg?.title || service.id,
                        desc: "",
                      };
                      return (
                        <div
                          key={service.id}
                          className="p-5 bg-neutral-950 border border-neutral-800 rounded-2xl space-y-4"
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                                {info.label}
                              </h4>
                              {info.desc && (
                                <p className="text-xs text-neutral-500 mt-0.5">
                                  {info.desc}
                                </p>
                              )}
                            </div>
                            <span className="text-[10px] px-2 py-0.5 rounded bg-neutral-900 border border-neutral-800 text-neutral-400 uppercase">
                              ID: {service.id}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                            <div>
                              <label className="text-neutral-400 block mb-1">Base Duration (hours)</label>
                              <Input
                                type="number"
                                step="0.5"
                                value={service.baseHours}
                                onChange={(e) => {
                                  const updated = [
                                    ...(formData.calculatorConfig?.serviceTypes ||
                                      FALLBACK_CALCULATOR_CONFIG.serviceTypes),
                                  ];
                                  updated[index] = {
                                    ...service,
                                    baseHours: Number(e.target.value),
                                  };
                                  setFormData({
                                    ...formData,
                                    calculatorConfig: {
                                      locations:
                                        formData.calculatorConfig?.locations ||
                                        FALLBACK_CALCULATOR_CONFIG.locations,
                                      addons:
                                        formData.calculatorConfig?.addons ||
                                        FALLBACK_CALCULATOR_CONFIG.addons,
                                      serviceTypes: updated,
                                    },
                                  });
                                }}
                                className="bg-neutral-900 border-neutral-800 text-xs h-8"
                              />
                            </div>

                            <div>
                              <label className="text-neutral-400 block mb-1">Base Photos (count)</label>
                              <Input
                                type="number"
                                step="1"
                                value={service.basePhotos}
                                onChange={(e) => {
                                  const updated = [
                                    ...(formData.calculatorConfig?.serviceTypes ||
                                      FALLBACK_CALCULATOR_CONFIG.serviceTypes),
                                  ];
                                  updated[index] = {
                                    ...service,
                                    basePhotos: Number(e.target.value),
                                  };
                                  setFormData({
                                    ...formData,
                                    calculatorConfig: {
                                      locations:
                                        formData.calculatorConfig?.locations ||
                                        FALLBACK_CALCULATOR_CONFIG.locations,
                                      addons:
                                        formData.calculatorConfig?.addons ||
                                        FALLBACK_CALCULATOR_CONFIG.addons,
                                      serviceTypes: updated,
                                    },
                                  });
                                }}
                                className="bg-neutral-900 border-neutral-800 text-xs h-8"
                              />
                            </div>

                            <div>
                              <label className="text-neutral-400 block mb-1">Base Price (PLN)</label>
                              <Input
                                type="number"
                                value={service.basePricePLN}
                                onChange={(e) => {
                                  const updated = [
                                    ...(formData.calculatorConfig?.serviceTypes ||
                                      FALLBACK_CALCULATOR_CONFIG.serviceTypes),
                                  ];
                                  updated[index] = {
                                    ...service,
                                    basePricePLN: Number(e.target.value),
                                  };
                                  setFormData({
                                    ...formData,
                                    calculatorConfig: {
                                      locations:
                                        formData.calculatorConfig?.locations ||
                                        FALLBACK_CALCULATOR_CONFIG.locations,
                                      addons:
                                        formData.calculatorConfig?.addons ||
                                        FALLBACK_CALCULATOR_CONFIG.addons,
                                      serviceTypes: updated,
                                    },
                                  });
                                }}
                                className="bg-neutral-900 border-neutral-800 text-xs h-8"
                              />
                            </div>

                            <div>
                              <label className="text-neutral-400 block mb-1">Base Price (EUR)</label>
                              <Input
                                type="number"
                                value={service.basePriceEUR}
                                onChange={(e) => {
                                  const updated = [
                                    ...(formData.calculatorConfig?.serviceTypes ||
                                      FALLBACK_CALCULATOR_CONFIG.serviceTypes),
                                  ];
                                  updated[index] = {
                                    ...service,
                                    basePriceEUR: Number(e.target.value),
                                  };
                                  setFormData({
                                    ...formData,
                                    calculatorConfig: {
                                      locations:
                                        formData.calculatorConfig?.locations ||
                                        FALLBACK_CALCULATOR_CONFIG.locations,
                                      addons:
                                        formData.calculatorConfig?.addons ||
                                        FALLBACK_CALCULATOR_CONFIG.addons,
                                      serviceTypes: updated,
                                    },
                                  });
                                }}
                                className="bg-neutral-900 border-neutral-800 text-xs h-8"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-3 border-t border-neutral-800/80">
                            <div>
                              <label className="text-neutral-400 block mb-1">Extra Hour (PLN)</label>
                              <Input
                                type="number"
                                value={service.hourlyRatePLN}
                                onChange={(e) => {
                                  const updated = [
                                    ...(formData.calculatorConfig?.serviceTypes ||
                                      FALLBACK_CALCULATOR_CONFIG.serviceTypes),
                                  ];
                                  updated[index] = {
                                    ...service,
                                    hourlyRatePLN: Number(e.target.value),
                                  };
                                  setFormData({
                                    ...formData,
                                    calculatorConfig: {
                                      locations:
                                        formData.calculatorConfig?.locations ||
                                        FALLBACK_CALCULATOR_CONFIG.locations,
                                      addons:
                                        formData.calculatorConfig?.addons ||
                                        FALLBACK_CALCULATOR_CONFIG.addons,
                                      serviceTypes: updated,
                                    },
                                  });
                                }}
                                className="bg-neutral-900 border-neutral-800 text-xs h-8"
                              />
                            </div>

                            <div>
                              <label className="text-neutral-400 block mb-1">Extra Hour (EUR)</label>
                              <Input
                                type="number"
                                value={service.hourlyRateEUR}
                                onChange={(e) => {
                                  const updated = [
                                    ...(formData.calculatorConfig?.serviceTypes ||
                                      FALLBACK_CALCULATOR_CONFIG.serviceTypes),
                                  ];
                                  updated[index] = {
                                    ...service,
                                    hourlyRateEUR: Number(e.target.value),
                                  };
                                  setFormData({
                                    ...formData,
                                    calculatorConfig: {
                                      locations:
                                        formData.calculatorConfig?.locations ||
                                        FALLBACK_CALCULATOR_CONFIG.locations,
                                      addons:
                                        formData.calculatorConfig?.addons ||
                                        FALLBACK_CALCULATOR_CONFIG.addons,
                                      serviceTypes: updated,
                                    },
                                  });
                                }}
                                className="bg-neutral-900 border-neutral-800 text-xs h-8"
                              />
                            </div>

                            <div>
                              <label className="text-neutral-400 block mb-1">Extra Photo (PLN)</label>
                              <Input
                                type="number"
                                value={service.photoRatePLN}
                                onChange={(e) => {
                                  const updated = [
                                    ...(formData.calculatorConfig?.serviceTypes ||
                                      FALLBACK_CALCULATOR_CONFIG.serviceTypes),
                                  ];
                                  updated[index] = {
                                    ...service,
                                    photoRatePLN: Number(e.target.value),
                                  };
                                  setFormData({
                                    ...formData,
                                    calculatorConfig: {
                                      locations:
                                        formData.calculatorConfig?.locations ||
                                        FALLBACK_CALCULATOR_CONFIG.locations,
                                      addons:
                                        formData.calculatorConfig?.addons ||
                                        FALLBACK_CALCULATOR_CONFIG.addons,
                                      serviceTypes: updated,
                                    },
                                  });
                                }}
                                className="bg-neutral-900 border-neutral-800 text-xs h-8"
                              />
                            </div>

                            <div>
                              <label className="text-neutral-400 block mb-1">Extra Photo (EUR)</label>
                              <Input
                                type="number"
                                step="0.5"
                                value={service.photoRateEUR}
                                onChange={(e) => {
                                  const updated = [
                                    ...(formData.calculatorConfig?.serviceTypes ||
                                      FALLBACK_CALCULATOR_CONFIG.serviceTypes),
                                  ];
                                  updated[index] = {
                                    ...service,
                                    photoRateEUR: Number(e.target.value),
                                  };
                                  setFormData({
                                    ...formData,
                                    calculatorConfig: {
                                      locations:
                                        formData.calculatorConfig?.locations ||
                                        FALLBACK_CALCULATOR_CONFIG.locations,
                                      addons:
                                        formData.calculatorConfig?.addons ||
                                        FALLBACK_CALCULATOR_CONFIG.addons,
                                      serviceTypes: updated,
                                    },
                                  });
                                }}
                                className="bg-neutral-900 border-neutral-800 text-xs h-8"
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Location & Studio Fees */}
                <div className="bg-neutral-900/40 border border-neutral-800 rounded-3xl p-6 space-y-4">
                  <div className="pb-3 border-b border-neutral-800">
                    <h3 className="text-sm font-bold flex items-center gap-2 text-white">
                      <MapPin className="w-4 h-4 text-emerald-400" />
                      2. Studio & Travel Surcharges
                    </h3>
                    <p className="text-xs text-neutral-400 mt-1">
                      Set additional venue fees or travel costs (set 0 for included).
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {(
                      formData.calculatorConfig?.locations ||
                      FALLBACK_CALCULATOR_CONFIG.locations
                    ).map((loc, index) => {
                      const label = LOCATION_INFO[loc.id] || loc.id;
                      return (
                        <div
                          key={loc.id}
                          className="p-4 bg-neutral-950 border border-neutral-800 rounded-2xl space-y-3"
                        >
                          <div className="text-xs font-semibold text-white">
                            {label}
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div>
                              <label className="text-[11px] text-neutral-400 block mb-1">
                                Fee (PLN)
                              </label>
                              <Input
                                type="number"
                                value={loc.feePLN}
                                onChange={(e) => {
                                  const updated = [
                                    ...(formData.calculatorConfig?.locations ||
                                      FALLBACK_CALCULATOR_CONFIG.locations),
                                  ];
                                  updated[index] = {
                                    ...loc,
                                    feePLN: Number(e.target.value),
                                  };
                                  setFormData({
                                    ...formData,
                                    calculatorConfig: {
                                      serviceTypes:
                                        formData.calculatorConfig?.serviceTypes ||
                                        FALLBACK_CALCULATOR_CONFIG.serviceTypes,
                                      addons:
                                        formData.calculatorConfig?.addons ||
                                        FALLBACK_CALCULATOR_CONFIG.addons,
                                      locations: updated,
                                    },
                                  });
                                }}
                                className="bg-neutral-900 border-neutral-800 text-xs h-8"
                              />
                            </div>
                            <div>
                              <label className="text-[11px] text-neutral-400 block mb-1">
                                Fee (EUR)
                              </label>
                              <Input
                                type="number"
                                value={loc.feeEUR}
                                onChange={(e) => {
                                  const updated = [
                                    ...(formData.calculatorConfig?.locations ||
                                      FALLBACK_CALCULATOR_CONFIG.locations),
                                  ];
                                  updated[index] = {
                                    ...loc,
                                    feeEUR: Number(e.target.value),
                                  };
                                  setFormData({
                                    ...formData,
                                    calculatorConfig: {
                                      serviceTypes:
                                        formData.calculatorConfig?.serviceTypes ||
                                        FALLBACK_CALCULATOR_CONFIG.serviceTypes,
                                      addons:
                                        formData.calculatorConfig?.addons ||
                                        FALLBACK_CALCULATOR_CONFIG.addons,
                                      locations: updated,
                                    },
                                  });
                                }}
                                className="bg-neutral-900 border-neutral-800 text-xs h-8"
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 3. Addon Enhancements */}
                <div className="bg-neutral-900/40 border border-neutral-800 rounded-3xl p-6 space-y-4">
                  <div className="pb-3 border-b border-neutral-800">
                    <h3 className="text-sm font-bold flex items-center gap-2 text-white">
                      <Sparkles className="w-4 h-4 text-purple-400" />
                      3. Optional Add-ons & Equipment Enhancements
                    </h3>
                    <p className="text-xs text-neutral-400 mt-1">
                      Toggle addon availability and update pricing in PLN and EUR.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {(
                      formData.calculatorConfig?.addons ||
                      FALLBACK_CALCULATOR_CONFIG.addons
                    ).map((addon, index) => {
                      const label = ADDON_INFO[addon.id] || addon.id;
                      const isActive = addon.isActive ?? true;
                      return (
                        <div
                          key={addon.id}
                          className={`p-4 bg-neutral-950 border rounded-2xl space-y-3 transition-colors ${
                            isActive
                              ? "border-neutral-800"
                              : "border-neutral-900 opacity-60"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-white leading-tight">
                              {label}
                            </span>
                            <label className="flex items-center gap-1.5 text-[11px] text-neutral-400 shrink-0 cursor-pointer">
                              <span>Active:</span>
                              <input
                                type="checkbox"
                                checked={isActive}
                                onChange={(e) => {
                                  const updated = [
                                    ...(formData.calculatorConfig?.addons ||
                                      FALLBACK_CALCULATOR_CONFIG.addons),
                                  ];
                                  updated[index] = {
                                    ...addon,
                                    isActive: e.target.checked,
                                  };
                                  setFormData({
                                    ...formData,
                                    calculatorConfig: {
                                      serviceTypes:
                                        formData.calculatorConfig?.serviceTypes ||
                                        FALLBACK_CALCULATOR_CONFIG.serviceTypes,
                                      locations:
                                        formData.calculatorConfig?.locations ||
                                        FALLBACK_CALCULATOR_CONFIG.locations,
                                      addons: updated,
                                    },
                                  });
                                }}
                                className="w-3.5 h-3.5 rounded accent-amber-500 cursor-pointer"
                              />
                            </label>
                          </div>

                          <div className="grid grid-cols-2 gap-3 text-xs">
                            <div>
                              <label className="text-[11px] text-neutral-400 block mb-1">
                                Price (PLN)
                              </label>
                              <Input
                                type="number"
                                value={addon.pricePLN}
                                onChange={(e) => {
                                  const updated = [
                                    ...(formData.calculatorConfig?.addons ||
                                      FALLBACK_CALCULATOR_CONFIG.addons),
                                  ];
                                  updated[index] = {
                                    ...addon,
                                    pricePLN: Number(e.target.value),
                                  };
                                  setFormData({
                                    ...formData,
                                    calculatorConfig: {
                                      serviceTypes:
                                        formData.calculatorConfig?.serviceTypes ||
                                        FALLBACK_CALCULATOR_CONFIG.serviceTypes,
                                      locations:
                                        formData.calculatorConfig?.locations ||
                                        FALLBACK_CALCULATOR_CONFIG.locations,
                                      addons: updated,
                                    },
                                  });
                                }}
                                className="bg-neutral-900 border-neutral-800 text-xs h-8"
                              />
                            </div>
                            <div>
                              <label className="text-[11px] text-neutral-400 block mb-1">
                                Price (EUR)
                              </label>
                              <Input
                                type="number"
                                value={addon.priceEUR}
                                onChange={(e) => {
                                  const updated = [
                                    ...(formData.calculatorConfig?.addons ||
                                      FALLBACK_CALCULATOR_CONFIG.addons),
                                  ];
                                  updated[index] = {
                                    ...addon,
                                    priceEUR: Number(e.target.value),
                                  };
                                  setFormData({
                                    ...formData,
                                    calculatorConfig: {
                                      serviceTypes:
                                        formData.calculatorConfig?.serviceTypes ||
                                        FALLBACK_CALCULATOR_CONFIG.serviceTypes,
                                      locations:
                                        formData.calculatorConfig?.locations ||
                                        FALLBACK_CALCULATOR_CONFIG.locations,
                                      addons: updated,
                                    },
                                  });
                                }}
                                className="bg-neutral-900 border-neutral-800 text-xs h-8"
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Sub-tab 2: Curated Packages Overrides */}
            {pricingSubTab === "packages" && (
              <div className="bg-neutral-900/40 border border-neutral-800 rounded-3xl p-6 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-neutral-800 gap-3">
                  <div>
                    <h3 className="text-sm font-bold flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-rose-400" /> Package turnaround times
                    </h3>
                    <p className="text-xs text-neutral-400 mt-1">
                      Turnaround days replace the "days" in each package's highlights. Prices are set per package in the calculator tab.
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const defaults = [
                          { id: "portraits", title: "Portraits & Personal Photos", pricePLN: 500, turnaroundDays: 7, isActive: true },
                          { id: "sessions", title: "Birthdays & Special Occasions", pricePLN: 700, turnaroundDays: 5, isActive: true },
                          { id: "events", title: "Corporate & Cultural Events", pricePLN: 1400, turnaroundDays: 2, isActive: true },
                          { id: "weddings", title: "Weddings & Celebrations", pricePLN: 1400, turnaroundDays: 14, isActive: true },
                        ];
                        setFormData({ ...formData, pricingOverrides: defaults });
                        toast.info("Curated package rates reset to Featured Section defaults. Click 'Save Changes' to apply.");
                      }}
                      className="h-8 text-xs bg-neutral-900/90 border-neutral-700 text-neutral-300 hover:text-white hover:bg-neutral-800 gap-1.5"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
                      Sync to Featured Section
                    </Button>
                    <span className="text-xs text-neutral-400">Live PLN Currency</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(formData.pricingOverrides || []).map((pkg, index) => (
                    <div key={pkg.id} className="p-4 bg-neutral-950 border border-neutral-800 rounded-2xl space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="text-xs font-bold text-white">{pkg.title}</h4>
                          <span className="text-[10px] text-neutral-500 uppercase tracking-wider">
                            ID: {pkg.id}
                          </span>
                        </div>
                        <label className="flex items-center gap-1.5 text-[11px] text-neutral-400">
                          <span>Active:</span>
                          <input
                            type="checkbox"
                            checked={pkg.isActive}
                            onChange={(e) => {
                              const updated = [...(formData.pricingOverrides || [])];
                              updated[index] = { ...pkg, isActive: e.target.checked };
                              setFormData({ ...formData, pricingOverrides: updated });
                            }}
                            className="w-3.5 h-3.5 rounded accent-rose-500"
                          />
                        </label>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-[11px] text-neutral-400 block mb-1">Turnaround (Days)</label>
                          <Input
                            type="number"
                            value={pkg.turnaroundDays || 5}
                            onChange={(e) => {
                              const updated = [...(formData.pricingOverrides || [])];
                              updated[index] = {
                                ...pkg,
                                turnaroundDays: Number(e.target.value),
                              };
                              setFormData({ ...formData, pricingOverrides: updated });
                            }}
                            className="bg-neutral-900 border-neutral-800 text-xs h-8"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 8: Art page banners */}
        {activeTab === "art" && (
          <ArtBannerSettings
            value={formData.artBanners}
            onChange={(artBanners) => setFormData({ ...formData, artBanners })}
            visibility={formData.sectionsVisibility}
            onVisibilityChange={(key, visible) =>
              setFormData({
                ...formData,
                sectionsVisibility: { ...formData.sectionsVisibility, [key]: visible },
              })
            }
          />
        )}

        {/* Tab 7: Zen Garden (About page sakura) */}
        {activeTab === "zen" && (
          <ZenGardenSettings
            value={formData.zenGarden}
            onChange={(zenGarden) => setFormData({ ...formData, zenGarden })}
          />
        )}
      </div>
    </div>
  );
}
