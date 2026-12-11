import { toast } from "sonner";

let lastToastTime = 0;

export function handlePhotoContextMenu(e: React.MouseEvent, customMessage?: string) {
  // Prevent the default browser context menu
  e.preventDefault();
  e.stopPropagation();

  const now = Date.now();
  // Throttle toasts to once every 2.5 seconds to avoid spamming
  if (now - lastToastTime > 2500) {
    lastToastTime = now;
    
    toast.info("© Michal Jelinski Photography", {
      description:
        customMessage ||
        "All images are protected by copyright. For licensing, prints, or commissions, please visit the contact page.",
      duration: 3500,
    });
  }
}
