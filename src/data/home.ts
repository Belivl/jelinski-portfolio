import { type Photo } from "./photos";

export type HomePhotoItem = string | {
  url: string;
  objectTop?: boolean;
  objectPosition?: string;
};

const photographerImages = [
  "https://ik.imagekit.io/j3l1n5k1/photography/2023/05-21/JEL02394_wrU-VA-Mw.avif",
  "https://ik.imagekit.io/j3l1n5k1/photography/2025/04-24/JEL-01621_TcF_jjytB.avif?updatedAt=1769014578263",
  "https://ik.imagekit.io/j3l1n5k1/photography/2023/04-22/JEL00592-Edit_0LpjHoSlN.avif",
];

const designerImages = [
  "https://ik.imagekit.io/j3l1n5k1/gfx/project/fasttony/Frame1_3ypFa2THm.avif?updatedAt=1769090151530",
  "https://ik.imagekit.io/j3l1n5k1/gfx/project/woody/card/Visa2v6_43Jh2pkKX.avif?updatedAt=1769088245482",
  "https://ik.imagekit.io/j3l1n5k1/gfx/project/amandel/AmandelPackagingV6_4__fHN9eEG51.avif?updatedAt=1769087011869",
];

/**
 * Hero image transforms. Shared by the Hero component and the build-time preload in
 * index.html (src/lib/hero-preload-plugin.ts), so the preloaded URL is exactly the one <img> picks.
 * q80 is indistinguishable from q95 at this size under the scrim, at roughly half the bytes.
 */
export const HERO_DESKTOP_MIN_WIDTH = 769; // Hero treats innerWidth > 768 as desktop
export const HERO_TRANSFORMATION = {
  desktop: [{ width: 2200, quality: 80 }],
  mobile: [{ width: 900, quality: 80 }],
};

export const heroPhotos: HomePhotoItem[] = [
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2025/06-28/JEL07119_BjgCqE9dD.avif?updatedAt=1769014192475", objectPosition: "50% 50%" },
  "https://ik.imagekit.io/j3l1n5k1/photography/2025/06-28/JEL06668_AuiU0fTRj.avif?updatedAt=1769014191823",
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2025/07-26/JEL07730_VdAjKDRHt.avif?updatedAt=1769013368084", objectPosition: "50% 68%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2024/08-11/JEL-05102_7UN4WQmN8.avif?updatedAt=1769018687969", objectTop: true, objectPosition: "52% 20%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2023/04-22/JEL00592-Edit_0LpjHoSlN.avif?updatedAt=1769022051888", objectTop: true, objectPosition: "51% 20%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2023/05-21/JEL02394_wrU-VA-Mw.avif", objectTop: true, objectPosition: "51% 21%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2023/06-30/JEL05705-2_zHCdVRGXQ.avif?updatedAt=1769020788503", objectPosition: "51% 48%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2023/08-31/JEL09320_XFvnZg8Vn.avif?updatedAt=1769020623195", objectTop: true, objectPosition: "46% 36%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2022/08-28/JEL-05007_FKTrSWsAk.avif?updatedAt=1769023301028", objectPosition: "52% 78%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2022/09-24/JEL-6324-2_0NmdG4_M1i.avif?updatedAt=1769022715788", objectPosition: "49% 35%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2026/04-30/JEL09446_p6z4oTMTR.avif?updatedAt=1782918207194&tr=q-80", objectPosition: "49% 21%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2026/04-24/JEL-8596-2_u3jALd3AC.avif?updatedAt=1782918297710&tr=q-80", objectPosition: "50% 50%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2026/05-09/JEL-9905_63BRLutyK.avif?updatedAt=1782918160427&tr=q-80", objectPosition: "52% 50%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2026/06-28/JEL-00282_sxqJji2CNg.avif?updatedAt=1782919135764&tr=q-80", objectPosition: "52% 15%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2026/06-28/JEL-00208_EnkPecODmB.avif?updatedAt=1782919136016&tr=q-80", objectPosition: "50% 50%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2024/02-25/JEL-05888-2ed-soft_0HaTuw7f0.avif?updatedAt=1769020020073&tr=q-80", objectPosition: "39% 14%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2024/07-27/JEL02425_p8OlBLbIM.avif?updatedAt=1769018838507&tr=q-80", objectPosition: "53% 5%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2025/01-26/JEL-00780_wpJa5TyKm.avif?updatedAt=1769637455726&tr=q-80", objectPosition: "50% 50%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2025/05-30/JEL04890_nj002g-6BY.avif?updatedAt=1769637849089&tr=q-80", objectPosition: "51% 57%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2025/05-30/JEL04106_p1fW71PgZ.avif?updatedAt=1769637848859&tr=q-80", objectPosition: "53% 59%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2025/07-05/JEL07157-Edit_wTB4VdC0-Z.avif?updatedAt=1769013803803&tr=q-80", objectPosition: "45% 29%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2026/07-21/JEL-01605-Portra_HXfc5co85.avif?updatedAt=1784903273861&tr=q-80", objectPosition: "56% 19%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2026/07-25/JEL-02232-2_Kgyo5NnndK.avif?updatedAt=1785325710155&tr=q-80", objectPosition: "50% 50%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2023/04-22/JEL00245-Edit-2_kuaLb3MlZ.avif?updatedAt=1769022051868&tr=q-80", objectPosition: "61% 22%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2023/04-22/JEL00291-Edit_rsRvCnmLX.avif?updatedAt=1769022051876&tr=q-80", objectPosition: "50% 41%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2024/02-25/JEL-06262-soft_gjhxwmSf-.avif?updatedAt=1769020020303&tr=q-80", objectPosition: "53% 19%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2024/08-11/JEL-05112_xY2hM8Fiq.avif?updatedAt=1769018687893&tr=q-80", objectPosition: "50% 50%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2023/08-31/JEL09558_EpWVIcnA7.avif?updatedAt=1769020624079&tr=q-80", objectPosition: "58% 26%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2025/04-24/JEL-01458_HSidrJYUm.avif?updatedAt=1769014578188&tr=q-80", objectPosition: "52% 18%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2025/04-24/JEL-01427-2_wqE-3pDCs9.avif?updatedAt=1769014578352&tr=q-80", objectPosition: "57% 15%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2026/07-18/JEL-01063_f5M6cxIy7.avif?updatedAt=1787331670835&tr=q-80", objectPosition: "50% 50%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2025/01-26/JEL-00821_iwgPeGqt8d.avif?updatedAt=1769637455745&tr=q-80", objectPosition: "46% 41%" }
];

export const featuredUrls: HomePhotoItem[] = [
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2025/04-24/JEL-01621_TcF_jjytB.avif?updatedAt=1769014578263", objectTop: true, objectPosition: "33% 11%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2025/06-28/JEL07119_BjgCqE9dD.avif?updatedAt=1769014192475", objectPosition: "50% 50%" },
  "https://ik.imagekit.io/j3l1n5k1/photography/2025/06-28/JEL06668_AuiU0fTRj.avif?updatedAt=1769014191823",
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2025/07-26/JEL07730_VdAjKDRHt.avif?updatedAt=1769013368084", objectPosition: "50% 68%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2024/08-11/JEL-05102_7UN4WQmN8.avif?updatedAt=1769018687969", objectTop: true, objectPosition: "50% 34%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2024/09-21/JEL-09169_adQgL1S4P.avif?updatedAt=1769018379505", objectTop: false, objectPosition: "50% 48%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2023/04-22/JEL00592-Edit_0LpjHoSlN.avif?updatedAt=1769022051888", objectTop: true, objectPosition: "50% 10%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2023/05-21/JEL02394_wrU-VA-Mw.avif", objectTop: true, objectPosition: "50% 12%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2023/06-30/JEL05705-2_zHCdVRGXQ.avif?updatedAt=1769020788503", objectPosition: "51% 48%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2023/08-31/JEL09320_XFvnZg8Vn.avif?updatedAt=1769020623195", objectTop: true, objectPosition: "46% 36%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2022/08-28/JEL-05007_FKTrSWsAk.avif?updatedAt=1769023301028", objectPosition: "52% 78%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2022/09-24/JEL-6324-2_0NmdG4_M1i.avif?updatedAt=1769022715788", objectPosition: "49% 35%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2022/09-24/JEL-06567_75BazDTic.avif?updatedAt=1769022716333", objectPosition: "48% 41%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2026/04-30/JEL09446_p6z4oTMTR.avif?updatedAt=1782918207194&tr=q-80", objectPosition: "49% 21%" },
  "https://ik.imagekit.io/j3l1n5k1/photography/2023/random/JEL02669_Asb2eSSYxz.avif?updatedAt=1769026542726",
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2026/04-24/JEL-09286_O3o6GfrkI.avif?updatedAt=1782918298173&tr=q-80", objectPosition: "48% 49%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2026/04-24/JEL-8596-2_u3jALd3AC.avif?updatedAt=1782918297710&tr=q-80", objectPosition: "50% 50%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2026/05-09/JEL-9905_63BRLutyK.avif?updatedAt=1782918160427&tr=q-80", objectPosition: "50% 50%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2026/06-28/JEL-00282_sxqJji2CNg.avif?updatedAt=1782919135764&tr=q-80", objectPosition: "52% 15%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2026/06-28/JEL-00208_EnkPecODmB.avif?updatedAt=1782919136016&tr=q-80", objectPosition: "50% 50%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2024/02-25/JEL-05888-2ed-soft_0HaTuw7f0.avif?updatedAt=1769020020073&tr=q-80", objectPosition: "38% 31%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2024/07-27/JEL02425_p8OlBLbIM.avif?updatedAt=1769018838507&tr=q-80", objectPosition: "53% 5%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2025/01-26/JEL-00780_wpJa5TyKm.avif?updatedAt=1769637455726&tr=q-80", objectPosition: "50% 50%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2025/05-30/JEL04890_nj002g-6BY.avif?updatedAt=1769637849089&tr=q-80", objectPosition: "51% 57%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2025/05-30/JEL04106_p1fW71PgZ.avif?updatedAt=1769637848859&tr=q-80", objectPosition: "53% 59%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2025/07-05/JEL07157-Edit_wTB4VdC0-Z.avif?updatedAt=1769013803803&tr=q-80", objectPosition: "45% 29%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2026/07-21/JEL-01674_68gVkGc0sI.avif?updatedAt=1784903274168&tr=q-80", objectPosition: "51% 52%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2026/07-21/JEL-01605-Portra_HXfc5co85.avif?updatedAt=1784903273861&tr=q-80", objectPosition: "56% 19%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2026/07-25/JEL-02232-2_Kgyo5NnndK.avif?updatedAt=1785325710155&tr=q-80", objectPosition: "50% 50%" }
];

export const ctaPhotos: HomePhotoItem[] = [
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2025/04-24/JEL-01621_TcF_jjytB.avif?updatedAt=1769014578263", objectTop: true, objectPosition: "33% 11%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2025/06-28/JEL07119_BjgCqE9dD.avif?updatedAt=1769014192475", objectPosition: "50% 50%" },
  "https://ik.imagekit.io/j3l1n5k1/photography/2025/06-28/JEL06668_AuiU0fTRj.avif?updatedAt=1769014191823",
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2025/07-26/JEL07730_VdAjKDRHt.avif?updatedAt=1769013368084", objectPosition: "50% 68%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2024/08-11/JEL-05102_7UN4WQmN8.avif?updatedAt=1769018687969", objectTop: true, objectPosition: "50% 34%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2024/09-21/JEL-09169_adQgL1S4P.avif?updatedAt=1769018379505", objectTop: false, objectPosition: "50% 48%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2023/04-22/JEL00592-Edit_0LpjHoSlN.avif?updatedAt=1769022051888", objectTop: true, objectPosition: "50% 10%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2023/05-21/JEL02394_wrU-VA-Mw.avif", objectTop: true, objectPosition: "50% 12%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2023/06-30/JEL05705-2_zHCdVRGXQ.avif?updatedAt=1769020788503", objectPosition: "51% 48%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2023/08-31/JEL09320_XFvnZg8Vn.avif?updatedAt=1769020623195", objectTop: true, objectPosition: "46% 36%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2022/08-28/JEL-05007_FKTrSWsAk.avif?updatedAt=1769023301028", objectPosition: "52% 78%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2022/09-24/JEL-6324-2_0NmdG4_M1i.avif?updatedAt=1769022715788", objectPosition: "49% 35%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2022/09-24/JEL-06567_75BazDTic.avif?updatedAt=1769022716333", objectPosition: "48% 41%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2026/04-30/JEL09446_p6z4oTMTR.avif?updatedAt=1782918207194&tr=q-80", objectPosition: "49% 21%" },
  "https://ik.imagekit.io/j3l1n5k1/photography/2023/random/JEL02669_Asb2eSSYxz.avif?updatedAt=1769026542726",
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2026/04-24/JEL-09286_O3o6GfrkI.avif?updatedAt=1782918298173&tr=q-80", objectPosition: "48% 49%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2026/04-24/JEL-08920_jTRpsKgm2a.avif?updatedAt=1782918298235&tr=q-80", objectPosition: "51% 27%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2026/04-24/JEL-8596-2_u3jALd3AC.avif?updatedAt=1782918297710&tr=q-80", objectPosition: "50% 50%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2026/04-24/JEL-08988_F1SJxukhG9.avif?updatedAt=1782918298058&tr=q-80", objectPosition: "50% 19%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2026/04-24/JEL08646-Edit_ZxDCSGI5s.avif?updatedAt=1782918298166&tr=q-80", objectPosition: "51% 21%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2026/05-09/JEL-9905_63BRLutyK.avif?updatedAt=1782918160427&tr=q-80", objectPosition: "50% 50%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2026/06-28/JEL-00282_sxqJji2CNg.avif?updatedAt=1782919135764&tr=q-80", objectPosition: "52% 15%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2026/06-28/JEL-00208_EnkPecODmB.avif?updatedAt=1782919136016&tr=q-80", objectPosition: "50% 50%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2024/02-25/JEL-05888-2ed-soft_0HaTuw7f0.avif?updatedAt=1769020020073&tr=q-80", objectPosition: "38% 31%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2024/07-27/JEL02425_p8OlBLbIM.avif?updatedAt=1769018838507&tr=q-80", objectPosition: "53% 5%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2025/01-26/JEL-00780_wpJa5TyKm.avif?updatedAt=1769637455726&tr=q-80", objectPosition: "50% 50%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2025/05-30/JEL04890_nj002g-6BY.avif?updatedAt=1769637849089&tr=q-80", objectPosition: "51% 57%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2025/05-30/JEL04106_p1fW71PgZ.avif?updatedAt=1769637848859&tr=q-80", objectPosition: "53% 59%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2025/07-05/JEL07157-Edit_wTB4VdC0-Z.avif?updatedAt=1769013803803&tr=q-80", objectPosition: "45% 29%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2026/07-21/JEL-01674_68gVkGc0sI.avif?updatedAt=1784903274168&tr=q-80", objectPosition: "51% 52%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2026/07-21/JEL-01605-Portra_HXfc5co85.avif?updatedAt=1784903273861&tr=q-80", objectPosition: "56% 19%" },
  { url: "https://ik.imagekit.io/j3l1n5k1/photography/2026/07-25/JEL-02232-2_Kgyo5NnndK.avif?updatedAt=1785325710155&tr=q-80", objectPosition: "50% 50%" }
];

export interface ShowcasePhoto {
  url: string;
  title: string;
  place?: string;
  objectPosition?: string;
  blogPostId?: string;
  orientation?: "portrait" | "landscape";
}

export interface ClientShowcaseCategory {
  id: "portraits" | "sessions" | "weddings" | "events";
  badge: string;
  badgePl: string;
  title: string;
  titlePl: string;
  subtitle: string;
  subtitlePl: string;
  description: string;
  descriptionPl: string;
  highlights?: string[];
  highlightsPl?: string[];
  tags: string[];
  tagsPl: string[];
  packageId: string;
  fromPricePLN: number;
  fromPriceEUR: number;
  deliverables: string;
  deliverablesPl: string;
  galleryFilter: string;
  /** What the base price covers in the session calculator */
  calculator: { baseHours: number; basePhotos: number };
  photos: ShowcasePhoto[];
}

export const CLIENT_SHOWCASE_CATEGORIES: ClientShowcaseCategory[] = [
  {
    id: "portraits",
    badge: "Portraits",
    badgePl: "Portrety",
    title: "Portraits & Personal Photos",
    titlePl: "Portrety i Zdjęcia Osobiste",
    subtitle: "Clean, natural photos that show who you are.",
    subtitlePl: "Naturalne, dobre zdjęcia, na których wyglądasz swobodnie i profesjonalnie.",
    description:
      "Natural, effortless portraits that look like you, not a corporate stock photo.",
    descriptionPl:
      "Naturalne, swobodne portrety — bez sztywnych póz, sztuczności i korpo-sztywności.",
    highlights: [
      "1.5h relaxed session",
      "15 retouched frames",
      "Private online gallery (7 days)",
    ],
    highlightsPl: [
      "1.5h luźnej sesji",
      "15 dopracowanych kadrów",
      "Prywatna galeria online do 7 dni",
    ],
    tags: [],
    tagsPl: [],
    packageId: "portrait",
    fromPricePLN: 500,
    fromPriceEUR: 120,
    deliverables: "1.5h shoot • 15 edited photos • private online gallery",
    deliverablesPl: "Około 1.5h sesji • 15 gotowych zdjęć • prywatna galeria do pobrania",
    galleryFilter: "portrait",
    calculator: { baseHours: 1.5, basePhotos: 15 },
    photos: [
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2025/04-24/JEL-01621_TcF_jjytB.avif?updatedAt=1769014578263",
        title: "Kaja",
        place: "Studio Sopot",
        objectPosition: "33% 11%",
        blogPostId: "kaja25",
        orientation: "portrait",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2025/07-05/JEL07157-Edit_wTB4VdC0-Z.avif?updatedAt=1769013803803&tr=q-80",
        title: "Tomek",
        place: "Studio Sopot",
        objectPosition: "45% 29%",
        blogPostId: "tom25",
        orientation: "portrait",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2023/04-22/JEL00592-Edit_0LpjHoSlN.avif?updatedAt=1769022051888",
        title: "Jeziorne nimfy",
        place: "Osowa",
        objectPosition: "50% 10%",
        blogPostId: "jez23",
        orientation: "portrait",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2023/08-31/JEL09320_XFvnZg8Vn.avif?updatedAt=1769020623195",
        title: "Wiktoria",
        place: "Reda",
        objectPosition: "46% 36%",
        orientation: "portrait",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2026/04-24/JEL-8596-2_u3jALd3AC.avif?updatedAt=1782918297710&tr=q-80",
        title: "Angie Stoczniowe '26",
        place: "Gdansk Stocznia",
        objectPosition: "50% 50%",
        blogPostId: "stoangy",
        orientation: "portrait",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2026/04-30/JEL09446_p6z4oTMTR.avif?updatedAt=1782918207194&tr=q-80",
        title: "Adam Business",
        place: "Sopot",
        objectPosition: "50% 50%",
        blogPostId: "adamsesh26",
        orientation: "portrait",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2026/04-30/JEL09453_ZFvibgUbG.avif?updatedAt=1782918207331&tr=q-80",
        title: "Adam Business",
        place: "Sopot",
        objectPosition: "50% 50%",
        blogPostId: "adamsesh26",
        orientation: "portrait",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2026/05-09/JEL-9905_63BRLutyK.avif?updatedAt=1782918160427&tr=q-80",
        title: "Angie OranyTulipany",
        place: "Blotnik",
        objectPosition: "50% 50%",
        blogPostId: "oranytulipany26",
        orientation: "portrait",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2026/07-21/JEL-01607-Portra_SztDW0BkNL.avif?updatedAt=1784903273771&tr=q-80",
        title: "Ania LMF 26",
        place: "Gdynia",
        objectPosition: "50% 50%",
        blogPostId: "letniemeetingifoto26",
        orientation: "portrait",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2021/10-08/JEL04207_9P1xUigWyR.avif?updatedAt=1769026403675&tr=q-80",
        title: "Allan PG",
        place: "Gdansk Wrzeszcz",
        objectPosition: "50% 50%",
        blogPostId: "allan21",
        orientation: "portrait",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2022/09-24/JEL-6424-2_gmjxACvgx.avif?updatedAt=1769022716132&tr=q-80",
        title: "Magda Stocznia '22",
        place: "Gdansk Stocznia",
        objectPosition: "50% 50%",
        blogPostId: "mad100",
        orientation: "portrait",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2022/09-24/JEL-06348_im_Ishk7pw.avif?updatedAt=1769022715865&tr=q-80",
        title: "Magda Stocznia '22",
        place: "Gdansk Stocznia",
        objectPosition: "50% 50%",
        blogPostId: "mad100",
        orientation: "portrait",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2023/04-22/JEL00375_AAGi7Cs0o.avif?updatedAt=1769022051786&tr=q-80",
        title: "Limnades",
        place: "Gdansk Osowa",
        objectPosition: "50% 50%",
        blogPostId: "jez23",
        orientation: "portrait",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2023/04-22/JEL00245-Edit-2_kuaLb3MlZ.avif?updatedAt=1769022051868&tr=q-80",
        title: "Limnades",
        place: "Gdansk Osowa",
        objectPosition: "50% 50%",
        blogPostId: "jez23",
        orientation: "portrait",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2024/02-25/JEL-06262-soft_gjhxwmSf-.avif?updatedAt=1769020020303&tr=q-80",
        title: "Karola Session '24",
        place: "Gdansk Oliwa",
        objectPosition: "50% 50%",
        blogPostId: "karola24",
        orientation: "portrait",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2023/05-21/JEL02394_wrU-VA-Mw.avif?updatedAt=1769021114504&tr=q-80",
        title: "Adam Session '24",
        place: "Gdynia",
        objectPosition: "50% 50%",
        blogPostId: "adam23",
        orientation: "portrait",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2024/08-11/JEL-05112_xY2hM8Fiq.avif?updatedAt=1769018687893&tr=q-80",
        title: "Sloneczniki '24",
        place: "Blotnik",
        objectPosition: "50% 50%",
        blogPostId: "sunflowers24",
        orientation: "landscape",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2023/08-31/JEL09574_lhe-hLnHm.avif?updatedAt=1769020624072&tr=q-80",
        title: "Wiktoria Session '23",
        place: "Reda",
        objectPosition: "50% 50%",
        blogPostId: "wiki23",
        orientation: "portrait",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2024/10-19/JEL-09787-2_t1JgNVJas.avif?updatedAt=1769018104414&tr=q-80",
        title: "Dyniowelove '24",
        place: "Rotmanka",
        objectPosition: "50% 50%",
        blogPostId: "dyniowelove24",
        orientation: "portrait",
      },
    ],
  },
   {
    id: "sessions",
    badge: "Birthdays & Parties",
    badgePl: "Urodziny i Przyjęcia",
    title: "Birthdays & Special Occasions",
    titlePl: "Urodziny, Jubileusze i Przyjęcia",
    subtitle: "Candid coverage of birthdays, anniversaries, and family celebrations.",
    subtitlePl: "Swobodny reportaż z urodzin, osiemnastek, trzydziestek, rocznic i imprez w gronie bliskich.",
    description:
      "Authentic, energetic photos from your party — real laughter, toasts, and moments with friends and family.",
    descriptionPl:
      "Prawdziwa energia, toasty, śmiech i wspólne chwile z przyjaciółmi oraz rodziną — bez sztucznego pozowania.",
    highlights: [
      "2-4h party coverage",
      "60+ high-res edited photos",
      "Online gallery for guests (5 days)",
    ],
    highlightsPl: [
      "2-4h reportażu z przyjęcia",
      "60+ obrobionych zdjęć wysokiej jakości",
      "Galeria online dla gości do 5 dni",
    ],
    tags: [],
    tagsPl: [],
    packageId: "event",
    fromPricePLN: 700,
    fromPriceEUR: 160,
    deliverables: "2-4h party coverage • 60+ high-res photos • online gallery for guests",
    deliverablesPl: "2-4h reportażu • od 60 gotowych zdjęć • galeria online dla gości",
    galleryFilter: "birthday",
    calculator: { baseHours: 2, basePhotos: 60 },
    photos: [
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2026/07-18/JEL-01063_f5M6cxIy7.avif?updatedAt=1787331670835&tr=q-80",
        title: "XXX Urodziny Mario '26",
        place: "Gdansk",
        objectPosition: "50% 50%",
        orientation: "landscape",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2026/06-28/JEL-00282_sxqJji2CNg.avif?updatedAt=1782919135764&tr=q-80",
        title: "Uro Malina '26",
        place: "Gdansk",
        objectPosition: "50% 50%",
        blogPostId: "malina26",
        orientation: "portrait",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2026/06-28/JEL-00212_nSsCZBQBKr.avif?updatedAt=1782919135624&tr=q-80",
        title: "Uro Malina '26",
        place: "Gdansk",
        objectPosition: "50% 50%",
        blogPostId: "malina26",
        orientation: "landscape",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2025/01-26/JEL-00821_iwgPeGqt8d.avif?updatedAt=1769637455745&tr=q-80",
        title: "Uro Zuzia '24",
        place: "Bogatka",
        objectPosition: "50% 50%",
        blogPostId: "zu25",
        orientation: "portrait",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2025/01-26/JEL-00780_wpJa5TyKm.avif?updatedAt=1769637455726&tr=q-80",
        title: "Uro Zuzia '24",
        place: "Bogatka",
        objectPosition: "50% 50%",
        blogPostId: "zu25",
        orientation: "landscape",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2026/06-28/JEL-00385_9lCzb9ami2.avif?updatedAt=1782919135684&tr=q-80",
        title: "Uro Malina '26",
        place: "Gdansk",
        objectPosition: "50% 50%",
        blogPostId: "malina26",
        orientation: "portrait",
      },
    ],
  },
  {
    id: "events",
    badge: "Events",
    badgePl: "Wydarzenia",
    title: "Corporate & Cultural Events",
    titlePl: "Konferencje, Bankiety i Wydarzenia",
    subtitle: "Dynamic coverage for conferences, festivals, and company events.",
    subtitlePl: "Profesjonalne fotorelacje z konferencji, gali, koncertów i imprez firmowych.",
    description:
      "Vibrant photojournalism capturing the true energy, key speakers, and guest highlights.",
    descriptionPl:
      "Dynamiczny reportaż z konferencji, bankietów i wydarzeń kulturalnych.",
    highlights: [
      "Half or full-day coverage",
      "100+ high-res photos",
      "48h express PR delivery",
    ],
    highlightsPl: [
      "Obsługa od paru godzin do całego dnia",
      "100+ ujęć w wysokiej rozdzielczości",
      "Ekspresowy pakiet PR do 48h",
    ],
    tags: [],
    tagsPl: [],
    packageId: "event",
    fromPricePLN: 1400,
    fromPriceEUR: 320,
    deliverables: "Comprehensive event coverage • 100+ photos • quick delivery",
    deliverablesPl: "Kompleksowa relacja • od 100 zdjęć • szybka dostawa kadrów",
    galleryFilter: "event",
    calculator: { baseHours: 4, basePhotos: 100 },
    photos: [
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2022/08-28/JEL-05007_FKTrSWsAk.avif?updatedAt=1769023301028",
        title: "Baltic Sail",
        place: "Gdańsk",
        objectPosition: "52% 78%",
        orientation: "landscape",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2026/07-21/JEL-01674_68gVkGc0sI.avif?updatedAt=1784903274168&tr=q-80",
        title: "Spotkanie i prelekcje",
        place: "Gdynia",
        objectPosition: "51% 52%",
        orientation: "portrait",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2026/07-25/JEL-02232-2_Kgyo5NnndK.avif?updatedAt=1785325710155&tr=q-80",
        title: "Spotkanie okolicznościowe",
        place: "Trójmiasto",
        objectPosition: "50% 50%",
        orientation: "landscape",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2026/07-25/JEL-02454-2_th38vp4Ier.avif?updatedAt=1785325710072&tr=q-80",
        title: "Ningyo Targi Japonskie",
        place: "Gdansk Oliwa",
        objectPosition: "50% 50%",
        blogPostId: "ningyo26",
        orientation: "portrait",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2026/07-25/JEL-02450_qjj6wb3oQN.avif?updatedAt=1785325710162&tr=q-80",
        title: "Ningyo Targi Japonskie",
        place: "Gdansk Oliwa",
        objectPosition: "50% 50%",
        blogPostId: "ningyo26",
        orientation: "portrait",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2026/07-21/JEL-01659_qW3og0d6J.avif?updatedAt=1784903274384&tr=q-80",
        title: "Ania LMF 26",
        place: "Gdynia",
        objectPosition: "50% 50%",
        blogPostId: "letniemeetingifoto26",
        orientation: "portrait",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2026/07-25/JEL-02189_VELFeeb7Yv.avif?updatedAt=1785325710176&tr=q-80",
        title: "Ningyo Targi Japonskie",
        place: "Gdansk Oliwa",
        objectPosition: "50% 50%",
        blogPostId: "ningyo26",
        orientation: "landscape",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2026/07-25/JEL-02081-2_1coXjKytXi.avif?updatedAt=1785325709767&tr=q-80",
        title: "Ningyo Targi Japonskie",
        place: "Gdansk Oliwa",
        objectPosition: "50% 50%",
        blogPostId: "ningyo26",
        orientation: "portrait",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2022/08-28/JEL-05182_UfR0S-WB2-.avif?updatedAt=1769023301107&tr=q-80",
        title: "Baltic Sail '22",
        place: "Gdansk",
        objectPosition: "50% 50%",
        blogPostId: "balticsail22",
        orientation: "portrait",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2022/08-28/JEL-04768_t9s1ho8K87.avif?updatedAt=1769023301090&tr=q-80",
        title: "Baltic Sail '22",
        place: "Gdansk",
        objectPosition: "50% 50%",
        blogPostId: "balticsail22",
        orientation: "portrait",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2022/08-28/JEL-04078-2_mOxdo3AA8.avif?updatedAt=1769023300839&tr=q-80",
        title: "Baltic Sail '22",
        place: "Gdansk",
        objectPosition: "50% 50%",
        blogPostId: "balticsail22",
        orientation: "portrait",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2022/08-28/JEL-03601_iR7SsLUUe.avif?updatedAt=1769023300627&tr=q-80",
        title: "Baltic Sail '22",
        place: "Gdansk",
        objectPosition: "50% 50%",
        blogPostId: "balticsail22",
        orientation: "landscape",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2022/07-09/JEL08950-Edit_RLRHU7k5t-.avif?updatedAt=1769025614519&tr=q-80",
        title: "MotoShow '22",
        place: "Gdansk",
        objectPosition: "50% 50%",
        blogPostId: "motoshow22",
        orientation: "landscape",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2025/07-26/JEL07730_VdAjKDRHt.avif?updatedAt=1769013368084&tr=q-80",
        title: "Festiwal Japonski '25",
        place: "Gdansk Oliwa",
        objectPosition: "50% 50%",
        blogPostId: "festjapan25",
        orientation: "landscape",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2025/07-26/JEL07692_6xv6tmbBlm.avif?updatedAt=1769013368385&tr=q-80",
        title: "Festiwal Japonski '25",
        place: "Gdansk Oliwa",
        objectPosition: "50% 50%",
        blogPostId: "festjapan25",
        orientation: "landscape",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2025/07-26/JEL07573_i-yagmyNR.avif?updatedAt=1769013368312&tr=q-80",
        title: "Festiwal Japonski '25",
        place: "Gdansk Oliwa",
        objectPosition: "50% 50%",
        blogPostId: "festjapan25",
        orientation: "landscape",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2025/07-26/JEL07528_Iu64lv4Tz.avif?updatedAt=1769013368231&tr=q-80",
        title: "Festiwal Japonski '25",
        place: "Gdansk Oliwa",
        objectPosition: "50% 50%",
        blogPostId: "festjapan25",
        orientation: "portrait",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2025/07-26/JEL07513-2_mu7kXO_3m.avif?updatedAt=1769013368206&tr=q-80",
        title: "Festiwal Japonski '25",
        place: "Gdansk Oliwa",
        objectPosition: "50% 50%",
        blogPostId: "festjapan25",
        orientation: "portrait",
      },
    ],
  },
  
 
  {
    id: "weddings",
    badge: "Weddings",
    badgePl: "Śluby",
    title: "Weddings & Celebrations",
    titlePl: "Reportaż ze Ślubu i Wesela",
    subtitle: "Capturing the story of your day as it naturally unfolds.",
    subtitlePl: "Dyskretny reportaż pełen prawdziwych wzruszeń i uśmiechów.",
    description:
      "Discreet, cinematic documentary preserving real tears, laughter, and dance floor chaos.",
    descriptionPl:
      "Dyskretny, filmowy reportaż — prawdziwe emocje, uśmiechy i zabawa do rana.",
    highlights: [
      "Full-day documentary coverage",
      "300+ signature color-graded photos",
      "Online guest gallery & print rights",
    ],
    highlightsPl: [
      "Reportaż przez cały dzień",
      "300+ autorsko obrobionych kadrów",
      "Dedykowana galeria dla gości",
    ],
    tags: [],
    tagsPl: [],
    packageId: "event",
    fromPricePLN: 1400,
    fromPriceEUR: 320,
    deliverables: "Full day or partial reportage • 100+ photos • online gallery for guests",
    deliverablesPl: "Reportaż z całego dnia lub wybranej części • od 100 zdjęć • galeria dla gości",
    galleryFilter: "wedding",
    calculator: { baseHours: 8, basePhotos: 300 },
    photos: [
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2025/06-28/JEL07119_BjgCqE9dD.avif?updatedAt=1769014192475",
        title: "Wesele Jakuba i Kasi",
        place: "Sierakowice",
        objectPosition: "50% 50%",
        orientation: "landscape",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2025/06-28/JEL06668_AuiU0fTRj.avif?updatedAt=1769014191823",
        title: "Wesele Jakuba i Kasi",
        place: "Sierakowice",
        objectPosition: "50% 50%",
        blogPostId: "weddkubakas25",
        orientation: "landscape",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2025/05-30/JEL04890_nj002g-6BY.avif?updatedAt=1769637849089&tr=q-80",
        title: "Wesele Klaudii i Pawla",
        place: "Rakowiec, Tczew",
        objectPosition: "51% 57%",
        blogPostId: "weddklapaw25",
        orientation: "landscape",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2025/05-30/JEL04106_p1fW71PgZ.avif?updatedAt=1769637848859&tr=q-80",
        title: "Wesele Klaudii i Pawla",
        place: "Rakowiec, Tczew",
        objectPosition: "53% 59%",
        blogPostId: "weddklapaw25",
        orientation: "portrait",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2024/07-27/JEL02425_p8OlBLbIM.avif?updatedAt=1769018838507&tr=q-80",
        title: "Wesele Julii i Macieja",
        place: "Kartuzy",
        objectPosition: "53% 5%",
        blogPostId: "weddjulmac24",
        orientation: "portrait",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2025/05-30/JEL05240_bodcmS0Ig.avif?updatedAt=1769637848912&tr=q-80",
        title: "Wesele Klaudii i Pawla '25",
        place: "Rakowiec",
        objectPosition: "50% 50%",
        blogPostId: "weddklapaw25",
        orientation: "portrait",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2025/06-28/JEL07105_-F1bSxyGX.avif?updatedAt=1769014192399&tr=q-80",
        title: "Wesele Jakuba i Kasi '25",
        place: "Sierakowice",
        objectPosition: "50% 50%",
        blogPostId: "weddkubakas25",
        orientation: "portrait",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2025/06-28/JEL06913_sFigtSzOx.avif?updatedAt=1769014191735&tr=q-80",
        title: "Wesele Jakuba i Kasi '25",
        place: "Sierakowice",
        objectPosition: "50% 50%",
        blogPostId: "weddkubakas25",
        orientation: "landscape",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2024/07-27/JEL03987_9uv8pgCck.avif?updatedAt=1769018838546&tr=q-80",
        title: "Wesele Julii i Macka '24",
        place: "Kaszuby",
        objectPosition: "50% 50%",
        blogPostId: "wedjulmac24",
        orientation: "portrait",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2024/07-27/JEL02459_P7uQIAJRN2.avif?updatedAt=1769018838515&tr=q-80",
        title: "Wesele Julii i Macka '24",
        place: "Kaszuby",
        objectPosition: "50% 50%",
        blogPostId: "wedjulmac24",
        orientation: "portrait",
      },
      {
        url: "https://ik.imagekit.io/j3l1n5k1/photography/2025/05-30/JEL03263-2_PFbCds3TZ.avif?updatedAt=1769637848997&tr=q-80",
        title: "Wesele Klaudii i Pawla '25",
        place: "Rakowiec",
        objectPosition: "50% 50%",
        blogPostId: "weddklapaw25",
        orientation: "portrait",
      },
    ],
  },
];

export const FEATURED_URLS = featuredUrls;
export const HOME_FEATURED_PHOTOS: Photo[] = []; // Deprecated, use FEATURED_URLS and fetch from DB
export const CTA_PHOTOS = ctaPhotos;
export const HOME_PHOTOGRAPHER_IMAGES = photographerImages;
export const HERO_IMAGES = heroPhotos;
export const HOME_DESIGNER_IMAGES = designerImages;

