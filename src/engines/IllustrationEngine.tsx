import React, { useState } from 'react';
import type { DifferenceItem, LessonIllustrationSpec, SceneHotspot, StoryFrame } from '../types';

/**
 * 2D Educational Vector Illustration Engine
 * Renders crisp, expressive children's storybook illustrations with consistent characters,
 * recognizable everyday objects (zero emoji placeholders), interactive hotspots,
 * and genuine A/B visual differences for Cambridge Speaking practice.
 */

interface ObjectIconProps {
  objectKey: string;
  size?: number;
  className?: string;
}

export const IllustratedObject: React.FC<ObjectIconProps> = ({ objectKey, size = 72, className = '' }) => {
  const key = objectKey.toLowerCase();

  const renderShape = () => {
    switch (key) {
      case 'ball':
      case 'football':
        return (
          <g>
            <circle cx="50" cy="50" r="34" fill="#EF4444" stroke="#1E293B" strokeWidth="3.5" />
            <path d="M22 36 Q50 50 78 36" fill="none" stroke="#FEF2F2" strokeWidth="4" />
            <path d="M22 64 Q50 50 78 64" fill="none" stroke="#FEF2F2" strokeWidth="4" />
            <circle cx="38" cy="36" r="6" fill="#FCA5A5" opacity="0.6" />
          </g>
        );
      case 'apple':
        return (
          <g>
            <path d="M50 28 C34 22 20 36 22 56 C24 76 38 86 50 82 C62 86 76 76 78 56 C80 36 66 22 50 28 Z" fill="#DC2626" stroke="#1E293B" strokeWidth="3.5" />
            <path d="M50 28 Q52 14 60 12" fill="none" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
            <path d="M54 20 Q68 12 72 24 Q60 28 54 20 Z" fill="#16A34A" stroke="#1E293B" strokeWidth="2.5" />
            <ellipse cx="36" cy="46" rx="5" ry="9" fill="#FCA5A5" opacity="0.55" transform="rotate(-18 36 46)" />
          </g>
        );
      case 'banana':
        return (
          <g>
            <path d="M24 68 C34 82 68 78 80 42 C82 32 76 22 70 22 C66 44 48 60 24 62 Z" fill="#FACC15" stroke="#1E293B" strokeWidth="3.5" strokeLinejoin="round" />
            <path d="M70 22 L75 16" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
            <path d="M24 65 L18 68" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
          </g>
        );
      case 'cake':
      case 'bread':
        return (
          <g>
            <rect x="20" y="48" width="60" height="34" rx="6" fill="#FDE68A" stroke="#1E293B" strokeWidth="3.5" />
            <path d="M20 56 Q30 66 40 56 Q50 66 60 56 Q70 66 80 56 L80 48 L20 48 Z" fill="#F472B6" stroke="#1E293B" strokeWidth="3" />
            <rect x="47" y="28" width="6" height="20" fill="#60A5FA" stroke="#1E293B" strokeWidth="2.5" />
            <path d="M50 14 C44 22 46 28 50 28 C54 28 56 22 50 14 Z" fill="#F97316" stroke="#1E293B" strokeWidth="2" />
          </g>
        );
      case 'book':
      case 'notebook':
        return (
          <g>
            <rect x="20" y="18" width="58" height="66" rx="6" fill="#2563EB" stroke="#1E293B" strokeWidth="3.5" />
            <rect x="28" y="18" width="50" height="66" rx="5" fill="#3B82F6" stroke="#1E293B" strokeWidth="3.5" />
            <rect x="38" y="30" width="30" height="16" rx="3" fill="#FAF9F6" stroke="#1E293B" strokeWidth="2.5" />
            <line x1="38" y1="58" x2="68" y2="58" stroke="#BFDBFE" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="38" y1="68" x2="60" y2="68" stroke="#BFDBFE" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        );
      case 'bag':
      case 'backpack':
        return (
          <g>
            <path d="M36 26 C36 14 64 14 64 26" fill="none" stroke="#1E293B" strokeWidth="4.5" />
            <rect x="24" y="26" width="52" height="58" rx="14" fill="#EA580C" stroke="#1E293B" strokeWidth="3.5" />
            <rect x="32" y="50" width="36" height="24" rx="6" fill="#FB923C" stroke="#1E293B" strokeWidth="3" />
            <line x1="34" y1="58" x2="66" y2="58" stroke="#1E293B" strokeWidth="2.5" />
            <circle cx="50" cy="58" r="3.5" fill="#FACC15" stroke="#1E293B" strokeWidth="2" />
          </g>
        );
      case 'pencil':
      case 'pen':
        return (
          <g transform="rotate(-35 50 50)">
            <rect x="40" y="18" width="20" height="52" fill="#FACC15" stroke="#1E293B" strokeWidth="3.5" />
            <rect x="40" y="12" width="20" height="10" rx="3" fill="#F472B6" stroke="#1E293B" strokeWidth="3" />
            <polygon points="40,70 60,70 50,88" fill="#FDE68A" stroke="#1E293B" strokeWidth="3.5" />
            <polygon points="46,81 54,81 50,88" fill="#1E293B" />
          </g>
        );
      case 'bike':
      case 'bicycle':
        return (
          <g>
            <circle cx="28" cy="68" r="16" fill="none" stroke="#1E293B" strokeWidth="4.5" />
            <circle cx="72" cy="68" r="16" fill="none" stroke="#1E293B" strokeWidth="4.5" />
            <path d="M28 68 L46 42 L68 42 L72 68 M46 42 L52 68 L28 68" fill="none" stroke="#0284C7" strokeWidth="4.5" strokeLinejoin="round" />
            <line x1="40" y1="36" x2="52" y2="36" stroke="#1E293B" strokeWidth="5" strokeLinecap="round" />
            <path d="M66 42 L64 30 L74 28" fill="none" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
          </g>
        );
      case 'car':
      case 'bus':
        return (
          <g>
            <path d="M16 58 L24 36 L74 36 L84 58 Z" fill="#2563EB" stroke="#1E293B" strokeWidth="3.5" strokeLinejoin="round" />
            <rect x="12" y="54" width="76" height="22" rx="8" fill="#3B82F6" stroke="#1E293B" strokeWidth="3.5" />
            <rect x="28" y="40" width="18" height="14" rx="2" fill="#E0F2FE" stroke="#1E293B" strokeWidth="2.5" />
            <rect x="52" y="40" width="18" height="14" rx="2" fill="#E0F2FE" stroke="#1E293B" strokeWidth="2.5" />
            <circle cx="28" cy="76" r="10" fill="#334155" stroke="#1E293B" strokeWidth="3" />
            <circle cx="72" cy="76" r="10" fill="#334155" stroke="#1E293B" strokeWidth="3" />
          </g>
        );
      case 'boat':
      case 'ship':
        return (
          <g>
            <path d="M16 64 L84 64 L74 82 L26 82 Z" fill="#D97706" stroke="#1E293B" strokeWidth="3.5" strokeLinejoin="round" />
            <line x1="50" y1="18" x2="50" y2="64" stroke="#78350F" strokeWidth="4.5" />
            <polygon points="50,20 78,56 50,56" fill="#FAF9F6" stroke="#1E293B" strokeWidth="3" />
            <polygon points="48,26 24,56 48,56" fill="#38BDF8" stroke="#1E293B" strokeWidth="3" />
          </g>
        );
      case 'plane':
      case 'airplane':
        return (
          <g>
            <path d="M14 54 L86 38 L82 52 L16 62 Z" fill="#E2E8F0" stroke="#1E293B" strokeWidth="3.5" strokeLinejoin="round" />
            <polygon points="42,48 62,20 70,22 56,48" fill="#0EA5E9" stroke="#1E293B" strokeWidth="3" />
            <polygon points="42,56 58,82 66,80 54,54" fill="#0284C7" stroke="#1E293B" strokeWidth="3" />
            <circle cx="68" cy="46" r="3" fill="#1E293B" />
          </g>
        );
      case 'dog':
      case 'puppy':
        return (
          <g>
            <ellipse cx="50" cy="64" rx="24" ry="18" fill="#B45309" stroke="#1E293B" strokeWidth="3.5" />
            <circle cx="50" cy="38" r="18" fill="#D97706" stroke="#1E293B" strokeWidth="3.5" />
            <ellipse cx="31" cy="40" rx="7" ry="14" fill="#92400E" stroke="#1E293B" strokeWidth="3" />
            <ellipse cx="69" cy="40" rx="7" ry="14" fill="#92400E" stroke="#1E293B" strokeWidth="3" />
            <circle cx="43" cy="35" r="3" fill="#1E293B" />
            <circle cx="57" cy="35" r="3" fill="#1E293B" />
            <ellipse cx="50" cy="43" rx="5" ry="3.5" fill="#1E293B" />
            <path d="M44 48 Q50 53 56 48" fill="none" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
            <rect x="38" y="53" width="24" height="6" rx="3" fill="#DC2626" stroke="#1E293B" strokeWidth="2" />
          </g>
        );
      case 'cat':
        return (
          <g>
            <polygon points="28,36 34,16 46,30" fill="#F59E0B" stroke="#1E293B" strokeWidth="3" />
            <polygon points="72,36 66,16 54,30" fill="#F59E0B" stroke="#1E293B" strokeWidth="3" />
            <circle cx="50" cy="48" r="22" fill="#FBBF24" stroke="#1E293B" strokeWidth="3.5" />
            <circle cx="42" cy="45" r="3" fill="#1E293B" />
            <circle cx="58" cy="45" r="3" fill="#1E293B" />
            <polygon points="47,51 53,51 50,55" fill="#EC4899" />
            <line x1="22" y1="50" x2="36" y2="52" stroke="#1E293B" strokeWidth="2.5" />
            <line x1="22" y1="57" x2="36" y2="56" stroke="#1E293B" strokeWidth="2.5" />
            <line x1="78" y1="50" x2="64" y2="52" stroke="#1E293B" strokeWidth="2.5" />
            <line x1="78" y1="57" x2="64" y2="56" stroke="#1E293B" strokeWidth="2.5" />
          </g>
        );
      case 'duck':
      case 'bird':
        return (
          <g>
            <ellipse cx="48" cy="64" rx="26" ry="17" fill="#FACC15" stroke="#1E293B" strokeWidth="3.5" />
            <circle cx="64" cy="38" r="14" fill="#FDE047" stroke="#1E293B" strokeWidth="3.5" />
            <path d="M76 38 L90 42 L76 46 Z" fill="#EA580C" stroke="#1E293B" strokeWidth="2.5" />
            <circle cx="68" cy="35" r="2.8" fill="#1E293B" />
            <path d="M36 62 Q48 52 58 64" fill="none" stroke="#CA8A04" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        );
      case 'fish':
        return (
          <g>
            <polygon points="14,34 34,50 14,66" fill="#0EA5E9" stroke="#1E293B" strokeWidth="3.5" strokeLinejoin="round" />
            <ellipse cx="56" cy="50" rx="28" ry="20" fill="#38BDF8" stroke="#1E293B" strokeWidth="3.5" />
            <circle cx="70" cy="46" r="3.5" fill="#1E293B" />
            <path d="M52 34 Q46 50 52 66" fill="none" stroke="#0284C7" strokeWidth="3" />
          </g>
        );
      case 'elephant':
        return (
          <g>
            <ellipse cx="26" cy="48" rx="14" ry="20" fill="#94A3B8" stroke="#1E293B" strokeWidth="3.5" />
            <ellipse cx="74" cy="48" rx="14" ry="20" fill="#94A3B8" stroke="#1E293B" strokeWidth="3.5" />
            <circle cx="50" cy="46" r="22" fill="#CBD5E1" stroke="#1E293B" strokeWidth="3.5" />
            <path d="M46 56 Q48 80 60 80" fill="none" stroke="#94A3B8" strokeWidth="9" strokeLinecap="round" />
            <circle cx="42" cy="42" r="3" fill="#1E293B" />
            <circle cx="58" cy="42" r="3" fill="#1E293B" />
          </g>
        );
      case 'kite':
        return (
          <g>
            <polygon points="50,12 78,42 50,74 22,42" fill="#FACC15" stroke="#1E293B" strokeWidth="3.5" strokeLinejoin="round" />
            <polygon points="50,12 78,42 50,42" fill="#F97316" stroke="#1E293B" strokeWidth="2.5" />
            <polygon points="22,42 50,42 50,74" fill="#0EA5E9" stroke="#1E293B" strokeWidth="2.5" />
            <path d="M50 74 Q42 84 54 90" fill="none" stroke="#1E293B" strokeWidth="3" />
          </g>
        );
      case 'hat':
      case 'cap':
        return (
          <g>
            <path d="M22 60 C22 30 78 30 78 60 Z" fill="#1D4ED8" stroke="#1E293B" strokeWidth="3.5" />
            <ellipse cx="52" cy="62" rx="38" ry="10" fill="#2563EB" stroke="#1E293B" strokeWidth="3.5" />
            <rect x="26" y="50" width="48" height="8" fill="#FACC15" stroke="#1E293B" strokeWidth="2" />
          </g>
        );
      case 'shirt':
      case 'tshirt':
      case 'jacket':
        return (
          <g>
            <path d="M30 22 L40 22 Q50 32 60 22 L70 22 L86 38 L74 50 L68 44 L68 82 L32 82 L32 44 L26 50 L14 38 Z" fill="#0D9488" stroke="#1E293B" strokeWidth="3.5" strokeLinejoin="round" />
            <circle cx="50" cy="48" r="6" fill="#FACC15" stroke="#1E293B" strokeWidth="2" />
          </g>
        );
      case 'clock':
      case 'watch':
        return (
          <g>
            <circle cx="50" cy="52" r="32" fill="#FAF9F6" stroke="#162C53" strokeWidth="5" />
            <circle cx="50" cy="52" r="3" fill="#162C53" />
            <line x1="50" y1="52" x2="50" y2="30" stroke="#162C53" strokeWidth="4" strokeLinecap="round" />
            <line x1="50" y1="52" x2="66" y2="52" stroke="#EA580C" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        );
      case 'umbrella':
        return (
          <g>
            <path d="M16 52 C18 22 82 22 84 52 Z" fill="#EF4444" stroke="#1E293B" strokeWidth="3.5" />
            <path d="M38 52 C40 26 60 26 62 52 Z" fill="#FAF9F6" stroke="#1E293B" strokeWidth="2.5" />
            <path d="M50 52 L50 80 C50 88 60 88 60 80" fill="none" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
          </g>
        );
      case 'camera':
        return (
          <g>
            <rect x="16" y="32" width="68" height="46" rx="10" fill="#334155" stroke="#1E293B" strokeWidth="3.5" />
            <rect x="34" y="22" width="22" height="12" rx="4" fill="#475569" stroke="#1E293B" strokeWidth="3" />
            <circle cx="50" cy="55" r="15" fill="#38BDF8" stroke="#FAF9F6" strokeWidth="4" />
            <circle cx="72" cy="42" r="4" fill="#FACC15" />
          </g>
        );
      case 'guitar':
      case 'music':
        return (
          <g>
            <circle cx="42" cy="66" r="18" fill="#D97706" stroke="#1E293B" strokeWidth="3.5" />
            <circle cx="52" cy="48" r="12" fill="#F59E0B" stroke="#1E293B" strokeWidth="3.5" />
            <line x1="58" y1="40" x2="80" y2="18" stroke="#78350F" strokeWidth="7" strokeLinecap="round" />
            <circle cx="44" cy="64" r="6" fill="#451A03" />
          </g>
        );
      case 'cup':
      case 'juice':
      case 'milk':
        return (
          <g>
            <rect x="26" y="34" width="40" height="46" rx="6" fill="#38BDF8" stroke="#1E293B" strokeWidth="3.5" />
            <path d="M66 44 C80 44 80 68 66 68" fill="none" stroke="#1E293B" strokeWidth="4" />
            <rect x="30" y="38" width="32" height="10" rx="3" fill="#FAF9F6" />
          </g>
        );
      case 'flower':
      case 'tree':
        return (
          <g>
            <rect x="44" y="54" width="12" height="32" rx="3" fill="#78350F" stroke="#1E293B" strokeWidth="3" />
            <circle cx="50" cy="36" r="22" fill="#16A34A" stroke="#1E293B" strokeWidth="3.5" />
            <circle cx="34" cy="44" r="14" fill="#22C55E" stroke="#1E293B" strokeWidth="3" />
            <circle cx="66" cy="44" r="14" fill="#22C55E" stroke="#1E293B" strokeWidth="3" />
          </g>
        );
      case 'tent':
        return (
          <g>
            <polygon points="50,18 86,78 14,78" fill="#FACC15" stroke="#1E293B" strokeWidth="3.5" strokeLinejoin="round" />
            <polygon points="50,42 64,78 36,78" fill="#162C53" stroke="#1E293B" strokeWidth="3" />
          </g>
        );
      case 'sun':
      case 'weather':
        return (
          <g>
            <circle cx="50" cy="50" r="22" fill="#FACC15" stroke="#EA580C" strokeWidth="3.5" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <line
                key={deg}
                x1="50"
                y1="14"
                x2="50"
                y2="22"
                stroke="#EA580C"
                strokeWidth="4"
                strokeLinecap="round"
                transform={`rotate(${deg} 50 50)`}
              />
            ))}
          </g>
        );
      case 'chair':
      case 'table':
        return (
          <g>
            <rect x="24" y="20" width="52" height="28" rx="4" fill="#B45309" stroke="#1E293B" strokeWidth="3.5" />
            <rect x="20" y="48" width="60" height="10" rx="3" fill="#D97706" stroke="#1E293B" strokeWidth="3.5" />
            <line x1="26" y1="58" x2="26" y2="84" stroke="#78350F" strokeWidth="5" strokeLinecap="round" />
            <line x1="74" y1="58" x2="74" y2="84" stroke="#78350F" strokeWidth="5" strokeLinecap="round" />
          </g>
        );
      case 'shoe':
      case 'shoes':
        return (
          <g>
            <path d="M20 62 L24 36 L44 40 L54 54 L80 58 C86 60 86 74 78 74 L20 74 Z" fill="#EF4444" stroke="#1E293B" strokeWidth="3.5" strokeLinejoin="round" />
            <rect x="20" y="68" width="62" height="7" rx="3" fill="#FAF9F6" stroke="#1E293B" strokeWidth="2.5" />
          </g>
        );
      case 'robot':
      case 'toy':
        return (
          <g>
            <line x1="50" y1="12" x2="50" y2="24" stroke="#1E293B" strokeWidth="3.5" />
            <circle cx="50" cy="12" r="4" fill="#EF4444" />
            <rect x="28" y="24" width="44" height="30" rx="8" fill="#60A5FA" stroke="#1E293B" strokeWidth="3.5" />
            <circle cx="40" cy="38" r="4.5" fill="#FACC15" stroke="#1E293B" strokeWidth="2" />
            <circle cx="60" cy="38" r="4.5" fill="#FACC15" stroke="#1E293B" strokeWidth="2" />
            <rect x="32" y="56" width="36" height="28" rx="6" fill="#0D9488" stroke="#1E293B" strokeWidth="3.5" />
          </g>
        );
      case 'house':
      case 'school':
      case 'hospital':
        return (
          <g>
            <polygon points="50,16 86,44 14,44" fill="#EA580C" stroke="#1E293B" strokeWidth="3.5" strokeLinejoin="round" />
            <rect x="22" y="44" width="56" height="40" fill="#FEF3C7" stroke="#1E293B" strokeWidth="3.5" />
            <rect x="42" y="58" width="16" height="26" fill="#92400E" stroke="#1E293B" strokeWidth="3" />
            <rect x="28" y="52" width="10" height="10" fill="#38BDF8" stroke="#1E293B" strokeWidth="2" />
            <rect x="62" y="52" width="10" height="10" fill="#38BDF8" stroke="#1E293B" strokeWidth="2" />
          </g>
        );
      default:
        return (
          <g>
            <rect x="18" y="22" width="64" height="56" rx="12" fill="#0D9488" stroke="#1E293B" strokeWidth="3.5" />
            <polygon points="50,32 56,44 70,46 60,55 62,68 50,62 38,68 40,55 30,46 44,44" fill="#FACC15" stroke="#1E293B" strokeWidth="2.5" />
          </g>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={className}
      aria-label={objectKey}
      role="img"
    >
      {renderShape()}
    </svg>
  );
};

interface SceneIllustrationProps {
  spec: LessonIllustrationSpec;
  variant?: 'default' | 'diffA' | 'diffB';
  differences?: DifferenceItem[];
  storyFrame?: StoryFrame;
  hotspots?: SceneHotspot[];
  showHotspotLabels?: boolean;
  onHotspotClick?: (hotspot: SceneHotspot) => void;
  highlightedHotspotId?: string | null;
  preferGeneratedHero?: boolean;
  className?: string;
}

const THEME_PALETTES: Record<
  string,
  { skyTop: string; skyBot: string; ground: string; groundAccent: string; backdrop: string }
> = {
  park: { skyTop: '#BAE6FD', skyBot: '#E0F2FE', ground: '#86EFAC', groundAccent: '#4ADE80', backdrop: '#22C55E' },
  beach: { skyTop: '#7DD3FC', skyBot: '#E0F2FE', ground: '#FDE68A', groundAccent: '#0284C7', backdrop: '#38BDF8' },
  classroom: { skyTop: '#FEF9C3', skyBot: '#FEF3C7', ground: '#E2E8F0', groundAccent: '#CBD5E1', backdrop: '#0F766E' },
  kitchen: { skyTop: '#FFF7ED', skyBot: '#FFEDD5', ground: '#E7E5E4', groundAccent: '#D6D3D1', backdrop: '#FDBA74' },
  zoo: { skyTop: '#BAE6FD', skyBot: '#F0F9FF', ground: '#A7F3D0', groundAccent: '#6EE7B7', backdrop: '#15803D' },
  farm: { skyTop: '#93C5FD', skyBot: '#DBEAFE', ground: '#86EFAC', groundAccent: '#D97706', backdrop: '#DC2626' },
  museum: { skyTop: '#F5F3FF', skyBot: '#EDE9FE', ground: '#E2E8F0', groundAccent: '#CBD5E1', backdrop: '#7C3AED' },
  camping: { skyTop: '#FDE68A', skyBot: '#FED7AA', ground: '#86EFAC', groundAccent: '#15803D', backdrop: '#0F766E' },
  market: { skyTop: '#E0F2FE', skyBot: '#F8FAFC', ground: '#E2E8F0', groundAccent: '#F59E0B', backdrop: '#EA580C' },
  livingroom: { skyTop: '#FEF3C7', skyBot: '#FFFBEB', ground: '#D6D3D1', groundAccent: '#A8A29E', backdrop: '#0D9488' },
  playground: { skyTop: '#BAE6FD', skyBot: '#E0F2FE', ground: '#BEF264', groundAccent: '#FACC15', backdrop: '#0284C7' },
  street: { skyTop: '#BAE6FD', skyBot: '#F1F5F9', ground: '#94A3B8', groundAccent: '#64748B', backdrop: '#334155' },
  festival: { skyTop: '#FDE68A', skyBot: '#FEF3C7', ground: '#BBF7D0', groundAccent: '#F97316', backdrop: '#DC2626' },
  hospital: { skyTop: '#E0F2FE', skyBot: '#F8FAFC', ground: '#E2E8F0', groundAccent: '#94A3B8', backdrop: '#0EA5E9' },
  library: { skyTop: '#FEF3C7', skyBot: '#FAF9F6', ground: '#D6D3D1', groundAccent: '#B45309', backdrop: '#78350F' },
  garden: { skyTop: '#BAE6FD', skyBot: '#ECFDF5', ground: '#86EFAC', groundAccent: '#16A34A', backdrop: '#15803D' },
  bedroom: { skyTop: '#E0E7FF', skyBot: '#EEF2FF', ground: '#DDD6FE', groundAccent: '#C4B5FD', backdrop: '#4F46E5' },
  airport: { skyTop: '#BAE6FD', skyBot: '#E0F2FE', ground: '#CBD5E1', groundAccent: '#64748B', backdrop: '#1E3A8A' },
  mountain: { skyTop: '#93C5FD', skyBot: '#E0F2FE', ground: '#86EFAC', groundAccent: '#64748B', backdrop: '#475569' },
  cafe: { skyTop: '#FFEDD5', skyBot: '#FFF7ED', ground: '#E7E5E4', groundAccent: '#B45309', backdrop: '#9A3412' },
};

export const SceneIllustration: React.FC<SceneIllustrationProps> = ({
  spec,
  variant = 'default',
  differences = [],
  storyFrame,
  hotspots = [],
  showHotspotLabels = false,
  onHotspotClick,
  highlightedHotspotId,
  preferGeneratedHero = false,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  // If teacher uploaded a custom image or lesson uses a generated hero (and not rendering diffA/diffB SVG mutation)
  const imageSrc = spec.customImageUrl || (preferGeneratedHero && variant === 'default' && !storyFrame ? spec.heroImageUrl : undefined);
  if (imageSrc && !imgFailed) {
    return (
      <div className={`relative w-full aspect-video overflow-hidden rounded-xl border border-slate-200 bg-slate-100 ${className}`}>
        <img
          src={imageSrc}
          alt={spec.characterName}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover"
        />
        {hotspots.map((hs) => (
          <button
            key={hs.id}
            type="button"
            onClick={() => onHotspotClick?.(hs)}
            style={{ left: `${hs.x}%`, top: `${hs.y}%` }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 px-2.5 py-1 text-sm font-semibold shadow transition ${
              highlightedHotspotId === hs.id
                ? 'border-amber-400 bg-amber-500 text-white scale-110'
                : 'border-white bg-[#162C53]/90 text-white hover:bg-orange-600'
            }`}
          >
            {showHotspotLabels || highlightedHotspotId === hs.id ? hs.label : '●'}
          </button>
        ))}
      </div>
    );
  }

  const palette = THEME_PALETTES[spec.sceneTheme] || THEME_PALETTES.park;
  const isDiffB = variant === 'diffB';

  // Extract visual mutations for Find the Differences A vs B so both pictures visibly match answers!
  const getSlotValue = (slot: DifferenceItem['visualMutation']['slot'], fallback: string) => {
    const found = differences.find((d) => d.visualMutation.slot === slot);
    if (!found) return fallback;
    return isDiffB ? found.visualMutation.valueB : found.visualMutation.valueA;
  };

  const weatherMode = getSlotValue('weather', spec.weather || 'sunny');
  const outfitColor = getSlotValue('outfit', spec.shirtColor);
  const prop1 = getSlotValue('object1', storyFrame?.propKey || spec.props[0] || 'ball');
  const prop2 = getSlotValue('object2', spec.props[1] || 'book');
  const companion = getSlotValue('animal', spec.companionKey || 'dog');
  const skyObj = getSlotValue('sky', 'sun');
  const itemCount = Number(getSlotValue('count', '2')) || 2;

  const emotion = storyFrame?.emotion || 'happy';
  const frameStep = storyFrame?.frameNumber || 1;
  // Character shifts naturally across story frames while retaining identical hair/outfit/face identity!
  const charX = storyFrame ? 140 + ((frameStep - 1) % 5) * 85 : 270;
  const charY = 235;

  return (
    <div className={`relative w-full aspect-video overflow-hidden rounded-xl border border-slate-200 bg-white ${className}`}>
      <svg viewBox="0 0 640 360" className="h-full w-full block" role="img" aria-label={`Minh họa ${spec.sceneTheme}`}>
        <defs>
          <linearGradient id={`sky-${spec.sceneTheme}-${variant}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={weatherMode === 'cloudy' ? '#CBD5E1' : weatherMode === 'sunset' ? '#FDBA74' : palette.skyTop} />
            <stop offset="100%" stopColor={weatherMode === 'rainy' ? '#E2E8F0' : palette.skyBot} />
          </linearGradient>
        </defs>

        {/* Sky / Room Wall */}
        <rect x="0" y="0" width="640" height="225" fill={`url(#sky-${spec.sceneTheme}-${variant})`} />

        {/* Sky elements */}
        {skyObj === 'sun' && weatherMode !== 'rainy' && (
          <g transform="translate(555, 58)">
            <circle cx="0" cy="0" r="28" fill="#FACC15" stroke="#EA580C" strokeWidth="3" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <line key={deg} x1="0" y1="-36" x2="0" y2="-43" stroke="#EA580C" strokeWidth="3" strokeLinecap="round" transform={`rotate(${deg})`} />
            ))}
          </g>
        )}
        {skyObj === 'moon' && (
          <path d="M565 32 A26 26 0 1 0 565 84 A20 20 0 1 1 565 32 Z" fill="#FEF08A" stroke="#CA8A04" strokeWidth="3" />
        )}
        {(weatherMode === 'cloudy' || weatherMode === 'rainy' || skyObj === 'cloud') && (
          <g fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2.5">
            <path d="M90 74 C76 74 70 58 84 52 C86 38 112 36 120 48 C134 46 144 66 128 74 Z" />
            <path d="M450 84 C436 84 430 68 444 62 C446 48 472 46 480 58 C494 56 504 76 488 84 Z" />
          </g>
        )}
        {weatherMode === 'rainy' && (
          <g stroke="#3B82F6" strokeWidth="2.5" strokeLinecap="round">
            {[95, 115, 135, 455, 475, 495].map((rx) => (
              <line key={rx} x1={rx} y1="88" x2={rx - 8} y2="112" />
            ))}
          </g>
        )}
        {skyObj === 'kite' && (
          <g transform="translate(470, 26) scale(0.75)">
            <IllustratedObject objectKey="kite" size={90} />
          </g>
        )}
        {skyObj === 'plane' && (
          <g transform="translate(450, 25) scale(0.7)">
            <IllustratedObject objectKey="plane" size={95} />
          </g>
        )}

        {/* Horizon / Hills / Indoor Board */}
        {spec.sceneTheme === 'classroom' || spec.sceneTheme === 'library' ? (
          <g>
            <rect x="170" y="34" width="280" height="120" rx="8" fill="#134E4A" stroke="#78350F" strokeWidth="8" />
            <line x1="205" y1="74" x2="360" y2="74" stroke="#E2E8F0" strokeWidth="4" strokeLinecap="round" />
            <line x1="205" y1="104" x2="315" y2="104" stroke="#FDE68A" strokeWidth="4" strokeLinecap="round" />
            <rect x="40" y="42" width="90" height="95" rx="4" fill="#BAE6FD" stroke="#78350F" strokeWidth="5" />
            <line x1="85" y1="42" x2="85" y2="137" stroke="#78350F" strokeWidth="4" />
            <line x1="40" y1="90" x2="130" y2="90" stroke="#78350F" strokeWidth="4" />
          </g>
        ) : spec.sceneTheme === 'beach' ? (
          <g>
            <rect x="0" y="175" width="640" height="58" fill="#0284C7" />
            <path d="M0 198 Q80 186 160 198 T320 198 T480 198 T640 198" fill="none" stroke="#BAE6FD" strokeWidth="3" />
          </g>
        ) : (
          <g>
            <path d="M0 225 Q160 148 330 205 T640 185 L640 225 Z" fill={palette.backdrop} opacity="0.28" />
            <path d="M-20 225 Q120 175 260 218 T660 208 L660 225 Z" fill={palette.groundAccent} opacity="0.45" />
          </g>
        )}

        {/* Ground / Floor */}
        <rect x="0" y="220" width="640" height="140" fill={palette.ground} />
        <line x1="0" y1="220" x2="640" y2="220" stroke="#1E293B" strokeWidth="2.5" opacity="0.25" />

        {/* Trees / Architecture Accent */}
        {spec.sceneTheme !== 'classroom' && spec.sceneTheme !== 'kitchen' && spec.sceneTheme !== 'bedroom' && (
          <g transform="translate(22, 108)">
            <rect x="34" y="65" width="18" height="58" rx="4" fill="#78350F" stroke="#1E293B" strokeWidth="3" />
            <circle cx="43" cy="52" r="34" fill="#16A34A" stroke="#1E293B" strokeWidth="3" />
            <circle cx="24" cy="60" r="20" fill="#22C55E" stroke="#1E293B" strokeWidth="2.5" />
            <circle cx="62" cy="60" r="20" fill="#22C55E" stroke="#1E293B" strokeWidth="2.5" />
          </g>
        )}

        {/* Table / Bench Anchor */}
        <g transform="translate(385, 224)">
          <rect x="0" y="0" width="128" height="18" rx="4" fill="#B45309" stroke="#1E293B" strokeWidth="3" />
          <rect x="12" y="18" width="12" height="54" fill="#78350F" stroke="#1E293B" strokeWidth="2.5" />
          <rect x="104" y="18" width="12" height="54" fill="#78350F" stroke="#1E293B" strokeWidth="2.5" />
        </g>

        {/* Countable Objects (e.g., apples/birds/ducks for counting & differences) */}
        {Array.from({ length: Math.min(4, Math.max(1, itemCount)) }).map((_, idx) => (
          <g key={idx} transform={`translate(${402 + idx * 28}, 186) scale(0.36)`}>
            <IllustratedObject objectKey={prop2} size={100} />
          </g>
        ))}

        {/* Primary Prop Object (near ground/bench) */}
        <g transform="translate(110, 246) scale(0.75)">
          <IllustratedObject objectKey={prop1} size={100} />
        </g>

        {/* Companion Animal / Second Element */}
        <g transform="translate(520, 232) scale(0.84)">
          <IllustratedObject objectKey={companion} size={100} />
        </g>

        {/* Main 2D Storybook Character (consistent identity across story frames!) */}
        <g transform={`translate(${charX}, ${charY})`}>
          {/* Legs */}
          <rect x="-14" y="34" width="11" height="36" rx="5" fill="#1E3A8A" stroke="#1E293B" strokeWidth="3" />
          <rect x="3" y="34" width="11" height="36" rx="5" fill="#1E3A8A" stroke="#1E293B" strokeWidth="3" />
          {/* Shoes */}
          <ellipse cx="-8" cy="72" rx="10" ry="5.5" fill="#EA580C" stroke="#1E293B" strokeWidth="2.5" />
          <ellipse cx="9" cy="72" rx="10" ry="5.5" fill="#EA580C" stroke="#1E293B" strokeWidth="2.5" />
          {/* Torso / Shirt */}
          <rect x="-22" y="-12" width="44" height="50" rx="14" fill={outfitColor} stroke="#1E293B" strokeWidth="3" />
          {/* Arms with pose variation per story frame */}
          <path
            d={emotion === 'excited' || emotion === 'proud' ? 'M-22 2 L-46 -22' : 'M-22 2 L-42 22'}
            stroke={outfitColor}
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d={emotion === 'excited' || emotion === 'proud' ? 'M-22 2 L-46 -22' : 'M-22 2 L-42 22'}
            stroke="#1E293B"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d={emotion === 'curious' || emotion === 'surprised' ? 'M22 2 L46 -14' : 'M22 2 L44 20'}
            stroke={outfitColor}
            strokeWidth="12"
            strokeLinecap="round"
          />
          {/* Head */}
          <circle cx="0" cy="-38" r="26" fill="#FDE2C4" stroke="#1E293B" strokeWidth="3" />
          {/* Hair */}
          <path
            d={
              spec.characterGender === 'girl'
                ? 'M-27 -38 C-28 -72 28 -72 27 -38 C22 -52 -22 -52 -27 -38 Z'
                : 'M-26 -42 C-24 -70 24 -70 26 -42 C14 -54 -12 -54 -26 -42 Z'
            }
            fill={spec.hairColor}
            stroke="#1E293B"
            strokeWidth="2.5"
          />
          {spec.characterGender === 'girl' && (
            <>
              <circle cx="-28" cy="-34" r="9" fill={spec.hairColor} stroke="#1E293B" strokeWidth="2.5" />
              <circle cx="28" cy="-34" r="9" fill={spec.hairColor} stroke="#1E293B" strokeWidth="2.5" />
            </>
          )}
          {/* Eyes */}
          <circle cx="-9" cy="-38" r="3.2" fill="#1E293B" />
          <circle cx="9" cy="-38" r="3.2" fill="#1E293B" />
          {/* Cheeks */}
          <circle cx="-15" cy="-31" r="4" fill="#FCA5A5" opacity="0.55" />
          <circle cx="15" cy="-31" r="4" fill="#FCA5A5" opacity="0.55" />
          {/* Mouth by emotion */}
          {emotion === 'surprised' ? (
            <circle cx="0" cy="-25" r="5" fill="#1E293B" />
          ) : emotion === 'worried' ? (
            <path d="M-8 -22 Q0 -28 8 -22" fill="none" stroke="#1E293B" strokeWidth="2.8" strokeLinecap="round" />
          ) : (
            <path d="M-9 -27 Q0 -18 9 -27" fill="none" stroke="#1E293B" strokeWidth="2.8" strokeLinecap="round" />
          )}
        </g>

        {/* Story Frame Number Badge inside SVG */}
        {storyFrame && (
          <g transform="translate(16, 16)">
            <rect x="0" y="0" width="44" height="36" rx="10" fill="#162C53" />
            <text x="22" y="25" textAnchor="middle" fill="#FFFFFF" fontSize="20" fontWeight="700">
              {storyFrame.frameNumber}
            </text>
          </g>
        )}

        {/* Picture A / Picture B label for Find the Differences */}
        {(variant === 'diffA' || variant === 'diffB') && (
          <g transform="translate(14, 14)">
            <rect x="0" y="0" width="118" height="34" rx="8" fill={variant === 'diffA' ? '#162C53' : '#EA580C'} />
            <text x="59" y="23" textAnchor="middle" fill="#FFFFFF" fontSize="16" fontWeight="700">
              {variant === 'diffA' ? 'Picture A' : 'Picture B'}
            </text>
          </g>
        )}
      </svg>

      {/* Interactive Hotspots Overlay */}
      {hotspots.map((hs) => (
        <button
          key={hs.id}
          type="button"
          onClick={() => onHotspotClick?.(hs)}
          style={{ left: `${hs.x}%`, top: `${hs.y}%` }}
          className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 px-2.5 py-1 text-sm font-semibold shadow-sm transition ${
            highlightedHotspotId === hs.id
              ? 'border-amber-400 bg-amber-500 text-white scale-110'
              : 'border-white bg-[#162C53]/90 text-white hover:bg-orange-600'
          }`}
        >
          {showHotspotLabels || highlightedHotspotId === hs.id ? hs.label : '●'}
        </button>
      ))}
    </div>
  );
};
