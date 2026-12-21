// WeTrack's logo: a shared bill with one line for each partner, on a green tile.
// public/favicon.svg and public/icons/ hold the same drawing.
// Pass decorative when the name "WeTrack" is already written next to it.
function LogoMark({ className = "h-11 w-11", decorative = false }) {
  const a11y = decorative ? { "aria-hidden": true } : { role: "img", "aria-label": "WeTrack" };
  return (
    <svg viewBox="0 0 64 64" className={className} {...a11y}>
      <rect width="64" height="64" rx="16" fill="#0e9f67" />
      <path
        d="M19 13H45V51L40.7 47L36.3 51L32 47L27.7 51L23.3 47L19 51Z"
        fill="#ffffff"
        stroke="#ffffff"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <rect x="25" y="21" width="14" height="5" rx="2.5" fill="#0e9f67" />
      <rect x="25" y="30" width="10" height="5" rx="2.5" fill="#0f172a" />
    </svg>
  );
}

export default LogoMark;
