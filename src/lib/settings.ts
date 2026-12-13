import {MptSettings} from '../types/mpt';

const SETTINGS_STORAGE_KEY = 'mpt_studio_settings_v1';
const LAST_TASK_STORAGE_KEY = 'mpt_studio_last_task_id';

export const DEFAULT_SETTINGS: MptSettings = {
  baseUrl: 'http://localhost:8080',
  apiKey: '',
  useProxy: true,
};

export function loadSettings(): MptSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) {
      return {...DEFAULT_SETTINGS};
    }
    const parsed = JSON.parse(raw) as Partial<MptSettings>;
    return {
      baseUrl:
        typeof parsed.baseUrl === 'string' && parsed.baseUrl.trim()
          ? parsed.baseUrl.trim().replace(/\/+$/, '')
          : DEFAULT_SETTINGS.baseUrl,
      apiKey: typeof parsed.apiKey === 'string' ? parsed.apiKey : '',
      useProxy:
        typeof parsed.useProxy === 'boolean'
          ? parsed.useProxy
          : DEFAULT_SETTINGS.useProxy,
    };
  } catch {
    return {...DEFAULT_SETTINGS};
  }
}

export function saveSettings(settings: MptSettings): MptSettings {
  const normalized: MptSettings = {
    baseUrl:
      settings.baseUrl.trim().replace(/\/+$/, '') || DEFAULT_SETTINGS.baseUrl,
    apiKey: settings.apiKey.trim(),
    useProxy: settings.useProxy,
  };
  window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(normalized));
  return normalized;
}

export function saveLastCreatedTaskId(taskId: string): void {
  try {
    window.localStorage.setItem(LAST_TASK_STORAGE_KEY, taskId);
  } catch {
    // Ignore storage quota issues
  }
}

export function loadLastCreatedTaskId(): string | null {
  try {
    return window.localStorage.getItem(LAST_TASK_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function clearLastCreatedTaskId(): void {
  try {
    window.localStorage.removeItem(LAST_TASK_STORAGE_KEY);
  } catch {
    // Ignore storage issues
  }
}
