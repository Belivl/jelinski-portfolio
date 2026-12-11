import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowRight,
  BookImage,
  Mail,
  Menu,
  Palette,
  CircleDollarSign,
  User,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { track } from "@/lib/analytics";
import { useLanguage } from "@/lib/LanguageContext";
import { GoldButton } from "@/components/ui/GoldButton";
import { BroadcastBanner } from "@/components/layout/BroadcastBanner";
import KeyCapButton, { KeyCapSocket } from "../ui/KeyCapButton";

// Repeating 40px film sprocket perforation mask (punches transparent holes through background color)
const PERF_MASK_SVG = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='36' viewBox='0 0 40 36'%3E%3Cpath fill-rule='evenodd' fill='black' d='M0,0 H40 V36 H0 Z M16,8 H24 A4,4 0 0,1 28,12 V24 A4,4 0 0,1 24,28 H16 A4,4 0 0,1 12,24 V12 A4,4 0 0,1 16,8 Z'/%3E%3C/svg%3E`;

// Light mode version of the overlay: dark rims and ridge on the white rail
const PERF_OVERLAY_SVG_LIGHT = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='36' viewBox='0 0 40 36'%3E%3Crect x='12' y='8' width='16' height='20' rx='4' fill='none' stroke='rgba(0,0,0,0.16)' stroke-width='1'/%3E%3Cline x1='14' y1='28' x2='26' y2='28' stroke='rgba(0,0,0,0.22)' stroke-width='1.5' stroke-linecap='round'/%3E%3C/svg%3E`;

// Repeating 40px film sprocket rim border and bottom ridge highlight
const PERF_OVERLAY_SVG = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='36' viewBox='0 0 40 36'%3E%3Crect x='12' y='8' width='16' height='20' rx='4' fill='none' stroke='rgba(255,255,255,0.14)' stroke-width='1'/%3E%3Cline x1='14' y1='28' x2='26' y2='28' stroke='rgba(255,255,255,0.24)' stroke-width='1.5' stroke-linecap='round'/%3E%3C/svg%3E`;

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const { t } = useLanguage();
  const isArtPage =
    location.pathname === "/art" ||
    location.pathname.startsWith("/art/") ||
    location.pathname.startsWith("/projects");

  const navLinks = [
    { name: t.nav.gallery, path: "/gallery", icon: BookImage },
    { name: t.nav.services, path: "/services", icon: CircleDollarSign },
    { name: t.nav.about, path: "/about", icon: User },
    { name: t.nav.art, path: "/art", icon: Palette },
    { name: t.nav.contact, path: "/contact", icon: Mail },
  ];

  return (
    <header className="top-0 right-0 left-0 z-50 sticky w-full">
      <BroadcastBanner />
      <nav
        className={cn(
          "relative bg-(--plastic-bg) plastic-texture shadow-[0_10px_30px_rgba(60,45,30,0.12)] dark:shadow-[0_10px_30px_rgba(0,0,0,0.5)] py-3.5 border-(--plastic-border) border-b w-full transition-all duration-300",
        )}
      >
        <div className="relative flex justify-between items-center mx-auto px-6 container">
          <Link
            to="/"
            className="group flex items-center gap-2 font-bold text-2xl tracking-tighter active:scale-97 transition-transform"
          >
            <div
              className={cn(
                "flex items-center gap-2.5 text-black dark:text-white uppercase transition-colors duration-300",
              )}
            >
              <img
                src="/jeli_logo.svg"
                alt="Jelinski Photo"
                className="place-self-start drop-shadow-sm w-7 h-7 object-contain invert dark:invert-0 transition-transform duration-300"
              />
              <span className="font-sato uppercase text-xl font-black hover:dark:text-neutral-300 group-hover:underline underline-offset-2  tracking-tight transition-all duration-300 ease-out">
                {t.hero.name}
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-4 lg:gap-6">
            <KeyCapSocket role="navigation" aria-label="Main" className="gap-1">
              {navLinks.map((link) => {
                const isCurrent = location.pathname === link.path;
                const isActive =
                  isCurrent ||
                  (link.path === "/art" &&
                    (location.pathname.startsWith("/art/") ||
                      location.pathname.startsWith("/projects")));

                return (
                  <KeyCapButton
                    key={link.path}
                    to={link.path}
                    size="md"
                    withSocket={false}
                    active={isActive}
                    aria-current={isActive ? "page" : undefined}
                    // Exact current page: key stays locked down, no re-click
                    aria-disabled={isCurrent || undefined}
                    tabIndex={isCurrent ? -1 : undefined}
                    disableSound={isCurrent}
                    className={cn(isCurrent && "pointer-events-none")}
                    trackEvent="nav-click"
                    trackData={{ to: link.path }}
                  >
                    {/* Icons only from xl: below that the links already crowd the logo */}
                    <link.icon
                      aria-hidden="true"
                      className="mr-1.5 hidden size-3.5 shrink-0 xl:block"
                    />
                    <span className="font-bold">{link.name}</span>
                  </KeyCapButton>
                );
              })}
            </KeyCapSocket>

            {/* Direct Booking CTA */}
            <KeyCapButton
              size="md"
              variant="gold"
              to="/contact"
              trackEvent="cta-book"
              trackData={{ section: "navbar" }}
            >
              {t.nav.book}
              <ArrowRight className="w-5 h-5 text-gray-900 stroke-3 ml-1 group-hover:-rotate-45 transition-transform duration-300" />
            </KeyCapButton>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center gap-4">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-1 text-foreground"
              aria-label="Toggle menu"
            >
              {isOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
              // Anchored to the nav (not the header), so it opens right under the bar and covers the
              // perforation strip; fully opaque so nothing shows through
              className="md:hidden top-full left-0 z-20 absolute flex flex-col gap-3 bg-(--plastic-bg) shadow-2xl p-6 border-(--plastic-border) border-b w-full"
            >
              {navLinks.map((link) => {
                const isActive =
                  location.pathname === link.path ||
                  (link.path === "/art" &&
                    (location.pathname.startsWith("/art/") ||
                      location.pathname.startsWith("/projects")));

                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    onClick={() => {
                      track("nav-click", { to: link.path });
                      setIsOpen(false);
                    }}
                    className={cn(
                      "flex items-center gap-3 px-4 rounded-xl min-h-11 font-medium hover:text-amber-500 text-lg transition-colors",
                      isActive
                        ? "text-amber-500 bg-amber-500/10 font-bold"
                        : "text-neutral-700 hover:bg-black/5 dark:text-neutral-300 dark:hover:bg-neutral-900/60",
                    )}
                  >
                    <link.icon aria-hidden="true" className="size-5 shrink-0" />
                    {link.name}
                  </Link>
                );
              })}

              {/* Primary CTA, last in the mobile menu */}
              <Link
                to="/contact"
                onClick={() => {
                  track("cta-book", { section: "navbar-mobile" });
                  setIsOpen(false);
                }}
                className="mt-2 w-full"
              >
                <GoldButton className="shadow-lg py-3.5 w-full font-bold text-base">
                  {t.nav.book}
                </GoldButton>
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
      {/* Filmstrip Sprocket Perforations: cut out through background color like a clip mask (hidden on art pages) */}
      <AnimatePresence initial={false}>
        {!isArtPage && (
          <motion.div
            key="filmstrip"
            initial={{ height: 0 }}
            animate={{ height: 36 }}
            exit={{ height: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full overflow-hidden shrink-0 pointer-events-none select-none"
          >
            {/* Fixed-height rail pinned to the bottom so it slides out from under the nav */}
            <div className="absolute inset-x-0 bottom-0 h-9">
              {/* Background rail with sprocket holes punched out via evenodd SVG mask */}
              <div
                // White rail in light mode, black in dark
                className="absolute inset-0 bg-white/95 dark:bg-black/95 backdrop-blur-xl"
                style={{
                  WebkitMaskImage: `url("${PERF_MASK_SVG}")`,
                  maskImage: `url("${PERF_MASK_SVG}")`,
                  WebkitMaskRepeat: "repeat-x",
                  maskRepeat: "repeat-x",
                  WebkitMaskSize: "40px 36px",
                  maskSize: "40px 36px",
                }}
              />

              {/* Sprocket hole rim borders, bottom edge highlights, and rail borders (one per theme) */}
              <div
                className="absolute inset-0 border-t border-b border-black/10 dark:hidden"
                style={{
                  backgroundImage: `url("${PERF_OVERLAY_SVG_LIGHT}")`,
                  backgroundRepeat: "repeat-x",
                  backgroundSize: "40px 36px",
                }}
              />
              <div
                className="absolute inset-0 hidden border-t border-b border-white/10 dark:block"
                style={{
                  backgroundImage: `url("${PERF_OVERLAY_SVG}")`,
                  backgroundRepeat: "repeat-x",
                  backgroundSize: "40px 36px",
                }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
