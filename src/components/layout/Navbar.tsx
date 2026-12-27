import { useEffect, useRef, useState } from "react";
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
import { useLanguage } from "@/lib/LanguageContext";
import { BroadcastBanner } from "@/components/layout/BroadcastBanner";
import { LanguageBar } from "@/components/layout/LanguageBar";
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

  // Publish the header's live height as --header-h so sticky bars below it (e.g. the gallery's
  // mobile tab bar) sit flush under it, whether or not the language bar, banner or film strip shows.
  const headerRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const root = document.documentElement;
    const ro = new ResizeObserver(() => {
      root.style.setProperty("--header-h", `${el.offsetHeight}px`);
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.removeProperty("--header-h");
    };
  }, []);

  // While the mobile menu is open: lock page scroll and close on Escape.
  useEffect(() => {
    if (!isOpen) return;
    const { body, documentElement } = document;
    const prevOverflow = body.style.overflow;
    const prevPaddingRight = body.style.paddingRight;
    // Make up for the scrollbar's width (if any) so the page doesn't shift sideways.
    const scrollbar = window.innerWidth - documentElement.clientWidth;
    body.style.overflow = "hidden";
    if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKey);

    return () => {
      body.style.overflow = prevOverflow;
      body.style.paddingRight = prevPaddingRight;
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen]);

  const navLinks = [
    { name: t.nav.gallery, path: "/gallery", icon: BookImage },
    { name: t.nav.services, path: "/services", icon: CircleDollarSign },
    { name: t.nav.about, path: "/about", icon: User },
    { name: t.nav.art, path: "/art", icon: Palette },
    { name: t.nav.contact, path: "/contact", icon: Mail },
  ];

  return (
    <header ref={headerRef} className="top-0 right-0 left-0 z-50 sticky w-full">
      {/* Mobile menu backdrop: dims the page so the open menu stands out; tapping it closes the
          menu. -z-10 keeps it under the header's own bars (the header is its stacking context)
          but over the page (the header sits at z-50). */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="mobile-menu-backdrop"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setIsOpen(false)}
            className="md:hidden fixed inset-0 -z-10 bg-black/55 dark:bg-black/70"
          />
        )}
      </AnimatePresence>
      <LanguageBar />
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
            <KeyCapButton
              size="icon"
              active={isOpen}
              onClick={() => setIsOpen(!isOpen)}
              aria-label="Toggle menu"
              aria-expanded={isOpen}
            >
              {isOpen ? (
                <X aria-hidden="true" className="size-5" />
              ) : (
                <Menu aria-hidden="true" className="size-5" />
              )}
            </KeyCapButton>
          </div>
        </div>

        {/* Mobile Nav */}
        {/* Clip box starts at the bar's bottom edge, so the panel slides out from under the bar
            instead of over it. The bottom padding leaves room for the shadow, and the box ignores
            clicks so that padding never blocks the page. */}
        <div className="md:hidden top-full left-0 z-20 absolute w-full overflow-hidden pb-12 pointer-events-none">
          <AnimatePresence>
            {isOpen && (
              <motion.div
                initial={{ y: "-100%" }}
                animate={{ y: 0 }}
                exit={{ y: "-100%" }}
                transition={{ duration: 0.32, ease: [0.32, 0.72, 0, 1] }}
                // Covers the perforation strip; fully opaque so nothing shows through
                className="flex flex-col gap-3 bg-(--plastic-bg) shadow-[0_18px_30px_-6px_rgba(60,45,30,0.35)] dark:shadow-[0_18px_30px_-6px_rgba(0,0,0,0.75)] p-4 sm:p-6 border-(--plastic-border) border-b w-full pointer-events-auto"
              >
                <KeyCapSocket
                  role="navigation"
                  aria-label="Main"
                  className="flex flex-col items-stretch gap-1.5 w-full"
                >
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
                        size="xl"
                        withSocket={false}
                        active={isActive}
                        aria-current={isActive ? "page" : undefined}
                        // Exact current page: key stays locked down, no re-click
                        aria-disabled={isCurrent || undefined}
                        tabIndex={isCurrent ? -1 : undefined}
                        disableSound={isCurrent}
                        className={cn(
                          // Taller than the xl default (h-11) for easier tapping
                          "w-full h-13",
                          isCurrent && "pointer-events-none",
                        )}
                        innerClassName="justify-start gap-3 uppercase"
                        trackEvent="nav-click"
                        trackData={{ to: link.path }}
                        onClick={() => setIsOpen(false)}
                      >
                        <link.icon
                          aria-hidden="true"
                          className="size-4 shrink-0"
                        />
                        <span className="font-bold">{link.name}</span>
                      </KeyCapButton>
                    );
                  })}
                </KeyCapSocket>

                {/* Primary CTA, last in the mobile menu */}
                <KeyCapButton
                  to="/contact"
                  size="xl"
                  variant="gold"
                  className="w-full"
                  socketClassName="flex w-full"
                  trackEvent="cta-book"
                  trackData={{ section: "navbar-mobile" }}
                  onClick={() => setIsOpen(false)}
                >
                  {t.nav.book}
                  <ArrowRight
                    aria-hidden="true"
                    className="ml-1 size-5 stroke-3 text-gray-900 transition-transform duration-300 group-hover:-rotate-45"
                  />
                </KeyCapButton>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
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
            // Desktop only: hidden on mobile
            className="hidden md:block relative w-full overflow-hidden shrink-0 pointer-events-none select-none"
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
