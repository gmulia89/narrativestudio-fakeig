'use client';

import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  X,
  Plus,
  Copy,
  Trash2,
  Check,
  Pencil,
  Download,
  Upload,
  HardDrive,
  BadgeCheck,
  Users,
} from 'lucide-react';
import type { IGProfileState } from '@/types/profile';
import {
  createSolidPlaceholderDataUrl,
  getContentsByKind,
  isValidImageSrc,
} from '@/lib/defaults';

interface ProfileBankModalProps {
  open: boolean;
  profiles: IGProfileState[];
  activeProfileId: string;
  isGoogleConnected: boolean;
  isDriveLoading: boolean;
  saveStatusText: string;
  onClose: () => void;
  onSelectProfile: (id: string) => void;
  onCreateProfile: (username?: string, displayName?: string) => void;
  onUpdateProfileIdentity: (
    id: string,
    patch: { username?: string; displayName?: string }
  ) => void;
  onDuplicateProfile: (id: string) => void;
  onRequestDeleteProfile: (id: string) => void;
  onQuickExportJson: () => void;
  onImportJsonFile: (jsonText: string, fileName: string) => void;
  onQuickSaveToDrive: () => void;
}

export default function ProfileBankModal({
  open,
  profiles,
  activeProfileId,
  isGoogleConnected,
  isDriveLoading,
  saveStatusText,
  onClose,
  onSelectProfile,
  onCreateProfile,
  onUpdateProfileIdentity,
  onDuplicateProfile,
  onRequestDeleteProfile,
  onQuickExportJson,
  onImportJsonFile,
  onQuickSaveToDrive,
}: ProfileBankModalProps) {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newDisplayName, setNewDisplayName] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDisplayName, setEditDisplayName] = useState('');
  const [editUsername, setEditUsername] = useState('');
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreateProfile(newUsername.trim() || undefined, newDisplayName.trim() || undefined);
    setNewDisplayName('');
    setNewUsername('');
    setShowCreateForm(false);
  };

  const startRename = (p: IGProfileState) => {
    setEditingId(p.id);
    setEditDisplayName(p.profile.displayName || '');
    setEditUsername(p.profile.username || '');
  };

  const saveRename = (id: string) => {
    onUpdateProfileIdentity(id, {
      displayName: editDisplayName.trim() || 'Karakter',
      username: editUsername.trim().replace(/^@+/, '') || 'karakter',
    });
    setEditingId(null);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-[4px] sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Bank Profile Bersama"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-t-[28px] sm:rounded-[24px] max-w-xl w-full max-h-[88vh] flex flex-col border border-black/[0.08] shadow-2xl overflow-hidden"
          >
            {/* Mobile Grabber */}
            <div className="sm:hidden pt-2.5 pb-0.5 flex justify-center shrink-0">
              <div className="w-10 h-1 bg-[#C7C7CC] rounded-full" />
            </div>

            {/* Header */}
            <div className="px-4 sm:px-5 py-3.5 border-b border-black/[0.06] flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-2xl bg-[#007AFF]/10 flex items-center justify-center text-[#007AFF] shrink-0">
                  <Users className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-semibold text-sm sm:text-base text-[#1C1C1E] truncate">
                    Bank Profile Bersama
                  </h3>
                  <p className="text-[11px] text-[#636366] truncate">
                    Karakter terhubung otomatis antara Profile, Content &amp; Story
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full bg-[#F2F2F7] text-[#636366] hover:text-[#1C1C1E] shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Create Bar */}
            <div className="px-4 sm:px-5 py-3 bg-[#F2F2F7]/65 border-b border-black/[0.06] shrink-0">
              {!showCreateForm ? (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#636366] tabular-nums">
                    {profiles.length} profile tersimpan · {saveStatusText}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowCreateForm(true)}
                    className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#007AFF] hover:bg-[#0066D6] rounded-full transition-colors shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Buat Profile Baru</span>
                  </button>
                </div>
              ) : (
                <form onSubmit={handleCreateSubmit} className="space-y-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={newUsername}
                      onChange={(e) => setNewUsername(e.target.value)}
                      placeholder="Username (mis. nara.senja)"
                      autoFocus
                      className="w-full px-3.5 py-2 text-xs bg-white border border-black/[0.08] rounded-xl text-[#1C1C1E] focus:outline-none focus:border-[#007AFF]"
                    />
                    <input
                      type="text"
                      value={newDisplayName}
                      onChange={(e) => setNewDisplayName(e.target.value)}
                      placeholder="Nama Tampilan (mis. Nara Senja)"
                      className="w-full px-3.5 py-2 text-xs bg-white border border-black/[0.08] rounded-xl text-[#1C1C1E] focus:outline-none focus:border-[#007AFF]"
                    />
                  </div>
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowCreateForm(false)}
                      className="min-h-[36px] px-3 py-1 text-xs font-semibold text-[#636366] hover:text-[#1C1C1E] rounded-full"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="min-h-[36px] px-4 py-1 text-xs font-semibold text-white bg-[#007AFF] hover:bg-[#0066D6] rounded-full transition-colors"
                    >
                      Simpan &amp; Aktifkan
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Profile Cards List */}
            <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-2.5">
              {profiles.map((p, idx) => {
                const isActive = p.id === activeProfileId;
                const isEditing = editingId === p.id;
                const avatarSrc = isValidImageSrc(p.profile.avatar)
                  ? p.profile.avatar
                  : createSolidPlaceholderDataUrl(120, 120, '#CBD5E1');
                const handle = p.profile.username
                  ? `@${p.profile.username}`
                  : `@profile_${idx + 1}`;
                const display = p.profile.displayName || `Karakter ${idx + 1}`;

                return (
                  <div
                    key={p.id}
                    className={`rounded-2xl border p-3 transition-colors ${
                      isActive
                        ? 'border-[#007AFF] bg-[#007AFF]/[0.06]'
                        : 'border-black/[0.06] bg-[#F2F2F7]/45 hover:bg-[#F2F2F7]/80'
                    }`}
                  >
                    {isEditing ? (
                      <div className="space-y-2.5">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={editUsername}
                            onChange={(e) => setEditUsername(e.target.value)}
                            placeholder="Username"
                            className="w-full px-3 py-2 text-xs bg-white border border-black/[0.08] rounded-xl text-[#1C1C1E] focus:outline-none focus:border-[#007AFF]"
                          />
                          <input
                            type="text"
                            value={editDisplayName}
                            onChange={(e) => setEditDisplayName(e.target.value)}
                            placeholder="Nama Tampilan"
                            className="w-full px-3 py-2 text-xs bg-white border border-black/[0.08] rounded-xl text-[#1C1C1E] focus:outline-none focus:border-[#007AFF]"
                          />
                        </div>
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="px-3 py-1.5 text-xs font-semibold text-[#636366] hover:text-[#1C1C1E] rounded-full"
                          >
                            Batal
                          </button>
                          <button
                            type="button"
                            onClick={() => saveRename(p.id)}
                            className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#007AFF] hover:bg-[#0066D6] rounded-full"
                          >
                            Simpan Nama
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            onSelectProfile(p.id);
                            onClose();
                          }}
                          className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={avatarSrc}
                            alt={display}
                            referrerPolicy="no-referrer"
                            className="w-11 h-11 rounded-full object-cover border border-black/10 shrink-0 bg-white"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1 min-w-0">
                              <span className="text-sm font-semibold text-[#1C1C1E] truncate">
                                {handle}
                              </span>
                              {p.profile.verified && (
                                <BadgeCheck className="w-3.5 h-3.5 text-[#0095F6] shrink-0" />
                              )}
                              {isActive && (
                                <span className="ml-1 inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#007AFF] shrink-0">
                                  <Check className="w-3 h-3" />
                                  Aktif
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-[#636366] truncate mt-0.5 tabular-nums">
                              {display} · {getContentsByKind(p, 'feed').length} Feed · {getContentsByKind(p, 'reel').length} Reel · {getContentsByKind(p, 'tagged').length} Tag · {p.stories.length} Story
                            </div>
                          </div>
                        </button>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => startRename(p)}
                            title="Ubah nama profile"
                            aria-label="Ubah nama profile"
                            className="min-w-[36px] min-h-[36px] flex items-center justify-center text-[#636366] hover:text-[#1C1C1E] hover:bg-black/[0.05] rounded-full transition-colors"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDuplicateProfile(p.id)}
                            title="Duplikat profile"
                            aria-label="Duplikat profile"
                            className="min-w-[36px] min-h-[36px] flex items-center justify-center text-[#636366] hover:text-[#1C1C1E] hover:bg-black/[0.05] rounded-full transition-colors"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          {profiles.length > 1 && (
                            <button
                              type="button"
                              onClick={() => onRequestDeleteProfile(p.id)}
                              title="Hapus profile"
                              aria-label="Hapus profile"
                              className="min-w-[36px] min-h-[36px] flex items-center justify-center text-[#FF3B30] hover:bg-[#FF3B30]/10 rounded-full transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Footer Quick Save & Backup */}
            <div className="px-4 sm:px-5 py-3 border-t border-black/[0.06] bg-[#F2F2F7]/65 flex flex-wrap items-center justify-between gap-2 shrink-0 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onQuickExportJson}
                  className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#1C1C1E] bg-white border border-black/[0.08] hover:bg-[#E5E5EA]/70 rounded-full transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Simpan .JSON</span>
                </button>
                <button
                  type="button"
                  onClick={() => importInputRef.current?.click()}
                  className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#1C1C1E] bg-white border border-black/[0.08] hover:bg-[#E5E5EA]/70 rounded-full transition-colors"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Muat .JSON</span>
                </button>
                <input
                  ref={importInputRef}
                  type="file"
                  accept=".json,application/json"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = (ev) => {
                        if (typeof ev.target?.result === 'string') {
                          onImportJsonFile(ev.target.result, file.name);
                        }
                      };
                      reader.readAsText(file);
                    }
                    e.target.value = '';
                  }}
                />
              </div>

              {isGoogleConnected && (
                <button
                  type="button"
                  disabled={isDriveLoading}
                  onClick={onQuickSaveToDrive}
                  className="min-h-[38px] inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-[#007AFF] hover:bg-[#0066D6] disabled:opacity-50 rounded-full transition-colors"
                >
                  <HardDrive className="w-3.5 h-3.5" />
                  <span>{isDriveLoading ? 'Menyimpan...' : 'Cadangkan ke Drive'}</span>
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
