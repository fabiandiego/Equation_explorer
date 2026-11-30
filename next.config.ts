import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  // GitHub Pages serves this project repository below /Equation_explorer/.
  // Local development and other deployment targets retain root-relative URLs.
  basePath: process.env.GITHUB_PAGES === "true" ? "/Equation_explorer" : "",
  trailingSlash: true,
};

export default nextConfig;
