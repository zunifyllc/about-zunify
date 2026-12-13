import React from 'react';
import type { Product } from '../shared/types';

interface ProductIconProps {
  iconKey: string;
  accentColor: string;
  secondaryColor: string;
  name: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'w-9 h-9 rounded-xl',
  md: 'w-11 h-11 rounded-xl',
  lg: 'w-14 h-14 rounded-2xl',
  xl: 'w-20 h-20 rounded-3xl',
};

const SVG_SIZES = {
  sm: 20,
  md: 24,
  lg: 30,
  xl: 42,
};

/**
 * Original 50-Product Zunify Geometric SVG Icon System.
 * Every product renders a unique, cohesive vector mark anchored in its own
 * Zunify ecosystem color palette — zero copyrighted third-party product icons.
 */
export const ProductIcon: React.FC<ProductIconProps> = ({
  iconKey,
  accentColor,
  secondaryColor,
  name,
  size = 'md',
  className = '',
}) => {
  const s = SVG_SIZES[size];

  const renderGlyph = () => {
    switch (iconKey) {
      // Category 01 — PDF & Documents
      case 'pdf-suite':
        return (
          <>
            <rect x="4" y="3" width="16" height="18" rx="2.5" fill={accentColor} fillOpacity="0.16" stroke={accentColor} strokeWidth="1.8" />
            <path d="M8 9h8M8 13h8M8 17h5" stroke={accentColor} strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="17" cy="17" r="3" fill={accentColor} />
          </>
        );
      case 'pdf-compress':
        return (
          <>
            <rect x="5" y="3" width="14" height="18" rx="2" stroke={accentColor} strokeWidth="1.8" />
            <path d="M12 6v5m0 0-2.5-2.5M12 11l2.5-2.5M12 18v-5m0 0-2.5 2.5M12 13l2.5 2.5" stroke={accentColor} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </>
        );
      case 'jpg-to-pdf':
        return (
          <>
            <rect x="3" y="4" width="10" height="10" rx="2" fill={accentColor} fillOpacity="0.18" stroke={accentColor} strokeWidth="1.7" />
            <circle cx="6.5" cy="7.5" r="1.2" fill={accentColor} />
            <path d="M4.5 12.5 8 9l3.5 3.5" stroke={accentColor} strokeWidth="1.6" strokeLinecap="round" />
            <rect x="12" y="10" width="9" height="11" rx="2" fill="#FFFFFF" stroke={accentColor} strokeWidth="1.8" />
            <path d="M14.5 14h4M14.5 17h3" stroke={accentColor} strokeWidth="1.6" strokeLinecap="round" />
          </>
        );
      case 'pdf-to-jpg':
        return (
          <>
            <rect x="3" y="3" width="10" height="12" rx="2" stroke={accentColor} strokeWidth="1.7" />
            <path d="M6 7h4M6 10h3" stroke={accentColor} strokeWidth="1.6" strokeLinecap="round" />
            <rect x="10" y="10" width="11" height="11" rx="2" fill={accentColor} fillOpacity="0.16" stroke={accentColor} strokeWidth="1.8" />
            <path d="M12 18.5 15.5 15l3.5 3.5" stroke={accentColor} strokeWidth="1.7" strokeLinecap="round" />
            <circle cx="18" cy="13.5" r="1.1" fill={accentColor} />
          </>
        );
      case 'pdf-merge':
        return (
          <>
            <rect x="3" y="4" width="8" height="11" rx="1.8" stroke={accentColor} strokeWidth="1.7" />
            <rect x="13" y="4" width="8" height="11" rx="1.8" stroke={accentColor} strokeWidth="1.7" />
            <path d="M7 15v3a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-3M12 14v7" stroke={accentColor} strokeWidth="1.8" strokeLinecap="round" />
          </>
        );
      case 'scan':
        return (
          <>
            <path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2" stroke={accentColor} strokeWidth="1.8" strokeLinecap="round" />
            <line x1="4" y1="12" x2="20" y2="12" stroke={accentColor} strokeWidth="2" strokeLinecap="round" />
            <rect x="7.5" y="7.5" width="9" height="9" rx="1.2" fill={accentColor} fillOpacity="0.16" />
          </>
        );
      case 'ocr':
        return (
          <>
            <rect x="3" y="4" width="18" height="16" rx="2.5" stroke={accentColor} strokeWidth="1.7" />
            <path d="M8 15 11.5 7 15 15M9.2 12.5h4.6" stroke={accentColor} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="17.5" cy="9" r="1.3" fill={accentColor} />
          </>
        );
      case 'resume':
        return (
          <>
            <rect x="4" y="3" width="16" height="18" rx="2.5" stroke={accentColor} strokeWidth="1.8" />
            <circle cx="9.5" cy="8.5" r="2" fill={accentColor} />
            <path d="M13.5 8h3.5M13.5 11h3.5M7.5 14.5h9M7.5 17.5h6.5" stroke={accentColor} strokeWidth="1.7" strokeLinecap="round" />
          </>
        );
      case 'invoice':
        return (
          <>
            <path d="M5 3h14v18l-2.5-1.6L14 21l-2-1.6L10 21l-2.5-1.6L5 21V3Z" fill={accentColor} fillOpacity="0.12" stroke={accentColor} strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M8.5 8h7M8.5 12h7M8.5 15.5h4" stroke={accentColor} strokeWidth="1.7" strokeLinecap="round" />
          </>
        );
      case 'sign':
        return (
          <>
            <path d="M4 17c2.5-5 4.5-6 5.5-2s2-6 4.5-4.5c1.5.9 1.5 4.5 6 4.5" stroke={accentColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="4" y1="20" x2="20" y2="20" stroke={accentColor} strokeWidth="1.7" strokeLinecap="round" />
            <path d="M15 4.5 19.5 9" stroke={accentColor} strokeWidth="1.8" strokeLinecap="round" />
          </>
        );

      // Category 02 — Image & Creative
      case 'img-convert':
        return (
          <>
            <rect x="3" y="4" width="10" height="10" rx="2" fill={accentColor} fillOpacity="0.16" stroke={accentColor} strokeWidth="1.8" />
            <rect x="11" y="10" width="10" height="10" rx="2" fill="#FFFFFF" stroke={accentColor} strokeWidth="1.8" />
            <path d="M16 5h3v3M8 19H5v-3" stroke={accentColor} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          </>
        );
      case 'img-compress':
        return (
          <>
            <rect x="4" y="4" width="16" height="16" rx="3" fill={accentColor} fillOpacity="0.14" stroke={accentColor} strokeWidth="1.8" />
            <path d="M7.5 15.5 11 12l2.5 2.5L16.5 11" stroke={accentColor} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="9" cy="8.5" r="1.4" fill={accentColor} />
          </>
        );
      case 'img-resize':
        return (
          <>
            <rect x="3" y="9" width="12" height="12" rx="2" fill={accentColor} fillOpacity="0.18" stroke={accentColor} strokeWidth="1.8" />
            <path d="M14 4h6v6M20 4l-7 7" stroke={accentColor} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </>
        );
      case 'remove-bg':
        return (
          <>
            <rect x="3" y="3" width="18" height="18" rx="3" stroke={accentColor} strokeWidth="1.7" strokeDasharray="3 2" />
            <circle cx="12" cy="10" r="3" fill={accentColor} />
            <path d="M7 18c1-2.8 3-4 5-4s4 1.2 5 4" stroke={accentColor} strokeWidth="1.8" strokeLinecap="round" />
          </>
        );
      case 'passport':
        return (
          <>
            <rect x="5" y="3" width="14" height="18" rx="2.5" fill={accentColor} fillOpacity="0.12" stroke={accentColor} strokeWidth="1.8" />
            <circle cx="12" cy="9.5" r="2.6" stroke={accentColor} strokeWidth="1.8" />
            <path d="M8 17.5c.8-2.2 2.3-3.2 4-3.2s3.2 1 4 3.2" stroke={accentColor} strokeWidth="1.8" strokeLinecap="round" />
          </>
        );
      case 'thumbnail':
        return (
          <>
            <rect x="3" y="5" width="18" height="14" rx="2.5" fill={accentColor} fillOpacity="0.14" stroke={accentColor} strokeWidth="1.8" />
            <polygon points="10,9.5 15.5,12 10,14.5" fill={accentColor} />
          </>
        );
      case 'design':
        return (
          <>
            <circle cx="9.5" cy="9.5" r="4.5" fill={accentColor} fillOpacity="0.2" stroke={accentColor} strokeWidth="1.8" />
            <rect x="11" y="11" width="8.5" height="8.5" rx="2" fill="#FFFFFF" stroke={accentColor} strokeWidth="1.8" />
          </>
        );
      case 'icon-gen':
        return (
          <>
            <rect x="4" y="4" width="7" height="7" rx="2" fill={accentColor} />
            <rect x="13" y="4" width="7" height="7" rx="2" fill={accentColor} fillOpacity="0.35" />
            <rect x="4" y="13" width="7" height="7" rx="2" fill={accentColor} fillOpacity="0.35" />
            <rect x="13" y="13" width="7" height="7" rx="2" stroke={accentColor} strokeWidth="1.8" />
          </>
        );
      case 'photo':
        return (
          <>
            <circle cx="12" cy="12" r="8" stroke={accentColor} strokeWidth="1.8" />
            <circle cx="12" cy="12" r="3.5" fill={accentColor} fillOpacity="0.22" stroke={accentColor} strokeWidth="1.8" />
            <path d="M12 4v3M12 17v3M4 12h3M17 12h3" stroke={accentColor} strokeWidth="1.6" strokeLinecap="round" />
          </>
        );
      case 'enhance':
        return (
          <>
            <path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2L12 3Z" fill={accentColor} fillOpacity="0.18" stroke={accentColor} strokeWidth="1.8" strokeLinejoin="round" />
          </>
        );

      // Category 03 — Calculators & Finance
      case 'age':
        return (
          <>
            <rect x="4" y="5" width="16" height="15" rx="2.5" stroke={accentColor} strokeWidth="1.8" />
            <path d="M8 3v4M16 3v4M4 10h16" stroke={accentColor} strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="12" cy="15" r="2.2" fill={accentColor} />
          </>
        );
      case 'calculator':
        return (
          <>
            <rect x="4" y="3" width="16" height="18" rx="2.5" stroke={accentColor} strokeWidth="1.8" />
            <rect x="7" y="6" width="10" height="3.5" rx="1" fill={accentColor} fillOpacity="0.2" />
            <circle cx="8.5" cy="13.5" r="1.1" fill={accentColor} />
            <circle cx="12" cy="13.5" r="1.1" fill={accentColor} />
            <circle cx="15.5" cy="13.5" r="1.1" fill={accentColor} />
            <circle cx="8.5" cy="17" r="1.1" fill={accentColor} />
            <rect x="11" y="16" width="5.5" height="2" rx="1" fill={accentColor} />
          </>
        );
      case 'mortgage':
        return (
          <>
            <path d="M4 11.5 12 4l8 7.5V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19v-7.5Z" fill={accentColor} fillOpacity="0.14" stroke={accentColor} strokeWidth="1.8" strokeLinejoin="round" />
            <rect x="9.5" y="13" width="5" height="7.5" rx="1" stroke={accentColor} strokeWidth="1.7" />
          </>
        );
      case 'loan':
        return (
          <>
            <circle cx="12" cy="12" r="8" fill={accentColor} fillOpacity="0.14" stroke={accentColor} strokeWidth="1.8" />
            <path d="M12 7v10M9.5 10c0-1.1 1.1-2 2.5-2s2.5.9 2.5 2-1.1 1.7-2.5 2-2.5.9-2.5 2 1.1 2 2.5 2 2.5-.9 2.5-2" stroke={accentColor} strokeWidth="1.7" strokeLinecap="round" />
          </>
        );
      case 'salary':
        return (
          <>
            <rect x="3" y="6" width="18" height="12" rx="2.5" fill={accentColor} fillOpacity="0.14" stroke={accentColor} strokeWidth="1.8" />
            <circle cx="12" cy="12" r="2.8" stroke={accentColor} strokeWidth="1.8" />
            <circle cx="6.5" cy="12" r="1" fill={accentColor} />
            <circle cx="17.5" cy="12" r="1" fill={accentColor} />
          </>
        );
      case 'tax':
        return (
          <>
            <rect x="4" y="3" width="16" height="18" rx="2.5" stroke={accentColor} strokeWidth="1.8" />
            <path d="M8.5 15.5 15.5 8.5" stroke={accentColor} strokeWidth="1.9" strokeLinecap="round" />
            <circle cx="9.2" cy="9.2" r="1.4" fill={accentColor} />
            <circle cx="14.8" cy="14.8" r="1.4" fill={accentColor} />
          </>
        );
      case 'interest':
        return (
          <>
            <path d="M4 19h16" stroke={accentColor} strokeWidth="1.8" strokeLinecap="round" />
            <path d="M5 16 10 11.5l3.5 2.5L19 7" stroke={accentColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M15 7h4v4" stroke={accentColor} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </>
        );
      case 'grade':
        return (
          <>
            <path d="M3 9.5 12 5l9 4.5-9 4.5-9-4.5Z" fill={accentColor} fillOpacity="0.18" stroke={accentColor} strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M7 12v4.5c0 1.4 2.2 2.5 5 2.5s5-1.1 5-2.5V12" stroke={accentColor} strokeWidth="1.8" strokeLinecap="round" />
          </>
        );
      case 'fitness':
        return (
          <>
            <path d="M3.5 12h4l2.2-5 3.6 10 2.2-5h5" stroke={accentColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </>
        );
      case 'construct':
        return (
          <>
            <path d="M4 20 20 4v16H4Z" fill={accentColor} fillOpacity="0.14" stroke={accentColor} strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M13 17h4v-4" stroke={accentColor} strokeWidth="1.7" strokeLinecap="round" />
          </>
        );

      // Category 04 — Video & Audio
      case 'video-compress':
        return (
          <>
            <rect x="3" y="6" width="13" height="12" rx="2.5" fill={accentColor} fillOpacity="0.16" stroke={accentColor} strokeWidth="1.8" />
            <path d="M16 10.5 21 7.5v9l-5-3" stroke={accentColor} strokeWidth="1.8" strokeLinejoin="round" />
          </>
        );
      case 'extract':
        return (
          <>
            <circle cx="9" cy="17" r="2.8" fill={accentColor} />
            <circle cx="17.5" cy="15" r="2.5" stroke={accentColor} strokeWidth="1.8" />
            <path d="M11.8 17V6l8.2-1.8V15" stroke={accentColor} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </>
        );
      case 'video-cut':
        return (
          <>
            <rect x="3" y="6" width="18" height="12" rx="2.5" stroke={accentColor} strokeWidth="1.8" />
            <line x1="10" y1="6" x2="10" y2="18" stroke={accentColor} strokeWidth="1.8" strokeDasharray="2 2" />
            <line x1="15" y1="6" x2="15" y2="18" stroke={accentColor} strokeWidth="2" />
          </>
        );
      case 'ringtone':
        return (
          <>
            <path d="M5 12v0M8.5 8v8M12 5v14M15.5 8v8M19 11v2" stroke={accentColor} strokeWidth="2.1" strokeLinecap="round" />
          </>
        );
      case 'gif':
        return (
          <>
            <rect x="3" y="5" width="18" height="14" rx="3" fill={accentColor} fillOpacity="0.14" stroke={accentColor} strokeWidth="1.8" />
            <path d="M7.5 14v-4h3M12.5 10v4M15 14v-4h2.5M15 12h2" stroke={accentColor} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          </>
        );
      case 'audio':
        return (
          <>
            <path d="M4 13a8 8 0 0 1 16 0" stroke={accentColor} strokeWidth="1.8" strokeLinecap="round" />
            <rect x="4" y="13" width="3.5" height="6" rx="1.5" fill={accentColor} />
            <rect x="16.5" y="13" width="3.5" height="6" rx="1.5" fill={accentColor} />
          </>
        );
      case 'screen':
        return (
          <>
            <rect x="3" y="4" width="18" height="13" rx="2.5" stroke={accentColor} strokeWidth="1.8" />
            <circle cx="12" cy="10.5" r="3" fill={accentColor} />
            <path d="M8.5 20h7" stroke={accentColor} strokeWidth="1.8" strokeLinecap="round" />
          </>
        );
      case 'speech':
        return (
          <>
            <rect x="3" y="5" width="14" height="11" rx="2.5" fill={accentColor} fillOpacity="0.16" stroke={accentColor} strokeWidth="1.8" />
            <path d="M7 16v3.5L11 16M19.5 8.5c1.2 1.2 1.2 3.8 0 5" stroke={accentColor} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </>
        );
      case 'voice':
        return (
          <>
            <rect x="9" y="4" width="6" height="10" rx="3" fill={accentColor} fillOpacity="0.2" stroke={accentColor} strokeWidth="1.8" />
            <path d="M6.5 11.5a5.5 5.5 0 0 0 11 0M12 17v3.5M9 20.5h6" stroke={accentColor} strokeWidth="1.8" strokeLinecap="round" />
          </>
        );
      case 'subtitle':
        return (
          <>
            <rect x="3" y="5" width="18" height="14" rx="2.5" stroke={accentColor} strokeWidth="1.8" />
            <path d="M6.5 13h5M13.5 13h4M6.5 16h3M11.5 16h6" stroke={accentColor} strokeWidth="1.8" strokeLinecap="round" />
          </>
        );

      // Category 05 — Developer & Everyday Utilities
      case 'qr':
        return (
          <>
            <rect x="4" y="4" width="6" height="6" rx="1" stroke={accentColor} strokeWidth="1.8" />
            <rect x="14" y="4" width="6" height="6" rx="1" stroke={accentColor} strokeWidth="1.8" />
            <rect x="4" y="14" width="6" height="6" rx="1" stroke={accentColor} strokeWidth="1.8" />
            <rect x="14" y="14" width="2.5" height="2.5" fill={accentColor} />
            <rect x="17.5" y="17.5" width="2.5" height="2.5" fill={accentColor} />
          </>
        );
      case 'words':
        return (
          <>
            <path d="M4 6h16M4 10.5h12M4 15h14M4 19.5h8" stroke={accentColor} strokeWidth="1.9" strokeLinecap="round" />
          </>
        );
      case 'fonts':
        return (
          <>
            <path d="M5 18 10 6l5 12M6.8 14h6.4" stroke={accentColor} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M16.5 18v-5.5a2 2 0 0 1 3-1.7" stroke={accentColor} strokeWidth="1.8" strokeLinecap="round" />
          </>
        );
      case 'typing':
        return (
          <>
            <rect x="3" y="6" width="18" height="12" rx="2.5" stroke={accentColor} strokeWidth="1.8" />
            <path d="M6.5 10h2M11 10h2M15.5 10h2M8 14h8" stroke={accentColor} strokeWidth="1.8" strokeLinecap="round" />
          </>
        );
      case 'dev':
        return (
          <>
            <path d="M8 8 4 12l4 4M16 8l4 4-4 4M13.5 6l-3 12" stroke={accentColor} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          </>
        );
      case 'password':
        return (
          <>
            <rect x="5" y="10" width="14" height="10" rx="2.5" fill={accentColor} fillOpacity="0.16" stroke={accentColor} strokeWidth="1.8" />
            <path d="M8.5 10V7.5a3.5 3.5 0 0 1 7 0V10" stroke={accentColor} strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="12" cy="15" r="1.4" fill={accentColor} />
          </>
        );
      case 'seo':
        return (
          <>
            <circle cx="11" cy="11" r="6.5" fill={accentColor} fillOpacity="0.14" stroke={accentColor} strokeWidth="1.8" />
            <path d="M16 16l4 4M8.5 11.5l1.8 1.8 3.2-3.8" stroke={accentColor} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </>
        );
      case 'link':
        return (
          <>
            <path d="M10 14a4 4 0 0 1 0-5.6l2-2a4 4 0 0 1 5.6 5.6l-1 1M14 10a4 4 0 0 1 0 5.6l-2 2a4 4 0 0 1-5.6-5.6l1-1" stroke={accentColor} strokeWidth="1.9" strokeLinecap="round" />
          </>
        );
      case 'units':
        return (
          <>
            <path d="M4 9h16M16 5l4 4-4 4M20 15H4M8 11l-4 4 4 4" stroke={accentColor} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </>
        );
      case 'community':
        return (
          <>
            <circle cx="8" cy="9" r="3" fill={accentColor} fillOpacity="0.18" stroke={accentColor} strokeWidth="1.8" />
            <circle cx="17" cy="8" r="2.5" fill={accentColor} fillOpacity="0.12" stroke={accentColor} strokeWidth="1.7" />
            <path d="M3.5 19c.6-3 2.2-4.5 4.5-4.5s3.9 1.5 4.5 4.5M14 14.5c2.8-.8 5.1.8 6 3.8" stroke={accentColor} strokeWidth="1.8" strokeLinecap="round" />
          </>
        );
      case 'ai-assistant':
        return (
          <>
            <path d="M12 3.2 14 9l5.8 2-5.8 2-2 5.8-2-5.8-5.8-2L10 9l2-5.8Z" fill={accentColor} fillOpacity="0.14" stroke={accentColor} strokeWidth="1.7" strokeLinejoin="round" />
            <path d="m19 15.5.9 2.2 2.1.8-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.8.9-2.2Z" fill={accentColor} />
            <circle cx="5" cy="18.5" r="1.2" fill={accentColor} />
          </>
        );
      case 'time':
      default:
        return (
          <>
            <circle cx="12" cy="13" r="7.5" fill={accentColor} fillOpacity="0.14" stroke={accentColor} strokeWidth="1.8" />
            <path d="M12 9.5V13l2.8 1.8M9.5 3h5" stroke={accentColor} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </>
        );
    }
  };

  return (
    <div
      className={`inline-flex items-center justify-center shrink-0 border border-black/5 ${SIZE_CLASSES[size]} ${className}`}
      style={{ backgroundColor: secondaryColor }}
      aria-label={`${name} icon`}
      role="img"
    >
      <svg
        width={s}
        height={s}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {renderGlyph()}
      </svg>
    </div>
  );
};

export const ProductHeroArtwork: React.FC<{ product: Product }> = ({ product }) => {
  return (
    <div
      className="relative w-full aspect-[16/10] rounded-3xl overflow-hidden border border-[#DADCE0] flex items-center justify-center p-8"
      style={{ backgroundColor: product.secondaryColor }}
    >
      {/* Subtle geometric editorial canvas */}
      <svg
        className="absolute inset-0 w-full h-full opacity-40"
        viewBox="0 0 800 500"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <circle cx="680" cy="100" r="180" fill={product.accentColor} fillOpacity="0.12" />
        <circle cx="120" cy="420" r="140" fill={product.accentColor} fillOpacity="0.09" />
        <rect x="64" y="64" width="672" height="372" rx="28" stroke={product.accentColor} strokeOpacity="0.18" strokeWidth="1.5" />
      </svg>

      {/* Clean conceptual workspace mockup */}
      <div className="relative z-10 w-full max-w-md bg-white rounded-2xl border border-[#DADCE0] p-6 shadow-sm">
        <div className="flex items-center gap-3 pb-4 border-b border-[#F1F3F4]">
          <ProductIcon
            iconKey={product.iconKey}
            accentColor={product.accentColor}
            secondaryColor={product.secondaryColor}
            name={product.name}
            size="md"
          />
          <div className="min-w-0">
            <div className="font-display font-semibold text-[#202124] truncate">{product.name}</div>
            <div className="text-xs text-[#5F6368] truncate">{product.lifecycleStatus} · Zunify Ecosystem</div>
          </div>
        </div>
        <div className="mt-4 space-y-3">
          {product.features.slice(0, 3).map((feat) => (
            <div key={feat.id} className="flex items-start gap-3">
              <div
                className="w-2 h-2 rounded-full mt-2 shrink-0"
                style={{ backgroundColor: product.accentColor }}
                aria-hidden="true"
              />
              <div>
                <div className="text-sm font-medium text-[#202124]">{feat.title}</div>
                <div className="text-xs text-[#5F6368] line-clamp-1">{feat.description}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
