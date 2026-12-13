import {
  AlertCircle,
  Check,
  Copy,
  FolderOpen,
  Loader2,
  RefreshCw,
  Trash2,
  Upload,
} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import React, {useCallback, useEffect, useState} from 'react';
import {
  listMusics,
  MptApiError,
  rewriteMediaUrl,
  uploadLocalMaterial,
  uploadMusic,
} from '../lib/api';
import {loadSettings} from '../lib/settings';
import {usePreferences} from '../lib/preferences';
import {BgmItem, MaterialInfo} from '../types/mpt';

interface LibraryPageProps {
  onUseBgmInGenerate: (bgmFile: string) => void;
  onUseMaterialsInGenerate: (materials: MaterialInfo[]) => void;
}

const UPLOADED_MATERIALS_KEY = 'mpt_studio_uploaded_materials_v1';

function loadSavedMaterials(): MaterialInfo[] {
  try {
    const raw = window.localStorage.getItem(UPLOADED_MATERIALS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveMaterials(items: MaterialInfo[]): void {
  try {
    window.localStorage.setItem(UPLOADED_MATERIALS_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

function formatBytes(bytes?: number): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function LibraryPage({
  onUseBgmInGenerate,
  onUseMaterialsInGenerate,
}: LibraryPageProps) {
  const {t} = usePreferences();
  const [musics, setMusics] = useState<BgmItem[]>([]);
  const [loadingMusics, setLoadingMusics] = useState(true);
  const [musicError, setMusicError] = useState<string | null>(null);
  const [uploadingBgm, setUploadingBgm] = useState(false);

  const [materials, setMaterials] = useState<MaterialInfo[]>(() =>
    loadSavedMaterials(),
  );
  const [uploadingMaterial, setUploadingMaterial] = useState(false);
  const [materialError, setMaterialError] = useState<string | null>(null);
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  const settings = loadSettings();

  const fetchMusics = useCallback(async (signal?: AbortSignal) => {
    setLoadingMusics(true);
    setMusicError(null);
    try {
      const res = await listMusics(signal);
      const raw = res.data;
      const list = Array.isArray(raw)
        ? raw
        : Array.isArray(raw?.files)
          ? raw.files
          : [];
      setMusics(list);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      setMusicError(
        err instanceof MptApiError || err instanceof Error
          ? err.message
          : 'Failed to load server BGM tracks.',
      );
    } finally {
      setLoadingMusics(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchMusics(controller.signal);
    return () => controller.abort();
  }, [fetchMusics]);

  const handleUploadBgm = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setMusicError(null);
    setUploadingBgm(true);
    try {
      await uploadMusic(file);
      await fetchMusics();
    } catch (err) {
      setMusicError(
        err instanceof MptApiError || err instanceof Error
          ? err.message
          : 'BGM upload failed.',
      );
    } finally {
      setUploadingBgm(false);
    }
  };

  const handleUploadMaterial = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const fileList = Array.from(files);
    e.target.value = '';

    setMaterialError(null);
    setUploadingMaterial(true);
    try {
      const added: MaterialInfo[] = [];
      for (const file of fileList) {
        const res = await uploadLocalMaterial(file);
        const url = res.data?.url || res.data?.file || res.data?.path;
        if (url) {
          added.push({provider: 'local', url});
        }
      }
      if (added.length > 0) {
        setMaterials((prev) => {
          const next = [...added, ...prev];
          saveMaterials(next);
          return next;
        });
      }
    } catch (err) {
      setMaterialError(
        err instanceof MptApiError || err instanceof Error
          ? err.message
          : 'Material upload failed.',
      );
    } finally {
      setUploadingMaterial(false);
    }
  };

  const handleRemoveMaterial = (url: string) => {
    setMaterials((prev) => {
      const next = prev.filter((m) => m.url !== url);
      saveMaterials(next);
      return next;
    });
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedPath(text);
      window.setTimeout(() => {
        setCopiedPath((prev) => (prev === text ? null : prev));
      }, 1500);
    } catch {
      // Ignore clipboard errors
    }
  };

  return (
    <div className="space-y-5 sm:space-y-7">
      <header className="border-b border-[#2E2E2E] pb-4 sm:pb-5">
        <p className="font-mono text-xs tracking-[0.03em] text-[#A3A3A3] mb-1 sm:mb-1.5">
          {t.library.eyebrow}
        </p>
        <h1 className="text-xl sm:text-3xl font-semibold tracking-wide text-[#E5E5E5] flex items-center gap-2.5">
          <img
            src="/assets/aistudio/reading_education_knowledge_learning_library_book_icon_256746_4c3cb5aa.png"
            alt=""
            aria-hidden="true"
            className="w-6 h-6 sm:w-7 sm:h-7 object-contain shrink-0"
          />
          <span>{t.library.title}</span>
        </h1>
        <p className="hidden sm:block mt-1.5 text-sm leading-relaxed text-[#A3A3A3]">
          {t.library.subtitle}
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6 items-start">
        {/* Background Music Card */}
        <section className="surface-3d surface-3d-hover rounded-xl overflow-hidden">
          <div className="px-4 sm:px-5 py-3 sm:py-4 bg-[#161616] border-b border-[#2C2C2C] flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <img
                src="/assets/aistudio/1486564396-audio_81506_ee95d6f9.png"
                alt=""
                aria-hidden="true"
                className="w-4.5 h-4.5 object-contain shrink-0"
              />
              <h2 className="font-mono text-xs sm:text-sm tracking-[0.02em] text-[#E5E5E5] truncate">
                {t.library.serverBgmTitle}
              </h2>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => fetchMusics()}
                disabled={loadingMusics}
                aria-label="Refresh BGM list"
                className="group btn-tactile min-h-[34px] min-w-[34px] sm:min-h-0 sm:min-w-0 inline-flex items-center justify-center px-2.5 py-1.5 rounded-md font-mono text-xs text-[#A3A3A3] hover:text-[#E5E5E5] cursor-pointer"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 transition-transform duration-300 ${loadingMusics ? 'animate-spin' : 'group-hover:rotate-90'}`}
                />
              </button>
              <label className="group btn-oxblood min-h-[34px] sm:min-h-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono text-xs font-medium tracking-[0.02em] cursor-pointer">
                {uploadingBgm ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Upload className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-y-0.5" />
                )}
                <span>
                  {uploadingBgm ? t.common.uploading : t.library.uploadBgm}
                </span>
                <input
                  type="file"
                  accept=".mp3,.m4a,.wav,.flac,.ogg,audio/*"
                  disabled={uploadingBgm}
                  onChange={handleUploadBgm}
                  className="sr-only"
                />
              </label>
            </div>
          </div>

          <div className="p-4 sm:p-5 space-y-3 sm:space-y-3.5">
            <AnimatePresence initial={false}>
              {musicError && (
                <motion.div
                  key="music-error"
                  role="alert"
                  initial={{opacity: 0, y: -6}}
                  animate={{opacity: 1, y: 0}}
                  exit={{opacity: 0, y: -6}}
                  transition={{duration: 0.18, ease: [0.16, 1, 0.3, 1]}}
                  className="p-3.5 bg-[#7F1D1D]/15 border border-[#7F1D1D] rounded-lg flex items-start gap-2.5 text-xs text-[#E5E5E5]"
                >
                  <AlertCircle className="w-4 h-4 text-[#B94A4A] shrink-0 mt-0.5" />
                  <span>{musicError}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {loadingMusics && (
              <div className="space-y-2.5 animate-pulse">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-14 surface-recessed rounded-lg"
                  />
                ))}
              </div>
            )}

            {!loadingMusics && !musicError && musics.length === 0 && (
              <div className="py-10 text-center space-y-2">
                <img
                  src="/assets/aistudio/1486564396-audio_81506_ee95d6f9.png"
                  alt=""
                  aria-hidden="true"
                  className="w-7 h-7 object-contain mx-auto opacity-85"
                />
                <p className="text-sm text-[#A3A3A3]">
                  {t.library.noBgmTitle}
                </p>
                <p className="text-xs text-[#737373]">
                  {t.library.noBgmHint}
                </p>
              </div>
            )}

            {!loadingMusics && musics.length > 0 && (
              <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
                <AnimatePresence initial={false}>
                  {musics.map((track) => {
                    const trackPath = track.file || track.name;
                    const audioSrc = track.file
                      ? rewriteMediaUrl(track.file, settings)
                      : '';
                    return (
                      <motion.div
                        layout="position"
                        key={trackPath}
                        initial={{opacity: 0, y: 8}}
                        animate={{opacity: 1, y: 0}}
                        exit={{opacity: 0, x: -12}}
                        transition={{duration: 0.18, ease: [0.16, 1, 0.3, 1]}}
                        className="surface-recessed hover-lift-item hover:border-[#444444] rounded-lg p-3 sm:p-4 space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-2.5 sm:gap-3">
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <p className="text-xs sm:text-sm font-medium text-[#E5E5E5] truncate">
                              {track.name}
                            </p>
                            <p className="font-mono text-[11px] text-[#737373] truncate">
                              {trackPath}
                              {track.size ? ` · ${formatBytes(track.size)}` : ''}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => onUseBgmInGenerate(trackPath)}
                            className="btn-tactile px-2.5 sm:px-3 py-1.5 rounded-md font-mono text-xs tracking-[0.02em] text-[#E5E5E5] hover:!border-[#882424] whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            {t.library.useBgm}
                          </button>
                        </div>

                        {audioSrc && audioSrc.includes('/') && (
                          <audio
                            controls
                            preload="none"
                            src={audioSrc}
                            className="w-full h-8"
                          />
                        )}
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </div>
        </section>

        {/* Local Material Clips Card */}
        <section className="surface-3d surface-3d-hover rounded-xl overflow-hidden">
          <div className="px-4 sm:px-5 py-3 sm:py-4 bg-[#161616] border-b border-[#2C2C2C] flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <FolderOpen className="w-4 h-4 text-[#9E3636] shrink-0" />
              <h2 className="font-mono text-xs sm:text-sm tracking-[0.02em] text-[#E5E5E5] truncate">
                {t.library.localClipsTitle}
              </h2>
            </div>

            <label className="group btn-oxblood min-h-[34px] sm:min-h-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono text-xs font-medium tracking-[0.02em] shrink-0 cursor-pointer">
              {uploadingMaterial ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-y-0.5" />
              )}
              <span>
                {uploadingMaterial
                  ? t.common.uploading
                  : t.library.uploadClips}
              </span>
              <input
                type="file"
                multiple
                accept="video/*,image/*"
                disabled={uploadingMaterial}
                onChange={handleUploadMaterial}
                className="sr-only"
              />
            </label>
          </div>

          <div className="p-4 sm:p-5 space-y-3.5 sm:space-y-4">
            <AnimatePresence initial={false}>
              {materialError && (
                <motion.div
                  key="material-error"
                  role="alert"
                  initial={{opacity: 0, y: -6}}
                  animate={{opacity: 1, y: 0}}
                  exit={{opacity: 0, y: -6}}
                  transition={{duration: 0.18, ease: [0.16, 1, 0.3, 1]}}
                  className="p-3.5 bg-[#7F1D1D]/15 border border-[#7F1D1D] rounded-lg flex items-start gap-2.5 text-xs text-[#E5E5E5]"
                >
                  <AlertCircle className="w-4 h-4 text-[#B94A4A] shrink-0 mt-0.5" />
                  <span>{materialError}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {materials.length === 0 ? (
              <div className="py-10 text-center space-y-2.5">
                <img
                  src="/assets/aistudio/iconfinder-videoeditorfilmsproduction-3993846_112661_f196768e.png"
                  alt=""
                  aria-hidden="true"
                  className="w-7 h-7 object-contain mx-auto opacity-85"
                />
                <p className="text-sm text-[#A3A3A3]">
                  {t.library.noClipsTitle}
                </p>
                <p className="text-xs leading-relaxed text-[#737373] max-w-sm mx-auto">
                  {t.library.noClipsHint}
                </p>
              </div>
            ) : (
              <>
                <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                  <AnimatePresence initial={false}>
                    {materials.map((item) => (
                      <motion.div
                        layout="position"
                        key={item.url}
                        initial={{opacity: 0, y: 8}}
                        animate={{opacity: 1, y: 0}}
                        exit={{opacity: 0, x: -12}}
                        transition={{duration: 0.18, ease: [0.16, 1, 0.3, 1]}}
                        className="surface-recessed hover-lift-item hover:border-[#444444] rounded-lg px-3 sm:px-3.5 py-2.5 flex items-center justify-between gap-2.5 sm:gap-3"
                      >
                        <span className="min-w-0 flex-1 font-mono text-xs text-[#D4D4D4] truncate">
                          {item.url}
                        </span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            aria-label="Copy file path"
                            onClick={() => handleCopy(item.url)}
                            className="btn-tactile p-1.5 rounded-md text-[#A3A3A3] hover:text-[#E5E5E5] cursor-pointer"
                          >
                            {copiedPath === item.url ? (
                              <Check className="w-3.5 h-3.5 text-[#22C55E]" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            aria-label="Remove staged clip"
                            onClick={() => handleRemoveMaterial(item.url)}
                            className="btn-tactile p-1.5 rounded-md text-[#A3A3A3] hover:text-[#B94A4A] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                <div className="pt-3 border-t border-[#2C2C2C] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <span className="font-mono text-xs tabular-nums text-[#737373]">
                    {t.library.clipsStaged(materials.length)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onUseMaterialsInGenerate(materials)}
                    className="btn-tactile w-full sm:w-auto min-h-[38px] sm:min-h-0 px-4 py-2 rounded-lg font-mono text-xs tracking-[0.02em] text-[#E5E5E5] hover:!border-[#882424] cursor-pointer"
                  >
                    {t.library.attachAll}
                  </button>
                </div>
              </>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
