const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320" viewBox="0 0 320 320">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#2563eb"/>
      <stop offset="1" stop-color="#10b981"/>
    </linearGradient>
  </defs>
  <rect width="320" height="320" rx="48" fill="url(#g)"/>
  <circle cx="160" cy="126" r="54" fill="#ffffff" opacity=".92"/>
  <path d="M70 278c14-58 55-90 90-90s76 32 90 90" fill="#ffffff" opacity=".92"/>
</svg>`;

export const fallbackImage = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;

export function installImageFallback() {
  if (typeof document === "undefined") return;

  document.addEventListener(
    "error",
    (event) => {
      const target = event.target;
      if (!(target instanceof HTMLImageElement)) return;
      if (target.dataset.fallbackApplied === "true") return;
      target.dataset.fallbackApplied = "true";
      target.src = fallbackImage;
    },
    true
  );
}
