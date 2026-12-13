export type UiLanguage = 'en' | 'id' | 'tl' | 'zh' | 'ru' | 'ja' | 'ko' | 'es';

export interface LanguageOption {
  code: UiLanguage;
  shortLabel: string;
  nativeLabel: string;
}

export const UI_LANGUAGES: LanguageOption[] = [
  {code: 'en', shortLabel: 'EN', nativeLabel: 'English'},
  {code: 'id', shortLabel: 'ID', nativeLabel: 'Indonesia'},
  {code: 'tl', shortLabel: 'TL', nativeLabel: 'Filipino'},
  {code: 'zh', shortLabel: 'ZH', nativeLabel: '中文'},
  {code: 'ru', shortLabel: 'RU', nativeLabel: 'Русский'},
  {code: 'ja', shortLabel: 'JA', nativeLabel: '日本語'},
  {code: 'ko', shortLabel: 'KO', nativeLabel: '한국어'},
  {code: 'es', shortLabel: 'ES', nativeLabel: 'Español'},
];

export interface Translations {
  common: {
    dark: string;
    light: string;
    theme: string;
    language: string;
    online: string;
    offline: string;
    check: string;
    backendOnline: string;
    checking: string;
    optional: string;
    cancel: string;
    confirm: string;
    retry: string;
    previous: string;
    next: string;
    pageOf: (page: number, total: number) => string;
    pageShort: (page: number, total: number) => string;
    uploading: string;
    submitting: string;
  };
  nav: {
    generate: string;
    history: string;
    library: string;
    settings: string;
  };
  toast: {
    renderComplete: string;
    renderFailed: string;
    viewInHistory: string;
    dismiss: string;
  };
  generate: {
    eyebrow: string;
    title: string;
    subtitle: string;
    modeVideo: string;
    modeVideoMobile: string;
    modeAudio: string;
    modeAudioMobile: string;
    modeSubtitle: string;
    modeSubtitleMobile: string;
    clonedNotice: string;
    quickPresets: string;
    presetShorts: string;
    presetShortsMobile: string;
    presetYoutube: string;
    presetYoutubeMobile: string;
    presetSquare: string;
    presetSquareMobile: string;
    videoSubject: string;
    subjectPlaceholder: string;
    language: string;
    languagePlaceholder: string;
    paragraphs: string;
    videoScript: string;
    aiScript: string;
    keywords: string;
    chars: string;
    scriptPlaceholder: string;
    tabVideo: string;
    tabVideoMobile: string;
    tabAudio: string;
    tabAudioMobile: string;
    tabSubtitle: string;
    videoAspect: string;
    aspectPortrait: string;
    aspectLandscape: string;
    aspectSquare: string;
    source: string;
    sourceLocalClips: string;
    transition: string;
    concatMode: string;
    localClipsTitle: (count: number) => string;
    localClipsHint: string;
    uploadClip: string;
    openLibrary: string;
    footageKeywords: string;
    commaSeparated: string;
    keywordsPlaceholder: string;
    maxSec: string;
    maxSecDesktop: string;
    videoCount: string;
    videoCountDesktop: string;
    threads: string;
    threadsDesktop: string;
    ttsProvider: string;
    ttsHint: string;
    voiceName: string;
    usePresets: string;
    customId: string;
    speed: string;
    voiceVol: string;
    bgmLabel: string;
    bgmVolume: string;
    customBgmFile: string;
    browseLibrary: string;
    chooseServerTrack: string;
    orEnterPath: string;
    burnedSubtitles: string;
    enabled: string;
    disabled: string;
    subtitleFont: string;
    subtitlePosition: string;
    verticalOffset: string;
    subtitleSize: string;
    textColor: string;
    outlineColor: string;
    strokeWidth: string;
    requestFailed: string;
    openConnectionSettings: string;
    ctrlEnterHint: string;
    submitVideo: string;
    submitAudio: string;
    submitSubtitle: string;
    previewTitle: string;
    subjectPreview: string;
    sampleCaption: string;
    specPipeline: string;
    specEstDuration: string;
    specTransition: string;
    specSource: string;
    specVoice: string;
    specBgm: string;
    specSubtitles: string;
    off: string;
    errSubjectRequired: string;
    errScriptRequiredAudio: string;
    errScriptRequiredSubtitle: string;
    errEnterSubjectFirst: string;
    errWriteScriptFirst: string;
    noticeAiScript: string;
    noticeKeywords: string;
    noticeUploadedClip: (name: string) => string;
  };
  history: {
    eyebrow: string;
    title: string;
    totalTasks: (count: number) => string;
    refresh: string;
    newVideo: string;
    searchPlaceholder: string;
    filterAll: string;
    filterProcessing: string;
    filterActiveMobile: string;
    filterDone: string;
    filterFailed: string;
    clearFailed: (count: number) => string;
    clearing: string;
    unableToLoad: string;
    checkSettings: string;
    emptyTitle: string;
    emptyDesc: string;
    createFirst: string;
    noMatch: string;
    resetFilters: string;
    untitledTask: string;
    processing: string;
    done: string;
    failed: string;
    queued: string;
    newBadge: string;
    clone: string;
    delete: string;
    deleting: string;
    pollingEvery2s: string;
    renderComplete: string;
    renderTerminated: string;
    stage: string;
    clip: (n: number) => string;
    download: string;
    audioTrack: string;
    downloadAudio: string;
    subtitleOutput: string;
    downloadSrt: string;
    noOutputsReturned: string;
  };
  library: {
    eyebrow: string;
    title: string;
    subtitle: string;
    serverBgmTitle: string;
    uploadBgm: string;
    noBgmTitle: string;
    noBgmHint: string;
    useBgm: string;
    localClipsTitle: string;
    uploadClips: string;
    noClipsTitle: string;
    noClipsHint: string;
    clipsStaged: (count: number) => string;
    attachAll: string;
  };
  settings: {
    eyebrow: string;
    title: string;
    subtitle: string;
    appearanceTitle: string;
    appearanceDesc: string;
    themeLabel: string;
    darkMode: string;
    lightMode: string;
    languageLabel: string;
    statusLabel: string;
    pinging: string;
    connected: string;
    disconnected: string;
    testConnection: string;
    baseUrlLabel: string;
    baseUrlHint: string;
    apiKeyLabel: string;
    apiKeyPlaceholder: string;
    proxyTitle: string;
    proxyDesc: string;
    proxyOn: string;
    proxyDirect: string;
    savedNotice: string;
    resetDefaults: string;
    saveSettings: string;
  };
}

const en: Translations = {
  common: {
    dark: 'Dark',
    light: 'Light',
    theme: 'Theme',
    language: 'Language',
    online: 'Online',
    offline: 'Offline',
    check: 'Check',
    backendOnline: 'Backend Online',
    checking: 'Checking...',
    optional: '(Optional)',
    cancel: 'Cancel',
    confirm: 'Confirm',
    retry: 'Retry',
    previous: 'Previous',
    next: 'Next',
    pageOf: (p, t) => `Page ${p} of ${t}`,
    pageShort: (p, t) => `Page ${p} / ${t}`,
    uploading: 'Uploading...',
    submitting: 'Submitting...',
  },
  nav: {
    generate: 'Generate',
    history: 'History',
    library: 'Library',
    settings: 'Settings',
  },
  toast: {
    renderComplete: 'Render Complete',
    renderFailed: 'Render Failed',
    viewInHistory: 'View in History',
    dismiss: 'Dismiss notification',
  },
  generate: {
    eyebrow: 'MoneyPrinterTurbo Studio',
    title: 'Generate Content',
    subtitle:
      'Write or auto-generate a script, customize footage, voice, and subtitles, then render locally.',
    modeVideo: 'Full Video',
    modeVideoMobile: 'Full Video',
    modeAudio: 'Audio Only',
    modeAudioMobile: 'Audio',
    modeSubtitle: 'Subtitles',
    modeSubtitleMobile: 'Subtitles',
    clonedNotice:
      'Loaded parameters from History or Library. Adjust and submit when ready.',
    quickPresets: 'Quick Presets',
    presetShorts: 'Shorts / Reels',
    presetShortsMobile: 'Shorts 9:16',
    presetYoutube: 'YouTube Explainer',
    presetYoutubeMobile: 'YouTube 16:9',
    presetSquare: 'Square Promo',
    presetSquareMobile: 'Square 1:1',
    videoSubject: 'Video Subject',
    subjectPlaceholder: 'e.g. Why deep-sea hydrothermal vents sustain life',
    language: 'Language',
    languagePlaceholder: 'Auto (en, zh...)',
    paragraphs: 'Paragraphs',
    videoScript: 'Video Script',
    aiScript: 'AI Script',
    keywords: 'Keywords',
    chars: 'chars',
    scriptPlaceholder:
      "Write narration script or tap 'AI Script' to draft automatically.",
    tabVideo: 'Video & Clips',
    tabVideoMobile: 'Video',
    tabAudio: 'Voice & BGM',
    tabAudioMobile: 'Voice',
    tabSubtitle: 'Subtitles',
    videoAspect: 'Video Aspect',
    aspectPortrait: 'Portrait / Shorts',
    aspectLandscape: 'Landscape / 16:9',
    aspectSquare: 'Square / Feed',
    source: 'Source',
    sourceLocalClips: 'Local Clips',
    transition: 'Transition',
    concatMode: 'Concat Mode',
    localClipsTitle: (c) => `Local Video / Image Clips (${c})`,
    localClipsHint:
      'Upload clips directly or manage your staged assets in Library.',
    uploadClip: 'Upload Clip',
    openLibrary: 'Open Library',
    footageKeywords: 'Footage Keywords',
    commaSeparated: '(Comma-separated)',
    keywordsPlaceholder: 'ocean, hydrothermal vent, deep sea',
    maxSec: 'Max Sec',
    maxSecDesktop: 'Clip Max Sec (1-15)',
    videoCount: 'Count',
    videoCountDesktop: 'Video Count (1-5)',
    threads: 'Threads',
    threadsDesktop: 'Render Threads (1-8)',
    ttsProvider: 'TTS Provider',
    ttsHint: 'Configured in MoneyPrinterTurbo config.toml (backend restart required)',
    voiceName: 'Voice Name',
    usePresets: 'Use Presets',
    customId: 'Custom ID',
    speed: 'Speed',
    voiceVol: 'Voice Vol',
    bgmLabel: 'Background Music (BGM)',
    bgmVolume: 'BGM Volume',
    customBgmFile: 'Custom BGM File',
    browseLibrary: 'Browse Library',
    chooseServerTrack: '-- Choose server track --',
    orEnterPath: 'Or enter path/filename',
    burnedSubtitles: 'Burned-in Subtitles',
    enabled: 'Enabled',
    disabled: 'Disabled',
    subtitleFont: 'Subtitle Font File',
    subtitlePosition: 'Subtitle Position',
    verticalOffset: 'Vertical Offset',
    subtitleSize: 'Subtitle Size',
    textColor: 'Text Color',
    outlineColor: 'Outline Color',
    strokeWidth: 'Stroke Width',
    requestFailed: 'Request Failed',
    openConnectionSettings: 'Open Connection Settings',
    ctrlEnterHint: 'Ctrl+Enter to submit',
    submitVideo: 'Generate Video',
    submitAudio: 'Generate Audio',
    submitSubtitle: 'Generate Subtitles',
    previewTitle: 'Render Spec Preview',
    subjectPreview: 'Subject preview',
    sampleCaption: 'Sample Caption',
    specPipeline: 'Pipeline',
    specEstDuration: 'Est. Duration',
    specTransition: 'Transition',
    specSource: 'Source',
    specVoice: 'Voice',
    specBgm: 'BGM',
    specSubtitles: 'Subtitles',
    off: 'Off',
    errSubjectRequired: 'Video subject is required.',
    errScriptRequiredAudio:
      'A narration script is required for Audio Only mode.',
    errScriptRequiredSubtitle:
      'A narration script is required for Subtitles Only mode.',
    errEnterSubjectFirst:
      'Enter a Video Subject first so the AI can write a script.',
    errWriteScriptFirst:
      'Write or generate a Video Script first to extract keywords.',
    noticeAiScript: 'AI generated script and search keywords.',
    noticeKeywords: 'Extracted footage search keywords from your script.',
    noticeUploadedClip: (name) => `Uploaded local clip: ${name}`,
  },
  history: {
    eyebrow: 'Render Queue',
    title: 'Task History',
    totalTasks: (c) => `${c} total tasks`,
    refresh: 'Refresh',
    newVideo: 'New Video',
    searchPlaceholder: 'Search subject or task ID...',
    filterAll: 'All',
    filterProcessing: 'Processing',
    filterActiveMobile: 'Active',
    filterDone: 'Done',
    filterFailed: 'Failed',
    clearFailed: (c) => `Clear Failed (${c})`,
    clearing: 'Clearing...',
    unableToLoad: 'Unable to Load Tasks',
    checkSettings: 'Check Settings',
    emptyTitle: 'No Video Tasks Yet',
    emptyDesc:
      'Your MoneyPrinterTurbo render queue is empty. Dispatch a video generation task to track progress and download outputs here.',
    createFirst: 'Create First Video',
    noMatch: 'No tasks match your current search or status filter.',
    resetFilters: 'Reset Filters',
    untitledTask: 'Untitled Video Task',
    processing: 'Processing',
    done: 'Done',
    failed: 'Failed',
    queued: 'Queued',
    newBadge: 'New',
    clone: 'Clone',
    delete: 'Delete',
    deleting: 'Deleting...',
    pollingEvery2s: 'Polling every 2s',
    renderComplete: 'Render complete',
    renderTerminated: 'Render terminated',
    stage: 'Stage',
    clip: (n) => `Clip ${n}`,
    download: 'Download',
    audioTrack: 'Audio Track',
    downloadAudio: 'Download Audio',
    subtitleOutput: 'Subtitle Output',
    downloadSrt: 'Download SRT',
    noOutputsReturned: 'Task completed, but no output media URLs were returned.',
  },
  library: {
    eyebrow: 'Media Resources',
    title: 'BGM & Asset Library',
    subtitle:
      'Browse server background music, upload custom audio tracks, and stage local video or image clips.',
    serverBgmTitle: 'Server BGM Tracks',
    uploadBgm: 'Upload BGM',
    noBgmTitle: 'No BGM files returned by server.',
    noBgmHint: 'Upload an MP3, WAV, or M4A track above to add custom music.',
    useBgm: 'Use BGM',
    localClipsTitle: 'Local Clips',
    uploadClips: 'Upload Clips',
    noClipsTitle: 'No local clips staged yet.',
    noClipsHint:
      'Upload MP4, MOV, JPG, or PNG files to use your own footage instead of stock Pexels/Pixabay clips.',
    clipsStaged: (c) => `${c} local clip(s) staged`,
    attachAll: 'Attach All to Generate',
  },
  settings: {
    eyebrow: 'Backend Configuration',
    title: 'Settings',
    subtitle:
      'Configure your local MoneyPrinterTurbo server address, API key, and dev proxy routing.',
    appearanceTitle: 'Appearance & Language',
    appearanceDesc:
      'Switch between dark or light studio theme and choose the interface language.',
    themeLabel: 'Studio Theme',
    darkMode: 'Dark Mode',
    lightMode: 'Light Mode',
    languageLabel: 'Interface Language',
    statusLabel: 'Status:',
    pinging: 'Pinging /ping...',
    connected: 'Connected',
    disconnected: 'Disconnected',
    testConnection: 'Test Connection',
    baseUrlLabel: 'MPT Base URL',
    baseUrlHint: 'Stored locally in your browser. Default:',
    apiKeyLabel: 'MPT API Key',
    apiKeyPlaceholder: 'Sent via x-api-key request header',
    proxyTitle: 'Route Requests via Dev Proxy (/mpt)',
    proxyDesc:
      'Recommended for local MoneyPrinterTurbo instances that reject browser CORS requests via /mpt proxy.',
    proxyOn: 'Proxy On',
    proxyDirect: 'Direct',
    savedNotice: 'Settings saved to localStorage and connection re-tested.',
    resetDefaults: 'Reset Defaults',
    saveSettings: 'Save Settings',
  },
};

const id: Translations = {
  common: {
    dark: 'Gelap',
    light: 'Terang',
    theme: 'Tema',
    language: 'Bahasa',
    online: 'Online',
    offline: 'Offline',
    check: 'Cek',
    backendOnline: 'Server Online',
    checking: 'Memeriksa...',
    optional: '(Opsional)',
    cancel: 'Batal',
    confirm: 'Konfirmasi',
    retry: 'Coba Lagi',
    previous: 'Sebelumnya',
    next: 'Berikutnya',
    pageOf: (p, t) => `Halaman ${p} dari ${t}`,
    pageShort: (p, t) => `Hal ${p} / ${t}`,
    uploading: 'Mengunggah...',
    submitting: 'Mengirim...',
  },
  nav: {
    generate: 'Buat Video',
    history: 'Riwayat',
    library: 'Pustaka',
    settings: 'Setelan',
  },
  toast: {
    renderComplete: 'Render Selesai',
    renderFailed: 'Render Gagal',
    viewInHistory: 'Lihat di Riwayat',
    dismiss: 'Tutup notifikasi',
  },
  generate: {
    eyebrow: 'MoneyPrinterTurbo Studio',
    title: 'Buat Konten',
    subtitle:
      'Tulis atau buat skrip otomatis dengan AI, atur klip, suara, dan subtitle, lalu render secara lokal.',
    modeVideo: 'Video Penuh',
    modeVideoMobile: 'Video',
    modeAudio: 'Audio Saja',
    modeAudioMobile: 'Audio',
    modeSubtitle: 'Subtitle',
    modeSubtitleMobile: 'Subtitle',
    clonedNotice:
      'Parameter dimuat dari Riwayat atau Pustaka. Sesuaikan lalu kirim jika sudah siap.',
    quickPresets: 'Preset Cepat',
    presetShorts: 'Shorts / Reels',
    presetShortsMobile: 'Shorts 9:16',
    presetYoutube: 'YouTube Penjelasan',
    presetYoutubeMobile: 'YouTube 16:9',
    presetSquare: 'Promo Persegi',
    presetSquareMobile: 'Square 1:1',
    videoSubject: 'Topik Video',
    subjectPlaceholder: 'cth. Mengapa ekosistem laut dalam dapat bertahan hidup',
    language: 'Bahasa',
    languagePlaceholder: 'Otomatis (id, en...)',
    paragraphs: 'Paragraf',
    videoScript: 'Skrip Video',
    aiScript: 'Skrip AI',
    keywords: 'Kata Kunci',
    chars: 'karakter',
    scriptPlaceholder:
      "Tulis skrip narasi atau klik 'Skrip AI' untuk membuat otomatis.",
    tabVideo: 'Video & Klip',
    tabVideoMobile: 'Video',
    tabAudio: 'Suara & BGM',
    tabAudioMobile: 'Suara',
    tabSubtitle: 'Subtitle',
    videoAspect: 'Rasio Video',
    aspectPortrait: 'Potret / Shorts',
    aspectLandscape: 'Lanskap / 16:9',
    aspectSquare: 'Persegi / Feed',
    source: 'Sumber',
    sourceLocalClips: 'Klip Lokal',
    transition: 'Transisi',
    concatMode: 'Mode Gabung',
    localClipsTitle: (c) => `Klip Video / Gambar Lokal (${c})`,
    localClipsHint:
      'Unggah klip langsung atau kelola aset tersimpan di halaman Pustaka.',
    uploadClip: 'Unggah Klip',
    openLibrary: 'Buka Pustaka',
    footageKeywords: 'Kata Kunci Klip',
    commaSeparated: '(Pisahkan dengan koma)',
    keywordsPlaceholder: 'laut, terumbu karang, alam',
    maxSec: 'Maks Dtk',
    maxSecDesktop: 'Maks Detik Klip (1-15)',
    videoCount: 'Jumlah',
    videoCountDesktop: 'Jumlah Video (1-5)',
    threads: 'Thread',
    threadsDesktop: 'Thread Render (1-8)',
    ttsProvider: 'Penyedia TTS',
    ttsHint: 'Diatur di config.toml MoneyPrinterTurbo (perlu restart backend)',
    voiceName: 'Nama Suara',
    usePresets: 'Pakai Preset',
    customId: 'ID Kustom',
    speed: 'Kecepatan',
    voiceVol: 'Vol Suara',
    bgmLabel: 'Musik Latar (BGM)',
    bgmVolume: 'Volume BGM',
    customBgmFile: 'File BGM Kustom',
    browseLibrary: 'Pilih dari Pustaka',
    chooseServerTrack: '-- Pilih trek server --',
    orEnterPath: 'Atau ketik path/nama file',
    burnedSubtitles: 'Subtitle Permanen',
    enabled: 'Aktif',
    disabled: 'Nonaktif',
    subtitleFont: 'File Font Subtitle',
    subtitlePosition: 'Posisi Subtitle',
    verticalOffset: 'Posisi Vertikal',
    subtitleSize: 'Ukuran Subtitle',
    textColor: 'Warna Teks',
    outlineColor: 'Warna Garis Luar',
    strokeWidth: 'Tebal Garis',
    requestFailed: 'Permintaan Gagal',
    openConnectionSettings: 'Buka Setelan Koneksi',
    ctrlEnterHint: 'Ctrl+Enter untuk kirim',
    submitVideo: 'Buat Video',
    submitAudio: 'Buat Audio',
    submitSubtitle: 'Buat Subtitle',
    previewTitle: 'Pratinjau Spesifikasi',
    subjectPreview: 'Pratinjau topik',
    sampleCaption: 'Contoh Teks',
    specPipeline: 'Pipeline',
    specEstDuration: 'Est. Durasi',
    specTransition: 'Transisi',
    specSource: 'Sumber',
    specVoice: 'Suara',
    specBgm: 'BGM',
    specSubtitles: 'Subtitle',
    off: 'Mati',
    errSubjectRequired: 'Topik video wajib diisi.',
    errScriptRequiredAudio: 'Skrip narasi wajib diisi untuk mode Audio Saja.',
    errScriptRequiredSubtitle: 'Skrip narasi wajib diisi untuk mode Subtitle.',
    errEnterSubjectFirst:
      'Masukkan Topik Video terlebih dahulu agar AI bisa menulis skrip.',
    errWriteScriptFirst:
      'Tulis atau buat Skrip Video terlebih dahulu untuk mengekstrak kata kunci.',
    noticeAiScript: 'AI berhasil membuat skrip dan kata kunci.',
    noticeKeywords: 'Kata kunci video berhasil diekstrak dari skrip.',
    noticeUploadedClip: (name) => `Klip lokal diunggah: ${name}`,
  },
  history: {
    eyebrow: 'Antrean Render',
    title: 'Riwayat Tugas',
    totalTasks: (c) => `${c} total tugas`,
    refresh: 'Segarkan',
    newVideo: 'Video Baru',
    searchPlaceholder: 'Cari topik atau ID tugas...',
    filterAll: 'Semua',
    filterProcessing: 'Proses',
    filterActiveMobile: 'Aktif',
    filterDone: 'Selesai',
    filterFailed: 'Gagal',
    clearFailed: (c) => `Hapus Gagal (${c})`,
    clearing: 'Menghapus...',
    unableToLoad: 'Gagal Memuat Tugas',
    checkSettings: 'Cek Setelan',
    emptyTitle: 'Belum Ada Tugas Video',
    emptyDesc:
      'Antrean render MoneyPrinterTurbo masih kosong. Buat tugas video baru untuk memantau progres dan mengunduh hasilnya di sini.',
    createFirst: 'Buat Video Pertama',
    noMatch: 'Tidak ada tugas yang cocok dengan pencarian atau filter ini.',
    resetFilters: 'Reset Filter',
    untitledTask: 'Tugas Video Tanpa Judul',
    processing: 'Memproses',
    done: 'Selesai',
    failed: 'Gagal',
    queued: 'Antre',
    newBadge: 'Baru',
    clone: 'Duplikat',
    delete: 'Hapus',
    deleting: 'Menghapus...',
    pollingEvery2s: 'Memantau tiap 2d',
    renderComplete: 'Render selesai',
    renderTerminated: 'Render dihentikan',
    stage: 'Tahap',
    clip: (n) => `Klip ${n}`,
    download: 'Unduh',
    audioTrack: 'Trek Audio',
    downloadAudio: 'Unduh Audio',
    subtitleOutput: 'Output Subtitle',
    downloadSrt: 'Unduh SRT',
    noOutputsReturned:
      'Tugas selesai, tetapi tidak ada URL media yang dikembalikan.',
  },
  library: {
    eyebrow: 'Sumber Media',
    title: 'Pustaka BGM & Aset',
    subtitle:
      'Jelajahi musik latar server, unggah audio kustom, dan simpan klip video atau gambar lokal.',
    serverBgmTitle: 'Daftar BGM Server',
    uploadBgm: 'Unggah BGM',
    noBgmTitle: 'Tidak ada file BGM dari server.',
    noBgmHint: 'Unggah file MP3, WAV, atau M4A di atas untuk menambah musik.',
    useBgm: 'Pakai BGM',
    localClipsTitle: 'Klip Lokal',
    uploadClips: 'Unggah Klip',
    noClipsTitle: 'Belum ada klip lokal tersimpan.',
    noClipsHint:
      'Unggah file MP4, MOV, JPG, atau PNG untuk memakai rekaman sendiri.',
    clipsStaged: (c) => `${c} klip lokal tersimpan`,
    attachAll: 'Lampirkan ke Buat Video',
  },
  settings: {
    eyebrow: 'Konfigurasi Backend',
    title: 'Setelan',
    subtitle:
      'Atur alamat server MoneyPrinterTurbo lokal, API key, serta routing proxy.',
    appearanceTitle: 'Tampilan & Bahasa',
    appearanceDesc:
      'Ubah tema studio gelap atau terang serta pilih bahasa antarmuka.',
    themeLabel: 'Tema Studio',
    darkMode: 'Mode Gelap',
    lightMode: 'Mode Terang',
    languageLabel: 'Bahasa Antarmuka',
    statusLabel: 'Status:',
    pinging: 'Memeriksa /ping...',
    connected: 'Terhubung',
    disconnected: 'Terputus',
    testConnection: 'Uji Koneksi',
    baseUrlLabel: 'URL Dasar MPT',
    baseUrlHint: 'Disimpan lokal di browser Anda. Bawaan:',
    apiKeyLabel: 'API Key MPT',
    apiKeyPlaceholder: 'Dikirim lewat header x-api-key',
    proxyTitle: 'Rutekan lewat Dev Proxy (/mpt)',
    proxyDesc:
      'Disarankan untuk server MoneyPrinterTurbo lokal agar terhindar dari blokir CORS browser.',
    proxyOn: 'Proxy Aktif',
    proxyDirect: 'Langsung',
    savedNotice: 'Setelan disimpan dan koneksi diuji ulang.',
    resetDefaults: 'Reset Bawaan',
    saveSettings: 'Simpan Setelan',
  },
};

const tl: Translations = {
  common: {
    dark: 'Madilim',
    light: 'Maliwanag',
    theme: 'Tema',
    language: 'Wika',
    online: 'Online',
    offline: 'Offline',
    check: 'Suriin',
    backendOnline: 'Server Online',
    checking: 'Sinusuri...',
    optional: '(Opsyonal)',
    cancel: 'Kanselahin',
    confirm: 'Kumpirmahin',
    retry: 'Subukan Uli',
    previous: 'Nakaraan',
    next: 'Susunod',
    pageOf: (p, t) => `Pahina ${p} ng ${t}`,
    pageShort: (p, t) => `Pahina ${p} / ${t}`,
    uploading: 'Ina-upload...',
    submitting: 'Ipinapadala...',
  },
  nav: {
    generate: 'Gumawa',
    history: 'Kasaysayan',
    library: 'Aklatan',
    settings: 'Mga Setting',
  },
  toast: {
    renderComplete: 'Tapos na ang Render',
    renderFailed: 'Nabigo ang Render',
    viewInHistory: 'Tingnan sa Kasaysayan',
    dismiss: 'Isara ang abiso',
  },
  generate: {
    eyebrow: 'MoneyPrinterTurbo Studio',
    title: 'Gumawa ng Nilalaman',
    subtitle:
      'Sumulat o bumuo ng script gamit ang AI, ayusin ang video, boses, at subtitle, at i-render nang lokal.',
    modeVideo: 'Buong Video',
    modeVideoMobile: 'Video',
    modeAudio: 'Audio Lang',
    modeAudioMobile: 'Audio',
    modeSubtitle: 'Mga Subtitle',
    modeSubtitleMobile: 'Subtitle',
    clonedNotice:
      'Na-load ang mga parameter mula sa Kasaysayan o Aklatan. I-adjust at ipadala kapag handa na.',
    quickPresets: 'Mabilisang Preset',
    presetShorts: 'Shorts / Reels',
    presetShortsMobile: 'Shorts 9:16',
    presetYoutube: 'YouTube Explainer',
    presetYoutubeMobile: 'YouTube 16:9',
    presetSquare: 'Square Promo',
    presetSquareMobile: 'Square 1:1',
    videoSubject: 'Paksa ng Video',
    subjectPlaceholder: 'hal. Bakit mahalaga ang mga karagatan sa planeta',
    language: 'Wika',
    languagePlaceholder: 'Auto (tl, en...)',
    paragraphs: 'Talata',
    videoScript: 'Script ng Video',
    aiScript: 'AI Script',
    keywords: 'Keywords',
    chars: 'titik',
    scriptPlaceholder:
      "Isulat ang script o pindutin ang 'AI Script' para awtomatikong gumawa.",
    tabVideo: 'Video at Clips',
    tabVideoMobile: 'Video',
    tabAudio: 'Boses at BGM',
    tabAudioMobile: 'Boses',
    tabSubtitle: 'Mga Subtitle',
    videoAspect: 'Sukat ng Video',
    aspectPortrait: 'Patayo / Shorts',
    aspectLandscape: 'Pahiga / 16:9',
    aspectSquare: 'Parisukat / Feed',
    source: 'Pinagmulan',
    sourceLocalClips: 'Lokal na Clips',
    transition: 'Transisyon',
    concatMode: 'Paraan ng Pagdugtong',
    localClipsTitle: (c) => `Mga Lokal na Video / Larawan (${c})`,
    localClipsHint:
      'Mag-upload ng clips nang direkta o pamahalaan ang iyong mga file sa Aklatan.',
    uploadClip: 'Mag-upload ng Clip',
    openLibrary: 'Buksan ang Aklatan',
    footageKeywords: 'Mga Keyword sa Video',
    commaSeparated: '(Pinaghihiwalay ng kuwit)',
    keywordsPlaceholder: 'karagatan, kalikasan, lungsod',
    maxSec: 'Max Seg',
    maxSecDesktop: 'Max Segundo ng Clip (1-15)',
    videoCount: 'Bilang',
    videoCountDesktop: 'Bilang ng Video (1-5)',
    threads: 'Threads',
    threadsDesktop: 'Render Threads (1-8)',
    ttsProvider: 'Tagabigay ng TTS',
    ttsHint: 'Nasa config.toml ng MoneyPrinterTurbo (kailangan i-restart ang backend)',
    voiceName: 'Pangalan ng Boses',
    usePresets: 'Gamitin ang Preset',
    customId: 'Custom ID',
    speed: 'Bilis',
    voiceVol: 'Lakas ng Boses',
    bgmLabel: 'Background Music (BGM)',
    bgmVolume: 'Lakas ng BGM',
    customBgmFile: 'Custom na File ng BGM',
    browseLibrary: 'Tingnan sa Aklatan',
    chooseServerTrack: '-- Pumili ng track sa server --',
    orEnterPath: 'O ilagay ang path/filename',
    burnedSubtitles: 'Nakadikit na Subtitle',
    enabled: 'Naka-on',
    disabled: 'Naka-off',
    subtitleFont: 'File ng Font ng Subtitle',
    subtitlePosition: 'Posisyon ng Subtitle',
    verticalOffset: 'Taas / Baba',
    subtitleSize: 'Laki ng Subtitle',
    textColor: 'Kulay ng Teksto',
    outlineColor: 'Kulay ng Balangkas',
    strokeWidth: 'Kapal ng Linya',
    requestFailed: 'Nabigo ang Kahilingan',
    openConnectionSettings: 'Buksan ang Mga Setting',
    ctrlEnterHint: 'Ctrl+Enter para ipadala',
    submitVideo: 'Gumawa',
    submitAudio: 'Gumawa ng Audio',
    submitSubtitle: 'Gumawa ng Subtitle',
    previewTitle: 'Preview ng Render',
    subjectPreview: 'Preview ng paksa',
    sampleCaption: 'Halimbawang Teksto',
    specPipeline: 'Pipeline',
    specEstDuration: 'Tantyang Haba',
    specTransition: 'Transisyon',
    specSource: 'Pinagmulan',
    specVoice: 'Boses',
    specBgm: 'BGM',
    specSubtitles: 'Subtitle',
    off: 'Naka-off',
    errSubjectRequired: 'Kinakailangan ang paksa ng video.',
    errScriptRequiredAudio: 'Kinakailangan ang script para sa Audio Lang.',
    errScriptRequiredSubtitle:
      'Kinakailangan ang script para sa Mga Subtitle.',
    errEnterSubjectFirst:
      'Ilagay muna ang Paksa ng Video upang makagawa ang AI ng script.',
    errWriteScriptFirst:
      'Sumulat o gumawa muna ng Script upang makuha ang mga keyword.',
    noticeAiScript: 'Gumawa ang AI ng script at mga keyword.',
    noticeKeywords: 'Nakuha ang mga keyword mula sa iyong script.',
    noticeUploadedClip: (name) => `Na-upload ang lokal na clip: ${name}`,
  },
  history: {
    eyebrow: 'Pila ng Render',
    title: 'Kasaysayan ng Gawain',
    totalTasks: (c) => `${c} kabuuang gawain`,
    refresh: 'I-refresh',
    newVideo: 'Bagong Video',
    searchPlaceholder: 'Maghanap ng paksa o task ID...',
    filterAll: 'Lahat',
    filterProcessing: 'Pinoproseso',
    filterActiveMobile: 'Aktibo',
    filterDone: 'Tapos',
    filterFailed: 'Nabigo',
    clearFailed: (c) => `Burahin ang Nabigo (${c})`,
    clearing: 'Binubura...',
    unableToLoad: 'Hindi Ma-load ang mga Gawain',
    checkSettings: 'Suriin ang Settings',
    emptyTitle: 'Wala Pang Gawain sa Video',
    emptyDesc:
      'Walang laman ang pila ng render. Gumawa ng bagong gawain upang subaybayan ang progreso at i-download dito.',
    createFirst: 'Gumawa ng Unang Video',
    noMatch: 'Walang gawain na tumutugma sa iyong paghahanap o filter.',
    resetFilters: 'I-reset ang Filter',
    untitledTask: 'Walang Pamagat na Gawain',
    processing: 'Pinoproseso',
    done: 'Tapos na',
    failed: 'Nabigo',
    queued: 'Nakapila',
    newBadge: 'Bago',
    clone: 'I-clone',
    delete: 'Burahin',
    deleting: 'Binubura...',
    pollingEvery2s: 'Sinusuri bawat 2s',
    renderComplete: 'Tapos na ang render',
    renderTerminated: 'Nahinto ang render',
    stage: 'Yugto',
    clip: (n) => `Clip ${n}`,
    download: 'I-download',
    audioTrack: 'Audio Track',
    downloadAudio: 'I-download ang Audio',
    subtitleOutput: 'Output ng Subtitle',
    downloadSrt: 'I-download ang SRT',
    noOutputsReturned: 'Tapos na, ngunit walang ibinalik na media URL.',
  },
  library: {
    eyebrow: 'Mga Yaman ng Media',
    title: 'Aklatan ng BGM at Asset',
    subtitle:
      'Mag-browse ng background music sa server, mag-upload ng audio, at maghanda ng mga lokal na clip.',
    serverBgmTitle: 'Mga Track ng BGM sa Server',
    uploadBgm: 'Mag-upload ng BGM',
    noBgmTitle: 'Walang file ng BGM mula sa server.',
    noBgmHint: 'Mag-upload ng MP3, WAV, o M4A track sa itaas.',
    useBgm: 'Gamitin ang BGM',
    localClipsTitle: 'Lokal na Clips',
    uploadClips: 'Mag-upload ng Clips',
    noClipsTitle: 'Wala pang lokal na clips.',
    noClipsHint:
      'Mag-upload ng MP4, MOV, JPG, o PNG na file para sa sarili mong footage.',
    clipsStaged: (c) => `${c} lokal na clip ang nakahanda`,
    attachAll: 'Ilakip Lahat sa Paggawa',
  },
  settings: {
    eyebrow: 'Konpigurasyon ng Backend',
    title: 'Mga Setting',
    subtitle:
      'I-configure ang iyong lokal na MoneyPrinterTurbo server, API key, at dev proxy.',
    appearanceTitle: 'Hitsura at Wika',
    appearanceDesc:
      'Lumipat sa madilim o maliwanag na tema at piliin ang wika ng interface.',
    themeLabel: 'Tema ng Studio',
    darkMode: 'Madilim na Tema',
    lightMode: 'Maliwanag na Tema',
    languageLabel: 'Wika ng Interface',
    statusLabel: 'Katayuan:',
    pinging: 'Tinitingnan /ping...',
    connected: 'Konektado',
    disconnected: 'Hindi konektado',
    testConnection: 'Subukan ang Koneksyon',
    baseUrlLabel: 'MPT Base URL',
    baseUrlHint: 'Naka-save nang lokal sa iyong browser. Default:',
    apiKeyLabel: 'MPT API Key',
    apiKeyPlaceholder: 'Ipinapadala gamit ang header na x-api-key',
    proxyTitle: 'Idaan sa Dev Proxy (/mpt)',
    proxyDesc:
      'Inirerekomenda para sa mga lokal na server upang maiwasan ang error sa CORS ng browser.',
    proxyOn: 'Naka-on ang Proxy',
    proxyDirect: 'Direkta',
    savedNotice: 'Na-save ang mga setting at nasubukan uli ang koneksyon.',
    resetDefaults: 'Ibalik sa Default',
    saveSettings: 'I-save ang Settings',
  },
};

const zh: Translations = {
  common: {
    dark: '深色',
    light: '浅色',
    theme: '主题',
    language: '语言',
    online: '在线',
    offline: '离线',
    check: '检测',
    backendOnline: '后端在线',
    checking: '检测中...',
    optional: '(可选)',
    cancel: '取消',
    confirm: '确认',
    retry: '重试',
    previous: '上一页',
    next: '下一页',
    pageOf: (p, t) => `第 ${p} / ${t} 页`,
    pageShort: (p, t) => `${p} / ${t}`,
    uploading: '上传中...',
    submitting: '提交中...',
  },
  nav: {
    generate: '生成',
    history: '历史',
    library: '素材库',
    settings: '设置',
  },
  toast: {
    renderComplete: '渲染完成',
    renderFailed: '渲染失败',
    viewInHistory: '在历史中查看',
    dismiss: '关闭通知',
  },
  generate: {
    eyebrow: 'MoneyPrinterTurbo 工作室',
    title: '生成内容',
    subtitle: '编写或 AI 自动生成文案，配置画面、配音和字幕后在本地渲染。',
    modeVideo: '完整视频',
    modeVideoMobile: '完整视频',
    modeAudio: '仅音频',
    modeAudioMobile: '音频',
    modeSubtitle: '仅字幕',
    modeSubtitleMobile: '字幕',
    clonedNotice: '已从历史或素材库载入参数，调整后即可提交。',
    quickPresets: '快速预设',
    presetShorts: '短视频 / Reels',
    presetShortsMobile: '竖屏 9:16',
    presetYoutube: '横屏解说',
    presetYoutubeMobile: '横屏 16:9',
    presetSquare: '方形宣传',
    presetSquareMobile: '方形 1:1',
    videoSubject: '视频主题',
    subjectPlaceholder: '例如：为什么深海热液喷口能孕育生命',
    language: '语言',
    languagePlaceholder: '自动 (zh, en...)',
    paragraphs: '段落数',
    videoScript: '视频文案',
    aiScript: 'AI 生成文案',
    keywords: '关键词',
    chars: '字',
    scriptPlaceholder: '输入旁白文案，或点击“AI 生成文案”自动撰写。',
    tabVideo: '视频与素材',
    tabVideoMobile: '视频',
    tabAudio: '配音与背景音',
    tabAudioMobile: '音频',
    tabSubtitle: '字幕样式',
    videoAspect: '视频比例',
    aspectPortrait: '竖屏 / 短视频',
    aspectLandscape: '横屏 / 16:9',
    aspectSquare: '方形 / 信息流',
    source: '素材来源',
    sourceLocalClips: '本地素材',
    transition: '转场效果',
    concatMode: '拼接模式',
    localClipsTitle: (c) => `本地视频 / 图片素材 (${c})`,
    localClipsHint: '直接上传素材，或在素材库中管理已暂存的文件。',
    uploadClip: '上传素材',
    openLibrary: '打开素材库',
    footageKeywords: '素材搜索关键词',
    commaSeparated: '(英文逗号分隔)',
    keywordsPlaceholder: 'ocean, deep sea, nature',
    maxSec: '单段秒数',
    maxSecDesktop: '片段最大时长 (1-15秒)',
    videoCount: '生成数量',
    videoCountDesktop: '同时生成数量 (1-5)',
    threads: '线程数',
    threadsDesktop: '并发线程数 (1-8)',
    ttsProvider: '语音合成引擎',
    ttsHint: '在 MoneyPrinterTurbo 的 config.toml 中配置（需重启后端）',
    voiceName: '配音音色',
    usePresets: '使用预设',
    customId: '自定义 ID',
    speed: '语速',
    voiceVol: '人声音量',
    bgmLabel: '背景音乐 (BGM)',
    bgmVolume: 'BGM 音量',
    customBgmFile: '自定义 BGM 文件',
    browseLibrary: '浏览素材库',
    chooseServerTrack: '-- 选择服务器音频 --',
    orEnterPath: '或输入路径 / 文件名',
    burnedSubtitles: '画面内嵌字幕',
    enabled: '开启',
    disabled: '关闭',
    subtitleFont: '字幕字体文件',
    subtitlePosition: '字幕位置',
    verticalOffset: '垂直位置',
    subtitleSize: '字体大小',
    textColor: '文字颜色',
    outlineColor: '描边颜色',
    strokeWidth: '描边宽度',
    requestFailed: '请求失败',
    openConnectionSettings: '打开连接设置',
    ctrlEnterHint: 'Ctrl+Enter 快捷提交',
    submitVideo: '开始生成',
    submitAudio: '生成音频',
    submitSubtitle: '生成字幕',
    previewTitle: '实时规格预览',
    subjectPreview: '主题预览',
    sampleCaption: '字幕预览效果',
    specPipeline: '模式',
    specEstDuration: '预计时长',
    specTransition: '转场',
    specSource: '来源',
    specVoice: '音色',
    specBgm: '背景音',
    specSubtitles: '字幕',
    off: '关闭',
    errSubjectRequired: '请先填写视频主题。',
    errScriptRequiredAudio: '仅音频模式必须填写旁白文案。',
    errScriptRequiredSubtitle: '仅字幕模式必须填写旁白文案。',
    errEnterSubjectFirst: '请先输入视频主题，以便 AI 生成文案。',
    errWriteScriptFirst: '请先编写或生成文案，再提取关键词。',
    noticeAiScript: 'AI 已生成文案和素材关键词。',
    noticeKeywords: '已从文案提取素材关键词。',
    noticeUploadedClip: (name) => `已上传本地素材: ${name}`,
  },
  history: {
    eyebrow: '渲染队列',
    title: '任务历史',
    totalTasks: (c) => `共 ${c} 个任务`,
    refresh: '刷新',
    newVideo: '新建视频',
    searchPlaceholder: '搜索主题或任务 ID...',
    filterAll: '全部',
    filterProcessing: '处理中',
    filterActiveMobile: '进行中',
    filterDone: '已完成',
    filterFailed: '失败',
    clearFailed: (c) => `清除失败 (${c})`,
    clearing: '清除中...',
    unableToLoad: '无法加载任务列表',
    checkSettings: '检查设置',
    emptyTitle: '暂无视频任务',
    emptyDesc: '当前渲染队列为空。发起新的视频生成任务后，可在此跟踪进度并下载成品。',
    createFirst: '创建第一个视频',
    noMatch: '没有符合当前搜索或状态筛选的任务。',
    resetFilters: '重置筛选',
    untitledTask: '未命名视频任务',
    processing: '处理中',
    done: '已完成',
    failed: '失败',
    queued: '排队中',
    newBadge: '新',
    clone: '复用',
    delete: '删除',
    deleting: '删除中...',
    pollingEvery2s: '每2秒轮询进度',
    renderComplete: '渲染完成',
    renderTerminated: '渲染已终止',
    stage: '阶段',
    clip: (n) => `片段 ${n}`,
    download: '下载',
    audioTrack: '音频轨道',
    downloadAudio: '下载音频',
    subtitleOutput: '字幕文件',
    downloadSrt: '下载 SRT',
    noOutputsReturned: '任务已完成，但未返回媒体文件链接。',
  },
  library: {
    eyebrow: '媒体资源',
    title: 'BGM 与素材库',
    subtitle: '浏览服务器背景音乐、上传自定义音频，以及管理本地视频与图片素材。',
    serverBgmTitle: '服务器 BGM 曲目',
    uploadBgm: '上传 BGM',
    noBgmTitle: '服务器暂无 BGM 文件。',
    noBgmHint: '点击上方上传 MP3、WAV 或 M4A 音频文件。',
    useBgm: '使用此 BGM',
    localClipsTitle: '本地素材',
    uploadClips: '上传素材',
    noClipsTitle: '暂未上传本地素材。',
    noClipsHint: '上传 MP4、MOV、JPG 或 PNG 文件以代替在线图库素材。',
    clipsStaged: (c) => `已暂存 ${c} 个本地素材`,
    attachAll: '全部附加到生成页',
  },
  settings: {
    eyebrow: '后端配置',
    title: '设置',
    subtitle: '配置本地 MoneyPrinterTurbo 服务地址、API 密钥与代理转发规则。',
    appearanceTitle: '外观与语言',
    appearanceDesc: '切换深色或浅色工作室主题，并选择界面显示语言。',
    themeLabel: '界面主题',
    darkMode: '深色模式',
    lightMode: '浅色模式',
    languageLabel: '界面语言',
    statusLabel: '状态：',
    pinging: '正在测试 /ping...',
    connected: '已连接',
    disconnected: '未连接',
    testConnection: '测试连接',
    baseUrlLabel: 'MPT 服务地址',
    baseUrlHint: '仅保存在本地浏览器中。默认：',
    apiKeyLabel: 'MPT API 密钥',
    apiKeyPlaceholder: '通过 x-api-key 请求头发送',
    proxyTitle: '通过开发代理转发请求 (/mpt)',
    proxyDesc: '推荐用于本地后端，可避免浏览器跨域 (CORS) 拦截请求和视频播放。',
    proxyOn: '代理开启',
    proxyDirect: '直连',
    savedNotice: '设置已保存至本地并重新检测了连接。',
    resetDefaults: '恢复默认',
    saveSettings: '保存设置',
  },
};

const ru: Translations = {
  common: {
    dark: 'Тёмная',
    light: 'Светлая',
    theme: 'Тема',
    language: 'Язык',
    online: 'В сети',
    offline: 'Офлайн',
    check: 'Тест',
    backendOnline: 'Сервер в сети',
    checking: 'Проверка...',
    optional: '(Необяз.)',
    cancel: 'Отмена',
    confirm: 'Подтвердить',
    retry: 'Повторить',
    previous: 'Назад',
    next: 'Вперёд',
    pageOf: (p, t) => `Стр. ${p} из ${t}`,
    pageShort: (p, t) => `Стр. ${p} / ${t}`,
    uploading: 'Загрузка...',
    submitting: 'Отправка...',
  },
  nav: {
    generate: 'Создать',
    history: 'История',
    library: 'Медиа',
    settings: 'Настройки',
  },
  toast: {
    renderComplete: 'Рендер завершён',
    renderFailed: 'Ошибка рендера',
    viewInHistory: 'Открыть в истории',
    dismiss: 'Закрыть уведомление',
  },
  generate: {
    eyebrow: 'Студия MoneyPrinterTurbo',
    title: 'Создание контента',
    subtitle:
      'Напишите или сгенерируйте сценарий, настройте кадры, голос и субтитры и запустите локальный рендер.',
    modeVideo: 'Полное видео',
    modeVideoMobile: 'Видео',
    modeAudio: 'Только аудио',
    modeAudioMobile: 'Аудио',
    modeSubtitle: 'Субтитры',
    modeSubtitleMobile: 'Субтитры',
    clonedNotice:
      'Параметры загружены из Истории или Медиа. При необходимости измените и отправьте.',
    quickPresets: 'Пресеты',
    presetShorts: 'Shorts / Reels',
    presetShortsMobile: 'Shorts 9:16',
    presetYoutube: 'YouTube Обзор',
    presetYoutubeMobile: 'YouTube 16:9',
    presetSquare: 'Квадрат 1:1',
    presetSquareMobile: 'Квадрат 1:1',
    videoSubject: 'Тема видео',
    subjectPlaceholder: 'напр. Почему глубоководные источники поддерживают жизнь',
    language: 'Язык',
    languagePlaceholder: 'Авто (ru, en...)',
    paragraphs: 'Абзацы',
    videoScript: 'Сценарий видео',
    aiScript: 'ИИ Сценарий',
    keywords: 'Ключевые слова',
    chars: 'симв.',
    scriptPlaceholder:
      'Введите текст озвучки или нажмите «ИИ Сценарий» для автогенерации.',
    tabVideo: 'Видео и клипы',
    tabVideoMobile: 'Видео',
    tabAudio: 'Голос и BGM',
    tabAudioMobile: 'Голос',
    tabSubtitle: 'Субтитры',
    videoAspect: 'Формат видео',
    aspectPortrait: 'Вертик. / Shorts',
    aspectLandscape: 'Гориз. / 16:9',
    aspectSquare: 'Квадрат / Лента',
    source: 'Источник',
    sourceLocalClips: 'Свои клипы',
    transition: 'Переход',
    concatMode: 'Склейка',
    localClipsTitle: (c) => `Локальные клипы / фото (${c})`,
    localClipsHint:
      'Загрузите файлы напрямую или выберите их в разделе Медиа.',
    uploadClip: 'Загрузить клип',
    openLibrary: 'Открыть Медиа',
    footageKeywords: 'Ключевые слова для видео',
    commaSeparated: '(Через запятую)',
    keywordsPlaceholder: 'океан, природа, космос',
    maxSec: 'Макс сек',
    maxSecDesktop: 'Макс. длительность (1-15с)',
    videoCount: 'Кол-во',
    videoCountDesktop: 'Кол-во видео (1-5)',
    threads: 'Потоки',
    threadsDesktop: 'Потоки рендера (1-8)',
    ttsProvider: 'Провайдер TTS',
    ttsHint: 'Настраивается в config.toml MoneyPrinterTurbo (нужен рестарт бэкенда)',
    voiceName: 'Голос',
    usePresets: 'Из списка',
    customId: 'Свой ID',
    speed: 'Скорость',
    voiceVol: 'Громкость',
    bgmLabel: 'Фоновая музыка (BGM)',
    bgmVolume: 'Громкость BGM',
    customBgmFile: 'Свой файл BGM',
    browseLibrary: 'Выбрать в Медиа',
    chooseServerTrack: '-- Выберите трек с сервера --',
    orEnterPath: 'Или введите путь к файлу',
    burnedSubtitles: 'Вшитые субтитры',
    enabled: 'Включены',
    disabled: 'Выключены',
    subtitleFont: 'Шрифт субтитров',
    subtitlePosition: 'Позиция субтитров',
    verticalOffset: 'Отступ по вертикали',
    subtitleSize: 'Размер шрифта',
    textColor: 'Цвет текста',
    outlineColor: 'Цвет обводки',
    strokeWidth: 'Толщина обводки',
    requestFailed: 'Ошибка запроса',
    openConnectionSettings: 'Открыть настройки',
    ctrlEnterHint: 'Ctrl+Enter для отправки',
    submitVideo: 'Создать',
    submitAudio: 'Создать аудио',
    submitSubtitle: 'Создать субтитры',
    previewTitle: 'Предпросмотр рендера',
    subjectPreview: 'Предпросмотр темы',
    sampleCaption: 'Пример субтитров',
    specPipeline: 'Режим',
    specEstDuration: 'Ожид. длина',
    specTransition: 'Переход',
    specSource: 'Источник',
    specVoice: 'Голос',
    specBgm: 'Музыка',
    specSubtitles: 'Субтитры',
    off: 'Выкл',
    errSubjectRequired: 'Укажите тему видео.',
    errScriptRequiredAudio: 'Для режима «Только аудио» нужен текст сценария.',
    errScriptRequiredSubtitle: 'Для режима «Субтитры» нужен текст сценария.',
    errEnterSubjectFirst: 'Сначала введите тему видео для генерации сценария.',
    errWriteScriptFirst:
      'Сначала напишите сценарий, чтобы извлечь ключевые слова.',
    noticeAiScript: 'ИИ сгенерировал сценарий и ключевые слова.',
    noticeKeywords: 'Ключевые слова извлечены из сценария.',
    noticeUploadedClip: (name) => `Загружен локальный клип: ${name}`,
  },
  history: {
    eyebrow: 'Очередь рендера',
    title: 'История задач',
    totalTasks: (c) => `Всего задач: ${c}`,
    refresh: 'Обновить',
    newVideo: 'Новое видео',
    searchPlaceholder: 'Поиск по теме или ID...',
    filterAll: 'Все',
    filterProcessing: 'В работе',
    filterActiveMobile: 'Актив',
    filterDone: 'Готово',
    filterFailed: 'Ошибки',
    clearFailed: (c) => `Очистить ошибки (${c})`,
    clearing: 'Очистка...',
    unableToLoad: 'Не удалось загрузить задачи',
    checkSettings: 'Настройки',
    emptyTitle: 'Пока нет видеозадач',
    emptyDesc:
      'Очередь рендера пуста. Создайте первую задачу генерации, чтобы отслеживать прогресс и скачивать готовые ролики.',
    createFirst: 'Создать первое видео',
    noMatch: 'Нет задач, соответствующих текущему фильтру.',
    resetFilters: 'Сбросить фильтры',
    untitledTask: 'Задача без названия',
    processing: 'В работе',
    done: 'Готово',
    failed: 'Ошибка',
    queued: 'В очереди',
    newBadge: 'Новое',
    clone: 'Клон',
    delete: 'Удалить',
    deleting: 'Удаление...',
    pollingEvery2s: 'Опрос каждые 2с',
    renderComplete: 'Рендер завершён',
    renderTerminated: 'Рендер остановлен',
    stage: 'Этап',
    clip: (n) => `Клип ${n}`,
    download: 'Скачать',
    audioTrack: 'Аудиодорожка',
    downloadAudio: 'Скачать аудио',
    subtitleOutput: 'Файл субтитров',
    downloadSrt: 'Скачать SRT',
    noOutputsReturned: 'Задача завершена, но ссылки на файлы не получены.',
  },
  library: {
    eyebrow: 'Медиаресурсы',
    title: 'Библиотека BGM и клипов',
    subtitle:
      'Просматривайте фоновую музыку на сервере, загружайте свои треки и добавляйте локальные клипы.',
    serverBgmTitle: 'Треки BGM на сервере',
    uploadBgm: 'Загрузить BGM',
    noBgmTitle: 'На сервере нет файлов BGM.',
    noBgmHint: 'Загрузите файл MP3, WAV или M4A выше.',
    useBgm: 'Выбрать BGM',
    localClipsTitle: 'Локальные клипы',
    uploadClips: 'Загрузить клипы',
    noClipsTitle: 'Локальные клипы ещё не добавлены.',
    noClipsHint:
      'Загрузите файлы MP4, MOV, JPG или PNG, чтобы использовать свои материалы.',
    clipsStaged: (c) => `Подготовлено клипов: ${c}`,
    attachAll: 'Передать все в генерацию',
  },
  settings: {
    eyebrow: 'Конфигурация сервера',
    title: 'Настройки',
    subtitle:
      'Настройте адрес локального сервера MoneyPrinterTurbo, API-ключ и прокси.',
    appearanceTitle: 'Внешний вид и язык',
    appearanceDesc:
      'Переключайтесь между тёмной и светлой темой студии и выбирайте язык интерфейса.',
    themeLabel: 'Тема оформления',
    darkMode: 'Тёмная тема',
    lightMode: 'Светлая тема',
    languageLabel: 'Язык интерфейса',
    statusLabel: 'Статус:',
    pinging: 'Проверка /ping...',
    connected: 'Подключено',
    disconnected: 'Отключено',
    testConnection: 'Проверить связь',
    baseUrlLabel: 'Базовый URL MPT',
    baseUrlHint: 'Хранится локально в браузере. По умолчанию:',
    apiKeyLabel: 'API-ключ MPT',
    apiKeyPlaceholder: 'Передаётся в заголовке x-api-key',
    proxyTitle: 'Маршрутизация через Dev Proxy (/mpt)',
    proxyDesc:
      'Рекомендуется для локальных серверов, чтобы избежать блокировок CORS в браузере.',
    proxyOn: 'Прокси вкл',
    proxyDirect: 'Напрямую',
    savedNotice: 'Настройки сохранены локально, соединение перепроверено.',
    resetDefaults: 'Сбросить',
    saveSettings: 'Сохранить',
  },
};

const ja: Translations = {
  ...en,
  common: {
    ...en.common,
    dark: 'ダーク',
    light: 'ライト',
    theme: 'テーマ',
    language: '言語',
    online: 'オンライン',
    offline: 'オフライン',
    check: '確認',
    backendOnline: '接続中',
    checking: '確認中...',
    optional: '(任意)',
    cancel: 'キャンセル',
    confirm: '確認',
    retry: '再試行',
    previous: '前へ',
    next: '次へ',
    pageOf: (p, t) => `${p} / ${t} ページ`,
    pageShort: (p, t) => `${p} / ${t}`,
    uploading: 'アップロード中...',
    submitting: '送信中...',
  },
  nav: {
    generate: '生成',
    history: '履歴',
    library: 'ライブラリ',
    settings: '設定',
  },
  toast: {
    renderComplete: 'レンダリング完了',
    renderFailed: 'レンダリング失敗',
    viewInHistory: '履歴で見る',
    dismiss: '通知を閉じる',
  },
  generate: {
    ...en.generate,
    title: 'コンテンツ生成',
    subtitle: '台本を作成し、映像・音声・字幕をカスタマイズしてローカルで生成します。',
    modeVideo: 'フル動画',
    modeVideoMobile: '動画',
    modeAudio: '音声のみ',
    modeAudioMobile: '音声',
    modeSubtitle: '字幕のみ',
    modeSubtitleMobile: '字幕',
    quickPresets: 'プリセット',
    videoSubject: '動画テーマ',
    language: '言語',
    paragraphs: '段落数',
    videoScript: '動画台本',
    aiScript: 'AI 台本',
    keywords: 'キーワード',
    tabVideo: '動画・素材',
    tabVideoMobile: '動画',
    tabAudio: '音声・BGM',
    tabAudioMobile: '音声',
    tabSubtitle: '字幕設定',
    submitVideo: '生成する',
    submitAudio: '音声を生成',
    submitSubtitle: '字幕を生成',
    previewTitle: 'プレビュー仕様',
  },
  history: {
    ...en.history,
    title: 'タスク履歴',
    refresh: '更新',
    newVideo: '新規作成',
    filterAll: 'すべて',
    filterProcessing: '処理中',
    filterActiveMobile: '実行中',
    filterDone: '完了',
    filterFailed: '失敗',
    clone: '複製',
    delete: '削除',
    download: 'ダウンロード',
  },
  library: {
    ...en.library,
    title: 'BGM・素材ライブラリ',
    serverBgmTitle: 'サーバー BGM',
    uploadBgm: 'BGM 追加',
    useBgm: '使用する',
    localClipsTitle: 'ローカル素材',
    uploadClips: '素材追加',
    attachAll: '生成画面へ添付',
  },
  settings: {
    ...en.settings,
    title: '設定',
    appearanceTitle: '外観と言語',
    appearanceDesc: 'ダーク・ライトテーマの切り替えと表示言語を変更できます。',
    themeLabel: 'テーマ',
    darkMode: 'ダークモード',
    lightMode: 'ライトモード',
    languageLabel: '表示言語',
    testConnection: '接続テスト',
    resetDefaults: '初期化',
    saveSettings: '保存する',
  },
};

const ko: Translations = {
  ...en,
  common: {
    ...en.common,
    dark: '다크',
    light: '라이트',
    theme: '테마',
    language: '언어',
    online: '온라인',
    offline: '오프라인',
    check: '확인',
    backendOnline: '서버 연결됨',
    checking: '확인 중...',
    optional: '(선택)',
    cancel: '취소',
    confirm: '확인',
    retry: '다시 시도',
    previous: '이전',
    next: '다음',
    pageOf: (p, t) => `${p} / ${t} 페이지`,
    pageShort: (p, t) => `${p} / ${t}`,
    uploading: '업로드 중...',
    submitting: '전송 중...',
  },
  nav: {
    generate: '생성',
    history: '기록',
    library: '보관함',
    settings: '설정',
  },
  toast: {
    renderComplete: '렌더링 완료',
    renderFailed: '렌더링 실패',
    viewInHistory: '기록에서 보기',
    dismiss: '알림 닫기',
  },
  generate: {
    ...en.generate,
    title: '콘텐츠 생성',
    subtitle: '대본을 작성하거나 AI로 생성한 뒤 영상, 음성, 자막을 설정해 렌더링하세요.',
    modeVideo: '전체 영상',
    modeVideoMobile: '영상',
    modeAudio: '오디오만',
    modeAudioMobile: '오디오',
    modeSubtitle: '자막만',
    modeSubtitleMobile: '자막',
    quickPresets: '빠른 프리셋',
    videoSubject: '영상 주제',
    language: '언어',
    paragraphs: '문단 수',
    videoScript: '영상 대본',
    aiScript: 'AI 대본',
    keywords: '키워드',
    tabVideo: '영상 및 클립',
    tabVideoMobile: '영상',
    tabAudio: '음성 및 BGM',
    tabAudioMobile: '음성',
    tabSubtitle: '자막',
    submitVideo: '생성하기',
    submitAudio: '오디오 생성',
    submitSubtitle: '자막 생성',
    previewTitle: '렌더 사양 미리보기',
  },
  history: {
    ...en.history,
    title: '작업 기록',
    refresh: '새로고침',
    newVideo: '새 영상',
    filterAll: '전체',
    filterProcessing: '진행 중',
    filterActiveMobile: '진행',
    filterDone: '완료',
    filterFailed: '실패',
    clone: '복제',
    delete: '삭제',
    download: '다운로드',
  },
  library: {
    ...en.library,
    title: 'BGM 및 에셋 보관함',
    serverBgmTitle: '서버 BGM 트랙',
    uploadBgm: 'BGM 업로드',
    useBgm: 'BGM 사용',
    localClipsTitle: '로컬 클립',
    uploadClips: '클립 업로드',
    attachAll: '생성 화면에 첨부',
  },
  settings: {
    ...en.settings,
    title: '설정',
    appearanceTitle: '화면 및 언어',
    appearanceDesc: '다크/라이트 테마와 인터페이스 언어를 변경합니다.',
    themeLabel: '스튜디오 테마',
    darkMode: '다크 모드',
    lightMode: '라이트 모드',
    languageLabel: '인터페이스 언어',
    testConnection: '연결 테스트',
    resetDefaults: '기본값 복원',
    saveSettings: '설정 저장',
  },
};

const es: Translations = {
  ...en,
  common: {
    ...en.common,
    dark: 'Oscuro',
    light: 'Claro',
    theme: 'Tema',
    language: 'Idioma',
    online: 'En línea',
    offline: 'Desconectado',
    check: 'Comprobar',
    backendOnline: 'Servidor en línea',
    checking: 'Comprobando...',
    optional: '(Opcional)',
    cancel: 'Cancelar',
    confirm: 'Confirmar',
    retry: 'Reintentar',
    previous: 'Anterior',
    next: 'Siguiente',
    pageOf: (p, t) => `Página ${p} de ${t}`,
    pageShort: (p, t) => `Pág ${p} / ${t}`,
    uploading: 'Subiendo...',
    submitting: 'Enviando...',
  },
  nav: {
    generate: 'Generar',
    history: 'Historial',
    library: 'Biblioteca',
    settings: 'Ajustes',
  },
  toast: {
    renderComplete: 'Renderizado completo',
    renderFailed: 'Error al renderizar',
    viewInHistory: 'Ver en historial',
    dismiss: 'Cerrar aviso',
  },
  generate: {
    ...en.generate,
    title: 'Generar Contenido',
    subtitle:
      'Escribe o genera un guion con IA, personaliza clips, voz y subtítulos y renderiza en local.',
    modeVideo: 'Video Completo',
    modeVideoMobile: 'Video',
    modeAudio: 'Solo Audio',
    modeAudioMobile: 'Audio',
    modeSubtitle: 'Subtítulos',
    modeSubtitleMobile: 'Subtítulos',
    quickPresets: 'Preajustes',
    videoSubject: 'Tema del Video',
    language: 'Idioma',
    paragraphs: 'Párrafos',
    videoScript: 'Guion del Video',
    aiScript: 'Guion IA',
    keywords: 'Palabras clave',
    tabVideo: 'Video y Clips',
    tabVideoMobile: 'Video',
    tabAudio: 'Voz y BGM',
    tabAudioMobile: 'Voz',
    tabSubtitle: 'Subtítulos',
    submitVideo: 'Generar',
    submitAudio: 'Generar Audio',
    submitSubtitle: 'Generar Subtítulos',
    previewTitle: 'Vista previa',
  },
  history: {
    ...en.history,
    title: 'Historial de Tareas',
    refresh: 'Actualizar',
    newVideo: 'Nuevo Video',
    filterAll: 'Todos',
    filterProcessing: 'En proceso',
    filterActiveMobile: 'Activos',
    filterDone: 'Listo',
    filterFailed: 'Fallido',
    clone: 'Clonar',
    delete: 'Eliminar',
    download: 'Descargar',
  },
  library: {
    ...en.library,
    title: 'Biblioteca BGM y Clips',
    serverBgmTitle: 'Pistas BGM del Servidor',
    uploadBgm: 'Subir BGM',
    useBgm: 'Usar BGM',
    localClipsTitle: 'Clips Locales',
    uploadClips: 'Subir Clips',
    attachAll: 'Adjuntar todo a Generar',
  },
  settings: {
    ...en.settings,
    title: 'Ajustes',
    appearanceTitle: 'Apariencia e Idioma',
    appearanceDesc:
      'Cambia entre tema oscuro o claro y selecciona el idioma de la interfaz.',
    themeLabel: 'Tema del Estudio',
    darkMode: 'Modo Oscuro',
    lightMode: 'Modo Claro',
    languageLabel: 'Idioma de la Interfaz',
    testConnection: 'Probar Conexión',
    resetDefaults: 'Restablecer',
    saveSettings: 'Guardar Ajustes',
  },
};

export const DICTIONARIES: Record<UiLanguage, Translations> = {
  en,
  id,
  tl,
  zh,
  ru,
  ja,
  ko,
  es,
};
