export const dict = {
  en: {
    appName: 'Universal Media Downloader',
    pastePrompt: 'Paste or drag & drop links',
    quality: 'Quality',
    download: 'Download',
    preview: 'Preview',
    queued: 'Queued',
    ongoingDownloads: 'Ongoing Downloads',
    noActiveDownloads: 'No active downloads.',
    history: 'History',
    noHistoryYet: 'No history yet.',
    settings: 'Settings',
    theme: 'Theme',
    language: 'Language',
    add: 'Add',
    detectedLinks: 'Detected {n} link(s)',
  },
  km: {
    appName: 'កម្មវិធីទាញយកមេឌាជាសកល',
    pastePrompt: 'បិទភ្ជាប់ ឬអូសទម្លាក់ លីង',
    quality: 'គុណភាព',
    download: 'ទាញយក',
    preview: 'មើលជាមុន',
    queued: 'បានរៀបចំជាជួរ',
    ongoingDownloads: 'ការទាញយកកំពុងដំណើរការ',
    noActiveDownloads: 'គ្មានការទាញយកនៅពេលនេះ។',
    history: 'ប្រវត្តិ',
    noHistoryYet: 'មិនមានប្រវត្តិទេ។',
    settings: 'ការកំណត់',
    theme: 'រូបរាង',
    language: 'ភាសា',
    add: 'បន្ថែម',
    detectedLinks: 'បានរកឃើញ {n} លីង',
  },
  vi: {
    appName: 'Trình Tải Media Toàn Cầu',
    pastePrompt: 'Dán hoặc kéo thả liên kết',
    quality: 'Chất lượng',
    download: 'Tải xuống',
    preview: 'Xem trước',
    queued: 'Đã xếp hàng',
    ongoingDownloads: 'Tải xuống đang diễn ra',
    noActiveDownloads: 'Không có tải xuống nào.',
    history: 'Lịch sử',
    noHistoryYet: 'Chưa có lịch sử.',
    settings: 'Cài đặt',
    theme: 'Giao diện',
    language: 'Ngôn ngữ',
    add: 'Thêm',
    detectedLinks: 'Phát hiện {n} liên kết',
  }
}

export function t(lang, key, vars = {}) {
  const val = dict[lang]?.[key] ?? dict.en[key] ?? key
  return val.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? `{${k}}`)
}