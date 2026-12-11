import { createContext, useContext } from "react";

/**
 * Which About page layout a section is rendered in. "classic" is the original page; "console"
 * is the viewfinder + light-table version, where every section uses the same LED heading.
 */
export type AboutLayout = "classic" | "console";

const AboutLayoutContext = createContext<AboutLayout>("classic");

export const AboutLayoutProvider = AboutLayoutContext.Provider;
export const useAboutLayout = () => useContext(AboutLayoutContext);
