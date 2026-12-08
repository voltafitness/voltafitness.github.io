const { Readable } = require('node:stream');

const ALLOWED_HOSTS = /(\.|^)(soundcloud\.cloud|sndcdn\.com|googlevideo\.com)$/i;

function isAllowedAudioUrl(raw) {
  try {
    const u = new URL(raw);
    return (u.protocol === 'https:' || u.protocol === 'http:') && ALLOWED_HOSTS.test(u.hostname);
  } catch (e) {
    return false;
  }
}

module.exports = async function handler(req, res) {
  try {
    const reqUrl = new URL(req.url || '/', 'http://localhost');
    const target = String(reqUrl.searchParams.get('url') || '').trim();
    if (!target || !isAllowedAudioUrl(target)) {
      res.writeHead(400, { 'content-type': 'application/json; charset=utf-8' });
      return res.end(JSON.stringify({ ok: false, error: 'invalid_stream_url' }));
    }

    const targetHost = new URL(target).hostname;
    const fwdHeaders = {};
    if (!/googlevideo\.com$/i.test(targetHost)) {
      fwdHeaders['User-Agent'] = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36';
    }
    if (req.headers && req.headers.range) {
      fwdHeaders['Range'] = req.headers.range;
    }

    const ac = new AbortController();
    const connectTimer = setTimeout(() => { try { ac.abort(); } catch (_e) {} }, 15000);
    let upstream;
    try {
      upstream = await fetch(target, { headers: fwdHeaders, signal: ac.signal });
    } finally {
      clearTimeout(connectTimer);
    }
    const ctype = upstream.headers.get('content-type') || 'audio/mp4';

    if (/mpegurl/i.test(ctype) || /\.m3u8(\?|$)/i.test(target)) {
      const m3u8Text = await upstream.text();
      if (!upstream.ok) {
        res.writeHead(upstream.status || 502, { 'content-type': 'text/plain; charset=utf-8' });
        return res.end(m3u8Text);
      }
      const rewritten = m3u8Text
        .replace(/(URI=")(https?:\/\/[^"]+)(")/g, (_m, p1, u, p3) =>
          isAllowedAudioUrl(u) ? (p1 + '/api/youtube/stream?url=' + encodeURIComponent(u) + p3) : (p1 + u + p3)
        )
        .replace(/^(https?:\/\/[^\r\n]+)$/gm, (u) =>
          isAllowedAudioUrl(u) ? ('/api/youtube/stream?url=' + encodeURIComponent(u)) : u
        );
      res.writeHead(200, {
        'content-type': 'application/vnd.apple.mpegurl; charset=utf-8',
        'cache-control': 'no-store'
      });
      return res.end(rewritten);
    }

    const outHeaders = {
      'content-type': ctype,
      'cache-control': 'no-store',
      'accept-ranges': upstream.headers.get('accept-ranges') || 'bytes'
    };
    const cl = upstream.headers.get('content-length');
    if (cl) outHeaders['content-length'] = cl;
    const cr = upstream.headers.get('content-range');
    if (cr) outHeaders['content-range'] = cr;

    res.writeHead(upstream.status, outHeaders);
    if (!upstream.body) return res.end();

    const nodeStream = Readable.fromWeb(upstream.body);
    nodeStream.on('error', () => { try { res.end(); } catch (_e) {} });
    res.on('close', () => { try { nodeStream.destroy(); } catch (_e) {} });
    nodeStream.pipe(res);
  } catch (err) {
    if (!res.headersSent) {
      res.writeHead(502, { 'content-type': 'application/json; charset=utf-8' });
      return res.end(JSON.stringify({ ok: false, error: 'stream_proxy_error' }));
    }
    try { res.end(); } catch (_e) {}
  }
};
