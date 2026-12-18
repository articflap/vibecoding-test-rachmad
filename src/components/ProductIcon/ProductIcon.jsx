export function ProductIcon({ name, size = 56 }) {
  const commonProps = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '1.6',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': 'true',
  };

  switch (name) {
    case 'earbuds':
      return (
        <svg {...commonProps}>
          <path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3" />
        </svg>
      );
    case 'watch':
      return (
        <svg {...commonProps}>
          <circle cx="12" cy="12" r="6" />
          <polyline points="12 10 12 12 13.5 13.5" />
          <path d="M9 6.3V3h6v3.3" />
          <path d="M9 17.7V21h6v-3.3" />
        </svg>
      );
    case 'powerbank':
      return (
        <svg {...commonProps}>
          <rect x="6" y="3" width="12" height="18" rx="2" />
          <path d="M12 8l-2 4h4l-2 4" />
        </svg>
      );
    case 'mouse':
      return (
        <svg {...commonProps}>
          <rect x="6" y="3" width="12" height="18" rx="6" />
          <path d="M12 7v4" />
        </svg>
      );
    case 'keyboard':
      return (
        <svg {...commonProps}>
          <rect x="2" y="6" width="20" height="12" rx="2" />
          <path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M6 14h12" />
        </svg>
      );
    case 'webcam':
      return (
        <svg {...commonProps}>
          <circle cx="12" cy="10" r="6" />
          <circle cx="12" cy="10" r="2" />
          <path d="M7 20h10" />
          <path d="M12 16v4" />
        </svg>
      );
    case 'usb':
      return (
        <svg {...commonProps}>
          <path d="M9 7V3h6v4" />
          <rect x="7" y="7" width="10" height="14" rx="2" />
          <path d="M10 12h4" />
        </svg>
      );
    case 'speaker':
      return (
        <svg {...commonProps}>
          <rect x="5" y="2" width="14" height="20" rx="2" />
          <circle cx="12" cy="14" r="4" />
          <circle cx="12" cy="6" r="1" />
        </svg>
      );
    default:
      return (
        <svg {...commonProps}>
          <rect x="3" y="3" width="18" height="18" rx="2" />
        </svg>
      );
  }
}
