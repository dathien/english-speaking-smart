import React from 'react';
import type {
  CharacterRole,
  DifferenceItem,
  LessonIllustrationSpec,
  SceneHotspot,
  SceneThemeId,
  StoryFrame,
  VisualStyleTier,
} from '../types';
import { IllustratedCharacter } from './CharacterLibrary';
import { getBestImageForTheme } from '../data/assetManager';

export interface ObjectIconProps {
  objectKey: string;
  size?: number;
  className?: string;
}

/** Rich shaded vector icons for object cards, hotspots, and vocabulary flashcards */
export const ObjectIcon: React.FC<ObjectIconProps> = ({ objectKey, size = 56, className = '' }) => {
  const key = objectKey.toLowerCase();

  const renderShape = () => {
    if (key.includes('ball') || key.includes('soccer') || key.includes('football')) {
      return (
        <g>
          <circle cx="32" cy="32" r="22" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
          <polygon points="32,16 40,22 37,32 27,32 24,22" fill="#1E293B" />
          <path d="M32 10 L32 16 M40 22 L49 19 M37 32 L44 43 M27 32 L20 43 M24 22 L15 19" stroke="#1E293B" strokeWidth="2" />
          <ellipse cx="24" cy="20" rx="5" ry="3" fill="#FFFFFF" opacity="0.55" transform="rotate(-25 24 20)" />
        </g>
      );
    }
    if (key.includes('apple') || key.includes('fruit')) {
      return (
        <g>
          <path d="M32 18 C22 14, 12 24, 15 38 C17 48, 25 54, 32 51 C39 54, 47 48, 49 38 C52 24, 42 14, 32 18 Z" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2" />
          <ellipse cx="23" cy="29" rx="4" ry="7" fill="#FCA5A5" opacity="0.45" transform="rotate(-15 23 29)" />
          <path d="M32 18 Q35 9 41 10" stroke="#78350F" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M34 14 Q44 8 47 16 Q40 20 34 14 Z" fill="#16A34A" />
        </g>
      );
    }
    if (key.includes('book') || key.includes('notebook')) {
      return (
        <g>
          <rect x="13" y="13" width="38" height="40" rx="5" fill="#2563EB" stroke="#1E3A8A" strokeWidth="2.2" />
          <rect x="17" y="13" width="6" height="40" fill="#1D4ED8" />
          <rect x="25" y="21" width="20" height="4.5" rx="2" fill="#DBEAFE" />
          <rect x="25" y="29" width="15" height="3.5" rx="1.5" fill="#93C5FD" />
          <rect x="14" y="47" width="36" height="5" rx="2" fill="#F8FAFC" />
        </g>
      );
    }
    if (key.includes('cat') || key.includes('kitten')) {
      return (
        <g>
          <polygon points="16,26 19,12 28,22" fill="#F59E0B" stroke="#92400E" strokeWidth="2" />
          <polygon points="48,26 45,12 36,22" fill="#F59E0B" stroke="#92400E" strokeWidth="2" />
          <circle cx="32" cy="35" r="18" fill="#FBBF24" stroke="#92400E" strokeWidth="2" />
          <circle cx="25" cy="33" r="2.8" fill="#1E293B" />
          <circle cx="39" cy="33" r="2.8" fill="#1E293B" />
          <circle cx="25.8" cy="32" r="1" fill="#FFFFFF" />
          <circle cx="39.8" cy="32" r="1" fill="#FFFFFF" />
          <polygon points="32,37 29,40 35,40" fill="#EC4899" />
          <path d="M27 43 Q32 46 37 43" stroke="#92400E" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        </g>
      );
    }
    if (key.includes('dog') || key.includes('puppy')) {
      return (
        <g>
          <ellipse cx="14" cy="33" rx="6.5" ry="13" fill="#92400E" stroke="#451A03" strokeWidth="1.8" />
          <ellipse cx="50" cy="33" rx="6.5" ry="13" fill="#92400E" stroke="#451A03" strokeWidth="1.8" />
          <circle cx="32" cy="34" r="17" fill="#D97706" stroke="#451A03" strokeWidth="2" />
          <ellipse cx="32" cy="40" rx="9" ry="7" fill="#FEF3C7" />
          <circle cx="25" cy="30" r="2.8" fill="#1E293B" />
          <circle cx="39" cy="30" r="2.8" fill="#1E293B" />
          <ellipse cx="32" cy="38" rx="3.8" ry="2.6" fill="#1E293B" />
        </g>
      );
    }
    if (key.includes('bike') || key.includes('bicycle')) {
      return (
        <g>
          <circle cx="17" cy="43" r="11" fill="none" stroke="#1E293B" strokeWidth="3.2" />
          <circle cx="47" cy="43" r="11" fill="none" stroke="#1E293B" strokeWidth="3.2" />
          <path d="M17 43 L29 27 L43 27 L47 43 M29 27 L34 43 L17 43 M41 20 L46 20" stroke="#DC2626" strokeWidth="3.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="23" y="23" width="10" height="4" rx="2" fill="#1E293B" />
        </g>
      );
    }
    if (key.includes('hat') || key.includes('cap')) {
      return (
        <g>
          <path d="M14 40 Q32 12 50 40 Z" fill="#2563EB" stroke="#1E3A8A" strokeWidth="2.2" />
          <ellipse cx="32" cy="41" rx="25" ry="6.5" fill="#F59E0B" stroke="#92400E" strokeWidth="2" />
          <circle cx="32" cy="22" r="3" fill="#FDE047" />
        </g>
      );
    }
    if (key.includes('bag') || key.includes('backpack')) {
      return (
        <g>
          <path d="M23 18 Q32 8 41 18" stroke="#991B1B" strokeWidth="3.5" fill="none" />
          <rect x="15" y="18" width="34" height="35" rx="9" fill="#EF4444" stroke="#991B1B" strokeWidth="2.2" />
          <rect x="20" y="32" width="24" height="15" rx="5" fill="#FCA5A5" stroke="#991B1B" strokeWidth="1.5" />
          <rect x="27" y="34" width="10" height="3.5" rx="1.5" fill="#FDE047" />
        </g>
      );
    }
    if (key.includes('camera')) {
      return (
        <g>
          <rect x="11" y="21" width="42" height="29" rx="6" fill="#334155" stroke="#0F172A" strokeWidth="2.2" />
          <rect x="22" y="15" width="14" height="7" rx="2.5" fill="#475569" />
          <circle cx="32" cy="35" r="9.5" fill="#0EA5E9" stroke="#E0F2FE" strokeWidth="3" />
          <circle cx="29" cy="32" r="2.8" fill="#FFFFFF" opacity="0.7" />
          <circle cx="46" cy="27" r="2.5" fill="#FACC15" />
        </g>
      );
    }
    if (key.includes('cake') || key.includes('bread') || key.includes('food') || key.includes('pizza')) {
      return (
        <g>
          <rect x="14" y="30" width="36" height="22" rx="5" fill="#FDE68A" stroke="#B45309" strokeWidth="2" />
          <path d="M14 33 Q23 39 32 33 Q41 39 50 33 L50 26 Q32 23 14 26 Z" fill="#EC4899" />
          <rect x="30" y="14" width="4" height="12" rx="1.5" fill="#3B82F6" />
          <path d="M32 7 Q36 12 32 15 Q28 12 32 7 Z" fill="#F59E0B" />
        </g>
      );
    }
    if (key.includes('car') || key.includes('bus') || key.includes('train') || key.includes('boat') || key.includes('plane')) {
      return (
        <g>
          <path d="M11 38 L16 24 L46 24 L53 38 Z" fill="#EF4444" stroke="#991B1B" strokeWidth="2" />
          <rect x="9" y="36" width="46" height="12" rx="5" fill="#DC2626" stroke="#991B1B" strokeWidth="2" />
          <rect x="19" y="27" width="11" height="8" rx="2" fill="#E0F2FE" />
          <rect x="33" y="27" width="11" height="8" rx="2" fill="#E0F2FE" />
          <circle cx="20" cy="49" r="6" fill="#1E293B" stroke="#E2E8F0" strokeWidth="2" />
          <circle cx="44" cy="49" r="6" fill="#1E293B" stroke="#E2E8F0" strokeWidth="2" />
        </g>
      );
    }
    if (key.includes('clock') || key.includes('watch')) {
      return (
        <g>
          <circle cx="32" cy="32" r="21" fill="#FEF9C3" stroke="#CA8A04" strokeWidth="3.5" />
          <circle cx="32" cy="32" r="16" fill="#FFFFFF" />
          <line x1="32" y1="32" x2="32" y2="20" stroke="#0F172A" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="32" y1="32" x2="42" y2="35" stroke="#DC2626" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="32" cy="32" r="2.6" fill="#0F172A" />
        </g>
      );
    }
    if (key.includes('kite') || key.includes('bird') || key.includes('duck')) {
      return (
        <g>
          <polygon points="32,8 50,27 32,48 14,27" fill="#F97316" stroke="#9A3412" strokeWidth="2.2" />
          <polygon points="32,8 50,27 32,27" fill="#FACC15" />
          <path d="M32 48 Q38 55 30 60" stroke="#475569" strokeWidth="2" fill="none" />
        </g>
      );
    }
    if (key.includes('umbrella')) {
      return (
        <g>
          <path d="M10 34 C14 14, 50 14, 54 34 Z" fill="#8B5CF6" stroke="#4C1D95" strokeWidth="2.2" />
          <path d="M32 34 L32 52 Q32 57 26 56" stroke="#78350F" strokeWidth="3" fill="none" strokeLinecap="round" />
        </g>
      );
    }
    if (key.includes('flower') || key.includes('tree') || key.includes('plant')) {
      return (
        <g>
          <line x1="32" y1="32" x2="32" y2="56" stroke="#15803D" strokeWidth="4" strokeLinecap="round" />
          <circle cx="32" cy="18" r="7" fill="#F472B6" />
          <circle cx="42" cy="26" r="7" fill="#F472B6" />
          <circle cx="38" cy="37" r="7" fill="#F472B6" />
          <circle cx="26" cy="37" r="7" fill="#F472B6" />
          <circle cx="22" cy="26" r="7" fill="#F472B6" />
          <circle cx="32" cy="28" r="6.5" fill="#FACC15" />
        </g>
      );
    }
    if (key.includes('guitar') || key.includes('piano') || key.includes('music')) {
      return (
        <g>
          <ellipse cx="26" cy="42" rx="13" ry="11" fill="#D97706" stroke="#78350F" strokeWidth="2" />
          <circle cx="26" cy="42" r="4" fill="#451A03" />
          <path d="M34 33 L50 14" stroke="#78350F" strokeWidth="5.5" strokeLinecap="round" />
          <circle cx="51" cy="13" r="4" fill="#F59E0B" />
        </g>
      );
    }
    if (key.includes('pencil') || key.includes('pen') || key.includes('ruler')) {
      return (
        <g>
          <path d="M16 48 L42 14 L50 20 L24 54 Z" fill="#FACC15" stroke="#A16207" strokeWidth="2" />
          <polygon points="16,48 24,54 13,57" fill="#FDE68A" stroke="#78350F" strokeWidth="1.5" />
          <polygon points="14,54 17,56 13,57" fill="#0F172A" />
          <rect x="42" y="13" width="9" height="6" rx="2" fill="#FB7185" transform="rotate(37 46 16)" />
        </g>
      );
    }
    if (key.includes('cup') || key.includes('milk') || key.includes('juice') || key.includes('tea')) {
      return (
        <g>
          <rect x="17" y="20" width="26" height="30" rx="5" fill="#38BDF8" stroke="#0369A1" strokeWidth="2.2" />
          <path d="M43 26 Q52 26 52 34 Q52 42 43 42" stroke="#0369A1" strokeWidth="3.5" fill="none" />
          <ellipse cx="30" cy="20" rx="13" ry="4" fill="#E0F2FE" stroke="#0369A1" strokeWidth="1.8" />
        </g>
      );
    }
    // Rich default educational object badge
    return (
      <g>
        <rect x="12" y="12" width="40" height="40" rx="12" fill="#EEF2FF" stroke="#4F46E5" strokeWidth="2.2" />
        <polygon points="32,18 36,27 46,28 38.5,35 40.5,45 32,40 23.5,45 25.5,35 18,28 28,27" fill="#F59E0B" stroke="#B45309" strokeWidth="1.5" />
      </g>
    );
  };

  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden="true">
      {renderShape()}
    </svg>
  );
};

export const IllustratedObject = ObjectIcon;

export interface SceneIllustrationProps {
  spec: LessonIllustrationSpec;
  variant?: 'default' | 'diffA' | 'diffB';
  differences?: DifferenceItem[];
  hotspots?: SceneHotspot[];
  activeHotspotId?: string | null;
  highlightedHotspotId?: string | null;
  showHotspotLabels?: boolean;
  onHotspotClick?: (hotspot: SceneHotspot) => void;
  storyFrame?: StoryFrame;
  placedItems?: Array<{ id: string; objectKey: string; label: string; x: number; y: number }>;
  className?: string;
  compact?: boolean;
  preferGeneratedPhoto?: boolean;
  preferGeneratedHero?: boolean;
}

const INDOOR_THEMES = new Set<SceneThemeId>([
  'classroom',
  'kitchen',
  'livingroom',
  'bedroom',
  'hospital',
  'library',
  'museum',
  'heritage-museum',
  'cafe',
  'airport',
  'ai-lab',
  'office-interview',
]);

/** Layered natural leafy tree — NEVER a green lollipop circle on a stick */
const LayeredTree: React.FC<{ x: number; y: number; scale?: number; tint?: string }> = ({
  x,
  y,
  scale = 1,
  tint = '#16A34A',
}) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    <ellipse cx="0" cy="4" rx="34" ry="8" fill="#0F172A" opacity="0.16" />
    {/* Organic tapered trunk with branch fork */}
    <path d="M-9 2 Q-7 -28 -5 -58 L5 -58 Q7 -28 10 2 Z" fill="#7C4A26" />
    <path d="M-4 -40 L-18 -56 L-13 -59 L-2 -47 Z" fill="#7C4A26" />
    <path d="M4 -36 L19 -52 L15 -56 L2 -43 Z" fill="#7C4A26" />
    {/* Deep shadow canopy */}
    <circle cx="-20" cy="-64" r="24" fill="#15803D" />
    <circle cx="22" cy="-62" r="23" fill="#15803D" />
    <circle cx="0" cy="-84" r="29" fill="#15803D" />
    {/* Mid canopy */}
    <circle cx="-18" cy="-69" r="21" fill={tint} />
    <circle cx="19" cy="-68" r="20" fill={tint} />
    <circle cx="0" cy="-88" r="25" fill={tint} />
    {/* Sunlit top highlights */}
    <ellipse cx="-10" cy="-94" rx="14" ry="10" fill="#4ADE80" opacity="0.55" />
    <ellipse cx="14" cy="-76" rx="11" ry="8" fill="#4ADE80" opacity="0.45" />
  </g>
);

/** Soft volumetric cloud */
const SoftCloud: React.FC<{ x: number; y: number; scale?: number }> = ({ x, y, scale = 1 }) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`} opacity="0.92">
    <ellipse cx="0" cy="6" rx="34" ry="12" fill="#E2E8F0" opacity="0.55" />
    <circle cx="-18" cy="0" r="14" fill="#FFFFFF" />
    <circle cx="0" cy="-8" r="19" fill="#FFFFFF" />
    <circle cx="20" cy="0" r="15" fill="#FFFFFF" />
    <rect x="-22" y="-2" width="44" height="14" rx="7" fill="#FFFFFF" />
  </g>
);

export const SceneIllustration: React.FC<SceneIllustrationProps> = ({
  spec,
  variant = 'default',
  differences = [],
  hotspots = [],
  activeHotspotId = null,
  highlightedHotspotId = null,
  showHotspotLabels = false,
  onHotspotClick,
  storyFrame,
  placedItems = [],
  className = '',
  compact = false,
  preferGeneratedPhoto = false,
  preferGeneratedHero = false,
}) => {
  const isDiffB = variant === 'diffB';
  const isIndoor = INDOOR_THEMES.has(spec.sceneTheme);
  const styleTier: VisualStyleTier = spec.styleTier || 'primary-cartoon';
  const resolvedActiveHotspot = activeHotspotId || highlightedHotspotId;
  const useGeneratedPhoto = preferGeneratedPhoto || preferGeneratedHero;

  // Use teacher-uploaded image or high-craft generated artwork when not rendering programmatic diff/story
  const photoUrl =
    spec.customImageUrl ||
    (useGeneratedPhoto && variant === 'default' && !storyFrame
      ? spec.heroImageUrl || getBestImageForTheme(spec.sceneTheme)
      : undefined);

  if (photoUrl && variant === 'default' && !storyFrame) {
    return (
      <div className={`relative w-full aspect-video overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-900 select-none ${className}`}>
        <img
          src={photoUrl}
          alt={`${spec.characterName} - ${spec.sceneTheme}`}
          className="w-full h-full object-cover"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-transparent pointer-events-none" />
        {/* Interactive Hotspots overlay */}
        {!compact &&
          hotspots.map((spot) => {
            const isActive = resolvedActiveHotspot === spot.id;
            return (
              <button
                key={spot.id}
                type="button"
                onClick={() => onHotspotClick?.(spot)}
                style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform hover:scale-110 focus:outline-none ${
                  isActive
                    ? 'px-2.5 h-8 bg-amber-400 text-slate-950 ring-4 ring-white shadow-lg'
                    : 'px-2 h-8 min-w-8 bg-white/95 text-slate-900 ring-2 ring-indigo-600 shadow-md'
                } flex items-center justify-center font-bold text-xs whitespace-nowrap`}
                title={`${spot.label} (${spot.meaningVi})`}
              >
                {showHotspotLabels || isActive ? spot.label : '+'}
              </button>
            );
          })}
        {/* Placed interactive objects overlay */}
        {placedItems.map((item) => (
          <div
            key={item.id}
            style={{ left: `${item.x}%`, top: `${item.y}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none"
          >
            <div className="bg-white/95 rounded-xl p-1 shadow-lg border-2 border-emerald-500">
              <ObjectIcon objectKey={item.objectKey} size={40} />
            </div>
            <span className="mt-1 px-2 py-0.5 rounded bg-slate-900/85 text-white text-xs font-semibold">
              {item.label}
            </span>
          </div>
        ))}
      </div>
    );
  }

  // Extract visual mutations for Find the Differences (Movers / Flyers Part 1)
  const getMutation = (slot: DifferenceItem['visualMutation']['slot'], fallback: string) => {
    const found = differences.find((d) => d.visualMutation.slot === slot);
    if (!found) return fallback;
    return isDiffB ? found.visualMutation.valueB : found.visualMutation.valueA;
  };

  const weatherState = getMutation('weather', spec.weather || 'sunny');
  const skyMood = getMutation('sky', 'day');
  const outfitColor = getMutation('outfit', spec.shirtColor);
  const prop1 = getMutation('object1', spec.props[0] || 'ball');
  const prop2 = getMutation('object2', spec.props[1] || 'bag');
  const animalKey = getMutation('animal', spec.companionKey || 'dog');
  const countVal = getMutation('count', '2');
  const propExtra = getMutation('prop', spec.props[2] || 'hat');

  const frameNum = storyFrame?.frameNumber || 1;
  const charX = storyFrame ? 175 + ((frameNum - 1) % 4) * 110 : 285;
  const charPose =
    storyFrame?.emotion === 'excited' || storyFrame?.emotion === 'happy'
      ? 'waving'
      : storyFrame?.emotion === 'curious'
        ? 'pointing'
        : storyFrame
          ? 'walking'
          : 'waving';

  const primaryRole: CharacterRole =
    spec.characterRole || (spec.characterGender === 'girl' ? 'student-girl' : 'student-boy');

  /** Theme-authentic architectural & environmental backdrop renderer */
  const renderSceneBackdrop = () => {
    const theme = spec.sceneTheme;

    // 1. INSIDE OUR CLASSROOM — strictly NO sun inside room; sky only outside window
    if (theme === 'classroom') {
      return (
        <g>
          {/* Warm cream interior wall */}
          <rect x="0" y="0" width="800" height="315" fill="#FEF7EC" />
          <rect x="0" y="295" width="800" height="18" fill="#E7D7C1" />
          {/* Ceiling & recessed warm indoor lamps */}
          <rect x="0" y="0" width="800" height="34" fill="#F1E6D4" />
          <ellipse cx="220" cy="20" rx="34" ry="7" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.2" />
          <ellipse cx="520" cy="20" rx="34" ry="7" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.2" />
          {/* Wooden plank floor */}
          <rect x="0" y="313" width="800" height="137" fill="#D9A066" />
          <path d="M0 345 L800 345 M0 380 L800 380 M0 415 L800 415" stroke="#B77D44" strokeWidth="1.5" opacity="0.55" />
          {/* Green Chalkboard with wooden frame */}
          <rect x="65" y="68" width="335" height="165" rx="8" fill="#166534" stroke="#92400E" strokeWidth="8" />
          <rect x="82" y="88" width="160" height="9" rx="4" fill="#DCFCE7" opacity="0.55" />
          <rect x="82" y="109" width="210" height="7" rx="3.5" fill="#DCFCE7" opacity="0.4" />
          <rect x="82" y="128" width="135" height="7" rx="3.5" fill="#FEF08A" opacity="0.6" />
          <rect x="130" y="227" width="80" height="7" rx="2" fill="#FFFFFF" />
          {/* Wall Clock */}
          <circle cx="458" cy="98" r="24" fill="#FFFFFF" stroke="#334155" strokeWidth="3.5" />
          <line x1="458" y1="98" x2="458" y2="83" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="458" y1="98" x2="469" y2="103" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" />
          {/* Large Classroom Window looking out to daylight sky & trees (NO sun inside!) */}
          <rect x="530" y="64" width="225" height="150" rx="8" fill="#BAE6FD" stroke="#92400E" strokeWidth="7" />
          <SoftCloud x={605} y={108} scale={0.55} />
          <SoftCloud x={700} y={125} scale={0.45} />
          <path d="M534 185 Q600 165 660 182 Q710 170 751 185 L751 210 L534 210 Z" fill="#4ADE80" />
          <line x1="642" y1="64" x2="642" y2="214" stroke="#92400E" strokeWidth="5" />
          <line x1="530" y1="138" x2="755" y2="138" stroke="#92400E" strokeWidth="5" />
          {/* Bookshelf with colorful books & globe */}
          <rect x="430" y="168" width="84" height="145" rx="5" fill="#B45309" stroke="#78350F" strokeWidth="2" />
          <rect x="438" y="178" width="68" height="36" fill="#78350F" />
          <rect x="438" y="222" width="68" height="36" fill="#78350F" />
          <rect x="438" y="266" width="68" height="36" fill="#78350F" />
          <rect x="442" y="184" width="12" height="30" rx="1.5" fill="#EF4444" />
          <rect x="456" y="187" width="11" height="27" rx="1.5" fill="#3B82F6" />
          <rect x="469" y="182" width="13" height="32" rx="1.5" fill="#10B981" />
          <rect x="484" y="188" width="14" height="26" rx="1.5" fill="#F59E0B" />
          {/* Classroom Globe on shelf */}
          <circle cx="472" cy="148" r="15" fill="#38BDF8" stroke="#1E3A8A" strokeWidth="1.8" />
          <path d="M463 144 Q470 138 477 146 Q473 155 466 153 Z" fill="#22C55E" />
          <path d="M464 164 L480 164 M472 163 L472 168" stroke="#78350F" strokeWidth="2.5" />
          {/* Student Wooden Desks */}
          <g transform="translate(80, 326)">
            <rect x="0" y="0" width="145" height="16" rx="4" fill="#B45309" stroke="#78350F" strokeWidth="2" />
            <rect x="12" y="16" width="8" height="58" fill="#475569" />
            <rect x="125" y="16" width="8" height="58" fill="#475569" />
            <rect x="26" y="-8" width="38" height="8" rx="2" fill="#2563EB" />
          </g>
          <g transform="translate(555, 326)">
            <rect x="0" y="0" width="155" height="16" rx="4" fill="#B45309" stroke="#78350F" strokeWidth="2" />
            <rect x="12" y="16" width="8" height="58" fill="#475569" />
            <rect x="135" y="16" width="8" height="58" fill="#475569" />
            <rect x="40" y="-8" width="36" height="8" rx="2" fill="#F59E0B" />
          </g>
        </g>
      );
    }

    // 2. BREAKFAST IN THE KITCHEN — cabinets, fridge, window, breakfast table with food (NO indoor sun!)
    if (theme === 'kitchen') {
      return (
        <g>
          <rect x="0" y="0" width="800" height="310" fill="#FFF7ED" />
          {/* Backsplash tile band */}
          <rect x="0" y="170" width="800" height="75" fill="#FFEDD5" />
          <path d="M0 195 L800 195 M0 220 L800 220" stroke="#FED7AA" strokeWidth="1.5" />
          {/* Warm wooden floor */}
          <rect x="0" y="310" width="800" height="140" fill="#E5C39C" />
          {/* Morning Window */}
          <rect x="45" y="55" width="145" height="125" rx="6" fill="#E0F2FE" stroke="#9A3412" strokeWidth="6" />
          <line x1="118" y1="55" x2="118" y2="180" stroke="#9A3412" strokeWidth="4" />
          <line x1="45" y1="118" x2="190" y2="118" stroke="#9A3412" strokeWidth="4" />
          {/* Refrigerator */}
          <rect x="220" y="55" width="112" height="255" rx="10" fill="#E2E8F0" stroke="#64748B" strokeWidth="2.5" />
          <line x1="220" y1="158" x2="332" y2="158" stroke="#64748B" strokeWidth="2.5" />
          <rect x="312" y="95" width="6" height="40" rx="3" fill="#475569" />
          <rect x="312" y="176" width="6" height="52" rx="3" fill="#475569" />
          {/* Upper Wooden Cabinets */}
          <rect x="360" y="42" width="405" height="108" rx="6" fill="#B45309" stroke="#78350F" strokeWidth="2.5" />
          <line x1="495" y1="42" x2="495" y2="150" stroke="#78350F" strokeWidth="2.5" />
          <line x1="630" y1="42" x2="630" y2="150" stroke="#78350F" strokeWidth="2.5" />
          {/* Countertop & lower cabinets */}
          <rect x="355" y="232" width="415" height="14" rx="3" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
          <rect x="360" y="246" width="405" height="64" fill="#9A3412" />
          {/* Dining Table with Breakfast (bread, milk, orange juice, fruit bowl) */}
          <ellipse cx="475" cy="348" rx="165" ry="38" fill="#C27838" stroke="#78350F" strokeWidth="3" />
          <rect x="462" y="384" width="26" height="56" rx="4" fill="#78350F" />
          {/* Milk carton & juice pitcher */}
          <rect x="445" y="308" width="22" height="32" rx="3" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.5" />
          <rect x="445" y="318" width="22" height="10" fill="#3B82F6" />
          <rect x="485" y="314" width="24" height="26" rx="5" fill="#FB923C" stroke="#C2410C" strokeWidth="1.5" />
          {/* Plates with toast & apples */}
          <ellipse cx="395" cy="344" rx="26" ry="10" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="383" y="336" width="24" height="10" rx="3" fill="#D97706" />
          <ellipse cx="552" cy="344" rx="26" ry="10" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
          <circle cx="546" cy="338" r="6" fill="#DC2626" />
          <circle cx="558" cy="339" r="5.5" fill="#22C55E" />
        </g>
      );
    }

    // 3. MODERN THPT OFFICE / AI LAB / HERITAGE MUSEUM / LIBRARY / LIVINGROOM / HOSPITAL / AIRPORT
    if (isIndoor) {
      const wallFill =
        theme === 'ai-lab' || theme === 'office-interview'
          ? '#F1F5F9'
          : theme === 'museum' || theme === 'heritage-museum'
            ? '#F8F5EE'
            : theme === 'hospital'
              ? '#F0F9FF'
              : '#FBF7F0';
      const floorFill =
        theme === 'ai-lab' || theme === 'airport'
          ? '#CBD5E1'
          : theme === 'museum' || theme === 'heritage-museum'
            ? '#E2D9C8'
            : '#D6B18A';

      return (
        <g>
          <rect x="0" y="0" width="800" height="310" fill={wallFill} />
          <rect x="0" y="310" width="800" height="140" fill={floorFill} />
          {/* Architectural panoramic window */}
          <rect x="520" y="55" width="235" height="175" rx="8" fill="#DBEAFE" stroke="#334155" strokeWidth="6" />
          <line x1="638" y1="55" x2="638" y2="230" stroke="#334155" strokeWidth="4" />
          {/* Left focal display: Museum frame / Smart screen / Hospital chart / Bookshelf */}
          <rect x="64" y="65" width="380" height="170" rx="10" fill="#0F172A" stroke="#475569" strokeWidth="6" />
          <rect x="80" y="81" width="348" height="138" rx="4" fill={theme === 'ai-lab' ? '#0C4A6E' : '#1E293B'} />
          <rect x="104" y="102" width="160" height="12" rx="4" fill="#38BDF8" opacity="0.85" />
          <rect x="104" y="126" width="220" height="8" rx="3" fill="#94A3B8" opacity="0.7" />
          <rect x="104" y="144" width="185" height="8" rx="3" fill="#94A3B8" opacity="0.55" />
          <circle cx="368" cy="148" r="34" fill="#0EA5E9" opacity="0.28" stroke="#38BDF8" strokeWidth="2.5" />
          {/* Modern Conference/Study Table */}
          <rect x="390" y="328" width="280" height="16" rx="5" fill="#78350F" />
          <rect x="415" y="344" width="12" height="62" fill="#334155" />
          <rect x="635" y="344" width="12" height="62" fill="#334155" />
        </g>
      );
    }

    // 4. OUTDOOR THEMES: Sunny Park, Beach, Smart City, Street/Market/Cafe, Camping/Mountain, Farm, Zoo
    const skyTop =
      weatherState === 'rainy'
        ? '#64748B'
        : skyMood === 'sunset' || weatherState === 'sunset'
          ? '#F97316'
          : '#38BDF8';
    const skyBottom =
      weatherState === 'rainy'
        ? '#CBD5E1'
        : skyMood === 'sunset' || weatherState === 'sunset'
          ? '#FDE68A'
          : '#E0F2FE';

    return (
      <g>
        <defs>
          <linearGradient id={`sky-${theme}-${variant}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={skyTop} />
            <stop offset="100%" stopColor={skyBottom} />
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="800" height="295" fill={`url(#sky-${theme}-${variant})`} />

        {/* Outdoor Sun (ONLY outdoor & sunny/sunset!) */}
        {weatherState !== 'rainy' && weatherState !== 'cloudy' && (
          <g>
            <circle cx="690" cy="76" r="44" fill="#FEF08A" opacity="0.35" />
            <circle cx="690" cy="76" r="28" fill="#FACC15" />
          </g>
        )}
        <SoftCloud x={145} y={72} scale={0.95} />
        <SoftCloud x={430} y={62} scale={0.8} />

        {/* Raindrops if rainy */}
        {weatherState === 'rainy' && (
          <g stroke="#38BDF8" strokeWidth="2.2" opacity="0.7" strokeLinecap="round">
            {[110, 200, 290, 380, 470, 560, 650, 730].map((rx, idx) => (
              <g key={rx}>
                <line x1={rx} y1={115 + (idx % 3) * 18} x2={rx - 7} y2={137 + (idx % 3) * 18} />
                <line x1={rx + 30} y1={170 + (idx % 2) * 20} x2={rx + 23} y2={192 + (idx % 2) * 20} />
              </g>
            ))}
          </g>
        )}

        {/* BEACH */}
        {theme === 'beach' ? (
          <g>
            <rect x="0" y="218" width="800" height="86" fill="#0284C7" />
            <path d="M0 245 Q100 232 200 245 T400 245 T600 245 T800 245" fill="none" stroke="#BAE6FD" strokeWidth="3.5" opacity="0.8" />
            <path d="M0 296 Q240 272 480 295 T800 286 L800 450 L0 450 Z" fill="#FDE68A" />
            {/* Sailboat on horizon */}
            <polygon points="560,218 590,175 590,218" fill="#FFFFFF" />
            <path d="M552 218 L606 218 L596 229 L562 229 Z" fill="#DC2626" />
            {/* Beach umbrella */}
            <path d="M90 290 C105 235, 205 235, 220 290 Z" fill="#EF4444" />
            <path d="M125 290 C135 245, 175 245, 185 290 Z" fill="#FEF08A" />
            <line x1="155" y1="290" x2="155" y2="388" stroke="#78350F" strokeWidth="5" />
          </g>
        ) : theme === 'smart-city' ? (
          /* SMART CITY / FUTURE CITY */
          <g>
            <rect x="0" y="295" width="800" height="155" fill="#E2E8F0" />
            <rect x="0" y="340" width="800" height="48" fill="#334155" />
            <path d="M30 364 L110 364 M170 364 L250 364 M310 364 L390 364 M450 364 L530 364 M590 364 L670 364" stroke="#F8FAFC" strokeWidth="4" strokeDasharray="16 14" />
            {/* Eco-glass skyscrapers with rooftop greenery */}
            <rect x="75" y="110" width="95" height="185" rx="6" fill="#0F766E" stroke="#134E4A" strokeWidth="2" />
            <rect x="87" y="128" width="71" height="145" fill="#99F6E4" opacity="0.35" />
            <ellipse cx="122" cy="110" rx="44" ry="12" fill="#22C55E" />
            <rect x="210" y="85" width="115" height="210" rx="6" fill="#1E3A8A" />
            <rect x="224" y="102" width="87" height="175" fill="#93C5FD" opacity="0.32" />
            <ellipse cx="268" cy="85" rx="52" ry="13" fill="#16A34A" />
            <rect x="520" y="120" width="110" height="175" rx="6" fill="#0369A1" />
            <ellipse cx="575" cy="120" rx="48" ry="12" fill="#22C55E" />
            <LayeredTree x={440} y={325} scale={0.75} />
            <LayeredTree x={715} y={325} scale={0.85} />
          </g>
        ) : theme === 'street' || theme === 'market' ? (
          /* MODERN NEIGHBOURHOOD STREET & CORNER BOOKSTORE */
          <g>
            <rect x="0" y="295" width="800" height="155" fill="#CBD5E1" />
            <rect x="0" y="346" width="800" height="104" fill="#475569" />
            {/* Crosswalk */}
            {[80, 140, 200, 260].map((cx) => (
              <rect key={cx} x={cx} y="365" width="38" height="14" rx="2" fill="#F8FAFC" />
            ))}
            {/* Corner Brick Shop with Red/White Striped Awning */}
            <rect x="90" y="120" width="250" height="175" rx="6" fill="#B45309" stroke="#78350F" strokeWidth="2.5" />
            <rect x="115" y="195" width="95" height="72" rx="4" fill="#FEF3C7" stroke="#78350F" strokeWidth="3" />
            <rect x="235" y="190" width="75" height="105" rx="4" fill="#78350F" />
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <rect
                key={i}
                x={85 + i * 37}
                y="165"
                width="37"
                height="24"
                fill={i % 2 === 0 ? '#DC2626' : '#FFFFFF'}
              />
            ))}
            {/* Neighboring modern townhouse */}
            <rect x="490" y="140" width="220" height="155" rx="6" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="2" />
            <rect x="520" y="170" width="60" height="50" rx="4" fill="#BAE6FD" stroke="#475569" strokeWidth="2" />
            <rect x="615" y="170" width="60" height="50" rx="4" fill="#BAE6FD" stroke="#475569" strokeWidth="2" />
            <LayeredTree x={418} y={310} scale={0.95} />
          </g>
        ) : theme === 'camping' || theme === 'mountain' || theme === 'eco-tourism' ? (
          /* MOUNTAIN & CAMPING */
          <g>
            <polygon points="-20,295 160,115 340,295" fill="#64748B" />
            <polygon points="120,155 160,115 200,155" fill="#F8FAFC" />
            <polygon points="240,295 450,95 660,295" fill="#475569" />
            <polygon points="405,138 450,95 495,138" fill="#F8FAFC" />
            <polygon points="520,295 700,130 840,295" fill="#64748B" />
            <rect x="0" y="285" width="800" height="165" fill="#22C55E" />
            {/* Dome Tent */}
            <path d="M510 352 Q590 232 670 352 Z" fill="#F97316" stroke="#9A3412" strokeWidth="2.5" />
            <path d="M565 352 Q590 292 615 352 Z" fill="#1E293B" />
            <LayeredTree x={92} y={318} scale={0.9} tint="#15803D" />
            <LayeredTree x={735} y={320} scale={0.85} tint="#15803D" />
          </g>
        ) : theme === 'farm' ? (
          /* FARM WITH RED BARN & FENCE */
          <g>
            <path d="M0 285 Q240 245 480 280 T800 265 L800 450 L0 450 Z" fill="#84CC16" />
            <rect x="520" y="175" width="180" height="125" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2.5" />
            <polygon points="505,175 610,115 715,175" fill="#991B1B" />
            <rect x="580" y="228" width="60" height="72" fill="#FEF3C7" stroke="#7F1D1D" strokeWidth="2.5" />
            <line x1="580" y1="228" x2="640" y2="300" stroke="#7F1D1D" strokeWidth="2" />
            <line x1="640" y1="228" x2="580" y2="300" stroke="#7F1D1D" strokeWidth="2" />
            {/* White wooden farm fence */}
            <rect x="0" y="295" width="490" height="8" fill="#FFFFFF" stroke="#CBD5E1" />
            <rect x="0" y="314" width="490" height="8" fill="#FFFFFF" stroke="#CBD5E1" />
            {[30, 110, 190, 270, 350, 430].map((fx) => (
              <rect key={fx} x={fx} y="284" width="10" height="50" rx="2" fill="#FFFFFF" stroke="#CBD5E1" />
            ))}
            <LayeredTree x={105} y={295} scale={0.9} />
          </g>
        ) : (
          /* SUNNY PARK ADVENTURE / PLAYGROUND / GARDEN / ZOO / FESTIVAL */
          <g>
            {/* Rolling hills */}
            <path d="M0 280 Q190 230 390 275 T800 255 L800 450 L0 450 Z" fill="#4ADE80" />
            <path d="M0 315 Q260 282 520 315 T800 302 L800 450 L0 450 Z" fill="#22C55E" />
            {/* Winding stone pathway */}
            <path d="M290 450 Q380 375 355 322 Q335 288 420 278 L465 278 Q390 296 420 330 Q460 378 395 450 Z" fill="#E7D8C3" stroke="#C5B297" strokeWidth="2" />
            {/* Playground Slide in mid-background */}
            <g transform="translate(155, 222)">
              <rect x="0" y="28" width="44" height="52" fill="#2563EB" opacity="0.2" />
              <line x1="6" y1="28" x2="6" y2="86" stroke="#1D4ED8" strokeWidth="5" />
              <line x1="42" y1="28" x2="42" y2="86" stroke="#1D4ED8" strokeWidth="5" />
              <polygon points="0,28 24,4 48,28" fill="#DC2626" />
              <path d="M42 36 Q78 44 102 86" stroke="#FACC15" strokeWidth="10" fill="none" strokeLinecap="round" />
            </g>
            {/* Layered Trees (NOT lollipop circles!) */}
            <LayeredTree x={82} y={310} scale={1.08} tint="#16A34A" />
            <LayeredTree x={715} y={308} scale={1.0} tint="#15803D" />
            {/* Wooden Park Bench */}
            <g transform="translate(500, 294)">
              <rect x="0" y="0" width="128" height="12" rx="3" fill="#B45309" stroke="#78350F" strokeWidth="1.5" />
              <rect x="0" y="16" width="128" height="12" rx="3" fill="#B45309" stroke="#78350F" strokeWidth="1.5" />
              <rect x="-4" y="32" width="136" height="10" rx="3" fill="#92400E" />
              <rect x="12" y="42" width="8" height="24" fill="#334155" />
              <rect x="108" y="42" width="8" height="24" fill="#334155" />
            </g>
            {/* Flowerbeds */}
            {[55, 85, 115, 650, 685, 720].map((fx, i) => (
              <g key={fx} transform={`translate(${fx}, ${398 + (i % 2) * 14})`}>
                <circle cx="0" cy="0" r="6" fill={i % 2 === 0 ? '#FB7185' : '#F472B6'} />
                <circle cx="0" cy="0" r="2.5" fill="#FACC15" />
              </g>
            ))}
          </g>
        )}
      </g>
    );
  };

  return (
    <div
      className={`relative w-full aspect-video overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-900 select-none ${className}`}
    >
      <svg viewBox="0 0 800 450" className="w-full h-full block" role="img" aria-label={`${spec.characterName} in ${spec.sceneTheme}`}>
        {renderSceneBackdrop()}

        {/* Main consistent character rendered via high-craft CharacterLibrary */}
        <IllustratedCharacter
          x={charX}
          y={386}
          scale={1.08}
          role={primaryRole}
          gender={spec.characterGender}
          styleTier={styleTier}
          hairColor={spec.hairColor}
          shirtColor={outfitColor}
          secondaryColor={spec.secondaryColor}
          pose={charPose}
          emotion={storyFrame?.emotion || 'happy'}
          label={compact ? undefined : spec.characterName}
        />

        {/* Secondary companion character for richer storytelling in classrooms/kitchens/cities */}
        {!storyFrame && (spec.sceneTheme === 'classroom' || spec.sceneTheme === 'kitchen' || spec.sceneTheme === 'smart-city' || spec.sceneTheme === 'office-interview') && (
          <IllustratedCharacter
            x={spec.sceneTheme === 'kitchen' ? 565 : 165}
            y={380}
            scale={1.04}
            role={
              spec.sceneTheme === 'classroom'
                ? 'teacher'
                : spec.sceneTheme === 'kitchen'
                  ? 'mother'
                  : 'office-worker'
            }
            styleTier={styleTier}
            pose="presenting"
            emotion="happy"
            flipX={spec.sceneTheme === 'kitchen'}
          />
        )}

        {/* Interactive / Mutated Scene Props */}
        <g transform="translate(390, 342)">
          <ObjectIcon objectKey={prop1} size={56} />
        </g>
        <g transform="translate(618, 336)">
          <ObjectIcon objectKey={prop2} size={54} />
        </g>
        {animalKey && (
          <g transform="translate(115, 348)">
            <ObjectIcon objectKey={animalKey} size={54} />
          </g>
        )}
        {propExtra && (
          <g transform="translate(474, 240)">
            <ObjectIcon objectKey={propExtra} size={46} />
          </g>
        )}

        {/* Difference Count indicator (e.g. 2 vs 3 items) */}
        {countVal === '3' && (
          <g transform="translate(445, 350)">
            <ObjectIcon objectKey={prop1} size={44} />
          </g>
        )}

        {/* Story frame indicator badge */}
        {storyFrame && (
          <g transform="translate(22, 20)">
            <rect width="128" height="34" rx="10" fill="#0F172A" opacity="0.86" />
            <text x="64" y="22" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="700">
              Tranh {storyFrame.frameNumber}
            </text>
          </g>
        )}
      </svg>

      {/* Interactive Hotspots */}
      {!compact &&
        hotspots.map((spot) => {
          const isActive = resolvedActiveHotspot === spot.id;
          return (
            <button
              key={spot.id}
              type="button"
              onClick={() => onHotspotClick?.(spot)}
              style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform hover:scale-110 focus:outline-none ${
                isActive
                  ? 'px-2.5 h-8 bg-amber-400 text-slate-950 ring-4 ring-white shadow-lg'
                  : 'px-2 h-8 min-w-8 bg-white/95 text-slate-900 ring-2 ring-indigo-600 shadow-md'
              } flex items-center justify-center font-bold text-xs whitespace-nowrap`}
              title={`${spot.label} (${spot.meaningVi})`}
            >
              {showHotspotLabels || isActive ? spot.label : '+'}
            </button>
          );
        })}

      {/* Placed Drag-and-Drop Objects */}
      {placedItems.map((item) => (
        <div
          key={item.id}
          style={{ left: `${item.x}%`, top: `${item.y}%` }}
          className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none"
        >
          <div className="bg-white/95 rounded-xl p-1 shadow-lg border-2 border-emerald-500">
            <ObjectIcon objectKey={item.objectKey} size={42} />
          </div>
          <span className="mt-1 px-2 py-0.5 rounded bg-slate-900/85 text-white text-xs font-semibold">
            {item.label}
          </span>
        </div>
      ))}
    </div>
  );
};
