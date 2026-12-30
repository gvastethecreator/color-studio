function icon(d: string) {
  return function LineIcon() {
    return (
      <svg
        aria-hidden="true"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={d} />
      </svg>
    );
  };
}
export const IconArrowRight = icon('M4 12h16m-6-6 6 6-6 6'),
  IconCheck = icon('M4 12l5 5L20 6'),
  IconAlertTriangle = icon('M12 3 2 21h20L12 3zm0 6v5m0 3v.1'),
  IconCircleX = icon('M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0m6-3 6 6m0-6-6 6'),
  IconX = icon('M5 5l14 14M19 5 5 19'),
  IconUpload = icon('M12 17V3m-6 6 6-6 6 6M4 16v5h16v-5'),
  IconPlayerPause = icon('M8 4v16M16 4v16'),
  IconPlayerPlay = icon('M5 4v16l14-8z'),
  IconRefresh = icon('M20 10a8 8 0 1 0 0 5m0-11v6h-6');
