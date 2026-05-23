/* =====================================================================
   Video URL Translator & Downloader
   - Pure frontend: HTML / CSS / JS
   - Supports YouTube + TikTok
   - Transcript languages: Arabic, French, English
   ===================================================================== */

'use strict';

/* ---------------------------------------------------------------------
   i18n (interface translations)
--------------------------------------------------------------------- */
const I18N = {
  ar: {
    dir: 'rtl',
    urlLabel: 'ألصق رابط الفيديو هنا (YouTube أو TikTok)',
    analyzeBtn: 'تحليل',
    loading: 'جارٍ التحليل...',
    tabDownload: '⬇️ تنزيل',
    tabTranscript: '📝 ترجمة النص',
    downloadTitle: 'اختر الجودة',
    downloadHint: 'سيتم فتح خدمة تنزيل خارجية موثوقة في تبويب جديد مع تمرير الرابط تلقائياً.',
    transcriptTitle: 'ترجمة النص',
    targetLangLabel: 'اللغة الهدف:',
    fetchTranscriptBtn: 'جلب وترجمة',
    copyBtn: '📋 نسخ',
    downloadTxtBtn: '💾 تنزيل .txt',
    disclaimerTitle: '⚠️ ملاحظة هامة',
    disclaimer1: 'يحترم هذا الموقع شروط استخدام المنصات. حمّل فقط المحتوى الذي يحق لك تنزيله.',
    disclaimer2: 'الترجمة متاحة فقط للفيديوهات التي تحتوي على نص (subtitles/CC) من المنصة.',
    disclaimer3: 'تيك توك لا يوفّر دائماً نصاً قابلاً للقراءة الآلية.',
    footerMadeWith: 'صُنع بـ',
    errInvalidUrl: 'رابط غير صالح. الرجاء استخدام رابط YouTube أو TikTok.',
    errFetchInfo: 'تعذّر جلب معلومات الفيديو. تأكّد من صحة الرابط.',
    errNoTranscript: 'لا توجد ترجمات نصية متاحة لهذا الفيديو.',
    errTiktokTranscript: 'تيك توك لا يدعم استخراج النص بشكل موثوق من المتصفح.',
    errTranslate: 'فشلت الترجمة. حاول مرة أخرى.',
    statusFetching: 'جارٍ جلب النص...',
    statusTranslating: 'جارٍ الترجمة...',
    statusDone: 'تم!',
    placeholder: 'https://www.youtube.com/watch?v=... أو https://www.tiktok.com/@user/video/...',
    copied: 'تم النسخ!',
  },
  fr: {
    dir: 'ltr',
    urlLabel: 'Collez l\'URL de la vidéo (YouTube ou TikTok)',
    analyzeBtn: 'Analyser',
    loading: 'Analyse en cours...',
    tabDownload: '⬇️ Télécharger',
    tabTranscript: '📝 Transcription',
    downloadTitle: 'Choisissez la qualité',
    downloadHint: 'Un service de téléchargement externe s\'ouvrira dans un nouvel onglet avec l\'URL pré-remplie.',
    transcriptTitle: 'Transcription & Traduction',
    targetLangLabel: 'Langue cible :',
    fetchTranscriptBtn: 'Récupérer & traduire',
    copyBtn: '📋 Copier',
    downloadTxtBtn: '💾 Télécharger .txt',
    disclaimerTitle: '⚠️ Note importante',
    disclaimer1: 'Ce site respecte les conditions des plateformes. Ne téléchargez que ce que vous êtes autorisé à télécharger.',
    disclaimer2: 'La transcription n\'est disponible que pour les vidéos qui ont des sous-titres (CC) sur la plateforme.',
    disclaimer3: 'TikTok ne fournit pas toujours un texte lisible par machine.',
    footerMadeWith: 'Fait avec',
    errInvalidUrl: 'URL invalide. Utilisez un lien YouTube ou TikTok.',
    errFetchInfo: 'Impossible de récupérer les informations. Vérifiez l\'URL.',
    errNoTranscript: 'Aucune transcription disponible pour cette vidéo.',
    errTiktokTranscript: 'TikTok ne permet pas d\'extraire le texte de manière fiable depuis un navigateur.',
    errTranslate: 'Échec de la traduction. Réessayez.',
    statusFetching: 'Récupération du texte...',
    statusTranslating: 'Traduction en cours...',
    statusDone: 'Terminé !',
    placeholder: 'https://www.youtube.com/watch?v=... ou https://www.tiktok.com/@user/video/...',
    copied: 'Copié !',
  },
  en: {
    dir: 'ltr',
    urlLabel: 'Paste the video URL (YouTube or TikTok)',
    analyzeBtn: 'Analyze',
    loading: 'Analyzing...',
    tabDownload: '⬇️ Download',
    tabTranscript: '📝 Transcript',
    downloadTitle: 'Choose quality',
    downloadHint: 'A trusted external download service will open in a new tab with the URL pre-filled.',
    transcriptTitle: 'Transcript & Translation',
    targetLangLabel: 'Target language:',
    fetchTranscriptBtn: 'Fetch & translate',
    copyBtn: '📋 Copy',
    downloadTxtBtn: '💾 Download .txt',
    disclaimerTitle: '⚠️ Important note',
    disclaimer1: 'This site respects each platform\'s terms. Only download content you are allowed to.',
    disclaimer2: 'Transcripts are only available for videos that have captions (CC) on the platform.',
    disclaimer3: 'TikTok does not always provide machine-readable text.',
    footerMadeWith: 'Made with',
    errInvalidUrl: 'Invalid URL. Please use a YouTube or TikTok link.',
    errFetchInfo: 'Could not fetch video info. Check the URL.',
    errNoTranscript: 'No transcript available for this video.',
    errTiktokTranscript: 'TikTok cannot reliably expose captions from a browser.',
    errTranslate: 'Translation failed. Try again.',
    statusFetching: 'Fetching captions...',
    statusTranslating: 'Translating...',
    statusDone: 'Done!',
    placeholder: 'https://www.youtube.com/watch?v=... or https://www.tiktok.com/@user/video/...',
    copied: 'Copied!',
  },
};

let currentLang = 'ar';

/* ---------------------------------------------------------------------
   DOM helpers
--------------------------------------------------------------------- */
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

/* ---------------------------------------------------------------------
   App state
--------------------------------------------------------------------- */
const state = {
  platform: null,        // 'youtube' | 'tiktok'
  videoId: null,         // YouTube video id
  url: null,             // raw URL
  info: null,            // oEmbed data
  rawTranscript: null,   // [{ start, dur, text }]
  rawTranscriptLang: null,
};

/* ---------------------------------------------------------------------
   URL detection / parsing
--------------------------------------------------------------------- */
function detectPlatform(rawUrl) {
  let url;
  try {
    url = new URL(rawUrl.trim());
  } catch (_) {
    return { platform: null };
  }

  const host = url.hostname.replace(/^www\./, '');

  // ---- YouTube ----
  if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com') {
    let id = url.searchParams.get('v');
    if (!id && url.pathname.startsWith('/shorts/')) {
      id = url.pathname.split('/')[2];
    }
    if (!id && url.pathname.startsWith('/embed/')) {
      id = url.pathname.split('/')[2];
    }
    if (id) return { platform: 'youtube', videoId: id, normalizedUrl: `https://www.youtube.com/watch?v=${id}` };
  }
  if (host === 'youtu.be') {
    const id = url.pathname.slice(1);
    if (id) return { platform: 'youtube', videoId: id, normalizedUrl: `https://www.youtube.com/watch?v=${id}` };
  }

  // ---- TikTok ----
  if (host.endsWith('tiktok.com')) {
    return { platform: 'tiktok', videoId: null, normalizedUrl: url.toString() };
  }

  return { platform: null };
}

/* ---------------------------------------------------------------------
   CORS-friendly fetch helper
--------------------------------------------------------------------- */
const CORS_PROXIES = [
  (u) => `https://corsproxy.io/?${encodeURIComponent(u)}`,
  (u) => `https://api.allorigins.win/raw?url=${encodeURIComponent(u)}`,
];

async function corsFetch(url, { asJson = false } = {}) {
  // 1) try direct
  try {
    const r = await fetch(url);
    if (r.ok) return asJson ? r.json() : r.text();
  } catch (_) { /* swallow and fall through */ }

  // 2) try proxies in order
  for (const wrap of CORS_PROXIES) {
    try {
      const r = await fetch(wrap(url));
      if (r.ok) return asJson ? r.json() : r.text();
    } catch (_) { /* try next */ }
  }
  throw new Error('All fetch attempts failed for ' + url);
}

/* ---------------------------------------------------------------------
   Video info via oEmbed
--------------------------------------------------------------------- */
async function fetchVideoInfo(platform, normalizedUrl) {
  const oembedUrl =
    platform === 'youtube'
      ? `https://www.youtube.com/oembed?url=${encodeURIComponent(normalizedUrl)}&format=json`
      : `https://www.tiktok.com/oembed?url=${encodeURIComponent(normalizedUrl)}`;

  const data = await corsFetch(oembedUrl, { asJson: true });
  return {
    title: data.title || '',
    author: data.author_name || '',
    thumbnail: data.thumbnail_url || '',
  };
}

/* ---------------------------------------------------------------------
   YouTube transcript
   Endpoints:
     - List tracks: https://www.youtube.com/api/timedtext?type=list&v=VIDEO_ID
     - Fetch:       https://www.youtube.com/api/timedtext?lang=LANG&v=VIDEO_ID&fmt=json3
                    (add &kind=asr for auto-generated)
--------------------------------------------------------------------- */
async function listYouTubeTranscriptTracks(videoId) {
  const url = `https://www.youtube.com/api/timedtext?type=list&v=${videoId}`;
  let xmlStr;
  try {
    xmlStr = await corsFetch(url);
  } catch (_) {
    return [];
  }
  const doc = new DOMParser().parseFromString(xmlStr, 'text/xml');
  return Array.from(doc.querySelectorAll('track')).map((t) => ({
    lang: t.getAttribute('lang_code') || t.getAttribute('lang_original') || '',
    name: t.getAttribute('name') || '',
    kind: t.getAttribute('kind') || '',
  }));
}

function pickBestTrack(tracks) {
  if (!tracks.length) return null;
  // Prefer manually written captions in EN, FR, AR; fall back to first available.
  const order = ['en', 'fr', 'ar'];
  for (const lang of order) {
    const manual = tracks.find((t) => t.lang.startsWith(lang) && !t.kind);
    if (manual) return manual;
  }
  for (const lang of order) {
    const auto = tracks.find((t) => t.lang.startsWith(lang) && t.kind === 'asr');
    if (auto) return auto;
  }
  return tracks[0];
}

async function fetchYouTubeTranscript(videoId) {
  const tracks = await listYouTubeTranscriptTracks(videoId);
  if (!tracks.length) {
    // Try a blind fetch of common languages (auto-captions)
    const langs = ['en', 'fr', 'ar'];
    for (const lang of langs) {
      const tryUrl = `https://www.youtube.com/api/timedtext?lang=${lang}&v=${videoId}&fmt=json3&kind=asr`;
      try {
        const data = await corsFetch(tryUrl, { asJson: true });
        const events = data && data.events ? parseTimedtextJson(data) : [];
        if (events.length) return { lines: events, lang };
      } catch (_) { /* try next */ }
    }
    return null;
  }

  const track = pickBestTrack(tracks);
  if (!track) return null;
  const params = new URLSearchParams({ v: videoId, lang: track.lang, fmt: 'json3' });
  if (track.name) params.set('name', track.name);
  if (track.kind) params.set('kind', track.kind);

  const url = `https://www.youtube.com/api/timedtext?${params.toString()}`;
  const data = await corsFetch(url, { asJson: true });
  return { lines: parseTimedtextJson(data), lang: track.lang };
}

function parseTimedtextJson(data) {
  if (!data || !Array.isArray(data.events)) return [];
  const out = [];
  for (const ev of data.events) {
    if (!ev.segs) continue;
    const text = ev.segs.map((s) => s.utf8 || '').join('').replace(/\n/g, ' ').trim();
    if (!text) continue;
    out.push({
      start: (ev.tStartMs || 0) / 1000,
      dur: (ev.dDurationMs || 0) / 1000,
      text,
    });
  }
  return out;
}

/* ---------------------------------------------------------------------
   Translation via MyMemory (free, ~5000 words/day per IP)
   API: https://api.mymemory.translated.net/get?q=TEXT&langpair=SRC|TGT
--------------------------------------------------------------------- */
async function translateText(text, srcLang, tgtLang) {
  if (!text.trim()) return text;
  const src = (srcLang || 'auto').split('-')[0];
  const tgt = tgtLang.split('-')[0];
  if (src === tgt) return text;

  const url =
    'https://api.mymemory.translated.net/get?q=' +
    encodeURIComponent(text) +
    `&langpair=${src}|${tgt}`;

  const r = await fetch(url);
  if (!r.ok) throw new Error('Translation HTTP error');
  const data = await r.json();
  return (data.responseData && data.responseData.translatedText) || text;
}

// Translate transcript line by line, batching to keep per-request size small.
async function translateTranscript(lines, srcLang, tgtLang, onProgress) {
  if (srcLang.split('-')[0] === tgtLang) return lines;

  const BATCH = 4; // small batches keep requests under MyMemory's 500-char limit
  const sep = ' ||| ';
  const out = [...lines];

  for (let i = 0; i < lines.length; i += BATCH) {
    const slice = lines.slice(i, i + BATCH);
    const joined = slice.map((l) => l.text).join(sep);
    let translated;
    try {
      translated = await translateText(joined, srcLang, tgtLang);
    } catch (_) {
      // fall back to per-line on failure
      for (let j = 0; j < slice.length; j++) {
        try {
          out[i + j] = { ...slice[j], text: await translateText(slice[j].text, srcLang, tgtLang) };
        } catch (_) {
          out[i + j] = slice[j];
        }
      }
      if (onProgress) onProgress(Math.min(i + BATCH, lines.length), lines.length);
      continue;
    }
    const parts = translated.split(sep);
    for (let j = 0; j < slice.length; j++) {
      out[i + j] = { ...slice[j], text: (parts[j] || slice[j].text).trim() };
    }
    if (onProgress) onProgress(Math.min(i + BATCH, lines.length), lines.length);
  }
  return out;
}

/* ---------------------------------------------------------------------
   Download links: build redirects to public download services.
   We do NOT host the videos. Each link opens a third-party site that
   resolves the chosen quality.
--------------------------------------------------------------------- */
function buildDownloadOptions(platform, videoUrl, videoId) {
  if (platform === 'youtube') {
    return [
      {
        label: '1080p Full HD',
        format: 'MP4',
        url: `https://www.y2mate.com/youtube/${videoId}`,
      },
      {
        label: '720p HD',
        format: 'MP4',
        url: `https://en.savefrom.net/#url=${encodeURIComponent(videoUrl)}`,
      },
      {
        label: '480p',
        format: 'MP4',
        url: `https://yt1s.com/youtube-to-mp4/${videoId}`,
      },
      {
        label: '360p',
        format: 'MP4',
        url: `https://www.tubeoffline.com/download-${videoId}.html`,
      },
      {
        label: 'MP3',
        format: 'Audio 320kbps',
        url: `https://www.y2mate.com/youtube-mp3/${videoId}`,
      },
      {
        label: 'M4A',
        format: 'Audio',
        url: `https://yt1s.com/youtube-to-mp3/${videoId}`,
      },
    ];
  }

  if (platform === 'tiktok') {
    return [
      {
        label: 'HD (sans filigrane)',
        format: 'MP4',
        url: `https://ssstik.io/?url=${encodeURIComponent(videoUrl)}`,
      },
      {
        label: 'SD (sans filigrane)',
        format: 'MP4',
        url: `https://snaptik.app/?url=${encodeURIComponent(videoUrl)}`,
      },
      {
        label: 'HD (avec filigrane)',
        format: 'MP4',
        url: `https://tikmate.online/?url=${encodeURIComponent(videoUrl)}`,
      },
      {
        label: 'MP3',
        format: 'Audio',
        url: `https://musicaldown.com/?url=${encodeURIComponent(videoUrl)}`,
      },
    ];
  }

  return [];
}

/* ---------------------------------------------------------------------
   Rendering
--------------------------------------------------------------------- */
function renderVideoCard(info, platform, thumbnailFallback) {
  $('#video-title').textContent = info.title || '(untitled)';
  $('#video-author').textContent = info.author || '';
  const thumb = $('#video-thumbnail');
  thumb.src = info.thumbnail || thumbnailFallback || '';
  thumb.alt = info.title || '';
  $('#video-platform').textContent = platform === 'youtube' ? 'YouTube' : 'TikTok';
  $('#video-platform').style.background =
    platform === 'youtube' ? 'rgba(255,0,0,0.85)' : 'rgba(0,0,0,0.85)';
}

function renderQualityList(options) {
  const list = $('#quality-list');
  list.innerHTML = '';
  options.forEach((opt) => {
    const a = document.createElement('a');
    a.className = 'quality-item';
    a.href = opt.url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.innerHTML = `
      <span class="quality-label">
        <strong>${opt.label}</strong>
        <span class="format">${opt.format}</span>
      </span>
      <span class="arrow">↗</span>
    `;
    list.appendChild(a);
  });
}

function renderTranscript(lines) {
  const out = $('#transcript-output');
  out.hidden = false;
  out.innerHTML = '';
  for (const l of lines) {
    const div = document.createElement('div');
    div.className = 'transcript-line';
    const ts = formatTime(l.start);
    div.innerHTML = `<span class="ts">${ts}</span><span class="txt"></span>`;
    div.querySelector('.txt').textContent = l.text;
    out.appendChild(div);
  }
}

function formatTime(sec) {
  const s = Math.floor(sec % 60).toString().padStart(2, '0');
  const m = Math.floor(sec / 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

/* ---------------------------------------------------------------------
   UI: language switching
--------------------------------------------------------------------- */
function applyUiLanguage(lang) {
  currentLang = lang;
  const dict = I18N[lang];
  document.documentElement.lang = lang;
  document.documentElement.dir = dict.dir;

  $$('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (dict[key]) el.textContent = dict[key];
  });
  $('#url-input').placeholder = dict.placeholder;

  $$('.lang-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.uiLang === lang);
  });
}

/* ---------------------------------------------------------------------
   UI: tabs
--------------------------------------------------------------------- */
function showTab(name) {
  $$('.tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === name));
  $('#panel-download').hidden = name !== 'download';
  $('#panel-transcript').hidden = name !== 'transcript';
}

/* ---------------------------------------------------------------------
   UI: error
--------------------------------------------------------------------- */
function showError(msg) {
  const el = $('#error-msg');
  el.textContent = msg;
  el.hidden = false;
}
function hideError() {
  $('#error-msg').hidden = true;
}

/* ---------------------------------------------------------------------
   Main flows
--------------------------------------------------------------------- */
async function onAnalyze() {
  hideError();
  $('#results').hidden = true;
  $('#transcript-output').hidden = true;
  $('#transcript-status').textContent = '';
  $('#copy-transcript-btn').hidden = true;
  $('#download-transcript-btn').hidden = true;
  state.rawTranscript = null;

  const raw = $('#url-input').value.trim();
  const detected = detectPlatform(raw);
  if (!detected.platform) {
    showError(I18N[currentLang].errInvalidUrl);
    return;
  }

  state.platform = detected.platform;
  state.videoId = detected.videoId;
  state.url = detected.normalizedUrl;

  $('#loading').hidden = false;
  try {
    const info = await fetchVideoInfo(state.platform, state.url);
    state.info = info;

    const ytFallback = state.videoId
      ? `https://i.ytimg.com/vi/${state.videoId}/hqdefault.jpg`
      : '';
    renderVideoCard(info, state.platform, ytFallback);

    const opts = buildDownloadOptions(state.platform, state.url, state.videoId);
    renderQualityList(opts);

    showTab('download');
    $('#results').hidden = false;
  } catch (err) {
    console.error(err);
    showError(I18N[currentLang].errFetchInfo);
  } finally {
    $('#loading').hidden = true;
  }
}

async function onFetchTranscript() {
  const dict = I18N[currentLang];
  const status = $('#transcript-status');
  const out = $('#transcript-output');
  out.hidden = true;
  out.innerHTML = '';
  $('#copy-transcript-btn').hidden = true;
  $('#download-transcript-btn').hidden = true;

  if (state.platform !== 'youtube') {
    status.textContent = dict.errTiktokTranscript;
    return;
  }

  const targetLang = $('#target-lang').value;
  const btn = $('#fetch-transcript-btn');
  btn.disabled = true;

  try {
    let lines = state.rawTranscript;
    let srcLang = state.rawTranscriptLang;

    if (!lines) {
      status.textContent = dict.statusFetching;
      const got = await fetchYouTubeTranscript(state.videoId);
      if (!got || !got.lines.length) {
        status.textContent = dict.errNoTranscript;
        btn.disabled = false;
        return;
      }
      state.rawTranscript = got.lines;
      state.rawTranscriptLang = got.lang;
      lines = got.lines;
      srcLang = got.lang;
    }

    if (srcLang.split('-')[0] !== targetLang) {
      status.textContent = dict.statusTranslating + ' (0%)';
      lines = await translateTranscript(lines, srcLang, targetLang, (done, total) => {
        const pct = Math.round((done / total) * 100);
        status.textContent = `${dict.statusTranslating} (${pct}%)`;
      });
    }

    renderTranscript(lines);
    status.textContent = dict.statusDone;
    $('#copy-transcript-btn').hidden = false;
    $('#download-transcript-btn').hidden = false;

    // remember translated for copy/download
    state.lastTranslated = lines;
    state.lastTargetLang = targetLang;
  } catch (err) {
    console.error(err);
    status.textContent = dict.errTranslate;
  } finally {
    btn.disabled = false;
  }
}

function buildPlainText(lines) {
  return lines.map((l) => `[${formatTime(l.start)}] ${l.text}`).join('\n');
}

async function onCopyTranscript() {
  if (!state.lastTranslated) return;
  const text = buildPlainText(state.lastTranslated);
  try {
    await navigator.clipboard.writeText(text);
    const btn = $('#copy-transcript-btn');
    const original = btn.textContent;
    btn.textContent = I18N[currentLang].copied;
    setTimeout(() => (btn.textContent = original), 1500);
  } catch (_) {
    // fallback
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  }
}

function onDownloadTranscript() {
  if (!state.lastTranslated) return;
  const text = buildPlainText(state.lastTranslated);
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  const safeTitle = (state.info?.title || 'transcript')
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .slice(0, 60)
    .trim()
    .replace(/\s+/g, '_');
  a.download = `${safeTitle}_${state.lastTargetLang || 'txt'}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(a.href);
}

/* ---------------------------------------------------------------------
   Wire up event listeners
--------------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  applyUiLanguage('ar');

  $('#analyze-btn').addEventListener('click', onAnalyze);
  $('#url-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') onAnalyze();
  });

  $$('.tab-btn').forEach((b) =>
    b.addEventListener('click', () => showTab(b.dataset.tab))
  );

  $$('.lang-btn').forEach((b) =>
    b.addEventListener('click', () => applyUiLanguage(b.dataset.uiLang))
  );

  $('#fetch-transcript-btn').addEventListener('click', onFetchTranscript);
  $('#copy-transcript-btn').addEventListener('click', onCopyTranscript);
  $('#download-transcript-btn').addEventListener('click', onDownloadTranscript);
});
