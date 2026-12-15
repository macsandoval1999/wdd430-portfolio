"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef } from "react";

export function scrollToTopIfCurrentPath(href: string, pathname: string) {
    let isCurrentPath = pathname === href;
    if (!isCurrentPath && href !== "/" && pathname.startsWith(`${href}/`)) {
        isCurrentPath = true;
    }

    if (isCurrentPath) {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
}

export default function ScrollToTop() {
    const pathname = usePathname();
    const previousPathname = useRef(pathname);

    useLayoutEffect(() => {
        if (previousPathname.current !== pathname) {
            previousPathname.current = pathname;
            if (!window.location.hash) {
                window.scrollTo({ top: 0, left: 0, behavior: "instant" });
            }
        }
    }, [pathname]);

    return null;
}
