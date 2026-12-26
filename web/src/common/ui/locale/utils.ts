import { allLocales, sourceLocale as SourceLanguageTag } from "../../../locale-codes.js";

import { resolveChineseScript, resolveChineseScriptLegacy } from "#common/ui/locale/cjk";
import {
    PseudoLanguageTag,
    TargetLanguageTag,
    TargetLanguageTags,
} from "#common/ui/locale/definitions";

//#region Cache

const localeCache = new Map<string, Intl.Locale | null>();

//#endregion

//#region Locale Matching

/**
 * Parse a locale string with caching and fallback for invalid/unsupported locales.
 */
export function safeParseLocale(candidate: string): Intl.Locale | null {
    if (localeCache.has(candidate)) {
        return localeCache.get(candidate)!;
    }

    let locale: Intl.Locale | null = null;

    try {
        locale = new Intl.Locale(candidate);
    } catch {
        // Invalid locale string
    }

    localeCache.set(candidate, locale);

    return locale;
}

interface ParsedLocale {
    tag: TargetLanguageTag;
    language: string;
    script?: string;
    region?: string;
}

let parsedSupportedLocales: ParsedLocale[] | null = null;

/**
 * Lazily parse and cache supported locales.
 */
function getParsedSupportedLocales(): ParsedLocale[] {
    if (!parsedSupportedLocales) {
        parsedSupportedLocales = allLocales.map((tag) => {
            const locale = safeParseLocale(tag);

            return {
                tag,
                language: locale?.language ?? tag.split(/[-_]/)[0].toLowerCase(),
                script: locale?.script,
                region: locale?.region,
            };
        });
    }

    return parsedSupportedLocales;
}

/**
 * Find the best matching supported locale for a given locale string.
 */
export function getBestMatchLocale(candidate: string): TargetLanguageTag | null {
    // Normalize common variations
    const normalized = candidate.trim();

    if (!normalized) return null;

    const locale = safeParseLocale(normalized);
    const language = locale?.language ?? normalized.split(/[-_]/)[0].toLowerCase();

    // Pseudo-locale
    if (language === "en") {
        const region = locale?.region ?? normalized.split(/[-_]/)[1]?.toUpperCase();

        if (region === "XA") {
            return PseudoLanguageTag;
        }

        return SourceLanguageTag;
    }

    // Chinese Han script
    if (language === "zh") {
        const script = locale
            ? resolveChineseScript(locale)
            : resolveChineseScriptLegacy(normalized);

        return `${language}-${script}`;
    }

    const parsed = getParsedSupportedLocales();
    const match = parsed.find((p) => p.language === language);

    return match?.tag ?? null;
}

/**
 * Find the first supported locale from a list of candidates.
 *
 * @remarks
 *   This looks weird, but it's sensible: we have several candidates, and we want to find the first
 *   one that has a supported locale. Then, from _that_, we have to extract that first supported
 *   locale.
 * @param candidates An array of locale strings to check.
 *
 * @returns The first supported locale code, or null if none found.
 */
export function findSupportedLocale(candidates: string[]): TargetLanguageTag | null {
    for (const candidate of candidates) {
        const match = getBestMatchLocale(candidate);

        if (match) return match;
    }

    return null;
}

//#endregion

//#region Type Guards

/**
 * Predicate to determine if a given language tag is a supported locale target.
 *
 * @param languageTagHint The language tag to check.
 */
export function isTargetLanguageTag(
    languageTagHint: Intl.UnicodeBCP47LocaleIdentifier,
): languageTagHint is TargetLanguageTag {
    return TargetLanguageTags.has(languageTagHint as TargetLanguageTag);
}

//#endregion

//#region Auto-Detection

/**
 * Resolve the interface language, which is always English in the Netsody build.
 */
export function autoDetectLanguage(
    _languageTagHint?: Intl.UnicodeBCP47LocaleIdentifier | null,
    _fallbackLanguageTag?: Intl.UnicodeBCP47LocaleIdentifier | null,
): TargetLanguageTag {
    return SourceLanguageTag;
}

/**
 * Given a locale code, format it for use in an `Accept-Language` header.
 */
export function formatAcceptLanguageHeader(languageTag: Intl.UnicodeBCP47LocaleIdentifier): string {
    const [preferredLanguageTag, ...languageTags] = new Set([
        languageTag,
        ...(self.navigator?.languages || []),
        SourceLanguageTag,
        "*",
    ]);

    const fallbackCount = languageTags.length;

    return [
        preferredLanguageTag,
        ...languageTags.map((tag, idx) => {
            const weight = ((fallbackCount - idx) / (fallbackCount + 1)).toFixed(
                fallbackCount > 9 ? 2 : 1,
            );

            return `${tag};q=${weight}`;
        }),
    ].join(", ");
}
