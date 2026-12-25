'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  X,
  FolderKanban,
  Plus,
  Check,
  Pencil,
  Copy,
  Trash2,
  Users,
  LayoutGrid,
  Sparkles,
} from 'lucide-react';
import type { ProjectWorkspace } from '@/types/profile';

interface ProjectManagerModalProps {
  open: boolean;
  projects: ProjectWorkspace[];
  activeProjectId: string;
  onClose: () => void;
  onSelectProject: (projectId: string) => void;
  onCreateProject: (name: string) => void;
  onRenameProject: (projectId: string, name: string) => void;
  onDuplicateProject: (projectId: string) => void;
  onRequestDeleteProject: (projectId: string) => void;
}

export default function ProjectManagerModal({
  open,
  projects,
  activeProjectId,
  onClose,
  onSelectProject,
  onCreateProject,
  onRenameProject,
  onDuplicateProject,
  onRequestDeleteProject,
}: ProjectManagerModalProps) {
  const [newProjectName, setNewProjectName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newProjectName.trim() || `Proyek ${projects.length + 1}`;
    onCreateProject(name);
    setNewProjectName('');
    onClose();
  };

  const commitRename = (projectId: string) => {
    const trimmed = editingName.trim();
    if (trimmed) {
      onRenameProject(projectId, trimmed);
    }
    setEditingId(null);
    setEditingName('');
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
          aria-label="Kelola Proyek"
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-t-[28px] sm:rounded-[24px] max-w-2xl w-full max-h-[86vh] flex flex-col border border-black/[0.08] shadow-2xl overflow-hidden"
          >
            {/* Mobile Grabber */}
            <div className="sm:hidden pt-2.5 pb-0.5 flex justify-center shrink-0">
              <div className="w-10 h-1 bg-[#C7C7CC] rounded-full" />
            </div>

            {/* Header */}
            <div className="px-5 py-4 border-b border-black/[0.06] flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-2xl bg-[#007AFF]/10 flex items-center justify-center shrink-0">
                  <FolderKanban className="w-4.5 h-4.5 text-[#007AFF]" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-semibold text-[#1C1C1E] truncate">
                    Proyek (Workspace)
                  </h3>
                  <p className="text-xs text-[#636366] truncate">
                    Setiap proyek berisi Profile, Fake Profile, Fake Content, dan Fake Story terpisah.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup"
                className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-full bg-[#F2F2F7] text-[#636366] hover:text-[#1C1C1E] shrink-0 cursor-pointer"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Create New Blank Project Bar */}
            <form
              onSubmit={handleCreate}
              className="px-5 py-3.5 border-b border-black/[0.06] bg-[#F2F2F7]/65 flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0"
            >
              <input
                type="text"
                value={newProjectName}
                onChange={(e) => setNewProjectName(e.target.value)}
                placeholder="Nama proyek baru (mis. Novel Senja, AU Sekolah)..."
                className="flex-1 min-w-[200px] px-3.5 py-2.5 text-xs sm:text-sm bg-white border border-black/[0.08] rounded-xl text-[#1C1C1E] placeholder:text-[#8E8E93] focus:outline-none focus:border-[#007AFF]"
              />
              <button
                type="submit"
                className="min-h-[40px] w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#007AFF] hover:bg-[#0066D6] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Proyek Baru</span>
              </button>
            </form>

            <div className="px-5 pt-2.5 text-[11px] text-[#8E8E93] shrink-0">
              Proyek baru otomatis dibuka dengan 1 Profile kosong siap diisi, Fake Content kosong, dan Fake Story kosong.
            </div>

            {/* Project List */}
            <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-2.5">
              {projects.map((proj) => {
                const isActive = proj.id === activeProjectId;
                const isEditing = editingId === proj.id;
                const totalContents = proj.profiles.reduce(
                  (acc, p) => acc + p.contents.length,
                  0
                );
                const totalStories = proj.profiles.reduce(
                  (acc, p) => acc + p.stories.length,
                  0
                );

                return (
                  <div
                    key={proj.id}
                    className={`rounded-2xl border p-3.5 transition-all ${
                      isActive
                        ? 'bg-[#007AFF]/[0.06] border-[#007AFF]/45'
                        : 'bg-white border-black/[0.07] hover:border-black/[0.14]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex-1 min-w-[180px]">
                        {isEditing ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              value={editingName}
                              onChange={(e) => setEditingName(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') commitRename(proj.id);
                                if (e.key === 'Escape') {
                                  setEditingId(null);
                                  setEditingName('');
                                }
                              }}
                              autoFocus
                              className="flex-1 min-w-0 px-3 py-1.5 text-sm font-semibold bg-white border border-[#007AFF] rounded-lg text-[#1C1C1E] focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => commitRename(proj.id)}
                              className="min-w-[34px] min-h-[34px] rounded-lg bg-[#007AFF] text-white flex items-center justify-center cursor-pointer"
                              aria-label="Simpan nama proyek"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              onSelectProject(proj.id);
                              onClose();
                            }}
                            className="w-full text-left group cursor-pointer"
                          >
                            <div className="flex items-center gap-2">
                              <span
                                className={`text-sm font-semibold truncate ${
                                  isActive
                                    ? 'text-[#007AFF]'
                                    : 'text-[#1C1C1E] group-hover:text-[#007AFF]'
                                }`}
                              >
                                {proj.name}
                              </span>
                              {isActive && (
                                <span className="px-2 py-0.5 rounded-full bg-[#007AFF] text-white text-[10px] font-semibold shrink-0">
                                  Aktif
                                </span>
                              )}
                            </div>
                            <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#636366] mt-1.5 tabular-nums">
                              <span className="inline-flex items-center gap-1">
                                <Users className="w-3 h-3 text-[#8E8E93]" />
                                {proj.profiles.length} Profile
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <LayoutGrid className="w-3 h-3 text-[#8E8E93]" />
                                {totalContents} Konten
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Sparkles className="w-3 h-3 text-[#8E8E93]" />
                                {totalStories} Story
                              </span>
                            </div>
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {!isActive && (
                          <button
                            type="button"
                            onClick={() => {
                              onSelectProject(proj.id);
                              onClose();
                            }}
                            className="min-h-[34px] px-3 py-1 rounded-full bg-[#F2F2F7] hover:bg-[#007AFF] text-[#1C1C1E] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                          >
                            Buka
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(proj.id);
                            setEditingName(proj.name);
                          }}
                          title="Ganti nama proyek"
                          aria-label="Ganti nama proyek"
                          className="w-8 h-8 rounded-full flex items-center justify-center text-[#636366] hover:bg-black/[0.06] cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDuplicateProject(proj.id)}
                          title="Duplikat proyek"
                          aria-label="Duplikat proyek"
                          className="w-8 h-8 rounded-full flex items-center justify-center text-[#636366] hover:bg-black/[0.06] cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        {projects.length > 1 && (
                          <button
                            type="button"
                            onClick={() => onRequestDeleteProject(proj.id)}
                            title="Hapus proyek"
                            aria-label="Hapus proyek"
                            className="w-8 h-8 rounded-full flex items-center justify-center text-[#FF3B30] hover:bg-[#FF3B30]/10 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
