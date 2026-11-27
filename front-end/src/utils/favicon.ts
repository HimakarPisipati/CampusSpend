/**
 * Updates the browser favicon dynamically using an SVG data URI
 * matching the navbar logo (rounded container with the white Lucide Wallet icon).
 */
export function updateFavicon(colorHex: string, gradientTo?: string) {
  const fillDef = gradientTo
    ? `<defs>
        <linearGradient id="favGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${colorHex}" />
          <stop offset="100%" stop-color="${gradientTo}" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="8" fill="url(#favGrad)" />`
    : `<rect width="32" height="32" rx="8" fill="${colorHex}" />`;

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
      ${fillDef}
      <!-- Lucide Wallet Vector in White (scaled & centered) -->
      <g fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" transform="translate(4, 4) scale(1)">
        <path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a8 8 0 0 1-8 8H5a2 2 0 0 1-2-2V6" />
        <circle cx="18" cy="14" r="1" fill="#ffffff" />
      </g>
    </svg>
  `.trim();

  let link = document.querySelector<HTMLLinkElement>("link[rel*='icon']");
  if (!link) {
    link = document.createElement("link");
    link.rel = "icon";
    document.head.appendChild(link);
  }
  link.type = "image/svg+xml";
  link.href = `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
