import { useState } from 'react';
import { LetterId, SyllableDef } from '../data/phonicsData';

interface StorybookImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel: string;
  fallbackBg?: string;
}

export function StorybookImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  fallbackBg = 'bg-blue-50 text-blue-700',
}: StorybookImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex items-center justify-center rounded-2xl font-letter font-semibold text-sm ${fallbackBg} ${className}`}
        role="img"
        aria-label={alt}
      >
        {fallbackLabel}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function SoundWaveBars({ active, color = '#2563EB' }: { active: boolean; color?: string }) {
  const heights = ['h-3', 'h-6', 'h-8', 'h-5', 'h-7', 'h-4'];
  const delays = ['0ms', '90ms', '180ms', '60ms', '140ms', '220ms'];

  return (
    <div className="flex items-center gap-1 h-8" aria-hidden="true">
      {heights.map((h, i) => (
        <span
          key={i}
          style={{
            backgroundColor: color,
            animationDelay: delays[i],
          }}
          className={`w-1.5 rounded-full transition-opacity duration-200 ${h} ${
            active ? 'animate-sound-bar opacity-95' : 'opacity-25 scale-y-50'
          }`}
        />
      ))}
    </div>
  );
}

export function VowelArt({ letter, className = 'w-14 h-14' }: { letter: LetterId; className?: string }) {
  switch (letter) {
    case 'A':
      // Avión simpático volando
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <circle cx="40" cy="40" r="34" fill="#FFF1F2" />
          <path d="M16 46 C22 44, 30 44, 34 45" stroke="#FDA4AF" strokeWidth="3" strokeLinecap="round" />
          <path d="M22 39 L58 31 C63 30 66 33 65 37 C64 41 60 43 55 44 L23 47 Z" fill="#F43F5E" />
          <path d="M35 37 L46 21 L52 22 L45 36 Z" fill="#FB7185" />
          <path d="M34 45 L44 58 L50 56 L44 44 Z" fill="#E11D48" />
          <path d="M22 39 L16 30 L21 29 L28 38 Z" fill="#E11D48" />
          <circle cx="52" cy="36" r="3" fill="#FFF1F2" />
          <circle cx="43" cy="38" r="2.6" fill="#FFF1F2" />
        </svg>
      );
    case 'E':
      // Estrella sonriente
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <circle cx="40" cy="40" r="34" fill="#FEF3C7" />
          <path
            d="M40 14 L47 30 L64 31 L51 42 L55 59 L40 50 L25 59 L29 42 L16 31 L33 30 Z"
            fill="#F59E0B"
            stroke="#D97706"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <circle cx="35" cy="37" r="2.2" fill="#78350F" />
          <circle cx="45" cy="37" r="2.2" fill="#78350F" />
          <path d="M35 43 Q40 47 45 43" stroke="#78350F" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'I':
      // Isla soleada con palmera
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <circle cx="40" cy="40" r="34" fill="#F5F3FF" />
          <path d="M12 54 Q26 49 40 54 T68 54 L68 62 Q40 70 12 62 Z" fill="#38BDF8" />
          <path d="M22 54 Q40 41 58 54 Z" fill="#FBBF24" />
          <path d="M40 48 Q43 34 38 25" stroke="#92400E" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M38 25 Q26 22 21 30 Q30 29 38 27 Z" fill="#10B981" />
          <path d="M38 25 Q49 18 57 25 Q48 27 38 27 Z" fill="#059669" />
          <path d="M38 25 Q35 14 45 15 Q43 21 39 25 Z" fill="#34D399" />
          <circle cx="57" cy="24" r="5" fill="#A78BFA" opacity="0.45" />
        </svg>
      );
    case 'O':
      // Oso tierno
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <circle cx="40" cy="40" r="34" fill="#F0FDFA" />
          <circle cx="24" cy="25" r="8" fill="#B45309" />
          <circle cx="24" cy="25" r="4" fill="#FDE68A" />
          <circle cx="56" cy="25" r="8" fill="#B45309" />
          <circle cx="56" cy="25" r="4" fill="#FDE68A" />
          <circle cx="40" cy="42" r="21" fill="#D97706" />
          <ellipse cx="40" cy="48" rx="10" ry="8" fill="#FEF3C7" />
          <circle cx="33" cy="38" r="2.6" fill="#1E293B" />
          <circle cx="47" cy="38" r="2.6" fill="#1E293B" />
          <ellipse cx="40" cy="45" rx="4" ry="3" fill="#451A03" />
          <path d="M36 51 Q40 54 44 51" stroke="#451A03" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'U':
      // Racimo de uvas alegre
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <circle cx="40" cy="40" r="34" fill="#EEF2FF" />
          <path d="M40 16 Q44 21 40 26" stroke="#15803D" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M41 21 Q51 16 54 24 Q46 26 41 23 Z" fill="#22C55E" />
          <circle cx="32" cy="33" r="7.5" fill="#6366F1" />
          <circle cx="48" cy="33" r="7.5" fill="#6366F1" />
          <circle cx="40" cy="32" r="7.5" fill="#4F46E5" />
          <circle cx="35" cy="44" r="7.5" fill="#4F46E5" />
          <circle cx="45" cy="44" r="7.5" fill="#6366F1" />
          <circle cx="40" cy="55" r="7.5" fill="#4338CA" />
          <circle cx="30" cy="31" r="2" fill="#C7D2FE" />
          <circle cx="38" cy="42" r="2" fill="#C7D2FE" />
        </svg>
      );
    case 'S':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <circle cx="40" cy="40" r="34" fill="#EFF6FF" />
          <path
            d="M52 24 C34 18, 22 30, 38 40 C54 48, 46 62, 26 57"
            stroke="#2563EB"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <circle cx="52" cy="24" r="6" fill="#3B82F6" />
          <circle cx="54" cy="23" r="1.8" fill="#FFFFFF" />
        </svg>
      );
    case 'L':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <circle cx="40" cy="40" r="34" fill="#ECFDF5" />
          <path
            d="M46 18 A20 20 0 1 0 58 52 A15 15 0 1 1 46 18 Z"
            fill="#F59E0B"
            stroke="#D97706"
            strokeWidth="2"
          />
          <circle cx="56" cy="26" r="3" fill="#10B981" />
          <circle cx="62" cy="36" r="2" fill="#34D399" />
        </svg>
      );
    case 'M':
      // Mariposa alegre morada
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <circle cx="40" cy="40" r="34" fill="#FAF5FF" />
          <ellipse cx="26" cy="34" rx="13" ry="11" fill="#A855F7" />
          <ellipse cx="54" cy="34" rx="13" ry="11" fill="#A855F7" />
          <ellipse cx="28" cy="49" rx="9" ry="8" fill="#C084FC" />
          <ellipse cx="52" cy="49" rx="9" ry="8" fill="#C084FC" />
          <circle cx="25" cy="33" r="3.5" fill="#FDE68A" />
          <circle cx="55" cy="33" r="3.5" fill="#FDE68A" />
          <rect x="37" y="26" width="6" height="30" rx="3" fill="#581C87" />
          <path d="M38 27 Q33 18 29 20" stroke="#581C87" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M42 27 Q47 18 51 20" stroke="#581C87" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'P':
      // Patito simpático naranja/amarillo
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <circle cx="40" cy="40" r="34" fill="#FFF7ED" />
          <ellipse cx="42" cy="50" rx="18" ry="12" fill="#FBBF24" />
          <circle cx="33" cy="33" r="12" fill="#FBBF24" />
          <path d="M21 34 L12 37 L21 40 Z" fill="#EA580C" stroke="#EA580C" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="30" cy="31" r="2.4" fill="#1E293B" />
          <path d="M38 47 Q47 44 52 51 Q44 55 38 47 Z" fill="#F59E0B" />
          <path d="M58 46 L65 41 L61 50 Z" fill="#F59E0B" />
        </svg>
      );
  }
}

export function ConceptIcon({
  iconKey,
  className = 'w-12 h-12',
}: {
  iconKey: SyllableDef['iconKey'];
  className?: string;
}) {
  switch (iconKey) {
    case 'sun':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="14" fill="#FBBF24" stroke="#D97706" strokeWidth="2.5" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1="32"
              y1="7"
              x2="32"
              y2="13"
              stroke="#F59E0B"
              strokeWidth="3.5"
              strokeLinecap="round"
              transform={`rotate(${deg} 32 32)`}
            />
          ))}
          <circle cx="27" cy="30" r="1.8" fill="#78350F" />
          <circle cx="37" cy="30" r="1.8" fill="#78350F" />
          <path d="M27 36 Q32 40 37 36" stroke="#78350F" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'wave':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#ECFEFF" />
          <path
            d="M10 42 C18 22, 34 18, 42 28 C36 28, 34 34, 42 36 C48 37, 52 35, 56 42 L56 48 L10 48 Z"
            fill="#0EA5E9"
          />
          <path d="M14 46 Q24 41 34 46 T54 46" stroke="#E0F2FE" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'bear':
      return <VowelArt letter="O" className={className} />;
    case 'island':
      return <VowelArt letter="I" className={className} />;
    case 'star':
      return <VowelArt letter="E" className={className} />;
    case 'plane':
      return <VowelArt letter="A" className={className} />;
    case 'grapes':
      return <VowelArt letter="U" className={className} />;
    case 'moon':
      return <VowelArt letter="L" className={className} />;
    case 'wing':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#FFF7ED" />
          <path d="M32 34 C16 14, 10 28, 22 40 C16 44, 22 52, 32 42 Z" fill="#F97316" />
          <path d="M32 34 C48 14, 54 28, 42 40 C48 44, 42 52, 32 42 Z" fill="#FB923C" />
          <rect x="30" y="24" width="4" height="22" rx="2" fill="#431407" />
        </svg>
      );
    case 'lilac':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#FAF5FF" />
          <path d="M32 52 L32 32" stroke="#16A34A" strokeWidth="4" strokeLinecap="round" />
          <path d="M32 44 Q42 40 44 48 Q36 50 32 46 Z" fill="#22C55E" />
          <circle cx="32" cy="22" r="7" fill="#A855F7" />
          <circle cx="24" cy="29" r="6.5" fill="#C084FC" />
          <circle cx="40" cy="29" r="6.5" fill="#C084FC" />
          <circle cx="32" cy="34" r="6.5" fill="#9333EA" />
          <circle cx="32" cy="28" r="3" fill="#FEF08A" />
        </svg>
      );
    case 'salt':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#F1F5F9" />
          <rect x="22" y="24" width="20" height="24" rx="5" fill="#FFFFFF" stroke="#64748B" strokeWidth="2.5" />
          <path d="M24 24 L24 19 C24 16 40 16 40 19 L40 24 Z" fill="#94A3B8" />
          <circle cx="28" cy="36" r="2" fill="#38BDF8" />
          <circle cx="34" cy="33" r="2" fill="#38BDF8" />
          <circle cx="36" cy="40" r="2" fill="#38BDF8" />
        </svg>
      );
    case 'house':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#EFF6FF" />
          <path d="M14 32 L32 16 L50 32" stroke="#2563EB" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="19" y="31" width="26" height="20" rx="3" fill="#FFFFFF" stroke="#3B82F6" strokeWidth="2.5" />
          <rect x="28" y="38" width="8" height="13" rx="2" fill="#93C5FD" />
        </svg>
      );
    case 'bow':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#FFF1F2" />
          <path d="M32 32 L14 20 C11 27 11 37 14 44 Z" fill="#FB7185" />
          <path d="M32 32 L50 20 C53 27 53 37 50 44 Z" fill="#FB7185" />
          <circle cx="32" cy="32" r="6" fill="#E11D48" />
        </svg>
      );
    case 'lion':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#FEFCE8" />
          <circle cx="32" cy="32" r="20" fill="#D97706" />
          <circle cx="32" cy="33" r="13" fill="#FDE68A" />
          <circle cx="27" cy="31" r="2" fill="#451A03" />
          <circle cx="37" cy="31" r="2" fill="#451A03" />
          <path d="M29 37 Q32 40 35 37" stroke="#451A03" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'seal':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#FEF3C7" />
          <rect x="18" y="18" width="28" height="28" rx="6" fill="#FFFFFF" stroke="#D97706" strokeWidth="2.5" strokeDasharray="4 3" />
          <circle cx="32" cy="32" r="8" fill="#F59E0B" />
        </svg>
      );
    case 'plus':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#EEF2FF" />
          <path d="M32 18 L32 46 M18 32 L46 32" stroke="#4F46E5" strokeWidth="7" strokeLinecap="round" />
        </svg>
      );
    case 'stone':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#ECFDF5" />
          <rect x="16" y="22" width="32" height="22" rx="6" fill="#10B981" />
          <path d="M22 30 H42 M22 36 H36" stroke="#D1FAE5" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'mom':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#FDF2F8" />
          <circle cx="32" cy="26" r="14" fill="#9333EA" />
          <circle cx="32" cy="30" r="11" fill="#FDE68A" />
          <circle cx="28" cy="29" r="1.8" fill="#1E293B" />
          <circle cx="36" cy="29" r="1.8" fill="#1E293B" />
          <path d="M28 34 Q32 37 36 34" stroke="#E11D48" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M32 51 C24 45 20 42 20 38 C20 35 23 33 26 35 C28 36 30 38 32 40 C34 38 36 36 38 35 C41 33 44 35 44 38 C44 42 40 45 32 51 Z" fill="#F43F5E" />
        </svg>
      );
    case 'dad':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#EFF6FF" />
          <path d="M18 50 C18 41 24 38 32 38 C40 38 46 41 46 50" fill="#2563EB" />
          <circle cx="32" cy="27" r="12" fill="#FDE68A" />
          <path d="M21 24 C21 16 43 16 43 24 C39 20 25 20 21 24 Z" fill="#78350F" />
          <circle cx="28" cy="27" r="1.8" fill="#1E293B" />
          <circle cx="36" cy="27" r="1.8" fill="#1E293B" />
          <path d="M28 32 Q32 35 36 32" stroke="#78350F" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'heart':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#FFF1F2" />
          <path
            d="M32 48 C18 39 14 31 14 25 C14 19 19 15 24 15 C28 15 30.5 17.5 32 20 C33.5 17.5 36 15 40 15 C45 15 50 19 50 25 C50 31 46 39 32 48 Z"
            fill="#F43F5E"
          />
        </svg>
      );
    case 'map':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#FEF3C7" />
          <path d="M14 20 L26 16 L38 20 L50 16 L50 44 L38 48 L26 44 L14 48 Z" fill="#FDE68A" stroke="#D97706" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M26 16 L26 44 M38 20 L38 48" stroke="#D97706" strokeWidth="2" />
          <path d="M20 35 Q29 28 36 34" stroke="#EA580C" strokeWidth="2.5" strokeDasharray="3 3" strokeLinecap="round" />
          <path d="M40 28 L46 34 M46 28 L40 34" stroke="#E11D48" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'puma':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#FFF7ED" />
          <polygon points="18,28 21,15 29,22" fill="#D97706" />
          <polygon points="46,28 43,15 35,22" fill="#D97706" />
          <circle cx="32" cy="35" r="16" fill="#F59E0B" />
          <ellipse cx="32" cy="40" rx="8" ry="6" fill="#FEF3C7" />
          <circle cx="26" cy="32" r="2.2" fill="#1E293B" />
          <circle cx="38" cy="32" r="2.2" fill="#1E293B" />
          <polygon points="29,37 35,37 32,40" fill="#78350F" />
        </svg>
      );
    case 'table':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#FEF3C7" />
          <rect x="12" y="24" width="40" height="7" rx="3" fill="#B45309" />
          <rect x="17" y="31" width="5" height="19" rx="2" fill="#92400E" />
          <rect x="42" y="31" width="5" height="19" rx="2" fill="#92400E" />
        </svg>
      );
    case 'soup':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#FFF7ED" />
          <path d="M14 32 H50 C50 43 42 49 32 49 C22 49 14 43 14 32 Z" fill="#EA580C" />
          <ellipse cx="32" cy="32" rx="18" ry="4" fill="#FBBF24" />
          <path d="M25 23 Q23 19 25 15 M32 22 Q30 18 32 14 M39 23 Q37 19 39 15" stroke="#FB923C" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'frog':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#ECFDF5" />
          <circle cx="22" cy="24" r="7" fill="#22C55E" />
          <circle cx="42" cy="24" r="7" fill="#22C55E" />
          <circle cx="22" cy="24" r="3.5" fill="#FFFFFF" />
          <circle cx="42" cy="24" r="3.5" fill="#FFFFFF" />
          <circle cx="22" cy="24" r="1.8" fill="#1E293B" />
          <circle cx="42" cy="24" r="1.8" fill="#1E293B" />
          <ellipse cx="32" cy="37" rx="18" ry="13" fill="#22C55E" />
          <path d="M22 38 Q32 44 42 38" stroke="#14532D" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'shovel':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#EFF6FF" />
          <path d="M24 14 H40 V20 H24 Z" stroke="#2563EB" strokeWidth="3.5" strokeLinejoin="round" />
          <rect x="30" y="20" width="4" height="16" fill="#2563EB" />
          <path d="M22 36 H42 L39 50 C38 53 26 53 25 50 Z" fill="#F97316" />
        </svg>
      );
    case 'hair':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#FEFCE8" />
          <circle cx="32" cy="36" r="13" fill="#FDE68A" />
          <path d="M18 34 C16 20 26 14 32 16 C38 14 48 20 46 34 C42 26 22 26 18 34 Z" fill="#92400E" />
          <circle cx="27" cy="35" r="1.8" fill="#1E293B" />
          <circle cx="37" cy="35" r="1.8" fill="#1E293B" />
          <path d="M28 41 Q32 44 36 41" stroke="#78350F" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'magnifier':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#EFF6FF" />
          <circle cx="28" cy="28" r="12" fill="#DBEAFE" stroke="#2563EB" strokeWidth="4" />
          <line x1="37" y1="37" x2="48" y2="48" stroke="#1D4ED8" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M23 24 Q26 21 30 22" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'lime':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#F0FDF4" />
          <circle cx="32" cy="32" r="17" fill="#16A34A" />
          <circle cx="32" cy="32" r="13" fill="#BBF7D0" />
          <path d="M32 19 V45 M19 32 H45 M23 23 L41 41 M41 23 L23 41" stroke="#4ADE80" strokeWidth="2.2" />
        </svg>
      );
    case 'mule':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#F5F3FF" />
          <ellipse cx="24" cy="19" rx="4" ry="10" transform="rotate(-14 24 19)" fill="#64748B" />
          <ellipse cx="40" cy="19" rx="4" ry="10" transform="rotate(14 40 19)" fill="#64748B" />
          <ellipse cx="32" cy="37" rx="14" ry="15" fill="#94A3B8" />
          <ellipse cx="32" cy="44" rx="10" ry="7" fill="#E2E8F0" />
          <circle cx="27" cy="34" r="2" fill="#1E293B" />
          <circle cx="37" cy="34" r="2" fill="#1E293B" />
          <circle cx="29" cy="44" r="1.5" fill="#475569" />
          <circle cx="35" cy="44" r="1.5" fill="#475569" />
        </svg>
      );
    case 'hill':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#EFF6FF" />
          <circle cx="44" cy="20" r="6" fill="#FBBF24" />
          <path d="M10 46 Q26 22 44 46 Z" fill="#22C55E" />
          <path d="M26 48 Q42 28 56 48 Z" fill="#16A34A" />
        </svg>
      );
    case 'foot':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#FFF7ED" />
          <ellipse cx="32" cy="39" rx="9" ry="12" fill="#FB923C" />
          <circle cx="24" cy="23" r="3.5" fill="#EA580C" />
          <circle cx="30" cy="20" r="3" fill="#EA580C" />
          <circle cx="35.5" cy="21" r="2.6" fill="#EA580C" />
          <circle cx="40" cy="24" r="2.2" fill="#EA580C" />
        </svg>
      );
    case 'pipe':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#ECFEFF" />
          <path d="M18 36 L38 36 C41 36 42 33 42 30 H48 C48 40 44 45 36 45 L18 41 Z" fill="#EA580C" />
          <circle cx="45" cy="22" r="4.5" fill="#38BDF8" opacity="0.7" />
          <circle cx="38" cy="16" r="3" fill="#7DD3FC" opacity="0.8" />
        </svg>
      );
    case 'popsicle':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#FFF1F2" />
          <rect x="29" y="38" width="6" height="14" rx="3" fill="#D97706" />
          <rect x="21" y="14" width="22" height="28" rx="11" fill="#F43F5E" />
          <rect x="21" y="25" width="22" height="10" fill="#FBBF24" />
        </svg>
      );
    case 'floor':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#F1F5F9" />
          <rect x="16" y="16" width="15" height="15" rx="3" fill="#3B82F6" />
          <rect x="33" y="16" width="15" height="15" rx="3" fill="#CBD5E1" />
          <rect x="16" y="33" width="15" height="15" rx="3" fill="#CBD5E1" />
          <rect x="33" y="33" width="15" height="15" rx="3" fill="#3B82F6" />
        </svg>
      );
    case 'dough':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#FEFCE8" />
          <ellipse cx="32" cy="34" rx="16" ry="11" fill="#FDE68A" stroke="#D97706" strokeWidth="2.5" />
          <path d="M16 36 H48 C47 45 40 49 32 49 C24 49 17 45 16 36 Z" fill="#9333EA" />
        </svg>
      );
    case 'stick':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#FEF3C7" />
          <line x1="16" y1="46" x2="48" y2="18" stroke="#92400E" strokeWidth="6" strokeLinecap="round" />
          <path d="M36 28 Q45 26 47 34 Q39 36 36 28 Z" fill="#22C55E" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#F0F9FF" />
          <path d="M32 14 L36 28 L50 32 L36 36 L32 50 L28 36 L14 32 L28 28 Z" fill="#0284C7" />
        </svg>
      );
  }
}
