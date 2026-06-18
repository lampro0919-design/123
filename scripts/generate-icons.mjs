// Run: node scripts/generate-icons.mjs
// This script creates simple SVG-based placeholder icons.
// Replace public/icons/icon-192.png and icon-512.png with real images before deployment.

import fs from "fs";
import path from "path";

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <rect width="100" height="100" rx="20" fill="#2563eb"/>
  <text x="50" y="68" font-size="60" text-anchor="middle" fill="white">🗓</text>
</svg>`;

fs.mkdirSync(path.join("public", "icons"), { recursive: true });
fs.writeFileSync(path.join("public", "icons", "icon.svg"), svg);
console.log("SVG icon created. Convert to PNG for production use.");
console.log("You can use: https://convertio.co or any image tool.");
