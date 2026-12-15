import type { KeyboardEvent } from "react";

export function formatDate(value: string, monthOnly = false): string {
    let limit = 8;
    if (monthOnly) limit = 6;

    const digits = value.replace(/\D/g, "").slice(0, limit);
    let formatted = digits.slice(0, 2);
    if (digits.length >= 2) {
        let end = 4;
        if (monthOnly) end = 6;
        formatted += `/${digits.slice(2, end)}`;
    }
    if (!monthOnly && digits.length >= 4) {
        formatted += `/${digits.slice(4)}`;
    }
    return formatted;
}

export function formatDateInput(input: HTMLInputElement, monthOnly = false): string {
    const cursor = input.selectionStart ?? input.value.length;
    const digitsBeforeCursor = input.value.slice(0, cursor).replace(/\D/g, "").length;
    const formatted = formatDate(input.value, monthOnly);
    let position = 0;
    let digitsSeen = 0;
    while (position < formatted.length && digitsSeen < digitsBeforeCursor) {
        if (formatted[position] !== "/") digitsSeen++;
        position++;
    }
    if (digitsBeforeCursor > 0 && formatted[position] === "/") position++;
    input.value = formatted;
    input.setSelectionRange(position, position);
    return formatted;
}

export function handleDateKeyDown(
    event: KeyboardEvent<HTMLInputElement>,
    monthOnly = false
): boolean {
    if (event.ctrlKey || event.metaKey || event.altKey) return false;
    const input = event.currentTarget;
    const start = input.selectionStart;
    const end = input.selectionEnd;
    if (start === null || start !== end) return false;

    if (event.key === "Backspace" && start > 1 && input.value[start - 1] === "/") {
        event.preventDefault();
        input.value = input.value.slice(0, start - 2) + input.value.slice(start);
        input.setSelectionRange(start - 2, start - 2);
        formatDateInput(input, monthOnly);
        return true;
    }
    if (event.key === "Delete" && input.value[start] === "/" && start + 1 < input.value.length) {
        event.preventDefault();
        input.value = input.value.slice(0, start) + input.value.slice(start + 2);
        input.setSelectionRange(start, start);
        formatDateInput(input, monthOnly);
        return true;
    }
    return false;
}
