const playlistCache = new Map();

function extractPlaylistId(input) {
  const s = String(input || '').trim();
  const m1 = s.match(/open\.spotify\.com\/(?:intl-[a-z0-9-]+\/)?(?:user\/[^\/\s?#]+\/)?(?:embed\/)?playlist\/([A-Za-z0-9]{10,35})/i);
  if (m1) return m1[1];
  const m2 = s.match(/spotify:playlist:([A-Za-z0-9]{10,35})/i);
  if (m2) return m2[1];
  if (/^[A-Za-z0-9]{10,35}$/.test(s)) return s;
  return '';
}

async function resolveShortSpotifyUrl(rawUrl) {
  const s = String(rawUrl || '').trim();
  if (!/^https?:\/\/(?:spotify\.link|spoti\.fi|spotify\.app\.link)\//i.test(s)) return '';
  try {
    const resp = await fetch(s, {
      redirect: 'follow',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36'
      }
    });
    const fromFinal = extractPlaylistId(resp.url || '');
    if (fromFinal) return fromFinal;
    const body = await resp.text();
    const m = body.match(/open\.spotify\.com\/(?:intl-[a-z0-9-]+\/)?(?:user\/[^"'\/\s]+\/)?playlist\/([A-Za-z0-9]{10,35})/i) ||
      body.match(/spotify:playlist:([A-Za-z0-9]{10,35})/i);
    if (m) return m[1];
  } catch (_e) {}
  return '';
}

function findTrackListDeep(node, depth) {
  if (!node || typeof node !== 'object' || depth > 10) return null;
  if (Array.isArray(node.trackList) && node.trackList.length) return node.trackList;
  if (Array.isArray(node.items) && node.items.length && (node.items[0].track || node.items[0].itemV2 || node.items[0].item || node.items[0].data || node.items[0].name || node.items[0].title)) {
    return node.items;
  }
  const keys = Object.keys(node);
  for (let i = 0; i < keys.length; i++) {
    const found = findTrackListDeep(node[keys[i]], depth + 1);
    if (found && found.length) return found;
  }
  return null;
}

function normalizeTrackItem(t, idx) {
  if (!t || typeof t !== 'object') return null;
  const inner = (t.itemV2 && t.itemV2.data) || (t.item && t.item.data) || t.track || t.data || t;
  const title = String(inner.title || inner.name || '').trim();
  if (!title) return null;
  let artist = String(inner.subtitle || '').replace(/\u00a0/g, ' ').trim();
  if (!artist && inner.artists) {
    const aItems = Array.isArray(inner.artists) ? inner.artists : (Array.isArray(inner.artists.items) ? inner.artists.items : []);
    artist = aItems.map(a => (a && ((a.profile && a.profile.name) || a.name)) || '').filter(Boolean).join(', ');
  }
  if (!artist && inner.firstArtist && Array.isArray(inner.firstArtist.items)) {
    artist = inner.firstArtist.items.map(a => (a && ((a.profile && a.profile.name) || a.name)) || '').filter(Boolean).join(', ');
  }
  const dur = Number(inner.duration || inner.duration_ms || (inner.duration && inner.duration.totalMilliseconds) || (inner.trackDuration && inner.trackDuration.totalMilliseconds)) || 0;
  return {
    index: idx,
    uid: inner.uid || inner.uri || ('tr_' + idx),
    title: title,
    artist: artist,
    durationMs: dur
  };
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
    const raw = reqUrl.searchParams.get('id') || reqUrl.searchParams.get('url') || '';
    let id = extractPlaylistId(raw);
    if (!id) {
      id = await resolveShortSpotifyUrl(raw);
    }
    if (!id) {
      return sendJson(400, { ok: false, error: 'invalid_playlist_id' });
    }

    const cached = playlistCache.get(id);
    if (cached && (Date.now() - cached.ts) < 15 * 60 * 1000) {
      return sendJson(200, cached.data);
    }

    const headers = {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
      'Accept-Language': 'en-US,en;q=0.9'
    };

    let name = '';
    let artwork = '';
    let tracks = [];

    const embedResp = await fetch('https://open.spotify.com/embed/playlist/' + encodeURIComponent(id), { headers });
    if (embedResp.ok) {
      const html = await embedResp.text();
      const match = html.match(/<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/);
      if (match) {
        try {
          const parsed = JSON.parse(match[1]);
          const entity = parsed && parsed.props && parsed.props.pageProps && parsed.props.pageProps.state &&
            parsed.props.pageProps.state.data && parsed.props.pageProps.state.data.entity;
          if (entity) {
            name = entity.name || entity.title || '';
            const imgs = (entity.visualIdentity && entity.visualIdentity.image) || entity.images || [];
            if (Array.isArray(imgs) && imgs.length) {
              artwork = imgs[0].url || '';
            }
          }
          const rawList = (entity && Array.isArray(entity.trackList) && entity.trackList.length)
            ? entity.trackList
            : (findTrackListDeep(parsed, 0) || []);
          tracks = rawList.map(normalizeTrackItem).filter(Boolean);
        } catch (_e) {}
      }
    }

    // Fallback: parse main open.spotify.com/playlist/<id> page (initial-state or music:song meta tags)
    if (!tracks.length) {
      try {
        const pageResp = await fetch('https://open.spotify.com/playlist/' + encodeURIComponent(id), { headers });
        if (pageResp.ok) {
          const pHtml = await pageResp.text();
          if (!name) {
            const ogT = pHtml.match(/<meta property="og:title" content="([^"]+)"/i);
            if (ogT) name = ogT[1];
          }
          if (!artwork) {
            const ogI = pHtml.match(/<meta property="og:image" content="([^"]+)"/i);
            if (ogI) artwork = ogI[1];
          }
          const initM = pHtml.match(/<script id="initial-state" type="text\/plain">([^<]+)<\/script>/);
          if (initM) {
            try {
              const initObj = JSON.parse(Buffer.from(initM[1], 'base64').toString('utf8'));
              const rawList2 = findTrackListDeep(initObj, 0) || [];
              tracks = rawList2.map(normalizeTrackItem).filter(Boolean);
            } catch (_e2) {}
          }
          if (!tracks.length) {
            const songUrls = [];
            const songRe = /<meta\s+name="music:song"\s+content="([^"]+)"/gi;
            let sm;
            while ((sm = songRe.exec(pHtml)) && songUrls.length < 25) {
              if (sm[1]) songUrls.push(sm[1]);
            }
            if (songUrls.length) {
              const settled = await Promise.allSettled(songUrls.map(async (u, idx) => {
                const tm = u.match(/track\/([A-Za-z0-9]+)/);
                const trId = tm ? tm[1] : ('tr_' + idx);
                const o = await fetch('https://open.spotify.com/oembed?url=' + encodeURIComponent(u));
                if (!o.ok) return null;
                const d = await o.json();
                return d && d.title ? { index: idx, uid: trId, title: String(d.title).trim(), artist: '', durationMs: 0 } : null;
              }));
              tracks = settled.map(s => s.status === 'fulfilled' ? s.value : null).filter(Boolean);
            }
          }
        }
      } catch (_e3) {}
    }

    if (!name || !artwork) {
      try {
        const oResp = await fetch('https://open.spotify.com/oembed?url=' + encodeURIComponent('https://open.spotify.com/playlist/' + id));
        if (oResp.ok) {
          const oData = await oResp.json();
          if (!name && oData && oData.title) name = oData.title;
          if (!artwork && oData && oData.thumbnail_url) artwork = oData.thumbnail_url;
        }
      } catch (_e4) {}
    }

    const result = {
      ok: true,
      id: id,
      name: name || 'Playlist',
      artwork: artwork || '',
      totalTracks: tracks.length,
      tracks: tracks
    };

    if (tracks.length) {
      if (playlistCache.size > 200) playlistCache.clear();
      playlistCache.set(id, { ts: Date.now(), data: result });
    }
    return sendJson(200, result);
  } catch (err) {
    return sendJson(500, { ok: false, error: 'playlist_parse_error' });
  }
};
