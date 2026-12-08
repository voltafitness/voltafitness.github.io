/* ==========================================================================
   VOLTA OFFICIAL AUDIO & YOUTUBE STREAMER
   Spotify Playlist Link -> All Tracks Extracted -> Official Song Streaming
   Supports direct proxied official studio audio + embeddable official YouTube
   playback, interactive Dynamic Island song seek slider, animated equalizer,
   and navigator.mediaSession integration.
   ========================================================================== */
(function () {
  'use strict';

  var CACHE_KEY = 'volta_yt_pl_cache_v2';
  var CACHE_TTL_MS = 15 * 60 * 1000;
  var SILENT_WAV = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
  var _audioRetryUsed = false;
  var _plCache = {};
  var _ytCache = {};
  var _audioEl = null;
  var _hls = null;
  var _ytPlayer = null;
  var _ytApiReady = false;
  var _ytApiLoading = false;
  var _pendingVideoId = null;
  var _tickTimer = null;
  var _origHub = null;
  var _isSeeking = false;
  var _diAnimClass = '';

  var STATE = {
    active: false,
    plId: '',
    plName: '',
    artwork: '',
    tracks: [],
    trackIdx: 0,
    isPlaying: false,
    loadingTrack: false,
    adPlaying: false,
    mode: '', // 'audio' | 'yt'
    streamUrl: '',
    streamType: '',
    videoId: '',
    altVideoIds: [],
    positionSec: 0,
    durationSec: 0,
    expanded: false
  };

  function isAr() {
    return (typeof store !== 'undefined' && store.lang === 'ar') ||
      document.body.classList.contains('lang-ar') ||
      document.documentElement.lang === 'ar';
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function fmtTime(sec) {
    sec = Math.max(0, Math.floor(Number(sec) || 0));
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function parseDurationTextToSec(txt) {
    if (!txt) return 0;
    var parts = String(txt).trim().split(':').map(function (n) { return parseInt(n, 10) || 0; });
    if (parts.length === 2) return parts[0] * 60 + parts[1];
    if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
    return 0;
  }

  function isStaticHost() {
    try {
      var h = window.location.hostname || '';
      return window.location.protocol === 'file:' || /\.github\.io$/i.test(h);
    } catch (e) {}
    return false;
  }

  function apiBase() {
    if (isStaticHost()) return '';
    return '';
  }

  function loadPersistedCache() {
    try {
      var raw = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}');
      var now = Date.now();
      Object.keys(raw).forEach(function (k) {
        if (raw[k] && raw[k].savedAt && (now - raw[k].savedAt) < CACHE_TTL_MS &&
            Array.isArray(raw[k].tracks) && raw[k].tracks.length) {
          _plCache[k] = raw[k];
        }
      });
    } catch (e) {}
  }

  function persistCache(plId, entry) {
    try {
      if (!entry || !Array.isArray(entry.tracks) || !entry.tracks.length) return;
      var raw = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}');
      raw[plId] = {
        savedAt: Date.now(),
        name: entry.name || '',
        artwork: entry.artwork || '',
        totalTracks: entry.totalTracks || 0,
        tracks: entry.tracks.slice(0, 100)
      };
      localStorage.setItem(CACHE_KEY, JSON.stringify(raw));
    } catch (e) {}
  }

  function parseSpotifyEmbedClientSide(plId) {
    var embedUrl = 'https://open.spotify.com/embed/playlist/' + encodeURIComponent(plId);
    return fetch('https://r.jina.ai/' + embedUrl)
      .then(function (r) { return r.ok ? r.text() : ''; })
      .then(function (md) {
        if (!md) return null;
        var titleM = md.match(/^Title:\s*(.+?)(?:\s*-\s*Spotify.*)?$/m);
        var plName = titleM ? titleM[1].replace(/\s*\|\s*Spotify.*$/i, '').trim() : '';
        var tracks = [];
        var blocks = md.split(/\n(?=\d+\.\s+###\s+)/);
        blocks.forEach(function (blk) {
          var tM = blk.match(/###\s+([^\n\r]+)/);
          if (!tM) return;
          var title = tM[1].trim();
          var aM = blk.match(/####\s+([^\n\r]+)/);
          var artist = aM ? aM[1].replace(/^E\s+/, '').trim() : '';
          var dM = blk.match(/\n(\d{1,2}:\d{2}(?::\d{2})?)\s*(?:\n|$)/);
          var durMs = dM ? parseDurationTextToSec(dM[1]) * 1000 : 0;
          tracks.push({
            index: tracks.length,
            uid: 'sp_' + tracks.length,
            title: title,
            artist: artist,
            durationMs: durMs
          });
        });
        if (!tracks.length) return null;
        return fetch('https://open.spotify.com/oembed?url=' + encodeURIComponent('https://open.spotify.com/playlist/' + plId))
          .then(function (or) { return or.ok ? or.json() : null; })
          .catch(function () { return null; })
          .then(function (oMeta) {
            return {
              ok: true,
              name: plName || (oMeta && oMeta.title) || '',
              artwork: (oMeta && oMeta.thumbnail_url) || '',
              totalTracks: tracks.length,
              tracks: tracks
            };
          });
      })
      .catch(function () { return null; });
  }

  var BUILTIN_PLAYLIST_FALLBACKS = {
    '37i9dQZF1DXe6bgV3TmZOL': { name: 'Heavy Workout', tracks: [
      { title: 'Till I Collapse', artist: 'Eminem, Nate Dogg', durationMs: 297786 },
      { title: 'Lose Yourself', artist: 'Eminem', durationMs: 326000 },
      { title: 'Eye of the Tiger', artist: 'Survivor', durationMs: 245000 },
      { title: 'HUMBLE.', artist: 'Kendrick Lamar', durationMs: 177000 },
      { title: 'Believer', artist: 'Imagine Dragons', durationMs: 204000 }
    ]},
    '37i9dQZF1DX76Wlfdnj7AP': { name: 'Beast Mode', tracks: [
      { title: 'Blinding Lights', artist: 'The Weeknd', durationMs: 200040 },
      { title: 'Save Your Tears', artist: 'The Weeknd', durationMs: 215626 },
      { title: 'POWER', artist: 'Kanye West', durationMs: 292000 },
      { title: 'Stronger', artist: 'Kanye West', durationMs: 311000 },
      { title: 'Cant Hold Us', artist: 'Macklemore & Ryan Lewis', durationMs: 258000 }
    ]},
    '37i9dQZF1DXcBWIGoYBM5M': { name: "Today's Top Hits", tracks: [
      { title: 'Blinding Lights', artist: 'The Weeknd', durationMs: 200040 },
      { title: 'Save Your Tears', artist: 'The Weeknd', durationMs: 215626 },
      { title: 'Starboy', artist: 'The Weeknd, Daft Punk', durationMs: 230453 },
      { title: 'Levitating', artist: 'Dua Lipa', durationMs: 203000 },
      { title: 'As It Was', artist: 'Harry Styles', durationMs: 167000 }
    ]}
  };

  function fetchPlaylistTracks(plId, force) {
    if (!plId) return Promise.resolve({ ok: false, tracks: [] });
    if (!force && _plCache[plId] && Array.isArray(_plCache[plId].tracks) && _plCache[plId].tracks.length) {
      return Promise.resolve({
        ok: true,
        id: plId,
        name: _plCache[plId].name,
        artwork: _plCache[plId].artwork,
        totalTracks: _plCache[plId].totalTracks || _plCache[plId].tracks.length,
        tracks: _plCache[plId].tracks
      });
    }
    if (_plCache[plId] && _plCache[plId]._promise && !force) {
      return _plCache[plId]._promise;
    }
    var serverFetch = isStaticHost()
      ? Promise.resolve(null)
      : fetch(apiBase() + '/api/spotify/playlist-tracks?id=' + encodeURIComponent(plId))
          .then(function (r) { return r.ok ? r.json() : null; })
          .catch(function () { return null; });
    var p = serverFetch
      .then(function (data) {
        if (data && data.ok && Array.isArray(data.tracks) && data.tracks.length) return data;
        return parseSpotifyEmbedClientSide(plId).then(function (cData) {
          if (cData && cData.tracks && cData.tracks.length) return cData;
          if (BUILTIN_PLAYLIST_FALLBACKS[plId]) {
            var fb = BUILTIN_PLAYLIST_FALLBACKS[plId];
            return {
              ok: true,
              name: fb.name,
              artwork: '',
              totalTracks: fb.tracks.length,
              tracks: fb.tracks.map(function (t, i) { return Object.assign({ index: i, uid: 'fb_' + i }, t); })
            };
          }
          return data;
        });
      })
      .then(function (data) {
        if (data && data.ok && Array.isArray(data.tracks) && data.tracks.length) {
          var entry = {
            savedAt: Date.now(),
            name: data.name || '',
            artwork: data.artwork || '',
            totalTracks: data.totalTracks || data.tracks.length,
            tracks: data.tracks
          };
          _plCache[plId] = entry;
          persistCache(plId, entry);
          syncPlaylistMetaToUser(plId, entry);
          return Object.assign({ ok: true, id: plId }, entry);
        }
        if (_plCache[plId]) delete _plCache[plId]._promise;
        return { ok: false, id: plId, name: (data && data.name) || '', artwork: (data && data.artwork) || '', tracks: [] };
      })
      .catch(function () {
        if (_plCache[plId]) delete _plCache[plId]._promise;
        return { ok: false, id: plId, tracks: [] };
      });
    _plCache[plId] = Object.assign(_plCache[plId] || {}, { _promise: p });
    return p;
  }

  function syncPlaylistMetaToUser(plId, entry) {
    try {
      var sess = (typeof store !== 'undefined' && store.session) ? store.session : localStorage.getItem('volta_session');
      if (!sess || typeof getUser !== 'function' || typeof saveUser !== 'function') return;
      var u = getUser(sess);
      if (!u || !u.profile || !Array.isArray(u.profile.spotifyPlaylists)) return;
      var changed = false;
      u.profile.spotifyPlaylists.forEach(function (pl) {
        if (pl && pl.id === plId) {
          if (entry.name && (!pl.name || /^Spotify Playlist/i.test(pl.name) || pl.name !== entry.name)) {
            pl.name = entry.name;
            changed = true;
          }
          if (entry.artwork && !pl.artwork) {
            pl.artwork = entry.artwork;
            changed = true;
          }
        }
      });
      if (changed) saveUser(sess, u);
    } catch (e) {}
  }

  var REMIX_BLOCK_CLIENT_RE = /\b(slowed|reverb|mix|mashup|remix|sped\s*up|speed\s*up|spedup|8d|nightcore|instrumental|karaoke|cover|live|concert|acoustic|pitched|bootleg|edit|vip|version|radio\s*edit|tribute|lofi|lo-fi|bass\s*boosted|1\s*hour|loop|extended|chopped|screwed|tiktok|phonk|fan\s*made|fanmade|amv|gmv|flip|rework|type\s*beat)\b/i;

  function cleanTrackTitleClient(raw) {
    return String(raw || '')
      .replace(/\s*[\(\[]\s*(?:feat\.?|ft\.?|with|prod\.?|from\s+[^)\]]*|remaster(?:ed)?[^)\]]*|deluxe[^)\]]*|bonus\s+track[^)\]]*|mono|stereo|explicit|clean|\d{4}\s+remaster[^)\]]*)\s*[\)\]]/gi, '')
      .replace(/\s*-\s*(?:\d{4}\s*)?(?:remaster(?:ed)?|single\s*version|album\s*version|radio\s*edit|from\s+["']?[^-]+["']?|deluxe|bonus\s*track).*$/i, '')
      .replace(/\s+(?:feat\.?|ft\.?)\s+[^-|()\[\]]+$/i, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  function resolveYoutubeClientSide(title, artist, durationMs) {
    var cleaned = cleanTrackTitleClient(title);
    var q = [artist, cleaned, 'official audio'].filter(Boolean).join(' ');
    var searchUrl = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q);
    return fetch('https://r.jina.ai/' + searchUrl)
      .then(function (r) { return r.ok ? r.text() : ''; })
      .then(function (md) {
        if (!md) return null;
        var re = /\[([^\]]+)\]\(https:\/\/www\.youtube\.com\/watch\?v=([A-Za-z0-9_-]{11})[^)]*\)/g;
        var m;
        var seen = {};
        var candidates = [];
        var norm = function (s) { return String(s || '').toLowerCase().replace(/[^a-z0-9\u0600-\u06ff\s]/g, ' '); };
        var titleWords = norm(cleaned).split(/\s+/).filter(function (w) { return w.length > 1; });
        var artistWords = norm(artist).split(/\s+/).filter(function (w) { return w.length > 1; });
        while ((m = re.exec(md)) !== null) {
          var vTitle = String(m[1] || '').trim();
          var vid = m[2];
          if (!vid || seen[vid] || /^!\[/.test(vTitle) || vTitle.length < 3) continue;
          seen[vid] = true;
          var bm = vTitle.match(REMIX_BLOCK_CLIENT_RE);
          if (bm && cleaned.toLowerCase().indexOf(bm[1].toLowerCase()) === -1) continue;
          var hay = norm(vTitle);
          if (titleWords.length) {
            var hit = titleWords.filter(function (w) { return hay.indexOf(w) !== -1; }).length;
            if (hit < Math.max(1, Math.floor(titleWords.length * 0.5))) continue;
          }
          var score = 0;
          if (/official\s*(audio|lyric)/i.test(vTitle)) score += 18;
          else if (/lyrics|audio/i.test(vTitle)) score += 12;
          else if (/official\s*(music\s*video|video)/i.test(vTitle)) score += 6;
          if (artistWords.length && artistWords.some(function (w) { return hay.indexOf(w) !== -1; })) score += 8;
          candidates.push({ videoId: vid, ytTitle: vTitle, score: score });
        }
        if (!candidates.length) return null;
        candidates.sort(function (a, b) { return b.score - a.score; });
        return {
          ok: true,
          videoId: candidates[0].videoId,
          altVideoIds: candidates.slice(1, 5).map(function (c) { return c.videoId; }),
          ytTitle: candidates[0].ytTitle,
          thumbnail: 'https://i.ytimg.com/vi/' + candidates[0].videoId + '/hqdefault.jpg',
          streamUrl: '',
          streamType: 'yt',
          streamDurationSec: durationMs ? Math.round(durationMs / 1000) : 0
        };
      })
      .catch(function () { return null; });
  }

  function resolveYoutubeTrack(title, artist, durationMs, fresh) {
    var key = (title || '') + '|||' + (artist || '') + '|||' + (durationMs || 0);
    if (!fresh && _ytCache[key] && (Date.now() - _ytCache[key].ts) < 60000) {
      return Promise.resolve(_ytCache[key].data);
    }
    var qs = '/api/youtube/resolve?title=' + encodeURIComponent(title || '') +
      '&artist=' + encodeURIComponent(artist || '') +
      (durationMs ? ('&durationMs=' + encodeURIComponent(String(durationMs))) : '') +
      (fresh ? '&fresh=1' : '');
    var serverResolve = isStaticHost()
      ? Promise.resolve(null)
      : fetch(apiBase() + qs)
          .then(function (r) { return r.ok ? r.json() : null; })
          .catch(function () { return null; });
    return serverResolve
      .then(function (data) {
        if (data && data.ok && (data.streamUrl || data.videoId)) return data;
        return resolveYoutubeClientSide(title, artist, durationMs);
      })
      .then(function (data) {
        if (data && data.ok && (data.streamUrl || data.videoId)) {
          _ytCache[key] = { ts: Date.now(), data: data };
          return data;
        }
        return null;
      })
      .catch(function () { return null; });
  }

  function ensureAudioEl() {
    if (_audioEl) return _audioEl;
    _audioEl = document.getElementById('volta-audio-el');
    if (!_audioEl) {
      _audioEl = document.createElement('audio');
      _audioEl.id = 'volta-audio-el';
      _audioEl.setAttribute('playsinline', '');
      _audioEl.preload = 'auto';
      _audioEl.style.display = 'none';
      document.body.appendChild(_audioEl);
    }
    function isRealAudioSrc() {
      var s = String((_audioEl && (_audioEl.currentSrc || _audioEl.src)) || '');
      return s && s.indexOf('data:') !== 0;
    }
    _audioEl.addEventListener('playing', function () {
      if (STATE.mode !== 'audio' || !isRealAudioSrc()) return;
      STATE.isPlaying = true;
      STATE.loadingTrack = false;
      if (isFinite(_audioEl.duration) && _audioEl.duration > 1) {
        STATE.durationSec = Math.round(_audioEl.duration);
      }
      renderIsland();
      highlightActiveTrackRows();
      updateMediaSession();
    });
    _audioEl.addEventListener('pause', function () {
      if (STATE.mode !== 'audio' || _audioEl.ended || !isRealAudioSrc()) return;
      STATE.isPlaying = false;
      renderIsland();
      highlightActiveTrackRows();
      updateMediaSession();
    });
    _audioEl.addEventListener('loadedmetadata', function () {
      if (STATE.mode !== 'audio' || !isRealAudioSrc()) return;
      if (isFinite(_audioEl.duration) && _audioEl.duration > 1) {
        STATE.durationSec = Math.round(_audioEl.duration);
        updateIslandProgressInPlace();
        updateMediaSession();
      }
    });
    _audioEl.addEventListener('timeupdate', function () {
      if (STATE.mode !== 'audio' || !STATE.active || _isSeeking || !isRealAudioSrc()) return;
      STATE.positionSec = _audioEl.currentTime || 0;
      if (isFinite(_audioEl.duration) && _audioEl.duration > 1) {
        STATE.durationSec = Math.round(_audioEl.duration);
      }
      updateIslandProgressInPlace();
    });
    _audioEl.addEventListener('ended', function () {
      if (STATE.mode !== 'audio' || STATE.loadingTrack || !STATE.active || !isRealAudioSrc()) return;
      stepTrack(1);
    });
    _audioEl.addEventListener('error', function () {
      if (STATE.mode !== 'audio' || STATE.loadingTrack || !STATE.active || !isRealAudioSrc()) return;
      var tr = STATE.tracks[STATE.trackIdx];
      if (!_audioRetryUsed && tr) {
        _audioRetryUsed = true;
        resolveYoutubeTrack(tr.title, tr.artist, tr.durationMs, true).then(function (freshRes) {
          if (!STATE.active) return;
          if (freshRes && freshRes.streamUrl) {
            playDirectAudio(freshRes.streamUrl, freshRes.streamType || 'audio', false);
          } else if (STATE.videoId) {
            playViaYoutubeIframe(STATE.videoId);
          } else {
            STATE.isPlaying = false;
            STATE.loadingTrack = false;
            renderIsland();
          }
        });
        return;
      }
      if (STATE.videoId) {
        playViaYoutubeIframe(STATE.videoId);
      } else {
        STATE.isPlaying = false;
        STATE.loadingTrack = false;
        renderIsland();
      }
    });
    return _audioEl;
  }

  function stopHls() {
    if (_hls) {
      try { _hls.destroy(); } catch (e) {}
      _hls = null;
    }
  }

  function playDirectAudio(streamUrl, streamType, canRetryFresh) {
    stopHls();
    try { if (_ytPlayer && _ytPlayer.pauseVideo) _ytPlayer.pauseVideo(); } catch (e) {}
    stopTicker();

    var audio = ensureAudioEl();
    audio.loop = false;
    STATE.mode = 'audio';
    STATE.streamUrl = streamUrl;
    STATE.streamType = streamType || 'hls';

    var canNativeHls = !!(audio.canPlayType && audio.canPlayType('application/vnd.apple.mpegurl'));
    if (streamType === 'hls' && !canNativeHls && window.Hls && window.Hls.isSupported()) {
      _hls = new window.Hls({ enableWorker: false, lowLatencyMode: false });
      _hls.loadSource(streamUrl);
      _hls.attachMedia(audio);
      _hls.on(window.Hls.Events.MANIFEST_PARSED, function () {
        if (!STATE.active || STATE.mode !== 'audio') return;
        audio.play().catch(function () {
          STATE.isPlaying = false;
          renderIsland();
        });
      });
      _hls.on(window.Hls.Events.ERROR, function (_ev, data) {
        if (data && data.fatal) {
          stopHls();
          var tr = STATE.tracks[STATE.trackIdx];
          if (canRetryFresh && tr) {
            resolveYoutubeTrack(tr.title, tr.artist, tr.durationMs, true).then(function (freshRes) {
              if (!STATE.active) return;
              if (freshRes && freshRes.streamUrl) playDirectAudio(freshRes.streamUrl, freshRes.streamType, false);
              else if (STATE.videoId) playViaYoutubeIframe(STATE.videoId);
            });
          } else if (STATE.videoId) {
            playViaYoutubeIframe(STATE.videoId);
          }
        }
      });
    } else {
      audio.src = streamUrl;
      audio.load();
      var playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(function (err) {
          if (!STATE.active || STATE.mode !== 'audio') return;
          if (err && err.name === 'AbortError') {
            setTimeout(function () {
              if (STATE.active && STATE.mode === 'audio') {
                audio.play().catch(function () {});
              }
            }, 120);
            return;
          }
          if (STATE.videoId) {
            playViaYoutubeIframe(STATE.videoId);
          } else {
            STATE.isPlaying = false;
            renderIsland();
          }
        });
      }
      var _wdUrl = streamUrl;
      setTimeout(function () {
        if (!STATE.active || STATE.mode !== 'audio' || STATE.streamUrl !== _wdUrl) return;
        if ((audio.readyState === 0 || audio.error) && STATE.videoId) {
          playViaYoutubeIframe(STATE.videoId);
        }
      }, 6500);
    }
  }

  function ensureYtHost() {
    var host = document.getElementById('volta-yt-player-host');
    if (!host) {
      host = document.createElement('div');
      host.id = 'volta-yt-player-host';
      var inner = document.createElement('div');
      inner.id = 'volta-yt-iframe';
      host.appendChild(inner);
      document.body.appendChild(host);
    }
    return host;
  }

  function createYtPlayerInstance() {
    if (_ytPlayer || !window.YT || typeof window.YT.Player !== 'function') return;
    ensureYtHost();
    try {
      _ytPlayer = new window.YT.Player('volta-yt-iframe', {
        height: '120',
        width: '214',
        playerVars: {
          autoplay: 1,
          controls: 0,
          disablekb: 1,
          fs: 0,
          modestbranding: 1,
          rel: 0,
          playsinline: 1,
          origin: window.location.origin
        },
        events: {
          onReady: function () {
            _ytApiReady = true;
            if (_pendingVideoId) {
              var vid = _pendingVideoId;
              _pendingVideoId = null;
              try {
                _ytPlayer.loadVideoById(vid);
                _ytPlayer.playVideo();
                startTicker();
              } catch (e) {}
            }
          },
          onStateChange: function (ev) {
            if (STATE.mode !== 'yt' || !window.YT || !window.YT.PlayerState) return;
            var st = ev.data;
            if (st === window.YT.PlayerState.PLAYING) {
              STATE.isPlaying = true;
              STATE.loadingTrack = false;
              try {
                var dur = _ytPlayer.getDuration ? _ytPlayer.getDuration() : 0;
                if (dur > 1) STATE.durationSec = Math.round(dur);
              } catch (e) {}
              startTicker();
              updateMediaSession();
              renderIsland();
              highlightActiveTrackRows();
            } else if (st === window.YT.PlayerState.PAUSED) {
              STATE.isPlaying = false;
              STATE.loadingTrack = false;
              stopTicker();
              updateMediaSession();
              renderIsland();
              highlightActiveTrackRows();
            } else if (st === window.YT.PlayerState.ENDED) {
              stepTrack(1);
            }
          },
          onError: function () {
            if (STATE.mode !== 'yt') return;
            if (Array.isArray(STATE.altVideoIds) && STATE.altVideoIds.length) {
              var nextVid = STATE.altVideoIds.shift();
              STATE.videoId = nextVid;
              playViaYoutubeIframe(nextVid);
              return;
            }
            STATE.isPlaying = false;
            STATE.loadingTrack = false;
            renderIsland();
          }
        }
      });
    } catch (e) {}
  }

  function ensureYtApi() {
    ensureYtHost();
    if (window.YT && typeof window.YT.Player === 'function') {
      createYtPlayerInstance();
      return;
    }
    if (_ytApiLoading) return;
    _ytApiLoading = true;
    var prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () {
      try { if (typeof prevReady === 'function') prevReady(); } catch (e) {}
      createYtPlayerInstance();
    };
    if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
      var s = document.createElement('script');
      s.src = 'https://www.youtube.com/iframe_api';
      s.async = true;
      document.head.appendChild(s);
    }
  }

  function ytSendCommand(func, args) {
    if (_ytPlayer && typeof _ytPlayer[func] === 'function') {
      try { return _ytPlayer[func].apply(_ytPlayer, args || []); } catch (e) {}
    }
    var ifr = document.querySelector('#volta-yt-player-host iframe');
    if (ifr && ifr.contentWindow) {
      try {
        ifr.contentWindow.postMessage(JSON.stringify({
          event: 'command',
          func: func,
          args: args || []
        }), '*');
      } catch (e) {}
    }
  }

  function installYtMessageBridge() {
    if (window._voltaYtMsgBridge) return;
    window._voltaYtMsgBridge = true;
    window.addEventListener('message', function (ev) {
      if (STATE.mode !== 'yt' || !STATE.active) return;
      if (!ev || typeof ev.data !== 'string' || ev.data.charAt(0) !== '{') return;
      try {
        var msg = JSON.parse(ev.data);
        if (msg.event === 'infoDelivery' && msg.info) {
          var trCur = STATE.tracks[STATE.trackIdx] || {};
          var expSec = trCur.durationMs ? Math.round(trCur.durationMs / 1000) : 0;
          var nextAd = STATE.adPlaying;
          if (msg.info.videoData && msg.info.videoData.video_id && STATE.videoId) {
            nextAd = (msg.info.videoData.video_id !== STATE.videoId);
          } else if (typeof msg.info.duration === 'number' && msg.info.duration > 2 && expSec > 60) {
            if (msg.info.duration < Math.min(46, expSec * 0.45)) nextAd = true;
            else if (msg.info.duration >= Math.max(46, expSec * 0.5)) nextAd = false;
          }
          if (nextAd !== STATE.adPlaying) {
            STATE.adPlaying = nextAd;
            renderIsland();
          }
          if (typeof msg.info.currentTime === 'number' && !_isSeeking) {
            STATE.positionSec = msg.info.currentTime;
            updateIslandProgressInPlace();
          }
          if (typeof msg.info.duration === 'number' && msg.info.duration > 1 && !STATE.adPlaying) {
            STATE.durationSec = Math.round(msg.info.duration);
          }
          if (typeof msg.info.playerState === 'number') {
            var st = msg.info.playerState;
            if (st === 1) {
              STATE.isPlaying = true;
              STATE.loadingTrack = false;
              renderIsland();
              highlightActiveTrackRows();
              updateMediaSession();
            } else if (st === 2) {
              STATE.isPlaying = false;
              renderIsland();
              highlightActiveTrackRows();
              updateMediaSession();
            } else if (st === 0 && !STATE.adPlaying) {
              stepTrack(1);
            }
          }
        }
      } catch (e) {}
    });
  }

  function mountDirectYtIframe(videoId) {
    var host = ensureYtHost();
    host.innerHTML = '';
    var ifr = document.createElement('iframe');
    ifr.id = 'volta-yt-iframe';
    ifr.width = '214';
    ifr.height = '120';
    ifr.allow = 'autoplay; encrypted-media; picture-in-picture';
    ifr.setAttribute('allowfullscreen', '');
    ifr.style.border = '0';
    var origin = encodeURIComponent(window.location.origin || 'http://127.0.0.1');
    ifr.src = 'https://www.youtube.com/embed/' + encodeURIComponent(videoId) +
      '?autoplay=1&enablejsapi=1&controls=0&playsinline=1&rel=0&origin=' + origin;
    ifr.addEventListener('load', function () {
      try {
        if (ifr.contentWindow) {
          ifr.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 'volta-yt' }), '*');
          setTimeout(function () { ytSendCommand('playVideo'); }, 250);
        }
      } catch (e) {}
    });
    host.appendChild(ifr);
    _ytPlayer = null;
    _ytApiReady = false;
  }

  function playViaYoutubeIframe(videoId) {
    if (!videoId) return;
    stopHls();
    try { if (_audioEl) { _audioEl.pause(); _audioEl.removeAttribute('src'); } } catch (e) {}
    STATE.mode = 'yt';
    installYtMessageBridge();
    ensureYtApi();
    if (_ytPlayer && _ytApiReady && typeof _ytPlayer.loadVideoById === 'function') {
      try {
        _ytPlayer.loadVideoById(videoId);
        if (typeof _ytPlayer.playVideo === 'function') _ytPlayer.playVideo();
        startTicker();
        return;
      } catch (e) {}
    }
    // Mount real iframe directly with enablejsapi=1 so it loads immediately even if iframe_api hasn't ready-fired
    mountDirectYtIframe(videoId);
    startTicker();
  }

  function startTicker() {
    stopTicker();
    _tickTimer = setInterval(function () {
      if (!STATE.active || STATE.mode !== 'yt' || _isSeeking) return;
      if (_ytPlayer && _ytApiReady && typeof _ytPlayer.getCurrentTime === 'function') {
        try {
          var cur = _ytPlayer.getCurrentTime();
          var dur = _ytPlayer.getDuration ? _ytPlayer.getDuration() : 0;
          if (typeof cur === 'number' && !isNaN(cur)) STATE.positionSec = cur;
          if (typeof dur === 'number' && dur > 1) STATE.durationSec = Math.round(dur);
        } catch (e) {}
      }
      updateIslandProgressInPlace();
    }, 450);
  }

  function stopTicker() {
    if (_tickTimer) {
      clearInterval(_tickTimer);
      _tickTimer = null;
    }
  }

  function seekToSliderValue(rawVal, commitSeek) {
    var dur = STATE.durationSec || 0;
    if (dur <= 0) return;
    var frac = Math.max(0, Math.min(1, Number(rawVal) / 1000));
    var targetSec = frac * dur;
    STATE.positionSec = targetSec;
    updateIslandProgressInPlace(true);

    if (commitSeek) {
      if (STATE.mode === 'audio' && _audioEl) {
        try { _audioEl.currentTime = targetSec; } catch (e) {}
      } else if (STATE.mode === 'yt') {
        ytSendCommand('seekTo', [targetSec, true]);
      }
      updateMediaSession();
    }
  }

  function onSeekInput(el) {
    _isSeeking = true;
    seekToSliderValue(el.value, false);
  }

  function onSeekChange(el) {
    seekToSliderValue(el.value, true);
    _isSeeking = false;
  }

  function updateMediaSession() {
    try {
      if (!('mediaSession' in navigator) || !STATE.active) return;
      var tr = STATE.tracks[STATE.trackIdx] || {};
      var art = STATE.artwork ? [{ src: STATE.artwork, sizes: '300x300', type: 'image/jpeg' }] : [];
      if (typeof MediaMetadata === 'function') {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: tr.title || STATE.plName || 'Volta Audio',
          artist: tr.artist || 'Volta Official Audio',
          album: STATE.plName || 'Volta Playlist',
          artwork: art
        });
      }
      navigator.mediaSession.playbackState = STATE.isPlaying ? 'playing' : 'paused';
      navigator.mediaSession.setActionHandler('play', function () { resume(); });
      navigator.mediaSession.setActionHandler('pause', function () { pause(); });
      navigator.mediaSession.setActionHandler('nexttrack', function () { stepTrack(1); });
      navigator.mediaSession.setActionHandler('previoustrack', function () { stepTrack(-1); });
      if (navigator.mediaSession.setPositionState && STATE.durationSec > 0) {
        navigator.mediaSession.setPositionState({
          duration: STATE.durationSec,
          playbackRate: STATE.isPlaying ? 1 : 0,
          position: Math.min(STATE.positionSec, STATE.durationSec)
        });
      }
    } catch (e) {}
  }

  function hideSpotifyPreviewEmbed(container) {
    if (!container) return;
    container.querySelectorAll('.volta-sp-slot, iframe[src*="spotify.com"]').forEach(function (el) {
      el.style.setProperty('display', 'none', 'important');
    });
  }

  function renderPlaylistCardTracks(card, data, fallbackPlId) {
    if (!card) return;
    var plId = card.getAttribute('data-spotify-card') || fallbackPlId || '';
    if (!plId) {
      var sl = card.querySelector('.volta-sp-slot[data-spotify-id]');
      if (sl) plId = sl.getAttribute('data-spotify-id') || '';
    }
    if (!plId) return;

    var head = card.querySelector('.sp-prof-card-head, .music-playlist-head');
    if (head && data && data.name && data.name !== 'Playlist') {
      var titleEl = head.querySelector('.sp-prof-title, .sp-prof-card-title b, b');
      if (titleEl && /^Spotify Playlist|^Playlist/i.test(titleEl.textContent || '')) {
        titleEl.textContent = data.name;
      }
    }
    if (head && data && data.tracks && data.tracks.length) {
      var countEl = head.querySelector('.sp-pl-count');
      if (!countEl) {
        countEl = document.createElement('span');
        countEl.className = 'sp-pl-count';
        var acts = head.querySelector('.sp-prof-actions, .sp-prof-card-actions, .sp-mini-btn.play');
        if (acts) head.insertBefore(countEl, acts);
        else head.appendChild(countEl);
      }
      countEl.textContent = data.tracks.length + (isAr() ? ' أغنية' : ' songs');
    }

    hideSpotifyPreviewEmbed(card);

    var box = card.querySelector('.sp-track-list');
    if (!box) {
      box = document.createElement('div');
      box.className = 'sp-track-list';
      box.setAttribute('data-pl-id', plId);
      card.appendChild(box);
    }

    if (!data || !Array.isArray(data.tracks) || !data.tracks.length) {
      box.innerHTML = '<div class="sp-track-empty">' +
        '<span><i class="fa-solid fa-headphones"></i> ' +
          (isAr() ? 'تعذر جلب الأغاني حالياً' : 'Could not spot songs yet') +
        '</span>' +
        '<button type="button" class="sp-track-retry-btn" onclick="VoltaYtPlayer.retryPlaylist(\'' + esc(plId) + '\')">' +
          '<i class="fa-solid fa-rotate-right"></i> ' + (isAr() ? 'إعادة المحاولة' : 'Retry') +
        '</button>' +
      '</div>';
      return;
    }

    box.innerHTML = data.tracks.map(function (tr, idx) {
      var active = STATE.active && STATE.plId === plId && STATE.trackIdx === idx;
      var durTxt = tr.durationMs ? fmtTime(Math.round(tr.durationMs / 1000)) : '';
      return '<button type="button" class="sp-track-row' + (active ? ' is-active' : '') + '" data-track-idx="' + idx + '" onclick="VoltaYtPlayer.playTrack(\'' + esc(plId) + '\',' + idx + ')">' +
        '<span class="sp-track-num">' + (active && STATE.isPlaying ? '<i class="fa-solid fa-volume-high"></i>' : (idx + 1)) + '</span>' +
        '<span class="sp-track-info">' +
          '<span class="sp-track-name">' + esc(tr.title) + '</span>' +
          (tr.artist ? '<span class="sp-track-artist">' + esc(tr.artist) + '</span>' : '') +
        '</span>' +
        (durTxt ? '<span class="sp-track-dur">' + esc(durTxt) + '</span>' : '') +
      '</button>';
    }).join('');
  }

  function hydrateCardWithTracks(card, plId, force) {
    if (!card || !plId) return;
    hideSpotifyPreviewEmbed(card);
    var box = card.querySelector('.sp-track-list');
    if (!box) {
      box = document.createElement('div');
      box.className = 'sp-track-list';
      box.setAttribute('data-pl-id', plId);
      box.innerHTML = '<div class="sp-track-loading"><i class="fa-solid fa-spinner fa-spin"></i> ' +
        (isAr() ? 'جاري فحص أغاني القائمة...' : 'Checking songs in playlist...') + '</div>';
      card.appendChild(box);
    }
    fetchPlaylistTracks(plId, !!force).then(function (res) {
      renderPlaylistCardTracks(card, res, plId);
    });
  }

  function retryPlaylist(plId) {
    if (!plId) return;
    delete _plCache[plId];
    document.querySelectorAll('.sp-track-list[data-pl-id="' + plId + '"]').forEach(function (box) {
      box.innerHTML = '<div class="sp-track-loading"><i class="fa-solid fa-spinner fa-spin"></i> ' +
        (isAr() ? 'جاري فحص أغاني القائمة...' : 'Checking songs in playlist...') + '</div>';
    });
    fetchPlaylistTracks(plId, true).then(function (res) {
      document.querySelectorAll('#profile-spotify-slot .sp-prof-card[data-spotify-card="' + plId + '"], #music-grid .music-playlist-card, #session-playlist-container').forEach(function (card) {
        var cid = card.getAttribute('data-spotify-card') || (card.querySelector('.volta-sp-slot[data-spotify-id]') && card.querySelector('.volta-sp-slot[data-spotify-id]').getAttribute('data-spotify-id'));
        if (cid === plId) renderPlaylistCardTracks(card, res, plId);
      });
    });
  }

  function highlightActiveTrackRows() {
    document.querySelectorAll('.sp-track-list').forEach(function (list) {
      var listPl = list.getAttribute('data-pl-id');
      list.querySelectorAll('.sp-track-row').forEach(function (row) {
        var idx = parseInt(row.getAttribute('data-track-idx'), 10);
        var isAct = STATE.active && listPl === STATE.plId && idx === STATE.trackIdx;
        row.classList.toggle('is-active', isAct);
        var numEl = row.querySelector('.sp-track-num');
        if (numEl) {
          numEl.innerHTML = (isAct && STATE.isPlaying)
            ? '<i class="fa-solid fa-volume-high"></i>'
            : String(idx + 1);
        }
      });
    });
  }

  function hydrateAllVisibleCards() {
    // 1. Profile playlists (#profile-spotify-slot)
    document.querySelectorAll('#profile-spotify-slot .sp-prof-card[data-spotify-card]').forEach(function (card) {
      var plId = card.getAttribute('data-spotify-card');
      if (plId) hydrateCardWithTracks(card, plId);
    });

    // 2. Music tab, MoodMorph, and Meditation playlists (.music-playlist-card)
    document.querySelectorAll('#music-grid .music-playlist-card, #playlist-container .music-playlist-card, #meditation-audio .music-playlist-card').forEach(function (card) {
      var head = card.querySelector('.music-playlist-head');
      var slot = card.querySelector('.volta-sp-slot[data-spotify-id]');
      if (!slot) return;
      var plId = slot.getAttribute('data-spotify-id');
      var plName = slot.getAttribute('data-spotify-name') || 'Workout Music';
      if (!plId) return;
      if (head && !head.querySelector('.sp-mini-btn.play')) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'sp-mini-btn play';
        btn.style.marginInlineStart = 'auto';
        btn.title = isAr() ? 'تشغيل في الجزيرة الديناميكية' : 'Play in Dynamic Island';
        btn.innerHTML = '<i class="fa-solid fa-play"></i>';
        btn.onclick = function (e) {
          e.stopPropagation();
          VoltaMediaHub.activatePlaylist({ id: plId, name: plName });
        };
        head.appendChild(btn);
      }
      hydrateCardWithTracks(card, plId);
    });

    // 3. Active workout session recommended playlist (#session-playlist-container)
    var sessCard = document.getElementById('session-playlist-container');
    if (sessCard) {
      var sessSlot = sessCard.querySelector('.volta-sp-slot[data-spotify-id]');
      if (sessSlot) {
        var sessPlId = sessSlot.getAttribute('data-spotify-id');
        if (sessPlId) hydrateCardWithTracks(sessCard, sessPlId);
      }
    }
  }

  function ensureIslandRoot() {
    var el = document.getElementById('volta-dynamic-island');
    if (!el) {
      el = document.createElement('div');
      el.id = 'volta-dynamic-island';
      el.className = 'volta-di-wrap';
      document.body.appendChild(el);
    }
    return el;
  }

  function updateIslandProgressInPlace(fromSlider) {
    var el = document.getElementById('volta-dynamic-island');
    if (!el || !STATE.active) return;
    var curEl = el.querySelector('.di-time-cur');
    var durEl = el.querySelector('.di-time-dur');
    var fillEl = el.querySelector('.di-progress-fill');
    var sliderEl = el.querySelector('.di-seek-slider');
    if (curEl) curEl.textContent = fmtTime(STATE.positionSec);
    if (durEl) durEl.textContent = STATE.durationSec > 0 ? fmtTime(STATE.durationSec) : '--:--';
    var pct = STATE.durationSec > 0
      ? Math.min(100, Math.max(0, (STATE.positionSec / STATE.durationSec) * 100))
      : 0;
    if (fillEl) fillEl.style.width = pct.toFixed(1) + '%';
    if (sliderEl && !fromSlider && !_isSeeking) {
      sliderEl.value = String(Math.round(pct * 10));
    }
  }

  function renderIsland() {
    var el = ensureIslandRoot();
    if (!STATE.active) {
      el.classList.remove('visible', 'is-playing', 'expanded');
      el.removeAttribute('data-yt-render-key');
      el.innerHTML = '';
      return;
    }

    el.classList.add('visible');
    el.classList.toggle('is-playing', !!STATE.isPlaying);
    el.classList.toggle('expanded', !!STATE.expanded);

    var tr = STATE.tracks[STATE.trackIdx] || {};
    var title = tr.title || STATE.plName || (isAr() ? 'قائمة التشغيل' : 'Playlist');
    var sub = STATE.adPlaying
      ? (isAr() ? 'جاري التحميل (إعلان) — أقل من دقيقة...' : 'Song still loading — ready in <1 min')
      : (STATE.loadingTrack
        ? (isAr() ? 'جاري التحميل — ستكون جاهزة في أقل من دقيقة...' : 'Loading song — ready in under a minute...')
        : ((tr.artist ? (tr.artist + ' · ') : '') + (STATE.plName || 'Volta Audio')));
    var artSrc = (tr && tr.thumbnail) || STATE.artwork || '';
    var artHtml = artSrc
      ? '<img class="di-art" src="' + esc(artSrc) + '" alt="" onerror="this.style.display=\'none\'">'
      : '<span class="di-art di-art-fallback"><i class="fa-solid fa-headphones"></i></span>';

    var pct = STATE.durationSec > 0
      ? Math.min(100, Math.max(0, (STATE.positionSec / STATE.durationSec) * 100))
      : 0;

    var existingKey = el.getAttribute('data-yt-render-key');
    var nextKey = [STATE.plId, STATE.trackIdx, STATE.expanded ? '1' : '0', STATE.isPlaying ? 'p' : 's', STATE.loadingTrack ? 'l' : 'r', STATE.adPlaying ? 'ad' : 'ok'].join('|');
    if (existingKey === nextKey && (el.querySelector('.di-pill') || el.querySelector('.di-card'))) {
      updateIslandProgressInPlace();
      return;
    }
    el.setAttribute('data-yt-render-key', nextKey);

    // Crucial: apply .playing class on .di-eq so CSS equalizer keyframes animate
    var eqHtml = '<span class="di-eq' + (STATE.isPlaying ? ' playing' : '') + '" aria-hidden="true"><i></i><i></i><i></i></span>';
    var playIco = STATE.isPlaying ? 'fa-pause' : 'fa-play';
    var animCls = _diAnimClass ? (' ' + _diAnimClass) : '';
    _diAnimClass = '';
    var adBannerHtml = STATE.adPlaying
      ? ('<div class="di-ad-notice"><i class="fa-solid fa-hourglass-half"></i><span>' +
          (isAr()
            ? 'الأغنية قيد التحميل وستكون جاهزة في أقل من دقيقة (أو استخدم إضافة مانع إعلانات إن أمكن).'
            : 'Song is still loading and will be ready in under a minute (or use an ad blocker extension if possible).') +
        '</span></div>')
      : '';

    if (!STATE.expanded) {
      el.innerHTML =
        '<div class="di-pill' + animCls + '" onclick="VoltaYtPlayer.toggleExpand(true)">' +
          artHtml +
          '<div class="di-compact-meta">' +
            '<div class="di-compact-title">' + esc(title) + '</div>' +
            '<div class="di-compact-sub">' + esc(sub) + '</div>' +
          '</div>' +
          eqHtml +
          '<button type="button" class="di-ctrl-btn" onclick="event.stopPropagation();VoltaMediaHub.togglePlay()" aria-label="' + (STATE.isPlaying ? 'Pause' : 'Play') + '">' +
            '<i class="fa-solid ' + playIco + '"></i>' +
          '</button>' +
        '</div>';
    } else {
      el.innerHTML =
        '<div class="di-card' + animCls + '">' +
          '<div class="di-card-top" onclick="VoltaYtPlayer.toggleExpand(false)">' +
            artHtml +
            '<div class="di-card-meta">' +
              '<div class="di-card-title">' + esc(title) + '</div>' +
              '<div class="di-card-sub">' + esc(sub) + '</div>' +
            '</div>' +
            eqHtml +
            '<button type="button" class="di-close-btn" onclick="event.stopPropagation();VoltaMediaHub.closeIsland()" aria-label="Close">' +
              '<i class="fa-solid fa-xmark"></i>' +
            '</button>' +
          '</div>' +
          adBannerHtml +
          '<div class="di-progress-row">' +
            '<span class="di-time di-time-cur">' + fmtTime(STATE.positionSec) + '</span>' +
            '<div class="di-progress-bar">' +
              '<div class="di-progress-fill" style="width:' + pct.toFixed(1) + '%;"></div>' +
              '<input type="range" class="di-seek-slider" min="0" max="1000" value="' + Math.round(pct * 10) + '" aria-label="Seek song position" oninput="VoltaYtPlayer.onSeekInput(this)" onchange="VoltaYtPlayer.onSeekChange(this)" />' +
            '</div>' +
            '<span class="di-time di-time-dur">' + (STATE.durationSec > 0 ? fmtTime(STATE.durationSec) : '--:--') + '</span>' +
          '</div>' +
          '<div class="di-controls">' +
            '<button type="button" class="di-ctrl-btn" onclick="VoltaMediaHub.prevPlaylist()" aria-label="Previous"><i class="fa-solid fa-backward-step"></i></button>' +
            '<button type="button" class="di-ctrl-btn di-ctrl-play" onclick="VoltaMediaHub.togglePlay()" aria-label="' + (STATE.isPlaying ? 'Pause' : 'Play') + '"><i class="fa-solid ' + playIco + '"></i></button>' +
            '<button type="button" class="di-ctrl-btn" onclick="VoltaMediaHub.nextPlaylist()" aria-label="Next"><i class="fa-solid fa-forward-step"></i></button>' +
          '</div>' +
        '</div>';
    }
  }

  function playTrack(plId, idx) {
    var audio = ensureAudioEl();
    _audioRetryUsed = false;
    STATE.adPlaying = false;
    STATE.mode = 'loading';
    try {
      audio.loop = true;
      audio.src = SILENT_WAV;
      audio.play().catch(function () {});
    } catch (e) {}

    STATE.active = true;
    STATE.expanded = true;
    STATE.plId = plId;
    STATE.positionSec = 0;

    fetchPlaylistTracks(plId).then(function (data) {
      if (data && data.name) STATE.plName = data.name;
      if (data && data.artwork && !STATE.artwork) STATE.artwork = data.artwork;
      STATE.tracks = (data && Array.isArray(data.tracks)) ? data.tracks : [];

      if (!STATE.tracks.length) {
        STATE.tracks = [{ index: 0, title: STATE.plName || 'Workout Mix', artist: 'Volta Playlist', durationMs: 0 }];
      }

      var safeIdx = Math.max(0, Math.min(idx || 0, STATE.tracks.length - 1));
      STATE.trackIdx = safeIdx;
      var tr = STATE.tracks[safeIdx];
      STATE.durationSec = tr.durationMs ? Math.round(tr.durationMs / 1000) : 0;
      STATE.loadingTrack = true;
      STATE.isPlaying = true;
      highlightActiveTrackRows();
      renderIsland();
      updateMediaSession();

      resolveYoutubeTrack(tr.title, tr.artist, tr.durationMs, false).then(function (res) {
        if (!STATE.active || STATE.plId !== plId || STATE.trackIdx !== safeIdx) return;
        STATE.loadingTrack = false;
        if (res) {
          STATE.videoId = res.videoId || '';
          STATE.altVideoIds = Array.isArray(res.altVideoIds) ? res.altVideoIds.slice() : [];
          tr.thumbnail = res.thumbnail || '';
          if (res.streamDurationSec > 1) STATE.durationSec = res.streamDurationSec;
          if (res.streamUrl) {
            playDirectAudio(res.streamUrl, res.streamType || 'hls', true);
          } else if (res.videoId) {
            playViaYoutubeIframe(res.videoId);
          } else {
            STATE.isPlaying = false;
          }
        } else {
          STATE.isPlaying = false;
        }
        highlightActiveTrackRows();
        renderIsland();
        updateMediaSession();
      });
    });
  }

  function activatePlaylist(info) {
    if (!info || !info.id) {
      if (_origHub && _origHub.activatePlaylist) return _origHub.activatePlaylist(info);
      return;
    }
    if (info.name) STATE.plName = info.name;
    if (info.artwork) STATE.artwork = info.artwork;

    if (STATE.active && STATE.plId === info.id && STATE.tracks.length) {
      togglePlay();
      return;
    }
    playTrack(info.id, 0);
  }

  function pause() {
    STATE.isPlaying = false;
    if (STATE.mode === 'audio' && _audioEl) {
      try { _audioEl.pause(); } catch (e) {}
    } else if (STATE.mode === 'yt') {
      ytSendCommand('pauseVideo');
    }
    stopTicker();
    highlightActiveTrackRows();
    renderIsland();
    updateMediaSession();
  }

  function resume() {
    if (!STATE.active) return;
    STATE.isPlaying = true;
    if (STATE.mode === 'audio' && _audioEl) {
      try { _audioEl.play().catch(function () {}); } catch (e) {}
    } else if (STATE.mode === 'yt') {
      ytSendCommand('playVideo');
      startTicker();
    } else if (STATE.streamUrl) {
      playDirectAudio(STATE.streamUrl, STATE.streamType, true);
    } else if (STATE.videoId) {
      playViaYoutubeIframe(STATE.videoId);
    }
    highlightActiveTrackRows();
    renderIsland();
    updateMediaSession();
  }

  function togglePlay() {
    if (!STATE.active) {
      if (_origHub && _origHub.togglePlay) _origHub.togglePlay();
      return;
    }
    if (STATE.isPlaying) pause();
    else resume();
  }

  function stepTrack(delta) {
    if (!STATE.active) {
      if (_origHub && (delta > 0 ? _origHub.nextPlaylist : _origHub.prevPlaylist)) {
        return (delta > 0 ? _origHub.nextPlaylist : _origHub.prevPlaylist)();
      }
      return;
    }
    if (STATE.tracks.length > 1) {
      var nextIdx = (STATE.trackIdx + delta + STATE.tracks.length) % STATE.tracks.length;
      playTrack(STATE.plId, nextIdx);
      return;
    }
    if (_origHub && (delta > 0 ? _origHub.nextPlaylist : _origHub.prevPlaylist)) {
      (delta > 0 ? _origHub.nextPlaylist : _origHub.prevPlaylist)();
    }
  }

  function closeIsland() {
    STATE.active = false;
    STATE.isPlaying = false;
    STATE.loadingTrack = false;
    STATE.videoId = '';
    STATE.streamUrl = '';
    STATE.mode = '';
    stopHls();
    stopTicker();
    try { if (_audioEl) { _audioEl.pause(); _audioEl.removeAttribute('src'); } } catch (e) {}
    try { if (_ytPlayer && _ytPlayer.stopVideo) _ytPlayer.stopVideo(); } catch (e) {}
    highlightActiveTrackRows();
    renderIsland();
    if (_origHub && _origHub.closeIsland) {
      try { _origHub.closeIsland(); } catch (e) {}
    }
  }

  function toggleExpand(flag) {
    var next = typeof flag === 'boolean' ? flag : !STATE.expanded;
    if (next !== STATE.expanded) {
      _diAnimClass = next ? 'di-anim-expand' : 'di-anim-collapse';
    }
    STATE.expanded = next;
    renderIsland();
  }

  function installHooks() {
    if (window.VoltaMediaHub && !window.VoltaMediaHub._ytHooked) {
      _origHub = {
        activatePlaylist: window.VoltaMediaHub.activatePlaylist,
        togglePlay: window.VoltaMediaHub.togglePlay,
        pauseActive: window.VoltaMediaHub.pauseActive,
        resumeActive: window.VoltaMediaHub.resumeActive,
        nextPlaylist: window.VoltaMediaHub.nextPlaylist,
        prevPlaylist: window.VoltaMediaHub.prevPlaylist,
        closeIsland: window.VoltaMediaHub.closeIsland
      };
      window.VoltaMediaHub.activatePlaylist = activatePlaylist;
      window.VoltaMediaHub.togglePlay = togglePlay;
      window.VoltaMediaHub.pauseActive = pause;
      window.VoltaMediaHub.resumeActive = resume;
      window.VoltaMediaHub.nextPlaylist = function () { stepTrack(1); };
      window.VoltaMediaHub.prevPlaylist = function () { stepTrack(-1); };
      window.VoltaMediaHub.closeIsland = closeIsland;
      var _origHydrate = window.VoltaMediaHub.hydrate;
      window.VoltaMediaHub.hydrate = function (rootEl) {
        try { if (typeof _origHydrate === 'function') _origHydrate.apply(this, arguments); } catch (e) {}
        setTimeout(hydrateAllVisibleCards, 0);
      };
      window.VoltaMediaHub._ytHooked = true;
    }

    if (window.VoltaProfileMedia && window.VoltaProfileMedia.renderProfilePlaylists && !window.VoltaProfileMedia._ytWrapped) {
      var origRender = window.VoltaProfileMedia.renderProfilePlaylists;
      window.VoltaProfileMedia.renderProfilePlaylists = function () {
        var out = origRender.apply(this, arguments);
        setTimeout(hydrateAllVisibleCards, 0);
        return out;
      };
      window.VoltaProfileMedia._ytWrapped = true;
    }

    var obsTarget = document.body;
    if (obsTarget && typeof MutationObserver === 'function' && !window._voltaYtObs) {
      window._voltaYtObs = new MutationObserver(function () {
        if (document.querySelector('#profile-spotify-slot .sp-prof-card:not([data-yt-observed]), #music-grid .music-playlist-card:not([data-yt-observed]), #session-playlist-container .volta-sp-slot:not([data-yt-observed])')) {
          document.querySelectorAll('#profile-spotify-slot .sp-prof-card, #music-grid .music-playlist-card, #session-playlist-container .volta-sp-slot').forEach(function (c) {
            c.setAttribute('data-yt-observed', '1');
          });
          setTimeout(hydrateAllVisibleCards, 0);
        }
      });
      window._voltaYtObs.observe(obsTarget, { childList: true, subtree: true });
    }
  }

  loadPersistedCache();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      installHooks();
      hydrateAllVisibleCards();
    });
  } else {
    installHooks();
    hydrateAllVisibleCards();
  }

  window.VoltaYtPlayer = {
    playTrack: playTrack,
    activatePlaylist: activatePlaylist,
    togglePlay: togglePlay,
    pause: pause,
    resume: resume,
    stepTrack: stepTrack,
    closeIsland: closeIsland,
    toggleExpand: toggleExpand,
    onSeekInput: onSeekInput,
    onSeekChange: onSeekChange,
    seekToSliderValue: seekToSliderValue,
    hydrate: hydrateAllVisibleCards,
    retryPlaylist: retryPlaylist,
    fetchPlaylistTracks: fetchPlaylistTracks,
    resolveYoutubeTrack: resolveYoutubeTrack,
    getState: function () {
      var a = _audioEl;
      return Object.assign({}, STATE, {
        audioReadyState: a ? a.readyState : 0,
        audioPaused: a ? a.paused : true,
        audioCurrentTime: a ? a.currentTime : 0,
        audioDuration: a && isFinite(a.duration) ? a.duration : 0
      });
    }
  };
})();
