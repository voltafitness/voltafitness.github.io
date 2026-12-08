const https = require('node:https');
const fs = require('node:fs');
const path = require('node:path');
const { execFile } = require('node:child_process');

const resolveCache = new Map();
let cachedScClientId = '';
let cachedScClientIdAt = 0;

const REMIX_BLOCK_RE = /\b(slowed|reverb|mix|mashup|remix|sped\s*up|speed\s*up|spedup|8d|nightcore|instrumental|karaoke|cover|live|concert|acoustic|pitched|bootleg|edit|vip|version|radio\s*edit|tribute|lofi|lo-fi|bass\s*boosted|1\s*hour|loop|extended|chopped|screwed|tiktok|phonk|fan\s*made|fanmade|amv|gmv|flip|rework|type\s*beat)\b/i;

function getYtDlpPath() {
  const localWin = path.resolve(__dirname, '../../tools/yt-dlp.exe');
  if (fs.existsSync(localWin)) return localWin;
  const localBin = path.resolve(__dirname, '../../tools/yt-dlp');
  if (fs.existsSync(localBin)) return localBin;
  return 'yt-dlp';
}

function extractYoutubeAudioUrl(videoId) {
  return new Promise((resolve) => {
    if (!videoId) return resolve('');
    const bin = getYtDlpPath();
    const args = [
      '-f', 'bestaudio[ext=m4a]/bestaudio[ext=webm]/bestaudio',
      '--no-playlist',
      '--no-warnings',
      '-g',
      'https://www.youtube.com/watch?v=' + videoId
    ];
    execFile(bin, args, { timeout: 22000, windowsHide: true }, (err, stdout) => {
      if (err || !stdout) return resolve('');
      const firstLine = String(stdout).trim().split(/\r?\n/)[0] || '';
      resolve(firstLine.startsWith('http') ? firstLine : '');
    });
  });
}

function parseDurationTextSec(txt) {
  if (!txt) return 0;
  const parts = String(txt).trim().split(':').map(n => parseInt(n, 10) || 0);
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return 0;
}

function isBannedVariant(candidateTitle, requestedTitle) {
  const req = String(requestedTitle || '');
  const cand = String(candidateTitle || '');
  const m = cand.match(REMIX_BLOCK_RE);
  if (!m) return false;
  return !req.toLowerCase().includes(m[1].toLowerCase());
}

function httpsGetText(url, maxRedirects = 2) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, {
      maxHeaderSize: 65536,
      timeout: 8000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9'
      }
    }, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location && maxRedirects > 0) {
        res.resume();
        const nextUrl = new URL(res.headers.location, url).toString();
        return httpsGetText(nextUrl, maxRedirects - 1).then(resolve, reject);
      }
      let body = '';
      res.setEncoding('utf8');
      res.on('data', chunk => { body += chunk; });
      res.on('end', () => resolve({ status: res.statusCode || 200, body }));
    });
    req.on('timeout', () => { req.destroy(new Error('timeout')); });
    req.on('error', reject);
  });
}

async function getScClientId() {
  if (cachedScClientId && (Date.now() - cachedScClientIdAt) < 6 * 60 * 60 * 1000) {
    return cachedScClientId;
  }
  const home = await fetch('https://soundcloud.com/', {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
    signal: AbortSignal.timeout(7000)
  });
  if (!home.ok) return '';
  const html = await home.text();
  const scripts = [...html.matchAll(/https:\/\/a-v2\.sndcdn\.com\/assets\/[^"]+\.js/g)].map(m => m[0]);
  for (const jsUrl of scripts.slice(-5)) {
    try {
      const jr = await fetch(jsUrl, { signal: AbortSignal.timeout(6000) });
      if (!jr.ok) continue;
      const jt = await jr.text();
      const m = jt.match(/client_id\s*:\s*"([A-Za-z0-9]{20,40})"/);
      if (m) {
        cachedScClientId = m[1];
        cachedScClientIdAt = Date.now();
        return cachedScClientId;
      }
    } catch (_e) {}
  }
  return '';
}

async function resolveStrictOfficialSoundCloud(title, artist, targetDurSec) {
  try {
    const cid = await getScClientId();
    if (!cid || !title) return null;
    const qStr = [title, artist].filter(Boolean).join(' ');
    const searchUrl = 'https://api-v2.soundcloud.com/search/tracks?q=' +
      encodeURIComponent(qStr) + '&client_id=' + encodeURIComponent(cid) + '&limit=10';
    const sr = await fetch(searchUrl, { signal: AbortSignal.timeout(5500) });
    if (!sr.ok) return null;
    const sj = await sr.json();
    const list = Array.isArray(sj && sj.collection) ? sj.collection : [];

    const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ');
    const titleWords = norm(title).split(/\s+/).filter(w => w.length > 1);
    const artistWords = norm(artist).split(/\s+/).filter(w => w.length > 1);

    const candidates = list.filter(t => {
      if (!t || t.duration <= 60000 || t.policy === 'SNIP' || !t.media || !Array.isArray(t.media.transcodings)) return false;
      const candFull = String(t.title || '') + ' ' + String((t.user && t.user.username) || '');
      if (isBannedVariant(candFull, title)) return false;
      const hay = norm(candFull);
      const titleHit = titleWords.every(w => hay.includes(w));
      const artistHit = !artistWords.length || artistWords.some(w => hay.includes(w));
      if (!titleHit || !artistHit) return false;
      if (targetDurSec > 20) {
        const scDurSec = Math.round(t.duration / 1000);
        if (Math.abs(scDurSec - targetDurSec) > 10) return false;
      }
      return true;
    });

    for (const t of candidates) {
      const transcodings = t.media.transcodings.filter(tr => tr && tr.url && !tr.snipped && !/\/preview\//.test(tr.url));
      const preferred = [
        transcodings.find(tr => tr.format && tr.format.protocol === 'progressive'),
        transcodings.find(tr => tr.format && tr.format.protocol === 'hls' && /mp4a/.test(tr.format.mime_type || '')),
        transcodings[0]
      ].filter(Boolean);

      for (const tr of preferred) {
        try {
          const rUrl = await fetch(tr.url + '?client_id=' + encodeURIComponent(cid), { signal: AbortSignal.timeout(4500) });
          if (!rUrl.ok) continue;
          const jUrl = await rUrl.json();
          if (jUrl && jUrl.url) {
            return {
              streamUrl: '/api/youtube/stream?url=' + encodeURIComponent(jUrl.url),
              streamType: (tr.format && tr.format.protocol === 'progressive') ? 'audio' : 'hls',
              streamDurationSec: Math.round(t.duration / 1000),
              streamTitle: t.title || '',
              artwork: (t.artwork_url || '').replace('-large', '-t300x300')
            };
          }
        } catch (_e) {}
      }
    }
  } catch (_e) {}
  return null;
}

function cleanTrackTitle(raw) {
  return String(raw || '')
    .replace(/\s*[\(\[]\s*(?:feat\.?|ft\.?|with|prod\.?|from\s+[^)\]]*|remaster(?:ed)?[^)\]]*|deluxe[^)\]]*|bonus\s+track[^)\]]*|mono|stereo|explicit|clean|\d{4}\s+remaster[^)\]]*)\s*[\)\]]/gi, '')
    .replace(/\s*-\s*(?:\d{4}\s*)?(?:remaster(?:ed)?|single\s*version|album\s*version|radio\s*edit|from\s+["']?[^-]+["']?|deluxe|bonus\s*track).*$/i, '')
    .replace(/\s+(?:feat\.?|ft\.?)\s+[^-|()\[\]]+$/i, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

async function searchYoutubeOnce(searchQ, title, artist, targetDurSec) {
  const res = await httpsGetText('https://www.youtube.com/results?search_query=' + encodeURIComponent(searchQ));
  if (!res || res.status >= 400) return null;

  const html = res.body || '';
  const mData = html.match(/var ytInitialData = (\{[\s\S]*?\});<\/script>/);
  const rawVideos = [];
  const cleanedTitle = cleanTrackTitle(title);
  const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9\u0600-\u06ff\s]/g, ' ');
  const titleWords = norm(cleanedTitle).split(/\s+/).filter(w => w.length > 1);
  const artistWords = norm(artist).split(/\s+/).filter(w => w.length > 1);

  if (mData) {
    try {
      const yj = JSON.parse(mData[1]);
      const sections = yj?.contents?.twoColumnSearchResultsRenderer?.primaryContents?.sectionListRenderer?.contents || [];
      for (const sec of sections) {
        const items = sec?.itemSectionRenderer?.contents || [];
        for (const item of items) {
          const v = item && item.videoRenderer;
          if (!v || !v.videoId || v.upcomingEventData) continue;
          const vTitle = (v.title?.runs?.[0]?.text) || v.title?.simpleText || '';
          const vChannel = (v.ownerText?.runs?.[0]?.text) || '';
          const vDur = (v.lengthText?.simpleText) || '';
          const vDurSec = parseDurationTextSec(vDur);
          if (vDurSec && (vDurSec < 45 || vDurSec > 900)) continue;
          if (isBannedVariant(vTitle, cleanedTitle) || isBannedVariant(vChannel, cleanedTitle)) continue;

          const hay = norm(vTitle + ' ' + vChannel);
          if (titleWords.length) {
            const matchedTitleWords = titleWords.filter(w => hay.includes(w)).length;
            if (matchedTitleWords < Math.max(1, Math.floor(titleWords.length * 0.5))) continue;
          }

          let score = 0;
          if (/official\s*(audio|lyric)/i.test(vTitle)) score += 18;
          else if (/official\s*(music\s*video|video|visualizer)/i.test(vTitle)) score += 10;
          if (/-\s*topic$/i.test(vChannel)) score += 16;
          else if (/vevo$/i.test(vChannel.replace(/\s+/g, ''))) score += 10;
          if (/visualizer|lyrics|letra/i.test(vTitle)) score += 4;
          if (artistWords.length && artistWords.some(w => hay.includes(w))) score += 8;
          if (targetDurSec > 20 && vDurSec > 0) {
            const diff = Math.abs(vDurSec - targetDurSec);
            if (diff <= 4) score += 14;
            else if (diff <= 15) score += 7;
            else if (diff > 45) score -= 10;
          }
          rawVideos.push({
            videoId: v.videoId,
            ytTitle: vTitle,
            durationText: vDur,
            durationSec: vDurSec,
            thumbnail: 'https://i.ytimg.com/vi/' + v.videoId + '/hqdefault.jpg',
            score
          });
        }
      }
    } catch (_e) {}
  }

  rawVideos.sort((a, b) => b.score - a.score);
  return rawVideos.length ? rawVideos[0] : null;
}

async function resolveOfficialYoutube(title, artist, rawQ, targetDurSec) {
  const cleaned = cleanTrackTitle(title);
  const primaryQ = rawQ || [artist, cleaned, 'official audio'].filter(Boolean).join(' ');
  const first = await searchYoutubeOnce(primaryQ, cleaned, artist, targetDurSec);
  if (first) return first;
  if (!rawQ && (cleaned || artist)) {
    const topicQ = [artist, cleaned, 'Topic'].filter(Boolean).join(' ');
    const second = await searchYoutubeOnce(topicQ, cleaned, artist, targetDurSec);
    if (second) return second;
    const plainQ = [artist, cleaned].filter(Boolean).join(' ');
    const third = await searchYoutubeOnce(plainQ, cleaned, artist, targetDurSec);
    if (third) return third;
  }
  return null;
}

module.exports = async function handler(req, res) {
  const sendJson = (code, obj) => {
    const body = JSON.stringify(obj);
    if (typeof res.writeHead === 'function') {
      res.writeHead(code, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
      res.end(body);
    } else {
      res.statusCode = code;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(body);
    }
  };

  try {
    const reqUrl = new URL(req.url || '/', 'http://localhost');
    const title = String(reqUrl.searchParams.get('title') || '').trim();
    const artist = String(reqUrl.searchParams.get('artist') || '').trim();
    const rawQ = String(reqUrl.searchParams.get('q') || '').trim();
    const durationMs = parseInt(reqUrl.searchParams.get('durationMs') || '0', 10) || 0;
    const targetDurSec = durationMs > 0 ? Math.round(durationMs / 1000) : 0;
    const fresh = reqUrl.searchParams.get('fresh') === '1';

    if (!title && !artist && !rawQ) {
      return sendJson(400, { ok: false, error: 'missing_query' });
    }

    const cacheKey = ([title, artist, rawQ, targetDurSec].join('|')).toLowerCase();
    const cached = !fresh ? resolveCache.get(cacheKey) : null;
    if (cached && (Date.now() - cached.ts) < 25 * 60 * 1000) {
      return sendJson(200, cached.data);
    }

    // 1. Always resolve Official YouTube video metadata + direct audio stream via yt-dlp
    const ytMeta = await resolveOfficialYoutube(title, artist, rawQ, targetDurSec);
    let directYtUrl = '';
    if (ytMeta && ytMeta.videoId) {
      directYtUrl = await extractYoutubeAudioUrl(ytMeta.videoId);
    }

    let finalStreamUrl = '';
    let finalStreamType = '';
    let finalDurSec = (ytMeta && ytMeta.durationSec) || targetDurSec || 0;
    let finalArtwork = (ytMeta && ytMeta.thumbnail) || '';

    if (directYtUrl) {
      finalStreamUrl = '/api/youtube/stream?url=' + encodeURIComponent(directYtUrl);
      finalStreamType = 'audio';
    } else {
      const scStream = await resolveStrictOfficialSoundCloud(title, artist, targetDurSec);
      if (scStream && scStream.streamUrl) {
        finalStreamUrl = scStream.streamUrl;
        finalStreamType = scStream.streamType || 'hls';
        if (scStream.streamDurationSec) finalDurSec = scStream.streamDurationSec;
        if (!finalArtwork && scStream.artwork) finalArtwork = scStream.artwork;
      }
    }

    if ((!ytMeta || !ytMeta.videoId) && !finalStreamUrl) {
      return sendJson(404, { ok: false, error: 'no_stream_match' });
    }

    const out = {
      ok: true,
      videoId: (ytMeta && ytMeta.videoId) || '',
      ytTitle: (ytMeta && ytMeta.ytTitle) || title || rawQ,
      durationText: (ytMeta && ytMeta.durationText) || '',
      thumbnail: finalArtwork,
      streamUrl: finalStreamUrl,
      streamType: finalStreamType,
      streamDurationSec: finalDurSec
    };
    if (resolveCache.size > 500) resolveCache.clear();
    resolveCache.set(cacheKey, { ts: Date.now(), data: out });
    return sendJson(200, out);
  } catch (err) {
    return sendJson(500, { ok: false, error: 'resolve_error' });
  }
};
