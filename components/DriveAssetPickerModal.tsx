'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  X,
  Search,
  RefreshCw,
  FolderOpen,
  Check,
  Crop,
  Trash2,
  Image as ImageIcon,
  Loader2,
} from 'lucide-react';
import type { CropTargetType, DriveAssetCategory, DriveAssetItem } from '@/types/profile';
import {
  DRIVE_ASSET_CATEGORIES,
  fetchDriveAssetAsDataUrl,
  getCachedDriveToken,
  listDriveWebpAssets,
} from '@/lib/firebase-drive';
import { formatBytesCompact } from '@/lib/webp';

export interface DriveAssetPickContext {
  targetType: CropTargetType;
  targetIndex: number;
  defaultCategory: DriveAssetCategory;
}

interface DriveAssetPickerModalProps {
  open: boolean;
  pickContext: DriveAssetPickContext | null;
  onClose: () => void;
  onUseDirect?: (
    asset: DriveAssetItem,
    dataUrl: string,
    context: DriveAssetPickContext
  ) => void;
  onUseWithCrop?: (
    asset: DriveAssetItem,
    dataUrl: string,
    context: DriveAssetPickContext
  ) => void;
  onRequestDeleteAsset?: (asset: DriveAssetItem) => void;
  refreshTrigger?: number;
}

const CATEGORY_OPTIONS: (DriveAssetCategory | 'Semua')[] = [
  'Semua',
  ...DRIVE_ASSET_CATEGORIES,
];

function AssetThumbnailCard({
  asset,
  canPick,
  isBusy,
  onUseDirect,
  onUseWithCrop,
  onDelete,
}: {
  asset: DriveAssetItem;
  canPick: boolean;
  isBusy: boolean;
  onUseDirect: (asset: DriveAssetItem, thumbUrl: string) => void;
  onUseWithCrop: (asset: DriveAssetItem, thumbUrl: string) => void;
  onDelete?: (asset: DriveAssetItem) => void;
}) {
  const [thumbUrl, setThumbUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    const token = getCachedDriveToken();
    if (!token) return;

    fetchDriveAssetAsDataUrl(token, asset.id)
      .then((url) => {
        if (active) setThumbUrl(url);
      })
      .catch(() => {
        if (active) setFailed(true);
      });

    return () => {
      active = false;
    };
  }, [asset.id]);

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden flex flex-col">
      <div className="relative aspect-square bg-slate-100 flex items-center justify-center overflow-hidden">
        {thumbUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={thumbUrl}
            alt={asset.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        ) : failed ? (
          <ImageIcon className="w-6 h-6 text-slate-300" />
        ) : (
          <Loader2 className="w-5 h-5 text-slate-400 animate-spin" />
        )}

        <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-slate-900/75 text-white text-[10px] font-medium">
          {asset.category}
        </span>

        {onDelete && (
          <button
            type="button"
            onClick={() => onDelete(asset)}
            disabled={isBusy}
            title="Hapus aset dari Google Drive"
            className="absolute top-1.5 right-1.5 w-7 h-7 rounded-lg bg-white/90 text-rose-600 hover:bg-rose-50 flex items-center justify-center shadow-xs"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <div className="p-2.5 flex-1 flex flex-col justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-slate-900 truncate" title={asset.name}>
            {asset.name}
          </p>
          <p className="text-[11px] text-slate-500 tabular-nums mt-0.5">
            {asset.size ? formatBytesCompact(Number(asset.size)) : 'WebP'}
            {' · '}
            {new Date(asset.modifiedTime).toLocaleDateString('id-ID', {
              day: 'numeric',
              month: 'short',
            })}
          </p>
        </div>

        {canPick && (
          <div className="grid grid-cols-2 gap-1.5 pt-1">
            <button
              type="button"
              disabled={!thumbUrl || isBusy}
              onClick={() => thumbUrl && onUseDirect(asset, thumbUrl)}
              className="inline-flex items-center justify-center gap-1 min-h-[36px] px-2 py-1.5 text-[11px] font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 rounded-lg transition-colors"
            >
              <Check className="w-3 h-3 shrink-0" />
              <span>Pakai</span>
            </button>
            <button
              type="button"
              disabled={!thumbUrl || isBusy}
              onClick={() => thumbUrl && onUseWithCrop(asset, thumbUrl)}
              className="inline-flex items-center justify-center gap-1 min-h-[36px] px-2 py-1.5 text-[11px] font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 rounded-lg transition-colors"
            >
              <Crop className="w-3 h-3 shrink-0" />
              <span>Crop</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function DriveAssetPickerModal({
  open,
  pickContext,
  onClose,
  onUseDirect,
  onUseWithCrop,
  onRequestDeleteAsset,
  refreshTrigger = 0,
}: DriveAssetPickerModalProps) {
  const [selectedCategory, setSelectedCategory] = useState<DriveAssetCategory | 'Semua'>(
    () => pickContext?.defaultCategory || 'Semua'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [assets, setAssets] = useState<DriveAssetItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadAssets = useCallback(async () => {
    const token = getCachedDriveToken();
    if (!token) {
      setErrorMsg('Silakan masuk dengan Google terlebih dahulu.');
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    try {
      const list = await listDriveWebpAssets(token, 'Semua');
      setAssets(list);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Gagal memuat aset dari Google Drive.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    let active = true;
    queueMicrotask(() => {
      if (active) void loadAssets();
    });
    return () => {
      active = false;
    };
  }, [open, refreshTrigger, loadAssets]);

  const filteredAssets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return assets.filter((item) => {
      const matchCat =
        selectedCategory === 'Semua' || item.category === selectedCategory;
      const matchSearch = !q || item.name.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [assets, selectedCategory, searchQuery]);

  const canPick = Boolean(pickContext && onUseDirect && onUseWithCrop);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/55 backdrop-blur-[2px] sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="bg-white rounded-t-2xl sm:rounded-2xl max-w-3xl w-full max-h-[88vh] flex flex-col border border-slate-200 shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="px-4 sm:px-5 py-3.5 border-b border-slate-100 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <FolderOpen className="w-4 h-4 text-blue-600 shrink-0" />
                <h3 className="font-semibold text-sm sm:text-base text-slate-900 truncate">
                  {canPick ? 'Pilih Aset dari Google Drive' : 'Galeri Aset Google Drive'}
                </h3>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => void loadAssets()}
                  disabled={loading}
                  aria-label="Muat ulang aset"
                  className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Tutup"
                  className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Search & Category Filter */}
            <div className="px-4 sm:px-5 py-3 border-b border-slate-100 space-y-3 bg-slate-50/60 shrink-0">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama file foto..."
                  className="w-full pl-9 pr-3 py-2.5 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-blue-600"
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                {CATEGORY_OPTIONS.map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                        active
                          ? 'bg-slate-900 text-white'
                          : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Body Grid */}
            <div className="p-4 sm:p-5 overflow-y-auto flex-1">
              {errorMsg ? (
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 text-center">
                  {errorMsg}
                </div>
              ) : loading && assets.length === 0 ? (
                <div className="py-16 flex flex-col items-center justify-center gap-2 text-slate-500 text-xs">
                  <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
                  <span>Memuat folder Google Drive...</span>
                </div>
              ) : filteredAssets.length === 0 ? (
                <div className="py-14 px-4 text-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 space-y-1.5">
                  <p className="text-sm font-semibold text-slate-800">
                    Belum ada aset di kategori ini
                  </p>
                  <p className="text-xs text-slate-500">
                    Upload foto baru dari editor atau ubah filter kategori.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {filteredAssets.map((asset) => (
                    <AssetThumbnailCard
                      key={asset.id}
                      asset={asset}
                      canPick={canPick}
                      isBusy={loading}
                      onUseDirect={(item, dataUrl) => {
                        if (pickContext && onUseDirect) {
                          onUseDirect(item, dataUrl, pickContext);
                        }
                      }}
                      onUseWithCrop={(item, dataUrl) => {
                        if (pickContext && onUseWithCrop) {
                          onUseWithCrop(item, dataUrl, pickContext);
                        }
                      }}
                      onDelete={onRequestDeleteAsset}
                    />
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
