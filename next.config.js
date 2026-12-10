module.exports = {
  reactStrictMode: true,
  distDir: process.env.NEXT_BUILD_DIST || '.next',
  images: { remotePatterns: [{ protocol: 'https', hostname: 'res.cloudinary.com' }] },
};
