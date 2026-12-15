import type { Metadata } from "next";

export function publicPageMetadata(title: string, description: string, path: string): Metadata {
    const socialTitle = `${title} | Marco Sandoval`;
    return {
        title,
        description,
        alternates: { canonical: path },
        openGraph: {
            type: "website",
            locale: "en_US",
            url: path,
            siteName: "Marco Sandoval | Portfolio",
            title: socialTitle,
            description,
            images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Marco Sandoval portfolio preview" }],
        },
        twitter: {
            card: "summary_large_image",
            title: socialTitle,
            description,
            images: ["/opengraph-image"],
        },
    };
}
