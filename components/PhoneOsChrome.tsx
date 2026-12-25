'use client';

import React, { useId } from 'react';
import type { PhoneOsStyle, PhoneStatusConfig } from '@/types/profile';

interface PhoneStatusBarProps {
  phone: PhoneStatusConfig;
  bgHex: string;
  fgHex: string;
  compact?: boolean;
}

export function PhoneStatusBar({
  phone,
  bgHex,
  fgHex,
  compact = false,
}: PhoneStatusBarProps) {
  const uid = useId().replace(/:/g, '');
  if (phone.osStyle === 'none') return null;
  const osStyle: PhoneOsStyle = phone.osStyle === 'android' ? 'android' : 'ios';
  const barsCount = Math.min(4, Math.max(1, phone.signalBars || 4));
  const battLevel = Math.min(100, Math.max(5, phone.batteryLevel || 88));
  const timeText = phone.time || '09:41';

  if (osStyle === 'android') {
    const triFillWidth = (barsCount / 4) * 11 + 1.5;
    const battFillHeight = Math.max(1.5, (10.2 * battLevel) / 100);
    const battFillY = 2.9 + (10.2 - battFillHeight);
    const androidBattColor = battLevel <= 15 ? '#EA4335' : fgHex;

    return (
      <div
        style={{ backgroundColor: bgHex, color: fgHex }}
        className={`${
          compact ? 'h-9 px-4.5' : 'h-10 px-5'
        } flex items-center justify-between w-full select-none`}
      >
        <div className="text-[13px] font-medium tracking-tight leading-none tabular-nums">
          {timeText}
        </div>

        <div className="flex items-center gap-[5px]">
          {phone.wifiMode === 'wifi' ? (
            <svg
              width="15"
              height="12"
              viewBox="0 0 16 12"
              fill="none"
              aria-hidden="true"
              className="block shrink-0"
            >
              <path
                d="M8 10.6a1.15 1.15 0 1 0 0-2.3 1.15 1.15 0 0 0 0 2.3Z"
                fill={fgHex}
              />
              <path
                d="M5.1 7.6a4.2 4.2 0 0 1 5.8 0"
                stroke={fgHex}
                strokeWidth="1.55"
                strokeLinecap="round"
              />
              <path
                d="M2.7 5.2a7.6 7.6 0 0 1 10.6 0"
                stroke={fgHex}
                strokeWidth="1.55"
                strokeLinecap="round"
              />
              <path
                d="M0.6 2.9a10.8 10.8 0 0 1 14.8 0"
                stroke={fgHex}
                strokeWidth="1.55"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            <span className="text-[10.5px] font-bold tracking-tight leading-none">
              {phone.wifiMode === '5g' ? '5G' : 'LTE'}
            </span>
          )}

          {/* Android Material Cellular Signal Triangle */}
          <svg
            width="13"
            height="12"
            viewBox="0 0 14 13"
            aria-hidden="true"
            className="block shrink-0"
          >
            <defs>
              <clipPath id={`andr-sig-${uid}`}>
                <rect x="0" y="0" width={triFillWidth} height="13" />
              </clipPath>
            </defs>
            <path
              d="M1.5 11.5 12.5 1.2v10.3H1.5Z"
              fill={fgHex}
              fillOpacity="0.28"
            />
            <path
              d="M1.5 11.5 12.5 1.2v10.3H1.5Z"
              fill={fgHex}
              clipPath={`url(#andr-sig-${uid})`}
            />
          </svg>

          <div className="flex items-center gap-[3px]">
            {phone.showBatteryPercent && (
              <span className="text-[11px] font-medium leading-none tabular-nums">
                {battLevel}%
              </span>
            )}
            {/* Android Upright Material Battery */}
            <svg
              width="9"
              height="14"
              viewBox="0 0 10 15"
              aria-hidden="true"
              className="block shrink-0"
            >
              <rect
                x="3.2"
                y="0.6"
                width="3.6"
                height="1.5"
                rx="0.5"
                fill={fgHex}
                fillOpacity="0.45"
              />
              <rect
                x="1.2"
                y="2.2"
                width="7.6"
                height="11.8"
                rx="1.5"
                fill={fgHex}
                fillOpacity="0.28"
              />
              <rect
                x="1.2"
                y={battFillY}
                width="7.6"
                height={battFillHeight}
                rx="1.2"
                fill={androidBattColor}
              />
            </svg>
          </div>
        </div>
      </div>
    );
  }

  // iOS (SF Symbols Style Precision SVG)
  const iosBattFillW = (22.5 * battLevel) / 100;
  const iosBattColor = battLevel <= 15 ? '#FF3B30' : fgHex;

  return (
    <div
      style={{ backgroundColor: bgHex, color: fgHex }}
      className={`${
        compact ? 'h-10 px-5' : 'h-11 px-5.5'
      } flex items-center justify-between w-full select-none`}
    >
      <div className="text-[15px] font-semibold tracking-[-0.02em] leading-none tabular-nums">
        {timeText}
      </div>

      <div className="flex items-center gap-[5.5px]">
        {/* iOS Progressive Rounded Signal Bars */}
        <svg
          width="18"
          height="11"
          viewBox="0 0 18 11"
          aria-hidden="true"
          className="block shrink-0"
        >
          {[
            { x: 0.5, y: 6.5, h: 4.5 },
            { x: 4.8, y: 4.6, h: 6.4 },
            { x: 9.1, y: 2.5, h: 8.5 },
            { x: 13.4, y: 0.4, h: 10.6 },
          ].map((bar, idx) => (
            <rect
              key={bar.x}
              x={bar.x}
              y={bar.y}
              width="3"
              height={bar.h}
              rx="1.1"
              fill={fgHex}
              fillOpacity={idx < barsCount ? 1 : 0.28}
            />
          ))}
        </svg>

        {/* iOS Wi-Fi or 5G / LTE */}
        {phone.wifiMode === 'wifi' ? (
          <svg
            width="16"
            height="12"
            viewBox="0 0 16 12"
            fill="none"
            aria-hidden="true"
            className="block shrink-0"
          >
            <circle cx="8" cy="10.2" r="1.25" fill={fgHex} />
            <path
              d="M5.15 7.7a4.1 4.1 0 0 1 5.7 0"
              stroke={fgHex}
              strokeWidth="1.55"
              strokeLinecap="round"
            />
            <path
              d="M2.8 5.2a7.5 7.5 0 0 1 10.4 0"
              stroke={fgHex}
              strokeWidth="1.55"
              strokeLinecap="round"
            />
            <path
              d="M0.75 2.8a10.6 10.6 0 0 1 14.5 0"
              stroke={fgHex}
              strokeWidth="1.55"
              strokeLinecap="round"
            />
          </svg>
        ) : (
          <span className="text-[11px] font-bold tracking-[-0.02em] leading-none">
            {phone.wifiMode === '5g' ? '5G' : 'LTE'}
          </span>
        )}

        {/* iOS Capsule Battery (ClipPath Precision Text Contrast when Percentage Enabled) */}
        {phone.showBatteryPercent ? (
          <svg
            width="27"
            height="13"
            viewBox="0 0 27 13"
            aria-hidden="true"
            className="block shrink-0"
          >
            <defs>
              <clipPath id={`ios-batt-shell-${uid}`}>
                <rect x="0.5" y="0.5" width="22.5" height="12" rx="3.8" />
              </clipPath>
              <clipPath id={`ios-batt-fill-${uid}`}>
                <rect x="0.5" y="0.5" width={iosBattFillW} height="12" />
              </clipPath>
            </defs>

            {/* Translucent Capsule Background */}
            <rect
              x="0.5"
              y="0.5"
              width="22.5"
              height="12"
              rx="3.8"
              fill={fgHex}
              fillOpacity="0.34"
            />

            {/* Charge Fill Clipped to Rounded Shell */}
            <rect
              x="0.5"
              y="0.5"
              width={iosBattFillW}
              height="12"
              fill={iosBattColor}
              clipPath={`url(#ios-batt-shell-${uid})`}
            />

            {/* Unfilled Text Layer */}
            <text
              x="11.75"
              y="6.8"
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="8.6"
              fontWeight="700"
              fontFamily="-apple-system, BlinkMacSystemFont, sans-serif"
              fill={fgHex}
            >
              {battLevel}
            </text>

            {/* Filled Contrast Text Layer */}
            <text
              x="11.75"
              y="6.8"
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="8.6"
              fontWeight="700"
              fontFamily="-apple-system, BlinkMacSystemFont, sans-serif"
              fill={bgHex}
              clipPath={`url(#ios-batt-fill-${uid})`}
            >
              {battLevel}
            </text>

            {/* Positive Battery Nub */}
            <path
              d="M24.2 4.3v4.4a1.65 1.65 0 0 0 1.25-1.55V5.85a1.65 1.65 0 0 0-1.25-1.55Z"
              fill={fgHex}
              fillOpacity="0.4"
            />
          </svg>
        ) : (
          <svg
            width="27"
            height="13"
            viewBox="0 0 27 13"
            aria-hidden="true"
            className="block shrink-0"
          >
            <rect
              x="0.75"
              y="0.75"
              width="22"
              height="11.5"
              rx="3.6"
              fill="none"
              stroke={fgHex}
              strokeOpacity="0.38"
              strokeWidth="1.15"
            />
            <rect
              x="2.3"
              y="2.3"
              width={Math.max(2, (18.9 * battLevel) / 100)}
              height="8.4"
              rx="2"
              fill={iosBattColor}
            />
            <path
              d="M24.2 4.3v4.4a1.65 1.65 0 0 0 1.25-1.55V5.85a1.65 1.65 0 0 0-1.25-1.55Z"
              fill={fgHex}
              fillOpacity="0.4"
            />
          </svg>
        )}
      </div>
    </div>
  );
}

interface PhoneBottomOsBarProps {
  phone: PhoneStatusConfig;
  bgHex: string;
  fgHex: string;
  borderHex: string;
}

export function PhoneBottomOsBar({
  phone,
  bgHex,
  fgHex,
  borderHex,
}: PhoneBottomOsBarProps) {
  if (phone.osStyle === 'none') return null;
  const osStyle: PhoneOsStyle = phone.osStyle === 'android' ? 'android' : 'ios';

  if (osStyle === 'android') {
    if (phone.androidNavStyle === 'gesture') {
      return (
        <div
          style={{ backgroundColor: bgHex }}
          className="h-[18px] w-full flex items-center justify-center shrink-0"
        >
          <div
            style={{ backgroundColor: fgHex, opacity: 0.62 }}
            className="w-[96px] h-[3.5px] rounded-full"
          />
        </div>
      );
    }

    return (
      <div
        style={{ backgroundColor: bgHex, borderTop: `1px solid ${borderHex}` }}
        className="h-[36px] px-14 w-full flex items-center justify-between shrink-0"
      >
        {/* Android Overview (Rounded Square) */}
        <svg
          width="13"
          height="13"
          viewBox="0 0 14 14"
          fill="none"
          aria-hidden="true"
          style={{ opacity: 0.65 }}
        >
          <rect
            x="1.5"
            y="1.5"
            width="11"
            height="11"
            rx="2.3"
            stroke={fgHex}
            strokeWidth="1.6"
          />
        </svg>

        {/* Android Home (Circle) */}
        <svg
          width="14"
          height="14"
          viewBox="0 0 14 14"
          fill="none"
          aria-hidden="true"
          style={{ opacity: 0.65 }}
        >
          <circle cx="7" cy="7" r="5.3" stroke={fgHex} strokeWidth="1.6" />
        </svg>

        {/* Android Back (Rounded Left Triangle) */}
        <svg
          width="13"
          height="14"
          viewBox="0 0 14 14"
          fill="none"
          aria-hidden="true"
          style={{ opacity: 0.65 }}
        >
          <path
            d="M10.8 2.2 3.2 7l7.6 4.8V2.2Z"
            stroke={fgHex}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    );
  }

  // iOS Home Indicator Bar
  return (
    <div
      style={{ backgroundColor: bgHex }}
      className="h-[20px] w-full flex items-center justify-center pt-1 pb-1.5 shrink-0"
    >
      <div
        style={{ backgroundColor: fgHex, opacity: 0.85 }}
        className="w-[126px] h-[4.5px] rounded-full"
      />
    </div>
  );
}

export function IgBackIcon({ osStyle }: { osStyle: PhoneOsStyle }) {
  if (osStyle === 'android') {
    return (
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-[22px] h-[22px] shrink-0"
      >
        <line x1="19" y1="12" x2="5" y2="12" />
        <polyline points="12 19 5 12 12 5" />
      </svg>
    );
  }
  return (
    <svg
      width="23"
      height="23"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.35"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-[23px] h-[23px] shrink-0"
    >
      <path d="M15.5 19 8.5 12l7-7" />
    </svg>
  );
}

export function IgMoreIcon({ osStyle }: { osStyle: PhoneOsStyle }) {
  if (osStyle === 'android') {
    return (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="currentColor"
        className="w-5 h-5 shrink-0"
      >
        <circle cx="12" cy="5.5" r="1.75" />
        <circle cx="12" cy="12" r="1.75" />
        <circle cx="12" cy="18.5" r="1.75" />
      </svg>
    );
  }
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="w-5 h-5 shrink-0"
    >
      <circle cx="5.5" cy="12" r="1.65" />
      <circle cx="12" cy="12" r="1.65" />
      <circle cx="18.5" cy="12" r="1.65" />
    </svg>
  );
}
