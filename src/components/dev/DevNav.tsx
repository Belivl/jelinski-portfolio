import { Link, useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import {
  Layers,
  Sliders,
  Camera,
  LayoutDashboard,
  ShieldCheck,
  Database,
  Flower2,
  FileText,
  Mail,
  ArrowLeft,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export interface DevToolItem {
  title: string;
  shortTitle: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  path: string;
  color: string;
  bg: string;
}

export const DEV_TOOLS: DevToolItem[] = [
  { title: "Card collection", shortTitle: "Cards", description: "Edit the card binder and wishlist", icon: Layers, path: "/dev/cards", color: "text-amber-300", bg: "bg-amber-400/10" },
  { title: "Section sandbox", shortTitle: "Sandbox", description: "Preview website sections one at a time", icon: Layers, path: "/dev/sandbox", color: "text-amber-400", bg: "bg-amber-400/10" },
  { title: "Site settings", shortTitle: "Site settings", description: "Banner, vacation mode, features, pricing and music", icon: Sliders, path: "/dev/site-settings", color: "text-amber-400", bg: "bg-amber-400/10" },
  { title: "Photo manager", shortTitle: "Photos", description: "Edit portfolio photos, metadata and tags", icon: Camera, path: "/dev/photo-manager", color: "text-blue-400", bg: "bg-blue-400/10" },
  { title: "Photo sets", shortTitle: "Photo sets", description: "Edit the hero, loading, featured and CTA photo sets", icon: LayoutDashboard, path: "/dev/image-position", color: "text-purple-400", bg: "bg-purple-400/10" },
  { title: "Security tests", shortTitle: "Security tests", description: "Send spam requests to check the Convex rate limits", icon: ShieldCheck, path: "/dev/security-test", color: "text-emerald-400", bg: "bg-emerald-400/10" },
  { title: "Database tools", shortTitle: "Database", description: "Moderate comments and remove test visitors", icon: Database, path: "/dev/db-tools", color: "text-rose-400", bg: "bg-rose-400/10" },
  { title: "Sakura lab", shortTitle: "Sakura lab", description: "Tune the falling petals: physics, wind and collisions", icon: Flower2, path: "/dev/sakura", color: "text-pink-400", bg: "bg-pink-400/10" },
  { title: "Paper shader", shortTitle: "Paper shader", description: "Tune paper grain, fibers and creases, and export WebP files", icon: FileText, path: "/dev/paper-shader", color: "text-amber-300", bg: "bg-amber-400/10" },
  { title: "Origami lab", shortTitle: "Origami lab", description: "Inspect the 3D origami envelope fold", icon: Mail, path: "/dev/origami", color: "text-amber-400", bg: "bg-amber-400/10" },
  { title: "Envelope lab", shortTitle: "Envelope lab", description: "Build and animate envelopes with clip-paths", icon: Mail, path: "/dev/envelope-lab", color: "text-emerald-400", bg: "bg-emerald-400/10" },
];

/**
 * Global keyboard listener to return to the Dev Hub when pressing Escape
 * (unless focusing an editable text element).
 */
export function useDevEscapeToHub() {
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        const target = e.target as HTMLElement | null;
        if (
          target &&
          (target.tagName === "INPUT" ||
            target.tagName === "TEXTAREA" ||
            target.isContentEditable ||
            target.getAttribute("role") === "textbox")
        ) {
          return;
        }
        navigate("/admin");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [navigate]);
}

/**
 * Standardized Back to Hub button.
 */
export function DevBackToHub({ className }: { className?: string }) {
  return (
    <Link
      to="/admin"
      title="Back to dev tools (Esc)"
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-neutral-300 hover:text-white border border-white/10 text-xs transition-all group shrink-0",
        className
      )}
    >
      <ArrowLeft className="w-3.5 h-3.5 text-neutral-400 group-hover:text-amber-400 group-hover:-translate-x-0.5 transition-transform" />
      <span>Dev tools</span>
      <kbd className="hidden sm:inline-block text-[9px] text-neutral-500 bg-white/5 px-1 py-0.5 rounded border border-white/5">
        Esc
      </kbd>
    </Link>
  );
}

/**
 * Compact dropdown switcher to navigate across all dev tools.
 */
export function DevQuickSwitcher({ className }: { className?: string }) {
  const location = useLocation();
  const currentPath = location.pathname;
  const currentTool = DEV_TOOLS.find((t) => t.path === currentPath);
  const CurrentIcon = currentTool?.icon || Layers;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={cn(
            "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-neutral-300 hover:text-white border border-white/10 text-xs transition-colors shrink-0",
            className
          )}
          title="Switch dev tool"
        >
          <CurrentIcon className={cn("w-3.5 h-3.5 shrink-0", currentTool?.color || "text-amber-400")} />
          <span className="hidden sm:inline truncate max-w-[130px]">
            {currentTool?.shortTitle || "Dev tools"}
          </span>
          <ChevronDown className="w-3 h-3 text-neutral-500" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        className="w-64 bg-[#0a0a0f]/95 backdrop-blur-xl border border-white/10 text-neutral-200 p-1 shadow-2xl z-50"
      >
        {DEV_TOOLS.map((tool) => {
          const isActive = tool.path === currentPath;
          return (
            <DropdownMenuItem key={tool.path} asChild>
              <Link
                to={tool.path}
                className={cn(
                  "flex items-center gap-2.5 px-2.5 py-2 rounded-md text-xs transition-colors cursor-pointer",
                  isActive
                    ? "bg-amber-500/15 text-amber-300 font-medium"
                    : "text-neutral-300 hover:bg-white/5 hover:text-white"
                )}
              >
                <span className="flex-1 truncate">{tool.shortTitle}</span>
                {isActive && <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />}
              </Link>
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * Standard top header bar for document-style dev pages.
 */
export function DevPageHeader({
  title,
  icon: Icon,
  actions,
  className,
}: {
  title: string;
  icon?: React.ComponentType<{ className?: string }>;
  actions?: React.ReactNode;
  className?: string;
}) {
  useDevEscapeToHub();

  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-8 border-b border-white/10",
        className
      )}
    >
      <div className="flex items-center gap-3 flex-wrap">
        <DevBackToHub />
        <DevQuickSwitcher />
        <div className="h-4 w-px bg-white/10 hidden sm:block" />
        <div className="flex items-center gap-2">
          {Icon && (
            <span className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Icon className="w-4 h-4" />
            </span>
          )}
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            {title}
          </h1>
        </div>
      </div>

      {actions && <div className="flex items-center gap-2.5 shrink-0">{actions}</div>}
    </div>
  );
}
