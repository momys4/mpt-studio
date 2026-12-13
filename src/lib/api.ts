import {
  ApiResponse,
  AudioOnlyRequest,
  BgmItem,
  CreateVideoData,
  CreateVideoRequest,
  GenerateScriptData,
  GenerateScriptRequest,
  GenerateTermsData,
  GenerateTermsRequest,
  MptSettings,
  SubtitleOnlyRequest,
  TaskDetailData,
  TaskListData,
} from '../types/mpt';
import {loadSettings} from './settings';

export class MptApiError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = 'MptApiError';
    this.status = status;
  }
}

function getBasePrefix(settings: MptSettings): string {
  if (settings.useProxy) {
    return '/mpt';
  }
  return settings.baseUrl.replace(/\/+$/, '') || 'http://localhost:8080';
}

function buildHeaders(
  settings: MptSettings,
  includeJsonContentType = false,
): Record<string, string> {
  const headers: Record<string, string> = {};
  if (includeJsonContentType) {
    headers['Content-Type'] = 'application/json';
  }
  const apiKey = settings.apiKey.trim();
  if (apiKey) {
    headers['x-api-key'] = apiKey;
  }
  return headers;
}

export function rewriteMediaUrl(
  rawUrl: string,
  settings: MptSettings = loadSettings(),
): string {
  if (!rawUrl) {
    return '';
  }

  const trimmed = rawUrl.trim();
  const prefix = getBasePrefix(settings);

  if (settings.useProxy) {
    if (trimmed.startsWith('/mpt/')) {
      return trimmed;
    }
    if (trimmed.startsWith('/')) {
      return `/mpt${trimmed}`;
    }
    try {
      const parsed = new URL(trimmed);
      return `/mpt${parsed.pathname}${parsed.search}${parsed.hash}`;
    } catch {
      return `/mpt/${trimmed.replace(/^\/+/, '')}`;
    }
  }

  if (trimmed.startsWith('/')) {
    return `${prefix}${trimmed}`;
  }
  try {
    const parsed = new URL(trimmed);
    if (
      parsed.hostname === '0.0.0.0' ||
      parsed.hostname === '127.0.0.1' ||
      parsed.hostname === 'localhost'
    ) {
      return `${prefix}${parsed.pathname}${parsed.search}${parsed.hash}`;
    }
    return trimmed;
  } catch {
    return `${prefix}/${trimmed.replace(/^\/+/, '')}`;
  }
}

async function requestJson<T>(
  endpointPath: string,
  options: RequestInit = {},
  settings: MptSettings = loadSettings(),
): Promise<ApiResponse<T>> {
  const prefix = getBasePrefix(settings);
  const url = `${prefix}${endpointPath}`;
  const isFormData =
    typeof FormData !== 'undefined' && options.body instanceof FormData;
  const hasJsonBody = options.body !== undefined && !isFormData;

  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      headers: {
        Accept: 'application/json',
        ...buildHeaders(settings, hasJsonBody),
        ...(options.headers as Record<string, string> | undefined),
      },
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    throw new MptApiError(
      'Unable to reach the MoneyPrinterTurbo backend. Verify the local server is running and check Settings.',
    );
  }

  const contentType = response.headers.get('content-type') || '';
  let parsed: ApiResponse<T> | null = null;

  if (contentType.includes('application/json')) {
    try {
      parsed = (await response.json()) as ApiResponse<T>;
    } catch {
      parsed = null;
    }
  } else {
    const text = await response.text().catch(() => '');
    try {
      parsed = JSON.parse(text) as ApiResponse<T>;
    } catch {
      if (!response.ok) {
        throw new MptApiError(
          response.status === 502 || response.status === 504
            ? `Backend proxy error (${response.status}). Ensure MoneyPrinterTurbo is running at ${settings.baseUrl}.`
            : text.trim() || `Request failed with HTTP ${response.status}`,
          response.status,
        );
      }
    }
  }

  if (!response.ok) {
    throw new MptApiError(
      parsed?.message || `Request failed with HTTP ${response.status}`,
      parsed?.status ?? response.status,
    );
  }

  if (parsed && typeof parsed.status === 'number' && parsed.status >= 400) {
    throw new MptApiError(
      parsed.message || `API returned status ${parsed.status}`,
      parsed.status,
    );
  }

  if (!parsed) {
    throw new MptApiError(
      'Unexpected empty response from MPT backend.',
      response.status,
    );
  }

  return parsed;
}

export async function createVideoTask(
  payload: CreateVideoRequest,
): Promise<ApiResponse<CreateVideoData>> {
  return requestJson<CreateVideoData>('/api/v1/videos', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function createAudioTask(
  payload: AudioOnlyRequest,
): Promise<ApiResponse<CreateVideoData>> {
  return requestJson<CreateVideoData>('/api/v1/audio', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function createSubtitleTask(
  payload: SubtitleOnlyRequest,
): Promise<ApiResponse<CreateVideoData>> {
  return requestJson<CreateVideoData>('/api/v1/subtitle', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function generateScript(
  payload: GenerateScriptRequest,
): Promise<ApiResponse<GenerateScriptData>> {
  return requestJson<GenerateScriptData>('/api/v1/scripts', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function generateTerms(
  payload: GenerateTermsRequest,
): Promise<ApiResponse<GenerateTermsData>> {
  return requestJson<GenerateTermsData>('/api/v1/terms', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function listMusics(
  signal?: AbortSignal,
): Promise<ApiResponse<{files: BgmItem[]} | BgmItem[]>> {
  return requestJson<{files: BgmItem[]} | BgmItem[]>('/api/v1/musics', {
    method: 'GET',
    signal,
  });
}

export async function uploadMusic(
  file: File,
): Promise<ApiResponse<{file: string}>> {
  const formData = new FormData();
  formData.append('file', file);
  return requestJson<{file: string}>('/api/v1/musics', {
    method: 'POST',
    body: formData,
  });
}

export async function uploadLocalMaterial(
  file: File,
): Promise<ApiResponse<{url?: string; file?: string; path?: string}>> {
  const formData = new FormData();
  formData.append('file', file);
  return requestJson<{url?: string; file?: string; path?: string}>(
    '/api/v1/video_materials',
    {
      method: 'POST',
      body: formData,
    },
  );
}

export async function listTasks(
  page = 1,
  pageSize = 20,
  signal?: AbortSignal,
): Promise<ApiResponse<TaskListData>> {
  return requestJson<TaskListData>(
    `/api/v1/tasks?page=${page}&page_size=${pageSize}`,
    {method: 'GET', signal},
  );
}

export async function getTaskDetail(
  taskId: string,
  signal?: AbortSignal,
): Promise<ApiResponse<TaskDetailData>> {
  return requestJson<TaskDetailData>(
    `/api/v1/tasks/${encodeURIComponent(taskId)}`,
    {method: 'GET', signal},
  );
}

export async function deleteTask(taskId: string): Promise<ApiResponse<unknown>> {
  return requestJson<unknown>(`/api/v1/tasks/${encodeURIComponent(taskId)}`, {
    method: 'DELETE',
  });
}

export async function pingBackend(
  settings: MptSettings = loadSettings(),
  signal?: AbortSignal,
): Promise<{ok: boolean; latencyMs: number; body: string}> {
  const prefix = getBasePrefix(settings);
  const startedAt = performance.now();

  let response: Response;
  try {
    response = await fetch(`${prefix}/ping`, {
      method: 'GET',
      headers: buildHeaders(settings, false),
      signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    throw new MptApiError(
      `Connection failed. Ensure MoneyPrinterTurbo is reachable at ${settings.baseUrl}.`,
    );
  }

  const latencyMs = Math.round(performance.now() - startedAt);
  const text = (await response.text()).trim();
  const isPong =
    response.ok && (text.toLowerCase() === 'pong' || text === '"pong"');

  if (isPong) {
    return {ok: true, latencyMs, body: text};
  }

  // Some MPT builds do not mount the /ping route; fall back to a cheap
  // API call that every version exposes.
  if (response.ok || response.status === 404 || response.status === 405) {
    try {
      const fallback = await fetch(
        `${prefix}/api/v1/tasks?page=1&page_size=1`,
        {
          method: 'GET',
          headers: buildHeaders(settings, false),
          signal,
        },
      );
      const fallbackText = (await fallback.text()).trim();
      if (fallback.ok) {
        const parsed = JSON.parse(fallbackText) as {status?: number};
        if (typeof parsed.status === 'number' && parsed.status < 400) {
          return {
            ok: true,
            latencyMs: Math.round(performance.now() - startedAt),
            body: 'pong (via /api/v1/tasks)',
          };
        }
      }
      throw new MptApiError(
        `Ping failed with HTTP ${fallback.status}${fallbackText ? `: ${fallbackText.slice(0, 80)}` : ''}`,
        fallback.status,
      );
    } catch (err) {
      if (err instanceof MptApiError) {
        throw err;
      }
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw err;
      }
      throw new MptApiError(
        `Connection failed. Ensure MoneyPrinterTurbo is reachable at ${settings.baseUrl}.`,
      );
    }
  }

  throw new MptApiError(
    response.status === 502 || response.status === 504
      ? `Proxy could not connect to ${settings.baseUrl} (HTTP ${response.status}).`
      : `Ping failed with HTTP ${response.status}${text ? `: ${text}` : ''}`,
    response.status,
  );
}
