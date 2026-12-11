import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"


export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function cleanIKUrl(url: string | undefined): string {
  if (!url) return "";
  const cleaned = url.replace("https://ik.imagekit.io/j3l1n5k1/", "");
  return cleaned.split("?")[0];
}

// Helper to normalize URLs for reliable matching
export const normalizeUrl = (url: string) => {
  if (!url) return "";
  
  let path = url;
  try {
    const u = new URL(url);
    path = u.pathname;
  } catch {
    path = url.split("?")[0];
  }

  // Remove ImageKit bucket/ID prefix if present in the path
  const ikPrefix = "/j3l1n5k1/";
  if (path.startsWith(ikPrefix)) {
    path = path.substring(ikPrefix.length);
  }

  // Standardize: no leading slash, no trailing slash, no query params
  return path
    .replace(/^\//, "")
    .split("?")[0]
    .replace(/\/$/, "");
};

export function getDevImageUrl(url: string): string {
    if (!import.meta.env.DEV) return url;
    if (!url) return url;

    // If it's already a local path, return as is
    if (url.startsWith("/")) return url;

    // External non-ImageKit URLs should remain untouched
    if (url.startsWith("http://") || url.startsWith("https://")) {
        if (!url.includes("ik.imagekit.io")) {
            return url;
        }
    }

    let relPath = url;

    // If it's a full URL, attempt to extract the path
    if (url.startsWith("http")) {
        try {
            const urlObj = new URL(url);
            relPath = urlObj.pathname;
            const ikId = "/j3l1n5k1/";
            
            if (relPath.startsWith(ikId)) {
                relPath = relPath.substring(ikId.length);
            }
        } catch {
            return url;
        }
    }

    // Strip query parameters (e.g., ?updatedAt=...)
    relPath = relPath.split("?")[0];

    // Profile photos are located at /photography/profile1.avif etc.
    const profileMatch = relPath.match(/profilev?(\d+)\.avif/i);
    if (profileMatch) {
        return `/photography/profile${profileMatch[1]}.avif`;
    }

    // Only map gfx if it corresponds to downloaded folders (e.g. gfx/20xx or gfx/project)
    if (relPath.startsWith("gfx/") && !relPath.match(/^gfx\/(20\d\d|project)\//)) {
        return url;
    }

    // Prepend /photos if it's not already there and matches shared folders
    // In dev, the script downloads them to public/photos/photography/...
    if (!relPath.startsWith("/photos") && (relPath.startsWith("photography") || relPath.startsWith("gfx"))) {
        relPath = "/photos/" + relPath;
    }

    // Ensure path starts with /
    if (!relPath.startsWith("/")) {
        relPath = "/" + relPath;
    }
    
    return decodeURIComponent(relPath);
}

export function debounce<T extends (...args: any[]) => void>(
  func: T,
  wait: number,
): (...args: Parameters<T>) => void {
  let timeout: ReturnType<typeof setTimeout> | null = null;
  return function (...args: Parameters<T>) {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => {
      func(...args);
    }, wait);
  };
}

export function startViewTransition(cb: () => void) {
  if (typeof document !== "undefined" && "startViewTransition" in document) {
    try {
      const transition = (
        document as unknown as {
          startViewTransition: (fn: () => void) => {
            ready?: Promise<void>;
            finished?: Promise<void>;
            updateCallbackDone?: Promise<void>;
          };
        }
      ).startViewTransition(cb);
      transition?.ready?.catch?.(() => {});
      transition?.finished?.catch?.(() => {});
      transition?.updateCallbackDone?.catch?.(() => {});
    } catch {
      cb();
    }
  } else {
    cb();
  }
}

export function getViewTransitionName(srcOrId: string | undefined): string {
  if (!srcOrId) return "none";
  const clean = srcOrId.replace(/[^a-zA-Z0-9_-]/g, "_");
  return `vt-img-${clean}`;
}

