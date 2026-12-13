export type VideoAspect = '9:16' | '16:9' | '1:1';

export type BgmType = 'random' | 'custom' | 'none';

export type VideoSource = 'pexels' | 'pixabay' | 'local';

export type VideoConcatMode = 'random' | 'sequential';

export type VideoTransitionMode =
  | 'None'
  | 'Shuffle'
  | 'FadeIn'
  | 'FadeOut'
  | 'SlideIn'
  | 'SlideOut';

export type SubtitlePosition = 'bottom' | 'center' | 'top' | 'custom';

export type GenerationMode = 'video' | 'audio' | 'subtitle';

export enum TaskState {
  PROCESSING = 4,
  DONE = 1,
  FAILED = -1,
}

export interface MaterialInfo {
  provider?: string;
  url: string;
  duration?: number;
}

export interface CreateVideoRequest {
  video_subject: string;
  video_aspect: VideoAspect;
  video_language?: string;
  video_script?: string;
  video_terms?: string;
  video_concat_mode?: VideoConcatMode;
  video_transition_mode?: VideoTransitionMode;
  video_clip_duration?: number;
  video_count?: number;
  video_source?: VideoSource;
  video_materials?: MaterialInfo[];
  paragraph_number?: number;
  n_threads?: number;
  voice_name?: string;
  voice_rate?: number;
  voice_volume?: number;
  bgm_type?: BgmType;
  bgm_file?: string;
  bgm_volume?: number;
  subtitle_enabled?: boolean;
  subtitle_position?: SubtitlePosition;
  custom_position?: number;
  font_name?: string;
  text_fore_color?: string;
  text_background_color?: boolean | string;
  font_size?: number;
  stroke_color?: string;
  stroke_width?: number;
}

export interface GenerateScriptRequest {
  video_subject: string;
  video_language?: string;
  paragraph_number?: number;
}

export interface GenerateScriptData {
  video_script: string;
  video_terms?: string | string[];
}

export interface GenerateTermsRequest {
  video_subject: string;
  video_script: string;
  amount?: number;
}

export interface GenerateTermsData {
  video_terms: string[] | string;
}

export interface AudioOnlyRequest {
  video_script: string;
  voice_name?: string;
  voice_rate?: number;
  voice_volume?: number;
  bgm_type?: BgmType;
  bgm_file?: string;
  bgm_volume?: number;
  video_language?: string;
}

export interface SubtitleOnlyRequest {
  video_script: string;
  video_language?: string;
  voice_name?: string;
  voice_rate?: number;
  voice_volume?: number;
}

export interface BgmItem {
  name: string;
  size?: number;
  file?: string;
}

export interface ApiResponse<T> {
  status: number;
  data: T;
  message?: string;
}

export interface CreateVideoData {
  task_id: string;
}

export interface MptTask {
  task_id: string;
  state: number;
  progress: number;
  videos: string[];
  combined_videos?: string[];
  audio_file?: string;
  subtitle_path?: string;
  video_subject?: string;
  created_time?: string | number;
  error?: string;
  failed_stage?: string;
  params?: Partial<CreateVideoRequest>;
  video_aspect?: VideoAspect;
  video_language?: string;
  video_script?: string;
  voice_name?: string;
}

export interface TaskListData {
  tasks: MptTask[];
  total: number;
  page: number;
  page_size: number;
}

export interface TaskDetailData extends MptTask {}

export interface MptSettings {
  baseUrl: string;
  apiKey: string;
  useProxy: boolean;
}

export interface VoiceOption {
  value: string;
  label: string;
  locale: string;
}

export type BackendConnectionStatus =
  | {status: 'checking'}
  | {status: 'connected'; latencyMs: number}
  | {status: 'offline'; message: string};

export interface ToastNotice {
  id: string;
  variant: 'success' | 'error' | 'info';
  title: string;
  message: string;
  taskId?: string;
}

export interface CloneDraft extends Partial<CreateVideoRequest> {
  video_subject: string;
}
