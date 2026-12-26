import { LoginSource, UserFieldsEnum } from "@goauthentik/api";

import { match } from "ts-pattern";

import { msg, str } from "@lit/localize";

/**
 * Builds an `Intl.ListFormat` for the given locale — call fresh per render, don't cache.
 */
export function createOrListFormatter(locale: string): Intl.ListFormat {
    return new Intl.ListFormat(locale, {
        style: "short",
        type: "disjunction",
    });
}

export const UIFieldLabels: Record<UserFieldsEnum, string> = {
    [UserFieldsEnum.Username]: msg("Username"),
    [UserFieldsEnum.Email]: msg("Email Address"),
    [UserFieldsEnum.Upn]: msg("UPN"),
    [UserFieldsEnum.UnknownDefaultOpenApi]: msg("Unknown Field"),
};

/**
 * Returns the placeholder for a field, falling back to its label.
 */
export function formatUIFieldPlaceholder(fieldLike: UserFieldsEnum | string): string {
    return fieldLike === UserFieldsEnum.Email
        ? msg("you@company.com")
        : formatUIFieldLabel(fieldLike);
}

/**
 * Given a UserFieldsEnum or string, returns a human-readable label for the field.
 */
export function formatUIFieldLabel(fieldLike: UserFieldsEnum | string): string {
    if (Object.hasOwn(UIFieldLabels, fieldLike)) {
        return UIFieldLabels[fieldLike as UserFieldsEnum];
    }

    return msg(str`Unknown Field ${fieldLike}`);
}

export function compareLoginSource(a: LoginSource, b: LoginSource) {
    return match([!!a.promoted, !!b.promoted])
        .with([true, false], () => -1)
        .with([false, true], () => 1)
        .otherwise(() => 0);
}
