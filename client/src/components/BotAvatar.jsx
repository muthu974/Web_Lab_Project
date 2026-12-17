import { BOTS } from '../data/bots';

const INK = '#172154';
const PAPER = '#FCF9F2';
const YELLOW = '#F6B91E';
const PINK = '#E8337A';
const COBALT = '#1B43B8';

export default function BotAvatar({
  botId = 'rookie',
  size = 56,
  className = '',
  decorative = true,
}) {
  const bot = BOTS[botId] || BOTS.rookie;
  const label = `${bot.name} portrait`;

  const svgProps = decorative
    ? { 'aria-hidden': true }
    : { role: 'img', 'aria-label': label };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      {...svgProps}
    >
      {/* Newsprint registration backing */}
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        fill={PAPER}
        stroke={INK}
        strokeWidth="2.5"
      />

      {bot.id === 'rookie' && (
        <g>
          {/* Sunflower yellow offset plate */}
          <rect x="14" y="18" width="38" height="34" rx="4" fill={YELLOW} />
          {/* Antenna / registration pin */}
          <line x1="32" y1="8" x2="32" y2="16" stroke={INK} strokeWidth="2.5" />
          <circle cx="32" cy="7.5" r="3" fill={PINK} stroke={INK} strokeWidth="2" />
          {/* Head chassis */}
          <rect
            x="12"
            y="16"
            width="38"
            height="34"
            rx="4"
            fill="none"
            stroke={INK}
            strokeWidth="2.5"
          />
          {/* Ear rivets */}
          <rect x="7" y="28" width="5" height="10" fill={COBALT} stroke={INK} strokeWidth="2" />
          <rect x="50" y="28" width="5" height="10" fill={COBALT} stroke={INK} strokeWidth="2" />
          {/* Wide optical lens eyes */}
          <circle cx="24" cy="30" r="5" fill={PAPER} stroke={INK} strokeWidth="2.5" />
          <circle cx="38" cy="30" r="5" fill={PAPER} stroke={INK} strokeWidth="2.5" />
          <circle cx="24.5" cy="30" r="2" fill={INK} />
          <circle cx="38.5" cy="30" r="2" fill={INK} />
          {/* Stitched readout smile */}
          <rect
            x="22"
            y="40"
            width="18"
            height="5"
            rx="2"
            fill={PAPER}
            stroke={INK}
            strokeWidth="2"
          />
          <line x1="28" y1="40" x2="28" y2="45" stroke={INK} strokeWidth="1.75" />
          <line x1="34" y1="40" x2="34" y2="45" stroke={INK} strokeWidth="1.75" />
        </g>
      )}

      {bot.id === 'speedster' && (
        <g>
          {/* Fluorescent pink offset diamond plate */}
          <polygon points="34,11 54,32 34,53 14,32" fill={PINK} />
          {/* Yellow lightning crest */}
          <polygon
            points="35,7 27,19 33,19 29,28 40,16 34,16"
            fill={YELLOW}
            stroke={INK}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Swept aerodynamic head frame */}
          <polygon
            points="14,22 50,22 54,34 45,49 19,49 10,34"
            fill={PAPER}
            fillOpacity="0.88"
            stroke={INK}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* Visor band */}
          <polygon
            points="17,29 47,29 44,36 20,36"
            fill={INK}
          />
          {/* Glowing visor slits */}
          <rect x="22" y="31" width="7" height="3" fill={YELLOW} />
          <rect x="35" y="31" width="7" height="3" fill={YELLOW} />
          {/* Speed vents */}
          <line x1="23" y1="42" x2="41" y2="42" stroke={INK} strokeWidth="2.5" />
          <line x1="27" y1="45.5" x2="37" y2="45.5" stroke={PINK} strokeWidth="2" />
        </g>
      )}

      {bot.id === 'professor' && (
        <g>
          {/* Cobalt offset scholar plate */}
          <rect x="17" y="20" width="34" height="33" fill={COBALT} />
          {/* Mortarboard crown */}
          <polygon
            points="32,8 54,15 32,21 10,15"
            fill={INK}
            stroke={INK}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <line x1="50" y1="16" x2="50" y2="25" stroke={YELLOW} strokeWidth="2.5" />
          <circle cx="50" cy="26" r="2.2" fill={YELLOW} stroke={INK} strokeWidth="1.5" />
          {/* Head block */}
          <rect
            x="15"
            y="20"
            width="34"
            height="31"
            fill={PAPER}
            fillOpacity="0.9"
            stroke={INK}
            strokeWidth="2.5"
          />
          {/* Spectacles */}
          <circle cx="25" cy="33" r="6" fill={YELLOW} fillOpacity="0.45" stroke={INK} strokeWidth="2.5" />
          <circle cx="39" cy="33" r="6" fill={YELLOW} fillOpacity="0.45" stroke={INK} strokeWidth="2.5" />
          <line x1="31" y1="33" x2="33" y2="33" stroke={INK} strokeWidth="2.5" />
          <circle cx="25" cy="33" r="2" fill={INK} />
          <circle cx="39" cy="33" r="2" fill={INK} />
          {/* Bowtie / registration mark */}
          <polygon points="24,44 32,47 24,50" fill={PINK} stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
          <polygon points="40,44 32,47 40,50" fill={PINK} stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="32" cy="47" r="2" fill={YELLOW} stroke={INK} strokeWidth="1.5" />
        </g>
      )}
    </svg>
  );
}
