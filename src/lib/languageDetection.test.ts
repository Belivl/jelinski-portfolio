import { describe, expect, test } from "vitest";
import { detectLanguage } from "./languageDetection";

describe("detectLanguage", () => {
  test("uses the first supported language in the browser's list", () => {
    expect(detectLanguage(["uk-UA", "pl-PL", "en-US"], "Europe/Kyiv")).toEqual({ language: "pl", suggest: null });
    expect(detectLanguage(["de-DE", "en-GB", "pl"], "Europe/Berlin")).toEqual({ language: "en", suggest: null });
  });

  test("a visitor in Poland with no supported language gets Polish, with English offered", () => {
    expect(detectLanguage(["uk-UA"], "Europe/Warsaw")).toEqual({ language: "pl", suggest: "en" });
  });

  test("a Slavic-language visitor outside Poland gets English, with Polish offered", () => {
    expect(detectLanguage(["uk-UA", "ru"], "Europe/Kyiv")).toEqual({ language: "en", suggest: "pl" });
  });

  test("anyone else falls back to English with no bar", () => {
    expect(detectLanguage(["de-DE"], "Europe/Berlin")).toEqual({ language: "en", suggest: null });
    expect(detectLanguage([], undefined)).toEqual({ language: "en", suggest: null });
  });
});
