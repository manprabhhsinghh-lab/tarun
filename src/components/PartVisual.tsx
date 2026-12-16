import React, { useState } from 'react';
import { SchematicKind } from '../types/catalog';

interface PartVisualProps {
  imageUrl?: string;
  schematic: SchematicKind;
  alt: string;
  sku: string;
  className?: string;
  preferSchematic?: boolean;
}

const SCHEMATIC_LABELS: Record<SchematicKind, string> = {
  engine: 'ENGINE ASSEMBLY',
  piston: 'PISTON & RINGS',
  clutch: 'MULTI-PLATE CLUTCH',
  brake: 'BRAKE SYSTEM',
  chain: 'DRIVE CHAIN & SPROCKET',
  filter: 'FILTRATION ELEMENT',
  cable: 'CONTROL CABLE',
  bearing: 'BALL BEARING',
  electrical: 'IGNITION & ELECTRICAL',
  belt: 'CVT DRIVE BELT',
  roller: 'VARIATOR ROLLERS',
  body: 'CHASSIS & BODYWORK',
  suspension: 'COIL SUSPENSION',
  oil: '4T ENGINE OIL',
  lubricant: 'LUBRICATION',
  accessory: 'BIKE ACCESSORY',
  maintenance: 'SERVICE CARE',
  general: 'WORKSHOP HARDWARE',
};

export const TechnicalDiagram: React.FC<{ kind: SchematicKind; sku: string }> = ({
  kind,
  sku,
}) => {
  const renderIcon = () => {
    switch (kind) {
      case 'piston':
        return (
          <g stroke="currentColor" strokeWidth="1.75" fill="none">
            <rect x="64" y="42" width="72" height="58" rx="4" />
            <line x1="64" y1="54" x2="136" y2="54" stroke="#DC2626" strokeWidth="2" />
            <line x1="64" y1="62" x2="136" y2="62" stroke="#DC2626" strokeWidth="2" />
            <circle cx="100" cy="82" r="10" />
            <line x1="100" y1="92" x2="100" y2="128" strokeWidth="2.5" />
            <circle cx="100" cy="134" r="9" />
          </g>
        );
      case 'clutch':
        return (
          <g stroke="currentColor" strokeWidth="1.75" fill="none">
            <circle cx="100" cy="86" r="42" />
            <circle cx="100" cy="86" r="24" stroke="#DC2626" strokeWidth="2" />
            <circle cx="100" cy="86" r="11" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <line
                key={deg}
                x1="100"
                y1="40"
                x2="100"
                y2="46"
                transform={`rotate(${deg} 100 86)`}
                strokeWidth="3"
              />
            ))}
          </g>
        );
      case 'brake':
        return (
          <g stroke="currentColor" strokeWidth="1.75" fill="none">
            <circle cx="100" cy="86" r="44" />
            <circle cx="100" cy="86" r="28" strokeDasharray="4 4" />
            <circle cx="100" cy="86" r="16" />
            <path d="M126 52 A44 44 0 0 1 142 96" stroke="#DC2626" strokeWidth="4" />
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <circle
                key={deg}
                cx="100"
                cy="52"
                r="2"
                fill="currentColor"
                transform={`rotate(${deg} 100 86)`}
              />
            ))}
          </g>
        );
      case 'chain':
        return (
          <g stroke="currentColor" strokeWidth="1.75" fill="none">
            <circle cx="72" cy="86" r="24" />
            <circle cx="132" cy="86" r="16" stroke="#DC2626" />
            <line x1="72" y1="62" x2="132" y2="70" />
            <line x1="72" y1="110" x2="132" y2="102" />
            <circle cx="72" cy="86" r="7" />
            <circle cx="132" cy="86" r="5" />
          </g>
        );
      case 'belt':
        return (
          <g stroke="currentColor" strokeWidth="1.75" fill="none">
            <path d="M62 60 L138 52 A28 28 0 0 1 138 120 L62 112 A26 26 0 0 1 62 60 Z" />
            <circle cx="64" cy="86" r="15" />
            <circle cx="136" cy="86" r="20" stroke="#DC2626" />
          </g>
        );
      case 'roller':
        return (
          <g stroke="currentColor" strokeWidth="1.75" fill="none">
            {[0, 60, 120, 180, 240, 300].map((deg, idx) => (
              <g key={deg} transform={`rotate(${deg} 100 86)`}>
                <circle
                  cx="100"
                  cy="54"
                  r="10"
                  stroke={idx % 2 === 0 ? '#DC2626' : 'currentColor'}
                />
                <circle cx="100" cy="54" r="4" />
              </g>
            ))}
            <circle cx="100" cy="86" r="12" strokeDasharray="3 3" />
          </g>
        );
      case 'suspension':
        return (
          <g stroke="currentColor" strokeWidth="1.75" fill="none">
            <circle cx="100" cy="40" r="7" />
            <line x1="100" y1="47" x2="100" y2="125" strokeWidth="2.5" />
            <path
              d="M84 60 L116 68 L84 76 L116 84 L84 92 L116 100 L84 108 L116 114"
              stroke="#DC2626"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <circle cx="100" cy="132" r="7" />
          </g>
        );
      case 'bearing':
        return (
          <g stroke="currentColor" strokeWidth="1.75" fill="none">
            <circle cx="100" cy="86" r="40" />
            <circle cx="100" cy="86" r="18" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <circle
                key={deg}
                cx="100"
                cy="57"
                r="6.5"
                stroke="#DC2626"
                transform={`rotate(${deg} 100 86)`}
              />
            ))}
          </g>
        );
      case 'filter':
        return (
          <g stroke="currentColor" strokeWidth="1.75" fill="none">
            <rect x="66" y="46" width="68" height="80" rx="6" />
            {[58, 68, 78, 88, 98, 108].map((y) => (
              <line key={y} x1="74" y1={y} x2="126" y2={y} stroke="#DC2626" strokeWidth="1.5" />
            ))}
          </g>
        );
      case 'electrical':
        return (
          <g stroke="currentColor" strokeWidth="1.75" fill="none">
            <rect x="60" y="52" width="80" height="68" rx="4" />
            <path d="M104 66 L90 88 H102 L96 108 L112 84 H100 Z" stroke="#DC2626" fill="#DC2626" />
          </g>
        );
      case 'oil':
      case 'lubricant':
      case 'maintenance':
        return (
          <g stroke="currentColor" strokeWidth="1.75" fill="none">
            <path d="M84 40 H106 V50 L124 64 V128 H74 V50 Z" />
            <rect x="84" y="34" width="22" height="6" fill="#DC2626" stroke="#DC2626" />
            <rect x="84" y="76" width="30" height="32" stroke="#DC2626" />
          </g>
        );
      default:
        return (
          <g stroke="currentColor" strokeWidth="1.75" fill="none">
            <polygon points="100,44 136,65 136,107 100,128 64,107 64,65" />
            <circle cx="100" cy="86" r="18" stroke="#DC2626" strokeWidth="2" />
            <circle cx="100" cy="86" r="6" />
          </g>
        );
    }
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-neutral-950 text-neutral-100 select-none flex flex-col justify-between p-4">
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.12) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />
      <div className="relative flex items-center justify-between text-[10px] font-mono-tabular tracking-wider text-neutral-400">
        <span>{SCHEMATIC_LABELS[kind]}</span>
        <span>{sku}</span>
      </div>
      <div className="relative flex-1 flex items-center justify-center">
        <svg viewBox="0 0 200 170" className="w-40 h-32 text-neutral-200" aria-hidden="true">
          {renderIcon()}
        </svg>
      </div>
      <div className="relative flex items-center justify-between text-[10px] font-mono-tabular text-neutral-500">
        <span>OEM SPEC REFERENCE</span>
        <span className="text-red-500 font-medium">LUCKY AUTO SPARES</span>
      </div>
    </div>
  );
};

export const PartVisual: React.FC<PartVisualProps> = ({
  imageUrl,
  schematic,
  alt,
  sku,
  className = '',
  preferSchematic = false,
}) => {
  const [imgError, setImgError] = useState(false);

  if (preferSchematic || !imageUrl || imgError) {
    return (
      <div className={className}>
        <TechnicalDiagram kind={schematic} sku={sku} />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-neutral-900 ${className}`}>
      <img
        src={imageUrl}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
      />
    </div>
  );
};
