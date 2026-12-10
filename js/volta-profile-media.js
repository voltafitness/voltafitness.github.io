(function () {
  'use strict';

  var MAX_USER_PLAYLISTS = 5;
  var OEMBED_CACHE = Object.create(null);
  var SPOTIFY_API_LOADING = false;
  var SPOTIFY_API_READY = false;
  var SPOTIFY_API_QUEUE = [];

  function isAr() {
    try { return typeof store !== 'undefined' && store && store.lang === 'ar'; } catch (e) { return false; }
  }

  function esc(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function toast(msg, type) {
    try {
      if (typeof showVoltaToast === 'function') showVoltaToast(msg, type || 'info');
    } catch (e) {}
  }

  function getActiveUser() {
    try {
      if (typeof currentUser === 'function') return currentUser();
      if (typeof store !== 'undefined' && store && store.session && store.users) {
        return store.users[store.session] || null;
      }
    } catch (e) {}
    return null;
  }

  function persistActiveUser(u) {
    try {
      if (!u || typeof store === 'undefined' || !store || !store.session) return;
      if (typeof saveUser === 'function') saveUser(store.session, u);
      if (typeof CloudSync !== 'undefined' && typeof CloudSync.scheduleUserSync === 'function') {
        CloudSync.scheduleUserSync();
      }
    } catch (e) {}
  }

  function computeInitials(rawName) {
    var s = String(rawName || '').trim();
    if (!s || /@/.test(s)) s = '';
    var parts = s ? s.split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0); }).join('').toUpperCase() : '';
    return parts || 'VB';
  }

  /* =========================================================
     1. PROFILE PICTURE (AVATAR UPLOAD, HOME & PROFILE SYNC)
     ========================================================= */

  function getAvatarDataUrl(u) {
    var userObj = u || getActiveUser();
    var p = userObj && userObj.profile;
    var av = p && typeof p.avatar === 'string' ? p.avatar.trim() : '';
    return (/^data:image\/(png|jpeg|jpg|webp);base64,/i.test(av) || /^https?:\/\//i.test(av)) ? av : '';
  }

  function applyDashAvatar(el, rawName) {
    if (!el) return;
    var av = getAvatarDataUrl();
    if (av) {
      el.classList.add('has-photo');
      el.innerHTML = '<img class="volta-avatar-img" src="' + esc(av) + '" alt="' + esc(rawName || 'Profile picture') + '" />';
    } else {
      el.classList.remove('has-photo');
      el.textContent = computeInitials(rawName);
    }
  }

  function compressAvatarFile(file) {
    return new Promise(function (resolve, reject) {
      if (!file) { reject(new Error('No file selected')); return; }
      var reader = new FileReader();
      reader.onerror = function () { reject(new Error('Could not read file')); };
      reader.onload = function (ev) {
        var img = new Image();
        img.onerror = function () { reject(new Error('Invalid image file')); };
        img.onload = function () {
          try {
            var size = 192;
            var canvas = document.createElement('canvas');
            canvas.width = size;
            canvas.height = size;
            var ctx = canvas.getContext('2d');
            var sw = img.naturalWidth || img.width || size;
            var sh = img.naturalHeight || img.height || size;
            var minSide = Math.min(sw, sh);
            var sx = Math.max(0, (sw - minSide) / 2);
            var sy = Math.max(0, (sh - minSide) / 2);
            ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
            var dataUrl = canvas.toDataURL('image/jpeg', 0.84);
            resolve(dataUrl);
          } catch (err) {
            reject(err);
          }
        };
        img.src = ev.target && ev.target.result ? ev.target.result : '';
      };
      reader.readAsDataURL(file);
    });
  }

  var _editAvatarDraft = undefined; // undefined = unchanged, '' = removed, 'data:...' = new photo

  function editInfoAvatarHtml(u, ar) {
    _editAvatarDraft = undefined;
    var userObj = u || getActiveUser() || {};
    var p = userObj.profile || {};
    var rawName = (typeof voltaDisplayName === 'function' ? voltaDisplayName() : '') || p.name || '';
    var initials = computeInitials(rawName);
    var av = getAvatarDataUrl(userObj);
    var inner = av
      ? '<img class="ei-avatar-img" src="' + esc(av) + '" alt="' + esc(rawName || 'Profile') + '" />'
      : '<span class="ei-avatar-initials">' + esc(initials) + '</span>';
    return '<div class="ei-avatar-section">' +
      '<button type="button" id="ei-avatar-picker" class="ei-avatar-picker' + (av ? ' has-photo' : '') + '" onclick="document.getElementById(\'ei-avatar-input\').click()" title="' + (ar ? 'تغيير الصورة الشخصية' : 'Change profile picture') + '" aria-label="' + (ar ? 'تغيير الصورة الشخصية' : 'Change profile picture') + '">' +
        inner +
        '<span class="ei-avatar-scrim" aria-hidden="true"><i class="fa-solid fa-pencil"></i></span>' +
      '</button>' +
      '<input type="file" id="ei-avatar-input" accept="image/*" style="display:none;" onchange="VoltaProfileMedia.onEditAvatarPicked(this)" />' +
      '<div class="ei-avatar-actions">' +
        '<span class="ei-avatar-hint" data-ar="اضغط على الصورة لتغييرها">' + (ar ? 'اضغط على الصورة لتغييرها' : 'Tap photo to change picture') + '</span>' +
        '<button type="button" id="ei-avatar-clear-btn" class="ei-avatar-clear" onclick="VoltaProfileMedia.clearEditAvatar()" style="' + (av ? '' : 'display:none;') + '">' +
          '<i class="fa-solid fa-rotate-left"></i> <span data-ar="استخدام الأحرف الأولى">' + (ar ? 'استخدام الأحرف الأولى' : 'Use initials') + '</span>' +
        '</button>' +
      '</div>' +
    '</div>';
  }

  function refreshEditAvatarDom(previewUrl) {
    var picker = document.getElementById('ei-avatar-picker');
    var clearBtn = document.getElementById('ei-avatar-clear-btn');
    if (!picker) return;
    var u = getActiveUser() || {};
    var p = u.profile || {};
    var rawName = (typeof voltaDisplayName === 'function' ? voltaDisplayName() : '') || p.name || '';
    var initials = computeInitials(rawName);
    var inner = previewUrl
      ? '<img class="ei-avatar-img" src="' + esc(previewUrl) + '" alt="' + esc(rawName || 'Profile') + '" />'
      : '<span class="ei-avatar-initials">' + esc(initials) + '</span>';
    picker.classList.toggle('has-photo', !!previewUrl);
    picker.innerHTML = inner + '<span class="ei-avatar-scrim" aria-hidden="true"><i class="fa-solid fa-pencil"></i></span>';
    if (clearBtn) clearBtn.style.display = previewUrl ? '' : 'none';
  }

  var _cropState = {
    img: null,
    scale: 1,
    minScale: 1,
    x: 0,
    y: 0,
    rot: 0,
    dragging: false,
    lastX: 0,
    lastY: 0,
    onDone: null,
    onCancel: null
  };

  function drawCropCanvas() {
    var canvas = document.getElementById('va-crop-canvas');
    if (!canvas || !_cropState.img) return;
    var ctx = canvas.getContext('2d');
    var size = canvas.width;
    var iw = _cropState.img.naturalWidth || _cropState.img.width || size;
    var ih = _cropState.img.naturalHeight || _cropState.img.height || size;
    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = '#0b0f19';
    ctx.fillRect(0, 0, size, size);
    ctx.save();
    ctx.translate(size / 2 + _cropState.x, size / 2 + _cropState.y);
    ctx.rotate((_cropState.rot * Math.PI) / 180);
    ctx.scale(_cropState.scale, _cropState.scale);
    ctx.drawImage(_cropState.img, -iw / 2, -ih / 2, iw, ih);
    ctx.restore();
  }

  function ensureCropModal() {
    var modal = document.getElementById('volta-avatar-crop-modal');
    if (modal) return modal;
    modal = document.createElement('div');
    modal.id = 'volta-avatar-crop-modal';
    modal.className = 'modal-overlay va-crop-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.innerHTML =
      '<div class="modal-content va-crop-card">' +
        '<button type="button" class="modal-close" aria-label="Close" onclick="VoltaProfileMedia.cancelCrop()"></button>' +
        '<h3 class="va-modal-title" data-ar="ضبط وقص الصورة">Adjust &amp; Crop Photo</h3>' +
        '<p class="va-modal-sub" data-ar="اسحب لتحريك الصورة واستخدم شريط التكبير.">Drag to position and use the slider to zoom.</p>' +
        '<div class="va-crop-stage" id="va-crop-stage">' +
          '<canvas id="va-crop-canvas" width="240" height="240"></canvas>' +
          '<div class="va-crop-ring-mask" aria-hidden="true"></div>' +
        '</div>' +
        '<div class="va-crop-controls">' +
          '<div class="va-crop-zoom-row">' +
            '<button type="button" class="va-zoom-btn" id="va-zoom-out-btn" aria-label="Zoom out" onclick="VoltaProfileMedia.stepZoom(-0.15)"><i class="fa-solid fa-magnifying-glass-minus"></i></button>' +
            '<input type="range" id="va-crop-zoom" min="1" max="3" step="0.02" value="1" oninput="VoltaProfileMedia.onCropZoom(this.value)" />' +
            '<button type="button" class="va-zoom-btn" id="va-zoom-in-btn" aria-label="Zoom in" onclick="VoltaProfileMedia.stepZoom(0.15)"><i class="fa-solid fa-magnifying-glass-plus"></i></button>' +
          '</div>' +
          '<div class="va-crop-tools">' +
            '<button type="button" class="btn ghost small fit" onclick="VoltaProfileMedia.rotateCrop(-90)"><i class="fa-solid fa-rotate-left"></i></button>' +
            '<button type="button" class="btn ghost small fit" onclick="VoltaProfileMedia.rotateCrop(90)"><i class="fa-solid fa-rotate-right"></i></button>' +
            '<button type="button" class="btn ghost small fit" onclick="VoltaProfileMedia.resetCrop()"><i class="fa-solid fa-arrows-rotate"></i> <span data-ar="إعادة ضبط">Reset</span></button>' +
          '</div>' +
        '</div>' +
        '<div class="va-crop-actions">' +
          '<button type="button" class="btn ghost fit" onclick="VoltaProfileMedia.cancelCrop()" data-ar="إلغاء">Cancel</button>' +
          '<button type="button" class="btn primary fit" id="va-crop-apply-btn" onclick="VoltaProfileMedia.applyCrop()"><i class="fa-solid fa-check"></i> <span data-ar="اعتماد الصورة">Apply Photo</span></button>' +
        '</div>' +
      '</div>';

    var stage = modal.querySelector('#va-crop-stage');
    stage.addEventListener('pointerdown', function (ev) {
      _cropState.dragging = true;
      _cropState.lastX = ev.clientX;
      _cropState.lastY = ev.clientY;
      try { stage.setPointerCapture(ev.pointerId); } catch (e) {}
    });
    stage.addEventListener('pointermove', function (ev) {
      if (!_cropState.dragging) return;
      _cropState.x += (ev.clientX - _cropState.lastX);
      _cropState.y += (ev.clientY - _cropState.lastY);
      _cropState.lastX = ev.clientX;
      _cropState.lastY = ev.clientY;
      drawCropCanvas();
    });
    var endDrag = function () { _cropState.dragging = false; };
    stage.addEventListener('pointerup', endDrag);
    stage.addEventListener('pointercancel', endDrag);
    modal.addEventListener('click', function (ev) {
      if (ev.target === modal) cancelCrop();
    });
    document.body.appendChild(modal);
    return modal;
  }

  function resetCrop() {
    if (!_cropState.img) return;
    var sw = _cropState.img.naturalWidth || 240;
    var sh = _cropState.img.naturalHeight || 240;
    var base = Math.max(240 / sw, 240 / sh);
    _cropState.minScale = base;
    _cropState.scale = base;
    _cropState.x = 0;
    _cropState.y = 0;
    _cropState.rot = 0;
    var zoomEl = document.getElementById('va-crop-zoom');
    if (zoomEl) zoomEl.value = '1';
    drawCropCanvas();
  }

  function onCropZoom(mult) {
    var m = Math.max(1, Math.min(3, parseFloat(mult) || 1));
    _cropState.scale = _cropState.minScale * m;
    drawCropCanvas();
  }

  function stepZoom(delta) {
    var zoomEl = document.getElementById('va-crop-zoom');
    var cur = zoomEl ? parseFloat(zoomEl.value) || 1 : 1;
    var next = Math.max(1, Math.min(3, Math.round((cur + delta) * 100) / 100));
    if (zoomEl) zoomEl.value = String(next);
    onCropZoom(next);
  }

  function rotateCrop(deg) {
    _cropState.rot = (_cropState.rot + deg) % 360;
    drawCropCanvas();
  }

  function closeCropModal() {
    var m = document.getElementById('volta-avatar-crop-modal');
    if (typeof closeModal === 'function') closeModal('volta-avatar-crop-modal');
    else if (m) m.classList.remove('active');
  }

  function cancelCrop() {
    closeCropModal();
    if (typeof _cropState.onCancel === 'function') {
      try { _cropState.onCancel(); } catch (e) {}
    }
    _cropState.img = null;
    _cropState.onDone = null;
    _cropState.onCancel = null;
  }

  function applyCrop() {
    var canvas = document.getElementById('va-crop-canvas');
    if (!canvas || !_cropState.img) return;
    drawCropCanvas();
    var outData = canvas.toDataURL('image/jpeg', 0.88);
    var cb = _cropState.onDone;
    _cropState.img = null;
    _cropState.onDone = null;
    _cropState.onCancel = null;
    closeCropModal();
    if (typeof cb === 'function') cb(outData);
  }

  function openAvatarCropper(file, onDone, onCancel) {
    if (!file) return;
    var reader = new FileReader();
    reader.onerror = function () {
      toast(isAr() ? 'تعذر قراءة هذه الصورة. اختر صورة JPG أو PNG أخرى.' : 'Could not read that image. Please choose a JPG or PNG photo.', 'error');
    };
    reader.onload = function (ev) {
      var img = new Image();
      img.onerror = function () {
        toast(isAr() ? 'ملف الصورة غير صالح.' : 'Invalid image file.', 'error');
      };
      img.onload = function () {
        var modal = ensureCropModal();
        _cropState.img = img;
        _cropState.onDone = onDone;
        _cropState.onCancel = onCancel;
        resetCrop();
        if (typeof openModal === 'function') openModal('volta-avatar-crop-modal');
        else modal.classList.add('active');
        if (isAr() && typeof applyTranslations === 'function') {
          try { applyTranslations(); } catch (e) {}
        }
      };
      img.src = ev.target && ev.target.result ? ev.target.result : '';
    };
    reader.readAsDataURL(file);
  }

  function onEditAvatarPicked(inputEl) {
    var file = inputEl && inputEl.files && inputEl.files[0];
    if (!file) return;
    openAvatarCropper(file, function (dataUrl) {
      _editAvatarDraft = dataUrl;
      refreshEditAvatarDom(dataUrl);
    }, function () {
      if (inputEl) inputEl.value = '';
    });
  }

  function clearEditAvatar() {
    _editAvatarDraft = '';
    var inp = document.getElementById('ei-avatar-input');
    if (inp) inp.value = '';
    refreshEditAvatarDom('');
  }

  function commitEditInfoAvatar(profileObj) {
    if (!profileObj || _editAvatarDraft === undefined) return;
    if (_editAvatarDraft === '') {
      delete profileObj.avatar;
    } else {
      profileObj.avatar = _editAvatarDraft;
    }
    _editAvatarDraft = undefined;
  }

  var _pendingAvatarData = null;

  function ensureAvatarModal() {
    var existing = document.getElementById('volta-avatar-modal');
    if (existing) return existing;
    var modal = document.createElement('div');
    modal.id = 'volta-avatar-modal';
    modal.className = 'modal-overlay volta-avatar-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.innerHTML =
      '<div class="modal-content volta-avatar-modal-card">' +
        '<button type="button" class="modal-close" aria-label="Close" onclick="VoltaProfileMedia.closeAvatarModal()"></button>' +
        '<h3 class="va-modal-title" data-ar="تعديل الصورة الشخصية">Edit Profile Picture</h3>' +
        '<p class="va-modal-sub" data-ar="تظهر في الملف الشخصي وأعلى الصفحة الرئيسية.">Shown on your Profile screen and at the top of your Home screen.</p>' +
        '<div class="va-preview-ring" id="va-preview-ring"></div>' +
        '<input type="file" id="va-file-input" accept="image/*" style="display:none;" onchange="VoltaProfileMedia.onAvatarFilePicked(this)" />' +
        '<div class="va-btn-stack">' +
          '<button type="button" class="btn ghost fit" onclick="document.getElementById(\'va-file-input\').click()"><i class="fa-solid fa-image"></i> <span data-ar="اختيار صورة">Choose Photo</span></button>' +
          '<button type="button" class="btn primary fit" id="va-save-btn" onclick="VoltaProfileMedia.saveAvatar()" disabled><i class="fa-solid fa-check"></i> <span data-ar="حفظ الصورة">Save Photo</span></button>' +
          '<button type="button" class="btn ghost fit va-remove-btn" id="va-remove-btn" onclick="VoltaProfileMedia.removeAvatar()"><i class="fa-solid fa-trash-can"></i> <span data-ar="استخدام الأحرف الأولى">Use Initials Instead</span></button>' +
        '</div>' +
      '</div>';
    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeAvatarModal();
    });
    document.body.appendChild(modal);
    return modal;
  }

  function renderAvatarPreview(srcUrl) {
    var ring = document.getElementById('va-preview-ring');
    var saveBtn = document.getElementById('va-save-btn');
    var remBtn = document.getElementById('va-remove-btn');
    if (!ring) return;
    var u = getActiveUser();
    var p = (u && u.profile) || {};
    var rawName = (typeof voltaDisplayName === 'function' ? voltaDisplayName() : '') || p.name || '';
    var shown = srcUrl !== undefined ? srcUrl : getAvatarDataUrl(u);
    if (shown) {
      ring.innerHTML = '<img src="' + esc(shown) + '" alt="Avatar preview" />';
      ring.classList.add('has-photo');
    } else {
      ring.innerHTML = '<span>' + esc(computeInitials(rawName)) + '</span>';
      ring.classList.remove('has-photo');
    }
    if (saveBtn) saveBtn.disabled = !_pendingAvatarData;
    if (remBtn) remBtn.style.display = getAvatarDataUrl(u) || _pendingAvatarData ? '' : 'none';
  }

  function openAvatarModal() {
    _pendingAvatarData = null;
    var modal = ensureAvatarModal();
    var input = document.getElementById('va-file-input');
    if (input) input.value = '';
    renderAvatarPreview();
    if (typeof openModal === 'function') openModal('volta-avatar-modal');
    else modal.classList.add('active');
    if (isAr() && typeof applyTranslations === 'function') {
      try { applyTranslations(); } catch (e) {}
    }
  }

  function closeAvatarModal() {
    _pendingAvatarData = null;
    if (typeof closeModal === 'function') closeModal('volta-avatar-modal');
    else {
      var m = document.getElementById('volta-avatar-modal');
      if (m) m.classList.remove('active');
    }
  }

  function onAvatarFilePicked(inputEl) {
    var file = inputEl && inputEl.files && inputEl.files[0];
    if (!file) return;
    openAvatarCropper(file, function (dataUrl) {
      _pendingAvatarData = dataUrl;
      renderAvatarPreview(dataUrl);
    }, function () {
      if (inputEl) inputEl.value = '';
    });
  }

  function saveAvatar() {
    if (!_pendingAvatarData) return;
    var u = getActiveUser();
    if (!u) return;
    if (!u.profile) u.profile = {};
    u.profile.avatar = _pendingAvatarData;
    persistActiveUser(u);
    closeAvatarModal();
    try { if (typeof renderProfile === 'function') renderProfile(); } catch (e) {}
    try { if (typeof renderHome === 'function') renderHome(); } catch (e) {}
    toast(isAr() ? 'تم تحديث الصورة الشخصية.' : 'Profile picture updated.', 'success');
  }

  function removeAvatar() {
    var u = getActiveUser();
    if (!u) return;
    if (u.profile && u.profile.avatar) delete u.profile.avatar;
    persistActiveUser(u);
    closeAvatarModal();
    try { if (typeof renderProfile === 'function') renderProfile(); } catch (e) {}
    try { if (typeof renderHome === 'function') renderHome(); } catch (e) {}
    toast(isAr() ? 'تمت العودة للأحرف الأولى.' : 'Reverted to initials avatar.', 'info');
  }

  /* =========================================================
     2. CUSTOM SPOTIFY PLAYLISTS IN PROFILE (UP TO 5)
     ========================================================= */

  function parseSpotifyPlaylist(raw) {
    var s = String(raw || '').trim();
    if (!s) return null;
    var mUrl = s.match(/open\.spotify\.com\/(?:intl-[a-z0-9-]+\/)?(?:user\/[^\/\s?#]+\/)?(?:embed\/)?playlist\/([A-Za-z0-9]{10,35})/i);
    if (mUrl) return { id: mUrl[1], url: 'https://open.spotify.com/playlist/' + mUrl[1] };
    var mUri = s.match(/spotify:playlist:([A-Za-z0-9]{10,35})/i);
    if (mUri) return { id: mUri[1], url: 'https://open.spotify.com/playlist/' + mUri[1] };
    if (/^[A-Za-z0-9]{15,35}$/.test(s)) return { id: s, url: 'https://open.spotify.com/playlist/' + s };
    return null;
  }

  function isShortSpotifyShareUrl(raw) {
    return /^https?:\/\/(?:spotify\.link|spoti\.fi|spotify\.app\.link)\//i.test(String(raw || '').trim());
  }

  function fetchSpotifyOEmbed(spotifyUrl) {
    var url = String(spotifyUrl || '').trim();
    if (!url) return Promise.resolve(null);
    if (OEMBED_CACHE[url]) return Promise.resolve(OEMBED_CACHE[url]);
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return Promise.resolve(null);
    var endpoint = 'https://open.spotify.com/oembed?url=' + encodeURIComponent(url);
    return fetch(endpoint).then(function (r) {
      if (!r.ok) return null;
      return r.json();
    }).then(function (data) {
      if (!data) return null;
      var meta = {
        title: data.title || '',
        author: data.author_name || 'Spotify',
        thumbnail: data.thumbnail_url || ''
      };
      OEMBED_CACHE[url] = meta;
      return meta;
    }).catch(function () { return null; });
  }

  function getUserPlaylists(u) {
    var userObj = u || getActiveUser();
    var p = userObj && userObj.profile;
    var list = p && Array.isArray(p.spotifyPlaylists) ? p.spotifyPlaylists : [];
    return list.filter(function (item) { return item && item.id; }).slice(0, MAX_USER_PLAYLISTS);
  }

  function addProfilePlaylist(e) {
    if (e && e.preventDefault) e.preventDefault();
    var u = getActiveUser();
    if (!u) return false;
    if (!u.profile) u.profile = {};
    var list = getUserPlaylists(u);
    if (list.length >= MAX_USER_PLAYLISTS) {
      toast(isAr() ? 'الحد الأقصى هو 5 قوائم Spotify.' : 'Maximum of 5 Spotify playlists allowed.', 'info');
      return false;
    }
    var urlEl = document.getElementById('sp-profile-url');
    var nameEl = document.getElementById('sp-profile-name');
    var rawInput = urlEl ? urlEl.value : '';
    var parsed = parseSpotifyPlaylist(rawInput);
    if (!parsed && isShortSpotifyShareUrl(rawInput)) {
      toast(isAr() ? 'جاري فحص رابط القائمة...' : 'Resolving playlist link...', 'info');
      var apiOrigin = (function () {
        try {
          var h = window.location.hostname || '';
          if (window.location.protocol === 'file:' || h === 'volta-aimobile.github.io') {
            return window.VOLTA_VERCEL_VAULT || 'https://volta-aimobile-github-io.vercel.app';
          }
        } catch (errOrigin) {}
        return '';
      })();
      fetch(apiOrigin + '/api/spotify/playlist-tracks?url=' + encodeURIComponent(rawInput.trim()))
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (data) {
          if (data && data.ok && data.id) {
            if (urlEl) urlEl.value = 'https://open.spotify.com/playlist/' + data.id;
            if (nameEl && !nameEl.value && data.name && data.name !== 'Playlist') nameEl.value = data.name;
            addProfilePlaylist();
          } else {
            toast(isAr() ? 'تعذر استخراج قائمة التشغيل من هذا الرابط. استخدم رابط open.spotify.com/playlist/...' : 'Could not read playlist from that share link. Paste the open.spotify.com/playlist/... URL.', 'error');
          }
        }).catch(function () {
          toast(isAr() ? 'تعذر فتح الرابط. الصق رابط القائمة مباشرة.' : 'Could not resolve link. Please paste the full playlist URL.', 'error');
        });
      return false;
    }
    if (!parsed) {
      toast(isAr() ? 'أدخل رابط قائمة تشغيل Spotify صحيحاً (مثال: https://open.spotify.com/playlist/...).' : 'Enter a valid Spotify playlist URL or URI (e.g. https://open.spotify.com/playlist/...).', 'error');
      return false;
    }
    if (list.some(function (x) { return x.id === parsed.id; })) {
      toast(isAr() ? 'قائمة التشغيل مضافة بالفعل.' : 'This Spotify playlist is already added.', 'info');
      return false;
    }
    var customName = nameEl ? String(nameEl.value || '').trim().slice(0, 60) : '';
    var item = {
      id: parsed.id,
      name: customName || ((isAr() ? 'قائمة الصوت #' : 'Playlist #') + (list.length + 1)),
      url: parsed.url,
      artwork: '',
      addedAt: Date.now()
    };
    list.push(item);
    u.profile.spotifyPlaylists = list.slice(0, MAX_USER_PLAYLISTS);
    persistActiveUser(u);
    if (urlEl) urlEl.value = '';
    if (nameEl) nameEl.value = '';
    var spSlotReset = document.getElementById('profile-spotify-slot');
    if (spSlotReset) delete spSlotReset.dataset.renderedIds;
    renderProfilePlaylists();
    try { if (typeof renderMusicPanel === 'function') renderMusicPanel(); } catch (err) {}
    try {
      if (window.VoltaYtPlayer) {
        if (typeof VoltaYtPlayer.retryPlaylist === 'function') {
          setTimeout(function () { try { VoltaYtPlayer.retryPlaylist(parsed.id); } catch (errH) {} }, 40);
        } else if (typeof VoltaYtPlayer.fetchPlaylistTracks === 'function') {
          VoltaYtPlayer.fetchPlaylistTracks(parsed.id, true).then(function () {
            try { VoltaYtPlayer.hydrate(); } catch (errH) {}
          });
        }
      }
    } catch (errYt) {}
    toast(isAr() ? 'تمت إضافة القائمة — جاري جلب الأغاني...' : 'Playlist added — scanning songs...', 'success');

    fetchSpotifyOEmbed(parsed.url).then(function (meta) {
      if (!meta) return;
      var latestU = getActiveUser();
      if (!latestU || !latestU.profile || !Array.isArray(latestU.profile.spotifyPlaylists)) return;
      var found = latestU.profile.spotifyPlaylists.find(function (x) { return x.id === parsed.id; });
      if (!found) return;
      if (!customName && meta.title) found.name = meta.title;
      if (meta.thumbnail) found.artwork = meta.thumbnail;
      persistActiveUser(latestU);
      // Update metadata in-place so active audio iframes are never destroyed mid-playback
      var cards = document.querySelectorAll('#profile-spotify-slot .sp-prof-card[data-spotify-card="' + parsed.id + '"]');
      cards.forEach(function (card) {
        var titleEl = card.querySelector('.sp-prof-title');
        if (titleEl && !customName && meta.title) titleEl.textContent = meta.title;
        var slotEl = card.querySelector('.volta-sp-slot[data-spotify-id]');
        if (slotEl) {
          if (!customName && meta.title) slotEl.setAttribute('data-spotify-name', meta.title);
          if (meta.thumbnail) slotEl.setAttribute('data-spotify-art', meta.thumbnail);
        }
      });
    });
    return false;
  }

  function removeProfilePlaylist(id) {
    var u = getActiveUser();
    if (!u || !u.profile) return;
    u.profile.spotifyPlaylists = getUserPlaylists(u).filter(function (x) { return x.id !== id; });
    persistActiveUser(u);
    var slot = document.getElementById('profile-spotify-slot');
    if (slot) delete slot.dataset.renderedIds;
    renderProfilePlaylists();
    try { if (typeof renderMusicPanel === 'function') renderMusicPanel(); } catch (e) {}
    toast(isAr() ? 'تم حذف قائمة التشغيل.' : 'Playlist removed.', 'info');
  }

  function renderProfilePlaylists() {
    var slot = document.getElementById('profile-spotify-slot');
    if (!slot) return;
    var ar = isAr();
    var list = getUserPlaylists();
    var full = list.length >= MAX_USER_PLAYLISTS;
    var nextKey = list.map(function (p) { return p.id; }).join(',') + '|' + (full ? '1' : '0');

    // Preserve already-mounted iframes/controllers across tab switches so playback never cuts out
    if (slot.dataset.renderedIds === nextKey && slot.querySelector('.sp-prof-panel')) {
      list.forEach(function (pl) {
        var card = slot.querySelector('.sp-prof-card[data-spotify-card="' + pl.id + '"]');
        if (card) {
          var tEl = card.querySelector('.sp-prof-title');
          if (tEl && pl.name) tEl.textContent = pl.name;
        }
      });
      if (ar && typeof applyTranslations === 'function') {
        try { applyTranslations(); } catch (e0) {}
      }
      return;
    }
    slot.dataset.renderedIds = nextKey;

    var cardsHtml = list.length ? list.map(function (pl, idx) {
      return '<div class="sp-prof-card" data-spotify-card="' + esc(pl.id) + '">' +
        '<div class="sp-prof-card-head">' +
          '<span class="sp-prof-num">' + (idx + 1) + '</span>' +
          '<b class="sp-prof-title">' + esc(pl.name) + '</b>' +
          '<div class="sp-prof-actions">' +
            '<button type="button" class="sp-mini-btn play" title="' + (ar ? 'تشغيل في الجزيرة الديناميكية' : 'Play in Dynamic Island') + '" onclick="VoltaMediaHub.activatePlaylist({id:\'' + esc(pl.id) + '\',name:\'' + esc(pl.name) + '\',artwork:\'' + esc(pl.artwork || '') + '\'})">' +
              '<i class="fa-solid fa-play"></i>' +
            '</button>' +
            '<button type="button" class="sp-mini-btn del" title="' + (ar ? 'حذف' : 'Remove') + '" onclick="VoltaProfileMedia.removeProfilePlaylist(\'' + esc(pl.id) + '\')">' +
              '<i class="fa-solid fa-trash-can"></i>' +
            '</button>' +
          '</div>' +
        '</div>' +
        VoltaMediaHub.embedHtml(pl.id, pl.name, 152, pl.artwork || '') +
      '</div>';
    }).join('') : (
      '<div class="sp-prof-empty" data-ar="لم تضف أي قائمة Spotify مفضلة بعد — الصق رابط قائمة تشغيل أعلاه (حتى 5 قوائم).">' +
        (ar ? 'لم تضف أي قائمة Spotify مفضلة بعد — الصق رابط قائمة تشغيل أعلاه (حتى 5 قوائم).' : 'No custom Spotify playlists yet — paste any Spotify playlist link above (up to 5).') +
      '</div>'
    );

    slot.innerHTML =
      '<div class="panel sp-prof-panel">' +
        '<div class="sp-prof-head">' +
          '<div class="sp-prof-ico" title="' + (ar ? 'قائمة التشغيل الصوتية' : 'Playlist Audio') + '"><i class="fa-solid fa-headphones"></i></div>' +
          '<div style="min-width:0;flex:1;">' +
            '<h3 style="margin:0;" data-ar="أضف قائمة التشغيل">Add your playlist</h3>' +
            '<small style="color:var(--muted);" data-ar="الصق أي رابط قائمة تشغيل للاستماع للأغاني كاملة.">Paste any Spotify playlist link to stream full songs.</small>' +
          '</div>' +
          '<span class="sp-prof-count">' + list.length + ' / ' + MAX_USER_PLAYLISTS + '</span>' +
        '</div>' +
        '<form class="sp-prof-form" onsubmit="return VoltaProfileMedia.addProfilePlaylist(event)">' +
          '<input type="text" id="sp-profile-url" class="sp-input-url" placeholder="' + (ar ? 'الصق رابط قائمة Spotify هنا...' : 'Paste Spotify playlist link or URI...') + '" data-ar-ph="الصق رابط قائمة Spotify هنا..." ' + (full ? 'disabled' : '') + ' />' +
          '<input type="text" id="sp-profile-name" class="sp-input-name" maxlength="60" placeholder="' + (ar ? 'الاسم (اختياري)' : 'Name (optional)') + '" data-ar-ph="الاسم (اختياري)" ' + (full ? 'disabled' : '') + ' />' +
          '<button type="submit" class="btn primary small fit" ' + (full ? 'disabled' : '') + '><i class="fa-solid fa-plus"></i> <span data-ar="إضافة">' + (ar ? 'إضافة' : 'Add') + '</span></button>' +
        '</form>' +
        '<div class="sp-prof-grid">' + cardsHtml + '</div>' +
      '</div>';

    try { VoltaMediaHub.hydrate(slot); } catch (err) {}
    if (ar && typeof applyTranslations === 'function') {
      try { applyTranslations(); } catch (e2) {}
    }
  }

  /* =========================================================
     3. DYNAMIC ISLAND + MEDIA SESSION + SPOTIFY WEB API & SDK
     ========================================================= */

  var ISLAND_STATE = {
    active: false,
    isPlaying: false,
    expanded: false,
    dismissed: false,
    id: '',
    playingURI: '',
    title: 'Volta Workout Mix',
    artist: 'Spotify · Volta',
    artwork: '',
    position: 0,
    duration: 0,
    controller: null,
    useSdk: false,
    queue: []
  };

  var _hydratedIds = 0;
  var _pauseDebounceTimer = null;

  /* --- Spotify OAuth PKCE + Web API + Web Playback SDK (Full Songs) --- */
  var SP_STORAGE_TOKEN = 'volta_spotify_oauth_v1';
  var SP_STORAGE_VERIFIER = 'volta_spotify_pkce_verifier';
  var SP_SCOPES = 'streaming user-read-email user-read-private user-read-playback-state user-modify-playback-state playlist-read-private playlist-read-collaborative';

  var SP_WEB = {
    clientId: '',
    configLoaded: false,
    sdkLoading: false,
    sdkReady: false,
    player: null,
    deviceId: '',
    progressTimer: null
  };

  function getStoredSpotifyAuth() {
    try {
      var raw = localStorage.getItem(SP_STORAGE_TOKEN);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function saveSpotifyAuth(tok) {
    try {
      if (!tok) { localStorage.removeItem(SP_STORAGE_TOKEN); return; }
      localStorage.setItem(SP_STORAGE_TOKEN, JSON.stringify(tok));
    } catch (e) {}
  }

  function getSpotifyClientId() {
    if (SP_WEB.clientId) return SP_WEB.clientId;
    try {
      var custom = window.VOLTA_SPOTIFY_CLIENT_ID || localStorage.getItem('volta_spotify_client_id') || '';
      if (custom) SP_WEB.clientId = String(custom).trim();
    } catch (e) {}
    return SP_WEB.clientId;
  }

  function loadSpotifyConfig() {
    if (SP_WEB.configLoaded) return Promise.resolve(getSpotifyClientId());
    SP_WEB.configLoaded = true;
    if (getSpotifyClientId()) return Promise.resolve(getSpotifyClientId());
    if (typeof fetch !== 'function' || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
      return Promise.resolve('');
    }
    return fetch('/api/spotify/config').then(function (r) {
      return r.ok ? r.json() : null;
    }).then(function (d) {
      if (d && d.clientId) SP_WEB.clientId = String(d.clientId).trim();
      return SP_WEB.clientId;
    }).catch(function () { return ''; });
  }

  function base64UrlEncode(buf) {
    var bin = '';
    var bytes = new Uint8Array(buf);
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function randomPkceVerifier() {
    var arr = new Uint8Array(64);
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) crypto.getRandomValues(arr);
    else for (var i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 256);
    return base64UrlEncode(arr);
  }

  function sha256Challenge(verifier) {
    if (typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder === 'function') {
      return crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)).then(base64UrlEncode);
    }
    return Promise.resolve('');
  }

  function getSpotifyRedirectUri() {
    try {
      return window.location.origin + window.location.pathname;
    } catch (e) { return ''; }
  }

  function connectSpotify() {
    return loadSpotifyConfig().then(function (cid) {
      if (!cid) {
        toast(isAr() ? 'معرّف تطبيق Spotify غير مهيأ على الخادم بعد — يتم التشغيل عبر مشغّل Spotify المدمج.' : 'Spotify Client ID not configured on server — playing via embedded Spotify player.', 'info');
        return false;
      }
      var verifier = randomPkceVerifier();
      try { localStorage.setItem(SP_STORAGE_VERIFIER, verifier); } catch (e) {}
      return sha256Challenge(verifier).then(function (challenge) {
        if (!challenge) return false;
        var params = new URLSearchParams({
          client_id: cid,
          response_type: 'code',
          redirect_uri: getSpotifyRedirectUri(),
          scope: SP_SCOPES,
          code_challenge_method: 'S256',
          code_challenge: challenge,
          state: 'volta_spotify'
        });
        window.location.assign('https://accounts.spotify.com/authorize?' + params.toString());
        return true;
      });
    });
  }

  function refreshSpotifyTokenIfNeeded() {
    var auth = getStoredSpotifyAuth();
    if (!auth || !auth.access_token) return Promise.resolve('');
    if (auth.expires_at && Date.now() < auth.expires_at - 60000) return Promise.resolve(auth.access_token);
    if (!auth.refresh_token) return Promise.resolve('');
    return loadSpotifyConfig().then(function (cid) {
      if (!cid || typeof fetch !== 'function') return '';
      var body = new URLSearchParams({
        client_id: cid,
        grant_type: 'refresh_token',
        refresh_token: auth.refresh_token
      });
      return fetch('https://accounts.spotify.com/api/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString()
      }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
        if (!d || !d.access_token) return '';
        var next = {
          access_token: d.access_token,
          refresh_token: d.refresh_token || auth.refresh_token,
          expires_at: Date.now() + (Number(d.expires_in) || 3600) * 1000
        };
        saveSpotifyAuth(next);
        return next.access_token;
      }).catch(function () { return ''; });
    });
  }

  function handleSpotifyOAuthCallback() {
    try {
      if (typeof window === 'undefined' || !window.location || !window.location.search) return;
      var q = new URLSearchParams(window.location.search);
      var code = q.get('code');
      var state = q.get('state');
      if (!code || state !== 'volta_spotify') return;
      var verifier = localStorage.getItem(SP_STORAGE_VERIFIER) || '';
      localStorage.removeItem(SP_STORAGE_VERIFIER);
      q.delete('code'); q.delete('state'); q.delete('error');
      var cleanUrl = window.location.pathname + (q.toString() ? '?' + q.toString() : '') + (window.location.hash || '');
      if (window.history && window.history.replaceState) window.history.replaceState({}, '', cleanUrl);
      if (!verifier) return;
      loadSpotifyConfig().then(function (cid) {
        if (!cid) return;
        var body = new URLSearchParams({
          client_id: cid,
          grant_type: 'authorization_code',
          code: code,
          redirect_uri: getSpotifyRedirectUri(),
          code_verifier: verifier
        });
        fetch('https://accounts.spotify.com/api/token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: body.toString()
        }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
          if (d && d.access_token) {
            saveSpotifyAuth({
              access_token: d.access_token,
              refresh_token: d.refresh_token || '',
              expires_at: Date.now() + (Number(d.expires_in) || 3600) * 1000
            });
            initSpotifyWebPlaybackSdk();
            toast(isAr() ? 'تم ربط Spotify — تشغيل الأغاني كاملة مفعّل.' : 'Spotify connected — full song playback ready.', 'success');
          }
        }).catch(function () {});
      });
    } catch (e) {}
  }

  function initSpotifyWebPlaybackSdk() {
    var auth = getStoredSpotifyAuth();
    if (!auth || !auth.access_token) return;
    if (SP_WEB.player || SP_WEB.sdkLoading) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    SP_WEB.sdkLoading = true;
    var prevSdkReady = window.onSpotifyWebPlaybackSDKReady;
    window.onSpotifyWebPlaybackSDKReady = function () {
      if (typeof prevSdkReady === 'function') { try { prevSdkReady(); } catch (e) {} }
      try {
        if (!window.Spotify || !window.Spotify.Player) return;
        var player = new window.Spotify.Player({
          name: 'Volta Web Player',
          getOAuthToken: function (cb) {
            refreshSpotifyTokenIfNeeded().then(function (t) { if (t) cb(t); });
          },
          volume: 0.9
        });
        player.addListener('ready', function (ev) {
          SP_WEB.deviceId = (ev && ev.device_id) || '';
          SP_WEB.sdkReady = !!SP_WEB.deviceId;
        });
        player.addListener('not_ready', function () { SP_WEB.sdkReady = false; });
        player.addListener('player_state_changed', function (st) {
          if (!st || !st.track_window || !st.track_window.current_track) return;
          var tr = st.track_window.current_track;
          var artists = Array.isArray(tr.artists) ? tr.artists.map(function (a) { return a.name; }).filter(Boolean).join(', ') : 'Spotify';
          var artImg = tr.album && Array.isArray(tr.album.images) && tr.album.images[0] ? tr.album.images[0].url : ISLAND_STATE.artwork;
          ISLAND_STATE.useSdk = true;
          setNowPlaying({
            id: ISLAND_STATE.id,
            name: tr.name || ISLAND_STATE.title,
            artist: artists || 'Spotify',
            artwork: artImg,
            playingURI: tr.uri || ISLAND_STATE.playingURI,
            isPlaying: !st.paused,
            position: Number(st.position) || 0,
            duration: Number(tr.duration_ms) || 0,
            controller: ISLAND_STATE.controller
          });
        });
        player.connect();
        SP_WEB.player = player;
      } catch (err) {}
    };
    if (window.Spotify && window.Spotify.Player) {
      window.onSpotifyWebPlaybackSDKReady();
      return;
    }
    var s = document.createElement('script');
    s.src = 'https://sdk.scdn.co/spotify-player.js';
    s.async = true;
    document.head.appendChild(s);
  }

  function spotifyApiPlayPlaylist(playlistId) {
    return refreshSpotifyTokenIfNeeded().then(function (token) {
      if (!token || !SP_WEB.sdkReady || !SP_WEB.deviceId) return false;
      try { if (SP_WEB.player && SP_WEB.player.activateElement) SP_WEB.player.activateElement(); } catch (e) {}
      return fetch('https://api.spotify.com/v1/me/player/play?device_id=' + encodeURIComponent(SP_WEB.deviceId), {
        method: 'PUT',
        headers: {
          'Authorization': 'Bearer ' + token,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ context_uri: 'spotify:playlist:' + playlistId })
      }).then(function (r) {
        if (!r.ok) return false;
        ISLAND_STATE.useSdk = true;
        return true;
      }).catch(function () { return false; });
    });
  }

  function fetchPlaylistTracksViaWebApi(playlistId) {
    return refreshSpotifyTokenIfNeeded().then(function (token) {
      if (!token) return null;
      return fetch('https://api.spotify.com/v1/playlists/' + encodeURIComponent(playlistId) + '?fields=name,images,tracks.items(track(id,name,uri,duration_ms,artists(name),album(images)))', {
        headers: { 'Authorization': 'Bearer ' + token }
      }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
    });
  }

  function startSdkProgressTicker() {
    if (SP_WEB.progressTimer) return;
    SP_WEB.progressTimer = setInterval(function () {
      if (!ISLAND_STATE.active || !ISLAND_STATE.isPlaying || !ISLAND_STATE.duration) return;
      if (ISLAND_STATE.position + 500 <= ISLAND_STATE.duration) {
        ISLAND_STATE.position += 500;
        updateIslandDomInPlace();
      }
    }, 500);
  }

  // Keep system MediaSession synced cleanly WITHOUT playing a competing silent <audio> that steals audio focus
  function syncKeeperAudio() {}

  function hasNativeDynamicIsland() {
    try {
      var ua = navigator.userAgent || '';
      var isIPhone = /iPhone/i.test(ua) && !/Windows|Android|Macintosh/i.test(ua);
      if (!isIPhone) return false;
      var sw = Math.min(window.screen.width || 0, window.screen.height || 0);
      var sh = Math.max(window.screen.width || 0, window.screen.height || 0);
      // iPhone 14 Pro / 15 / 15 Plus / 16 / 16 Pro / 16 Pro Max portrait CSS viewports
      return (sw === 393 && sh === 852) ||
             (sw === 430 && sh === 932) ||
             (sw === 402 && sh === 874) ||
             (sw === 440 && sh === 956);
    } catch (e) {
      return false;
    }
  }

  function shouldRenderCustomIsland() {
    try {
      var ua = navigator.userAgent || '';
      var isDesktopUA = /Windows|Macintosh|Linux x86_64|CrOS/i.test(ua) && !/Mobile|Android|iPhone|iPad/i.test(ua);
      if (isDesktopUA || window.innerWidth >= 1024) return true; // PC always uses custom Dynamic Island
      return !hasNativeDynamicIsland(); // Phone without Dynamic Island uses custom one
    } catch (e) {
      return true;
    }
  }

  function updateSystemMediaSession() {
    try {
      if (!('mediaSession' in navigator)) return;
      var artSrc = ISLAND_STATE.artwork || (window.location.origin + '/icon-192.png');
      if (typeof MediaMetadata === 'function') {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: ISLAND_STATE.title || 'Volta Music',
          artist: ISLAND_STATE.artist || 'Spotify · Volta',
          album: 'Volta Workout Audio',
          artwork: [
            { src: artSrc, sizes: '300x300', type: 'image/jpeg' },
            { src: window.location.origin + '/icon-512.png', sizes: '512x512', type: 'image/png' }
          ]
        });
      }
      navigator.mediaSession.playbackState = ISLAND_STATE.isPlaying ? 'playing' : 'paused';
      var setH = function (action, fn) {
        try { navigator.mediaSession.setActionHandler(action, fn); } catch (e) {}
      };
      setH('play', function () { resumeActive(); });
      setH('pause', function () { pauseActive(); });
      setH('stop', function () { dismissIsland(); });
      setH('nexttrack', function () { nextPlaylist(); });
      setH('previoustrack', function () { prevPlaylist(); });
    } catch (e) {}
  }

  function ensureIslandElement() {
    var el = document.getElementById('volta-dynamic-island');
    if (el) return el;
    el = document.createElement('div');
    el.id = 'volta-dynamic-island';
    el.className = 'volta-di-wrap';
    el.setAttribute('role', 'region');
    el.setAttribute('aria-label', 'Now Playing Dynamic Island');
    document.body.appendChild(el);
    return el;
  }

  function formatMs(ms) {
    var sec = Math.max(0, Math.floor((Number(ms) || 0) / 1000));
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return m + ':' + String(s).padStart(2, '0');
  }

  function updateIslandArt(container) {
    if (!container) return;
    var oldArt = container.querySelector('.di-art');
    if (ISLAND_STATE.artwork) {
      if (oldArt && oldArt.tagName === 'IMG') {
        if (oldArt.getAttribute('src') !== ISLAND_STATE.artwork) oldArt.setAttribute('src', ISLAND_STATE.artwork);
      } else if (oldArt) {
        var img = document.createElement('img');
        img.className = 'di-art';
        img.src = ISLAND_STATE.artwork;
        img.alt = '';
        oldArt.parentNode.replaceChild(img, oldArt);
      }
    } else if (oldArt && oldArt.tagName === 'IMG') {
      var fb = document.createElement('span');
      fb.className = 'di-art di-art-fallback';
      fb.innerHTML = '<i class="fa-solid fa-headphones"></i>';
      oldArt.parentNode.replaceChild(fb, oldArt);
    }
  }

  function updateIslandDomInPlace() {
    var el = document.getElementById('volta-dynamic-island');
    if (!el || !el.firstElementChild) return false;
    var wantMode = ISLAND_STATE.expanded ? 'expanded' : 'compact';
    if (el.dataset.diMode !== wantMode) return false;

    el.classList.add('visible');
    el.classList.toggle('is-playing', !!ISLAND_STATE.isPlaying);
    el.classList.toggle('expanded', !!ISLAND_STATE.expanded);

    updateIslandArt(el);

    var titleEl = el.querySelector(ISLAND_STATE.expanded ? '.di-card-title' : '.di-compact-title');
    if (titleEl && titleEl.textContent !== ISLAND_STATE.title) titleEl.textContent = ISLAND_STATE.title;

    var subEl = el.querySelector(ISLAND_STATE.expanded ? '.di-card-sub' : '.di-compact-sub');
    if (subEl && subEl.textContent !== ISLAND_STATE.artist) subEl.textContent = ISLAND_STATE.artist;

    var eqEl = el.querySelector('.di-eq');
    if (eqEl) eqEl.classList.toggle('playing', !!ISLAND_STATE.isPlaying);

    var playBtn = el.querySelector(ISLAND_STATE.expanded ? '.di-ctrl-play' : '.di-ctrl-btn');
    if (playBtn) {
      playBtn.setAttribute('aria-label', ISLAND_STATE.isPlaying ? 'Pause' : 'Play');
      var icon = playBtn.querySelector('i');
      if (icon) icon.className = 'fa-solid ' + (ISLAND_STATE.isPlaying ? 'fa-pause' : 'fa-play');
    }

    if (ISLAND_STATE.expanded) {
      var pct = ISLAND_STATE.duration > 0
        ? Math.min(100, Math.max(0, (ISLAND_STATE.position / ISLAND_STATE.duration) * 100))
        : (ISLAND_STATE.isPlaying ? 45 : 0);
      var fill = el.querySelector('.di-progress-fill');
      if (fill) fill.style.width = pct.toFixed(1) + '%';
      var times = el.querySelectorAll('.di-time');
      if (times.length >= 2) {
        times[0].textContent = formatMs(ISLAND_STATE.position);
        times[1].textContent = ISLAND_STATE.duration > 0 ? formatMs(ISLAND_STATE.duration) : '--:--';
      }
    }
    return true;
  }

  function renderCustomIsland() {
    var el = ensureIslandElement();
    if (!shouldRenderCustomIsland() || !ISLAND_STATE.active || ISLAND_STATE.dismissed) {
      el.classList.remove('visible', 'expanded');
      delete el.dataset.diMode;
      el.innerHTML = '';
      return;
    }

    if (updateIslandDomInPlace()) return;

    var mode = ISLAND_STATE.expanded ? 'expanded' : 'compact';
    el.dataset.diMode = mode;
    el.classList.add('visible');
    el.classList.toggle('is-playing', !!ISLAND_STATE.isPlaying);
    el.classList.toggle('expanded', !!ISLAND_STATE.expanded);

    var artHtml = ISLAND_STATE.artwork
      ? '<img class="di-art" src="' + esc(ISLAND_STATE.artwork) + '" alt="" />'
      : '<span class="di-art di-art-fallback"><i class="fa-solid fa-headphones"></i></span>';

    var eqHtml =
      '<span class="di-eq' + (ISLAND_STATE.isPlaying ? ' playing' : '') + '" aria-hidden="true">' +
        '<i></i><i></i><i></i>' +
      '</span>';

    if (!ISLAND_STATE.expanded) {
      el.innerHTML =
        '<div class="di-pill" onclick="VoltaMediaHub.toggleExpand(event)">' +
          artHtml +
          '<div class="di-compact-meta">' +
            '<span class="di-compact-title">' + esc(ISLAND_STATE.title) + '</span>' +
            '<span class="di-compact-sub">' + esc(ISLAND_STATE.artist) + '</span>' +
          '</div>' +
          eqHtml +
          '<button type="button" class="di-ctrl-btn" onclick="event.stopPropagation();VoltaMediaHub.togglePlay()" aria-label="' + (ISLAND_STATE.isPlaying ? 'Pause' : 'Play') + '">' +
            '<i class="fa-solid ' + (ISLAND_STATE.isPlaying ? 'fa-pause' : 'fa-play') + '"></i>' +
          '</button>' +
        '</div>';
    } else {
      var pct = ISLAND_STATE.duration > 0
        ? Math.min(100, Math.max(0, (ISLAND_STATE.position / ISLAND_STATE.duration) * 100))
        : (ISLAND_STATE.isPlaying ? 45 : 0);
      el.innerHTML =
        '<div class="di-card">' +
          '<div class="di-card-top" onclick="VoltaMediaHub.toggleExpand(event)">' +
            artHtml +
            '<div class="di-card-meta">' +
              '<div class="di-card-title">' + esc(ISLAND_STATE.title) + '</div>' +
              '<div class="di-card-sub">' + esc(ISLAND_STATE.artist) + '</div>' +
            '</div>' +
            eqHtml +
            '<button type="button" class="di-close-btn" onclick="event.stopPropagation();VoltaMediaHub.dismissIsland()" aria-label="Hide player"><i class="fa-solid fa-xmark"></i></button>' +
          '</div>' +
          '<div class="di-progress-row">' +
            '<span class="di-time">' + formatMs(ISLAND_STATE.position) + '</span>' +
            '<div class="di-progress-bar"><div class="di-progress-fill" style="width:' + pct.toFixed(1) + '%"></div></div>' +
            '<span class="di-time">' + (ISLAND_STATE.duration > 0 ? formatMs(ISLAND_STATE.duration) : '--:--') + '</span>' +
          '</div>' +
          '<div class="di-controls">' +
            '<button type="button" class="di-ctrl-btn" onclick="VoltaMediaHub.prevPlaylist()" aria-label="Previous playlist"><i class="fa-solid fa-backward-step"></i></button>' +
            '<button type="button" class="di-ctrl-btn di-ctrl-play" onclick="VoltaMediaHub.togglePlay()" aria-label="' + (ISLAND_STATE.isPlaying ? 'Pause' : 'Play') + '">' +
              '<i class="fa-solid ' + (ISLAND_STATE.isPlaying ? 'fa-pause' : 'fa-play') + '"></i>' +
            '</button>' +
            '<button type="button" class="di-ctrl-btn" onclick="VoltaMediaHub.nextPlaylist()" aria-label="Next playlist"><i class="fa-solid fa-forward-step"></i></button>' +
          '</div>' +
        '</div>';
    }
  }

  function uriToSpotifyUrl(uri, fallbackPlaylistId) {
    var u = String(uri || '');
    var m = u.match(/^spotify:(track|playlist|episode|album):([A-Za-z0-9]+)$/i);
    if (m) return 'https://open.spotify.com/' + m[1].toLowerCase() + '/' + m[2];
    if (fallbackPlaylistId) return 'https://open.spotify.com/playlist/' + fallbackPlaylistId;
    return '';
  }

  function applyTrackMetadataForUri(uri, fallbackId, fallbackTitle) {
    var spUrl = uriToSpotifyUrl(uri, fallbackId);
    if (!spUrl) return;
    fetchSpotifyOEmbed(spUrl).then(function (meta) {
      if (!meta) return;
      if (ISLAND_STATE.id === fallbackId || (uri && ISLAND_STATE.playingURI === uri)) {
        if (meta.title) ISLAND_STATE.title = meta.title;
        ISLAND_STATE.artist = meta.author ? (meta.author + ' · ' + (fallbackTitle || 'Spotify')) : (fallbackTitle || 'Spotify');
        if (meta.thumbnail) ISLAND_STATE.artwork = meta.thumbnail;
        updateSystemMediaSession();
        renderCustomIsland();
      }
    });
  }

  function collectPlaylistQueue() {
    var seen = Object.create(null);
    var q = [];
    document.querySelectorAll('.volta-sp-slot[data-spotify-id]').forEach(function (el) {
      var id = el.getAttribute('data-spotify-id');
      if (!id || seen[id]) return;
      seen[id] = true;
      q.push({
        id: id,
        name: el.getAttribute('data-spotify-name') || 'Spotify Playlist',
        artwork: el.getAttribute('data-spotify-art') || '',
        el: el
      });
    });
    return q;
  }

  function setNowPlaying(info) {
    info = info || {};
    ISLAND_STATE.active = true;
    ISLAND_STATE.dismissed = false;
    ISLAND_STATE.id = info.id || ISLAND_STATE.id;
    if (info.playingURI) ISLAND_STATE.playingURI = info.playingURI;
    ISLAND_STATE.title = info.name || info.title || ISLAND_STATE.title || 'Volta Music';
    ISLAND_STATE.artist = info.artist || 'Spotify · Volta';
    if (info.artwork) ISLAND_STATE.artwork = info.artwork;
    if (typeof info.position === 'number') ISLAND_STATE.position = info.position;
    if (typeof info.duration === 'number') ISLAND_STATE.duration = info.duration;
    ISLAND_STATE.isPlaying = info.isPlaying !== false;
    if (info.controller) ISLAND_STATE.controller = info.controller;
    ISLAND_STATE.queue = collectPlaylistQueue();

    syncKeeperAudio(ISLAND_STATE.isPlaying);
    updateSystemMediaSession();
    renderCustomIsland();
  }

  function activatePlaylist(info) {
    info = info || {};
    if (SP_WEB.player && typeof SP_WEB.player.activateElement === 'function') {
      try { SP_WEB.player.activateElement(); } catch (e0) {}
    }
    var slotEl = info.id ? document.querySelector('.volta-sp-slot[data-spotify-id="' + info.id + '"]') : null;
    var ctrl = slotEl && slotEl._voltaCtrl;
    if (ISLAND_STATE.controller && ISLAND_STATE.controller !== ctrl) {
      try { ISLAND_STATE.controller.pause(); } catch (e) {}
    }
    setNowPlaying({
      id: info.id || '',
      name: info.name || 'Volta Playlist',
      artist: 'Spotify · Volta',
      artwork: info.artwork || '',
      isPlaying: true,
      controller: ctrl || null
    });

    startSdkProgressTicker();
    spotifyApiPlayPlaylist(info.id).then(function (playedViaSdk) {
      if (playedViaSdk) {
        if (ctrl) { try { ctrl.pause(); } catch (e1) {} }
        return;
      }
      if (ctrl) {
        try {
          if (ctrl.play) ctrl.play();
          else if (ctrl.resume) ctrl.resume();
        } catch (e2) {}
      } else {
        var ifr = info.id && document.querySelector('.volta-sp-slot[data-spotify-id="' + info.id + '"] iframe');
        if (ifr && ifr.contentWindow) {
          try { ifr.contentWindow.postMessage({ command: 'play' }, '*'); } catch (e3) {}
        }
      }
    });

    fetchPlaylistTracksViaWebApi(info.id).then(function (plData) {
      if (!plData || ISLAND_STATE.id !== info.id) return;
      var firstItem = plData.tracks && Array.isArray(plData.tracks.items) && plData.tracks.items[0] && plData.tracks.items[0].track;
      if (plData.images && plData.images[0] && plData.images[0].url) {
        ISLAND_STATE.artwork = plData.images[0].url;
      }
      if (firstItem && !ISLAND_STATE.useSdk) {
        ISLAND_STATE.artist = (firstItem.artists || []).map(function (a) { return a.name; }).join(', ') || (plData.name || 'Spotify');
      }
      updateSystemMediaSession();
      renderCustomIsland();
    });
    applyTrackMetadataForUri(null, info.id, info.name || 'Volta Playlist');
  }

  function togglePlay() {
    if (!ISLAND_STATE.active) return;
    if (ISLAND_STATE.isPlaying) pauseActive();
    else resumeActive();
  }

  function pauseActive() {
    ISLAND_STATE.isPlaying = false;
    if (ISLAND_STATE.useSdk && SP_WEB.player) {
      try { SP_WEB.player.pause(); } catch (e0) {}
    } else if (ISLAND_STATE.controller) {
      try { ISLAND_STATE.controller.pause(); } catch (e) {}
    } else {
      var ifr = ISLAND_STATE.id && document.querySelector('.volta-sp-slot[data-spotify-id="' + ISLAND_STATE.id + '"] iframe');
      if (ifr && ifr.contentWindow) {
        try { ifr.contentWindow.postMessage({ command: 'pause' }, '*'); } catch (e2) {}
      }
    }
    syncKeeperAudio(false);
    updateSystemMediaSession();
    renderCustomIsland();
  }

  function resumeActive() {
    ISLAND_STATE.isPlaying = true;
    if (ISLAND_STATE.useSdk && SP_WEB.player) {
      try {
        if (SP_WEB.player.activateElement) SP_WEB.player.activateElement();
        SP_WEB.player.resume();
      } catch (e0) {}
    } else if (ISLAND_STATE.controller) {
      try {
        if (ISLAND_STATE.controller.play) ISLAND_STATE.controller.play();
        else if (ISLAND_STATE.controller.resume) ISLAND_STATE.controller.resume();
        else if (ISLAND_STATE.controller.togglePlay) ISLAND_STATE.controller.togglePlay();
      } catch (e) {}
    } else {
      var ifr = ISLAND_STATE.id && document.querySelector('.volta-sp-slot[data-spotify-id="' + ISLAND_STATE.id + '"] iframe');
      if (ifr && ifr.contentWindow) {
        try { ifr.contentWindow.postMessage({ command: 'play' }, '*'); } catch (e2) {}
      }
    }
    syncKeeperAudio(true);
    updateSystemMediaSession();
    renderCustomIsland();
  }

  function stepPlaylist(delta) {
    if (ISLAND_STATE.useSdk && SP_WEB.player && ISLAND_STATE.queue.length <= 1) {
      try {
        if (delta > 0) SP_WEB.player.nextTrack();
        else SP_WEB.player.previousTrack();
        return;
      } catch (e0) {}
    }
    var q = collectPlaylistQueue();
    if (!q.length) return;
    var idx = q.findIndex(function (x) { return x.id === ISLAND_STATE.id; });
    var nextIdx = idx < 0 ? 0 : (idx + delta + q.length) % q.length;
    var target = q[nextIdx];
    activatePlaylist(target);
  }

  function nextPlaylist() { stepPlaylist(1); }
  function prevPlaylist() { stepPlaylist(-1); }

  function toggleExpand() {
    ISLAND_STATE.expanded = !ISLAND_STATE.expanded;
    renderCustomIsland();
  }

  function dismissIsland() {
    pauseActive();
    ISLAND_STATE.dismissed = true;
    ISLAND_STATE.expanded = false;
    renderCustomIsland();
  }

  function loadSpotifyIframeApi(cb) {
    if (SPOTIFY_API_READY && window.SpotifyIframeApi) { cb(window.SpotifyIframeApi); return; }
    SPOTIFY_API_QUEUE.push(cb);
    if (SPOTIFY_API_LOADING) return;
    SPOTIFY_API_LOADING = true;
    var prevReady = window.onSpotifyIframeApiReady;
    window.onSpotifyIframeApiReady = function (IFrameAPI) {
      window.SpotifyIframeApi = IFrameAPI;
      SPOTIFY_API_READY = true;
      if (typeof prevReady === 'function') {
        try { prevReady(IFrameAPI); } catch (e) {}
      }
      var list = SPOTIFY_API_QUEUE.splice(0, SPOTIFY_API_QUEUE.length);
      list.forEach(function (fn) { try { fn(IFrameAPI); } catch (e2) {} });
    };
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    var s = document.createElement('script');
    s.src = 'https://open.spotify.com/embed/iframe-api/v1';
    s.async = true;
    document.head.appendChild(s);
  }

  function embedHtml(id, name, height, artwork) {
    var cleanId = String(id || '').replace(/[^A-Za-z0-9]/g, '');
    var h = Number(height) || 152;
    var title = name || 'Spotify Playlist';
    var domId = 'vsp-slot-' + (++_hydratedIds);
    return '<div class="volta-sp-slot" id="' + domId + '" data-spotify-id="' + esc(cleanId) + '" data-spotify-name="' + esc(title) + '" data-spotify-art="' + esc(artwork || '') + '" data-spotify-height="' + h + '">' +
      '<iframe style="border-radius:12px;border:none;width:100%;" src="https://open.spotify.com/embed/playlist/' + esc(cleanId) + '" width="100%" height="' + h + '" frameBorder="0" loading="lazy" allowfullscreen="" title="' + esc(title) + '" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe>' +
    '</div>';
  }

  function hydrateSlotWithApi(slot, IFrameAPI) {
    if (!slot || slot._voltaMounted || slot._voltaMounting) return;
    // Never replace a fallback iframe if the user has already clicked/focused inside it!
    if (slot.dataset.userInteracted === '1') return;
    var activeIfr = document.activeElement;
    if (activeIfr && activeIfr.tagName === 'IFRAME' && slot.contains(activeIfr)) {
      slot.dataset.userInteracted = '1';
      return;
    }
    var id = slot.getAttribute('data-spotify-id');
    var name = slot.getAttribute('data-spotify-name') || 'Spotify Playlist';
    var art = slot.getAttribute('data-spotify-art') || '';
    var h = Number(slot.getAttribute('data-spotify-height')) || 152;
    if (!id || !IFrameAPI || typeof IFrameAPI.createController !== 'function') return;
    slot._voltaMounting = true;
    var target = document.createElement('div');
    slot.innerHTML = '';
    slot.appendChild(target);
    try {
      IFrameAPI.createController(target, {
        width: '100%',
        height: h,
        uri: 'spotify:playlist:' + id
      }, function (EmbedController) {
        slot._voltaMounting = false;
        slot._voltaMounted = true;
        slot._voltaCtrl = EmbedController;
        var lastUri = '';
        EmbedController.addListener('playback_update', function (ev) {
          var d = (ev && ev.data) || {};
          var isPlaying = !d.isPaused;
          var uri = d.playingURI || ('spotify:playlist:' + id);
          if (isPlaying) {
            if (_pauseDebounceTimer) { clearTimeout(_pauseDebounceTimer); _pauseDebounceTimer = null; }
            if (ISLAND_STATE.controller && ISLAND_STATE.controller !== EmbedController) {
              try { ISLAND_STATE.controller.pause(); } catch (e2) {}
            }
            setNowPlaying({
              id: id,
              name: name,
              artwork: art,
              playingURI: uri,
              isPlaying: true,
              position: Number(d.position) || 0,
              duration: Number(d.duration) || 0,
              controller: EmbedController
            });
            if (uri && uri !== lastUri) {
              lastUri = uri;
              applyTrackMetadataForUri(uri, id, name);
            }
          } else if (ISLAND_STATE.id === id && ISLAND_STATE.controller === EmbedController && !ISLAND_STATE.useSdk) {
            // Debounce transient buffering pauses (e.g. between tracks) so UI & equalizer don't flicker
            if (_pauseDebounceTimer) clearTimeout(_pauseDebounceTimer);
            _pauseDebounceTimer = setTimeout(function () {
              _pauseDebounceTimer = null;
              if (ISLAND_STATE.id === id && ISLAND_STATE.controller === EmbedController) {
                setNowPlaying({
                  id: id,
                  name: name,
                  artwork: art,
                  playingURI: uri,
                  isPlaying: false,
                  position: Number(d.position) || ISLAND_STATE.position,
                  duration: Number(d.duration) || ISLAND_STATE.duration,
                  controller: EmbedController
                });
              }
            }, 650);
          }
        });
      });
    } catch (err) {
      slot._voltaMounting = false;
    }
  }

  function hydrate(root) {
    // Full official songs play via VoltaYtPlayer (tracklist + YouTube audio proxy) rather than Spotify's 30s preview embeds.
    if (window.VoltaYtPlayer && typeof window.VoltaYtPlayer.hydrate === 'function') {
      try { window.VoltaYtPlayer.hydrate(); } catch (e0) {}
      return;
    }
    var scope = root || document;
    var slots = scope.querySelectorAll('.volta-sp-slot[data-spotify-id]');
    if (!slots || !slots.length) return;
    loadSpotifyIframeApi(function (IFrameAPI) {
      slots.forEach(function (slot) { hydrateSlotWithApi(slot, IFrameAPI); });
    });
  }

  window.addEventListener('blur', function () {
    // Fallback when user clicks inside a plain cross-origin Spotify embed before IFrameAPI updates
    setTimeout(function () {
      try {
        var ae = document.activeElement;
        if (ae && ae.tagName === 'IFRAME') {
          var slot = ae.closest && ae.closest('.volta-sp-slot[data-spotify-id]');
          if (slot) {
            slot.dataset.userInteracted = '1';
            if (!slot._voltaMounted) {
              var id = slot.getAttribute('data-spotify-id');
              var name = slot.getAttribute('data-spotify-name') || 'Spotify Playlist';
              var art = slot.getAttribute('data-spotify-art') || '';
              setNowPlaying({ id: id, name: name, artwork: art, isPlaying: true, controller: null });
              applyTrackMetadataForUri(null, id, name);
            }
          }
        }
      } catch (e) {}
    }, 60);
  });

  if (typeof window !== 'undefined') {
    window.addEventListener('resize', function () {
      if (ISLAND_STATE.active) renderCustomIsland();
    });
    // Preload Spotify IFrame API & handle OAuth PKCE callback immediately on startup
    handleSpotifyOAuthCallback();
    loadSpotifyConfig();
    initSpotifyWebPlaybackSdk();
    setTimeout(function () { loadSpotifyIframeApi(function () {}); }, 150);
  }

  window.VoltaProfileMedia = {
    MAX_PLAYLISTS: MAX_USER_PLAYLISTS,
    getAvatarDataUrl: getAvatarDataUrl,
    applyDashAvatar: applyDashAvatar,
    editInfoAvatarHtml: editInfoAvatarHtml,
    onEditAvatarPicked: onEditAvatarPicked,
    clearEditAvatar: clearEditAvatar,
    commitEditInfoAvatar: commitEditInfoAvatar,
    openAvatarModal: openAvatarModal,
    closeAvatarModal: closeAvatarModal,
    onAvatarFilePicked: onAvatarFilePicked,
    saveAvatar: saveAvatar,
    removeAvatar: removeAvatar,
    onCropZoom: onCropZoom,
    stepZoom: stepZoom,
    rotateCrop: rotateCrop,
    resetCrop: resetCrop,
    applyCrop: applyCrop,
    cancelCrop: cancelCrop,
    getUserPlaylists: getUserPlaylists,
    addProfilePlaylist: addProfilePlaylist,
    removeProfilePlaylist: removeProfilePlaylist,
    renderProfilePlaylists: renderProfilePlaylists,
    parseSpotifyPlaylist: parseSpotifyPlaylist
  };

  window.VoltaMediaHub = {
    embedHtml: embedHtml,
    hydrate: hydrate,
    activatePlaylist: activatePlaylist,
    togglePlay: togglePlay,
    pauseActive: pauseActive,
    resumeActive: resumeActive,
    nextPlaylist: nextPlaylist,
    prevPlaylist: prevPlaylist,
    toggleExpand: toggleExpand,
    dismissIsland: dismissIsland,
    setNowPlaying: setNowPlaying,
    connectSpotify: connectSpotify,
    isSpotifyConnected: function () { var a = getStoredSpotifyAuth(); return !!(a && a.access_token); },
    shouldRenderCustomIsland: shouldRenderCustomIsland,
    hasNativeDynamicIsland: hasNativeDynamicIsland,
    getState: function () { return Object.assign({}, ISLAND_STATE, { controller: undefined }); }
  };
})();
