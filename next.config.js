/** @type {import('next').NextConfig} */
const nextConfig = {
  // Ensure the markdown "brain" files are bundled into the serverless function
  // so they can be read at runtime on Vercel.
  experimental: {
    outputFileTracingIncludes: {
      "/api/chat": ["./*.md"],
    },
  },
};

module.exports = nextConfig;
