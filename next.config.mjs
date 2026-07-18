/** @type {import('next').NextConfig} */
const nextConfig = {
  // Leaflet's imperative map cannot survive StrictMode's double-mount without
  // "Map container is already initialized" — the IraSocket already guards
  // against StrictMode double-connect independently.
  reactStrictMode: false,
};

export default nextConfig;
