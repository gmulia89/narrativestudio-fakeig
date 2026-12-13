'use client';

import React from 'react';
import type {
  FontClass,
  IGProfileState,
  ProfileTheme,
  WifiMode,
} from '@/types/profile';
import { FONT_OPTIONS } from '@/lib/defaults';
import InfoTooltip from '@/components/InfoTooltip';

interface PhoneAppearanceEditorProps {
  profileState: IGProfileState;
  onUpdateFont: (font: FontClass) => void;
  onUpdateTheme: (theme: ProfileTheme) => void;
  onUpdatePhone: (patch: Partial<IGProfileState['phone']>) => void;
}

export default function PhoneAppearanceEditor({
  profileState,
  onUpdateFont,
  onUpdateTheme,
  onUpdatePhone,
}: PhoneAppearanceEditorProps) {
  const { phone } = profileState;

  return (
    <div className="space-y-6">
      {/* Typography & Screen Theme */}
      <div className="pb-6 border-b border-slate-100 space-y-4">
        <div className="flex items-center gap-1.5">
          <h3 className="text-sm font-semibold text-slate-900">
            Tipografi &amp; Tema Layar
          </h3>
          <InfoTooltip text="Atur jenis huruf dan mode terang/gelap untuk tampilan layar Instagram." />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Font UI Instagram
            </label>
            <select
              value={profileState.fontClass}
              onChange={(e) => onUpdateFont(e.target.value as FontClass)}
              className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-xl text-slate-900 font-medium focus:outline-none focus:border-blue-600"
            >
              {FONT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Mode Warna Profil IG
            </label>
            <select
              value={profileState.profileTheme}
              onChange={(e) => onUpdateTheme(e.target.value as ProfileTheme)}
              className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-xl text-slate-900 font-medium focus:outline-none focus:border-blue-600"
            >
              <option value="light">Light Mode (Putih Bersih)</option>
              <option value="dark">Dark Mode (Hitam Elegan)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Status Bar Controls */}
      <div className="pb-6 border-b border-slate-100 space-y-4">
        <div className="flex items-center gap-1.5">
          <h3 className="text-sm font-semibold text-slate-900">
            Status Bar Ponsel
          </h3>
          <InfoTooltip text="Atur jam, sinyal seluler, ikon Wi-Fi/5G/4G, dan tingkat baterai di bagian atas layar." />
        </div>

        <div className="grid grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Jam HP
            </label>
            <input
              type="text"
              value={phone.time}
              onChange={(e) => onUpdatePhone({ time: e.target.value })}
              placeholder="09:41"
              className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-xl text-slate-900 tabular-nums focus:outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Sinyal Seluler
            </label>
            <select
              value={phone.signalBars}
              onChange={(e) =>
                onUpdatePhone({ signalBars: parseInt(e.target.value, 10) || 4 })
              }
              className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-blue-600"
            >
              <option value={4}>4 Bar</option>
              <option value={3}>3 Bar</option>
              <option value={2}>2 Bar</option>
              <option value={1}>1 Bar</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Jaringan
            </label>
            <select
              value={phone.wifiMode}
              onChange={(e) => onUpdatePhone({ wifiMode: e.target.value as WifiMode })}
              className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-blue-600"
            >
              <option value="wifi">Wi-Fi</option>
              <option value="5g">5G</option>
              <option value="4g">4G / LTE</option>
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-700">Baterai</label>
              <span className="text-xs font-mono font-semibold text-slate-700 tabular-nums">
                {phone.batteryLevel}%
              </span>
            </div>
            <input
              type="range"
              min={5}
              max={100}
              value={phone.batteryLevel}
              onChange={(e) =>
                onUpdatePhone({ batteryLevel: parseInt(e.target.value, 10) || 88 })
              }
              className="w-full accent-slate-900 cursor-pointer mt-2.5"
            />
          </div>
        </div>

        <label className="inline-flex items-center gap-2.5 min-h-[36px] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={phone.showBatteryPercent}
            onChange={(e) => onUpdatePhone({ showBatteryPercent: e.target.checked })}
            className="w-4 h-4 rounded border-slate-300 text-blue-600"
          />
          <span className="text-xs font-medium text-slate-700">
            Tampilkan angka persen di dalam ikon baterai
          </span>
        </label>
      </div>

      {/* Notifications */}
      <div className="space-y-3.5">
        <div className="flex items-center gap-1.5">
          <h3 className="text-sm font-semibold text-slate-900">
            Notifikasi Lonceng
          </h3>
          <InfoTooltip text="Tampilkan titik merah atau angka notifikasi di ikon lonceng kanan atas IG." />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-center">
          <label className="inline-flex items-center gap-2.5 min-h-[36px] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={phone.bellBadge}
              onChange={(e) => onUpdatePhone({ bellBadge: e.target.checked })}
              className="w-4 h-4 rounded border-slate-300 text-rose-600"
            />
            <span className="text-xs font-semibold text-slate-700">
              Aktifkan badge merah
            </span>
          </label>

          <div>
            <label className="flex items-center gap-1 text-xs font-semibold text-slate-700 mb-1.5">
              <span>Angka Badge</span>
              <InfoTooltip text="Kosongkan jika hanya ingin titik merah tanpa angka." />
            </label>
            <input
              type="text"
              value={phone.notifCount}
              onChange={(e) => onUpdatePhone({ notifCount: e.target.value })}
              placeholder="3"
              className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-xl text-slate-900 tabular-nums focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
