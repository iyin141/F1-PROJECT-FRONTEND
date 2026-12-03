import type { NextConfig } from "next";

const nextConfig: NextConfig = {
	// Self-contained server for Docker: node .next/standalone/server.js
	output: "standalone",
	turbopack: {
		root: process.cwd(),
	},
	// Race hub and chaos are public pages: let Vercel's CDN serve them for 5 minutes (and stale while it refreshes)
	// instead of rendering on every visit. TTFB was 0.7 to 4 s, which put LCP over budget.
	async headers() {
		const cdn = [{ key: "Vercel-CDN-Cache-Control", value: "max-age=300, stale-while-revalidate=86400" }];
		return ["/race/:year/:round", "/chaos"].map((source) => ({ source, headers: cdn }));
	},
	images: {
		remotePatterns: [
			{
				protocol: "https",
				hostname: "flagcdn.com",
				pathname: "/**",
			},
		],
	},
};

export default nextConfig;
