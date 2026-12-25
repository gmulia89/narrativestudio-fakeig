'use client';

import React from 'react';
import { Smartphone } from 'lucide-react';
import type {
  AndroidNavStyle,
  FontClass,
  IGProfileState,
  PhoneOsStyle,
  ProfileTheme,
  WifiMode,
} from '@/types/profile';
import { FONT_OPTIONS } from '@/lib/defaults';
import InfoTooltip from '@/components/InfoTooltip';
import CupertinoSwitch from '@/components/CupertinoSwitch';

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
  const osStyle: PhoneOsStyle =
    phone.osStyle === 'android'
      ? 'android'
      : phone.osStyle === 'none'
      ? 'none'
      : 'ios';
  const androidNavStyle: AndroidNavStyle =
    phone.androidNavStyle === 'gesture' ? 'gesture' : 'buttons';

  return (
    <div className="space-y-6">
      {/* 1. Gaya Sistem Operasi (iOS / Android / Tanpa Status Bar) */}
      <div className="pb-6 border-b border-black/[0.06] space-y-4">
        <div className="flex items-center gap-1.5">
          <Smartphone className="w-4 h-4 text-[#007AFF] shrink-0" />
          <h3 className="text-[15px] font-semibold text-[#1C1C1E]">
            Gaya Sistem Operasi Ponsel
          </h3>
          <InfoTooltip text="Pilih tampilan status bar iPhone (iOS), Android, atau Tanpa Status Bar untuk menyembunyikan status bar atas dan bar navigasi OS bawah." />
        </div>

        <div className="space-y-3.5">
          <div>
            <label className="block text-[13px] font-semibold text-[#3C3C43] mb-1.5">
              Tampilan Layar HP
            </label>
            <div
              className="grid grid-cols-3 bg-[#767680]/[0.12] p-[3px] rounded-[11px] gap-0.5"
              role="radiogroup"
              aria-label="Pilih OS Layar HP"
            >
              <button
                type="button"
                role="radio"
                aria-checked={osStyle === 'ios'}
                onClick={() => onUpdatePhone({ osStyle: 'ios' })}
                className={`min-h-[40px] px-2.5 py-1.5 rounded-[8px] text-[13px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  osStyle === 'ios'
                    ? 'bg-white text-[#1C1C1E] shadow-[0_1px_3px_rgba(0,0,0,0.12)]'
                    : 'text-[#636366] hover:text-[#1C1C1E]'
                }`}
              >
                iOS
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={osStyle === 'android'}
                onClick={() => onUpdatePhone({ osStyle: 'android' })}
                className={`min-h-[40px] px-2.5 py-1.5 rounded-[8px] text-[13px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  osStyle === 'android'
                    ? 'bg-white text-[#1C1C1E] shadow-[0_1px_3px_rgba(0,0,0,0.12)]'
                    : 'text-[#636366] hover:text-[#1C1C1E]'
                }`}
              >
                Android
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={osStyle === 'none'}
                onClick={() => onUpdatePhone({ osStyle: 'none' })}
                className={`min-h-[40px] px-2.5 py-1.5 rounded-[8px] text-[13px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  osStyle === 'none'
                    ? 'bg-white text-[#1C1C1E] shadow-[0_1px_3px_rgba(0,0,0,0.12)]'
                    : 'text-[#636366] hover:text-[#1C1C1E]'
                }`}
              >
                Tanpa Status Bar
              </button>
            </div>
          </div>

          {osStyle === 'android' ? (
            <div>
              <label className="block text-[13px] font-semibold text-[#3C3C43] mb-1.5">
                Bar Navigasi Bawah Android
              </label>
              <div
                className="grid grid-cols-2 bg-[#767680]/[0.12] p-[3px] rounded-[11px]"
                role="radiogroup"
                aria-label="Gaya Navigasi Android"
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={androidNavStyle === 'buttons'}
                  onClick={() => onUpdatePhone({ androidNavStyle: 'buttons' })}
                  className={`min-h-[40px] px-3 py-1.5 rounded-[8px] text-[13px] font-semibold transition-all cursor-pointer ${
                    androidNavStyle === 'buttons'
                      ? 'bg-white text-[#1C1C1E] shadow-[0_1px_3px_rgba(0,0,0,0.12)]'
                      : 'text-[#636366] hover:text-[#1C1C1E]'
                  }`}
                >
                  3 Tombol
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={androidNavStyle === 'gesture'}
                  onClick={() => onUpdatePhone({ androidNavStyle: 'gesture' })}
                  className={`min-h-[40px] px-3 py-1.5 rounded-[8px] text-[13px] font-semibold transition-all cursor-pointer ${
                    androidNavStyle === 'gesture'
                      ? 'bg-white text-[#1C1C1E] shadow-[0_1px_3px_rgba(0,0,0,0.12)]'
                      : 'text-[#636366] hover:text-[#1C1C1E]'
                  }`}
                >
                  Gesture Bar
                </button>
              </div>
            </div>
          ) : osStyle === 'none' ? (
            <div className="p-3.5 rounded-2xl bg-[#007AFF]/[0.07] border border-[#007AFF]/15 text-[13px] text-[#0055B3] leading-relaxed">
              Mode <strong>Tanpa Status Bar</strong> aktif: Status Bar atas (jam, sinyal, Wi-Fi, baterai) dan Bar Navigasi OS bawah disembunyikan pada pratinjau, hasil <strong>Simpan ke JPG</strong>, serta <strong>Embed HTML</strong>.
            </div>
          ) : (
            <div className="p-3.5 rounded-2xl bg-[#F2F2F7]/80 border border-black/[0.05] text-[13px] text-[#636366] leading-relaxed">
              Menggunakan ikon SF Status Bar presisi, tombol kembali iOS, dan Home Indicator di bagian bawah layar.
            </div>
          )}
        </div>
      </div>

      {/* 2. Tipografi & Tema Layar */}
      <div className="pb-6 border-b border-black/[0.06] space-y-4">
        <div className="flex items-center gap-1.5">
          <h3 className="text-sm font-semibold text-[#1C1C1E]">
            Tipografi &amp; Tema Layar
          </h3>
          <InfoTooltip text="Atur jenis huruf dan mode terang/gelap untuk tampilan layar Instagram." />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-[#3C3C43] mb-1.5">
              Font UI Instagram
            </label>
            <select
              value={profileState.fontClass}
              onChange={(e) => onUpdateFont(e.target.value as FontClass)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#F2F2F7]/75 border border-black/[0.08] rounded-xl text-[#1C1C1E] font-medium focus:bg-white focus:outline-none focus:border-[#007AFF] focus:ring-2 focus:ring-[#007AFF]/15 transition-colors"
            >
              {FONT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#3C3C43] mb-1.5">
              Mode Warna Profil IG
            </label>
            <select
              value={profileState.profileTheme}
              onChange={(e) => onUpdateTheme(e.target.value as ProfileTheme)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#F2F2F7]/75 border border-black/[0.08] rounded-xl text-[#1C1C1E] font-medium focus:bg-white focus:outline-none focus:border-[#007AFF] focus:ring-2 focus:ring-[#007AFF]/15 transition-colors"
            >
              <option value="light">Light Mode (Putih Bersih)</option>
              <option value="dark">Dark Mode (Hitam Elegan)</option>
            </select>
          </div>
        </div>
      </div>

      {/* 3. Status Bar Controls (hidden when Tanpa Status Bar is selected) */}
      {osStyle !== 'none' && (
      <div className="pb-6 border-b border-black/[0.06] space-y-4">
        <div className="flex items-center gap-1.5">
          <h3 className="text-[15px] font-semibold text-[#1C1C1E]">
            Status Bar Ponsel
          </h3>
          <InfoTooltip text="Atur jam, sinyal seluler, ikon Wi-Fi/5G/4G, dan tingkat baterai di bagian atas layar." />
        </div>

        <div className="grid grid-cols-2 gap-3.5">
          <div>
            <label className="block text-[13px] font-semibold text-[#3C3C43] mb-1.5">
              Jam HP
            </label>
            <input
              type="text"
              value={phone.time}
              onChange={(e) => onUpdatePhone({ time: e.target.value })}
              placeholder="09:41"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F2F2F7]/75 border border-black/[0.08] rounded-xl text-[#1C1C1E] tabular-nums focus:bg-white focus:outline-none focus:border-[#007AFF] focus:ring-2 focus:ring-[#007AFF]/15 transition-colors"
            />
          </div>

          <div>
            <label className="block text-[13px] font-semibold text-[#3C3C43] mb-1.5">
              Sinyal Seluler
            </label>
            <select
              value={phone.signalBars}
              onChange={(e) =>
                onUpdatePhone({ signalBars: parseInt(e.target.value, 10) || 4 })
              }
              className="w-full px-3.5 py-2.5 text-sm bg-[#F2F2F7]/75 border border-black/[0.08] rounded-xl text-[#1C1C1E] focus:bg-white focus:outline-none focus:border-[#007AFF] focus:ring-2 focus:ring-[#007AFF]/15 transition-colors"
            >
              <option value={4}>4 Bar</option>
              <option value={3}>3 Bar</option>
              <option value={2}>2 Bar</option>
              <option value={1}>1 Bar</option>
            </select>
          </div>

          <div>
            <label className="block text-[13px] font-semibold text-[#3C3C43] mb-1.5">
              Jaringan
            </label>
            <select
              value={phone.wifiMode}
              onChange={(e) => onUpdatePhone({ wifiMode: e.target.value as WifiMode })}
              className="w-full px-3.5 py-2.5 text-sm bg-[#F2F2F7]/75 border border-black/[0.08] rounded-xl text-[#1C1C1E] focus:bg-white focus:outline-none focus:border-[#007AFF] focus:ring-2 focus:ring-[#007AFF]/15 transition-colors"
            >
              <option value="wifi">Wi-Fi</option>
              <option value="5g">5G</option>
              <option value="4g">4G / LTE</option>
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[13px] font-semibold text-[#3C3C43]">Baterai</label>
              <span className="text-[13px] font-mono font-semibold text-[#007AFF] tabular-nums">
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
              className="w-full accent-[#007AFF] cursor-pointer mt-2.5"
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl bg-[#F2F2F7]/75 border border-black/[0.05]">
          <span className="text-[13px] font-medium text-[#1C1C1E]">
            Tampilkan angka persen pada ikon baterai
          </span>
          <CupertinoSwitch
            checked={phone.showBatteryPercent}
            onChange={(checked) => onUpdatePhone({ showBatteryPercent: checked })}
            ariaLabel="Tampilkan persentase baterai"
          />
        </div>
      </div>
      )}

      {/* 4. Notifications */}
      <div className="space-y-3.5">
        <div className="flex items-center gap-1.5">
          <h3 className="text-sm font-semibold text-[#1C1C1E]">
            Notifikasi Lonceng
          </h3>
          <InfoTooltip text="Tampilkan titik merah atau angka notifikasi di ikon lonceng kanan atas IG." />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-center">
          <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl bg-[#F2F2F7]/75 border border-black/[0.05]">
            <span className="text-xs font-semibold text-[#1C1C1E]">
              Aktifkan badge merah
            </span>
            <CupertinoSwitch
              checked={phone.bellBadge}
              onChange={(checked) => onUpdatePhone({ bellBadge: checked })}
              ariaLabel="Aktifkan badge merah"
              accentColor="rose"
            />
          </div>

          <div>
            <label className="flex items-center gap-1 text-xs font-semibold text-[#3C3C43] mb-1.5">
              <span>Angka Badge</span>
              <InfoTooltip text="Kosongkan jika hanya ingin titik merah tanpa angka." />
            </label>
            <input
              type="text"
              value={phone.notifCount}
              onChange={(e) => onUpdatePhone({ notifCount: e.target.value })}
              placeholder="3"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F2F2F7]/75 border border-black/[0.08] rounded-xl text-[#1C1C1E] tabular-nums focus:bg-white focus:outline-none focus:border-[#007AFF] focus:ring-2 focus:ring-[#007AFF]/15 transition-colors"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
