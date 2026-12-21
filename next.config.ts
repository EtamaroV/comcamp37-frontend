import type { NextConfig } from "next";

function getStaticAssetsPattern(): URL {
    const raw = process.env.NEXT_PUBLIC_STATIC_ASSETS_URL;
    if (raw && (raw.startsWith("http://") || raw.startsWith("https://"))) {
        try {
            return new URL(`${raw.replace(/\/+$/, "")}/**`);
        } catch {
            // Fall through to default
        }
    }
    return new URL("https://storage.comcamp.io/**");
}

const nextConfig: NextConfig = {
    images: {
        remotePatterns: [getStaticAssetsPattern()],
    },
    compiler: {
        removeConsole: process.env.NODE_ENV === 'production'
            ? { exclude: ['error', 'warn'] }
            : false,
    },
    async headers() {
        if (process.env.NEXT_PUBLIC_MOCK_MODE !== "true") {
            return [];
        }
        return [
            {
                source: "/:path*",
                headers: [
                    {
                        key: "X-Robots-Tag",
                        value: "noindex, nofollow, noarchive, nosnippet, noimageindex",
                    },
                ],
            },
        ];
    },
};

export default nextConfig;
