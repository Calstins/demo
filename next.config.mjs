/** Static export: `next build` writes a plain HTML/CSS/JS site to ./out for Cloudflare Pages. */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
};
export default nextConfig;
