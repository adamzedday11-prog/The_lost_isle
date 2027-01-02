import { useState } from 'react';
import { RESOURCE_META, type ResourceId } from '../game/types.ts';

const RESOURCE_IMAGE_MAP: Partial<Record<ResourceId, string>> = {
  wood: '/src/assets/images/item_wood_logs_1798745773324.jpg',
  stone: '/src/assets/images/item_stone_chunk_1798745771906.jpg',
  coal: '/src/assets/images/item_coal_ore_1798745771642.jpg',
  iron: '/src/assets/images/item_iron_ore_1798745773967.jpg',
  gold: '/src/assets/images/item_gold_nugget_1798745773793.jpg',
  diamond: '/src/assets/images/item_diamond_gem_1798748177566.jpg',
  emerald: '/src/assets/images/item_emerald_gem_1798745774485.jpg',
};

interface ResourceIconProps {
  id: ResourceId;
  className?: string;
}

export function ResourceIcon({ id, className = 'w-8 h-8' }: ResourceIconProps) {
  const [imgError, setImgError] = useState(false);
  const meta = RESOURCE_META[id];
  const src = RESOURCE_IMAGE_MAP[id];

  // Crisp multi-faceted SVG artwork for Ruby matching the dark-navy icon set
  if (id === 'ruby') {
    return (
      <div
        className={`${className} rounded-lg bg-[#0f1f2e] border border-white/15 overflow-hidden flex items-center justify-center shrink-0`}
        title={meta.label}
      >
        <svg viewBox="0 0 64 64" className="w-[88%] h-[88%] block" aria-label={meta.label}>
          <defs>
            <radialGradient id="rubyGlow" cx="50%" cy="48%" r="45%">
              <stop offset="0%" stopColor="#fb7185" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#fb7185" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="rubyBody" x1="15%" y1="10%" x2="85%" y2="90%">
              <stop offset="0%" stopColor="#ff6b8b" />
              <stop offset="45%" stopColor="#e11d48" />
              <stop offset="100%" stopColor="#881337" />
            </linearGradient>
          </defs>
          <circle cx="32" cy="32" r="26" fill="url(#rubyGlow)" />
          <polygon
            points="21,11 43,11 54,25 32,54 10,25"
            fill="url(#rubyBody)"
            stroke="#1b0a14"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <polygon points="21,11 43,11 38,24 26,24" fill="#fda4af" opacity="0.72" />
          <polygon points="10,25 21,11 26,24" fill="#fb7185" opacity="0.82" />
          <polygon points="43,11 54,25 38,24" fill="#be123c" opacity="0.85" />
          <polygon points="26,24 38,24 32,54" fill="#f43f5e" opacity="0.9" />
          <polygon points="10,25 26,24 32,54" fill="#e11d48" opacity="0.8" />
          <polygon points="38,24 54,25 32,54" fill="#9f1239" opacity="0.9" />
          <g stroke="#1b0a14" strokeWidth="1.6" opacity="0.55">
            <line x1="10" y1="25" x2="54" y2="25" />
            <line x1="21" y1="11" x2="26" y2="24" />
            <line x1="43" y1="11" x2="38" y2="24" />
            <line x1="26" y1="24" x2="32" y2="54" />
            <line x1="38" y1="24" x2="32" y2="54" />
          </g>
          <path d="M23 18 L24.2 14 L25.4 18 L29.4 19.2 L25.4 20.4 L24.2 24.4 L23 20.4 L19 19.2 Z" fill="#ffffff" />
          <circle cx="42" cy="31" r="2" fill="#fff1f2" />
        </svg>
      </div>
    );
  }

  // Crisp glowing purple Amethyst crystal cluster SVG icon
  if (id === 'amethyst') {
    return (
      <div
        className={`${className} rounded-lg bg-[#160b28] border border-purple-400/35 overflow-hidden flex items-center justify-center shrink-0`}
        title={meta.label}
      >
        <svg viewBox="0 0 64 64" className="w-[90%] h-[90%] block" aria-label={meta.label}>
          <defs>
            <radialGradient id="amethystGlow" cx="50%" cy="52%" r="48%">
              <stop offset="0%" stopColor="#c084fc" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#7e22ce" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="amethystMain" x1="15%" y1="5%" x2="85%" y2="95%">
              <stop offset="0%" stopColor="#f0abfc" />
              <stop offset="38%" stopColor="#a855f7" />
              <stop offset="100%" stopColor="#4c1d95" />
            </linearGradient>
          </defs>
          <circle cx="32" cy="34" r="27" fill="url(#amethystGlow)" />
          {/* Left crystal shard */}
          <polygon
            points="16,24 24,20 28,48 16,52 10,39"
            fill="#7e22ce"
            stroke="#1e0a36"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <polygon points="16,24 24,20 21,36 14,38" fill="#d8b4fe" opacity="0.72" />
          {/* Right crystal shard */}
          <polygon
            points="44,21 53,34 48,52 36,48 39,24"
            fill="#6b21a8"
            stroke="#1e0a36"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <polygon points="44,21 53,34 43,36 39,24" fill="#c084fc" opacity="0.7" />
          {/* Center tall shard */}
          <polygon
            points="32,7 44,21 41,53 23,53 20,21"
            fill="url(#amethystMain)"
            stroke="#1e0a36"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <polygon points="32,7 36,24 20,21" fill="#f5d0fe" opacity="0.82" />
          <polygon points="32,7 44,21 36,24" fill="#c084fc" opacity="0.78" />
          <polygon points="20,21 36,24 32,53 23,53" fill="#9333ea" opacity="0.9" />
          <polygon points="36,24 44,21 41,53 32,53" fill="#581c87" opacity="0.92" />
          <path d="M29 18 L30.4 13 L31.8 18 L36.8 19.4 L31.8 20.8 L30.4 25.8 L29 20.8 L24 19.4 Z" fill="#ffffff" />
          <circle cx="46" cy="27" r="2.2" fill="#faf5ff" />
        </svg>
      </div>
    );
  }

  // Crisp royal-blue Lazuursteen (Lapis Lazuli) SVG icon
  if (id === 'lapis') {
    return (
      <div
        className={`${className} rounded-lg bg-[#091836] border border-blue-400/40 overflow-hidden flex items-center justify-center shrink-0`}
        title={meta.label}
      >
        <svg viewBox="0 0 64 64" className="w-[88%] h-[88%] block" aria-label={meta.label}>
          <defs>
            <radialGradient id="lapisGlow" cx="50%" cy="50%" r="46%">
              <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#1e3a8a" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="lapisStone" x1="15%" y1="10%" x2="85%" y2="90%">
              <stop offset="0%" stopColor="#60a5fa" />
              <stop offset="48%" stopColor="#2563eb" />
              <stop offset="100%" stopColor="#1e3a8a" />
            </linearGradient>
          </defs>
          <circle cx="32" cy="32" r="26" fill="url(#lapisGlow)" />
          <polygon
            points="18,14 44,12 54,30 42,52 16,49 9,30"
            fill="url(#lapisStone)"
            stroke="#0f172a"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <polygon points="18,14 44,12 36,27 18,28" fill="#93c5fd" opacity="0.6" />
          <polygon points="36,27 54,30 42,52 30,42" fill="#1d4ed8" opacity="0.82" />
          {/* Golden pyrite flecks characteristic of lapis lazuli */}
          <circle cx="24" cy="24" r="2.2" fill="#fde047" />
          <circle cx="40" cy="34" r="2" fill="#fbbf24" />
          <circle cx="27" cy="41" r="1.8" fill="#fde047" />
          <circle cx="36" cy="20" r="1.4" fill="#fef08a" />
          <circle cx="19" cy="33" r="1.5" fill="#fef08a" />
        </svg>
      </div>
    );
  }

  // Crisp inline SVG icons for animal food, seeds, and meats
  if (id === 'wheat' || id === 'seeds' || id === 'carrot' || id === 'apple' || id === 'beef' || id === 'chicken_meat' || id === 'mutton') {
    return (
      <div
        className={`${className} rounded-lg bg-[#0f1f2e] border border-white/15 overflow-hidden flex items-center justify-center shrink-0`}
        title={meta.label}
      >
        <svg viewBox="0 0 64 64" className="w-[86%] h-[86%] block" aria-label={meta.label}>
          {id === 'wheat' && (
            <g stroke="#713f12" strokeWidth="2" strokeLinecap="round">
              <path d="M18 52 C24 36 32 24 44 12" stroke="#ca8a04" strokeWidth="4" fill="none" />
              <ellipse cx="26" cy="39" rx="5" ry="3" transform="rotate(-35 26 39)" fill="#facc15" />
              <ellipse cx="34" cy="31" rx="5.5" ry="3" transform="rotate(-35 34 31)" fill="#fde047" />
              <ellipse cx="40" cy="23" rx="5" ry="3" transform="rotate(-35 40 23)" fill="#facc15" />
              <ellipse cx="29" cy="29" rx="5" ry="3" transform="rotate(35 29 29)" fill="#fde047" />
              <ellipse cx="36" cy="21" rx="5" ry="3" transform="rotate(35 36 21)" fill="#facc15" />
              <ellipse cx="44" cy="14" rx="4.5" ry="2.8" transform="rotate(-25 44 14)" fill="#fef08a" />
            </g>
          )}
          {id === 'seeds' && (
            <g>
              <ellipse cx="22" cy="26" rx="5" ry="8" transform="rotate(-20 22 26)" fill="#a3e635" stroke="#365314" strokeWidth="2" />
              <ellipse cx="39" cy="23" rx="5" ry="8" transform="rotate(24 39 23)" fill="#84cc16" stroke="#365314" strokeWidth="2" />
              <ellipse cx="31" cy="40" rx="5.5" ry="8.5" transform="rotate(-8 31 40)" fill="#bef264" stroke="#365314" strokeWidth="2" />
              <circle cx="43" cy="42" r="4" fill="#d9f99d" stroke="#365314" strokeWidth="1.8" />
            </g>
          )}
          {id === 'carrot' && (
            <g>
              <path d="M40 16 C45 10 50 11 52 14 M38 18 C40 9 45 7 47 10 M42 20 C51 17 55 21 53 24" stroke="#22c55e" strokeWidth="4" strokeLinecap="round" fill="none" />
              <path d="M16 49 L35 19 Q41 14 46 20 Q50 25 44 31 Z" fill="#f97316" stroke="#7c2d12" strokeWidth="2.5" strokeLinejoin="round" />
              <path d="M27 36 L33 39 M34 27 L40 30" stroke="#fdba74" strokeWidth="2.5" strokeLinecap="round" />
            </g>
          )}
          {id === 'apple' && (
            <g>
              <path d="M32 16 Q32 10 38 8" stroke="#78350f" strokeWidth="3.5" strokeLinecap="round" fill="none" />
              <ellipse cx="40" cy="13" rx="7" ry="4" transform="rotate(-22 40 13)" fill="#22c55e" />
              <path d="M32 18 C18 14 10 26 14 40 C17 50 26 54 32 50 C38 54 47 50 50 40 C54 26 46 14 32 18 Z" fill="#ef4444" stroke="#7f1d1d" strokeWidth="2.5" />
              <ellipse cx="23" cy="27" rx="4" ry="7" transform="rotate(-20 23 27)" fill="#fca5a5" opacity="0.65" />
            </g>
          )}
          {(id === 'beef' || id === 'mutton') && (
            <g>
              <path
                d="M14 36 C10 24 22 14 36 16 C48 18 54 28 50 39 C46 49 32 51 22 48 C16 46 15 41 14 36 Z"
                fill={id === 'mutton' ? '#e11d48' : '#b91c1c'}
                stroke="#450a0a"
                strokeWidth="2.8"
              />
              <path
                d="M19 35 C17 27 25 20 35 21 C43 22 47 29 44 36 C41 43 31 44 24 42 Z"
                fill={id === 'mutton' ? '#fda4af' : '#fca5a5'}
                opacity="0.45"
              />
              <circle cx="38" cy="30" r="6" fill="#fef3c7" stroke="#92400e" strokeWidth="2" />
            </g>
          )}
          {id === 'chicken_meat' && (
            <g>
              <path d="M40 38 L51 49" stroke="#fef3c7" strokeWidth="7" strokeLinecap="round" />
              <circle cx="51" cy="49" r="5" fill="#fef3c7" stroke="#b45309" strokeWidth="1.5" />
              <circle cx="48" cy="52" r="4.5" fill="#fef3c7" stroke="#b45309" strokeWidth="1.5" />
              <ellipse cx="28" cy="27" rx="16" ry="13" transform="rotate(-30 28 27)" fill="#d97706" stroke="#78350f" strokeWidth="2.8" />
              <ellipse cx="23" cy="22" rx="7" ry="4" transform="rotate(-30 23 22)" fill="#fde68a" opacity="0.55" />
            </g>
          )}
        </svg>
      </div>
    );
  }

  if (!src || imgError) {
    return (
      <div
        className={`${className} rounded-lg border border-white/15 shrink-0`}
        style={{
          background: `linear-gradient(135deg, ${meta.accent}, ${meta.color})`,
        }}
        title={meta.label}
      />
    );
  }

  return (
    <div
      className={`${className} rounded-lg bg-[#0f1f2e] border border-white/15 overflow-hidden shrink-0 flex items-center justify-center`}
      title={meta.label}
    >
      <img
        src={src}
        alt={meta.label}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className="w-full h-full object-cover scale-110"
        draggable={false}
      />
    </div>
  );
}
