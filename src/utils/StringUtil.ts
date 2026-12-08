import { toCyrillic, toLatin } from "@/i18n/serbianTransliteration";


export const removeTrailingPipeRegex = (text: string): string => {
    return text.replace(/ \| $/, '');
};

export const displayTextOrPlaceholder = (text?: string | null): string => {
    return (text && text.length > 0) ? text : "-";
};

export const transliterateContentToCyrillic = <T extends { title: string }>(data: T[]): T[] => {
    return data.map(entry => ({
        ...entry,
        title: toCyrillic(entry.title) ?? entry.title, // fallback if toCyrillic returns undefined
    }));
};

export const transliterateValueToCyrillic = (value: string): string => {
    return toCyrillic(value) ?? value;
};

export const formatNumber = (num: number) => {
    const fixed = num.toFixed(1);
    return fixed.endsWith('.0') ? fixed.slice(0, -2) : fixed;
};

export const foldSerbianText = (value: string): string => {
    if (!value) {
        return value;
    }

    const latin = toLatin(value) ?? value;

    return latin
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
};

const unsafeUriCharacters: Record<string, string> = {
    " ": "%20",
    "\"": "%22",
    "<": "%3C",
    ">": "%3E",
    "{": "%7B",
    "}": "%7D",
    "|": "%7C",
    "\\": "%5C",
    "^": "%5E",
    "`": "%60"
};

export const sanitizeUri = (value: string): string => {
    if (!value) {
        return "";
    }

    return value.trim().replace(
        /[ "<>{}|\\^`]/g,
        (character) => unsafeUriCharacters[character]
    );
};

export const ID_PLACEHOLDER = "{ID}";

export const isResolvableUrlTemplate = (urlTemplate?: string | null): boolean =>
    !!urlTemplate && urlTemplate.includes(ID_PLACEHOLDER);

export const buildIdentifierUrl = (
    urlTemplate?: string | null,
    value?: string | null
): string | null => {
    if (!isResolvableUrlTemplate(urlTemplate) || !value || value.trim() === "") {
        return null;
    }

    return (urlTemplate as string).trim().split(ID_PLACEHOLDER).join(value.trim());
};

export const unprefixedIdentifierValue = (
    code?: string | null,
    valuePrefixedWithCode?: boolean | null,
    value?: string | null
): string | null | undefined => {
    if (!valuePrefixedWithCode || !code || !value) {
        return value;
    }

    const prefix = `${code}:`;

    return value.startsWith(prefix) ? value.substring(prefix.length) : value;
};

export const buildEntityIdentifierUrl = (
    identifier?: { code?: string, urlTemplate?: string, valuePrefixedWithCode?: boolean } | null,
    value?: string | null
): string | null => {
    if (!identifier) {
        return null;
    }

    return buildIdentifierUrl(identifier.urlTemplate, unprefixedIdentifierValue(
        identifier.code, identifier.valuePrefixedWithCode, value));
};
