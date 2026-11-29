import React from 'react';
import type { CharacterEmotion, CharacterPose, CharacterRole, CharacterSpec, VisualStyleTier } from '../types';

export const CHARACTER_PRESETS: Record<CharacterRole, CharacterSpec> = {
  'student-boy': {
    id: 'char-student-boy',
    name: 'Minh',
    role: 'student-boy',
    styleTier: 'primary-cartoon',
    hairColor: '#2B211A',
    skinTone: '#F7C9A4',
    outfitPrimary: '#2563EB',
    outfitSecondary: '#1E293B',
    accessory: 'backpack',
  },
  'student-girl': {
    id: 'char-student-girl',
    name: 'Lan',
    role: 'student-girl',
    styleTier: 'primary-cartoon',
    hairColor: '#3B2314',
    skinTone: '#FAD3B3',
    outfitPrimary: '#EC4899',
    outfitSecondary: '#1E3A8A',
    accessory: 'book',
  },
  teacher: {
    id: 'char-teacher',
    name: 'Ms. Hanh',
    role: 'teacher',
    styleTier: 'thpt-semirealistic',
    hairColor: '#2E1E16',
    skinTone: '#F5C6A0',
    outfitPrimary: '#0F766E',
    outfitSecondary: '#1E293B',
    glasses: true,
    accessory: 'book',
  },
  father: {
    id: 'char-father',
    name: 'Mr. Tuan',
    role: 'father',
    styleTier: 'primary-cartoon',
    hairColor: '#26201D',
    skinTone: '#EEBA91',
    outfitPrimary: '#3B82F6',
    outfitSecondary: '#334155',
    accessory: 'none',
  },
  mother: {
    id: 'char-mother',
    name: 'Mrs. Mai',
    role: 'mother',
    styleTier: 'primary-cartoon',
    hairColor: '#4A2B18',
    skinTone: '#F8CEAC',
    outfitPrimary: '#D97706',
    outfitSecondary: '#78350F',
    accessory: 'none',
  },
  grandfather: {
    id: 'char-grandfather',
    name: 'Grandpa Nam',
    role: 'grandfather',
    styleTier: 'primary-cartoon',
    hairColor: '#CBD5E1',
    skinTone: '#EAB68E',
    outfitPrimary: '#475569',
    outfitSecondary: '#1E293B',
    glasses: true,
    accessory: 'none',
  },
  grandmother: {
    id: 'char-grandmother',
    name: 'Grandma Hoa',
    role: 'grandmother',
    styleTier: 'primary-cartoon',
    hairColor: '#E2E8F0',
    skinTone: '#F3C49E',
    outfitPrimary: '#9333EA',
    outfitSecondary: '#581C87',
    glasses: true,
    accessory: 'none',
  },
  friend: {
    id: 'char-friend',
    name: 'Alex',
    role: 'friend',
    styleTier: 'thcs-stylized',
    hairColor: '#5C3A21',
    skinTone: '#F4C59C',
    outfitPrimary: '#16A34A',
    outfitSecondary: '#1F2937',
    accessory: 'backpack',
  },
  'shop-assistant': {
    id: 'char-shop-assistant',
    name: 'Mr. Binh',
    role: 'shop-assistant',
    styleTier: 'thcs-stylized',
    hairColor: '#374151',
    skinTone: '#F1BF96',
    outfitPrimary: '#B45309',
    outfitSecondary: '#451A03',
    accessory: 'badge',
  },
  waiter: {
    id: 'char-waiter',
    name: 'Kevin',
    role: 'waiter',
    styleTier: 'thcs-stylized',
    hairColor: '#1F2937',
    skinTone: '#F4C6A0',
    outfitPrimary: '#111827',
    outfitSecondary: '#F8FAFC',
    accessory: 'tray',
  },
  doctor: {
    id: 'char-doctor',
    name: 'Dr. Linh',
    role: 'doctor',
    styleTier: 'thpt-semirealistic',
    hairColor: '#1E1B18',
    skinTone: '#F6CAA6',
    outfitPrimary: '#F8FAFC',
    outfitSecondary: '#0284C7',
    glasses: true,
    accessory: 'stethoscope',
  },
  'tour-guide': {
    id: 'char-tour-guide',
    name: 'Ms. Vy',
    role: 'tour-guide',
    styleTier: 'thpt-semirealistic',
    hairColor: '#3F271A',
    skinTone: '#F5C7A0',
    outfitPrimary: '#0D9488',
    outfitSecondary: '#134E4A',
    accessory: 'badge',
  },
  'airport-staff': {
    id: 'char-airport-staff',
    name: 'Ms. Claire',
    role: 'airport-staff',
    styleTier: 'thpt-semirealistic',
    hairColor: '#432818',
    skinTone: '#F6CCA8',
    outfitPrimary: '#1D4ED8',
    outfitSecondary: '#0F172A',
    accessory: 'badge',
  },
  'office-worker': {
    id: 'char-office-worker',
    name: 'Mr. Khanh',
    role: 'office-worker',
    styleTier: 'thpt-semirealistic',
    hairColor: '#1C1917',
    skinTone: '#F1BF96',
    outfitPrimary: '#1E3A8A',
    outfitSecondary: '#334155',
    glasses: true,
    accessory: 'tablet',
  },
  engineer: {
    id: 'char-engineer',
    name: 'Dr. Khoa',
    role: 'engineer',
    styleTier: 'thpt-semirealistic',
    hairColor: '#27272A',
    skinTone: '#F0BD94',
    outfitPrimary: '#0F766E',
    outfitSecondary: '#1E293B',
    accessory: 'tablet',
  },
};

export interface IllustratedCharacterProps {
  x: number;
  y: number;
  scale?: number;
  role?: CharacterRole;
  gender?: 'boy' | 'girl';
  styleTier?: VisualStyleTier;
  hairColor?: string;
  shirtColor?: string;
  secondaryColor?: string;
  skinTone?: string;
  pose?: CharacterPose;
  emotion?: CharacterEmotion;
  glasses?: boolean;
  label?: string;
  flipX?: boolean;
}

/**
 * High-craft expressive educational character renderer.
 * Age-differentiated proportions:
 * - primary-cartoon: warm rounded head-to-body 1:3.2 ratio, expressive big eyes, soft blush
 * - thcs-stylized: balanced teen proportions 1:4.4 ratio, layered jacket/hoodie details
 * - thpt-semirealistic: mature young-adult proportions 1:5.2 ratio, tailored collar/blazer, subtle shadows
 * Strictly NO stick figures, NO bare circle-on-line anatomy.
 */
export const IllustratedCharacter: React.FC<IllustratedCharacterProps> = ({
  x,
  y,
  scale = 1,
  role = 'student-girl',
  gender,
  styleTier = 'primary-cartoon',
  hairColor,
  shirtColor,
  secondaryColor,
  skinTone,
  pose = 'standing',
  emotion = 'happy',
  glasses,
  label,
  flipX = false,
}) => {
  const preset = CHARACTER_PRESETS[role] || CHARACTER_PRESETS['student-girl'];
  const isFemale =
    gender === 'girl' ||
    role === 'student-girl' ||
    role === 'mother' ||
    role === 'grandmother' ||
    role === 'teacher' ||
    role === 'tour-guide' ||
    role === 'airport-staff';

  const hair = hairColor || preset.hairColor;
  const shirt = shirtColor || preset.outfitPrimary;
  const pants = secondaryColor || preset.outfitSecondary;
  const skin = skinTone || preset.skinTone;
  const hasGlasses = glasses ?? Boolean(preset.glasses);

  // Age-differentiated proportions (head radius, torso length, leg length)
  const headR = styleTier === 'primary-cartoon' ? 21 : styleTier === 'thcs-stylized' ? 17.5 : 15.5;
  const torsoH = styleTier === 'primary-cartoon' ? 42 : styleTier === 'thcs-stylized' ? 50 : 56;
  const torsoW = styleTier === 'primary-cartoon' ? 32 : styleTier === 'thcs-stylized' ? 34 : 36;
  const legH = styleTier === 'primary-cartoon' ? 38 : styleTier === 'thcs-stylized' ? 48 : 54;

  const headCy = -(legH + torsoH + headR * 0.85);
  const shoulderY = -(legH + torsoH - 4);
  const hipY = -legH;

  const rightArmPath =
    pose === 'waving'
      ? `M ${torsoW / 2 - 3} ${shoulderY + 5} Q ${torsoW / 2 + 18} ${shoulderY - 8} ${torsoW / 2 + 14} ${shoulderY - 28}`
      : pose === 'pointing' || pose === 'presenting'
        ? `M ${torsoW / 2 - 3} ${shoulderY + 5} Q ${torsoW / 2 + 16} ${shoulderY + 4} ${torsoW / 2 + 30} ${shoulderY - 4}`
        : pose === 'holding'
          ? `M ${torsoW / 2 - 3} ${shoulderY + 5} Q ${torsoW / 2 + 14} ${shoulderY + 18} ${torsoW / 2 + 6} ${shoulderY + 26}`
          : `M ${torsoW / 2 - 3} ${shoulderY + 5} Q ${torsoW / 2 + 10} ${shoulderY + 20} ${torsoW / 2 + 6} ${shoulderY + 36}`;

  const leftArmPath =
    pose === 'presenting'
      ? `M ${-torsoW / 2 + 3} ${shoulderY + 5} Q ${-torsoW / 2 - 14} ${shoulderY + 14} ${-torsoW / 2 - 8} ${shoulderY + 24}`
      : pose === 'walking'
        ? `M ${-torsoW / 2 + 3} ${shoulderY + 5} Q ${-torsoW / 2 - 12} ${shoulderY + 18} ${-torsoW / 2 - 15} ${shoulderY + 32}`
        : `M ${-torsoW / 2 + 3} ${shoulderY + 5} Q ${-torsoW / 2 - 10} ${shoulderY + 20} ${-torsoW / 2 - 6} ${shoulderY + 35}`;

  const handRightEnd =
    pose === 'waving'
      ? { x: torsoW / 2 + 14, y: shoulderY - 28 }
      : pose === 'pointing' || pose === 'presenting'
        ? { x: torsoW / 2 + 30, y: shoulderY - 4 }
        : pose === 'holding'
          ? { x: torsoW / 2 + 6, y: shoulderY + 26 }
          : { x: torsoW / 2 + 6, y: shoulderY + 36 };

  const handLeftEnd =
    pose === 'presenting'
      ? { x: -torsoW / 2 - 8, y: shoulderY + 24 }
      : pose === 'walking'
        ? { x: -torsoW / 2 - 15, y: shoulderY + 32 }
        : { x: -torsoW / 2 - 6, y: shoulderY + 35 };

  const legStride = pose === 'walking' ? 9 : 0;

  return (
    <g transform={`translate(${x}, ${y}) scale(${flipX ? -scale : scale}, ${scale})`}>
      {/* Soft grounded contact shadow */}
      <ellipse cx="0" cy="4" rx={torsoW * 0.78} ry="7.5" fill="#0F172A" opacity="0.22" />

      {/* Optional backpack behind torso */}
      {preset.accessory === 'backpack' && (
        <rect
          x={-torsoW / 2 - 7}
          y={shoulderY + 4}
          width={torsoW + 14}
          height={torsoH * 0.72}
          rx="10"
          fill="#F59E0B"
          stroke="#B45309"
          strokeWidth="1.5"
        />
      )}

      {/* Back Hair Layer for long hair */}
      {isFemale && (
        <path
          d={`M ${-headR - 2} ${headCy + 2} Q ${-headR - 8} ${headCy + headR + 18} ${-headR + 4} ${headCy + headR + 24} L ${headR - 4} ${headCy + headR + 24} Q ${headR + 8} ${headCy + headR + 18} ${headR + 2} ${headCy + 2} Z`}
          fill={hair}
        />
      )}

      {/* Legs with shaded pants & sculpted shoes */}
      <g>
        {/* Left leg */}
        <path
          d={`M ${-torsoW * 0.25} ${hipY} L ${-torsoW * 0.28 - legStride} ${-6} L ${-torsoW * 0.06 - legStride} ${-6} L ${-2} ${hipY} Z`}
          fill={pants}
        />
        {/* Right leg */}
        <path
          d={`M ${2} ${hipY} L ${torsoW * 0.06 + legStride} ${-6} L ${torsoW * 0.28 + legStride} ${-6} L ${torsoW * 0.25} ${hipY} Z`}
          fill={pants}
        />
        {/* Shoes */}
        <path
          d={`M ${-torsoW * 0.34 - legStride} ${-6} Q ${-torsoW * 0.16 - legStride} ${-11} ${-torsoW * 0.03 - legStride} ${-6} L ${-torsoW * 0.03 - legStride} 1 L ${-torsoW * 0.36 - legStride} 1 Z`}
          fill="#1E293B"
        />
        <rect x={-torsoW * 0.36 - legStride} y="-1" width={torsoW * 0.33} height="3" rx="1.5" fill="#F8FAFC" />
        <path
          d={`M ${torsoW * 0.03 + legStride} ${-6} Q ${torsoW * 0.18 + legStride} ${-11} ${torsoW * 0.36 + legStride} ${-6} L ${torsoW * 0.36 + legStride} 1 L ${torsoW * 0.03 + legStride} 1 Z`}
          fill="#1E293B"
        />
        <rect x={torsoW * 0.03 + legStride} y="-1" width={torsoW * 0.33} height="3" rx="1.5" fill="#F8FAFC" />
      </g>

      {/* Left Arm (layered behind torso edge) */}
      <path d={leftArmPath} stroke={shirt} strokeWidth={styleTier === 'primary-cartoon' ? 10 : 9.5} strokeLinecap="round" fill="none" />
      <circle cx={handLeftEnd.x} cy={handLeftEnd.y} r="5.2" fill={skin} />

      {/* Sculpted Torso & Clothing */}
      <g>
        {isFemale && styleTier === 'primary-cartoon' ? (
          <>
            <path
              d={`M ${-torsoW / 2} ${shoulderY + 4} Q ${-torsoW / 2} ${shoulderY - 2} 0 ${shoulderY - 2} Q ${torsoW / 2} ${shoulderY - 2} ${torsoW / 2} ${shoulderY + 4} L ${torsoW / 2 + 5} ${hipY + 8} Q 0 ${hipY + 14} ${-torsoW / 2 - 5} ${hipY + 8} Z`}
              fill={shirt}
            />
            {/* Soft garment highlight */}
            <path
              d={`M ${-torsoW * 0.35} ${shoulderY + 4} L ${-torsoW * 0.25} ${hipY + 6}`}
              stroke="#FFFFFF"
              strokeWidth="3"
              opacity="0.22"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            <path
              d={`M ${-torsoW / 2} ${shoulderY + 4} Q ${-torsoW / 2} ${shoulderY - 3} 0 ${shoulderY - 3} Q ${torsoW / 2} ${shoulderY - 3} ${torsoW / 2} ${shoulderY + 4} L ${torsoW * 0.44} ${hipY + 4} L ${-torsoW * 0.44} ${hipY + 4} Z`}
              fill={shirt}
            />
            {/* Crisp shirt collar / blazer lapel for THCS & THPT */}
            <path
              d={`M -7 ${shoulderY - 2} L 0 ${shoulderY + 12} L 7 ${shoulderY - 2} Z`}
              fill="#F8FAFC"
            />
            {(role === 'office-worker' || role === 'teacher' || role === 'airport-staff' || styleTier === 'thpt-semirealistic') && (
              <path
                d={`M -2 ${shoulderY + 8} L 2 ${shoulderY + 8} L 3 ${shoulderY + 26} L 0 ${shoulderY + 30} L -3 ${shoulderY + 26} Z`}
                fill={role === 'doctor' ? '#0284C7' : '#F59E0B'}
                opacity="0.9"
              />
            )}
            {/* Torso shading */}
            <path
              d={`M ${torsoW * 0.15} ${shoulderY + 2} L ${torsoW * 0.38} ${shoulderY + 6} L ${torsoW * 0.34} ${hipY + 3} L ${torsoW * 0.12} ${hipY + 3} Z`}
              fill="#0F172A"
              opacity="0.1"
            />
          </>
        )}

        {/* Doctor stethoscope */}
        {preset.accessory === 'stethoscope' && (
          <path
            d={`M -9 ${shoulderY + 1} Q -12 ${shoulderY + 20} 0 ${shoulderY + 22} Q 12 ${shoulderY + 20} 9 ${shoulderY + 1}`}
            fill="none"
            stroke="#334155"
            strokeWidth="2.5"
          />
        )}

        {/* Staff badge */}
        {preset.accessory === 'badge' && (
          <rect x="4" y={shoulderY + 12} width="9" height="6" rx="1.5" fill="#FDE047" stroke="#92400E" strokeWidth="0.8" />
        )}
      </g>

      {/* Neck */}
      <rect x="-5.5" y={headCy + headR - 4} width="11" height="12" rx="4" fill={skin} />
      <path d={`M -5.5 ${headCy + headR + 1} Q 0 ${headCy + headR + 6} 5.5 ${headCy + headR + 1}`} fill="#0F172A" opacity="0.14" />

      {/* Ears */}
      <circle cx={-headR + 1} cy={headCy + 2} r="4.2" fill={skin} />
      <circle cx={headR - 1} cy={headCy + 2} r="4.2" fill={skin} />

      {/* Head with subtle sculptural contour */}
      <ellipse cx="0" cy={headCy} rx={headR} ry={headR * 1.04} fill={skin} />
      {/* Soft cheek highlight & blush */}
      <ellipse cx={-headR * 0.45} cy={headCy + 5} rx="4.2" ry="2.4" fill="#FB7185" opacity={styleTier === 'thpt-semirealistic' ? '0.18' : '0.32'} />
      <ellipse cx={headR * 0.45} cy={headCy + 5} rx="4.2" ry="2.4" fill="#FB7185" opacity={styleTier === 'thpt-semirealistic' ? '0.18' : '0.32'} />

      {/* Sculpted Hair Front */}
      {isFemale ? (
        <path
          d={`M ${-headR - 1} ${headCy + 2} C ${-headR - 2} ${headCy - headR - 6}, ${headR + 2} ${headCy - headR - 6}, ${headR + 1} ${headCy + 2} Q ${headR * 0.4} ${headCy - headR * 0.35} 0 ${headCy - headR * 0.45} Q ${-headR * 0.4} ${headCy - headR * 0.35} ${-headR - 1} ${headCy + 2} Z`}
          fill={hair}
        />
      ) : (
        <path
          d={`M ${-headR} ${headCy - 1} C ${-headR - 2} ${headCy - headR - 7}, ${headR + 2} ${headCy - headR - 7}, ${headR} ${headCy - 1} Q ${headR * 0.55} ${headCy - headR * 0.6} ${headR * 0.15} ${headCy - headR * 0.42} Q ${-headR * 0.35} ${headCy - headR * 0.65} ${-headR} ${headCy - 1} Z`}
          fill={hair}
        />
      )}
      {/* Hair sheen */}
      <path
        d={`M ${-headR * 0.5} ${headCy - headR * 0.65} Q 0 ${headCy - headR * 0.85} ${headR * 0.45} ${headCy - headR * 0.6}`}
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2"
        opacity="0.24"
        strokeLinecap="round"
      />

      {/* Expressive Eyes with specular catchlight */}
      <g>
        <ellipse cx={-headR * 0.34} cy={headCy + 1} rx={styleTier === 'primary-cartoon' ? 3.2 : 2.5} ry={styleTier === 'primary-cartoon' ? 3.8 : 2.9} fill="#1E293B" />
        <ellipse cx={headR * 0.34} cy={headCy + 1} rx={styleTier === 'primary-cartoon' ? 3.2 : 2.5} ry={styleTier === 'primary-cartoon' ? 3.8 : 2.9} fill="#1E293B" />
        <circle cx={-headR * 0.34 + 1} cy={headCy - 0.5} r="1.2" fill="#FFFFFF" />
        <circle cx={headR * 0.34 + 1} cy={headCy - 0.5} r="1.2" fill="#FFFFFF" />

        {/* Eyebrows reflecting emotion */}
        {emotion === 'worried' ? (
          <>
            <path d={`M ${-headR * 0.55} ${headCy - 4} Q ${-headR * 0.34} ${headCy - 7} ${-headR * 0.14} ${headCy - 5}`} stroke={hair} strokeWidth="1.8" fill="none" strokeLinecap="round" />
            <path d={`M ${headR * 0.14} ${headCy - 5} Q ${headR * 0.34} ${headCy - 7} ${headR * 0.55} ${headCy - 4}`} stroke={hair} strokeWidth="1.8" fill="none" strokeLinecap="round" />
          </>
        ) : (
          <>
            <path d={`M ${-headR * 0.52} ${headCy - 5.5} Q ${-headR * 0.34} ${headCy - 7.5} ${-headR * 0.15} ${headCy - 5.5}`} stroke={hair} strokeWidth="1.8" fill="none" strokeLinecap="round" />
            <path d={`M ${headR * 0.15} ${headCy - 5.5} Q ${headR * 0.34} ${headCy - 7.5} ${headR * 0.52} ${headCy - 5.5}`} stroke={hair} strokeWidth="1.8" fill="none" strokeLinecap="round" />
          </>
        )}
      </g>

      {/* Optional Glasses */}
      {hasGlasses && (
        <g stroke="#1E293B" strokeWidth="1.5" fill="#FFFFFF" fillOpacity="0.18">
          <rect x={-headR * 0.62} y={headCy - 3.5} width={headR * 0.5} height={headR * 0.42} rx="3" />
          <rect x={headR * 0.12} y={headCy - 3.5} width={headR * 0.5} height={headR * 0.42} rx="3" />
          <line x1={-headR * 0.12} y1={headCy} x2={headR * 0.12} y2={headCy} />
        </g>
      )}

      {/* Subtle Nose */}
      <path d={`M 0 ${headCy + 2.5} Q 2 ${headCy + 5} -0.5 ${headCy + 6}`} stroke="#C28B6B" strokeWidth="1.4" fill="none" strokeLinecap="round" />

      {/* Expressive Mouth */}
      {emotion === 'surprised' ? (
        <ellipse cx="0" cy={headCy + 10.5} rx="3.4" ry="4.2" fill="#9F1239" />
      ) : emotion === 'worried' ? (
        <path d={`M -5 ${headCy + 12} Q 0 ${headCy + 8} 5 ${headCy + 12}`} stroke="#7C2D12" strokeWidth="2" fill="none" strokeLinecap="round" />
      ) : emotion === 'excited' || emotion === 'happy' || emotion === 'proud' ? (
        <path d={`M -6 ${headCy + 9} Q 0 ${headCy + 15.5} 6 ${headCy + 9} Z`} fill="#FFFFFF" stroke="#9F1239" strokeWidth="1.4" />
      ) : (
        <path d={`M -5 ${headCy + 10} Q 0 ${headCy + 13} 5 ${headCy + 10}`} stroke="#7C2D12" strokeWidth="2" fill="none" strokeLinecap="round" />
      )}

      {/* Right Arm (foreground layer) */}
      <path d={rightArmPath} stroke={shirt} strokeWidth={styleTier === 'primary-cartoon' ? 10 : 9.5} strokeLinecap="round" fill="none" />
      <circle cx={handRightEnd.x} cy={handRightEnd.y} r="5.2" fill={skin} />

      {/* Held educational prop (book / tablet) */}
      {(preset.accessory === 'book' || preset.accessory === 'tablet') && pose !== 'waving' && (
        <g transform={`translate(${handLeftEnd.x - 9}, ${handLeftEnd.y - 7}) rotate(-10)`}>
          <rect
            width="18"
            height="14"
            rx="2.5"
            fill={preset.accessory === 'tablet' ? '#0F172A' : '#2563EB'}
            stroke="#F8FAFC"
            strokeWidth="1.2"
          />
          <rect x="2.5" y="2.5" width="13" height="9" rx="1" fill={preset.accessory === 'tablet' ? '#38BDF8' : '#DBEAFE'} />
        </g>
      )}

      {/* Optional clean floating nameplate (unflipped) */}
      {label && (
        <g transform={`scale(${flipX ? -1 : 1}, 1)`}>
          <rect x="-32" y="10" width="64" height="19" rx="9.5" fill="#0F172A" opacity="0.82" />
          <text x="0" y="23" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontWeight="700">
            {label}
          </text>
        </g>
      )}
    </g>
  );
};
