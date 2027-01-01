import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    /* config options here */
    experimental: {
        agentFeedback: true,
    },
    reactCompiler: true,
    // Old flat URLs from before the section-prefix restructure.
    async redirects() {
        return [
            {
                source: "/adjusting",
                destination: "/journal/adjusting",
                permanent: false,
            },
            {
                source: "/ledger",
                destination: "/reports/ledger",
                permanent: false,
            },
            {
                source: "/trial",
                destination: "/reports/trial-balance",
                permanent: false,
            },
            {
                source: "/income",
                destination: "/reports/income-statement",
                permanent: false,
            },
            {
                source: "/balance",
                destination: "/reports/balance-sheet",
                permanent: false,
            },
        ];
    },
    turbopack: {
        rules: {
            "*.css": {
                loaders: ["@tailwindcss/turbopack"],
                as: "*.css",
            },
        },
    },
};

export default nextConfig;
