'use client';

import React from 'react';

interface CupertinoSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  ariaLabel?: string;
  accentColor?: 'green' | 'blue' | 'rose';
}

export default function CupertinoSwitch({
  checked,
  onChange,
  ariaLabel,
  accentColor = 'green',
}: CupertinoSwitchProps) {
  const activeBg =
    accentColor === 'blue'
      ? 'bg-[#007AFF]'
      : accentColor === 'rose'
      ? 'bg-[#FF3B30]'
      : 'bg-[#34C759]';

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-[28px] w-[48px] shrink-0 cursor-pointer items-center rounded-full p-[2px] transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF]/50 ${
        checked ? activeBg : 'bg-[#E5E5EA]'
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-[24px] w-[24px] transform rounded-full bg-white shadow-[0_2px_4px_rgba(0,0,0,0.16)] transition-transform duration-200 ${
          checked ? 'translate-x-[20px]' : 'translate-x-0'
        }`}
      />
    </button>
  );
}
