/** @type {import('next').NextConfig} */

// Backend ka asli URL (Vercel env: NEXT_PUBLIC_API_URL). Browser sirf frontend ke
// apne domain (/api/...) se baat karta hai, aur Next.js request ko backend tak
// forward kar deta hai. Is tarah login cookie frontend ke domain pe set hoti hai
// (first-party), to middleware use dekh pata hai aur cross-site cookie block nahi hoti.
const BACKEND_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/+$/, "");

const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${BACKEND_URL}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
