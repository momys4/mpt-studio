import {
  AlertCircle,
  ChevronDown,
  CopyCheck,
  Loader2,
  Minus,
  Plus,
  Tags,
  Upload,
  X,
} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import React, {useEffect, useMemo, useState} from 'react';
import {AppRoute} from '../components/Sidebar';
import {EDGE_TTS_VOICES} from '../constants/voices';
import {
  createAudioTask,
  createSubtitleTask,
  createVideoTask,
  generateScript,
  generateTerms,
  listMusics,
  MptApiError,
  uploadLocalMaterial,
} from '../lib/api';
import {usePreferences} from '../lib/preferences';
import {saveLastCreatedTaskId} from '../lib/settings';
import {
  BgmItem,
  BgmType,
  CloneDraft,
  CreateVideoRequest,
  GenerationMode,
  MaterialInfo,
  SubtitlePosition,
  VideoAspect,
  VideoConcatMode,
  VideoSource,
  VideoTransitionMode,
} from '../types/mpt';

interface GeneratePageProps {
  onTaskCreated: (taskId: string) => void;
  onNavigate: (route: AppRoute) => void;
  cloneDraft: CloneDraft | null;
  onClearCloneDraft: () => void;
}

type StudioTab = 'video' | 'audio' | 'subtitle';

const STUDIO_ICONS = {
  generate: '/assets/aistudio/generatetables_ok_home_out_edit_generar_1491_9df394ec.png',
  video: '/assets/aistudio/iconfinder-videoeditorfilmsproduction-3993846_112661_f196768e.png',
  audio: '/assets/aistudio/1486564396-audio_81506_ee95d6f9.png',
  script: '/assets/aistudio/Browserscript3x_42190_f70ddb12.png',
  subtitle: '/assets/aistudio/Subtitles_30143_5ca5095a.png',
} as const;

interface PresetConfig {
  id: string;
  label: string;
  mobileLabel: string;
  meta: string;
  aspect: VideoAspect;
  paragraphNumber: number;
  clipDuration: number;
  subtitleEnabled: boolean;
  bgmType: BgmType;
}

const PRESETS: PresetConfig[] = [
  {
    id: 'shorts',
    label: 'Shorts / Reels',
    mobileLabel: 'Shorts 9:16',
    meta: '9:16 · ~12s',
    aspect: '9:16',
    paragraphNumber: 3,
    clipDuration: 4,
    subtitleEnabled: true,
    bgmType: 'random',
  },
  {
    id: 'youtube',
    label: 'YouTube Explainer',
    mobileLabel: 'YouTube 16:9',
    meta: '16:9 · ~30s',
    aspect: '16:9',
    paragraphNumber: 5,
    clipDuration: 6,
    subtitleEnabled: true,
    bgmType: 'random',
  },
  {
    id: 'square',
    label: 'Square Promo',
    mobileLabel: 'Square 1:1',
    meta: '1:1 · ~10s',
    aspect: '1:1',
    paragraphNumber: 2,
    clipDuration: 5,
    subtitleEnabled: true,
    bgmType: 'random',
  },
];

const ASPECT_OPTIONS: Array<{
  value: VideoAspect;
  label: string;
  caption: string;
  boxClass: string;
}> = [
  {
    value: '9:16',
    label: '9:16',
    caption: 'Portrait / Shorts',
    boxClass: 'w-3 h-5',
  },
  {
    value: '16:9',
    label: '16:9',
    caption: 'Landscape / 16:9',
    boxClass: 'w-5 h-3',
  },
  {
    value: '1:1',
    label: '1:1',
    caption: 'Square / Feed',
    boxClass: 'w-4 h-4',
  },
];

const TRANSITION_MODES: VideoTransitionMode[] = [
  'None',
  'Shuffle',
  'FadeIn',
  'FadeOut',
  'SlideIn',
  'SlideOut',
];

const BUNDLED_FONTS = [
  'STHeitiMedium.ttc',
  'MicrosoftYaHeiBold.ttc',
  'UTM Kabel KT.ttf',
  'Charm-Bold.ttf',
  'SourceHanSansCN-Bold.otf',
];

export function GeneratePage({
  onTaskCreated,
  onNavigate,
  cloneDraft,
  onClearCloneDraft,
}: GeneratePageProps) {
  const {t} = usePreferences();

  // Output Mode & Studio Tab
  const [generationMode, setGenerationMode] = useState<GenerationMode>('video');
  const [activeTab, setActiveTab] = useState<StudioTab>('video');

  // Core Script & Topic
  const [videoSubject, setVideoSubject] = useState('');
  const [videoLanguage, setVideoLanguage] = useState('');
  const [paragraphNumber, setParagraphNumber] = useState(1);
  const [videoScript, setVideoScript] = useState('');
  const [videoTerms, setVideoTerms] = useState('');

  // Video & Materials
  const [videoAspect, setVideoAspect] = useState<VideoAspect>('9:16');
  const [videoSource, setVideoSource] = useState<VideoSource>('pexels');
  const [videoConcatMode, setVideoConcatMode] =
    useState<VideoConcatMode>('random');
  const [videoTransitionMode, setVideoTransitionMode] =
    useState<VideoTransitionMode>('None');
  const [videoClipDuration, setVideoClipDuration] = useState(5);
  const [videoCount, setVideoCount] = useState(1);
  const [nThreads, setNThreads] = useState(2);
  const [localMaterials, setLocalMaterials] = useState<MaterialInfo[]>([]);
  const [uploadingClip, setUploadingClip] = useState(false);

  // Voice & BGM
  const [voiceName, setVoiceName] = useState('en-US-AriaNeural');
  const [customVoiceInput, setCustomVoiceInput] = useState(false);
  const [voiceRate, setVoiceRate] = useState(1.0);
  const [voiceVolume, setVoiceVolume] = useState(1.0);
  const [bgmType, setBgmType] = useState<BgmType>('random');
  const [bgmFile, setBgmFile] = useState('');
  const [bgmVolume, setBgmVolume] = useState(0.2);
  const [serverBgms, setServerBgms] = useState<BgmItem[]>([]);

  // Subtitles & Typography
  const [subtitleEnabled, setSubtitleEnabled] = useState(true);
  const [fontName, setFontName] = useState('STHeitiMedium.ttc');
  const [subtitlePosition, setSubtitlePosition] =
    useState<SubtitlePosition>('bottom');
  const [customPosition, setCustomPosition] = useState(70);
  const [fontSize, setFontSize] = useState(60);
  const [textForeColor, setTextForeColor] = useState('#FFFFFF');
  const [strokeColor, setStrokeColor] = useState('#000000');
  const [strokeWidth, setStrokeWidth] = useState(1.5);

  // Async States
  const [generatingScript, setGeneratingScript] = useState(false);
  const [generatingTerms, setGeneratingTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [helperNotice, setHelperNotice] = useState<string | null>(null);
  const [isConnectionError, setIsConnectionError] = useState(false);
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false);

  // Fetch server BGM list when custom BGM is selected
  useEffect(() => {
    if (bgmType !== 'custom') return;
    const controller = new AbortController();
    listMusics(controller.signal)
      .then((res) => {
        const raw = res.data;
        const list = Array.isArray(raw)
          ? raw
          : Array.isArray(raw?.files)
            ? raw.files
            : [];
        setServerBgms(list);
      })
      .catch(() => {
        // Silently allow manual bgm_file input if /musics isn't supported
      });
    return () => controller.abort();
  }, [bgmType]);

  // Hydrate fields when cloned from History or Library
  useEffect(() => {
    if (!cloneDraft) {
      return;
    }
    if (cloneDraft.video_subject !== undefined) {
      setVideoSubject(cloneDraft.video_subject);
    }
    if (cloneDraft.video_aspect) setVideoAspect(cloneDraft.video_aspect);
    if (cloneDraft.video_language !== undefined) {
      setVideoLanguage(cloneDraft.video_language);
    }
    if (cloneDraft.voice_name) {
      setVoiceName(cloneDraft.voice_name);
      if (!EDGE_TTS_VOICES.some((v) => v.value === cloneDraft.voice_name)) {
        setCustomVoiceInput(true);
      }
    }
    if (cloneDraft.video_script !== undefined) {
      setVideoScript(cloneDraft.video_script);
    }
    if (cloneDraft.paragraph_number !== undefined) {
      setParagraphNumber(cloneDraft.paragraph_number);
    }
    if (cloneDraft.video_clip_duration !== undefined) {
      setVideoClipDuration(cloneDraft.video_clip_duration);
    }
    if (cloneDraft.video_count !== undefined) {
      setVideoCount(cloneDraft.video_count);
    }
    if (cloneDraft.n_threads !== undefined) {
      setNThreads(cloneDraft.n_threads);
    }
    if (cloneDraft.subtitle_enabled !== undefined) {
      setSubtitleEnabled(cloneDraft.subtitle_enabled);
    }
    if (cloneDraft.bgm_type) setBgmType(cloneDraft.bgm_type);
    if (cloneDraft.bgm_file !== undefined) setBgmFile(cloneDraft.bgm_file);
    if (cloneDraft.bgm_volume !== undefined) setBgmVolume(cloneDraft.bgm_volume);
    if (cloneDraft.video_source) setVideoSource(cloneDraft.video_source);
    if (cloneDraft.video_concat_mode) {
      setVideoConcatMode(cloneDraft.video_concat_mode);
    }
    if (cloneDraft.video_transition_mode) {
      setVideoTransitionMode(cloneDraft.video_transition_mode);
    }
    if (cloneDraft.video_terms !== undefined) {
      setVideoTerms(cloneDraft.video_terms);
    }
    if (cloneDraft.video_materials) {
      setLocalMaterials(cloneDraft.video_materials);
    }
    if (cloneDraft.voice_rate !== undefined) setVoiceRate(cloneDraft.voice_rate);
    if (cloneDraft.voice_volume !== undefined) {
      setVoiceVolume(cloneDraft.voice_volume);
    }
    if (cloneDraft.subtitle_position) {
      setSubtitlePosition(cloneDraft.subtitle_position);
    }
    if (cloneDraft.custom_position !== undefined) {
      setCustomPosition(cloneDraft.custom_position);
    }
    if (cloneDraft.font_name) setFontName(cloneDraft.font_name);
    if (cloneDraft.font_size !== undefined) setFontSize(cloneDraft.font_size);
    if (cloneDraft.text_fore_color) setTextForeColor(cloneDraft.text_fore_color);
    if (cloneDraft.stroke_color) setStrokeColor(cloneDraft.stroke_color);
    if (cloneDraft.stroke_width !== undefined) {
      setStrokeWidth(cloneDraft.stroke_width);
    }
  }, [cloneDraft]);

  // Keep active tab valid when switching Output Mode
  useEffect(() => {
    if (generationMode === 'audio' && activeTab !== 'audio') {
      setActiveTab('audio');
    } else if (generationMode === 'subtitle' && activeTab === 'video') {
      setActiveTab('subtitle');
    }
  }, [generationMode, activeTab]);

  const clampNumber = (value: number, min: number, max: number) =>
    Math.max(min, Math.min(max, value));

  const activePresetId = useMemo(() => {
    const match = PRESETS.find(
      (p) =>
        p.aspect === videoAspect &&
        p.paragraphNumber === paragraphNumber &&
        p.clipDuration === videoClipDuration &&
        p.subtitleEnabled === subtitleEnabled &&
        p.bgmType === bgmType,
    );
    return match?.id ?? null;
  }, [
    videoAspect,
    paragraphNumber,
    videoClipDuration,
    subtitleEnabled,
    bgmType,
  ]);

  const applyPreset = (preset: PresetConfig) => {
    setGenerationMode('video');
    setVideoAspect(preset.aspect);
    setParagraphNumber(preset.paragraphNumber);
    setVideoClipDuration(preset.clipDuration);
    setSubtitleEnabled(preset.subtitleEnabled);
    setBgmType(preset.bgmType);
  };

  const handleAiGenerateScript = async () => {
    setErrorMessage(null);
    setHelperNotice(null);
    const subject = videoSubject.trim();
    if (!subject) {
      setErrorMessage(t.generate.errEnterSubjectFirst);
      return;
    }

    setGeneratingScript(true);
    try {
      const res = await generateScript({
        video_subject: subject,
        video_language: videoLanguage.trim() || undefined,
        paragraph_number: clampNumber(paragraphNumber, 1, 10),
      });
      if (res.data?.video_script) {
        setVideoScript(res.data.video_script);
      }
      if (res.data?.video_terms) {
        const termsStr = Array.isArray(res.data.video_terms)
          ? res.data.video_terms.join(', ')
          : res.data.video_terms;
        setVideoTerms(termsStr);
      }
      setHelperNotice(t.generate.noticeAiScript);
    } catch (err) {
      setErrorMessage(
        err instanceof MptApiError || err instanceof Error
          ? err.message
          : 'Failed to generate script via backend LLM.',
      );
    } finally {
      setGeneratingScript(false);
    }
  };

  const handleAiExtractTerms = async () => {
    setErrorMessage(null);
    setHelperNotice(null);
    const script = videoScript.trim();
    if (!script) {
      setErrorMessage(t.generate.errWriteScriptFirst);
      return;
    }

    setGeneratingTerms(true);
    try {
      const res = await generateTerms({
        video_subject: videoSubject.trim() || 'Video',
        video_script: script,
        amount: 5,
      });
      if (res.data?.video_terms) {
        const termsStr = Array.isArray(res.data.video_terms)
          ? res.data.video_terms.join(', ')
          : res.data.video_terms;
        setVideoTerms(termsStr);
        setHelperNotice(t.generate.noticeKeywords);
      }
    } catch (err) {
      setErrorMessage(
        err instanceof MptApiError || err instanceof Error
          ? err.message
          : 'Failed to extract keywords.',
      );
    } finally {
      setGeneratingTerms(false);
    }
  };

  const handleQuickUploadClip = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setErrorMessage(null);
    setUploadingClip(true);
    try {
      const res = await uploadLocalMaterial(file);
      const url = res.data?.url || res.data?.file || res.data?.path;
      if (url) {
        setLocalMaterials((prev) => [...prev, {provider: 'local', url}]);
        setVideoSource('local');
        setHelperNotice(t.generate.noticeUploadedClip(file.name));
      }
    } catch (err) {
      setErrorMessage(
        err instanceof MptApiError || err instanceof Error
          ? err.message
          : 'Failed to upload local clip.',
      );
    } finally {
      setUploadingClip(false);
    }
  };

  const submitTask = async () => {
    setErrorMessage(null);
    setHelperNotice(null);
    setIsConnectionError(false);

    const trimmedSubject = videoSubject.trim();
    const trimmedScript = videoScript.trim();

    if (generationMode === 'video' && !trimmedSubject) {
      setErrorMessage(t.generate.errSubjectRequired);
      return;
    }
    if (
      (generationMode === 'audio' || generationMode === 'subtitle') &&
      !trimmedScript
    ) {
      setErrorMessage(
        generationMode === 'audio'
          ? t.generate.errScriptRequiredAudio
          : t.generate.errScriptRequiredSubtitle,
      );
      return;
    }

    setSubmitting(true);
    try {
      let taskId: string | undefined;

      if (generationMode === 'audio') {
        const response = await createAudioTask({
          video_script: trimmedScript,
          video_language: videoLanguage.trim() || undefined,
          voice_name: voiceName || undefined,
          voice_rate: voiceRate,
          voice_volume: voiceVolume,
          bgm_type: bgmType,
          bgm_file: bgmType === 'custom' && bgmFile.trim() ? bgmFile.trim() : undefined,
          bgm_volume: bgmVolume,
        });
        taskId = response.data?.task_id;
      } else if (generationMode === 'subtitle') {
        const response = await createSubtitleTask({
          video_script: trimmedScript,
          video_language: videoLanguage.trim() || undefined,
          voice_name: voiceName || undefined,
          voice_rate: voiceRate,
          voice_volume: voiceVolume,
        });
        taskId = response.data?.task_id;
      } else {
        const payload: CreateVideoRequest = {
          video_subject: trimmedSubject,
          video_aspect: videoAspect,
          voice_name: voiceName || undefined,
          paragraph_number: clampNumber(paragraphNumber, 1, 10),
          video_clip_duration: clampNumber(videoClipDuration, 1, 15),
          video_count: clampNumber(videoCount, 1, 5),
          n_threads: clampNumber(nThreads, 1, 8),
          subtitle_enabled: subtitleEnabled,
          bgm_type: bgmType,
          bgm_volume: bgmVolume,
          video_source: videoSource,
          video_concat_mode: videoConcatMode,
          video_transition_mode: videoTransitionMode,
          voice_rate: voiceRate,
          voice_volume: voiceVolume,
          subtitle_position: subtitlePosition,
          custom_position:
            subtitlePosition === 'custom' ? customPosition : undefined,
          font_name: fontName.trim() || undefined,
          font_size: clampNumber(fontSize, 30, 100),
          text_fore_color: textForeColor,
          stroke_color: strokeColor,
          stroke_width: strokeWidth,
        };

        const trimmedLanguage = videoLanguage.trim();
        if (trimmedLanguage) payload.video_language = trimmedLanguage;
        if (trimmedScript) payload.video_script = trimmedScript;
        if (videoTerms.trim()) payload.video_terms = videoTerms.trim();
        if (bgmType === 'custom' && bgmFile.trim()) {
          payload.bgm_file = bgmFile.trim();
        }
        if (videoSource === 'local' && localMaterials.length > 0) {
          payload.video_materials = localMaterials;
        }

        const response = await createVideoTask(payload);
        taskId = response.data?.task_id;
      }

      if (!taskId) {
        throw new MptApiError('Backend did not return a task_id.');
      }
      saveLastCreatedTaskId(taskId);
      onClearCloneDraft();
      onTaskCreated(taskId);
    } catch (err) {
      if (err instanceof MptApiError) {
        setErrorMessage(err.message);
        setIsConnectionError(
          err.status === undefined || err.status === 502 || err.status === 504,
        );
      } else if (err instanceof Error) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Failed to dispatch generation task.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void submitTask();
  };

  const handleFormKeyDown = (e: React.KeyboardEvent<HTMLFormElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && !submitting) {
      e.preventDefault();
      void submitTask();
    }
  };

  const estimatedDurationSec = paragraphNumber * videoClipDuration;

  const previewFrameDimensions =
    videoAspect === '9:16'
      ? 'w-24 h-40 sm:w-28 sm:h-48'
      : videoAspect === '16:9'
        ? 'w-44 sm:w-56 h-24 sm:h-32'
        : 'w-32 sm:w-40 h-32 sm:h-40';

  const subtitleStyle: React.CSSProperties = {
    color: textForeColor,
    WebkitTextStroke:
      strokeWidth > 0
        ? `${Math.max(0.5, strokeWidth * 0.5)}px ${strokeColor}`
        : undefined,
    fontSize: `${Math.max(9, Math.round(fontSize * 0.17))}px`,
    ...(subtitlePosition === 'top'
      ? {top: '12px'}
      : subtitlePosition === 'center'
        ? {top: '50%', transform: 'translateY(-50%)'}
        : subtitlePosition === 'custom'
          ? {top: `${customPosition}%`, transform: 'translateY(-50%)'}
          : {bottom: '12px'}),
  };

  const activeEndpointLabel =
    generationMode === 'audio'
      ? 'POST /api/v1/audio'
      : generationMode === 'subtitle'
        ? 'POST /api/v1/subtitle'
        : 'POST /api/v1/videos';

  return (
    <div className="space-y-5 sm:space-y-7">
      <header className="border-b border-[#2E2E2E] pb-4 sm:pb-5 flex flex-wrap items-end justify-between gap-3.5 sm:gap-5">
        <div>
          <p className="font-mono text-xs tracking-[0.03em] text-[#A3A3A3] mb-1 sm:mb-1.5">
            {t.generate.eyebrow}
          </p>
          <h1 className="text-xl sm:text-3xl font-semibold tracking-wide text-[#E5E5E5] flex items-center gap-2.5">
            <img
              src={STUDIO_ICONS.generate}
              alt=""
              aria-hidden="true"
              className="w-6 h-6 sm:w-7 sm:h-7 object-contain shrink-0"
            />
            <span>{t.generate.title}</span>
          </h1>
          <p className="hidden sm:block mt-1.5 text-sm leading-relaxed text-[#A3A3A3]">
            {t.generate.subtitle}
          </p>
        </div>

        {/* Output Mode Selector */}
        <div
          role="group"
          aria-label="Generation Mode"
          className="w-full sm:w-auto grid grid-cols-3 sm:flex items-center p-1.5 surface-recessed rounded-lg gap-1.5 sm:gap-1"
        >
          {(
            [
              {
                id: 'video',
                label: t.generate.modeVideo,
                mobileLabel: t.generate.modeVideoMobile,
                iconSrc: STUDIO_ICONS.video,
              },
              {
                id: 'audio',
                label: t.generate.modeAudio,
                mobileLabel: t.generate.modeAudioMobile,
                iconSrc: STUDIO_ICONS.audio,
              },
              {
                id: 'subtitle',
                label: t.generate.modeSubtitle,
                mobileLabel: t.generate.modeSubtitleMobile,
                iconSrc: STUDIO_ICONS.subtitle,
              },
            ] as const
          ).map((mode) => {
            const active = generationMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => setGenerationMode(mode.id)}
                className={`relative min-h-[36px] sm:min-h-0 px-2 sm:px-3.5 py-1.5 rounded-md font-mono text-xs tracking-[0.02em] transition-colors whitespace-nowrap text-center cursor-pointer active:scale-[0.97] inline-flex items-center justify-center gap-1.5 ${
                  active
                    ? 'text-[#E5E5E5]'
                    : 'text-[#A3A3A3] hover:text-[#E5E5E5]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="gen-mode-pill"
                    transition={{type: 'spring', stiffness: 440, damping: 34}}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-md bg-[#242424] border border-[#7F1D1D]"
                  />
                )}
                <img
                  src={mode.iconSrc}
                  alt=""
                  aria-hidden="true"
                  className="relative z-10 w-3.5 h-3.5 object-contain shrink-0"
                />
                <span className="relative z-10 sm:hidden">
                  {mode.mobileLabel}
                </span>
                <span className="relative z-10 hidden sm:inline">
                  {mode.label}
                </span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Cloned Draft Notice */}
      <AnimatePresence initial={false}>
        {cloneDraft && (
          <motion.div
            initial={{opacity: 0, y: -8, scale: 0.98}}
            animate={{opacity: 1, y: 0, scale: 1}}
            exit={{opacity: 0, y: -6, scale: 0.98}}
            transition={{duration: 0.2, ease: [0.16, 1, 0.3, 1]}}
            className="surface-3d !border-[#7F1D1D] px-4 py-3 rounded-xl flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2.5 text-xs font-mono text-[#E5E5E5]">
              <CopyCheck className="w-4 h-4 text-[#9E3636] shrink-0" />
              <span>{t.generate.clonedNotice}</span>
            </div>
            <button
              type="button"
              onClick={onClearCloneDraft}
              aria-label="Clear clone notice"
              className="text-[#737373] hover:text-[#E5E5E5] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_305px] gap-6 items-start">
        {/* Primary Form Column */}
        <form
          onSubmit={handleSubmit}
          onKeyDown={handleFormKeyDown}
          noValidate
          className="surface-3d rounded-xl overflow-hidden"
        >
          {/* Quick Presets Strip (for Video Mode) */}
          <AnimatePresence initial={false}>
            {generationMode === 'video' && (
              <motion.div
                initial={{opacity: 0, height: 0}}
                animate={{opacity: 1, height: 'auto'}}
                exit={{opacity: 0, height: 0}}
                transition={{duration: 0.2, ease: [0.16, 1, 0.3, 1]}}
                className="overflow-hidden bg-[#161616] border-b border-[#2C2C2C]"
              >
                <div className="px-4 sm:px-7 py-3 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3">
                  <span className="font-mono text-xs tracking-[0.02em] text-[#737373]">
                    {t.generate.quickPresets}
                  </span>
                  <div className="grid grid-cols-3 sm:flex sm:flex-wrap items-center gap-2">
                    {PRESETS.map((preset) => {
                      const active = activePresetId === preset.id;
                      const presetLabel =
                        preset.id === 'shorts'
                          ? t.generate.presetShorts
                          : preset.id === 'youtube'
                            ? t.generate.presetYoutube
                            : t.generate.presetSquare;
                      const presetMobileLabel =
                        preset.id === 'shorts'
                          ? t.generate.presetShortsMobile
                          : preset.id === 'youtube'
                            ? t.generate.presetYoutubeMobile
                            : t.generate.presetSquareMobile;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => applyPreset(preset)}
                          className={`hover-lift-item min-w-0 px-2 sm:px-3.5 py-2 rounded-lg border font-mono text-xs text-center sm:text-left transition-all active:scale-[0.97] cursor-pointer ${
                            active
                              ? 'bg-[#242424] border-[#882424] text-[#E5E5E5]'
                              : 'surface-recessed text-[#A3A3A3] hover:text-[#E5E5E5] hover:border-[#444444]'
                          }`}
                        >
                          <span className="sm:hidden truncate block">
                            {presetMobileLabel}
                          </span>
                          <span className="hidden sm:inline">{presetLabel}</span>
                          <span className="ml-1.5 text-[#737373] tabular-nums hidden sm:inline">
                            {preset.meta}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Step 1: Subject, Script & AI Assistant */}
          <div className="p-4 sm:p-7 space-y-4 sm:space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-[minmax(0,1fr)_164px_136px] gap-3 sm:gap-4">
              <div className="col-span-2 md:col-span-1 space-y-1.5 sm:space-y-2">
                <label
                  htmlFor="video_subject"
                  className="block font-mono text-xs tracking-[0.02em] text-[#A3A3A3]"
                >
                  {t.generate.videoSubject}{' '}
                  {generationMode === 'video' && (
                    <span className="text-[#9E3636]">*</span>
                  )}
                </label>
                <input
                  id="video_subject"
                  name="video_subject"
                  type="text"
                  required={generationMode === 'video'}
                  value={videoSubject}
                  onChange={(e) => setVideoSubject(e.target.value)}
                  placeholder={t.generate.subjectPlaceholder}
                  className="w-full px-3.5 py-2.5 sm:px-4 sm:py-3 text-sm sm:text-base surface-recessed rounded-lg text-[#E5E5E5] placeholder:text-[#525252] focus:border-[#882424] focus:outline-none transition-colors"
                />
              </div>

              <div className="space-y-1.5 sm:space-y-2 min-w-0">
                <label
                  htmlFor="video_language"
                  className="block font-mono text-xs tracking-[0.02em] text-[#A3A3A3]"
                >
                  {t.generate.language}
                </label>
                <input
                  id="video_language"
                  name="video_language"
                  type="text"
                  list="language-suggestions"
                  value={videoLanguage}
                  onChange={(e) => setVideoLanguage(e.target.value)}
                  placeholder={t.generate.languagePlaceholder}
                  className="w-full h-9.5 sm:h-[46px] px-3 sm:px-3.5 text-sm font-mono surface-recessed rounded-lg text-[#E5E5E5] placeholder:text-[#525252] placeholder:font-sans focus:border-[#882424] focus:outline-none transition-colors"
                />
                <datalist id="language-suggestions">
                  <option value="en" />
                  <option value="zh" />
                  <option value="id" />
                  <option value="ja" />
                  <option value="ko" />
                  <option value="es" />
                  <option value="fr" />
                  <option value="de" />
                </datalist>
              </div>

              <div className="space-y-1.5 sm:space-y-2 min-w-0">
                <label
                  htmlFor="paragraph_number"
                  className="block font-mono text-xs tracking-[0.02em] text-[#A3A3A3]"
                >
                  {t.generate.paragraphs}
                </label>
                <div className="flex items-center">
                  <button
                    type="button"
                    aria-label="Decrease paragraph number"
                    onClick={() =>
                      setParagraphNumber((n) => clampNumber(n - 1, 1, 10))
                    }
                    className="btn-tactile h-9.5 sm:h-[46px] w-8 sm:w-9 flex items-center justify-center rounded-l-lg text-[#A3A3A3] hover:text-[#E5E5E5] cursor-pointer shrink-0"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <input
                    id="paragraph_number"
                    type="number"
                    min={1}
                    max={10}
                    value={paragraphNumber}
                    onChange={(e) =>
                      setParagraphNumber(
                        clampNumber(Number(e.target.value) || 1, 1, 10),
                      )
                    }
                    className="h-9.5 sm:h-[46px] w-full min-w-0 text-center font-mono text-sm tabular-nums bg-[#101010] border-y border-[#303030] text-[#E5E5E5] focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label="Increase paragraph number"
                    onClick={() =>
                      setParagraphNumber((n) => clampNumber(n + 1, 1, 10))
                    }
                    className="btn-tactile h-9.5 sm:h-[46px] w-8 sm:w-9 flex items-center justify-center rounded-r-lg text-[#A3A3A3] hover:text-[#E5E5E5] cursor-pointer shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Script + AI Script & Terms Buttons */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <label
                  htmlFor="video_script"
                  className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.02em] text-[#A3A3A3]"
                >
                  <img
                    src={STUDIO_ICONS.script}
                    alt=""
                    aria-hidden="true"
                    className="w-4 h-4 object-contain shrink-0"
                  />
                  <span>
                    {t.generate.videoScript}{' '}
                    {generationMode === 'video' ? (
                      <span className="text-[#737373]">{t.common.optional}</span>
                    ) : (
                      <span className="text-[#9E3636]">*</span>
                    )}
                  </span>
                </label>

                <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                  <button
                    type="button"
                    disabled={generatingScript}
                    onClick={handleAiGenerateScript}
                    className="group btn-tactile inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-mono text-xs tracking-[0.02em] text-[#E5E5E5] hover:!border-[#882424] disabled:opacity-50 cursor-pointer"
                  >
                    {generatingScript ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#9E3636]" />
                    ) : (
                      <img
                        src={STUDIO_ICONS.script}
                        alt=""
                        aria-hidden="true"
                        className="w-3.5 h-3.5 object-contain shrink-0 transition-transform duration-200 group-hover:scale-110"
                      />
                    )}
                    {t.generate.aiScript}
                  </button>

                  {generationMode === 'video' && (
                    <button
                      type="button"
                      disabled={generatingTerms}
                      onClick={handleAiExtractTerms}
                      className="group btn-tactile inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-mono text-xs tracking-[0.02em] text-[#A3A3A3] hover:text-[#E5E5E5] disabled:opacity-50 cursor-pointer"
                    >
                      {generatingTerms ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Tags className="w-3.5 h-3.5 transition-transform duration-200 group-hover:scale-110" />
                      )}
                      {t.generate.keywords}
                    </button>
                  )}

                  <span className="ml-auto sm:ml-1 font-mono text-xs tabular-nums text-[#737373]">
                    {videoScript.length} {t.generate.chars}
                  </span>
                </div>
              </div>

              <textarea
                id="video_script"
                name="video_script"
                rows={3}
                required={generationMode !== 'video'}
                value={videoScript}
                onChange={(e) => setVideoScript(e.target.value)}
                placeholder={t.generate.scriptPlaceholder}
                className="w-full px-3.5 py-2.5 sm:px-4 sm:py-3 text-sm leading-relaxed sm:min-h-[116px] surface-recessed rounded-lg text-[#E5E5E5] placeholder:text-[#525252] focus:border-[#882424] focus:outline-none transition-colors resize-y"
              />
            </div>

            <AnimatePresence initial={false}>
              {helperNotice && (
                <motion.p
                  initial={{opacity: 0, y: -4}}
                  animate={{opacity: 1, y: 0}}
                  exit={{opacity: 0, y: -4}}
                  transition={{duration: 0.18, ease: [0.16, 1, 0.3, 1]}}
                  className="font-mono text-xs text-[#22C55E]"
                >
                  {helperNotice}
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          {/* Step 2: Categorized Studio Configuration Tabs */}
          <div className="border-t border-[#2C2C2C]">
            <div
              role="tablist"
              aria-label="Studio Settings Sections"
              className="px-3 sm:px-7 py-2.5 sm:py-3 bg-[#161616] border-b border-[#2C2C2C] grid grid-flow-col auto-cols-fr sm:flex sm:flex-wrap items-stretch sm:items-center gap-1.5 sm:gap-2"
            >
              {generationMode === 'video' && (
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'video'}
                  onClick={() => setActiveTab('video')}
                  className={`relative group hover-lift-item min-w-0 inline-flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 rounded-lg font-mono text-xs tracking-[0.02em] text-center transition-colors active:scale-[0.97] cursor-pointer ${
                    activeTab === 'video'
                      ? 'text-[#E5E5E5]'
                      : 'border border-transparent text-[#A3A3A3] hover:text-[#E5E5E5] hover:bg-[#1E1E1E]/60'
                  }`}
                >
                  {activeTab === 'video' && (
                    <motion.span
                      layoutId="studio-tab-active"
                      transition={{type: 'spring', stiffness: 430, damping: 34}}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-lg bg-[#242424] border border-[#7F1D1D]"
                    />
                  )}
                  <img
                    src={STUDIO_ICONS.video}
                    alt=""
                    aria-hidden="true"
                    className="relative z-10 w-4 h-4 object-contain shrink-0 transition-transform duration-200 group-hover:scale-110"
                  />
                  <span className="relative z-10 sm:hidden">
                    {t.generate.tabVideoMobile}
                  </span>
                  <span className="relative z-10 hidden sm:inline">
                    {t.generate.tabVideo}
                  </span>
                </button>
              )}

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'audio'}
                onClick={() => setActiveTab('audio')}
                className={`relative group hover-lift-item min-w-0 inline-flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 rounded-lg font-mono text-xs tracking-[0.02em] text-center transition-colors active:scale-[0.97] cursor-pointer ${
                  activeTab === 'audio'
                    ? 'text-[#E5E5E5]'
                    : 'border border-transparent text-[#A3A3A3] hover:text-[#E5E5E5] hover:bg-[#1E1E1E]/60'
                }`}
              >
                {activeTab === 'audio' && (
                  <motion.span
                    layoutId="studio-tab-active"
                    transition={{type: 'spring', stiffness: 430, damping: 34}}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-lg bg-[#242424] border border-[#7F1D1D]"
                  />
                )}
                <img
                  src={STUDIO_ICONS.audio}
                  alt=""
                  aria-hidden="true"
                  className="relative z-10 w-4 h-4 object-contain shrink-0 transition-transform duration-200 group-hover:scale-110"
                />
                <span className="relative z-10 sm:hidden">
                  {t.generate.tabAudioMobile}
                </span>
                <span className="relative z-10 hidden sm:inline">
                  {t.generate.tabAudio}
                </span>
              </button>

              {generationMode !== 'audio' && (
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'subtitle'}
                  onClick={() => setActiveTab('subtitle')}
                  className={`relative group hover-lift-item min-w-0 inline-flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 rounded-lg font-mono text-xs tracking-[0.02em] text-center transition-colors active:scale-[0.97] cursor-pointer ${
                    activeTab === 'subtitle'
                      ? 'text-[#E5E5E5]'
                      : 'border border-transparent text-[#A3A3A3] hover:text-[#E5E5E5] hover:bg-[#1E1E1E]/60'
                  }`}
                >
                  {activeTab === 'subtitle' && (
                    <motion.span
                      layoutId="studio-tab-active"
                      transition={{type: 'spring', stiffness: 430, damping: 34}}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-lg bg-[#242424] border border-[#7F1D1D]"
                    />
                  )}
                  <img
                    src={STUDIO_ICONS.subtitle}
                    alt=""
                    aria-hidden="true"
                    className="relative z-10 w-4 h-4 object-contain shrink-0 transition-transform duration-200 group-hover:scale-110"
                  />
                  <span className="relative z-10">{t.generate.tabSubtitle}</span>
                </button>
              )}
            </div>

            <AnimatePresence mode="wait" initial={false}>
              {/* Tab Panel: Video & Clips */}
              {activeTab === 'video' && generationMode === 'video' && (
                <motion.div
                  key="tab-video"
                  initial={{opacity: 0, y: 6}}
                  animate={{opacity: 1, y: 0}}
                  exit={{opacity: 0, y: -4}}
                  transition={{duration: 0.16, ease: [0.16, 1, 0.3, 1]}}
                  className="p-4 sm:p-7 bg-[#141414] space-y-4 sm:space-y-6"
                >
                {/* Aspect Ratio */}
                <div className="space-y-2">
                  <span className="block font-mono text-xs tracking-[0.02em] text-[#A3A3A3]">
                    {t.generate.videoAspect}
                  </span>
                  <div
                    role="radiogroup"
                    aria-label={t.generate.videoAspect}
                    className="grid grid-cols-3 gap-2 sm:gap-3.5"
                  >
                    {ASPECT_OPTIONS.map((opt) => {
                      const selected = videoAspect === opt.value;
                      const aspectCaption =
                        opt.value === '9:16'
                          ? t.generate.aspectPortrait
                          : opt.value === '16:9'
                            ? t.generate.aspectLandscape
                            : t.generate.aspectSquare;
                      return (
                        <label
                          key={opt.value}
                          className={`group hover-lift-item min-w-0 cursor-pointer flex flex-col sm:flex-row items-center gap-1.5 sm:gap-3.5 px-2.5 py-2.5 sm:px-4 sm:py-3.5 rounded-lg border text-center sm:text-left transition-all ${
                            selected
                              ? 'bg-[#242424] border-[#882424] text-[#E5E5E5]'
                              : 'surface-recessed text-[#A3A3A3] hover:border-[#444444] hover:text-[#E5E5E5]'
                          }`}
                        >
                          <input
                            type="radio"
                            name="video_aspect"
                            value={opt.value}
                            checked={selected}
                            onChange={() => setVideoAspect(opt.value)}
                            className="sr-only"
                          />
                          <span
                            className={`inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 bg-[#181818] border rounded-md shrink-0 transition-transform duration-200 group-hover:scale-105 ${
                              selected ? 'border-[#7F1D1D]' : 'border-[#333333]'
                            }`}
                          >
                            <span
                              className={`block border rounded-[2px] transition-colors ${opt.boxClass} ${
                                selected
                                  ? 'border-[#9E3636] bg-[#7F1D1D]/35'
                                  : 'border-[#737373] group-hover:border-[#A3A3A3]'
                              }`}
                            />
                          </span>
                          <span className="min-w-0">
                            <span className="block font-mono text-xs sm:text-sm font-medium tabular-nums">
                              {opt.label}
                            </span>
                            <span className="hidden sm:block text-xs text-[#737373] truncate">
                              {aspectCaption}
                            </span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Source, Concat, Transition */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-5">
                  <div className="space-y-1.5 sm:space-y-2 min-w-0">
                    <label
                      htmlFor="video_source"
                      className="block font-mono text-xs tracking-[0.02em] text-[#A3A3A3]"
                    >
                      {t.generate.source}
                    </label>
                    <div className="relative">
                      <select
                        id="video_source"
                        value={videoSource}
                        onChange={(e) =>
                          setVideoSource(e.target.value as VideoSource)
                        }
                        className="w-full h-9 sm:h-10 appearance-none px-3 sm:px-3.5 pr-8 text-xs sm:text-sm font-mono surface-recessed rounded-lg text-[#E5E5E5] focus:border-[#882424] focus:outline-none truncate"
                      >
                        <option value="pexels">Pexels</option>
                        <option value="pixabay">Pixabay</option>
                        <option value="local">{t.generate.sourceLocalClips}</option>
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#737373]" />
                    </div>
                  </div>

                  <div className="space-y-1.5 sm:space-y-2 min-w-0">
                    <label
                      htmlFor="video_transition_mode"
                      className="block font-mono text-xs tracking-[0.02em] text-[#A3A3A3]"
                    >
                      {t.generate.transition}
                    </label>
                    <div className="relative">
                      <select
                        id="video_transition_mode"
                        value={videoTransitionMode}
                        onChange={(e) =>
                          setVideoTransitionMode(
                            e.target.value as VideoTransitionMode,
                          )
                        }
                        className="w-full h-9 sm:h-10 appearance-none px-3 sm:px-3.5 pr-8 text-xs sm:text-sm font-mono surface-recessed rounded-lg text-[#E5E5E5] focus:border-[#882424] focus:outline-none truncate"
                      >
                        {TRANSITION_MODES.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#737373]" />
                    </div>
                  </div>

                  <div className="col-span-2 sm:col-span-1 space-y-1.5 sm:space-y-2 min-w-0">
                    <span className="block font-mono text-xs tracking-[0.02em] text-[#A3A3A3]">
                      {t.generate.concatMode}
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      {(['random', 'sequential'] as VideoConcatMode[]).map(
                        (mode) => (
                          <button
                            key={mode}
                            type="button"
                            onClick={() => setVideoConcatMode(mode)}
                            className={`h-9 sm:h-10 px-2.5 rounded-lg border font-mono text-xs capitalize tracking-[0.02em] transition-all cursor-pointer ${
                              videoConcatMode === mode
                                ? 'bg-[#242424] border-[#882424] text-[#E5E5E5]'
                                : 'surface-recessed text-[#A3A3A3] hover:text-[#E5E5E5]'
                            }`}
                          >
                            {mode}
                          </button>
                        ),
                      )}
                    </div>
                  </div>
                </div>

                {/* Local Materials Uploader when Local is selected */}
                <AnimatePresence initial={false}>
                  {videoSource === 'local' && (
                    <motion.div
                      initial={{opacity: 0, height: 0}}
                      animate={{opacity: 1, height: 'auto'}}
                      exit={{opacity: 0, height: 0}}
                      transition={{duration: 0.2, ease: [0.16, 1, 0.3, 1]}}
                      className="overflow-hidden"
                    >
                      <div className="p-3 sm:p-4 surface-recessed rounded-lg space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="font-mono text-xs tracking-[0.02em] text-[#E5E5E5]">
                              {t.generate.localClipsTitle(localMaterials.length)}
                            </p>
                            <p className="text-xs text-[#737373]">
                              {t.generate.localClipsHint}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <label className="group btn-tactile inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-mono text-xs tracking-[0.02em] text-[#E5E5E5] cursor-pointer">
                              {uploadingClip ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Upload className="w-3.5 h-3.5 text-[#9E3636] transition-transform duration-200 group-hover:-translate-y-0.5" />
                              )}
                              <span>
                                {uploadingClip ? t.common.uploading : t.generate.uploadClip}
                              </span>
                              <input
                                type="file"
                                accept="video/*,image/*"
                                disabled={uploadingClip}
                                onChange={handleQuickUploadClip}
                                className="sr-only"
                              />
                            </label>
                            <button
                              type="button"
                              onClick={() => onNavigate('/library')}
                              className="font-mono text-xs tracking-[0.02em] text-[#C98585] underline underline-offset-4 cursor-pointer"
                            >
                              {t.generate.openLibrary}
                            </button>
                          </div>
                        </div>

                        {localMaterials.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {localMaterials.map((m, idx) => (
                              <span
                                key={`${m.url}-${idx}`}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#1A1A1A] border border-[#333333] rounded-md font-mono text-[11px] text-[#D4D4D4]"
                              >
                                <span className="truncate max-w-[180px]">
                                  {m.url}
                                </span>
                                <button
                                  type="button"
                                  aria-label="Remove clip"
                                  onClick={() =>
                                    setLocalMaterials((prev) =>
                                      prev.filter((_, i) => i !== idx),
                                    )
                                  }
                                  className="text-[#737373] hover:text-[#B94A4A] cursor-pointer"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Keywords */}
                <div className="space-y-1.5 sm:space-y-2">
                  <label
                    htmlFor="video_terms"
                    className="block font-mono text-xs tracking-[0.02em] text-[#A3A3A3]"
                  >
                    {t.generate.footageKeywords}{' '}
                    <span className="text-[#737373] hidden sm:inline">
                      {t.generate.commaSeparated}
                    </span>
                  </label>
                  <input
                    id="video_terms"
                    type="text"
                    value={videoTerms}
                    onChange={(e) => setVideoTerms(e.target.value)}
                    placeholder={t.generate.keywordsPlaceholder}
                    className="w-full h-9 sm:h-10 px-3.5 text-xs sm:text-sm font-mono surface-recessed rounded-lg text-[#E5E5E5] placeholder:text-[#525252] focus:border-[#882424] focus:outline-none"
                  />
                </div>

                {/* Clip Duration, Video Count, Threads */}
                <div className="grid grid-cols-3 gap-2 sm:gap-5 pt-3 border-t border-[#262626]">
                  <div className="space-y-1.5 sm:space-y-2 min-w-0">
                    <label
                      htmlFor="video_clip_duration"
                      className="block font-mono text-[11px] sm:text-xs tracking-[0.02em] text-[#A3A3A3] truncate"
                    >
                      <span className="sm:hidden">{t.generate.maxSec}</span>
                      <span className="hidden sm:inline">{t.generate.maxSecDesktop}</span>
                    </label>
                    <div className="flex items-center">
                      <button
                        type="button"
                        aria-label="Decrease clip duration"
                        onClick={() =>
                          setVideoClipDuration((n) => clampNumber(n - 1, 1, 15))
                        }
                        className="btn-tactile h-9 sm:h-10 w-7 sm:w-10 flex items-center justify-center rounded-l-lg text-[#A3A3A3] hover:text-[#E5E5E5] cursor-pointer shrink-0"
                      >
                        <Minus className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      </button>
                      <input
                        id="video_clip_duration"
                        type="number"
                        min={1}
                        max={15}
                        value={videoClipDuration}
                        onChange={(e) =>
                          setVideoClipDuration(
                            clampNumber(Number(e.target.value) || 5, 1, 15),
                          )
                        }
                        className="h-9 sm:h-10 w-full min-w-0 text-center font-mono text-xs sm:text-sm tabular-nums bg-[#101010] border-y border-[#303030] text-[#E5E5E5] focus:outline-none"
                      />
                      <button
                        type="button"
                        aria-label="Increase clip duration"
                        onClick={() =>
                          setVideoClipDuration((n) => clampNumber(n + 1, 1, 15))
                        }
                        className="btn-tactile h-9 sm:h-10 w-7 sm:w-10 flex items-center justify-center rounded-r-lg text-[#A3A3A3] hover:text-[#E5E5E5] cursor-pointer shrink-0"
                      >
                        <Plus className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5 sm:space-y-2 min-w-0">
                    <label
                      htmlFor="video_count"
                      className="block font-mono text-[11px] sm:text-xs tracking-[0.02em] text-[#A3A3A3] truncate"
                    >
                      <span className="sm:hidden">{t.generate.videoCount}</span>
                      <span className="hidden sm:inline">{t.generate.videoCountDesktop}</span>
                    </label>
                    <div className="flex items-center">
                      <button
                        type="button"
                        aria-label="Decrease video count"
                        onClick={() =>
                          setVideoCount((n) => clampNumber(n - 1, 1, 5))
                        }
                        className="btn-tactile h-9 sm:h-10 w-7 sm:w-10 flex items-center justify-center rounded-l-lg text-[#A3A3A3] hover:text-[#E5E5E5] cursor-pointer shrink-0"
                      >
                        <Minus className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      </button>
                      <input
                        id="video_count"
                        type="number"
                        min={1}
                        max={5}
                        value={videoCount}
                        onChange={(e) =>
                          setVideoCount(
                            clampNumber(Number(e.target.value) || 1, 1, 5),
                          )
                        }
                        className="h-9 sm:h-10 w-full min-w-0 text-center font-mono text-xs sm:text-sm tabular-nums bg-[#101010] border-y border-[#303030] text-[#E5E5E5] focus:outline-none"
                      />
                      <button
                        type="button"
                        aria-label="Increase video count"
                        onClick={() =>
                          setVideoCount((n) => clampNumber(n + 1, 1, 5))
                        }
                        className="btn-tactile h-9 sm:h-10 w-7 sm:w-10 flex items-center justify-center rounded-r-lg text-[#A3A3A3] hover:text-[#E5E5E5] cursor-pointer shrink-0"
                      >
                        <Plus className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5 sm:space-y-2 min-w-0">
                    <label
                      htmlFor="n_threads"
                      className="block font-mono text-[11px] sm:text-xs tracking-[0.02em] text-[#A3A3A3] truncate"
                    >
                      <span className="sm:hidden">{t.generate.threads}</span>
                      <span className="hidden sm:inline">{t.generate.threadsDesktop}</span>
                    </label>
                    <div className="flex items-center">
                      <button
                        type="button"
                        aria-label="Decrease render threads"
                        onClick={() =>
                          setNThreads((n) => clampNumber(n - 1, 1, 8))
                        }
                        className="btn-tactile h-9 sm:h-10 w-7 sm:w-10 flex items-center justify-center rounded-l-lg text-[#A3A3A3] hover:text-[#E5E5E5] cursor-pointer shrink-0"
                      >
                        <Minus className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      </button>
                      <input
                        id="n_threads"
                        type="number"
                        min={1}
                        max={8}
                        value={nThreads}
                        onChange={(e) =>
                          setNThreads(
                            clampNumber(Number(e.target.value) || 2, 1, 8),
                          )
                        }
                        className="h-9 sm:h-10 w-full min-w-0 text-center font-mono text-xs sm:text-sm tabular-nums bg-[#101010] border-y border-[#303030] text-[#E5E5E5] focus:outline-none"
                      />
                      <button
                        type="button"
                        aria-label="Increase render threads"
                        onClick={() =>
                          setNThreads((n) => clampNumber(n + 1, 1, 8))
                        }
                        className="btn-tactile h-9 sm:h-10 w-7 sm:w-10 flex items-center justify-center rounded-r-lg text-[#A3A3A3] hover:text-[#E5E5E5] cursor-pointer shrink-0"
                      >
                        <Plus className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Tab Panel: Voice & BGM */}
            {activeTab === 'audio' && (
              <motion.div
                key="tab-audio"
                initial={{opacity: 0, y: 6}}
                animate={{opacity: 1, y: 0}}
                exit={{opacity: 0, y: -4}}
                transition={{duration: 0.16, ease: [0.16, 1, 0.3, 1]}}
                className="p-4 sm:p-7 bg-[#141414] space-y-4 sm:space-y-6"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-5">
                  <div className="space-y-1.5 sm:space-y-2">
                    <label
                      htmlFor="tts_server"
                      className="block font-mono text-xs tracking-[0.02em] text-[#A3A3A3]"
                    >
                      {t.generate.ttsProvider}
                    </label>
                    <p
                      id="tts_server"
                      className="w-full h-9 sm:h-10 flex items-center px-2.5 sm:px-3.5 text-xs sm:text-sm surface-recessed rounded-lg text-[#737373]"
                    >
                      {t.generate.ttsHint}
                    </p>
                  </div>

                  <div className="space-y-1 sm:space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="voice_name"
                        className="block font-mono text-xs tracking-[0.02em] text-[#A3A3A3]"
                      >
                        {t.generate.voiceName}
                      </label>
                      <button
                        type="button"
                        onClick={() => setCustomVoiceInput((prev) => !prev)}
                        className="font-mono text-xs text-[#A3A3A3] hover:text-[#E5E5E5] underline underline-offset-4 cursor-pointer shrink-0"
                      >
                        {customVoiceInput ? t.generate.usePresets : t.generate.customId}
                      </button>
                    </div>

                    {customVoiceInput ? (
                      <input
                        id="voice_name"
                        type="text"
                        value={voiceName}
                        onChange={(e) => setVoiceName(e.target.value)}
                        placeholder="e.g. FunAudioLLM/CosyVoice2-0.5B:alex"
                        className="w-full h-9 sm:h-10 px-2.5 sm:px-3.5 text-xs sm:text-sm font-mono surface-recessed rounded-lg text-[#E5E5E5] focus:border-[#882424] focus:outline-none"
                      />
                    ) : (
                      <div className="relative">
                        <select
                          id="voice_name"
                          name="voice_name"
                          value={voiceName}
                          onChange={(e) => setVoiceName(e.target.value)}
                          className="w-full h-9 sm:h-10 appearance-none px-2.5 sm:px-3.5 pr-8 text-xs sm:text-sm surface-recessed rounded-lg text-[#E5E5E5] focus:border-[#882424] focus:outline-none truncate"
                        >
                          {EDGE_TTS_VOICES.map((voice) => (
                            <option key={voice.value} value={voice.value}>
                              {voice.label}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          aria-hidden="true"
                          className="pointer-events-none absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#737373]"
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* Voice Rate & Volume */}
                <div className="grid grid-cols-2 gap-3.5 sm:gap-5 pt-3 border-t border-[#262626]">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between font-mono text-xs">
                      <label
                        htmlFor="voice_rate"
                        className="tracking-[0.02em] text-[#A3A3A3]"
                      >
                        {t.generate.speed}
                      </label>
                      <span className="tabular-nums text-[#E5E5E5]">
                        {voiceRate.toFixed(1)}x
                      </span>
                    </div>
                    <input
                      id="voice_rate"
                      type="range"
                      min={0.5}
                      max={2.0}
                      step={0.1}
                      value={voiceRate}
                      onChange={(e) => setVoiceRate(Number(e.target.value))}
                      className="w-full accent-[#882424] cursor-pointer"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between font-mono text-xs">
                      <label
                        htmlFor="voice_volume"
                        className="tracking-[0.02em] text-[#A3A3A3]"
                      >
                        {t.generate.voiceVol}
                      </label>
                      <span className="tabular-nums text-[#E5E5E5]">
                        {Math.round(voiceVolume * 100)}%
                      </span>
                    </div>
                    <input
                      id="voice_volume"
                      type="range"
                      min={0.2}
                      max={2.0}
                      step={0.1}
                      value={voiceVolume}
                      onChange={(e) => setVoiceVolume(Number(e.target.value))}
                      className="w-full accent-[#882424] cursor-pointer"
                    />
                  </div>
                </div>

                {/* BGM Type & BGM Volume */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-5 pt-3 border-t border-[#262626]">
                  <div className="space-y-2">
                    <span className="block font-mono text-xs tracking-[0.02em] text-[#A3A3A3]">
                      {t.generate.bgmLabel}
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      {(['random', 'custom', 'none'] as BgmType[]).map(
                        (mode) => (
                          <button
                            key={mode}
                            type="button"
                            onClick={() => setBgmType(mode)}
                            className={`h-9 sm:h-10 px-2.5 rounded-lg border font-mono text-xs capitalize tracking-[0.02em] transition-all cursor-pointer ${
                              bgmType === mode
                                ? 'bg-[#242424] border-[#882424] text-[#E5E5E5]'
                                : 'surface-recessed text-[#A3A3A3] hover:text-[#E5E5E5]'
                            }`}
                          >
                            {mode}
                          </button>
                        ),
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between font-mono text-xs">
                      <label
                        htmlFor="bgm_volume"
                        className="tracking-[0.02em] text-[#A3A3A3]"
                      >
                        {t.generate.bgmVolume}
                      </label>
                      <span className="tabular-nums text-[#E5E5E5]">
                        {Math.round(bgmVolume * 100)}%
                      </span>
                    </div>
                    <input
                      id="bgm_volume"
                      type="range"
                      min={0}
                      max={1.0}
                      step={0.05}
                      disabled={bgmType === 'none'}
                      value={bgmVolume}
                      onChange={(e) => setBgmVolume(Number(e.target.value))}
                      className="w-full accent-[#882424] disabled:opacity-40 cursor-pointer"
                    />
                  </div>
                </div>

                {/* Custom BGM File Selector */}
                <AnimatePresence initial={false}>
                  {bgmType === 'custom' && (
                    <motion.div
                      initial={{opacity: 0, height: 0}}
                      animate={{opacity: 1, height: 'auto'}}
                      exit={{opacity: 0, height: 0}}
                      transition={{duration: 0.2, ease: [0.16, 1, 0.3, 1]}}
                      className="overflow-hidden"
                    >
                      <div className="space-y-2 pt-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <label
                            htmlFor="bgm_file"
                            className="block font-mono text-xs tracking-[0.02em] text-[#A3A3A3]"
                          >
                            {t.generate.customBgmFile}
                          </label>
                          <button
                            type="button"
                            onClick={() => onNavigate('/library')}
                            className="font-mono text-xs text-[#C98585] underline underline-offset-4 cursor-pointer"
                          >
                            {t.generate.browseLibrary}
                          </button>
                        </div>
                        {serverBgms.length > 0 ? (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="relative">
                              <select
                                aria-label="Select server BGM"
                                value={bgmFile}
                                onChange={(e) => setBgmFile(e.target.value)}
                                className="w-full h-9.5 sm:h-10 appearance-none px-3 sm:px-3.5 pr-8 text-xs sm:text-sm font-mono surface-recessed rounded-lg text-[#E5E5E5] focus:border-[#882424] focus:outline-none truncate"
                              >
                                <option value="">{t.generate.chooseServerTrack}</option>
                                {serverBgms.map((b) => {
                                  const val = b.file || b.name;
                                  return (
                                    <option key={val} value={val}>
                                      {b.name}
                                    </option>
                                  );
                                })}
                              </select>
                              <ChevronDown className="pointer-events-none absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#737373]" />
                            </div>
                            <input
                              id="bgm_file"
                              type="text"
                              value={bgmFile}
                              onChange={(e) => setBgmFile(e.target.value)}
                              placeholder={t.generate.orEnterPath}
                              className="h-9.5 sm:h-10 px-3 sm:px-3.5 text-xs sm:text-sm font-mono surface-recessed rounded-lg text-[#E5E5E5] focus:border-[#882424] focus:outline-none"
                            />
                          </div>
                        ) : (
                          <input
                            id="bgm_file"
                            type="text"
                            value={bgmFile}
                            onChange={(e) => setBgmFile(e.target.value)}
                            placeholder="e.g. resource/songs/output.mp3"
                            className="w-full h-9.5 sm:h-10 px-3 sm:px-3.5 text-xs sm:text-sm font-mono surface-recessed rounded-lg text-[#E5E5E5] focus:border-[#882424] focus:outline-none"
                          />
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}

            {/* Tab Panel: Subtitles & Style */}
            {activeTab === 'subtitle' && generationMode !== 'audio' && (
              <motion.div
                key="tab-subtitle"
                initial={{opacity: 0, y: 6}}
                animate={{opacity: 1, y: 0}}
                exit={{opacity: 0, y: -4}}
                transition={{duration: 0.16, ease: [0.16, 1, 0.3, 1]}}
                className="p-4 sm:p-7 bg-[#141414] space-y-4 sm:space-y-6"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-5">
                  <div className="space-y-2">
                    <span className="block font-mono text-xs tracking-[0.02em] text-[#A3A3A3]">
                      {t.generate.burnedSubtitles}
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={subtitleEnabled}
                      onClick={() => setSubtitleEnabled((prev) => !prev)}
                      className={`h-9.5 sm:h-10 w-full px-3.5 flex items-center justify-between rounded-lg border transition-all cursor-pointer ${
                        subtitleEnabled
                          ? 'bg-[#242424] border-[#7F1D1D] text-[#E5E5E5]'
                          : 'surface-recessed text-[#A3A3A3]'
                      }`}
                    >
                      <span className="font-mono text-xs tracking-[0.02em]">
                        {subtitleEnabled ? t.generate.enabled : t.generate.disabled}
                      </span>
                      <span
                        className={`w-8 sm:w-9 h-4.5 sm:h-5 p-0.5 flex items-center rounded-md border transition-colors ${
                          subtitleEnabled
                            ? 'bg-[#7F1D1D] border-[#9E3636] justify-end'
                            : 'bg-[#181818] border-[#333333] justify-start'
                        }`}
                      >
                        <span className="w-3 sm:w-3.5 h-3 sm:h-3.5 bg-[#E5E5E5] rounded-sm" />
                      </span>
                    </button>
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="font_name"
                      className="block font-mono text-xs tracking-[0.02em] text-[#A3A3A3]"
                    >
                      {t.generate.subtitleFont}
                    </label>
                    <input
                      id="font_name"
                      type="text"
                      list="mpt-fonts"
                      disabled={!subtitleEnabled}
                      value={fontName}
                      onChange={(e) => setFontName(e.target.value)}
                      placeholder="STHeitiMedium.ttc"
                      className="w-full h-9.5 sm:h-10 px-3 sm:px-3.5 text-xs sm:text-sm font-mono surface-recessed rounded-lg text-[#E5E5E5] disabled:opacity-40 focus:border-[#882424] focus:outline-none"
                    />
                    <datalist id="mpt-fonts">
                      {BUNDLED_FONTS.map((f) => (
                        <option key={f} value={f} />
                      ))}
                    </datalist>
                  </div>
                </div>

                {/* Position & Custom Position % */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-5 pt-3 border-t border-[#262626]">
                  <div className="space-y-2">
                    <span className="block font-mono text-xs tracking-[0.02em] text-[#A3A3A3]">
                      {t.generate.subtitlePosition}
                    </span>
                    <div className="grid grid-cols-4 gap-1.5">
                      {(
                        ['top', 'center', 'bottom', 'custom'] as SubtitlePosition[]
                      ).map((pos) => (
                        <button
                          key={pos}
                          type="button"
                          disabled={!subtitleEnabled}
                          onClick={() => setSubtitlePosition(pos)}
                          className={`h-9.5 sm:h-10 px-1.5 sm:px-2.5 rounded-lg border font-mono text-xs capitalize tracking-[0.02em] transition-all disabled:opacity-40 cursor-pointer ${
                            subtitlePosition === pos
                              ? 'bg-[#242424] border-[#882424] text-[#E5E5E5]'
                              : 'surface-recessed text-[#A3A3A3] hover:text-[#E5E5E5]'
                          }`}
                        >
                          {pos}
                        </button>
                      ))}
                    </div>
                  </div>

                  {subtitlePosition === 'custom' ? (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between font-mono text-xs">
                        <label
                          htmlFor="custom_position"
                          className="tracking-[0.02em] text-[#A3A3A3]"
                        >
                          {t.generate.verticalOffset}
                        </label>
                        <span className="tabular-nums text-[#E5E5E5]">
                          {customPosition}%
                        </span>
                      </div>
                      <input
                        id="custom_position"
                        type="range"
                        min={5}
                        max={95}
                        step={1}
                        disabled={!subtitleEnabled}
                        value={customPosition}
                        onChange={(e) =>
                          setCustomPosition(Number(e.target.value))
                        }
                        className="w-full accent-[#882424] disabled:opacity-40 cursor-pointer"
                      />
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between font-mono text-xs">
                        <label
                          htmlFor="font_size"
                          className="tracking-[0.02em] text-[#A3A3A3]"
                        >
                          {t.generate.subtitleSize}
                        </label>
                        <span className="tabular-nums text-[#E5E5E5]">
                          {fontSize}px
                        </span>
                      </div>
                      <input
                        id="font_size"
                        type="range"
                        min={30}
                        max={100}
                        step={2}
                        disabled={!subtitleEnabled}
                        value={fontSize}
                        onChange={(e) => setFontSize(Number(e.target.value))}
                        className="w-full accent-[#882424] disabled:opacity-40 cursor-pointer"
                      />
                    </div>
                  )}
                </div>

                {/* Colors & Stroke */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-5 pt-3 border-t border-[#262626]">
                  <div className="space-y-2 min-w-0">
                    <label
                      htmlFor="text_fore_color"
                      className="block font-mono text-xs tracking-[0.02em] text-[#A3A3A3]"
                    >
                      {t.generate.textColor}
                    </label>
                    <div className="flex items-center gap-2 surface-recessed rounded-lg px-2.5 h-9.5 sm:h-10">
                      <input
                        id="text_fore_color"
                        type="color"
                        disabled={!subtitleEnabled}
                        value={textForeColor}
                        onChange={(e) => setTextForeColor(e.target.value)}
                        className="w-5 h-5 sm:w-6 sm:h-6 bg-transparent border-0 cursor-pointer disabled:opacity-40 shrink-0"
                      />
                      <input
                        type="text"
                        aria-label="Text color hex"
                        disabled={!subtitleEnabled}
                        value={textForeColor}
                        onChange={(e) => setTextForeColor(e.target.value)}
                        className="w-full min-w-0 bg-transparent font-mono text-xs text-[#E5E5E5] focus:outline-none disabled:opacity-40"
                      />
                    </div>
                  </div>

                  <div className="space-y-2 min-w-0">
                    <label
                      htmlFor="stroke_color"
                      className="block font-mono text-xs tracking-[0.02em] text-[#A3A3A3]"
                    >
                      {t.generate.outlineColor}
                    </label>
                    <div className="flex items-center gap-2 surface-recessed rounded-lg px-2.5 h-9.5 sm:h-10">
                      <input
                        id="stroke_color"
                        type="color"
                        disabled={!subtitleEnabled}
                        value={strokeColor}
                        onChange={(e) => setStrokeColor(e.target.value)}
                        className="w-5 h-5 sm:w-6 sm:h-6 bg-transparent border-0 cursor-pointer disabled:opacity-40 shrink-0"
                      />
                      <input
                        type="text"
                        aria-label="Outline color hex"
                        disabled={!subtitleEnabled}
                        value={strokeColor}
                        onChange={(e) => setStrokeColor(e.target.value)}
                        className="w-full min-w-0 bg-transparent font-mono text-xs text-[#E5E5E5] focus:outline-none disabled:opacity-40"
                      />
                    </div>
                  </div>

                  <div className="col-span-2 sm:col-span-1 space-y-2">
                    <div className="flex items-center justify-between font-mono text-xs">
                      <label
                        htmlFor="stroke_width"
                        className="tracking-[0.02em] text-[#A3A3A3]"
                      >
                        {t.generate.strokeWidth}
                      </label>
                      <span className="tabular-nums text-[#E5E5E5]">
                        {strokeWidth.toFixed(1)}
                      </span>
                    </div>
                    <input
                      id="stroke_width"
                      type="range"
                      min={0}
                      max={5}
                      step={0.5}
                      disabled={!subtitleEnabled}
                      value={strokeWidth}
                      onChange={(e) => setStrokeWidth(Number(e.target.value))}
                      className="w-full accent-[#882424] disabled:opacity-40 cursor-pointer"
                    />
                  </div>
                </div>
              </motion.div>
            )}
            </AnimatePresence>
          </div>

          {/* Inline Error Message */}
          <AnimatePresence initial={false}>
            {errorMessage && (
              <motion.div
                initial={{opacity: 0, y: -6}}
                animate={{opacity: 1, y: 0}}
                exit={{opacity: 0, y: -6}}
                transition={{duration: 0.2, ease: [0.16, 1, 0.3, 1]}}
                role="alert"
                className="mx-4 sm:mx-7 my-4 sm:my-5 p-3.5 sm:p-4 bg-[#7F1D1D]/20 border border-[#7F1D1D] rounded-lg flex items-start gap-3"
              >
                <AlertCircle className="w-4 h-4 text-[#B94A4A] shrink-0 mt-0.5" />
                <div className="text-xs sm:text-sm text-[#E5E5E5] space-y-1.5 min-w-0">
                  <p className="font-mono text-xs tracking-[0.02em] text-[#C98585]">
                    {t.generate.requestFailed}
                  </p>
                  <p className="text-xs sm:text-sm leading-relaxed text-[#E5E5E5] break-words">
                    {errorMessage}
                  </p>
                  {isConnectionError && (
                    <button
                      type="button"
                      onClick={() => onNavigate('/settings')}
                      className="font-mono text-xs tracking-[0.02em] text-[#C98585] underline underline-offset-4 hover:text-white cursor-pointer"
                    >
                      {t.generate.openConnectionSettings}
                    </button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Submit Footer */}
          <div className="px-4 sm:px-7 py-3.5 sm:py-4.5 bg-[#151515] border-t border-[#2C2C2C] flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
            <div className="font-mono text-[11px] sm:text-xs text-[#737373] flex items-center justify-center sm:justify-start gap-2 truncate">
              <span className="truncate">{activeEndpointLabel}</span>
              <span aria-hidden="true" className="hidden sm:inline">
                ·
              </span>
              <span className="hidden sm:inline">{t.generate.ctrlEnterHint}</span>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="btn-oxblood w-full sm:w-auto min-h-[42px] sm:min-h-[44px] inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-2.5 rounded-lg font-mono text-xs sm:text-sm font-medium tracking-[0.02em] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <img
                  src={STUDIO_ICONS.generate}
                  alt=""
                  aria-hidden="true"
                  className="w-4 h-4 object-contain shrink-0"
                />
              )}
              {submitting
                ? t.common.submitting
                : generationMode === 'audio'
                  ? t.generate.submitAudio
                  : generationMode === 'subtitle'
                    ? t.generate.submitSubtitle
                    : t.generate.submitVideo}
            </button>
          </div>
        </form>

        {/* Right Column: Flat Precision Live Spec Preview (Collapsible on mobile, sticky on desktop) */}
        <aside
          aria-label={t.generate.previewTitle}
          className="lg:sticky lg:top-6 surface-3d surface-3d-hover rounded-xl overflow-hidden"
        >
          <button
            type="button"
            onClick={() => setMobilePreviewOpen((prev) => !prev)}
            aria-expanded={mobilePreviewOpen}
            className="w-full px-4 py-3 border-b border-[#2C2C2C] bg-[#161616] flex items-center justify-between gap-2.5 lg:pointer-events-none cursor-pointer lg:cursor-default"
          >
            <span className="font-mono text-xs tracking-[0.02em] text-[#A3A3A3] truncate">
              {t.generate.previewTitle}
            </span>
            <span className="inline-flex items-center gap-2 font-mono text-xs tabular-nums text-[#E5E5E5] shrink-0">
              <span className="capitalize">
                {generationMode === 'video'
                  ? `${videoAspect} · ~${estimatedDurationSec}s`
                  : generationMode}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-[#A3A3A3] transition-transform duration-200 lg:hidden ${
                  mobilePreviewOpen ? 'rotate-180' : ''
                }`}
              />
            </span>
          </button>

          <div
            className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] lg:!grid-rows-[1fr] lg:!opacity-100 ${
              mobilePreviewOpen
                ? 'grid-rows-[1fr] opacity-100'
                : 'grid-rows-[0fr] opacity-0'
            }`}
          >
            <div className="overflow-hidden">
            {/* Precision Monitor Preview Stage */}
            <div className="p-4 sm:p-6 bg-[#101010] border-b border-[#2C2C2C] flex items-center justify-center min-h-[176px] sm:min-h-[240px] preview-stage-3d">
              <div
                className={`preview-card-3d relative rounded-lg border border-[#3A3A3A] bg-[#191919] flex items-center justify-center p-3.5 transition-all duration-200 ${previewFrameDimensions}`}
              >
                <p className="text-xs text-center text-[#A3A3A3] line-clamp-3 break-words leading-relaxed">
                  {videoSubject.trim() ||
                    (videoScript.trim()
                      ? videoScript.trim().slice(0, 72)
                      : t.generate.subjectPreview)}
                </p>
                {subtitleEnabled && generationMode !== 'audio' && (
                  <div
                    style={subtitleStyle}
                    className="absolute left-2 right-2 text-center font-semibold leading-tight pointer-events-none"
                  >
                    {t.generate.sampleCaption}
                  </div>
                )}
              </div>
            </div>

            {/* Spec Table */}
            <dl className="divide-y divide-[#262626] text-xs font-mono tracking-[0.02em]">
            <div className="px-4 py-3 flex items-center justify-between gap-2">
              <dt className="text-[#737373]">
                {t.generate.specPipeline}
              </dt>
              <dd className="text-[#E5E5E5] capitalize">{generationMode}</dd>
            </div>
            {generationMode === 'video' && (
              <>
                <div className="px-4 py-3 flex items-center justify-between gap-2">
                  <dt className="text-[#737373]">
                    {t.generate.specEstDuration}
                  </dt>
                  <dd className="tabular-nums text-[#E5E5E5]">
                    ~{estimatedDurationSec}s ({videoCount}x)
                  </dd>
                </div>
                <div className="px-4 py-3 flex items-center justify-between gap-2">
                  <dt className="text-[#737373]">
                    {t.generate.specTransition}
                  </dt>
                  <dd className="text-[#E5E5E5]">
                    {videoTransitionMode} · {videoConcatMode}
                  </dd>
                </div>
                <div className="px-4 py-3 flex items-center justify-between gap-2">
                  <dt className="text-[#737373]">
                    {t.generate.specSource}
                  </dt>
                  <dd className="text-[#E5E5E5] capitalize">{videoSource}</dd>
                </div>
              </>
            )}
            <div className="px-4 py-3 flex items-center justify-between gap-2">
              <dt className="text-[#737373]">
                {t.generate.specVoice}
              </dt>
              <dd
                className="text-[#E5E5E5] truncate max-w-[165px]"
                title={voiceName}
              >
                {voiceName.replace(/Neural$/, '')} ({voiceRate.toFixed(1)}x)
              </dd>
            </div>
            <div className="px-4 py-3 flex items-center justify-between gap-2">
              <dt className="text-[#737373]">
                {t.generate.specBgm}
              </dt>
              <dd className="tabular-nums text-[#E5E5E5] capitalize">
                {bgmType} ({Math.round(bgmVolume * 100)}%)
              </dd>
            </div>
            {generationMode !== 'audio' && (
              <div className="px-4 py-3 flex items-center justify-between gap-2">
                <dt className="text-[#737373]">
                  {t.generate.specSubtitles}
                </dt>
                <dd className="tabular-nums text-[#E5E5E5] capitalize">
                  {subtitleEnabled
                    ? `${
                        subtitlePosition === 'custom'
                          ? `${customPosition}%`
                          : subtitlePosition
                      } · ${fontSize}px`
                    : t.generate.off}
                </dd>
              </div>
            )}
            </dl>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
