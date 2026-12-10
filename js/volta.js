if (localStorage.getItem('fb_db_v') !== '15') { localStorage.removeItem('fb_users'); localStorage.removeItem('fb_session'); localStorage.removeItem('fb_lang'); localStorage.removeItem('fb_welcomed'); localStorage.setItem('fb_db_v', '15'); }

const store = {
  get users() { try { return JSON.parse(localStorage.getItem('fb_users') || '{}'); } catch(e) { return {}; } },
  set users(v) { localStorage.setItem('fb_users', JSON.stringify(v)); },
  get session() { return localStorage.getItem('fb_session'); },
  set session(v) { v ? localStorage.setItem('fb_session', v) : localStorage.removeItem('fb_session'); },
  get theme() { return localStorage.getItem('fb_theme') || 'light'; },
  set theme(v) { localStorage.setItem('fb_theme', v); },
  get lang() { return localStorage.getItem('fb_lang') || 'en'; },
  set lang(v) { localStorage.setItem('fb_lang', v); },
  get welcomed() { return localStorage.getItem('fb_welcomed') === 'true'; },
  set welcomed(v) { localStorage.setItem('fb_welcomed', v); },
  get locationEnabled() { return localStorage.getItem('fb_loc') !== 'false'; },
  set locationEnabled(v) { localStorage.setItem('fb_loc', v); },
   
   
   
  get cameraEnabled() { return localStorage.getItem('fb_cam') !== 'false'; },
  set cameraEnabled(v) { localStorage.setItem('fb_cam', v); },
  get weatherCache() { try { return JSON.parse(localStorage.getItem('fb_weather') || 'null'); } catch(e) { return null; } },
  set weatherCache(v) { localStorage.setItem('fb_weather', JSON.stringify(v)); },
  get locCache() { try { return JSON.parse(localStorage.getItem('fb_loc_cache') || 'null'); } catch(e) { return null; } },
  set locCache(v) { localStorage.setItem('fb_loc_cache', JSON.stringify(v)); },
  recommendedSports: [], sportsShown: 9, defaultSport: null
};
function saveUser(email, userData) {
  try {
    if (userData && Object.prototype.hasOwnProperty.call(userData, 'password')) delete userData.password;
    if (userData) {
      userData.lastSyncedAt = Date.now();
      userData.email = email;
    }
  } catch (e) {}
  const users = store.users;
  users[email] = userData;
  store.users = users;
  try { syncUserToCloud(email, userData); } catch (e) {}
}

 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 

 
 
 
 
 
 
const _voltaSyncQueue = [];
let _voltaSyncDraining = false;
 
 
 
 
 
 
 
 
 
function _voltaSha256Sync(asciiStr) {
  function rrot(x, n) { return (x >>> n) | (x << (32 - n)); }
  const K = new Uint32Array([
    0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
    0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
    0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
    0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
    0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
    0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
    0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
    0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2
  ]);
  const H = new Uint32Array([0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19]);
   
   
  const bytes = new Uint8Array(asciiStr.length);
  for (let i = 0; i < asciiStr.length; i++) bytes[i] = asciiStr.charCodeAt(i) & 0xff;
  const bitLen = bytes.length * 8;
   
  const withPad = new Uint8Array(((bytes.length + 9 + 63) >> 6) << 6);
  withPad.set(bytes);
  withPad[bytes.length] = 0x80;
   
  const lenHigh = Math.floor(bitLen / 0x100000000);
  const lenLow = bitLen >>> 0;
  withPad[withPad.length - 8] = (lenHigh >>> 24) & 0xff;
  withPad[withPad.length - 7] = (lenHigh >>> 16) & 0xff;
  withPad[withPad.length - 6] = (lenHigh >>> 8) & 0xff;
  withPad[withPad.length - 5] = lenHigh & 0xff;
  withPad[withPad.length - 4] = (lenLow >>> 24) & 0xff;
  withPad[withPad.length - 3] = (lenLow >>> 16) & 0xff;
  withPad[withPad.length - 2] = (lenLow >>> 8) & 0xff;
  withPad[withPad.length - 1] = lenLow & 0xff;
  const w = new Uint32Array(64);
  for (let off = 0; off < withPad.length; off += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = (withPad[off + i*4] << 24) | (withPad[off + i*4 + 1] << 16) | (withPad[off + i*4 + 2] << 8) | withPad[off + i*4 + 3];
      w[i] >>>= 0;
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rrot(w[i-15], 7) ^ rrot(w[i-15], 18) ^ (w[i-15] >>> 3);
      const s1 = rrot(w[i-2], 17) ^ rrot(w[i-2], 19) ^ (w[i-2] >>> 10);
      w[i] = (w[i-16] + s0 + w[i-7] + s1) >>> 0;
    }
    let a=H[0],b=H[1],c=H[2],d=H[3],e=H[4],f=H[5],g=H[6],h=H[7];
    for (let i = 0; i < 64; i++) {
      const S1 = rrot(e,6) ^ rrot(e,11) ^ rrot(e,25);
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
      const S0 = rrot(a,2) ^ rrot(a,13) ^ rrot(a,22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;
      h=g; g=f; f=e; e=(d + t1) >>> 0; d=c; c=b; b=a; a=(t1 + t2) >>> 0;
    }
    H[0]=(H[0]+a)>>>0; H[1]=(H[1]+b)>>>0; H[2]=(H[2]+c)>>>0; H[3]=(H[3]+d)>>>0;
    H[4]=(H[4]+e)>>>0; H[5]=(H[5]+f)>>>0; H[6]=(H[6]+g)>>>0; H[7]=(H[7]+h)>>>0;
  }
  let hex = '';
  for (let i = 0; i < 8; i++) {
    hex += H[i].toString(16).padStart(8, '0');
  }
  return hex;
}

 
 
 
 
 
async function cloudKeyForEmail(email) {
  const normalized = (email || '').trim().toLowerCase();
   
  try {
    if (window.crypto && window.crypto.subtle && window.crypto.subtle.digest) {
      const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode('volta_user:' + normalized));
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 40);
    }
  } catch(e) {}
   
  return _voltaSha256Sync('volta_user:' + normalized).slice(0, 40);
}

 
function _voltaSleep(ms) { return new Promise(r => setTimeout(r, ms)); }

 
 
 
async function syncUserToCloud(email, userData) {
  try {
    if (!email || !userData) return false;
    userData.lastSyncedAt = Date.now();
    userData.email = email;
    if (window.VoltaCloudSync && typeof window.VoltaCloudSync.forceSyncUserToCloud === 'function') {
      return await window.VoltaCloudSync.forceSyncUserToCloud(email, userData);
    }
  } catch (e) {}
  return false;
}

 
 
 
 
 
async function loadUserFromCloud(email) {
  try {
    if (email && window.VoltaCloudSync && typeof window.VoltaCloudSync.loadUserFromCloud === 'function') {
      const result = await window.VoltaCloudSync.loadUserFromCloud(email);
      return result && result.data ? result.data : result;
    }
  } catch (e) {}
  return null;
}

 
async function _drainSyncQueue() {
  if (_voltaSyncDraining || _voltaSyncQueue.length === 0) return;
  _voltaSyncDraining = true;
  const queue = _voltaSyncQueue.splice(0, _voltaSyncQueue.length);
  _voltaSyncDraining = false;
  for (const item of queue) {
    try { await syncUserToCloud(item.email, item.userData); } catch(e) {}
  }
}

 
try {
  if (typeof window !== 'undefined') {
    window.addEventListener('online', function() {
      setTimeout(_drainSyncQueue, 1000);
       
       
      try {
        var wt = document.getElementById('tab-weather');
        if (wt && wt.classList.contains('active') && store.locationEnabled && typeof loadWeather === 'function') loadWeather(true);
      } catch(e) {}
    });
    document.addEventListener('visibilitychange', function() {
      if (!document.hidden) setTimeout(_drainSyncQueue, 1500);
      else {
         
         
         
         
        try {
          var email = store.session;
          if (email && window.VoltaCloudSync) {
            var u = store.users[email];
            if (u) window.VoltaCloudSync.forceSyncUserToCloud(email, u);
          }
        } catch(e) {}
      }
    });
  }
} catch(e) {}

 
 
 
 
async function refreshUserFromCloud() {
  try {
    const email = store.session;
    if (!email) return;
    let localUser = store.users[email];
    if (!localUser) return;

    const cloudUser = await loadUserFromCloud(email);
    if (!cloudUser) return;

     
     
     
     
     
    localUser = store.users[email] || localUser;
    const localTS = localUser.lastSyncedAt || 0;
    const cloudTS = cloudUser.lastSyncedAt || 0;

    if (cloudTS > localTS) {
       
       
      const mergedSessions = (cloudUser.sessions || []).slice();
      (localUser.sessions || []).forEach(function(s) {
        if (s && s.id && !mergedSessions.some(function(m) { return m.id && m.id === s.id; })) {
          mergedSessions.push(s);
        }
      });
      cloudUser.sessions = mergedSessions;
       
       
       
      try {
        if (localUser.plan && !cloudUser.plan) cloudUser.plan = localUser.plan;
        if (localUser.dailyPlan && !cloudUser.dailyPlan) cloudUser.dailyPlan = localUser.dailyPlan;
      } catch (e) {}
       
       
       
       
       
      try {
        var lgGoal = localUser.goalPlan, cgGoal = cloudUser.goalPlan;
        if (lgGoal && (!cgGoal || ((parseFloat(lgGoal.goalUpdatedAt) || 0) > (parseFloat(cgGoal.goalUpdatedAt) || 0)))) {
          cloudUser.goalPlan = lgGoal;
        }
      } catch (e) {}
       
      const users = store.users;
      users[email] = cloudUser;
      store.users = users;
      try { syncUserToCloud(email, cloudUser); } catch(e) {}
    }
  } catch(e) {   }
}

 
 
 
 
 
 
 
 
 
 
 
(function _overrideCloudSync() {
   
   
  if (typeof window.VoltaCloudSync === 'undefined') {
    return;
  }
  var VCS = window.VoltaCloudSync;

   
   
   
  syncUserToCloud = function(email, userData) {
    return VCS.syncUserToCloud(email, userData);
  };

   
   
   
   
  loadUserFromCloud = async function(email) {
    var result = await VCS.loadUserFromCloud(email);
    if (!result) return null;
     
     
    if (result.extra && Array.isArray(result.extra.dietLog) && result.extra.dietLog.length) {
      try {
        var key = 'volta_diet_log_' + email;
        var localLog = JSON.parse(localStorage.getItem(key) || '[]');
         
         
         
        var cloudLog = result.extra.dietLog;
        var merged = localLog.slice();
        cloudLog.forEach(function(c) {
          if (!merged.some(function(m) { return m.id === c.id; })) {
            merged.push(c);
          }
        });
        localStorage.setItem(key, JSON.stringify(merged));
      } catch(e) {}
    }
    return result.data;
  };

   
  refreshUserFromCloud = async function() {
    try {
      var email = store.session;
      if (!email) return;
      var localUser = store.users[email];
      if (!localUser) return;

      var cloudUser = await loadUserFromCloud(email);
      if (!cloudUser) {
         
         
        VCS.checkSyncStatus(email);
        return;
      }

       
       
      localUser = store.users[email] || localUser;
      var localTS = localUser.lastSyncedAt || 0;
      var cloudTS = cloudUser.lastSyncedAt || 0;

      if (cloudTS > localTS) {
         
         
        var mergedSessions = (cloudUser.sessions || []).slice();
        (localUser.sessions || []).forEach(function(s) {
          if (s && s.id && !mergedSessions.some(function(m) { return m.id && m.id === s.id; })) {
            mergedSessions.push(s);
          }
        });
        cloudUser.sessions = mergedSessions;
         
         
        try {
          if (localUser.plan && !cloudUser.plan) cloudUser.plan = localUser.plan;
          if (localUser.dailyPlan && !cloudUser.dailyPlan) cloudUser.dailyPlan = localUser.dailyPlan;
        } catch (e) {}
         
         
         
        try {
          var lgGoal2 = localUser.goalPlan, cgGoal2 = cloudUser.goalPlan;
          if (lgGoal2 && (!cgGoal2 || ((parseFloat(lgGoal2.goalUpdatedAt) || 0) > (parseFloat(cgGoal2.goalUpdatedAt) || 0)))) {
            cloudUser.goalPlan = lgGoal2;
          }
        } catch (e) {}
         
        var users = store.users;
        users[email] = cloudUser;
        store.users = users;
        try { syncUserToCloud(email, cloudUser); } catch(e) {}
      }
       
      VCS.checkSyncStatus(email);
    } catch(e) {   }
  };
})();
let authMode = 'login';
let pendingEmail = null, pendingCode = null, lastWeather = null, selectedMood = null;
let currentLogSport = null, currentLogIntensity = 'Moderate';
 
 
 
let currentLogDurationMins = 0, currentLogCalories = 0;
let map = null, mapMarkerA = null, mapMarkerB = null, mapPolyline = null;
let marathonTimerInt = null, marathonStart = null, marathonDest = null, marathonDist = 0;
let marathonType = 'run';  
let marathonTargetDist = 0;  
let marathonPaused = false;  
let marathonPauseStart = null;  
let marathonPausedMs = 0;    
let marathonLastCalories = 0;  
let marathonLastElapsedMins = 0;  
let sessionTimerInt = null, sessionStart = null, isPaused = false, pauseCountdownInt = null;
let weekChart = null;
 
 
let weekChartStart = null;

 
 
 
 
 
 
 
 
 
 
 
const VOLTA_PLAYLISTS = {
  beast: [
    { id: '37i9dQZF1DXe6bgV3TmZOL', name: 'Heavy Workout' },
    { id: '37i9dQZF1DX76Wlfdnj7AP', name: 'Beast Mode' },
    { id: '37i9dQZF1DXdxcBWuJkbcy', name: 'Gym Hits' },
    { id: '37i9dQZF1DX32NsLKyzScr', name: 'Power Hour' },
    { id: '37i9dQZF1DX5n5gZBZb0AT', name: 'gymcore' },
  ],
  hiphop: [
    { id: '37i9dQZF1DX9s3cYAeKW5d', name: 'Hip-Hop Workout Mix' },
    { id: '37i9dQZF1DX76t638V6CA8', name: 'Rap Workout' },
    { id: '37i9dQZF1DX9oh43oAzkyx', name: 'Beast Mode Hip-Hop' },
    { id: '37i9dQZF1DWSRbZUjHUFIA', name: 'Work It: Hip Hop' },
    { id: '37i9dQZF1DX0XUsuxWHRQd', name: 'RapCaviar' },
  ],
  edm: [
    { id: '37i9dQZF1DX36TRAnIL92N', name: 'Techno Workout' },
    { id: '37i9dQZF1DXa8NOEUWPn9W', name: 'Housewerk' },
    { id: '37i9dQZF1DX4dyzvuaRJ0n', name: 'mint' },
    { id: '37i9dQZF1DXdURFimg6Blm', name: 'Beast Mode Dance' },
    { id: '37i9dQZF1DXaXB8fQg7xif', name: 'Dance Party' },
  ],
  rock: [
    { id: '37i9dQZF1DX6hvx9KDaW4s', name: 'The Rock Workout' },
    { id: '37i9dQZF1DWY3PJWG3ogmJ', name: 'Extreme Metal Workout' },
    { id: '37i9dQZF1DWYNSm3Z3MxiM', name: 'Classic Rock Workout' },
    { id: '37i9dQZF1DWZUTt0fNaCPB', name: 'Running to Rock' },
    { id: '37i9dQZF1DX68H8ZujdnN7', name: '80s Hard Rock' },
    { id: '37i9dQZF1DX1X7WV84927n', name: 'Hard Rock' },
  ],
  pop: [
    { id: '37i9dQZF1DXcBWIGoYBM5M', name: 'Today’s Top Hits' },
    { id: '37i9dQZF1DX1gRalH1mWrP', name: 'Summer Hits 2026' },
    { id: '37i9dQZF1DX5gQonLbZD9s', name: 'Pumped Pop' },
    { id: '37i9dQZF1DX0HRj9P7NxeE', name: 'Workout Twerkout' },
    { id: '37i9dQZF1DWZQaaqNMbbXa', name: 'Dance Pop Hits' },
    { id: '37i9dQZF1DWT1y71ZcMPe5', name: 'It\'s a Hit!' },
  ],
  running: [
    { id: '37i9dQZF1EIdfAGLpsWO3c', name: 'Motivation Running Mix' },
    { id: '37i9dQZF1DX0hWmn8d5pRe', name: 'Born To Run' },
    { id: '37i9dQZF1DX4Y1uAfxGdKJ', name: 'Electronic Running' },
    { id: '37i9dQZF1DWVhQ5d3I6DeF', name: 'Fast Pop Run' },
    { id: '37i9dQZF1DXadOVCgGhS7j', name: 'Fun Run' },
    { id: '37i9dQZF1DWUxdwkOJZYCJ', name: '90s Pop Run' },
    { id: '37i9dQZF1DXbcCmWfoUaw2', name: '00s Pop Run' },
    { id: '37i9dQZF1DWT6anPZiHuxz', name: 'Running Club' },
    { id: '37i9dQZF1DWV3VLITCZusq', name: 'Pop Rock Run' },
    { id: '37i9dQZF1DWZq91oLsHZvy', name: 'Indie Running' },
  ],
  cycling: [
    { id: '37i9dQZF1EIfxMPWC64mte', name: 'Spin Class Mix' },
    { id: '37i9dQZF1EIgXnOiscfvlt', name: 'Cycling Workout Mix' },
    { id: '37i9dQZF1EIcSMylf8slYs', name: 'Cycling Techno Mix' },
  ],
  hiit: [
    { id: '37i9dQZF1DWSJHnPb1f0X3', name: 'Cardio' },
    { id: '37i9dQZF1DX70RN3TfWWJh', name: 'Workout' },
    { id: '37i9dQZF1DX3ZeFHRhhi7Y', name: 'WOR K  OUT' },
    { id: '37i9dQZF1DX73EtbU4jEcn', name: 'Top Hits Workout' },
  ],
  boxing: [
    { id: '37i9dQZF1DWTl4y3vgJOXW', name: 'Locked In' },
    { id: '37i9dQZF1DX4eRPd9frC1m', name: 'Hype' },
    { id: '37i9dQZF1DX76Wlfdnj7AP', name: 'Beast Mode' },
  ],
  team: [
    { id: '37i9dQZF1EIetX1sDCR78g', name: 'Hype Basketball Mix' },
    { id: '37i9dQZF1EIhqrjOkITmfG', name: 'Basketball Mix' },
    { id: '37i9dQZF1DX45xYefy6tIi', name: 'ESPN Top Plays' },
    { id: '37i9dQZF1DXa2PvUpywmrr', name: 'Party Hits' },
  ],
  arabic: [
    { id: '37i9dQZF1DWWkrGNlIHxPl', name: 'Arab X' },
    { id: '37i9dQZF1DWUxHPh2rEiHr', name: 'Global X' },
    { id: '37i9dQZF1EIfeU4fktmKg3', name: 'Workout Arabic Pop Mix' },
    { id: '37i9dQZF1EIeHilFlDWY7O', name: 'Arabic Hip Hop Mix' },
    { id: '37i9dQZF1EIg597ylCiJEo', name: 'Party Arabic Pop Mix' },
  ],
  kpop: [
    { id: '37i9dQZF1DX9tPFwDMOaN1', name: 'K-Pop ON! (온)' },
    { id: '37i9dQZF1DWSnRSDTCsoPk', name: 'Energy Booster: K-Pop' },
    { id: '37i9dQZF1DX4RDXswvP6Mj', name: 'K-Pop Dance Party' },
    { id: '37i9dQZF1DX4FcAKI5Nhzq', name: 'K-Pop Rising' },
  ],
  latin: [
    { id: '37i9dQZF1DX10zKzsJ2jva', name: 'Viva Latino' },
    { id: '37i9dQZF1DWYK2yx0OW9Kj', name: 'Workout Latino' },
    { id: '37i9dQZF1DWY7IeIP1cdjF', name: 'Baila Reggaeton' },
    { id: '37i9dQZF1DXbLMw3ry7d7k', name: 'Latin Hit Mix' },
    { id: '37i9dQZF1DWVcbzTgVpNRm', name: 'Latin Party Anthems' },
  ],
  country: [
    { id: '37i9dQZF1DX5OrO2Jxuvdn', name: 'Country Workout' },
    { id: '37i9dQZF1DX2SzDYPXnP1a', name: 'Beast Mode Country' },
    { id: '37i9dQZF1DX1lVhptIYRda', name: 'Hot Country' },
    { id: '37i9dQZF1DWXi7h4mmmkzD', name: 'Country Party' },
  ],
  retro: [
    { id: '37i9dQZF1DXdMm3yYbD7IO', name: '90\'s Workout' },
    { id: '37i9dQZF1DX802IXCAaWtY', name: '90s Dance Party' },
    { id: '37i9dQZF1DX1spT6G94GFC', name: '80s Rock Anthems' },
    { id: '37i9dQZF1DX8ky12eWIvcW', name: 'Throwback Jams' },
    { id: '37i9dQZF1DWSj4n2q6ZYVe', name: 'Dance Hits 2000s' },
  ],
  calm: [
    { id: '37i9dQZF1DWZqd5JICZI0u', name: 'Peaceful Meditation' },
    { id: '37i9dQZF1DX3Ogo9pFvBkY', name: 'Ambient Relaxation' },
    { id: '37i9dQZF1DX9uKNf5jGX6m', name: 'Yoga & Meditation' },
    { id: '37i9dQZF1DWTC99MCpbjP8', name: 'Calm' },
    { id: '37i9dQZF1DX4sWSpwq3LiO', name: 'Peaceful Piano' },
  ],
  focus: [
    { id: '37i9dQZF1DWZeKCadgRdKQ', name: 'Deep Focus' },
    { id: '37i9dQZF1DX0SM0LYsmbMT', name: 'Jazz Vibes' },
    { id: '37i9dQZF1DX8Uebhn9wzrS', name: 'chill lofi study beats' },
    { id: '37i9dQZF1DWXLeA8Omikj7', name: 'Brain Food' },
    { id: '37i9dQZF1DWZZbwlv3Vmtr', name: 'Focus Flow' },
  ],
  sleep: [
    { id: '37i9dQZF1DWYcDQ1hSjOpY', name: 'Deep Sleep' },
    { id: '37i9dQZF1DWZd79rJ6a7lp', name: 'Sleep' },
    { id: '37i9dQZF1DXa1rZf8gLhyz', name: 'Jazz for Sleep' },
    { id: '37i9dQZF1DX2PQDq3PdrHQ', name: 'lofi sleep' },
    { id: '37i9dQZF1DX2mFmJUZg4Mp', name: 'Gentle Rains' },
  ],
};
 
const MUSIC_VIBES = {
  beast:   { icon: 'fa-fire',          en: 'Beast Mode',     ar: 'وضع الوحش' },
  hiphop:  { icon: 'fa-microphone',    en: 'Hip-Hop & Rap',  ar: 'هيب هوب وراب' },
  edm:     { icon: 'fa-bolt',          en: 'EDM Energy',     ar: 'طاقة إلكترونية' },
  rock:    { icon: 'fa-guitar',        en: 'Rock & Metal',   ar: 'روك وميتال' },
  pop:     { icon: 'fa-star',          en: 'Pop Hits',       ar: 'أغاني البوب' },
  running: { icon: 'fa-person-running',en: 'Running',        ar: 'جري' },
  cycling: { icon: 'fa-bicycle',       en: 'Cycling & Spin', ar: 'دراجات' },
  hiit:    { icon: 'fa-heart-pulse',   en: 'HIIT & CrossFit',ar: 'هيت وكروسفت' },
  boxing:  { icon: 'fa-hand-fist',     en: 'Boxing & Fight', ar: 'ملاكمة وقتال' },
  team:    { icon: 'fa-trophy',        en: 'Team Sports',    ar: 'رياضات جماعية' },
  arabic:  { icon: 'fa-mosque',        en: 'Arabic Workout', ar: 'تمرين عربي' },
  kpop:    { icon: 'fa-music',         en: 'K-Pop',          ar: 'كي بوب' },
  latin:   { icon: 'fa-globe',         en: 'Latin & World',  ar: 'لاتيني وعالمي' },
  country: { icon: 'fa-cowboy',        en: 'Country',        ar: 'كانتري' },
  retro:   { icon: 'fa-rotate-left',   en: '80s & 90s',      ar: 'الثمانينات والتسعينات' },
  calm:    { icon: 'fa-spa',           en: 'Yoga & Calm',    ar: 'يوغا وهدوء' },
  focus:   { icon: 'fa-brain',         en: 'Deep Focus',     ar: 'تركيز عميق' },
  sleep:   { icon: 'fa-moon',          en: 'Sleep & Recovery', ar: 'نوم واستشفاء' }
};
 
const SPORT_VIBES = {
  Football:'team', Basketball:'team', Tennis:'edm', Swimming:'edm', Running:'running',
  Cycling:'cycling', Boxing:'boxing', Volleyball:'team', Golf:'focus', Cricket:'team',
  Badminton:'edm', 'Table Tennis':'edm', 'Martial Arts':'boxing', Rowing:'running', Rugby:'beast',
  Gymnastics:'calm', Hiking:'calm', Surfing:'edm', Skateboarding:'hiphop', Baseball:'team',
  'Ice Hockey':'rock', Skiing:'edm', Snowboarding:'rock', Archery:'focus', Fencing:'focus',
  Weightlifting:'beast', 'Track & Field':'running', Wrestling:'beast', Climbing:'beast', Kayaking:'running',
  Sailing:'calm', Polo:'country', Handball:'team', Squash:'edm', Diving:'calm',
  'General Fitness':'pop', Parkour:'hiphop', Triathlon:'running', Equestrian:'country', Netball:'team',
  Lacrosse:'team', 'Ultimate Frisbee':'pop', 'Water Polo':'team', 'Synchronized Swimming':'calm', Rafting:'rock',
  Canoeing:'running', Bobsleigh:'beast', Curling:'focus', 'Speed Skating':'edm', Sledding:'calm',
  Judo:'boxing', Karate:'boxing', Taekwondo:'boxing', Kickboxing:'boxing', 'Muay Thai':'boxing',
  'Jiu Jitsu':'boxing', Sprinting:'running', Marathon:'running', Hurdles:'running', 'Long Jump':'running',
  'High Jump':'running', 'Pole Vault':'running', 'Shot Put':'beast', Discus:'beast', Javelin:'beast',
  'Road Cycling':'cycling', 'Mountain Biking':'cycling', BMX:'hiphop', 'Track Cycling':'cycling', 'Indoor Cycling':'cycling',
  Mountaineering:'beast', Orienteering:'focus', 'Roller Skating':'retro', Crossfit:'hiit', Calisthenics:'hiphop',
  Pilates:'calm', Yoga:'calm', Stretching:'calm', Bootcamp:'hiit', Ballet:'calm',
  'Hip Hop':'hiphop', Zumba:'latin', Ballroom:'retro', Salsa:'latin', Contemporary:'calm',
  Jazz:'focus', Breakdance:'hiphop', 'Tap Dance':'retro', Darts:'focus', Billiards:'focus',
  Bowling:'retro', Shooting:'focus', 'Show Jumping':'country', Dressage:'country', 'Horse Racing':'country',
  Cheerleading:'pop', Trampolining:'pop', Decathlon:'running', Floorball:'team', Racquetball:'edm',
  'Paddle Tennis':'edm', 'Kite Surfing':'edm', 'Wind Surfing':'edm'
};
 
const MOOD_VIBES = { stressed:'calm', sad:'pop', neutral:'edm', happy:'pop', pumped:'beast' };
 
function getRandomPlaylist(sportName) {
  const vibe = SPORT_VIBES[sportName] || 'pop';
  const list = (VOLTA_PLAYLISTS[vibe] || VOLTA_PLAYLISTS.pop);
  return list[new Date().getDate() % list.length].id;
}
 
function getVibePlaylistIds(vibe, count) {
  const list = (VOLTA_PLAYLISTS[vibe] || VOLTA_PLAYLISTS.pop).map(p => p.id);
  return getDailyItems(list, count);
}
 
function playlistEmbedHtml(id, name) {
  if (window.VoltaMediaHub && typeof VoltaMediaHub.embedHtml === 'function') {
    return VoltaMediaHub.embedHtml(id, name || 'Spotify playlist', 152);
  }
  return '<iframe style="border-radius:12px;" src="https://open.spotify.com/embed/playlist/' + id +
    '" width="100%" height="152" frameBorder="0" loading="lazy" allowfullscreen="" title="' + (name || 'Spotify playlist') +
    '" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe>';
}
 
let musicVibeSel = 'beast';
function renderMusicPanel() {
  const chipsEl = document.getElementById('music-vibe-chips');
  const gridEl = document.getElementById('music-grid');
  if (!chipsEl || !gridEl) return;
  const userPlaylists = (window.VoltaProfileMedia && typeof VoltaProfileMedia.getUserPlaylists === 'function')
    ? VoltaProfileMedia.getUserPlaylists()
    : [];
  const myChipHtml = userPlaylists.length
    ? ('<button type="button" class="music-chip' + (musicVibeSel === 'my' ? ' active' : '') + '" onclick="toggleMusicVibe(\'my\')" data-ar="قوائمي">' +
        '<i class="fa-solid fa-headphones"></i> My Playlists</button>')
    : '';
  chipsEl.innerHTML = myChipHtml + Object.keys(VOLTA_PLAYLISTS).map(v =>
    '<button type="button" class="music-chip' + (v === musicVibeSel ? ' active' : '') + '" onclick="toggleMusicVibe(\'' + v + '\')" data-ar="' + MUSIC_VIBES[v].ar + '">' +
    '<i class="fa-solid ' + MUSIC_VIBES[v].icon + '"></i> ' + MUSIC_VIBES[v].en + '</button>'
  ).join('');
  const ar = (typeof store !== 'undefined' && store.lang === 'ar');
  if (musicVibeSel === 'my' && !userPlaylists.length) musicVibeSel = 'beast';
  const isMy = musicVibeSel === 'my' && userPlaylists.length;
  const vibeMeta = isMy ? { en: 'My Playlists', ar: 'قوائمي' } : MUSIC_VIBES[musicVibeSel];
  const playlists = isMy ? userPlaylists : (VOLTA_PLAYLISTS[musicVibeSel] || []);
  const countEl = document.getElementById('music-vibe-count');
  if (countEl) countEl.textContent = ar
    ? (playlists.length + ' قوائم · ' + vibeMeta.ar)
    : (playlists.length + ' playlists · ' + vibeMeta.en);
  const nextGridKey = musicVibeSel + ':' + playlists.map(p => p.id).join(',');
  if (gridEl.dataset.renderedKey === nextGridKey && gridEl.querySelector('.volta-sp-slot')) {
    return;
  }
  gridEl.dataset.renderedKey = nextGridKey;
  gridEl.innerHTML = playlists.map((p, i) =>
    '<div class="music-playlist-card">' +
      '<div class="music-playlist-head"><span class="music-playlist-num">' + (i + 1) + '</span><b>' + p.name + '</b></div>' +
      playlistEmbedHtml(p.id, p.name) +
    '</div>'
  ).join('') + (!navigator.onLine
    ? '<p class="music-offline-note"><i class="fa-solid fa-wifi"></i> <span data-ar="أنت غير متصل — قد لا تُحمّل قوائم التشغيل حتى تعود للاتصال.">You\'re offline — playlists may not load until you reconnect.</span></p>'
    : '');
  try { if (window.VoltaMediaHub) VoltaMediaHub.hydrate(gridEl); } catch (e) {}
}
function toggleMusicVibe(v) {
  musicVibeSel = v;
  renderMusicPanel();
  const grid = document.getElementById('music-grid');
  if (grid) grid.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}


function setTheme(mode) {
  store.theme = mode;
   
  try { localStorage.setItem('vfit_theme', mode); } catch (e) {}
  applySettings();
   
  try { renderChart(); } catch (e) {}
}
function setLang(lang) {
  store.lang = lang;
  applySettings();
   
   
   
   
  setTimeout(function() {
    try {
       
      const userAppActive = document.getElementById('screen-app').classList.contains('active');
      if (userAppActive) {
        const activeTab = document.querySelector('#screen-app .tab.active');
        if (activeTab) {
          const tabName = activeTab.id.replace('tab-', '');
           
           
           
           
          if (tabName === 'home') { renderHome(); renderTracker(); }
          else if (tabName === 'daily') { renderDailyExercise(); try { renderCustomWorkoutsList(); } catch (e) {} }
          else if (tabName === 'streaks') { try { renderStreaksTab(); } catch (e) {} }
          else if (tabName === 'reminders') { try { renderReminders(); } catch (e) {} }
          else if (tabName === 'diet') { try { renderDiet(); } catch (e) {} }
          else if (tabName === 'sports') { try { renderSports(); } catch (e) {} }
          else if (tabName === 'profile') { try { renderProfile(); } catch (e) {} }
          else if (tabName === 'weather') { try { if (lastWeather) renderWeather(); } catch (e) {} }
        }
      }
      const onboardingActive = document.getElementById('screen-onboarding') && document.getElementById('screen-onboarding').classList.contains('active');
      if (onboardingActive && document.getElementById('survey-area') && document.getElementById('survey-area').style.display !== 'none') {
        try { renderSurveyQuestion(); } catch (e) {}
      }

       
       
       
      const coachActive = document.querySelector('#screen-coach-app.active');
      if (coachActive) {
        if (typeof renderCoachAthletes === 'function') renderCoachAthletes();
        if (typeof updateCoachStats === 'function') updateCoachStats();
        if (typeof renderCoachSessionsTable === 'function') renderCoachSessionsTable();
        if (typeof renderCoachPlans === 'function') renderCoachPlans();
        if (typeof renderCoachSessionsChart === 'function') {
          requestAnimationFrame(() => requestAnimationFrame(() => renderCoachSessionsChart()));
        }
         
        const coachTab = document.querySelector('#screen-coach-app .tab.active');
        if (coachTab) {
          const coachTabName = coachTab.id.replace('tab-', '');
          if (typeof showCoachTab === 'function') showCoachTab(coachTabName);
        }
      }
    } catch(e) { console.warn('setLang re-render error:', e); }
     
     
     
    try {
      const energyInput = document.getElementById('energy');
      if (energyInput && typeof updateEnergyLabel === 'function') {
        updateEnergyLabel(energyInput.value);
      }
    } catch(e) {}
     
    try { if (window.VoltaPremium) VoltaPremium.updateButton(); } catch(e) {}
  }, 10);
}
function setLoc(enabled) {
  store.locationEnabled = !!enabled;
  if (!enabled) { lastWeather = null; try { store.weatherCache = null; store.locCache = null; } catch (e) {} }
  applySettings();
  if (enabled) loadWeather(true); else renderWeatherDisabled();
}
 
 
 
function setCamera(enabled) {
  store.cameraEnabled = enabled;
  applySettings();
   
   
  if (!enabled) {
    try {
      if (typeof VoltaAI !== 'undefined' && VoltaAI.shutdownCamera) {
        const eng = VoltaAI.getActiveEngine ? VoltaAI.getActiveEngine() : null;
        if (eng) { try { eng.stop(); } catch (e) {} }
        VoltaAI.shutdownCamera();
      }
    } catch (e) {}
  }
  try {
    showVoltaToast(enabled
      ? (store.lang === 'ar' ? 'تم تفعيل كاميرا الذكاء الاصطناعي — ستعمل مع فحص الأداء وعدّاد التكرارات.' : 'AI camera enabled — it works with Form Check and the Rep Counter.')
      : (store.lang === 'ar' ? 'تم إيقاف كاميرا الذكاء الاصطناعي — لن يطلبها التطبيق بعد الآن.' : 'AI camera turned OFF — the app will not ask for it anymore.'),
      enabled ? 'success' : 'info');
  } catch (e) {}
}
function toggleSidebar() { document.getElementById('screen-app').classList.toggle('sidebar-collapsed'); }

 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 

 
 
 
function __i18nOnlyBrAndText(el) {
  let hasBr = false;
  for (let i = 0; i < el.childNodes.length; i++) {
    const n = el.childNodes[i];
    if (n.nodeType === Node.TEXT_NODE) continue;
    if (n.nodeType === Node.ELEMENT_NODE && n.tagName === 'BR') { hasBr = true; continue; }
    return false;
  }
  return hasBr;
}

function __i18nGetDirectText(el) {
  if (__i18nOnlyBrAndText(el)) {
    let text = '';
    for (let i = 0; i < el.childNodes.length; i++) {
      const n = el.childNodes[i];
      if (n.nodeType === Node.TEXT_NODE) text += n.nodeValue;
      else if (n.nodeType === Node.ELEMENT_NODE && n.tagName === 'BR') text += '<br>';
    }
    return text;
  }
  let text = '';
  for (let i = 0; i < el.childNodes.length; i++) {
    const n = el.childNodes[i];
    if (n.nodeType === Node.TEXT_NODE) text += n.nodeValue;
  }
  return text;
}

function __i18nSetDirectText(el, text) {
  const onlyBr = __i18nOnlyBrAndText(el);
  const hasOtherElements = Array.prototype.some.call(
    el.childNodes, n => n.nodeType === Node.ELEMENT_NODE && n.tagName !== 'BR'
  );

  if (!hasOtherElements && (onlyBr || /<br\s*\/?>/i.test(text))) {
    while (el.firstChild) el.removeChild(el.firstChild);
    const parts = String(text).split(/<br\s*\/?>/i);
    parts.forEach(function (part, idx) {
      if (idx > 0) el.appendChild(document.createElement('br'));
      el.appendChild(document.createTextNode(part));
    });
    return;
  }

  if (!hasOtherElements) {
    el.textContent = text;
    return;
  }

  const textNodes = Array.prototype.filter.call(
    el.childNodes,
    n => n.nodeType === Node.TEXT_NODE && n.nodeValue !== ''
  );

  if (textNodes.length >= 1) {
    textNodes[0].nodeValue = text;
    for (let i = 1; i < textNodes.length; i++) {
      el.removeChild(textNodes[i]);
    }
  } else {
    el.insertBefore(document.createTextNode(text), el.firstChild);
  }
}


 
 
 
 
 
function positionToggleThumbs() {
  try {
    document.querySelectorAll('.toggle-group').forEach(function (group) {
      if (!group) return;
      let thumb = group.querySelector(':scope > .toggle-thumb');
      if (!thumb) {
        thumb = document.createElement('span');
        thumb.className = 'toggle-thumb';
        group.insertBefore(thumb, group.firstChild);
      }
      const active = group.querySelector('.toggle-btn.active');
      if (!active || !group.offsetWidth || !active.offsetWidth) return;  
      const x = active.offsetLeft;
      const w = active.offsetWidth;
      const first = !thumb.style.transform && !thumb.style.width;
      if (first) thumb.style.transition = 'none';    
      thumb.style.width = w + 'px';
      thumb.style.transform = 'translateX(' + x + 'px)';
      thumb.style.display = 'block';
      if (first) { void thumb.offsetWidth; thumb.style.transition = ''; }
    });
  } catch (e) {}
}
window.positionToggleThumbs = positionToggleThumbs;
window.addEventListener('resize', function () { try { positionToggleThumbs(); } catch (e) {} });

// Ensure switch thumbs always update on click across settings and app
document.addEventListener('click', function (e) {
  const btn = e.target && e.target.closest && e.target.closest('.toggle-btn');
  if (btn) {
    const grp = btn.closest('.toggle-group');
    if (grp) {
      grp.querySelectorAll('.toggle-btn').forEach(function (b) { b.classList.toggle('active', b === btn); });
      positionToggleThumbs();
    }
  }
  if (e.target && e.target.closest && e.target.closest('.toggle-btn, .toggle-group, .settings-row')) {
    requestAnimationFrame(function () {
      positionToggleThumbs();
      setTimeout(positionToggleThumbs, 40);
      setTimeout(positionToggleThumbs, 150);
      setTimeout(positionToggleThumbs, 350);
    });
  }
}, true);

 
 
 
 
 
 
 
 
function arDbTranslateWalk() {
  const db = window.VOLTA_AR_DB;
  if (!db) return;
  const isAr = (store.lang === 'ar');
   
  try {
    if (!db._runtimeMerged) {
      if (typeof SPORT_AR_NAMES !== 'undefined') db._mergeInto(SPORT_AR_NAMES);
      if (typeof WORKOUT_AR_NAMES !== 'undefined') db._mergeInto(WORKOUT_AR_NAMES);
      if (typeof MEAL_AR_NAMES !== 'undefined') db._mergeInto(MEAL_AR_NAMES);
      if (window.VOLTA_AR_WORKOUT_CONTENT) {
        var wc = window.VOLTA_AR_WORKOUT_CONTENT;
        if (wc.names) db._mergeInto(wc.names);
        if (wc.muscles) db._mergeInto(wc.muscles);
        if (wc.equips) db._mergeInto(wc.equips);
        if (wc.phrases) db._mergeInto(wc.phrases);
      }
      db._runtimeMerged = true;
    }
  } catch (e) {}
  const SKIP = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, INPUT: 1, SELECT: 1, OPTION: 1, CODE: 1, PRE: 1 };
  const roots = [];
  ['#screen-app', '#screen-coach-app', '#screen-landing', '#screen-auth',
   '#screen-forgot', '#screen-coach-auth'].forEach(function (sel) {
    const el = document.querySelector(sel);
    if (el) roots.push(el);
  });
  document.querySelectorAll('.modal-overlay.active, .modal.active, .popup-modal.active, .session-overlay.active').forEach(function (el) { roots.push(el); });
  roots.forEach(function (root) {
    let walker;
    try {
      walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode: function (node) {
          const p = node.parentNode;
          if (!p || SKIP[p.nodeName] || p.isContentEditable) return NodeFilter.FILTER_REJECT;
          if (p.hasAttribute && (p.hasAttribute('data-ar') || p.hasAttribute('data-ar-text'))) return NodeFilter.FILTER_REJECT;
          const txt = node.nodeValue;
          if (!txt || !txt.trim()) return NodeFilter.FILTER_REJECT;
          if (isAr) { if (!/[A-Za-z]/.test(txt)) return NodeFilter.FILTER_REJECT; }
          else if (!/[\u0600-\u06FF]/.test(txt)) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        }
      });
    } catch (e) { return; }
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (node) {
      const p = node.parentNode;
      if (!p) return;
      const raw = node.nodeValue;
      const key = raw.replace(/\s+/g, ' ').trim();
      if (!key) return;
      if (isAr) {
         
        if (p.hasAttribute && p.hasAttribute('data-tx-en') && p.getAttribute('data-tx-en') === key) return;
        let out = null;
        const ar = db.lookup(key);
        if (ar && ar !== key) out = raw.replace(key, ar);
        if (out === null) {
          for (let i = 0; i < db.regex.length; i++) {
            const r = db.regex[i];
            if (r.re.test(key)) {
              const rep = key.replace(r.re, r.ar);
              if (rep !== key) out = raw.replace(key, rep);
              break;
            }
          }
        }
        if (out !== null && out !== raw) {
          try { p.setAttribute('data-tx-en', key); } catch (e) {}
          node.nodeValue = out;
        }
      } else {
         
        if (p.hasAttribute && p.hasAttribute('data-tx-en')) {
          const en = p.getAttribute('data-tx-en');
          const arOfEn = db.lookup(en);
          if (arOfEn && key === arOfEn) node.nodeValue = raw.replace(key, en);
          else { try { p.removeAttribute('data-tx-en'); } catch (e) {} }
        }
      }
    });
  });
}

function applyTranslations() {
  try {
    const isAr = (store.lang === 'ar');

     
    document.querySelectorAll('[data-ar]').forEach(el => {
      try {
        const arText = el.getAttribute('data-ar');
        if (arText === null) return;
        const directText = __i18nGetDirectText(el);

        if (isAr) {
           
           
           
          if (directText !== arText) {
            el.setAttribute('data-en', directText);
          } else if (!el.hasAttribute('data-en')) {
             
             
            return;
          }
          __i18nSetDirectText(el, arText);
        } else {
           
           
           
          if (el.hasAttribute('data-en') && directText === arText) {
            __i18nSetDirectText(el, el.getAttribute('data-en'));
          }
        }
      } catch (e) {}
    });

     
     
     
    document.querySelectorAll('[data-ar-text]').forEach(el => {
      try {
        const arText = el.getAttribute('data-ar-text');
        if (arText === null) return;
        if (isAr) {
          if (el.textContent !== arText) {
            el.setAttribute('data-en-text', el.textContent);
          }
          el.textContent = arText;
        } else {
          if (el.hasAttribute('data-en-text') && el.textContent === arText) {
            el.textContent = el.getAttribute('data-en-text');
          }
        }
      } catch (e) {}
    });

     
    document.querySelectorAll('[data-ar-ph]').forEach(el => {
      try {
        const arPh = el.getAttribute('data-ar-ph');
        if (arPh === null) return;
        if (isAr) {
          if (!el.hasAttribute('data-en-ph') && el.placeholder !== undefined && el.placeholder !== arPh) {
            el.setAttribute('data-en-ph', el.placeholder);
          }
          el.placeholder = arPh;
        } else {
          if (el.hasAttribute('data-en-ph') && el.placeholder === arPh) {
            el.placeholder = el.getAttribute('data-en-ph');
          }
        }
      } catch (e) {}
    });

     
     

     
     
    try { arDbTranslateWalk(); } catch (e) {}
    try {
      document.querySelectorAll('#landing-lang-switch .lls-btn').forEach(function (b) {
        b.classList.toggle('active', b.getAttribute('data-lang') === (isAr ? 'ar' : 'en'));
      });
    } catch (e) {}
    try {
      if (window.VoltaChatAI && typeof VoltaChatAI.refreshLocale === 'function') {
        VoltaChatAI.refreshLocale();
      }
    } catch (e) {}
     
     
    try { positionToggleThumbs(); } catch (e) {}

  } catch (e) {
     
    console && console.warn && console.warn('applyTranslations error:', e);
  }
}

 
 
 
 
 
(function wrapRendersForI18n() {
  const renderFns = [
    'renderHome', 'renderSports', 'renderTracker', 'renderDailyExercise',
    'renderDiet', 'renderReminders', 'renderProfile',
    'renderWeather', 'renderCoachRecommendation', 'renderInBodyProfileCard',
    'renderWorkoutList', 'renderSportSearchList', 'renderSafetyGrid',
    'renderCoachMealsForUser', 'renderCoachHome', 'renderCoachAthletes',
    'renderCoachSessions', 'renderCoachPlans', 'renderCoachProfile',
    'renderStreaksTab', 'renderCustomWorkoutsList'
  ];
  renderFns.forEach(name => {
    if (typeof window[name] === 'function' && !window[name]._i18nWrapped) {
      const orig = window[name];
      const wrapped = function() {
        const r = orig.apply(this, arguments);
        try { setTimeout(applyTranslations, 0); } catch(e) {}
        return r;
      };
      wrapped._i18nWrapped = true;
      window[name] = wrapped;
    }
  });
})();

 
function toggleMobileSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('mobile-sidebar-overlay');
  const isOpen = sidebar.classList.contains('mobile-open');
  if (isOpen) {
    closeMobileSidebar();
  } else {
    sidebar.classList.add('mobile-open');
    overlay.classList.add('active');
    document.body.classList.add('sidebar-mobile-open');
  }
}
function closeMobileSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('mobile-sidebar-overlay');
  sidebar.classList.remove('mobile-open');
  overlay.classList.remove('active');
  document.body.classList.remove('sidebar-mobile-open');
}

 
function toggleMobileSidebarCoach() {
  const sidebar = document.getElementById('coach-sidebar');
  const overlay = document.getElementById('mobile-sidebar-overlay-coach');
  const isOpen = sidebar.classList.contains('mobile-open');
  if (isOpen) {
    closeMobileSidebarCoach();
  } else {
    sidebar.classList.add('mobile-open');
    overlay.classList.add('active');
    document.body.classList.add('sidebar-mobile-open');
  }
}
function closeMobileSidebarCoach() {
  const sidebar = document.getElementById('coach-sidebar');
  const overlay = document.getElementById('mobile-sidebar-overlay-coach');
  if (sidebar) sidebar.classList.remove('mobile-open');
  if (overlay) overlay.classList.remove('active');
  document.body.classList.remove('sidebar-mobile-open');
}

 
function updateMobileMenuBtn() {
  const isMobile = window.innerWidth <= 768;
  const appBtn = document.getElementById('mobile-menu-btn');
  const bottomNav = document.getElementById('bottom-nav');
  const coachBottomNav = document.getElementById('coach-bottom-nav');
  const coachSidebar = document.getElementById('coach-sidebar');

   
  const appScreen = document.getElementById('screen-app');
  const coachAppScreen = document.getElementById('screen-coach-app');
  const appActive = appScreen && appScreen.classList.contains('active');
  const coachAppActive = coachAppScreen && coachAppScreen.classList.contains('active');

  if (isMobile) {
    if (appBtn) appBtn.style.display = 'none';
     
    if (bottomNav) bottomNav.style.display = appActive ? 'block' : 'none';
     
    if (coachBottomNav) coachBottomNav.style.display = coachAppActive ? 'block' : 'none';
     
    if (coachSidebar) coachSidebar.style.display = 'none';
  } else {
    if (appBtn) appBtn.style.display = 'none';
     
    if (bottomNav) bottomNav.style.display = 'none';
    if (coachBottomNav) coachBottomNav.style.display = 'none';
     
    if (coachSidebar && coachAppActive) coachSidebar.style.display = '';
    else if (coachSidebar) coachSidebar.style.display = 'none';
     
    closeMobileSidebar();
  }
}

 
const origShowTab = showTab;
showTab = function(name) {
  closeMobileSidebar();
  closeBottomNavMore();
   
   
   
   
   
  let isAlreadyActive = false;
  try {
    const sideBtn = document.querySelector('.side-btn[data-tab="' + name + '"]');
    if (sideBtn && sideBtn.classList.contains('active')) isAlreadyActive = true;
     
    if (!isAlreadyActive) {
      const bbtn = document.querySelector('.bottom-nav-item[data-btab="' + name + '"]');
      if (bbtn && bbtn.classList.contains('active')) isAlreadyActive = true;
    }
  } catch(e) {}
  origShowTab(name);
   
   
   
  if (name === 'diet' && !isAlreadyActive) {
    // Never do Diet DOM work in the click stack; the tab must paint first.
    setTimeout(function () { try { renderDietLog(); } catch (e) {} }, 0);
    setTimeout(function () { try { renderScannerHistory(); } catch (e) {} }, 80);
  }
  // Note: streaks tab rendering is handled smoothly in origShowTab without lag
   
  if (name === 'recovery') { try { if (window.VoltaAI && VoltaAI.ensureRecoveryScreen) VoltaAI.ensureRecoveryScreen(); } catch(e) {} }
   
  const bottomNavItems = document.querySelectorAll('#bottom-nav .bottom-nav-item');
  const tabToBtab = { home: 'home', sports: 'sports', tracker: 'sports', daily: 'daily', logger: 'more', diet: 'diet',
    recovery: 'more',
    streaks: 'more', marathon: 'more', weather: 'more', moodmorph: 'more',
    reminders: 'more', mycoach: 'more', profile: 'more', settings: 'more' };
  try {
    const moodB = document.querySelector('#bottom-nav .bottom-nav-item[data-btab="mood"]');
    if (moodB && moodB.style.display !== 'none') tabToBtab.moodmorph = 'mood';
  } catch (e) {}
  const activeBtab = tabToBtab[name] || 'home';
  bottomNavItems.forEach(item => {
    item.classList.toggle('active', item.dataset.btab === activeBtab);
  });
   
   
   
   
   
  updateMobileMenuBtn();
};

 
 
 
 
 

function toggleBottomNavMore() {
  const more = document.getElementById('bottom-nav-more');
  let overlay = document.getElementById('bottom-nav-more-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'bottom-nav-more-overlay';
    overlay.className = 'bottom-nav-more-overlay';
    overlay.onclick = closeBottomNavMore;
    document.getElementById('screen-app').appendChild(overlay);
  }
  const isActive = more.classList.contains('active');
  if (isActive) {
    closeBottomNavMore();
  } else {
    more.classList.add('active');
    overlay.classList.add('active');
     
    document.body.classList.add('more-popup-active');
  }
}
function closeBottomNavMore() {
  const more = document.getElementById('bottom-nav-more');
  const overlay = document.getElementById('bottom-nav-more-overlay');
  if (more) more.classList.remove('active');
  if (overlay) overlay.classList.remove('active');
   
  document.body.classList.remove('more-popup-active');
}

 
function toggleCoachBottomNavMore() {
  const more = document.getElementById('coach-bottom-nav-more');
  let overlay = document.getElementById('coach-bottom-nav-more-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'coach-bottom-nav-more-overlay';
    overlay.className = 'bottom-nav-more-overlay';
    overlay.onclick = closeCoachBottomNavMore;
    document.getElementById('screen-coach-app').appendChild(overlay);
  }
  const isActive = more.classList.contains('active');
  if (isActive) {
    closeCoachBottomNavMore();
  } else {
    more.classList.add('active');
    overlay.classList.add('active');
     
    document.body.classList.add('more-popup-active');
  }
}
function closeCoachBottomNavMore() {
  const more = document.getElementById('coach-bottom-nav-more');
  const overlay = document.getElementById('coach-bottom-nav-more-overlay');
  if (more) more.classList.remove('active');
  if (overlay) overlay.classList.remove('active');
  document.body.classList.remove('more-popup-active');
}

const origShowCoachTab = showCoachTab;
showCoachTab = function(t) {
  closeCoachBottomNavMore();
  origShowCoachTab(t);
  if (t === 'coach-home') { renderCoachAnnouncements(); renderCoachWeeklyOverview(); }
  if (t === 'coach-athletes') { renderCoachAthletes(); filterCoachAthletes(); }
  if (t === 'coach-meals') { populateCoachMealAthletes(); renderCoachMealsLog(); }
   
  const coachBottomNavItems = document.querySelectorAll('#coach-bottom-nav .bottom-nav-item');
  const tabToBtab = { 'coach-home': 'coach-home', 'coach-athletes': 'coach-athletes',
    'coach-sessions': 'coach-sessions', 'coach-plans': 'coach-plans',
    'coach-meals': 'coach-more', 'coach-profile': 'coach-more',
    'coach-settings': 'coach-more' };
  const activeBtab = tabToBtab[t] || 'coach-home';
  coachBottomNavItems.forEach(item => {
    item.classList.toggle('active', item.dataset.btab === activeBtab);
  });
};

 
let resizeTimer = null;
window.addEventListener('resize', function() {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(function() {
    updateMobileMenuBtn();
    try { fitSportCardLabels(); } catch(e) {}
    try { setMobileKcalRing(); } catch(e) {}
  }, 150);
});


function applySettings() {
   
   
   
  try {
    var __vfit = 'light';
    try {
      var __vt = localStorage.getItem('vfit_theme');
      if (__vt === 'dark' || (!__vt && store.theme === 'dark')) __vfit = 'dark';
    } catch (e) {}
    document.documentElement.setAttribute('data-vfit-theme', __vfit);
    var __mc = document.querySelector('meta[name="theme-color"]');
    if (__mc) __mc.setAttribute('content', (__vfit === 'light') ? '#f5f7fb' : '#0a0c10');
  } catch (e) {}
  if (store.theme === 'dark') { document.body.classList.add('dark-mode'); document.getElementById('theme-light-btn')?.classList.remove('active'); document.getElementById('theme-dark-btn')?.classList.add('active'); document.getElementById('coach-theme-light-btn')?.classList.remove('active'); document.getElementById('coach-theme-dark-btn')?.classList.add('active'); }
  else { document.body.classList.remove('dark-mode'); document.getElementById('theme-light-btn')?.classList.add('active'); document.getElementById('theme-dark-btn')?.classList.remove('active'); document.getElementById('coach-theme-light-btn')?.classList.add('active'); document.getElementById('coach-theme-dark-btn')?.classList.remove('active'); }

   
  const lang = store.lang || 'en';
  const isArabic = (lang === 'ar');
  document.documentElement.lang = lang;
  document.documentElement.dir = isArabic ? 'rtl' : 'ltr';
  document.body.classList.toggle('lang-ar', isArabic);
  document.body.classList.toggle('lang-en', !isArabic);
  const enBtn = document.getElementById('lang-en-btn');
  const arBtn = document.getElementById('lang-ar-btn');
  if (enBtn && arBtn) {
    enBtn.classList.toggle('active', !isArabic);
    arBtn.classList.toggle('active', isArabic);
  }

   
  const locOn = store.locationEnabled;
  const locOnBtn = document.getElementById('loc-on-btn');
  const locOffBtn = document.getElementById('loc-off-btn');
  if (locOnBtn && locOffBtn) {
    locOnBtn.classList.toggle('active', !!locOn);
    locOffBtn.classList.toggle('active', !locOn);
  }

   
  const camOn = (typeof store.cameraEnabled !== 'undefined') ? store.cameraEnabled : true;
  const camOnBtn = document.getElementById('cam-on-btn');
  const camOffBtn = document.getElementById('cam-off-btn');
  if (camOnBtn && camOffBtn) {
    camOnBtn.classList.toggle('active', !!camOn);
    camOffBtn.classList.toggle('active', !camOn);
  }

   
  try {
    const umBtn = document.getElementById('unit-metric-btn');
    const uiBtn = document.getElementById('unit-imperial-btn');
    if (umBtn && uiBtn) {
      const units = (window.VoltaFeatures && VoltaFeatures.getUnits) ? VoltaFeatures.getUnits() : 'metric';
      umBtn.classList.toggle('active', units === 'metric');
      uiBtn.classList.toggle('active', units === 'imperial');
    }
  } catch (e) {}
   
  try { if (window.VoltaNotifications && VoltaNotifications.refreshSettingsUI) VoltaNotifications.refreshSettingsUI(); } catch (e) {}

  // Sound effects toggle
  try {
    const soundOn = (window.VoltaSounds && typeof VoltaSounds.enabled === 'function') ? VoltaSounds.enabled() : (localStorage.getItem('volta_sounds_enabled') !== '0');
    const sonBtn = document.getElementById('sound-on-btn');
    const soffBtn = document.getElementById('sound-off-btn');
    if (sonBtn && soffBtn) {
      sonBtn.classList.toggle('active', !!soundOn);
      soffBtn.classList.toggle('active', !soundOn);
    }
  } catch (e) {}

  // Sound feedback preference sync only (Busy / Traveling mode removed)

  try { if (typeof positionToggleThumbs === 'function') { setTimeout(positionToggleThumbs, 40); setTimeout(positionToggleThumbs, 150); } } catch (e) {}
   
  applyTranslations();
}

function ensureUserRecord(email, opts = {}) {
  const existing = store.users[email];
  if (!existing) {
    saveUser(email, { verified: !!opts.verified, profile: null, survey: null, streak: 0, lastDone: null, google: !!opts.google, isPremium: false, sessions: [], reminders: [] });
  }
   
   
   
  const u = store.users[email];
  if (!u.email) u.email = email;
  if (!u.reminders) u.reminders = [];
  if (!u.sessions) u.sessions = [];
   
  if (typeof u.isPremium !== 'boolean') u.isPremium = false;
  saveUser(email, u);
  return store.users[email];
}
function purgeLegacyDemoAccounts() {
  try {
    const users = store.users || {};
    const demoEmail = /^(?:test|demo|sample|fake)(?:[._-]?(?:user|account|athlete|premium))?\d*@/i;
    Object.keys(users).forEach(function (email) {
      const user = users[email] || {};
      if (user.isPremium !== true && (user.testAccount === true || demoEmail.test(String(email || '')))) {
        delete users[email];
        return;
      }
      if (Object.prototype.hasOwnProperty.call(user, 'password')) delete user.password;
      users[email] = user;
    });
    store.users = users;
  } catch (e) {}
}
function setMsg(id, text, cls) { const el = document.getElementById(id); if (!el) return; el.textContent = text; el.className = 'msg ' + (cls || ''); }
function togglePwd(id, el) { const i = document.getElementById(id); i.type = i.type === 'password' ? 'text' : 'password'; el.innerHTML = i.type === 'password' ? '<i class="fa-solid fa-eye"></i>' : '<i class="fa-solid fa-eye-slash"></i>'; }
function openModal(id) {
  document.getElementById(id).classList.add('active');
   
   
   
  document.body.classList.add('modal-open');
  document.documentElement.classList.add('modal-open');
  try { if (store && store.lang === 'ar' && typeof applyTranslations === 'function') applyTranslations(); } catch (e) {}
  __voltaSetMainOverflow(true);
}
function closeModal(id) {
  document.getElementById(id).classList.remove('active');
   
  if (!document.querySelector('.modal-overlay.active')) {
    document.body.classList.remove('modal-open');
    document.documentElement.classList.remove('modal-open');
    __voltaSetMainOverflow(false);
  }
}
 
 
 
 
 
function __voltaSetMainOverflow(lock) {
  try {
    var mains = document.querySelectorAll('main');
    for (var i = 0; i < mains.length; i++) {
      if (lock) mains[i].style.setProperty('overflow', 'hidden', 'important');
      else mains[i].style.removeProperty('overflow');
    }
  } catch (e) {}
}
 
 
 
 
(function () {
  function syncModalLock() {
    try {
      var any = !!document.querySelector('.modal-overlay.active');
      document.body.classList.toggle('modal-open', any);
      document.documentElement.classList.toggle('modal-open', any);
      __voltaSetMainOverflow(any);
    } catch (e) {}
  }
  if (typeof MutationObserver !== 'undefined') {
    try {
      new MutationObserver(syncModalLock).observe(document.documentElement, { attributes: true, subtree: true, attributeFilter: ['class'] });
    } catch (e) {}
  }
})();

var surveySavePending = false;
function surveyAccessAllowed() {
  try {
    const user = currentUser();
    return !!(user && user.surveyCompleted === true && !surveySavePending);
  } catch (e) { return false; }
}
function exitSurveyToHome() {
  showScreen('screen-landing');
}
function updateAppVisibility() {
  var appEl = document.getElementById('screen-app');
  var coachEl = document.getElementById('screen-coach-app');
  var isAppActive = (appEl && appEl.classList.contains('active')) || (coachEl && coachEl.classList.contains('active'));
  document.body.classList.toggle('app-active', !!isAppActive);
}

function switchAuthTab(mode) {
  authMode = mode;
  document.getElementById('tab-login').classList.toggle('active', mode === 'login');
  document.getElementById('tab-signup').classList.toggle('active', mode === 'signup');
  const isCoach = document.getElementById('auth-coach-toggle') && document.getElementById('auth-coach-toggle').checked;
  const subBtn = document.getElementById('auth-submit');
  const ar = (store.lang === 'ar');
  if (subBtn) {
    const enLabel = isCoach
      ? (mode === 'login' ? 'Log in as Coach' : 'Sign up as Coach')
      : (mode === 'login' ? 'Log in' : 'Sign up');
    const arLabel = isCoach
      ? (mode === 'login' ? 'تسجيل الدخول كمدرب' : 'إنشاء حساب كمدرب')
      : (mode === 'login' ? 'تسجيل الدخول' : 'إنشاء حساب');
    subBtn.setAttribute('data-en', enLabel);
    subBtn.setAttribute('data-ar', arLabel);
    subBtn.textContent = ar ? arLabel : enLabel;
  }
  if (isCoach) {
    const cf = document.getElementById('auth-coach-fields');
    if (cf) cf.style.display = (mode === 'signup') ? 'block' : 'none';
  }
  const forgotRow = document.getElementById('auth-forgot-row');
  if (forgotRow) forgotRow.style.display = (mode === 'login') ? '' : 'none';
  setMsg('auth-msg', '');
}
async function handleAuth(e) {
  e.preventDefault();
  const email = document.getElementById('auth-email').value.trim().toLowerCase();
  const pass = document.getElementById('auth-password').value;
  if (window.VoltaSchemas) {
    var authResult = VoltaSchemas.validateAuthData({ email: email, password: pass });
    if (!authResult.valid) {
      setMsg('auth-msg', authResult.errors[0] || 'Invalid input', 'error');
      return false;
    }
  }
  const localUser = (store.users || {})[email];
  const firebaseAuth = window.VoltaGoogle;
  const firebaseReady = !!(firebaseAuth && firebaseAuth.isConfigured && firebaseAuth.isConfigured());
  if (!firebaseReady) {
    setMsg('auth-msg', 'Secure sign-in is temporarily unavailable. Please try again when the authentication service is online.', 'error');
    return false;
  }
  if (authMode !== 'signup' && localUser && localUser.google && !localUser.firebaseUid && !localUser.verified) {
    setMsg('auth-msg', 'This account signs in with Google. Please use the Google button.', 'error');
    return false;
  }
  try {
    if (authMode === 'signup') {
      if (typeof firebaseAuth.createEmailAccount !== 'function') throw new Error('Email sign-up is unavailable.');
      setMsg('auth-msg', 'Creating your account…', 'ok');
      const firebaseUser = await firebaseAuth.createEmailAccount(email, pass);
      await firebaseAuth.finishAuthenticatedUser(firebaseUser, { skipCloudRestore: true });
    } else {
      if (typeof firebaseAuth.signInWithEmail !== 'function') throw new Error('Email sign-in is unavailable.');
      setMsg('auth-msg', 'Signing in…', 'ok');
      const firebaseUser = await firebaseAuth.signInWithEmail(email, pass);
      await firebaseAuth.finishAuthenticatedUser(firebaseUser);
    }
  } catch (authError) {
    const code = String(authError && authError.code || '');
    if (authMode === 'signup' && code === 'auth/email-already-in-use') {
      setMsg('auth-msg', 'An account already uses that email. Please log in.', 'error');
      return false;
    }
    const message = firebaseAuth.authErrorText
      ? firebaseAuth.authErrorText(authError, 'athlete')
      : (authError && authError.message) || 'Authentication failed. Please try again.';
    setMsg('auth-msg', message || 'Authentication was cancelled.', 'error');
  }
  return false;
}
function showForgotPassword() {
  setMsg('forgot-msg', '');
  const authEmail = document.getElementById('auth-email');
  const forgotEmail = document.getElementById('forgot-email');
  if (authEmail && forgotEmail && authEmail.value.trim()) {
    forgotEmail.value = authEmail.value.trim();
  }
  document.getElementById('forgot-step1').classList.remove('hidden');
  showScreen('screen-forgot');
}
async function sendResetCode(e) {
  e.preventDefault();
  const email = document.getElementById('forgot-email').value.trim().toLowerCase();
  if (!email) { setMsg('forgot-msg', 'Enter the email used for your account.', 'error'); return false; }
  if (!window.VoltaGoogle || !window.VoltaGoogle.isConfigured || !window.VoltaGoogle.isConfigured()) {
    setMsg('forgot-msg', 'Email reset is unavailable for device-only accounts. Use the device where the account was created or connect Firebase Authentication.', 'error');
    return false;
  }
  try {
    await window.VoltaGoogle.sendPasswordReset(email);
    setMsg('forgot-msg', 'If an account exists for this email, Firebase has sent a password-reset link.', 'ok');
  } catch (error) {
    var code = String(error && error.code || '');
    if (code === 'auth/user-not-found' || code === 'auth/invalid-email') {
      setMsg('forgot-msg', 'If an account exists for this email, Firebase has sent a password-reset link.', 'ok');
    } else {
      setMsg('forgot-msg', window.VoltaGoogle.authErrorText ? window.VoltaGoogle.authErrorText(error) : 'Could not send the reset email. Please try again.', 'error');
    }
  }
  return false;
}
async function openGooglePicker() {
  try { localStorage.removeItem('fb_last_google'); localStorage.removeItem('fb_last_coach_google'); } catch (e) {}
  const googleButton = document.querySelector('#screen-auth .btn.google');
  const googleLabel = googleButton ? googleButton.innerHTML : '';
  if (googleButton && googleButton.disabled) return false;
  if (googleButton) {
    googleButton.disabled = true;
    googleButton.setAttribute('aria-busy', 'true');
    googleButton.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> <span>Connecting to Google…</span>';
  }
  const isCoach = document.getElementById('auth-coach-toggle') && document.getElementById('auth-coach-toggle').checked;
  if (!window.VoltaGoogle || !window.VoltaGoogle.isConfigured || !window.VoltaGoogle.isConfigured()) {
    setMsg('auth-msg', 'Google sign-in is not configured. Connect Firebase Authentication and enable Google sign-in.', 'error');
    if (googleButton) { googleButton.disabled = false; googleButton.removeAttribute('aria-busy'); googleButton.innerHTML = googleLabel; }
    return false;
  }
  try {
    if (isCoach) {
      const user = await window.VoltaGoogle.signInWithGoogle('coach');
      if (user) { await window.VoltaGoogle.ensureGooglePassword(user); handleCoachFirebaseUser(user); }
    } else {
      await window.VoltaGoogle.signInAndEnter();
    }
  } catch (error) {
    const text = window.VoltaGoogle.authErrorText ? window.VoltaGoogle.authErrorText(error, isCoach ? 'coach' : 'athlete') : 'Google sign-in failed.';
    if (isCoach && typeof showCoachMsg === 'function') showCoachMsg(text, 'error');
    else setMsg('auth-msg', text, 'error');
  } finally {
    if (googleButton) {
      googleButton.disabled = false;
      googleButton.removeAttribute('aria-busy');
      googleButton.innerHTML = googleLabel;
    }
  }
  return false;
}
function voltaDisplayName() {
  try {
    const u = currentUser();
    if (!u) return '';
    const sess = (typeof store !== 'undefined' && store.session) || u.email || '';
    const localPart = String(sess).split('@')[0].toLowerCase().replace(/[._-]+/g, '');
    const isHandle = function (v) {
      const s = String(v || '').trim();
      if (!s || /@/.test(s)) return true;                        
      if (/^athlete$/i.test(s)) return true;                     
      if (localPart && s.toLowerCase().replace(/[._-]+/g, '') === localPart) return true;   
      return false;
    };
    const s = u.survey || {}, p = u.profile || {};
    if (!isHandle(s.name)) return String(s.name).trim();
    if (!isHandle(p.name)) return String(p.name).trim();
    if (!isHandle(u.pendingName)) return String(u.pendingName).trim();
    return '';
  } catch (e) { return ''; }
}
window.voltaDisplayName = voltaDisplayName;

function voltaNormalizeSport(val) {
  const s = String(val || '').trim();
  if (!s || s === 'undefined' || s === 'null') return '';
  if (/^\d+(?:[.,]\d+)?(?:\s*(?:kg|kgs|lb|lbs|cm|m|min|mins|hr|hrs|kcal|cal|%|كجم|رطل|سم|دقيقة|سنة|عام|yrs?))?$/i.test(s)) return '';
  if (typeof SPORTS !== 'undefined' && Array.isArray(SPORTS)) {
    const exact = SPORTS.find(x => x.name.toLowerCase() === s.toLowerCase());
    if (exact) return exact.name;
    if (typeof SPORT_AR_NAMES === 'object' && SPORT_AR_NAMES) {
      const enKey = Object.keys(SPORT_AR_NAMES).find(k => String(SPORT_AR_NAMES[k] || '').trim() === s);
      if (enKey) return enKey;
    }
    return '';
  }
  return s;
}

function ensureMinimalProfile(u) {
  if (!u) return u;
  if (!u.profile || typeof u.profile !== 'object') u.profile = {};
  const p = u.profile;
   
   
   
  if (!p.name || /@/.test(p.name)) p.name = 'Athlete';
  if (!p.gender) p.gender = 'Male';
  if (!p.age) p.age = 25;
  if (!p.height) p.height = 170;
  if (!p.weight) p.weight = 70;
  if (!p.goal) p.goal = 'Stay healthy';
  if (p.sport && !voltaNormalizeSport(p.sport)) {
    p.sport = 'General Fitness';
    if (u.survey && u.survey.sport && !voltaNormalizeSport(u.survey.sport)) u.survey.sport = 'General Fitness';
  }
   
   
  if (!u.survey || typeof u.survey !== 'object') u.survey = {};
  return u;
}
function enterAppOrSetup() {
  const u = currentUser();
   
   
   
  if (!u) { try { showScreen('screen-landing'); } catch (e) {} return; }
   
   
   
  const needsSetup = !u.surveyCompleted;
  ensureMinimalProfile(u);
  try { saveUser(store.session, u); } catch (e) {}
   
   
   
   
   
   
   
   
   
   
   
   
   
   
   
   
  if (needsSetup) {
    u.surveyPrompted = true;
    try { saveUser(store.session, u); } catch (e) {}
    try {
      showScreen('screen-onboarding');
      document.getElementById('inbody-intro').style.display = 'block';
      document.getElementById('survey-area').style.display = 'none';
      currentSurveyStep = 0;
      surveyAnswers = {};
    } catch (e) { try { showScreen('screen-landing'); } catch (e2) {} }
    return;
  }
   
   
   
  ensureUserHasPlan();
  enterApp();
}
 
 
 
 
 
 
 
 
function ensureUserHasPlan() {
  try {
    const email = store.session;
    const u0 = email ? store.users[email] : null;
    if (!u0) return false;           
    if (u0.plan) return true;        
    if (!u0.survey || typeof u0.survey !== 'object') u0.survey = {};
     
    if (typeof calculateGoalPlan === 'function') { try { calculateGoalPlan(); } catch (e) {} }
    if (!window.VoltaPlan) return false;
    const uu = store.users[email];            
    const plan = VoltaPlan.generate(uu);
    if (!plan) return false;
    uu.plan = plan;
    saveUser(email, uu);                      
     
     
     
    if (window.VoltaDB && VoltaPlan.populateMealSuggestions) {
      VoltaPlan.populateMealSuggestions(plan).then(function () {
        try { if (typeof renderPlan === 'function') renderPlan(); } catch (e) {}
      }).catch(function () {});
    }
    return true;
  } catch (e) { console.warn('ensureUserHasPlan error:', e); return false; }
}
function loginSuccess(email) {
  email = String(email || '').trim().toLowerCase();
  store.session = email;
  const u = store.users[email];
  if (u && !u.email) { u.email = email; saveUser(email, u); }
  resetDeStateForUserChange();
  try { if (u && window.VoltaCloudSync) window.VoltaCloudSync.forceSyncUserToCloud(email, u); } catch (e) {}
  enterAppOrSetup();
}
function resetDeStateForUserChange() {
  try {
    deState.step = 1;
    deState.view = 'front';
    deState.muscles = [];
    deState.daysOfWeek = [];
    deState.workouts = [];
    deState.currentWorkout = 0;
    deState.initialized = false;
    deState.dailyPlan = null;
    deState.currentDay = 0;
    deState.restUntil = 0;
    deState.restDone = false;
    deState.wizardOpen = false;
  } catch (e) {}
}
function logout() {
   
   
   
   
  const ar = (typeof store !== 'undefined' && store.lang === 'ar');
  voltaConfirm(
    ar ? 'هل أنت متأكد أنك تريد تسجيل الخروج؟' : 'Are you sure you want to log out?',
    doLogout,
    { icon: 'fa-right-from-bracket', yesIcon: 'fa-right-from-bracket', yesLabel: ar ? 'تسجيل الخروج' : 'Log out', noLabel: ar ? 'البقاء' : 'Stay' }
  );
}
window.logout = logout;

function doLogout() {
   
   
   
   
  try {
    const email = store.session;
    if (email && window.VoltaCloudSync) {
      const u = store.users[email];
      if (u) {
         
        window.VoltaCloudSync.forceSyncUserToCloud(email, u);
      }
    }
  } catch(e) {}
   
   
  try { if (window.VoltaGoogle) window.VoltaGoogle.signOutIfAny(); } catch(e) {}
  try { closeModal('weekly-survey-modal'); } catch(e) {}
  store.session = null;
  resetDeStateForUserChange();    
  showScreen('screen-landing');
}

 
const SURVEY_OPT_AR = {
  'Male': 'ذكر', 'Female': 'أنثى',
  'Lose weight': 'خسارة الوزن', 'Build muscle': 'بناء العضلات', 'Improve endurance': 'تحسين التحمل',
  'Stay healthy': 'الحفاظ على الصحة', 'Improve flexibility': 'تحسين المرونة', 'Sports performance': 'الأداء الرياضي',
  'Beginner': 'مبتدئ', 'Intermediate': 'متوسط', 'Advanced': 'متقدم',
  'None': 'لا يوجد', 'Knees': 'الركبتان', 'Lower back': 'أسفل الظهر', 'Shoulders': 'الأكتاف',
  '1-2 days': '1-2 أيام', '3-4 days': '3-4 أيام', '5+ days': '5+ أيام', 'Everyday': 'كل يوم',
  '15 minutes': '15 دقيقة', '30 minutes': '30 دقيقة', '45 minutes': '45 دقيقة',
  'Home': 'المنزل', 'Gym': 'النادي الرياضي', 'Outdoors': 'في الهواء الطلق', 'Mixed': 'متنوع',
  '1 meal': 'وجبة واحدة', '2 meals': 'وجبتان', '3 meals': '3 وجبات', '3+ meals': 'أكثر من 3 وجبات',
  'Less than 5h': 'أقل من 5 ساعات', '5-6 hours': '5-6 ساعات', '7-8 hours': '7-8 ساعات', 'More than 8h': 'أكثر من 8 ساعات',
  'Low': 'منخفض', 'Moderate': 'متوسط', 'High': 'مرتفع', 'Very High': 'مرتفع جداً',
  'Vegetarian': 'نباتي', 'Vegan': 'نباتي صرف', 'Gluten-free': 'خالٍ من الغلوتين', 'Keto': 'كيتو', 'Halal': 'حلال',
  'Diabetes': 'السكري', 'Hypertension': 'ارتفاع ضغط الدم', 'Asthma': 'الربو', 'Heart condition': 'حالة قلبية',
  'Rarely drink water': 'نادراً ما أشرب الماء', '1-2L per day': '1-2 لتر يومياً', '2-3L per day': '2-3 لتر يومياً', '3L+ per day': '3+ لتر يومياً',
  'Morning': 'الصباح', 'Afternoon': 'بعد الظهر', 'Evening': 'المساء', 'Night': 'الليل',
  'Poor': 'ضعيف', 'Average': 'متوسط', 'Good': 'جيد', 'Excellent': 'ممتاز'
};

const surveyQuestions = [
  {key:'name', q:'What is your full name?', qAr:'ما اسمك الكامل؟', icon:'fa-user', type:'text', placeholder:'e.g. Alex Johnson', placeholderAr:'مثال: أحمد علي'},
  {key:'gender', q:'What is your gender?', qAr:'ما نوعك؟', icon:'fa-venus-mars', type:'select', options:['Male', 'Female']},
  {key:'age', q:'How old are you?', qAr:'كم عمرك؟', icon:'fa-cake-candles', type:'number', placeholder:'e.g. 25', placeholderAr:'مثال: 25'},
  {key:'height', q:'What is your height in cm?', qAr:'ما طولك بالسنتيمتر؟', icon:'fa-ruler-vertical', type:'number', placeholder:'e.g. 175', placeholderAr:'مثال: 175'},
  {key:'weight', q:'What is your current weight in kg?', qAr:'ما وزنك الحالي بالكيلوجرام؟', icon:'fa-weight-scale', type:'number', placeholder:'e.g. 75', placeholderAr:'مثال: 75'},
  {key:'goal', q:'What is your primary fitness goal?', qAr:'ما هدفك الأساسي للياقة؟', icon:'fa-bullseye', type:'select', options:['Lose weight', 'Build muscle', 'Improve endurance', 'Stay healthy', 'Improve flexibility', 'Sports performance']},
  {key:'sport', q:'What is your favorite sport?', qAr:'ما رياضتك المفضلة؟', icon:'fa-trophy', type:'text', placeholder:'e.g. Basketball', placeholderAr:'مثال: كرة القدم'},
  {key:'level', q:'How would you rate your current fitness level?', qAr:'كيف تقيّم مستواك الحالي في اللياقة؟', icon:'fa-chart-line', type:'select', options:['Beginner', 'Intermediate', 'Advanced']},
  {key:'injury', q:'Do you have any injuries or joint pain?', qAr:'هل لديك أي إصابات أو آلام في المفاصل؟', icon:'fa-band-aid', type:'select', options:['None', 'Knees', 'Lower back', 'Shoulders']},
  {key:'schedule', q:'How many days a week can you train?', qAr:'كم يوماً في الأسبوع يمكنك التمرّن؟', icon:'fa-calendar-week', type:'select', options:['1-2 days', '3-4 days', '5+ days', 'Everyday']},
  {key:'time', q:'How much time can you spare per session?', qAr:'كم من الوقت يمكنك تخصيصه لكل جلسة؟', icon:'fa-stopwatch', type:'select', options:['15 minutes', '30 minutes', '45 minutes']},
  {key:'environment', q:'Where do you mostly work out?', qAr:'أين تتمرّن غالباً؟', icon:'fa-house', type:'select', options:['Home', 'Gym', 'Outdoors', 'Mixed']},
  {key:'meals', q:'How many meals do you have a day?', qAr:'كم وجبة تتناول يومياً؟', icon:'fa-utensils', type:'select', options:['1 meal', '2 meals', '3 meals', '3+ meals']},
  {key:'sleep', q:'What is your average sleep duration?', qAr:'ما متوسط ساعات نومك اليومية؟', icon:'fa-bed', type:'select', options:['Less than 5h', '5-6 hours', '7-8 hours', 'More than 8h']},
  {key:'stress', q:'How would you rate your daily stress level?', qAr:'كيف تقيّم مستوى التوتر اليومي؟', icon:'fa-brain', type:'select', options:['Low', 'Moderate', 'High', 'Very High']},
  {key:'diet_pref', q:'Do you have any dietary preferences?', qAr:'هل لديك أي تفضيلات غذائية؟', icon:'fa-seedling', type:'select', options:['None', 'Vegetarian', 'Vegan', 'Gluten-free', 'Keto', 'Halal']},
  {key:'medical', q:'Any pre-existing medical conditions?', qAr:'هل توجد أي حالات صحية مزمنة؟', icon:'fa-heart-pulse', type:'select', options:['None', 'Diabetes', 'Hypertension', 'Asthma', 'Heart condition']},
  {key:'hydration', q:'How much water do you drink daily?', qAr:'كم لتراً من الماء تشرب يومياً؟', icon:'fa-droplet', type:'select', options:['Rarely drink water', '1-2L per day', '2-3L per day', '3L+ per day']},
  {key:'equipment', q:'What home equipment do you have access to?', qAr:'ما المعدات المنزلية المتوفرة لديك؟', icon:'fa-dumbbell', type:'multi_select', options:[
    { val:'None', label:'None (Bodyweight Only)', ar:'لا يوجد (وزن الجسم فقط)', icon:'fa-person-running', isNone:true },
    { val:'Dumbbells', label:'Dumbbells', ar:'دمبلز', icon:'fa-dumbbell' },
    { val:'Resistance Bands', label:'Resistance Bands', ar:'أحزمة مقاومة', icon:'fa-grip-lines' },
    { val:'Pull-up Bar', label:'Pull-up Bar', ar:'عقلة باب / سحب', icon:'fa-bars' },
    { val:'Kettlebell', label:'Kettlebell', ar:'كيتل بل', icon:'fa-weight-hanging' },
    { val:'Yoga Mat', label:'Yoga Mat', ar:'سجادة تمارين / يوغا', icon:'fa-rug' },
    { val:'Jump Rope', label:'Jump Rope', ar:'حبل قفز', icon:'fa-infinity' },
    { val:'Adjustable Bench', label:'Adjustable Bench', ar:'بنش قابل للتعديل', icon:'fa-chair' },
    { val:'Barbell & Plates', label:'Barbell & Plates', ar:'بار وأوزان', icon:'fa-dumbbell' },
    { val:'Push-up Bars', label:'Push-up Bars', ar:'مقابض ضغط', icon:'fa-hands' },
    { val:'Ab Roller', label:'Ab Roller', ar:'عجلة بطن', icon:'fa-circle-dot' },
    { val:'Stability Ball', label:'Stability Ball', ar:'كرة توازن', icon:'fa-circle' }
  ]},
  {key:'time_of_day', q:'When do you prefer to train?', qAr:'متى تفضّل التمرين؟', icon:'fa-clock', type:'select', options:['Morning', 'Afternoon', 'Evening', 'Night']},
  {key:'mobility', q:'How is your current mobility/flexibility?', qAr:'كيف تقيّم مرونتك الحركية الحالية؟', icon:'fa-person-walking', type:'select', options:['Poor', 'Average', 'Good', 'Excellent']},
  {key:'balance', q:'How is your balance?', qAr:'كيف تقيّم توازنك الجسدي؟', icon:'fa-scale-balanced', type:'select', options:['Poor', 'Average', 'Good', 'Excellent']},
  {key:'weight_goal', q:'Do you have a specific target weight?', qAr:'هل لديك وزن مستهدف محدد؟', icon:'fa-bullseye', type:'text', placeholder:'e.g. 70 kg', placeholderAr:'مثال: 70'}
];
 
 
 
 
 
 
 

let currentSurveyStep = 0;
let surveyAnswers = {};
 
 
 
 
 
 
let surveyQuickMode = false;
let activeSurveyQuestions = null;  

function surveyList() {
  return activeSurveyQuestions || surveyQuestions;
}

function resetSurveyMode() {
  surveyQuickMode = false;
  activeSurveyQuestions = null;
}

function startSurvey() {
  document.getElementById('inbody-intro').style.display = 'none';
  document.getElementById('survey-area').style.display = 'block';
  currentSurveyStep = 0;
  surveyAnswers = {};
  resetSurveyMode();
  renderSurveyQuestion();
}

 
 
 
 
function startQuickSurvey(scan) {
  try {
    scan = scan || {};
    const u = currentUser() || {};
    const survey = u.survey || {};
    const profile = u.profile || {};
     
    ['weight', 'height', 'age', 'gender'].forEach(function (k) {
      if (scan[k] !== undefined && scan[k] !== null) {
        surveyAnswers[k] = (k === 'age') ? scan[k] : (k === 'gender' ? scan[k] : scan[k]);
      }
    });
     
     
    const filled = {};
    Object.keys(surveyAnswers).forEach(function (k) { filled[k] = surveyAnswers[k]; });
    Object.keys(survey).forEach(function (k) { if (survey[k]) filled[k] = survey[k]; });
    Object.keys(profile).forEach(function (k) { if (profile[k]) filled[k] = profile[k]; });
    const remaining = surveyQuestions.filter(function (q) {
      if (q.key === 'name') return true;                       
      return filled[q.key] === undefined || filled[q.key] === null || filled[q.key] === '';
    });
    activeSurveyQuestions = (remaining.length && remaining.length < surveyQuestions.length)
      ? remaining : surveyQuestions;
    surveyQuickMode = activeSurveyQuestions.length < surveyQuestions.length;
    if (!surveyQuickMode) activeSurveyQuestions = null;        
    document.getElementById('inbody-intro').style.display = 'none';
    document.getElementById('survey-area').style.display = 'block';
    currentSurveyStep = 0;
    renderSurveyQuestion();
  } catch (e) {
    console.warn('startQuickSurvey error:', e);
    startSurvey();
  }
}
window.startQuickSurvey = startQuickSurvey;

 
 
 
 
 
 
 
 
 
 
 
 
function backFromSurvey() {
   
  const filledCount = Object.values(surveyAnswers || {}).filter(v => v !== undefined && v !== null && v !== '').length;

   
  const doNavigate = () => {
     
    document.getElementById('survey-area').style.display = 'none';
    const intro = document.getElementById('inbody-intro');
    if (intro) intro.style.display = 'block';
     
    currentSurveyStep = 0;
    surveyAnswers = {};
    resetSurveyMode();

     
    const email = store.session;
    const user = email ? store.users[email] : null;
     
     
     
     
     
     
    showScreen('screen-landing');
  };

   
  if (filledCount > 0) {
    const msg = (store.lang === 'ar')
      ? 'لديك إجابات غير محفوظة. هل تريد المغادرة؟'
      : 'You have unsaved answers. Leave the survey?';
    if (confirm(msg)) {
      doNavigate();
    }
    return;
  }

   
  doNavigate();
}

function renderSurveyQuestion() {
  const list = surveyList();
  const q = list[currentSurveyStep];
  const total = list.length;
  const ar = (store.lang === 'ar');
  const counterEl = document.getElementById('survey-counter');
  if (counterEl) {
    counterEl.textContent = surveyQuickMode
      ? (ar ? `إعداد سريع · ${currentSurveyStep + 1} من ${total}` : `Quick setup · ${currentSurveyStep + 1} of ${total}`)
      : (ar ? `السؤال ${currentSurveyStep + 1} من ${total}` : `Question ${currentSurveyStep + 1} of ${total}`);
  }
  document.getElementById('survey-progress-fill').style.width = ((currentSurveyStep + 1) / total * 100) + '%';

  const constraints = {
    age:           { min: 10,  max: 100,  step: 1 },
    height:        { min: 100, max: 250,  step: 1 },    
    weight:        { min: 30,  max: 300,  step: 0.1 }   
  };
  const c = constraints[q.key];
  const phText = ar ? (q.placeholderAr || q.placeholder || '') : (q.placeholder || '');

  let inputHtml = '';
  if (q.type === 'text' || q.type === 'number') {
    if (q.type === 'number' && c) {
      inputHtml = `<input type="number" class="survey-text-input" id="survey-input" placeholder="${phText}" value="${surveyAnswers[q.key] || ''}" min="${c.min}" max="${c.max}" step="${c.step}" oninput="validateSurveyNumber(this, ${c.min}, ${c.max})">`;
      const hint = ar
        ? `القيمة يجب أن تكون بين ${c.min} و ${c.max}`
        : `Value must be between ${c.min} and ${c.max}`;
      inputHtml += `<p style="font-size:.78rem;color:var(--muted);margin-top:6px;text-align:center;">${hint}</p>`;
    } else if (q.key === 'sport') {
      inputHtml = `<input type="text" class="survey-text-input" id="survey-input" placeholder="${phText}" value="${surveyAnswers[q.key] || ''}" list="sport-list" autocomplete="off"><datalist id="sport-list">${SPORTS.map(s => `<option value="${ar ? (SPORT_AR_NAMES[s.name] || s.name) : s.name}">`).join('')}</datalist>`;
    } else if (q.key === 'weight_goal') {
      inputHtml = `<input type="number" class="survey-text-input" id="survey-input" placeholder="${phText}" value="${surveyAnswers[q.key] || ''}" min="30" max="300" step="0.1" oninput="validateSurveyNumber(this, 30, 300)">`;
      const hint = ar ? 'القيمة يجب أن تكون بين 30 و 300 كجم' : 'Value must be between 30 and 300 kg';
      inputHtml += `<p style="font-size:.78rem;color:var(--muted);margin-top:6px;text-align:center;">${hint}</p>`;
    } else {
      let v = surveyAnswers[q.key] || '';
      if (!v && q.key === 'name') {
        try { v = voltaDisplayName() || ''; } catch (e) {}
      }
      v = String(v).replace(/"/g, '&quot;');
      inputHtml = `<input type="${q.type}" class="survey-text-input" id="survey-input" placeholder="${phText}" value="${v}" maxlength="80">`;
    }
  } else if (q.type === 'multi_select') {
    const rawVal = String(surveyAnswers[q.key] || '');
    const selectedTokens = rawVal ? rawVal.split(/\s*,\s*/).map(x => x.trim()).filter(Boolean) : [];
    inputHtml = `<div class="survey-equip-grid">`;
    q.options.forEach(opt => {
      const isSelected = selectedTokens.includes(opt.val) || (opt.isNone && rawVal.toLowerCase() === 'none');
      const dispOpt = ar ? (opt.ar || opt.label) : opt.label;
      const escOpt = String(opt.val).replace(/'/g, "\\'");
      inputHtml += `<button type="button" class="survey-equip-chip ${opt.isNone ? 'is-none' : ''} ${isSelected ? 'selected' : ''}" data-equip-val="${escOpt}" onclick="toggleSurveyMultiOption('${escOpt}', this, ${!!opt.isNone})"><i class="fa-solid ${opt.icon || 'fa-dumbbell'}"></i><span>${dispOpt}</span></button>`;
    });
    inputHtml += `</div>`;
    inputHtml += `<div class="survey-equip-hint">${ar ? 'اختر كل ما يتوفر لديك في المنزل أو اختر "لا يوجد".' : 'Select all equipment you have at home, or choose "None".'}</div>`;
  } else if (q.type === 'select') {
    inputHtml = `<div class="survey-options-fancy">`;
    q.options.forEach(opt => {
      const selected = surveyAnswers[q.key] === opt ? 'selected' : '';
      const dispOpt = ar ? (SURVEY_OPT_AR[opt] || opt) : opt;
      const escOpt = String(opt).replace(/'/g, "\\'");
      inputHtml += `<button type="button" class="survey-option-fancy ${selected}" onclick="selectSurveyOption('${escOpt}', this)">${dispOpt}</button>`;
    });
    inputHtml += `</div>`;
  }

  document.getElementById('survey-question-content').innerHTML = `
    <div style="max-width: 580px; margin: 0 auto; animation: fadeIn .3s ease;">
      ${surveyQuickBanner()}
      <div class="survey-icon-wrapper"><i class="fa-solid ${q.icon}"></i></div>
      <div class="survey-question-text">${ar ? (q.qAr || q.q) : q.q}</div>
      ${inputHtml}
    </div>
  `;

  const sPrev = document.getElementById('survey-prev-btn');
  const sNext = document.getElementById('survey-next-btn');
  if (sPrev) {
    sPrev.innerHTML = `<i class="fa-solid fa-arrow-${ar ? 'right' : 'left'}"></i> <span>${ar ? 'رجوع' : 'Back'}</span>`;
    if (currentSurveyStep === 0) {
      sPrev.style.display = 'none';
      sPrev.style.visibility = 'hidden';
    } else {
      sPrev.style.display = '';
      sPrev.style.visibility = 'visible';
    }
  }
  if (sNext) {
    const nextArrow = ar ? 'left' : 'right';
    sNext.innerHTML = currentSurveyStep === total - 1
      ? `<span>${ar ? 'إنهاء' : 'Finish'}</span> <i class="fa-solid fa-check"></i>`
      : `<span>${ar ? 'التالي' : 'Next'}</span> <i class="fa-solid fa-arrow-${nextArrow}"></i>`;
    if (currentSurveyStep === 0) {
      sNext.style.width = '100%';
      sNext.style.display = 'flex';
      sNext.style.alignItems = 'center';
      sNext.style.justifyContent = 'center';
    } else {
      sNext.style.width = '';
      sNext.style.display = '';
      sNext.style.alignItems = '';
      sNext.style.justifyContent = '';
    }
  }
}

 
function surveyQuickBanner() {
  if (!surveyQuickMode) return '';
  const skipped = surveyQuestions.length - surveyList().length;
  if (skipped <= 0) return '';
  const ar = (store.lang === 'ar');
  return `<div class="survey-quick-note"><i class="fa-solid fa-bolt"></i> ${ar ? `تم تخطي ${skipped} أسئلة — تم تعبئتها من مسح InBody تلقائياً.` : `${skipped} questions skipped — your InBody filled them in.`}</div>`;
}

 
 
function validateSurveyNumber(input, min, max) {
  const v = parseFloat(input.value);
  const hint = input.nextElementSibling;
  if (input.value === '') {
    input.style.borderColor = '';
    if (hint) hint.style.color = 'var(--muted)';
    return;
  }
  if (isNaN(v) || v < min || v > max) {
    input.style.borderColor = 'var(--red)';
    if (hint) {
      hint.style.color = 'var(--red)';
      const ar = (store.lang === 'ar');
      hint.textContent = ar ? `القيمة خارج النطاق المسموح (${min} - ${max})` : `Out of range (${min} - ${max})`;
    }
  } else {
    input.style.borderColor = '';
    if (hint) {
      hint.style.color = 'var(--muted)';
      const ar = (store.lang === 'ar');
      hint.textContent = ar ? `القيمة يجب أن تكون بين ${min} و ${max}` : `Value must be between ${min} and ${max}`;
    }
  }
}

function toggleSurveyMultiOption(value, btnEl, isNone) {
  const list = surveyList();
  const q = list[currentSurveyStep];
  if (!q) return;
  let current = String(surveyAnswers[q.key] || '')
    .split(/\s*,\s*/).map(x => x.trim()).filter(Boolean);
  if (isNone || value === 'None') {
    current = current.includes('None') ? [] : ['None'];
  } else {
    current = current.filter(x => x !== 'None');
    if (current.includes(value)) current = current.filter(x => x !== value);
    else current.push(value);
  }
  surveyAnswers[q.key] = current.join(', ');
  document.querySelectorAll('.survey-equip-chip').forEach(b => {
    const v = b.getAttribute('data-equip-val');
    b.classList.toggle('selected', current.includes(v));
  });
}

function selectSurveyOption(value, btnEl) {
  const list = surveyList();
  const q = list[currentSurveyStep];
  surveyAnswers[q.key] = value;
  document.querySelectorAll('.survey-option-fancy').forEach(b => b.classList.remove('selected'));
  const target = btnEl || (typeof event !== 'undefined' && event && event.target);
  if (target && target.classList) target.classList.add('selected');
  setTimeout(() => nextSurveyQuestion(), 300);
}

function nextSurveyQuestion() {
  const list = surveyList();
  const q = list[currentSurveyStep];
  const ar = (store.lang === 'ar');
  if (q.type === 'text' || q.type === 'number') {
    let val = document.getElementById('survey-input').value.trim();
    if (!val) { alert(ar ? 'يرجى إدخال قيمة.' : 'Please enter a value.'); return; }
    if (q.key === 'sport' && typeof SPORT_AR_NAMES === 'object') {
      const enSport = Object.keys(SPORT_AR_NAMES).find(k => SPORT_AR_NAMES[k] === val);
      if (enSport) val = enSport;
    }
     
    const constraints = {
      age:       { min: 10,  max: 100 },
      height:    { min: 100, max: 250 },
      weight:    { min: 30,  max: 300 },
      weight_goal: { min: 30, max: 300 }
       
    };
    const c = constraints[q.key];
    if (q.type === 'number' && c) {
      const num = parseFloat(val);
      if (isNaN(num) || num < c.min || num > c.max) {
        alert(ar ? `القيمة خارج النطاق المسموح (${c.min} - ${c.max})` : `Value out of allowed range (${c.min} - ${c.max}).`);
        return;
      }
      surveyAnswers[q.key] = num;
    } else {
      surveyAnswers[q.key] = q.type === 'number' ? parseFloat(val) : val;
    }
  } else if (!surveyAnswers[q.key]) {
    alert(ar ? 'يرجى اختيار أحد الخيارات.' : 'Please select an option.'); return;
  }

  if (currentSurveyStep === list.length - 1) {
    saveSurvey();
  } else {
    currentSurveyStep++;
    renderSurveyQuestion();
  }
}

function prevSurveyQuestion() {
  if (currentSurveyStep > 0) { currentSurveyStep--; renderSurveyQuestion(); }
}

async function saveSurvey() {
  const email = store.session;
  if (!email) return;
  let u = store.users[email];

  if (window.VoltaSchemas) {
    var profileResult = VoltaSchemas.validateProfileData({
      name: surveyAnswers.name || 'Athlete',
      gender: surveyAnswers.gender,
      age: surveyAnswers.age,
      height: surveyAnswers.height,
      weight: surveyAnswers.weight,
      goal: surveyAnswers.goal
    });
    if (!profileResult.valid) {
      console.warn('Profile validation warnings:', profileResult.errors);
    }
  }

  u.profile = {
    name: (function () {
      const cand = surveyAnswers.name || u.pendingName || '';
      const sess = store.session || '';
      const localPart = String(sess).split('@')[0].toLowerCase().replace(/[._-]+/g, '');
      const looksHandle = !cand || /@/.test(cand) ||
        (localPart && String(cand).toLowerCase().replace(/[._-]+/g, '') === localPart);
      return looksHandle ? 'Athlete' : cand;
    })(),
    gender: surveyAnswers.gender,
    age: surveyAnswers.age,
    height: surveyAnswers.height,
    weight: surveyAnswers.weight,
    goal: surveyAnswers.goal,
    sport: voltaNormalizeSport(surveyAnswers.sport) || 'General Fitness',
    level: surveyAnswers.level,
    injury: surveyAnswers.injury || 'None'
  };
  surveySavePending = true;
  u.survey = surveyAnswers;
  u.surveyCompleted = true;
   
   
  try { if (u.surveySkipped) u.surveySkipped = false; } catch (e) {}
  u.verified = true;
   
   
   
  try { if (u.pendingName) delete u.pendingName; } catch (e) {}
   
   
   
   
   
   
   
  u.lastWeeklySurvey = Date.now();
   
   
  saveUser(email, u);
   
   
   
   
   
    try {
    if (window.VoltaPlan) {
       
       
      if (typeof calculateGoalPlan === 'function' && store.session) {
        try { calculateGoalPlan(); } catch(e) {}
         
        u = store.users[email];
      }
      var _plan = VoltaPlan.generate(u);
      if (_plan) {
        u.plan = _plan;
         
        saveUser(email, u);
         
         
         
        if (window.VoltaDB) {
          VoltaPlan.populateMealSuggestions(u.plan).then(function () {
            try { if (typeof renderPlan === 'function') renderPlan(); } catch(e) {}
          }).catch(function () {});
        }
      }
    }
  } catch(e) { console.warn('Plan generation error:', e); }
  const status = document.getElementById('survey-save-status');
  if (status) {
    status.textContent = '';
    status.style.display = 'none';
  }
  let firebaseSaved = false;
  try {
    if (window.VoltaCloudSync && typeof window.VoltaCloudSync.forceSyncUserToCloud === 'function') {
      firebaseSaved = await Promise.race([
        window.VoltaCloudSync.forceSyncUserToCloud(email, store.users[email]),
        _voltaSleep(3500).then(() => false)
      ]);
    }
  } catch (e) { console.warn('[Volta] Firebase survey sync failed:', e); }
  if (!firebaseSaved) {
    // Local user record (including surveyCompleted, profile, and plan) is already persisted
    // via saveUser(email, u), and VoltaCloudSync queues a retry automatically when cloud sync fails.
    console.warn('[Volta] Cloud survey sync deferred; continuing with local save and background retry.');
  }
  surveySavePending = false;
  openGoalModal(false);
   
   
   
  try {
    const uu = store.users[email];
    if (uu && uu.inbodyScan) window.__askInBodyExtrasAfterGoal = true;
  } catch (e) {}
}

 
 
 
 
 
 
 
 
 
 
 
const EDIT_INFO_FIELDS = [
  { section: 'About You', sectionAr: 'عنك', icon: 'fa-user', rows: [
    { key: 'name',      label: 'Full Name',        ar: 'الاسم الكامل',        type: 'text',   ph: 'e.g. Alex Johnson' },
    { key: 'gender',    label: 'Gender',           ar: 'الجنس',               type: 'select', options: ['Male', 'Female'] },
    { key: 'age',       label: 'Age (years)',      ar: 'العمر (سنوات)',       type: 'number', min: 10, max: 100, step: 1 },
    { key: 'height',    label: 'Height (cm)',      ar: 'الطول (سم)',          type: 'number', min: 100, max: 250, step: 1 },
    { key: 'weight',    label: 'Weight (kg)',      ar: 'الوزن (كجم)',         type: 'number', min: 30, max: 300, step: 0.1 }
  ]},
  { section: 'Goal & Training', sectionAr: 'الهدف والتدريب', icon: 'fa-bullseye', rows: [
    { key: 'goal',        label: 'Primary Goal',            ar: 'الهدف الأساسي',        type: 'select', options: ['Lose weight', 'Build muscle', 'Improve endurance', 'Stay healthy', 'Improve flexibility', 'Sports performance'] },
    { key: 'sport',       label: 'Favorite Sport',          ar: 'الرياضة المفضلة',      type: 'sport' },
    { key: 'level',       label: 'Fitness Level',           ar: 'مستوى اللياقة',        type: 'select', options: ['Beginner', 'Intermediate', 'Advanced'] },
    { key: 'injury',      label: 'Injuries / Joint Pain',   ar: 'إصابات أو آلام',       type: 'select', options: ['None', 'Knees', 'Lower back', 'Shoulders'] },
    { key: 'schedule',    label: 'Days a Week You Can Train', ar: 'أيام التدريب أسبوعياً', type: 'select', options: ['1-2 days', '3-4 days', '5+ days', 'Everyday'] },
    { key: 'time',        label: 'Time Per Session',        ar: 'الوقت لكل جلسة',       type: 'select', options: ['15 minutes', '30 minutes', '45 minutes'] },
    { key: 'environment', label: 'Where You Work Out',      ar: 'مكان التدريب',         type: 'select', options: ['Home', 'Gym', 'Outdoors', 'Mixed'] },
    { key: 'equipment',   label: 'Equipment Available',     ar: 'المعدات المتاحة',      type: 'text', ph: 'e.g. Dumbbells, Kettlebell, None' },
    { key: 'time_of_day', label: 'Preferred Training Time', ar: 'وقت التدريب المفضل',  type: 'select', options: ['Morning', 'Afternoon', 'Evening', 'Night'] }
  ]},
  { section: 'Lifestyle & Health', sectionAr: 'نمط الحياة والصحة', icon: 'fa-heart-pulse', rows: [
    { key: 'meals',     label: 'Meals Per Day',        ar: 'وجبات يومياً',          type: 'select', options: ['1 meal', '2 meals', '3 meals', '3+ meals'] },
    { key: 'sleep',     label: 'Average Sleep',        ar: 'متوسط النوم',           type: 'select', options: ['Less than 5h', '5-6 hours', '7-8 hours', 'More than 8h'] },
    { key: 'stress',    label: 'Daily Stress Level',   ar: 'مستوى التوتر اليومي',   type: 'select', options: ['Low', 'Moderate', 'High', 'Very High'] },
    { key: 'diet_pref', label: 'Dietary Preferences',  ar: 'تفضيلات غذائية',        type: 'select', options: ['None', 'Vegetarian', 'Vegan', 'Gluten-free', 'Keto', 'Halal'] },
    { key: 'medical',   label: 'Medical Conditions',   ar: 'حالات طبية',            type: 'select', options: ['None', 'Diabetes', 'Hypertension', 'Asthma', 'Heart condition'] },
    { key: 'hydration', label: 'Daily Water Intake',   ar: 'شرب الماء يومياً',      type: 'select', options: ['Rarely drink water', '1-2L per day', '2-3L per day', '3L+ per day'] }
  ]},
  { section: 'Fitness Tests', sectionAr: 'اختبارات اللياقة', icon: 'fa-stopwatch', rows: [
    { key: 'mobility',   label: 'Mobility / Flexibility', ar: 'المرونة',               type: 'select', options: ['Poor', 'Average', 'Good', 'Excellent'] },
    { key: 'balance',    label: 'Balance',                ar: 'التوازن',               type: 'select', options: ['Poor', 'Average', 'Good', 'Excellent'] },
    { key: 'weight_goal',label: 'Target Weight (kg)',     ar: 'الوزن المستهدف (كجم)',  type: 'number', min: 30, max: 300, step: 0.1 }
     
  ]}
];
 
 
 
const EDIT_INFO_PLAN_KEYS = ['goal', 'level', 'schedule', 'time', 'environment', 'equipment', 'diet_pref', 'injury'];

function editProfile() {
  try {
    const u = currentUser();
    if (!u) return;
    const s = (u.survey && typeof u.survey === 'object') ? u.survey : {};
    const p = u.profile || {};
    const ar = (store.lang === 'ar');
    const body = document.getElementById('edit-info-body');
    if (!body) {  
      showScreen('screen-onboarding');
      document.getElementById('inbody-intro').style.display = 'none';
      document.getElementById('survey-area').style.display = 'block';
      currentSurveyStep = 0; surveyAnswers = {}; renderSurveyQuestion();
      return;
    }
    const val = function (key, fb) {
      const v = (s[key] !== undefined && s[key] !== null && s[key] !== '') ? s[key] : (p[key] !== undefined ? p[key] : fb);
      return (v === undefined || v === null) ? '' : v;
    };
    let html = (window.VoltaProfileMedia && typeof VoltaProfileMedia.editInfoAvatarHtml === 'function')
      ? VoltaProfileMedia.editInfoAvatarHtml(u, ar)
      : '';
    EDIT_INFO_FIELDS.forEach(function (group) {
      html += '<div class="ei-section">' +
        '<div class="ei-section-title"><i class="fa-solid ' + group.icon + '"></i> ' + (ar ? group.sectionAr : group.section) + '</div>' +
        '<div class="ei-grid">';
      group.rows.forEach(function (f) {
        const v = val(f.key, '');
        const fv = String(v).replace(/"/g, '&quot;');
        html += '<div class="ei-field">';
        html += '<label for="ei-' + f.key + '">' + (ar ? f.ar : f.label) + '</label>';
        if (f.type === 'select') {
          html += '<select id="ei-' + f.key + '">';
          f.options.forEach(function (opt) {
            const optLabel = (ar && window.VOLTA_AR_DB && window.VOLTA_AR_DB.lookup) ? (window.VOLTA_AR_DB.lookup(opt) || opt) : opt;
            html += '<option value="' + opt + '"' + (String(v) === opt ? ' selected' : '') + '>' + optLabel + '</option>';
          });
          html += '</select>';
        } else if (f.type === 'sport') {
          html += '<input type="text" id="ei-' + f.key + '" list="ei-sport-list" autocomplete="off" value="' + fv + '" placeholder="' + (f.ph || '') + '">' +
            '<datalist id="ei-sport-list">' + SPORTS.map(function (sp) { return '<option value="' + sp.name + '">'; }).join('') + '</datalist>';
        } else {
          const minAttr = (f.min !== undefined) ? ' min="' + f.min + '" max="' + f.max + '" step="' + (f.step || 1) + '"' : '';
          html += '<input type="' + f.type + '" id="ei-' + f.key + '" value="' + fv + '" placeholder="' + (f.ph || '') + '"' + minAttr + '>';
        }
        html += '</div>';
      });
      html += '</div></div>';
    });
    body.innerHTML = html;
    if (typeof applyTranslations === 'function') applyTranslations();
    openModal('edit-info-modal');
  } catch (e) {
    console.warn('editProfile error:', e);
    showScreen('screen-onboarding');
    document.getElementById('inbody-intro').style.display = 'none';
    document.getElementById('survey-area').style.display = 'block';
    currentSurveyStep = 0; surveyAnswers = {}; renderSurveyQuestion();
  }
}

function saveEditInfo() {
  try {
    const email = store.session;
    if (!email) return;
    let u = store.users[email];
    if (!u) return;
    const ar = (store.lang === 'ar');
    const num = function (key, min, max, fb) {
      const el = document.getElementById('ei-' + key);
      const raw = el ? String(el.value || '').trim() : '';
      if (raw === '') return fb;
      const n = parseFloat(raw);
      if (isNaN(n) || n < min || n > max) return null;    
      return n;
    };
    const txt = function (key) {
      const el = document.getElementById('ei-' + key);
      return el ? String(el.value || '').trim() : '';
    };
    const sel = function (key) {
      const el = document.getElementById('ei-' + key);
      return el ? String(el.value || '') : '';
    };
     
    const checks = [
      ['age', 10, 100], ['height', 100, 250], ['weight', 30, 300],
      ['weight_goal', 30, 300]    
    ];
    for (let c = 0; c < checks.length; c++) {
      const key = checks[c][0];
      const el = document.getElementById('ei-' + key);
      if (!el || String(el.value || '').trim() === '') continue;
      const n = parseFloat(String(el.value).trim());
      if (isNaN(n) || n < checks[c][1] || n > checks[c][2]) {
        alert((ar ? 'القيمة خارج النطاق المسموح (' : 'Value out of allowed range (') + checks[c][1] + ' - ' + checks[c][2] + (ar ? ')' : ').'));
        return;
      }
    }
    const name = txt('name');
    if (!name) { alert(ar ? 'يرجى إدخال اسمك.' : 'Please enter your name.'); return; }

     
     
     
     
     
     
     
    const oldS = (u.survey && typeof u.survey === 'object') ? u.survey : {};
    const oldP = (u.profile && typeof u.profile === 'object') ? u.profile : {};
    let anyInfoChanged = false;
    EDIT_INFO_FIELDS.forEach(function (group) {
      group.rows.forEach(function (f) {
        if (f.key === 'name') return;                
        const el = document.getElementById('ei-' + f.key);
        if (!el) return;
        const newV = String(el.value || '').trim();
        if (newV === '') return;                     
        let oldV = oldS[f.key];
        if (oldV === undefined || oldV === null || oldV === '') oldV = oldP[f.key];
        oldV = (oldV === undefined || oldV === null) ? '' : String(oldV);
        if (newV !== oldV) anyInfoChanged = true;
      });
    });

     
    u.profile = u.profile || {};
    const p = u.profile;
    p.name = name;
    try { if (window.VoltaProfileMedia && typeof VoltaProfileMedia.commitEditInfoAvatar === 'function') VoltaProfileMedia.commitEditInfoAvatar(p); } catch (e) {}
    p.gender = sel('gender') || p.gender || 'Male';
    p.age = (num('age', 10, 100, p.age) !== null) ? num('age', 10, 100, p.age) : p.age;
    p.height = (num('height', 100, 250, p.height) !== null) ? num('height', 100, 250, p.height) : p.height;
    p.weight = (num('weight', 30, 300, p.weight) !== null) ? num('weight', 30, 300, p.weight) : p.weight;
    p.goal = sel('goal') || p.goal || 'Stay healthy';
    p.sport = voltaNormalizeSport(txt('sport')) || voltaNormalizeSport(p.sport) || 'General Fitness';
    p.level = sel('level') || p.level || 'Beginner';
    p.injury = sel('injury') || 'None';

    const newDietPref = sel('diet_pref');
    if (newDietPref) {
      p.diet_pref = newDietPref;
      p.diet = newDietPref;
    }

    u.survey = (u.survey && typeof u.survey === 'object') ? u.survey : {};
    EDIT_INFO_FIELDS.forEach(function (group) {
      group.rows.forEach(function (f) {
        const el = document.getElementById('ei-' + f.key);
        if (!el) return;
        const v = String(el.value || '').trim();
        if (v === '') return;                        
        u.survey[f.key] = (f.type === 'number') ? (parseFloat(v) || u.survey[f.key]) : v;
      });
    });
    if (newDietPref) {
      u.survey.diet_pref = newDietPref;
    }
    u.surveyCompleted = true;
    if (u.surveySkipped) u.surveySkipped = false;
     
    saveUser(email, u);
     
    if (typeof calculateGoalPlan === 'function') { try { calculateGoalPlan(); } catch (e) {} }
    u = store.users[email];    
     
    try {
      if (u && u.plan && u.plan.diet && typeof waterTargetLiters === 'function') {
        u.plan.diet.hydrationLiters = waterTargetLiters();
      }
    } catch (e) {}
    saveUser(email, u);
    try { if (window.VoltaCloudSync) window.VoltaCloudSync.forceSyncUserToCloud(email, u); } catch (e) {}

    // Automatically regenerate both workout plan and diet plan when info or dietary preference changes
    if (anyInfoChanged) {
      try { regeneratePlan(); } catch (e) { console.warn('auto-regeneratePlan error:', e); }
    } else {
      try { renderProfile(); } catch (e) {}
      try { renderHome(); } catch (e) {}
      try { renderDiet(); } catch (e) {}
      try { renderDietPlanPanel(); } catch (e) {}
      try { renderDailyExercise(); } catch (e) {}
    }
    closeModal('edit-info-modal');
    try { showVoltaToast(ar ? 'تم حفظ وتحديث خطتك بنجاح' : 'Your info and plans have been updated successfully', 'success'); } catch (e) {}
  } catch (e) { console.warn('saveEditInfo error:', e); }
}
window.editProfile = editProfile;
window.saveEditInfo = saveEditInfo;

 
 
 
 
 
 
 
function parseTargetWeight(val) {
  if (val == null) return null;
  if (typeof val === 'number') return isFinite(val) ? val : null;
  const s = String(val).trim();
  if (!s) return null;
   
   
  const m = s.match(/-?\d+(?:\.\d+)?/);
  return m ? parseFloat(m[0]) : null;
}

function estimateGoalDays(goal, weightDiff, minDays) {
  const diff = Math.abs(parseFloat(weightDiff) || 0);
  if (diff < 0.05) return 0;
  let days;
  if (diff < 0.1) days = 30;
  else if (goal === 'Lose weight') days = Math.ceil((diff / 0.5) * 7);
  else if (goal === 'Build muscle') days = Math.ceil((diff / 0.25) * 7);
  else if (goal === 'Improve endurance') days = Math.ceil((diff / 0.3) * 7);
  else days = Math.ceil((diff / 0.3) * 7);
  return Math.max(minDays == null ? 7 : minDays, days);
}

function getGoalProgressState(goalPlan, currentWeight, goalName) {
  const gp = goalPlan || {};
  const start = parseFloat(gp.startWeight);
  const target = parseFloat(gp.targetWeight);
  const current = parseFloat(currentWeight);
  const hasWeightTarget = !isNaN(start) && !isNaN(target) && Math.abs(target - start) >= 0.1;

  let daysLeft = null;
  if (gp.targetDate) {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const targetD = new Date(gp.targetDate + 'T00:00:00');
    if (!isNaN(targetD.getTime())) daysLeft = Math.max(0, Math.ceil((targetD - today) / 86400000));
  } else if (gp.daysNeeded) {
    const startStr = gp.startDate || localDateStr();
    const startD = new Date(startStr + 'T00:00:00');
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const elapsed = !isNaN(startD.getTime()) ? Math.max(0, Math.floor((today - startD) / 86400000)) : 0;
    daysLeft = Math.max(0, gp.daysNeeded - elapsed);
  }

  let progress = 0;
  let remainingKg = 0;
  let isReached = false;
  if (hasWeightTarget && !isNaN(current)) {
    if (target < start) {
      remainingKg = Math.max(0, Math.round((current - target) * 10) / 10);
      progress = current <= target ? 100 : ((start - current) / (start - target)) * 100;
    } else {
      remainingKg = Math.max(0, Math.round((target - current) * 10) / 10);
      progress = current >= target ? 100 : ((current - start) / (target - start)) * 100;
    }
    progress = Math.max(0, Math.min(100, progress));
    isReached = (remainingKg <= 0.05 || progress >= 100);
    if (isReached) {
      daysLeft = 0;
    } else if (daysLeft === null || daysLeft <= 0) {
      daysLeft = estimateGoalDays(goalName, remainingKg, 1);
    }
  } else {
    const totalDays = Math.max(1, parseFloat(gp.daysNeeded) || 30);
    if (daysLeft === null) daysLeft = totalDays;
    isReached = (daysLeft === 0);
    progress = isReached ? 100 : Math.min(99, Math.max(0, Math.round(((totalDays - daysLeft) / totalDays) * 100)));
  }

  return {
    hasWeightTarget: hasWeightTarget,
    progress: progress,
    remainingKg: remainingKg,
    daysLeft: daysLeft,
    isReached: isReached
  };
}

function calculateGoalPlan() {
  const u = currentUser(); const p = u.profile; const s = (u.survey && typeof u.survey === 'object') ? u.survey : {};
  const currentWeight = parseFloat(p.weight) || 70;
  const heightCm = parseFloat(p.height) || 170;
  const age = parseFloat(p.age) || 25;
  const isFemale = (p.gender === 'Female');
  const goal = p.goal || s.goal || 'Stay healthy';

  // Mifflin-St Jeor formula (optimal standard for all ages, heights, weights, and goals):
  // Men: 10 * weight(kg) + 6.25 * height(cm) - 5 * age + 5
  // Women: 10 * weight(kg) + 6.25 * height(cm) - 5 * age - 161
  let bmr = isFemale
    ? (10 * currentWeight) + (6.25 * heightCm) - (5 * age) - 161
    : (10 * currentWeight) + (6.25 * heightCm) - (5 * age) + 5;

  let days = s?.schedule || '3-4';
  let af = (days === '1-2' || days === '1-2 days') ? 1.25 : (days === '3-4' || days === '3-4 days') ? 1.375 : (days === '5+' || days === '5+ days') ? 1.5 : 1.6;
  let tdee = bmr * af;

  // Caloric targets (significantly more realistic & modest):
  let targetCals = tdee;
  if (goal === 'Lose weight') {
    targetCals = Math.max(isFemale ? 1200 : 1450, tdee * 0.82);
  } else if (goal === 'Build muscle') {
    targetCals = tdee + 220;
  } else {
    targetCals = tdee;
  }
  targetCals = Math.round(targetCals);

  let heightInches = heightCm / 2.54;
  let inchesOver5Ft = Math.max(0, heightInches - 60);
  let idealWeight = isFemale ? 45.5 + (2.3 * inchesOver5Ft) : 50 + (2.3 * inchesOver5Ft);

  const surveyTargetWeight = parseTargetWeight(s && s.weight_goal);
  let goalTargetWeight;
  if (surveyTargetWeight && !isNaN(surveyTargetWeight) && surveyTargetWeight > 0) {
    goalTargetWeight = surveyTargetWeight;
  } else if (goal === 'Lose weight') {
    goalTargetWeight = Math.max(idealWeight - 5, currentWeight * 0.90);
  } else if (goal === 'Build muscle') {
    goalTargetWeight = currentWeight + 3;
  } else if (goal === 'Improve endurance') {
    goalTargetWeight = idealWeight;
  } else {
    goalTargetWeight = idealWeight;
  }
  goalTargetWeight = Math.round(goalTargetWeight * 10) / 10;

  // Realistic macronutrients (protein, carbs, and calories significantly less):
  // Protein: 1.2 - 1.6 g/kg
  let proPerKg = (goal === 'Build muscle') ? 1.6 : (goal === 'Lose weight') ? 1.35 : 1.2;
  let proG = Math.round(currentWeight * proPerKg);
  // Fat: ~25% of calories
  let fatG = Math.round((targetCals * 0.25) / 9);
  // Carbs: remainder
  let carbG = Math.max(35, Math.round((targetCals - (proG * 4) - (fatG * 9)) / 4));
   
   
   
   
   
   
   
   
   
   
  const startW = parseFloat(u.goalPlan?.startWeight || p.weight);
   
  const targetW = parseFloat(u.goalPlan?.targetWeight || goalTargetWeight);
  const weightDiff = Math.abs(startW - targetW);
  const daysNeeded = (weightDiff < 0.1) ? 30 : estimateGoalDays(goal, weightDiff, 7);
   
  let targetDateStr = u.goalPlan?.targetDate;
  let startDateStr = u.goalPlan?.startDate || localDateStr();
  if (!targetDateStr) {
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + daysNeeded);
    targetDateStr = localDateStr(targetDate);
  }
  u.goalPlan = {
    tdee: Math.round(tdee),
    targetCals: Math.round(targetCals),
    idealWeight: idealWeight.toFixed(1),
    startWeight: u.goalPlan?.startWeight || p.weight,
     
    targetWeight: u.goalPlan?.targetWeight || goalTargetWeight,
    macros: { p: proG, f: fatG, c: carbG },
    targetDate: targetDateStr,
    startDate: startDateStr,
    daysNeeded: (u.goalPlan && typeof u.goalPlan.daysNeeded === 'number') ? u.goalPlan.daysNeeded : daysNeeded,
    remainingWeight: (u.goalPlan && typeof u.goalPlan.remainingWeight === 'number') ? u.goalPlan.remainingWeight : Math.round(weightDiff * 10) / 10,
     
     
     
    goalUpdatedAt: u.goalPlan ? u.goalPlan.goalUpdatedAt : Date.now()
  };
  saveUser(store.session, u);
  return u.goalPlan;
}

function openGoalModal(isEdit) {
  const u = currentUser(); const plan = calculateGoalPlan(); const p = u.profile;
  const hDisp = (window.VoltaFeatures && VoltaFeatures.fmtHeight) ? VoltaFeatures.fmtHeight(p.height) : (p.height + ' cm');
  const wDisp = (window.VoltaFeatures && VoltaFeatures.fmtWeight) ? VoltaFeatures.fmtWeight(p.weight) : (p.weight + ' kg');
  const idealDisp = (window.VoltaFeatures && VoltaFeatures.fmtWeight) ? VoltaFeatures.fmtWeight(plan.idealWeight) : (plan.idealWeight + ' kg');
  document.getElementById('goal-modal-content').innerHTML = `
    <p style="margin-bottom:12px;" data-ar="بناءً على طولك (${hDisp})، ووزنك (${wDisp})، ومستويات نشاطك، إليك خطتك التفصيلية:">Based on your height (${hDisp}), weight (${wDisp}), and activity levels, here is your detailed plan:</p>
    <div class="diet-macros" style="margin-bottom:16px;">
      <span class="macro-pill macro-kcal" data-ar="الهدف: ${plan.targetCals} سعرة">Target: ${plan.targetCals} kcal</span>
      <span class="macro-pill macro-p" data-ar="البروتين: ${plan.macros.p}جم">Protein: ${plan.macros.p}g</span>
      <span class="macro-pill macro-c" data-ar="الكربوهيدرات: ${plan.macros.c}جم">Carbs: ${plan.macros.c}g</span>
      <span class="macro-pill macro-f" data-ar="الدهون: ${plan.macros.f}جم">Fat: ${plan.macros.f}g</span>
    </div>
    <div class="settings-row"><div><b data-ar="الصيانة (TDEE)">Maintenance (TDEE)</b><small data-ar="السعرات للحفاظ على الوزن">Calories to maintain weight</small></div><b>${plan.tdee} kcal</b></div>
    <div class="settings-row"><div><b data-ar="الوزن المثالي (حسب الطول)">Ideal Weight (Height-based)</b><small data-ar="هدف صحي لطولك">Healthy target for your height</small></div><b>${idealDisp}</b></div>
    <div class="settings-row"><div><b data-ar="تعيين الوزن المستهدف">Set Target Weight</b><small data-ar="اضبط حسب هدفك المحدد">Adjust to your specific goal</small></div><input type="number" id="goal-input-weight" value="${plan.targetWeight}" step="0.1" style="width: 100px; text-align: right;" /></div>
  `;
  openModal('goal-modal');
  setTimeout(applyTranslations, 0);
}

function startNewGoal() {
  window.__startingNewGoal = true;
  openGoalModal(true);
}
window.startNewGoal = startNewGoal;

function closeGoalModal() {
  const u = currentUser();
  const inputVal = document.getElementById('goal-input-weight')?.value || document.getElementById('goal-target-weight')?.value;
  if (inputVal) {
    const newTarget = parseFloat(inputVal);
    const oldTarget = parseFloat(u.goalPlan?.targetWeight);
    const startingFresh = !!window.__startingNewGoal;
    window.__startingNewGoal = false;

    if (!isNaN(newTarget) && (startingFresh || isNaN(oldTarget) || Math.abs(newTarget - oldTarget) > 0.05)) {
      const startW = startingFresh ? parseFloat(u.profile?.weight || u.goalPlan?.startWeight || newTarget) : parseFloat(u.goalPlan?.startWeight || u.profile?.weight);
      if (!u.goalPlan) u.goalPlan = calculateGoalPlan();
      u.goalPlan.startWeight = startW;
      const weightDiff = Math.abs(startW - newTarget);
      const goal = u.profile.goal;
      const daysNeeded = (weightDiff < 0.1) ? 30 : estimateGoalDays(goal, weightDiff, 7);
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() + daysNeeded);
      u.goalPlan.targetDate = localDateStr(targetDate);
      u.goalPlan.daysNeeded = daysNeeded;
      u.goalPlan.remainingWeight = Math.round(weightDiff * 10) / 10;
      u.goalPlan.startDate = localDateStr();
      u.goalPlan.goalUpdatedAt = Date.now();
    }
    u.goalPlan.targetWeight = newTarget;
  } else {
    window.__startingNewGoal = false;
  }
  saveUser(store.session, u);
  closeModal('goal-modal');
  enterApp();
   
   
   
  if (window.__askInBodyExtrasAfterGoal) {
    window.__askInBodyExtrasAfterGoal = false;
    const u2 = currentUser();
    if (u2 && u2.inbodyScan) {
      setTimeout(function () { try { promptForMissingInBodyFields(u2.inbodyScan); } catch (e) {} }, 600);
    }
  }
}

function currentUser() { return store.users[store.session]; }
function showScreen(id) {
  try {
    const publicScreens = ['screen-landing', 'screen-auth', 'screen-onboarding', 'screen-coach-auth', 'screen-coach-app'];
    const user = currentUser();
    if (id === 'screen-app' || id === 'screen-premium') {
      if (!user) id = 'screen-landing';
      else if (!surveyAccessAllowed()) id = 'screen-onboarding';
    } else if (user && !surveyAccessAllowed() && publicScreens.indexOf(id) === -1) {
      id = 'screen-onboarding';
    }
    var target = document.getElementById(id);
    if (!target) { console.error('Screen not found:', id); return; }
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    target.classList.add('active');
  } catch(e) { console.error('showScreen error:', e); }
  try { applySettings(); } catch(e) {}
  try { updateAppVisibility(); } catch(e) {}
  try { window.scrollTo(0, 0); } catch(e) {}
  try { updateMobileMenuBtn(); } catch(e) {}
  try { if (window.VoltaPremium) VoltaPremium.updateButton(); } catch(e) {}
  try { if (id === 'screen-premium' && window.VoltaPremium) VoltaPremium.updateScreenNotice(); } catch(e) {}
}
 
 
 
 
 
 
 
 
function replayGoalFillAnimation() {
  try {
    ['goal-progress-fill', 'today-progress-fill'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      var target = el.style.width;
      if (!target || target === '0%' || parseFloat(target) === 0) return;
      document.documentElement.classList.add('v-no-filltrans');
      el.style.width = '0%';
      void el.offsetWidth;                
      document.documentElement.classList.remove('v-no-filltrans');
      el.style.width = target;            
    });
  } catch (e) {}
}

function showTab(name) {
  if (!currentUser()) { showScreen('screen-landing'); return; }
  if (!surveyAccessAllowed()) { enterAppOrSetup(); return; }
  const targetTab = document.getElementById('tab-' + name);
  const appScreenEl = document.getElementById('screen-app');
  if (targetTab && targetTab.classList.contains('active') && appScreenEl && appScreenEl.classList.contains('active')) return;
  if (document.querySelector('.side-btn[data-tab="'+name+'"]') && document.querySelector('.side-btn[data-tab="'+name+'"]').classList.contains('active')) return;
   
   
  try { if (window.VoltaSounds) VoltaSounds.play('whoosh'); } catch (e) {}
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.side-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === name));
   
   
  try { document.body.classList.remove('volta-hide-chat-fab'); } catch (e) {}
  const tabEl = document.getElementById('tab-' + name);
  if (tabEl) tabEl.classList.add('active');
   
  setTimeout(function () { try { positionToggleThumbs(); } catch (e) {} }, 80);
   
  if (name === 'daily') { renderDailyExercise(); try { renderCustomWorkoutsList(); } catch(e) {} }
  if (name === 'logger') { try { renderWorkoutLogger(); } catch(e) {} }
  if (name === 'streaks') {
    // Instant tab switch with zero click lag; compute data in next frame
    requestAnimationFrame(function () { try { renderStreaksTab(); } catch(e) {} });
  }
  if (name === 'reminders') renderReminders();
  if (name === 'diet') {
    // Let the active tab paint first; meal generation/catalog work runs afterward.
    setTimeout(function () { try { renderDiet(); } catch (e) {} }, 32);
  }
  if (name === 'sports') renderSports();
  if (name === 'home') {
    renderHome(); renderTracker();
    try { if (typeof renderActivityRings === 'function') renderActivityRings(); } catch (e) {}
    try { if (typeof playHomeRingsAnimation === 'function') playHomeRingsAnimation(); } catch (e) {}
    setTimeout(function () {
      try { if (typeof weekChart !== 'undefined' && weekChart) weekChart.resize(); } catch (e) {}
      try { replayGoalFillAnimation(); } catch (e) {}
    }, 60);
  }
  if (name === 'profile') renderProfile();
  if (name === 'weather') { if (!store.locationEnabled) renderWeatherDisabled(); else if (!lastWeather) loadWeather(); else renderWeather(); }
  if (name === 'moodmorph') { try { const e = document.getElementById('energy'); if (e && typeof updateEnergyLabel === 'function') updateEnergyLabel(e.value); } catch(_){} }
  if (name === 'settings') { try { cloudSyncRefreshStatus(); } catch(e) {} }
  try { if (typeof positionToggleThumbs === 'function') setTimeout(positionToggleThumbs, 40); } catch(e) {}
  setTimeout(() => applyTranslations(), 30);
}

 
 
 
 
 
function cloudSyncRefreshStatus() {
  if (!window.VoltaCloudSync) return;
  const email = store.session;
  if (!email) return;
   
  try { window.VoltaCloudSync.checkSyncStatus(email); } catch(e) {}
}

 
 
async function cloudSyncNow() {
  const msgEl = document.getElementById('cloudsync-msg');
  const btn = document.getElementById('cloudsync-now-btn');
  if (!window.VoltaCloudSync) {
    if (msgEl) { msgEl.textContent = 'Cloud sync not available.'; msgEl.style.color = 'var(--red)'; }
    return;
  }
  const email = store.session;
  if (!email) {
    if (msgEl) { msgEl.textContent = 'Please log in first.'; msgEl.style.color = 'var(--red)'; }
    return;
  }
   
  if (btn) { btn.disabled = true; btn.style.opacity = '.6'; }
  if (msgEl) {
    msgEl.textContent = (store.lang === 'ar') ? 'جارٍ المزامنة...' : 'Syncing...';
    msgEl.style.color = 'var(--accent)';
  }
  try {
    const userData = store.users[email];
    const dietLog = getDietLog();
    const result = await window.VoltaCloudSync.forceSyncNow(email, userData, dietLog);
    if (msgEl) {
      if (result.success) {
        const ar = (store.lang === 'ar');
        msgEl.textContent = ar ? 'تمت المزامنة بنجاح ✓' : 'Synced successfully ✓';
        msgEl.style.color = 'var(--green)';
      } else if (result.error === 'Offline') {
        msgEl.textContent = (store.lang === 'ar') ? 'أنت غير متصل بالإنترنت.' : 'You are offline.';
        msgEl.style.color = 'var(--red)';
      } else {
        msgEl.textContent = (store.lang === 'ar') ? 'فشلت المزامنة. حاول مرة أخرى.' : 'Sync failed. Try again.';
        msgEl.style.color = 'var(--red)';
      }
    }
  } catch(e) {
    if (msgEl) { msgEl.textContent = 'Error: ' + e.message; msgEl.style.color = 'var(--red)'; }
  } finally {
    if (btn) { btn.disabled = false; btn.style.opacity = '1'; }
     
    setTimeout(function() { if (msgEl) msgEl.textContent = ''; }, 4000);
  }
}
function enterApp() {
  try {
    const gatedUser = currentUser();
    if (!gatedUser || gatedUser.surveyCompleted !== true || surveySavePending) {
      showScreen(gatedUser ? 'screen-onboarding' : 'screen-landing');
      return;
    }
     
     
     
    try { migratePlansV27(); } catch (e) {}
     
     
    try { migratePlansV28(); } catch (e) {}
    showScreen('screen-app');
    showTab('home');
    renderAllDynamic();
    window.scrollTo(0, 0);
    if (store.locationEnabled) loadWeather();
    if(!store.welcomed){ openModal('welcome-modal'); store.welcomed = true; }
    updateAppVisibility();
     
     
     
    setTimeout(function () {
      try {
        if (window.VoltaPremium) {
          VoltaPremium.refreshFromServer().then(function () { VoltaPremium.updateButton(); });
        }
      } catch (e) {}
    }, 400);
   
   
   
   
   
  setTimeout(function() {
    try {
      refreshUserFromCloud().then(function() {
         
        try {
          const activeTab = document.querySelector('#screen-app .tab.active');
          if (activeTab) {
            const tabName = activeTab.id.replace('tab-', '');
            if (typeof showTab === 'function' && tabName) showTab(tabName);
          }
        } catch(e) {}
      });
       
       
       
      if (window.VoltaCloudSync && window.VoltaCloudSync.flushPending) {
        window.VoltaCloudSync.flushPending(store.session);
      }
    } catch(e) { console.warn('Cloud refresh error:', e); }
  }, 1500);
   
   
   
   
  setTimeout(function() {
    try {
      const sess = (typeof store !== 'undefined' && store.session) || localStorage.getItem('fb_session');
      if (!sess) return;
      const appScreen = document.getElementById('screen-app');
      if (!appScreen || !appScreen.classList.contains('active')) return;
      const landingScreen = document.getElementById('screen-landing');
      if (landingScreen && landingScreen.classList.contains('active')) return;
      const u = currentUser();
      if (!u || !u.surveyCompleted) return;
       
       
      const __s = u.survey;
      if (!__s || !(__s.level || __s.time || __s.schedule || __s.goal)) return;
      const lastWeekly = u.lastWeeklySurvey || 0;  
      const now = Date.now();
      const sevenDays = 7 * 24 * 60 * 60 * 1000;
      if (now - lastWeekly >= sevenDays) {
        try { closeModal('welcome-modal'); } catch(_){}
        showWeeklyProgressSurvey();
      }
    } catch(e) { console.warn('Weekly survey check error:', e); }
  }, 3500);
  
  } catch(e) { console.error('enterApp error:', e); }
}

 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
function renderAllDynamic() { renderHome(); renderTracker(); }
function renderAllDynamicFull() { renderHome(); renderSports(); renderTracker(); renderProfile(); renderDailyExercise(); renderDiet(); renderCoachMealsForUser(); }

const SPORTS = [
  {name:'Football',icon:'fa-futbol',outdoor:true,equip:['Cleats','Ball'],workout:['Dribbling through cones (5 min)', 'Wall passes with both feet (5 min)', 'Shooting practice - aim for corners (5 min)']},
  {name:'Basketball',icon:'fa-basketball',outdoor:true,equip:['Ball','Court'],workout:['Mikan drill (5 min)', 'Form shooting close to basket (5 min)', 'Dribbling between legs/crossover (5 min)']},
  {name:'Tennis',icon:'fa-baseball',outdoor:true,equip:['Racket','Balls'],workout:['Shadow forehand/backhand swings (5 min)', 'Wall rallies (5 min)', 'Footwork ladder (5 min)']},
  {name:'Swimming',icon:'fa-water',outdoor:false,equip:['Swim Trunks','Goggles'],workout:['Kickboard flutter kicks (5 min)', 'Pull buoy arm pulls (5 min)', 'Breathing control drills (5 min)']},
  {name:'Running',icon:'fa-person-running',outdoor:true,equip:['Shoes'],workout:['High knees sprints (5 min)', 'Butt kicks (5 min)', 'Strides (5 min)']},
  {name:'Cycling',icon:'fa-bicycle',outdoor:true,equip:['Bike','Helmet'],workout:['High cadence spinning (5 min)', 'Single leg drills (5 min)', 'Sprints (5 min)']},
  {name:'Boxing',icon:'fa-hand-fist',outdoor:false,equip:['Gloves','Wraps'],workout:['Shadow boxing - jab/cross (5 min)', 'Heavy bag combos (5 min)', 'Slip rope (5 min)']},
  {name:'Volleyball',icon:'fa-volleyball',outdoor:true,equip:['Ball','Net'],workout:['Wall taps for vertical (5 min)', 'Passing against wall (5 min)', 'Setting to self (5 min)']},
  {name:'Golf',icon:'fa-golf-ball-tee',outdoor:true,equip:['Clubs','Balls'],workout:['Slow motion swings (5 min)', 'Chipping into a bucket (5 min)', 'Putting 3ft drills (5 min)']},
  {name:'Cricket',icon:'fa-baseball-bat-ball',outdoor:true,equip:['Bat','Ball'],workout:['Shadow batting drives (5 min)', 'Bowling run-up (5 min)', 'Catching high balls (5 min)']},
  {name:'Badminton',icon:'fa-feather',outdoor:true,equip:['Racket','Shuttlecock'],workout:['Shadow smash jumps (5 min)', 'Lunge steps diagonally (5 min)', 'Shadow net shots (5 min)']},
  {name:'Table Tennis',icon:'fa-table-tennis-paddle-ball',outdoor:false,equip:['Paddle','Ball'],workout:['Shadow loops (5 min)', 'Side-to-side footwork (5 min)', 'Wrist snap exercises (5 min)']},
  {name:'Martial Arts',icon:'fa-khanda',outdoor:false,equip:['Gi','Mat'],workout:['Shadow kickboxing (5 min)', 'Squat-to-front-kick (5 min)', 'Sprawl drills (5 min)']},
  {name:'Rowing',icon:'fa-anchor',outdoor:true,equip:['Boat','Oars'],workout:['Single leg deadlifts (5 min)', 'Bent-over rows (5 min)', 'Hollow body hold (5 min)']},
  {name:'Rugby',icon:'fa-football',outdoor:true,equip:['Ball','Mouthguard'],workout:['Tackle prep - burpees (5 min)', 'Passing drills (5 min)', 'Sprint shuttles (5 min)']},
  {name:'Gymnastics',icon:'fa-person-falling',outdoor:false,equip:['Mat'],workout:['Hollow body hold (5 min)', 'Superman hold (5 min)', 'Pike push-ups (5 min)']},
  {name:'Hiking',icon:'fa-mountain',outdoor:true,equip:['Boots','Backpack'],workout:['Calf raises for uphill (5 min)', 'Step-ups on a chair (5 min)', 'Single-leg deadlifts (5 min)']},
  {name:'Surfing',icon:'fa-water',outdoor:true,equip:['Surfboard','Wetsuit'],workout:['Pop-ups on floor (5 min)', 'Alternating lunges (5 min)', 'Plank with shoulder taps (5 min)']},
  {name:'Skateboarding',icon:'fa-person-skating',outdoor:true,equip:['Board','Helmet'],workout:['Jump squats for ollie power (5 min)', 'Calf raises (5 min)', 'Balance board hold (5 min)']},
  {name:'Baseball',icon:'fa-baseball',outdoor:true,equip:['Bat','Ball'],workout:['Batting cuts (5 min)', 'Fielding grounders (5 min)', 'Throwing mechanics (5 min)']},
  {name:'Ice Hockey',icon:'fa-hockey-puck',outdoor:true,equip:['Skates','Stick'],workout:['Lateral skater jumps (5 min)', 'Stickhandling with ball (5 min)', 'Slap shot form (5 min)']},
  {name:'Skiing',icon:'fa-snowflake',outdoor:true,equip:['Skis','Poles'],workout:['Jump squats (moguls) (5 min)', 'Lateral lunges (edge control) (5 min)', 'Core twists (5 min)']},
  {name:'Snowboarding',icon:'fa-snowflake',outdoor:true,equip:['Board','Boots'],workout:['Pop-ups (floor to stance) (5 min)', 'Lateral bounds (5 min)', 'Squats (5 min)']},
  {name:'Archery',icon:'fa-bullseye',outdoor:true,equip:['Bow','Arrows'],workout:['Band pull-aparts (5 min)', 'Shadow draws (hold 3s) (5 min)', 'Plank (5 min)']},
  {name:'Fencing',icon:'fa-khanda',outdoor:false,equip:['Foil','Mask'],workout:['Forward lunges (thrusts) (5 min)', 'Lateral lunges (retreats) (5 min)', 'Shadow footwork (5 min)']},
  {name:'Weightlifting',icon:'fa-dumbbell',outdoor:false,equip:['Barbell','Plates'],workout:['Goblet squats (5 min)', 'Dumbbell rows (5 min)', 'Deadlifts (5 min)']},
  {name:'Track & Field',icon:'fa-person-running',outdoor:true,equip:['Spikes'],workout:['High knees (5 min)', 'Bounding leaps (5 min)', 'Core hold (5 min)']},
  {name:'Wrestling',icon:'fa-users',outdoor:false,equip:['Mat','Singlet'],workout:['Sprawls (5 min)', 'Squats (5 min)', 'Push-ups with taps (5 min)']},
  {name:'Climbing',icon:'fa-mountain',outdoor:true,equip:['Harness','Ropes'],workout:['Pull-ups (5 min)', 'Walking lunges (5 min)', 'Push-ups (5 min)']},
  {name:'Kayaking',icon:'fa-anchor',outdoor:true,equip:['Kayak','Paddle'],workout:['Core twists (5 min)', 'Push-ups (5 min)', 'Bent-over rows (5 min)']},
  {name:'Sailing',icon:'fa-anchor',outdoor:true,equip:['Boat'],workout:['Squats (5 min)', 'Core twists (5 min)', 'Push-ups (5 min)']},
  {name:'Polo',icon:'fa-horse',outdoor:true,equip:['Mallet','Ball'],workout:['Woodchoppers (5 min)', 'Squats (5 min)', 'Push-ups (5 min)']},
  {name:'Handball',icon:'fa-futbol',outdoor:true,equip:['Ball'],workout:['Jump squats (5 min)', 'Shuttle sprints (5 min)', 'Push-ups (5 min)']},
  {name:'Squash',icon:'fa-baseball',outdoor:false,equip:['Racket','Ball'],workout:['Lateral skater jumps (5 min)', 'Shadow swings (5 min)', 'Lunges (5 min)']},
  {name:'Diving',icon:'fa-water',outdoor:false,equip:['Swim Trunks'],workout:['Squats (5 min)', 'Calf raises (5 min)', 'Pike push-ups (5 min)']},
  {name:'General Fitness',icon:'fa-dumbbell',outdoor:false,equip:['None'],workout:['Squats (5 min)', 'Push-ups (5 min)', 'Lunges (5 min)']},
  {name:'Parkour',icon:'fa-person-running',outdoor:true,equip:['Shoes'],workout:['Jump squats (5 min)', 'Pull-ups (5 min)', 'Vaults (5 min)']},
  {name:'Triathlon',icon:'fa-bicycle',outdoor:true,equip:['Bike','Shoes'],workout:['High knees (5 min)', 'Squats (5 min)', 'Push-ups (5 min)']},
  {name:'Equestrian',icon:'fa-horse',outdoor:true,equip:['Horse','Saddle'],workout:['Squats (5 min)', 'Core twists (5 min)', 'Push-ups (5 min)']},
  {name:'Netball',icon:'fa-basketball',outdoor:true,equip:['Ball'],workout:['Jump squats (5 min)', 'Shuttle sprints (5 min)', 'Push-ups (5 min)']},
  {name:'Lacrosse',icon:'fa-baseball-bat-ball',outdoor:true,equip:['Stick','Ball'],workout:['Cradling drills (5 min)', 'Sprints (5 min)', 'Wall ball (5 min)']},
  {name:'Ultimate Frisbee',icon:'fa-compact-disc',outdoor:true,equip:['Frisbee'],workout:['Sprints (5 min)', 'Jump squats (5 min)', 'Lunges (5 min)']},
  {name:'Water Polo',icon:'fa-water',outdoor:true,equip:['Ball','Caps'],workout:['Treading water (5 min)', 'Passing (5 min)', 'Sprints (5 min)']},
  {name:'Synchronized Swimming',icon:'fa-water',outdoor:false,equip:['Swim Trunks'],workout:['Sculling (5 min)', 'Flutter kicks (5 min)', 'Breath holds (5 min)']},
  {name:'Rafting',icon:'fa-anchor',outdoor:true,equip:['Raft','Paddle'],workout:['Core twists (5 min)', 'Push-ups (5 min)', 'Squats (5 min)']},
  {name:'Canoeing',icon:'fa-anchor',outdoor:true,equip:['Canoe','Paddle'],workout:['Core twists (5 min)', 'Bent-over rows (5 min)', 'Plank (5 min)']},
  {name:'Bobsleigh',icon:'fa-snowflake',outdoor:true,equip:['Sled'],workout:['Sprints (5 min)', 'Squats (5 min)', 'Plank (5 min)']},
  {name:'Curling',icon:'fa-snowflake',outdoor:true,equip:['Stones','Broom'],workout:['Lateral lunges (5 min)', 'Sweeps (5 min)', 'Plank (5 min)']},
  {name:'Speed Skating',icon:'fa-skating',outdoor:true,equip:['Skates'],workout:['Lateral skater jumps (5 min)', 'Squats (5 min)', 'Sprints (5 min)']},
  {name:'Sledding',icon:'fa-snowflake',outdoor:true,equip:['Sled'],workout:['Sprints (5 min)', 'Squats (5 min)', 'Core hold (5 min)']},
  {name:'Judo',icon:'fa-khanda',outdoor:false,equip:['Gi','Mat'],workout:['Uchikomi (fit-ins) (5 min)', 'Sprawls (5 min)', 'Grip fighting (5 min)']},
  {name:'Karate',icon:'fa-khanda',outdoor:false,equip:['Gi'],workout:['Kihon (basics) (5 min)', 'Mawashi geri (roundhouse) (5 min)', 'Kata (5 min)']},
  {name:'Taekwondo',icon:'fa-khanda',outdoor:false,equip:['Gi'],workout:['Front snap kicks (5 min)', 'Turning kicks (5 min)', 'Forms (5 min)']},
  {name:'Kickboxing',icon:'fa-hand-fist',outdoor:false,equip:['Gloves','Pads'],workout:['Jab-cross combos (5 min)', 'Roundhouse kicks (5 min)', 'Knees (5 min)']},
  {name:'Muay Thai',icon:'fa-hand-fist',outdoor:false,equip:['Gloves','Wraps'],workout:['Teep kicks (5 min)', 'Elbows (5 min)', 'Clench work (5 min)']},
  {name:'Jiu Jitsu',icon:'fa-khanda',outdoor:false,equip:['Gi','Mat'],workout:['Shrimping (5 min)', 'Bridging (5 min)', 'Guard retention (5 min)']},
  {name:'Sprinting',icon:'fa-person-running',outdoor:true,equip:['Spikes'],workout:['A-skips (5 min)', 'Flying sprints (5 min)', 'Block starts (5 min)']},
  {name:'Marathon',icon:'fa-person-running',outdoor:true,equip:['Shoes'],workout:['Tempo run (5 min)', 'Strides (5 min)', 'Core (5 min)']},
  {name:'Hurdles',icon:'fa-person-running',outdoor:true,equip:['Spikes'],workout:['Trail leg drills (5 min)', 'A-skips (5 min)', 'Hurdle walks (5 min)']},
  {name:'Long Jump',icon:'fa-person-running',outdoor:true,equip:['Spikes'],workout:['Approach runs (5 min)', 'Pop-ups (5 min)', 'Bounding (5 min)']},
  {name:'High Jump',icon:'fa-person-running',outdoor:true,equip:['Spikes'],workout:['Fosbury flop drills (5 min)', 'Approach curve (5 min)', 'Plyometrics (5 min)']},
  {name:'Pole Vault',icon:'fa-person-running',outdoor:true,equip:['Pole','Spikes'],workout:['Plant drills (5 min)', 'Swing ups (5 min)', 'Sprints (5 min)']},
  {name:'Shot Put',icon:'fa-dumbbell',outdoor:true,equip:['Shot'],workout:['Glide drills (5 min)', 'Power position (5 min)', 'Releases (5 min)']},
  {name:'Discus',icon:'fa-compact-disc',outdoor:true,equip:['Discus'],workout:['Spin drills (5 min)', 'South African (5 min)', 'Throws (5 min)']},
  {name:'Javelin',icon:'fa-arrow-up',outdoor:true,equip:['Javelin'],workout:['Cross-over steps (5 min)', 'Plant drills (5 min)', 'Pulling motion (5 min)']},
  {name:'Road Cycling',icon:'fa-bicycle',outdoor:true,equip:['Road Bike','Helmet'],workout:['High cadence (5 min)', 'Standing sprints (5 min)', 'Descending (5 min)']},
  {name:'Mountain Biking',icon:'fa-bicycle',outdoor:true,equip:['MTB','Helmet'],workout:['Track stands (5 min)', 'Wheel lifts (5 min)', 'Cornering (5 min)']},
  {name:'BMX',icon:'fa-bicycle',outdoor:true,equip:['BMX Bike','Helmet'],workout:['Gate starts (5 min)', 'Manualing (5 min)', 'Jumping (5 min)']},
  {name:'Track Cycling',icon:'fa-bicycle',outdoor:false,equip:['Track Bike'],workout:['Standing starts (5 min)', 'Flying 200m (5 min)', 'Sprints (5 min)']},
  {name:'Indoor Cycling',icon:'fa-bicycle',outdoor:false,equip:['Stationary Bike'],workout:['Warm-up (5 min)', 'Intervals (5 min)', 'Cool down (5 min)']},
  {name:'Mountaineering',icon:'fa-mountain',outdoor:true,equip:['Crampons','Ropes'],workout:['Step-ups (5 min)', 'Calf raises (5 min)', 'Core (5 min)']},
  {name:'Orienteering',icon:'fa-map',outdoor:true,equip:['Map','Compass'],workout:['Map reading (5 min)', 'Sprints (5 min)', 'Navigation (5 min)']},
  {name:'Roller Skating',icon:'fa-skating',outdoor:true,equip:['Skates'],workout:['Glides (5 min)', 'Crossovers (5 min)', 'Stops (5 min)']},
  {name:'Crossfit',icon:'fa-dumbbell',outdoor:false,equip:['Various'],workout:['Kettlebell swings (5 min)', 'Box jumps (5 min)', 'Burpees (5 min)']},
  {name:'Calisthenics',icon:'fa-dumbbell',outdoor:true,equip:['Bar'],workout:['Pull-ups (5 min)', 'Dips (5 min)', 'L-sits (5 min)']},
  {name:'Pilates',icon:'fa-spa',outdoor:false,equip:['Mat'],workout:['Hundred (5 min)', 'Roll-ups (5 min)', 'Leg circles (5 min)']},
  {name:'Yoga',icon:'fa-spa',outdoor:false,equip:['Mat'],workout:['Sun salutations (5 min)', 'Warrior poses (5 min)', 'Balance poses (5 min)']},
  {name:'Stretching',icon:'fa-spa',outdoor:false,equip:['Mat'],workout:['Hamstring stretch (5 min)', 'Hip flexors (5 min)', 'Shoulders (5 min)']},
  {name:'Bootcamp',icon:'fa-dumbbell',outdoor:true,equip:['None'],workout:['Push-ups (5 min)', 'Squats (5 min)', 'Sprints (5 min)']},
  {name:'Ballet',icon:'fa-person',outdoor:false,equip:['Shoes'],workout:['Pliés (5 min)', 'Tendus (5 min)', 'Relevés (5 min)']},
  {name:'Hip Hop',icon:'fa-music',outdoor:false,equip:['Speaker'],workout:['Top rocks (5 min)', 'Freezes (5 min)', 'Footwork (5 min)']},
  {name:'Zumba',icon:'fa-music',outdoor:false,equip:['None'],workout:['Merengue steps (5 min)', 'Salsa steps (5 min)', 'Reggaeton (5 min)']},
  {name:'Ballroom',icon:'fa-music',outdoor:false,equip:['Shoes'],workout:['Waltz box (5 min)', 'Tango walks (5 min)', 'Frame holds (5 min)']},
  {name:'Salsa',icon:'fa-music',outdoor:false,equip:['Shoes'],workout:['Basic step (5 min)', 'Cross-body lead (5 min)', 'Turns (5 min)']},
  {name:'Contemporary',icon:'fa-music',outdoor:false,equip:['None'],workout:['Fall and recovery (5 min)', 'Contract/release (5 min)', 'Floor work (5 min)']},
  {name:'Jazz',icon:'fa-music',outdoor:false,equip:['Shoes'],workout:['Isolations (5 min)', 'Jazz squares (5 min)', 'Pirouettes (5 min)']},
  {name:'Breakdance',icon:'fa-music',outdoor:false,equip:['Mat'],workout:['Top rocks (5 min)', 'Six-step (5 min)', 'Freezes (5 min)']},
  {name:'Tap Dance',icon:'fa-music',outdoor:false,equip:['Tap Shoes'],workout:['Shuffles (5 min)', 'Flaps (5 min)', 'Time steps (5 min)']},
  {name:'Darts',icon:'fa-bullseye',outdoor:false,equip:['Darts','Board'],workout:['Aiming (5 min)', 'Release (5 min)', 'Follow-through (5 min)']},
  {name:'Billiards',icon:'fa-circle',outdoor:false,equip:['Cue','Balls'],workout:['Stance (5 min)', 'Stroke (5 min)', 'Aiming (5 min)']},
  {name:'Bowling',icon:'fa-bowling-ball',outdoor:false,equip:['Ball','Shoes'],workout:['Approach (5 min)', 'Release (5 min)', 'Follow-through (5 min)']},
  {name:'Shooting',icon:'fa-gun',outdoor:true,equip:['Rifle','Ear protection'],workout:['Aiming (5 min)', 'Breath control (5 min)', 'Trigger squeeze (5 min)']},
  {name:'Show Jumping',icon:'fa-horse',outdoor:true,equip:['Horse','Saddle'],workout:['Two-point (5 min)', 'Approach (5 min)', 'Landing (5 min)']},
  {name:'Dressage',icon:'fa-horse',outdoor:true,equip:['Horse','Saddle'],workout:['Half-passes (5 min)', 'Pirouettes (5 min)', 'Transitions (5 min)']},
  {name:'Horse Racing',icon:'fa-horse',outdoor:true,equip:['Horse','Helmet'],workout:['Two-point (5 min)', 'Sprints (5 min)', 'Balance (5 min)']},
  {name:'Cheerleading',icon:'fa-users',outdoor:true,equip:['Mat'],workout:['Jumps (5 min)', 'Tumbling (5 min)', 'Stunts (5 min)']},
  {name:'Trampolining',icon:'fa-arrow-up',outdoor:false,equip:['Trampoline'],workout:['Tuck jumps (5 min)', 'Straddle (5 min)', 'Pike (5 min)']},
  {name:'Decathlon',icon:'fa-medal',outdoor:true,equip:['Various'],workout:['Sprints (5 min)', 'Jumps (5 min)', 'Throws (5 min)']},
  {name:'Floorball',icon:'fa-hockey-puck',outdoor:false,equip:['Stick','Ball'],workout:['Stickhandling (5 min)', 'Passing (5 min)', 'Shooting (5 min)']},
  {name:'Racquetball',icon:'fa-baseball',outdoor:false,equip:['Racket','Ball'],workout:['Ceiling shots (5 min)', 'Pass shots (5 min)', 'Z-shots (5 min)']},
  {name:'Paddle Tennis',icon:'fa-baseball',outdoor:true,equip:['Paddle','Ball'],workout:['Wall rallies (5 min)', 'Smashes (5 min)', 'Lobs (5 min)']},
  {name:'Kite Surfing',icon:'fa-water',outdoor:true,equip:['Kite','Board'],workout:['Kite control (5 min)', 'Body dragging (5 min)', 'Water starts (5 min)']},
  {name:'Wind Surfing',icon:'fa-water',outdoor:true,equip:['Sail','Board'],workout:['Up-hauling (5 min)', 'Tacking (5 min)', 'Jibing (5 min)']}
];

 
 
const SPORT_AR_NAMES = {
  'Football':'كرة القدم','Basketball':'كرة السلة','Tennis':'التنس','Swimming':'السباحة','Running':'الجري',
  'Cycling':'ركوب الدراجات','Boxing':'الملاكمة','Volleyball':'الكرة الطائرة','Golf':'الجولف','Cricket':'الكريكيت',
  'Badminton':'الريشة الطائرة','Table Tennis':'تنس الطاولة','Martial Arts':'الفنون القتالية','Rowing':'التجديف','Rugby':'الرغبي',
  'Gymnastics':'الجمباز','Hiking':'المشي لمسافات طويلة','Surfing':'ركوب الأمواج','Skateboarding':'التزلج على اللوح','Baseball':'البيسبول',
  'Ice Hockey':'الهوكي الجليدي','Skiing':'التزلج على الجليد','Snowboarding':'التزلج على الثلج','Archery':'الرماية','Fencing':'المبارزة',
  'Weightlifting':'رفع الأثقال','Track & Field':'ألعاب القوى','Wrestling':'المصارعة','Climbing':'تسلق الصخور','Kayaking':'الكاياك',
  'Sailing':'الإبحار','Polo':'البولو','Handball':'كرة اليد','Squash':'الإسكواش','Diving':'الغوص',
  'General Fitness':'لياقة عامة','Parkour':'الباركور','Triathlon':'التراثلون','Equestrian':'الفروسية','Netball':'كرة الشبكة',
  'Lacrosse':'اللاكروس','Ultimate Frisbee':'الفريسبي النهائي','Water Polo':'كرة الماء','Synchronized Swimming':'السباحة المتزامنة','Rafting':'إطلاق القوارب',
  'Canoeing':'الكانو','Bobsleigh':'الزلاجة الجماعية','Curling':'الكيرلنج','Speed Skating':'التزلج السريع','Sledding':'التزلج على الزلاجة',
  'Judo':'الجودو','Karate':'الكاراتيه','Taekwondo':'التايكوندو','Kickboxing':'الكيك بوكسينج','Muay Thai':'المواي تاي',
  'Jiu Jitsu':'الجيو جيتسو','Sprinting':'العدو السريع','Marathon':'الماراثون','Hurdles':'حواجز','Long Jump':'الوثب الطويل',
  'High Jump':'الوثب العالي','Pole Vault':'القفز بالزانة','Shot Put':'دفع الجلة','Discus':'القرص','Javelin':'الرمح',
  'Road Cycling':'ركوب الدراجات على الطريق','Mountain Biking':'ركوب الدراجات في الجبال','BMX':'بي إم إكس','Track Cycling':'سباق الدراجات على المضمار','Indoor Cycling':'الدراجات الداخلية',
  'Mountaineering':'تسلق الجبال','Orienteering':'رياضة التوجه','Roller Skating':'التزلج على العجلات','Crossfit':'الكروس فيت','Calisthenics':'التمارين البدنية',
  'Pilates':'البيلاتس','Yoga':'اليوغا','Stretching':'الإطالة','Bootcamp':'المعسكر الرياضي','Ballet':'الباليه',
  'Hip Hop':'الهيب هوب','Zumba':'الزومبا','Ballroom':'الرقص الاجتماعي','Salsa':'السالسا','Contemporary':'الكونتمبوراري',
  'Jazz':'الجاز','Breakdance':'البريك دانس','Tap Dance':'الرقص الإيقاعي','Darts':'السهام','Billiards':'البلياردو',
  'Bowling':'البولينج','Shooting':'الرماية الرياضية','Show Jumping':'قفز الحواجز','Dressage':'الترويض','Horse Racing':'سباق الخيل',
  'Cheerleading':'التشيرليدينج','Trampolining':'الترامبولين','Decathlon':'العشاري','Floorball':'الفلوربول','Racquetball':'الراكيت بول',
  'Paddle Tennis':'تنس المضرب','Kite Surfing':'ركوب الأمواج بالطائرة الورقية','Wind Surfing':'الوين سيرفينج','HIIT':'تمارين عالية الكثافة','Pilates Reformer':'بيلاتس ريفرمر'
};
const MUSCLE_AR_NAMES = {
  'Chest':'صدر','Back':'ظهر','Legs':'أرجل','Shoulders':'أكتاف','Arms':'ذراعان','Core':'الجذع',
  'Full Body':'كامل الجسم','Chest, Triceps':'الصدر والترايسبس','Legs, Glutes':'الأرجل والأرداف',
  'Back, Biceps':'الظهر والبايسبس','Triceps':'الترايسبس','Glutes':'الأرداف','Biceps':'البايسبس'
};
const DAY_AR_NAMES = {'Mon':'الإثنين','Tue':'الثلاثاء','Wed':'الأربعاء','Thu':'الخميس','Fri':'الجمعة','Sat':'السبت','Sun':'الأحد'};
const WORKOUT_AR_NAMES = {
  'Push-ups':'تمرين الضغط','Squats':'القرفصاء','Lunges':'الطعنات','Plank':'البلانك','Pull-ups':'العقلة',
  'Bicep Curls':'تمرين البايسبس','Full Body Circuit':'دائرة كاملة للجسم',
  'Incline Push-ups':'ضغط مائل','Chest Dips':'غطط الصدر','Pec Flyes':'تفتيح الصدر',
  'Bent-over Rows':'تجديف بالثقل','Superman Hold':'ثبات سوبرمان','Lat Pulldowns':'سحب أمامي',
  'Calf Raises':'رفع السمانة','Wall Sits':'جلوس على الحائط',
  'Shoulder Press':'ضغط الكتف','Lateral Raises':'رفرفة جانبية','Front Raises':'رفرفة أمامية','Pike Push-ups':'ضغط بايك',
  'Tricep Extensions':'تمرين الترايسبس','Hammer Curls':'تمرين المطرقة','Dips':'الغطط',
  'Crunches':'تمرين البطن','Russian Twists':'الالتواء الروسي','Leg Raises':'رفع الأرجل',
   
  'Decline Push-ups':'ضغط هابط','Diamond Push-ups':'ضغط الماس','Wide Push-ups':'ضغط واسع',
  'T-Bar Rows':'تجديف تي-بار','Face Pulls':'سحب الوجه','Reverse Flyes':'تفتيح خلفي',
  'Jump Squats':'قفز القرفصاء','Glute Bridges':'جسر الأرداف','Step-ups':'صعود الصندوق','Bulgarian Split Squats':'قرفصاء بلغاري',
  'Arnold Press':'ضغط أرنولد','Upright Rows':'رفرفة عمودية',
  'Preacher Curls':'تمرين الواعظ','Skull Crushers':'سحق الجمجمة','Concentration Curls':'تركيز البايسبس',
  'Mountain Climbers':'تسلق الجبل','Bicycle Crunches':'ضغط الدراجة','Dead Bug':'الحشرة الميتة','Hanging Knee Raises':'رفع الركبتين معلقاً',

   
  'Bench Press':'بنش بريس',  'Incline Dumbbell Press':'ضغط دمبل مائل',  'Dumbbell Fly':'تفتيح بالدمبل',  'Cable Crossover':'تفتيح بالكيبل',  'Machine Chest Press':'ضغط بالجهاز',  'Incline Barbell Press':'ضغط بار مائل',  'Pec Deck Machine':'جهاز الصدر',  'Explosive Push-Ups':'ضغط انفجاري',  'Dumbbell Pullover':'تمرير الدمبل',  'Staggered Push-Ups':'ضغط متدرج',  'Bent-Over Barbell Rows':'تجديف بالبار منحنياً',  'Dumbbell Rows':'تجديف بالدمبل',  'Lat Pulldown':'سحب أمامي',  'Seated Cable Row':'تجديف بالكيبل جالساً',  'T-Bar Row':'تجديف تي بار',  'Inverted Rows':'تجديف مقلوب',  'Deadlift':'الرفعة الميتة',  'Chin-Ups':'عقلة معكوسة',  'Single-Arm Lat Pulldown':'سحب أمامي بذراع واحدة',  'Superman':'سوبرمان',  'Pendlay Row':'تجديف بندلاي',  'TRX Rows':'تجديف بالحبال',  'Reverse Fly':'رفرفة عكسية',  'Bodyweight Squats':'قرفصاء بوزن الجسم',  'Barbell Squats':'قرفصاء بالبار',  'Romanian Deadlift':'رفعة ميتة رومانية',  'Leg Press':'ضغط الأرجل',  'Goblet Squats':'قرفصاء الكوب',  'Leg Extensions':'فرد الأرجل',  'Hamstring Curls':'ثني أوتار الركبة',  'Walking Lunges':'طعنات متحركة',  'Sumo Squats':'قرفصاء السومو',  'Dumbbell Shoulder Press':'ضغط كتف بالدمبل',  'Military Press':'الضغط العسكري',  'Rear Delt Fly':'رفرفة الكتف الخلفية',  'Overhead Press':'ضغط فوق الرأس',  'Cable Lateral Raises':'رفرفة جانبية بالكيبل',  'Handstand Hold':'ثبات الوقوف على اليدين',  'Dumbbell Shrugs':'هزّة الكتف بالدمبل',  'Face Pull to Press':'سحب للوجه مع ضغط',  'Landmine Press':'ضغط لاندماين',  'Wall Walks':'مشي على الحائط',  'Tricep Dips':'غطط الترايسبس',  'Tricep Pushdowns':'دفع الترايسبس للأسفل',  'Close-Grip Bench Press':'بنش بريس قبضة ضيقة',  'Cable Hammer Curls':'تمرين المطرقة بالكيبل',  'Overhead Tricep Extension':'فرد الترايسبس فوق الرأس',  '21s Bicep Curls':'بايسبس 21',  'Reverse Curls':'تمرين بايسبس معكوس',  'Diamond Push-Ups Tricep Focus':'ضغط الماسة للترايسبس',  'Rope Tricep Extensions':'فرد الترايسبس بالحبل',  'Spider Curls':'تمرين العنكبوت',  'Hanging Leg Raises':'رفع الأرجل معلقاً',  'Side Plank':'بلانك جانبي',  'Bird Dog':'الكلب والطائر',  'Flutter Kicks':'رفرفة الأرجل',  'Hollow Body Hold':'ثبات الجسم المجوف',  'V-Ups':'تمرين الخامس V',  'Cable Woodchoppers':'قطع الخشب بالكيبل',  'Ab Wheel Rollout':'تدحرج عجلة البطن',  'Running':'الجري',  'Cycling':'ركوب الدراجة',  'Jump Rope':'نط الحبل',  'Burpees':'تمرين البيربي',  'Rowing Machine':'جهاز التجديف',  'Swimming':'السباحة',  'Stair Climber':'جهاز صعود الدرج',  'High Knees':'رفع الركبتين',  'Box Jumps':'القفز على الصندوق',  'Sprint Intervals':'جري سريع متقطع',
};
 
 
 
 
(function () {
  try {
    if (window.VOLTA_WORKOUT_AR_V60) {
      for (var k in window.VOLTA_WORKOUT_AR_V60) {
        if (Object.prototype.hasOwnProperty.call(window.VOLTA_WORKOUT_AR_V60, k)) {
          WORKOUT_AR_NAMES[k] = window.VOLTA_WORKOUT_AR_V60[k];
        }
      }
    }
  } catch (e) {}
  try {
    if (window.VOLTA_WORKOUT_MET_V60) {
      for (var k2 in window.VOLTA_WORKOUT_MET_V60) {
        if (Object.prototype.hasOwnProperty.call(window.VOLTA_WORKOUT_MET_V60, k2)) {
          WORKOUT_MET[k2] = window.VOLTA_WORKOUT_MET_V60[k2];
        }
      }
    }
  } catch (e) {}
})();

const GOAL_AR_NAMES = {
  'Lose weight':'فقدان الوزن',
  'Build muscle':'بناء العضلات',
  'Improve endurance':'تحسين التحمل',
  'Stay healthy':'الحفاظ على الصحة',
  'Improve flexibility':'تحسين المرونة',
  'Sports performance':'الأداء الرياضي'
};
const MEAL_AR_NAMES = {
  'Grilled Chicken & Quinoa Salad':'سلطة الدجاج المشوي والكينوا',
  'Salmon & Sweet Potato':'السلمون والبطاطا الحلوة',
  'Greek Yogurt & Berry Bowl':'وعاء الزبادي اليوناني والتوت',
  'Oatmeal & Whey Protein':'الشوفان وبروتين المصل',
  'Beef Stir-fry with Brown Rice':'لحم البحر المقلي مع الأرز البني',
  'Tofu & Veggie Curry':'كاري التوفو والخضروات'
};
const MEAL_AR_DESC = {
  'Grilled Chicken & Quinoa Salad':'بروتين عالٍ وكربوهيدرات معقدة للطاقة المستدامة.',
  'Salmon & Sweet Potato':'أوميغا-3 لاستشفاء المفاصل ودهون صحية.',
  'Greek Yogurt & Berry Bowl':'بروتين سريع الهضم، ممتاز بعد التمرين.',
  'Oatmeal & Whey Protein':'فطور مثالي قبل التمرين لطاقة تدوم طويلاً.',
  'Beef Stir-fry with Brown Rice':'غني بالحديد للتحمل وبناء العضلات.',
  'Tofu & Veggie Curry':'قوة بروتين نباتي مع توابل مضادة للالتهابات.'
};
const MEAL_AR_ING = {
  'Grilled Chicken & Quinoa Salad':['150غ صدر دجاج','1 كوب كينوا مطبوخة','2 كوب خضار ورقية مشكلة','1/4 ثمرة أفوكادو','صلصة زيت الزيتون والليمون'],
  'Salmon & Sweet Potato':['150غ فيليه سلمون','1 حبة بطاطا حلوة متوسطة','1 كوب بروكلي','1 ملعقة كبيرة زيت زيتون'],
  'Greek Yogurt & Berry Bowl':['200غ زبادي يوناني طبيعي','1/2 كوب توت مشكل','1 ملعقة كبيرة عسل','2 ملعقة كبيرة لوز'],
  'Oatmeal & Whey Protein':['1/2 كوب شوفان','1 مغرفة بروتين مصل','1 كوب حليب أو ماء','1/2 موزة مقطعة'],
  'Beef Stir-fry with Brown Rice':['150غ شرائح لحم بقري قليل الدهن','1 كوب فلفل ملون وبصل مشكل','3/4 كوب أرز بني مطبوخ','2 ملعقة كبيرة صلصة الصويا'],
  'Tofu & Veggie Curry':['200غ توفو صلب','1 كوب خضار مشكلة','1/2 كوب حليب جوز الهند','2 ملعقة كبيرة مسحوق الكاري']
};
const MEAL_AR_REC = {
  'Grilled Chicken & Quinoa Salad':['تبّل الدجاج بالملح والفلفل والبابريكا. اشويه 6-8 دقائق لكل وجه.','اطبخ الكينوا حسب التعليمات على العبوة.','اخلط الخضار الورقية والكينوا وشرائح الدجاج والأفوكادو.','رشّ زيت الزيتون وعصير الليمون.'],
  'Salmon & Sweet Potato':['سخّن الفرن إلى 200°م (400°ف).','قطّع البطاطا الحلوة مكعبات، اخلطها بزيت الزيتون، واشويها 20 دقيقة.','اخبز السلمون 12-15 دقيقة.','اسلق البركلي على البخار وقدمه معاً.'],
  'Greek Yogurt & Berry Bowl':['ضع الزبادي في وعاء.','أضف التوت واللوز من الأعلى.','رشّ العسل.'],
  'Oatmeal & Whey Protein':['اطبخ الشوفان مع الحليب أو الماء في الميكروويف أو على الموقد.','أضف مسحوق البروتين وحرّك حتى يذوب.','زيّن بشرائح الموز.'],
  'Beef Stir-fry with Brown Rice':['اطبخ الأرز البني حسب التعليمات.','اقلِ اللحم في مقلاة ساخنة حتى يحمرّ.','أضف الخضار واطبخها 3-4 دقائق.','أضف صلصة الصويا، قدّم فوق الأرز.'],
  'Tofu & Veggie Curry':['اضغط التوفو وقطّعه مكعبات، اقلِه حتى يذهبّل.','أضف الخضار واطبخها حتى تطرى.','اسكب حليب جوز الهند ومسحوق الكاري، اتركه يغلي على نار هادئة 10 دقائق.']
};
function _t(key, map) {
  if (store.lang !== 'ar') return key;
  return (map && map[key]) || key;
}
function getSportName(s) {
  if (!s) return '';
  if (store.lang === 'ar') return SPORT_AR_NAMES[s.name] || s.name;
  return s.name;
}

function getDrillsForIntensity(sport, intensity) {
  let baseDrills = [...sport.workout];
  if (intensity === 'Intense') return baseDrills.map(d => d.replace('(5 min)', '(10 min)')).concat(['Plank hold to failure (2 sets)', 'Burpees (3 sets of 10)']);
  if (intensity === 'Light') return baseDrills.slice(0, Math.max(1, baseDrills.length - 1)).map(d => d.replace('(5 min)', '(3 min)'));
  return baseDrills;
}

const MEALS = [
  { name: "Grilled Chicken & Quinoa Salad", desc: "High protein, complex carbs for sustained energy.", kcal: 420, p: 35, c: 40, f: 12, diet: 'omnivore', tags: ['High Protein'], ingredients: ["150g chicken breast", "1 cup cooked quinoa", "2 cups mixed greens", "1/4 avocado", "Olive oil & lemon dressing"], recipe: ["Season chicken with salt, pepper, and paprika. Grill for 6-8 mins per side.", "Cook quinoa according to package instructions.", "Toss greens, quinoa, sliced chicken, and avocado.", "Drizzle with olive oil and lemon juice."] },
  { name: "Salmon & Sweet Potato", desc: "Omega-3s for joint recovery and healthy fats.", kcal: 450, p: 34, c: 38, f: 17, diet: 'omnivore', tags: ['Omega-3', 'Joint Health'], ingredients: ["150g salmon fillet", "1 medium sweet potato", "1 cup broccoli", "1 tbsp olive oil"], recipe: ["Preheat oven to 200°C (400°F).", "Cube sweet potato, toss with olive oil, and roast for 20 mins.", "Bake salmon for 12-15 mins.", "Steam broccoli and serve together."] },
  { name: "Greek Yogurt & Berry Bowl", desc: "Fast-digesting protein, great for post-workout.", kcal: 280, p: 22, c: 28, f: 6, diet: 'vegetarian', tags: ['Antioxidants', 'Vitamin C'], ingredients: ["200g plain Greek yogurt", "1/2 cup mixed berries", "1 tbsp honey", "2 tbsp almonds"], recipe: ["Spoon yogurt into a bowl.", "Top with berries and almonds.", "Drizzle with honey."] },
  { name: "Oatmeal & Whey Protein", desc: "Perfect pre-workout breakfast for lasting energy.", kcal: 380, p: 28, c: 52, f: 8, diet: 'vegetarian', tags: ['Pre-Workout'], ingredients: ["1/2 cup rolled oats", "1 scoop whey protein", "1 cup milk or water", "1/2 banana, sliced"], recipe: ["Cook oats with milk or water in microwave or stove.", "Stir in protein powder until dissolved.", "Top with banana slices."] },
  { name: "Beef Stir-fry with Brown Rice", desc: "Iron-rich for endurance and muscle building.", kcal: 480, p: 32, c: 45, f: 16, diet: 'omnivore', tags: ['Iron', 'Endurance'], ingredients: ["150g lean beef strips", "1 cup mixed bell peppers & onions", "3/4 cup cooked brown rice", "2 tbsp soy sauce"], recipe: ["Cook brown rice according to package.", "Stir-fry beef in a hot pan until browned.", "Add vegetables and cook for 3-4 mins.", "Add soy sauce, serve over rice."] },
  { name: "Tofu & Veggie Curry", desc: "Plant-based protein powerhouse with anti-inflammatory spices.", kcal: 400, p: 20, c: 42, f: 16, diet: 'vegan', tags: ['Anti-Inflammatory', 'Magnesium'], ingredients: ["200g firm tofu", "1 cup mixed veggies", "1/2 cup coconut milk", "2 tbsp curry powder"], recipe: ["Press and cube tofu, pan-fry until golden.", "Add veggies and cook until soft.", "Pour in coconut milk and curry powder, simmer for 10 mins."] }
];

 
 
 
 
 
function langPack() {
  try { return (window.VOLTA_LANG_PACKS && store.lang && window.VOLTA_LANG_PACKS[store.lang]) || null; } catch (e) { return null; }
}
 
 
 
 
 
 
 
var MEAL_VARIANT_SUFFIX = [
  /\s*[—–-]\s*(High[- ]?Protein|Light|Keto)\s*$/i,
  /\s*\((Lactose[- ]?Free|Gluten[- ]?Free|High[- ]?Protein|Keto)\)\s*$/i,
  /\s+Bites\s*$/i,
  /\s*[—–-]\s*نسخة عالية البروتين\s*$/,
  /\s*[—–-]\s*نسخة خفيفة\s*$/,
  /\s*[—–-]\s*لقيمات خفيفة\s*$/,
  /\s*[—–-]\s*نسخة خالية من اللاكتوز\s*$/,
  /\s*[—–-]\s*نسخة خالية من الغلوتين\s*$/,
  /\s*[—–-]\s*نسخة نباتية صرف\s*$/,
  /\s*\((نسخة خالية من اللاكتوز|نسخة خالية من الغلوتين)\)\s*$/
];
function cleanMealVariantName(name) {
  let s = String(name == null ? '' : name).trim();
  if (!s) return s;
  let prev = '';
  while (prev !== s) {
    prev = s;
    for (let i = 0; i < MEAL_VARIANT_SUFFIX.length; i++) s = s.replace(MEAL_VARIANT_SUFFIX[i], '');
  }
  if (typeof window !== 'undefined' && window.innerWidth <= 768) {
    s = s.replace(/\s*(?:[—–‒―]|\s+-|\s+–)\s*.*$/, '');
  }
  return s.trim();
}
window.cleanMealVariantName = cleanMealVariantName;

function getMealName(m) {
  if (!m) return '';
  if (store.lang === 'ar') {
    const arRx = /[\u0600-\u06FF]/;
    if (m.nameAr && arRx.test(m.nameAr)) {
      return cleanMealVariantName(m.nameAr);
    }
    const rawKey = m.nameEn || m.name;
    const pk = langPack();
    const rec = pk && pk.meals && pk.meals[rawKey];
    if (rec && rec.name && arRx.test(rec.name)) return cleanMealVariantName(rec.name);
    if (MEAL_AR_NAMES[rawKey] && arRx.test(MEAL_AR_NAMES[rawKey])) return cleanMealVariantName(MEAL_AR_NAMES[rawKey]);
    if (window.VOLTA_AR_DB && window.VOLTA_AR_DB.phrases && window.VOLTA_AR_DB.phrases[rawKey]) {
      return cleanMealVariantName(window.VOLTA_AR_DB.phrases[rawKey]);
    }
  }
  return cleanMealVariantName(m.name);
}
function getMealDesc(m) {
  if (!m) return '';
  if (store.lang === 'ar') {
    const arRx = /[\u0600-\u06FF]/;
    if (m.descAr && arRx.test(m.descAr)) return m.descAr;
    if (window.VoltaRecipeAR && m.desc) {
      const t = VoltaRecipeAR.desc(m.desc);
      if (t && VoltaRecipeAR.hasArabic(t)) return t;
    }
    const pk = langPack();
    const rec = pk && pk.meals && pk.meals[m.nameEn || m.name];
    if (rec && rec.desc) return rec.desc;
    return MEAL_AR_DESC[m.name] || m.desc;
  }
  return m.desc;
}
function getMealIngredients(m) {
  if (!m) return [];
  if (store.lang === 'ar') {
    if (m.ingredientsAr && m.ingredientsAr.length && /[\u0600-\u06FF]/.test(m.ingredientsAr[0] || '')) return m.ingredientsAr;
    if (window.VoltaRecipeAR && Array.isArray(m.ingredients) && m.ingredients.length) {
      const t = m.ingredients.map(function (x) { return VoltaRecipeAR.ingredient(x); });
      if (t && t.length && VoltaRecipeAR.hasArabic(t[0])) return t;
    }
    const pk = langPack();
    const rec = pk && pk.meals && pk.meals[m.nameEn || m.name];
    if (rec && rec.ingredients && rec.ingredients.length) return rec.ingredients;
    if (MEAL_AR_ING[m.name]) return MEAL_AR_ING[m.name];
  }
  return m.ingredients;
}
function getMealRecipe(m) {
  if (!m) return [];
  if (store.lang === 'ar') {
    if (m.recipeAr && m.recipeAr.length && /[\u0600-\u06FF]/.test(m.recipeAr[0] || '')) return m.recipeAr;
    if (window.VoltaRecipeAR && Array.isArray(m.recipe) && m.recipe.length) {
      const t = m.recipe.map(function (x) { return VoltaRecipeAR.step(x); });
      if (t && t.length && VoltaRecipeAR.hasArabic(t[0])) return t;
    }
    const pk = langPack();
    const rec = pk && pk.meals && pk.meals[m.nameEn || m.name];
    if (rec && rec.recipe && rec.recipe.length) return rec.recipe;
    if (MEAL_AR_REC[m.name]) return MEAL_AR_REC[m.name];
  }
  return m.recipe;
}
function getDailyItems(arr, count) { const seed = new Date().getDate(); let shuffled = [...arr]; for (let i = shuffled.length - 1; i > 0; i--) { const j = (seed * (i + 1)) % (i + 1); [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]; } return shuffled.slice(0, count); }
function animateCount(el, target, decimals = 0, suffix = '') { const duration = 800; let start = 0; let startTime = null; function step(timestamp) { if (!startTime) startTime = timestamp; const progress = Math.min((timestamp - startTime) / duration, 1); const current = progress * target; el.textContent = current.toFixed(decimals) + suffix; if (progress < 1) requestAnimationFrame(step); } requestAnimationFrame(step); }

 
 
 
 
function renderPlan() {
  try {
     
     
     
    if (window.VoltaFeatures && typeof VoltaFeatures.renderDashboardPlan === 'function') {
      VoltaFeatures.renderDashboardPlan();
      if (typeof applyTranslations === 'function') applyTranslations();
      return;
    }
    var u = currentUser();
    if (!u) return;
    var panel = document.getElementById('your-plan-panel');
    var content = document.getElementById('your-plan-content');
    if (!panel || !content) return;
    if (!u.plan) { panel.style.display = 'none'; return; }
    panel.style.display = 'block';
    var ar = (store.lang === 'ar');
    var w = u.plan.workout || {};
    var days = w.daysPerWeek || (w.schedule ? w.schedule.length : 0) || 0;
    var mins = w.sessionMinutes || 30;
    var split = w.splitType || 'Custom';
    var kcal = (u.plan.diet && u.plan.diet.dailyCalories) || 0;
    content.innerHTML =
      '<div class="plan-mini-row">' +
        '<div class="plan-mini-info">' +
          '<b>' + split + ' \u00b7 ' + days + (ar ? ' \u0623\u064a\u0627\u0645/\u0623\u0633\u0628\u0648\u0639' : ' days/week') + '</b>' +
          '<small>' + mins + (ar ? ' \u062f\u0642\u064a\u0642\u0629/\u062c\u0644\u0633\u0629' : ' min/session') + '</small>' +
        '</div>' +
        '<div class="plan-mini-actions">' +
          '<button class="btn ghost small" onclick="openPlanViewPopup()"><i class="fa-solid fa-eye"></i> ' + (ar ? '\u0639\u0631\u0636 \u0627\u0644\u062e\u0637\u0629' : 'View') + '</button>' +
          '<button class="btn ghost small" onclick="regeneratePlanConfirm()" title="Regenerate" aria-label="Regenerate"><i class="fa-solid fa-rotate"></i></button>' +
        '</div>' +
      '</div>';
    if (typeof applyTranslations === 'function') applyTranslations();
  } catch(e) { console.warn('renderPlan error:', e); }
}

 
 
 
 
 
 
function voltaConfirm(titleHtml, onYes, opts) {
  opts = opts || {};
  const ar = (store.lang === 'ar');
  let m = document.getElementById('volta-confirm-modal');
  if (!m) {
    m = document.createElement('div');
    m.id = 'volta-confirm-modal';
    m.className = 'modal-overlay';
    m.style.zIndex = '10060';
    m.innerHTML =
      '<div class="modal-content volta-confirm-card" style="max-width:420px;">' +
        '<div class="volta-confirm-ic"><i class="fa-solid fa-rotate"></i></div>' +
        '<h3 id="volta-confirm-title" style="margin:14px 0 20px;"></h3>' +
        '<div class="volta-confirm-btns">' +
          '<button type="button" class="btn ghost" id="volta-confirm-no"></button>' +
          '<button type="button" class="btn primary" id="volta-confirm-yes"></button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(m);
    m.addEventListener('click', function (e) { if (e.target === m) voltaConfirmClose(); });
  }
  document.getElementById('volta-confirm-title').innerHTML = titleHtml;
   
  var ic = m.querySelector('.volta-confirm-ic i');
  if (ic) ic.className = 'fa-solid ' + (opts.icon || 'fa-rotate');
  const yes = document.getElementById('volta-confirm-yes');
  const no = document.getElementById('volta-confirm-no');
   
  const yes2 = yes.cloneNode(true);
  yes.parentNode.replaceChild(yes2, yes);
  const no2 = no.cloneNode(true);
  no.parentNode.replaceChild(no2, no);
  yes2.innerHTML = '<i class="fa-solid ' + (opts.yesIcon || 'fa-check') + '"></i> <span>' + (opts.yesLabel || (ar ? 'نعم' : 'Yes')) + '</span>';
  no2.innerHTML = '<i class="fa-solid fa-xmark"></i> <span>' + (opts.noLabel || (ar ? 'إلغاء' : 'Cancel')) + '</span>';
  yes2.addEventListener('click', function () { voltaConfirmClose(); try { if (onYes) onYes(); } catch (e) { console.warn('voltaConfirm onYes error:', e); } });
  no2.addEventListener('click', voltaConfirmClose);
  if (typeof openModal === 'function') openModal('volta-confirm-modal');
  else m.classList.add('active');
}
function voltaConfirmClose() {
  const m = document.getElementById('volta-confirm-modal');
  if (!m) return;
  if (typeof closeModal === 'function') { try { closeModal('volta-confirm-modal'); } catch (e) {} }
  m.classList.remove('active');
}
window.voltaConfirm = voltaConfirm;
window.voltaConfirmClose = voltaConfirmClose;

 
function regeneratePlanConfirm() {
  const ar = (store.lang === 'ar');
  voltaConfirm(
    ar ? 'هل أنت متأكد أنك تريد إعادة توليد خطتك؟' : 'Are you sure you want to regenerate your plan?',
    function () { regeneratePlan(); },
    { yesIcon: 'fa-rotate' }
  );
}
window.regeneratePlanConfirm = regeneratePlanConfirm;

 
 
function generateFreshWorkoutPlanFromProfile(u) {
  if (!u) u = currentUser();
  if (!u || !u.profile) return;
  const s = u.survey || {};
  const p = u.profile || {};
  const goal = p.goal || s.goal || 'Stay healthy';
  const level = p.level || s.level || 'Beginner';
  const scheduleStr = s.schedule || '3-4 days';
  const numDays = (scheduleStr === '1-2 days') ? 2 : ((scheduleStr === '5+ days') ? 5 : ((scheduleStr === 'Everyday') ? 7 : 4));

  deState.numDays = numDays;
  deState.daysOfWeek = [];
  for (let d = 0; d < numDays; d++) deState.daysOfWeek.push(d);
  deState.step = 4;
  deState.currentDay = 0;
  deState.currentWorkout = 0;
  deState.wizardOpen = false;
  deState.planChoiceMade = true;
  deState.planSource = 'custom';

  let muscles = ['Chest', 'Legs', 'Back', 'Core', 'Shoulders', 'Arms'];
  if (p.injury === 'Knees') muscles = muscles.filter(m => m !== 'Legs');
  if (p.injury === 'Shoulders') muscles = muscles.filter(m => m !== 'Shoulders');
  if (p.injury === 'Lower back') muscles = muscles.filter(m => m !== 'Back');
  if (!muscles.length) muscles = ['Core', 'Full Body'];
  deState.muscles = muscles;

  deState.dailyPlan = [];
  const setsCount = level === 'Advanced' ? 4 : (level === 'Intermediate' ? 3 : 2);
  const repsCount = goal === 'Build muscle' ? '8-10' : (goal === 'Lose weight' ? '12-15' : '10-12');

  for (let d = 0; d < numDays; d++) {
    const dayWorkouts = [];
    const used = {};
    muscles.forEach(function (m) {
      const pool = (typeof buildUserExercisePool === 'function') ? buildUserExercisePool([m]) : [];
      for (let k = 0; k < pool.length; k++) {
        const cand = pool[(d + k) % pool.length];
        if (cand && !used[cand.name]) {
          used[cand.name] = 1;
          dayWorkouts.push({
            name: cand.name,
            info: cand.info || { muscle: m },
            sets: setsCount,
            reps: repsCount,
            done: false
          });
          break;
        }
      }
    });
    if (!dayWorkouts.length) {
      dayWorkouts.push({ name: 'Push-ups', sets: setsCount, reps: repsCount, done: false });
      dayWorkouts.push({ name: 'Squats', sets: setsCount, reps: repsCount, done: false });
    }
    deState.dailyPlan.push({ dayIndex: d, workouts: dayWorkouts, completed: false, completedAt: null });
  }

  if (deState.dailyPlan.length) {
    deState.workouts = deState.dailyPlan[0].workouts;
  }
  if (typeof saveDailyPlan === 'function') saveDailyPlan();
  if (typeof syncDailyPlanToDashboard === 'function') syncDailyPlanToDashboard();
}
window.generateFreshWorkoutPlanFromProfile = generateFreshWorkoutPlanFromProfile;

function regeneratePlan() {
  try {
    var u = currentUser();
    if (!u || !u.profile) return;
    const ar = (store.lang === 'ar');

    // 1. Recalculate goal plan & targets
    if (typeof calculateGoalPlan === 'function') calculateGoalPlan();
    u = currentUser();

    // 2. Clear all cached meals so new dietary preference and macros take effect immediately
    try {
      localStorage.removeItem(GEMINI_MEALS_CACHE_KEY);
      localStorage.removeItem('vfit_daily_meals_cache');
      localStorage.removeItem('volta_meals_cache');
      localStorage.removeItem('gemini_meals_cache');
      localStorage.removeItem('volta_cached_diet_record');
    } catch(e){}

    // 3. Regenerate core VoltaPlan (updates u.plan and u.plan.preferences)
    if (window.VoltaPlan) {
      var plan = VoltaPlan.generate(u);
      if (plan) u.plan = plan;
    }

    // 4. Force build fresh daily meal record according to the new dietary preference
    if (typeof buildEngineMealRecord === 'function') {
      try { buildEngineMealRecord(true); } catch(e){}
    }
    if (window.VoltaPlan && u.plan) {
      try { VoltaPlan.populateMealSuggestions(u.plan).catch(function(){}); } catch(e){}
    }

    // 5. Regenerate Daily Workout Plan for the user's updated goal, level, muscles, injuries & schedule
    try { generateFreshWorkoutPlanFromProfile(u); } catch(e){}

    saveUser(store.session, u);

    // 6. Refresh all UI screens across Diet, Daily Exercise, Plan, and Home
    try { renderPlan(); } catch(e){}
    try { renderDiet(); } catch(e){}
    try { renderDietPlanPanel(); } catch(e){}
    try { renderDailyExercise(); } catch(e){}
    try { renderHome(); } catch(e){}
    try { if (typeof renderTracker === 'function') renderTracker(); } catch(e){}
    try { if (typeof renderActivityRings === 'function') renderActivityRings(); } catch(e){}
    try { if (window.VoltaCloudSync) window.VoltaCloudSync.forceSyncUserToCloud(store.session, u); } catch(e){}

    showVoltaToast(ar ? 'تم تحديث خطة التمرين والنظام الغذائي بنجاح!' : 'Workout and diet plan regenerated successfully!', 'success');
  } catch(e) { console.warn('regeneratePlan error:', e); }
}

function checkAndResetDailyStats(u) {
  try {
    if (!u) u = currentUser();
    if (!u) return false;
    const today = (typeof localDateStr === 'function') ? localDateStr() : new Date().toISOString().slice(0, 10);
    let changed = false;

    if (!u.tracker || typeof u.tracker !== 'object') {
      u.tracker = { calories: 0, minutes: 0, date: today };
      changed = true;
    } else if (u.tracker.date !== today) {
      u.tracker.calories = 0;
      u.tracker.minutes = 0;
      u.tracker.date = today;
      changed = true;
    }

    if (!u.todayCaloriesDate || u.todayCaloriesDate !== today) {
      u.todayCalories = 0;
      u.todayCaloriesDate = today;
      changed = true;
    }

    // Reset daily workouts state when crossing midnight
    if (typeof deState !== 'undefined' && deState) {
      if (deState.lastActiveDate !== today) {
        deState.lastActiveDate = today;
        if (Array.isArray(deState.workouts)) {
          deState.workouts.forEach(function (w) { if (w) w.done = false; });
        }
        deState.currentWorkout = 0;
        deState.restUntil = 0;
        deState.restDone = false;
        changed = true;
      }
    }

    if (u.dailyPlan && u.dailyPlan.dailyPlan) {
      const cd = u.dailyPlan.currentDay || 0;
      if (u.dailyPlan.currentDayDate !== today) {
        u.dailyPlan.currentDayDate = today;
        if (u.dailyPlan.dailyPlan[cd] && u.dailyPlan.dailyPlan[cd].workouts) {
          u.dailyPlan.dailyPlan[cd].workouts.forEach(function (w) { if (w) w.done = false; });
          u.dailyPlan.dailyPlan[cd].completed = false;
        }
        changed = true;
      }
    }

    if (typeof rolloverDailyPlanIfNeeded === 'function') {
      if (rolloverDailyPlanIfNeeded()) changed = true;
    }

    if (changed && typeof store !== 'undefined' && store.session && typeof saveUser === 'function') {
      saveUser(store.session, u);
    }
    return changed;
  } catch(e) {
    console.warn('checkAndResetDailyStats error:', e);
    return false;
  }
}
window.checkAndResetDailyStats = checkAndResetDailyStats;

// Midnight rollover watcher: resets calories, minutes, and workouts to 0 right at 12:00 AM
(function initMidnightRolloverWatcher() {
  let lastObservedDay = (typeof localDateStr === 'function') ? localDateStr() : new Date().toISOString().slice(0, 10);
  function checkDateRollover() {
    const currentDay = (typeof localDateStr === 'function') ? localDateStr() : new Date().toISOString().slice(0, 10);
    if (currentDay !== lastObservedDay) {
      lastObservedDay = currentDay;
      const user = (typeof currentUser === 'function') ? currentUser() : null;
      if (user) {
        checkAndResetDailyStats(user);
        try { if (typeof renderHome === 'function') renderHome(); } catch (e) {}
        try { if (typeof renderActivityRings === 'function') renderActivityRings(true); } catch (e) {}
        try { if (typeof renderTracker === 'function') renderTracker(); } catch (e) {}
        try { if (typeof renderDailyExercise === 'function') renderDailyExercise(); } catch (e) {}
      }
    }
  }
  if (typeof setInterval === 'function') setInterval(checkDateRollover, 15000);
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) checkDateRollover();
    });
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('focus', checkDateRollover);
  }
})();

function renderHome() {
  const u = currentUser(), p = u.profile;
  if (!p) return;
  const ar = (store.lang === 'ar');
   
  const fw = (window.VoltaFeatures && VoltaFeatures.fmtWeight) ? VoltaFeatures.fmtWeight : function (v) { return v; };   
  const wu = (window.VoltaFeatures && VoltaFeatures.weightUnit) ? VoltaFeatures.weightUnit() : (ar ? ' \u0643\u062c\u0645' : 'kg');
   
   
   
  const rawName = voltaDisplayName();
  const displayFirst = (rawName || (ar ? 'زميلي' : 'Athlete')).split(/\s+/)[0];
  const greetingPrefix = ar ? '\u0645\u0631\u062d\u0628\u0627\u064b' : 'Welcome';
  const gEl = document.getElementById('greeting');
  if (gEl) gEl.textContent = `${greetingPrefix} ${displayFirst}`;
  const avEl = document.getElementById('dash-avatar');
  if (avEl) {
    if (window.VoltaProfileMedia && typeof VoltaProfileMedia.applyDashAvatar === 'function') {
      VoltaProfileMedia.applyDashAvatar(avEl, rawName);
    } else {
      const initials = (rawName || 'VB').trim().split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0); }).join('').toUpperCase();
      avEl.textContent = initials || 'VB';
    }
  }
  const nowD = new Date();
  const dateChip = document.getElementById('dash-date-chip');
  if (dateChip) {
    try {
      let s = nowD.toLocaleDateString(ar ? 'ar-EG' : 'en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
      if (!ar) s = s.toUpperCase();
      dateChip.textContent = s;
    } catch (e) { dateChip.textContent = localDateStr(); }
  }
  const ghostEl = document.getElementById('dash-day-num');
  if (ghostEl) ghostEl.textContent = String(nowD.getDate()).padStart(2, '0');
   
  const bmi = p.weight / Math.pow(p.height / 100, 2);
  animateCount(document.getElementById('stat-bmi'), parseFloat(bmi.toFixed(1)), 1);
  const bmiCatEn = bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Healthy' : bmi < 30 ? 'Overweight' : 'Obese';
  const bmiCatAr = bmi < 18.5 ? '\u0646\u062d\u064a\u0641' : bmi < 25 ? '\u0635\u062d\u064a' : bmi < 30 ? '\u0632\u064a\u0627\u062f\u0629 \u0648\u0632\u0646' : '\u0633\u0645\u0646\u0629';
  document.getElementById('stat-bmi-cat').textContent = ar ? bmiCatAr : bmiCatEn;
  document.getElementById('stat-bmi-cat').setAttribute('data-ar', bmiCatAr);
   
   
   
   
  let waterTarget;
  try { waterTarget = (typeof waterTargetLiters === 'function') ? waterTargetLiters() : parseFloat((p.weight * 0.033).toFixed(1)); }
  catch (e) { waterTarget = parseFloat((p.weight * 0.033).toFixed(1)); }
  try {
    if (u.plan && u.plan.diet && u.plan.diet.hydrationLiters !== waterTarget) {
      u.plan.diet.hydrationLiters = waterTarget;
      saveUser(store.session, u);
    }
  } catch (e) {}
  document.getElementById('stat-water').textContent = waterTarget.toFixed(1) + (ar ? ' \u0644\u062a\u0631' : ' L');
  animateCount(document.getElementById('stat-streak'), u.streak || 0);
   
   
  animateCount(document.getElementById('stat-week-mins'), Math.round(getSessionStats().weekMin));

   
   
   
   
   
   
  try {
    checkAndResetDailyStats(u);
    let todayMin = getTodayMinutes();
    if (u.tracker && u.tracker.minutes && u.tracker.minutes > todayMin && u.tracker.date === localDateStr()) {
      todayMin = Math.max(todayMin, Math.round(u.tracker.minutes));
    }
    const dailyGoal = Math.max(1, Math.round(getDailyGoalMinutes()));
    const rawPct = Math.round((todayMin / dailyGoal) * 100);
    const fillPct = Math.min(100, rawPct);
    const fill = document.getElementById('today-progress-fill');
    const minsEl = document.getElementById('today-mins');
    const goalEl = document.getElementById('today-goal');
    if (fill) fill.style.width = fillPct + '%';
    if (minsEl) minsEl.textContent = fmtMins(todayMin);
    if (goalEl) goalEl.textContent = dailyGoal;
     
     
    const todayKcalEl = document.getElementById('today-kcal-burnt');
    if (todayKcalEl) {
      const todaySessions = (u.sessions || []).filter(s => (s.date || '').slice(0, 10) === localDateStr());
      let todayKcal = Math.round(todaySessions.reduce((sum, s) => sum + kcalForSession(s), 0));
      if (u.todayCalories && u.todayCaloriesDate === localDateStr() && u.todayCalories > todayKcal) {
        todayKcal = Math.round(u.todayCalories);
      }
      if (u.tracker && u.tracker.calories && u.tracker.date === localDateStr() && u.tracker.calories > todayKcal) {
        todayKcal = Math.max(todayKcal, Math.round(u.tracker.calories));
      }
      todayKcalEl.textContent = todayKcal;
    }
  } catch(e) { console.warn('today-activity render error:', e); }

   
  if (u.goalPlan) {
    document.getElementById('goal-progress-panel').classList.remove('hidden');
    document.getElementById('goal-current').textContent = fw(p.weight, false);
    document.getElementById('goal-target').textContent = fw(u.goalPlan.targetWeight, false);
     
     
     
    {
      const imp = (window.VoltaFeatures && VoltaFeatures.getUnits) ? VoltaFeatures.getUnits() === 'imperial' : false;
      const midEl = document.getElementById('goal-unit-mid');
      const endEl = document.getElementById('goal-unit-end');
      if (midEl) { midEl.textContent = imp ? ' LB \u2192 ' : ' KG \u2192 '; midEl.setAttribute('data-ar', imp ? ' \u0631\u0637\u0644 \u2190 ' : ' \u0643\u062c\u0645 \u2190 '); }
      if (endEl) { endEl.textContent = imp ? ' LB' : ' KG'; endEl.setAttribute('data-ar', imp ? ' \u0631\u0637\u0644' : ' \u0643\u062c\u0645'); }
    }
    const goalState = getGoalProgressState(u.goalPlan, p.weight, p.goal);
    const progress = goalState.progress;
    const daysLeft = goalState.daysLeft;
    document.getElementById('goal-progress-fill').style.width = progress + '%';
    const pctEl = document.getElementById('goal-percent');
    if (pctEl) {
      pctEl.textContent = '';
      pctEl.style.display = 'none';
    }
    {
      const numEl = document.getElementById('goal-days-left-num');
      const lblEl = document.getElementById('goal-days-left-lbl');
      const badgeEl = document.getElementById('goal-days-left-badge');
      const activeBox = document.getElementById('goal-progress-active');
      const reachedBox = document.getElementById('goal-progress-reached');
      const reachedMsg = document.getElementById('goal-reached-msg');
      const reachedBtnTxt = document.querySelector('#start-new-goal-btn span');
      if (goalState.isReached) {
        if (activeBox) { activeBox.classList.add('hidden'); activeBox.style.display = 'none'; }
        if (reachedBox) { reachedBox.classList.remove('hidden'); reachedBox.style.display = 'flex'; }
        if (reachedMsg) reachedMsg.textContent = ar ? 'تم تحقيق الهدف! هل تريد بدء هدف جديد؟' : 'Goal reached! Want to start a new goal?';
        if (reachedBtnTxt) reachedBtnTxt.textContent = ar ? 'بدء هدف جديد' : 'Start New Goal';
      } else {
        if (activeBox) { activeBox.classList.remove('hidden'); activeBox.style.display = ''; }
        if (reachedBox) { reachedBox.classList.add('hidden'); reachedBox.style.display = 'none'; }
        if (daysLeft !== null && daysLeft > 0) {
          if (numEl) numEl.textContent = daysLeft;
          if (lblEl) {
            lblEl.textContent = ar ? '\u064a\u0648\u0645 \u0645\u062a\u0628\u0642\u064a' : (daysLeft === 1 ? 'day left' : 'days left');
          }
          if (badgeEl) badgeEl.style.display = 'inline-flex';
        } else {
          if (badgeEl) badgeEl.style.display = 'none';
        }
      }
    }
  }
  renderCoachRecommendation();
  renderChart();
  renderPlan();
   
  try { renderActivityRings(); } catch(e) { console.warn('rings render error:', e); }
}

 
 
 
 
 
 
 
 

 
 
 
 
 
 
 
 
 
const SESSION_SPORT_MET = {
   
  'Walking': 4.3, 'Running': 9.8, 'Cycling': 7.5, 'Swimming': 8.3,
  'Boxing': 9.0, 'Football': 7.0, 'Basketball': 6.5, 'Tennis': 7.3,
  'Volleyball': 5.0, 'Yoga': 3.0, 'HIIT': 8.0, 'Gym Workout': 5.0,
  'Daily Exercise': 5.0, 'Marathon': 9.0, 'Jump Rope': 11.0,
  'Rowing': 7.0, 'CrossFit': 8.5, 'Martial Arts': 8.0, 'Dance': 5.0,
   
  'Golf': 4.8, 'Cricket': 5.5, 'Badminton': 5.5, 'Table Tennis': 4.0,
  'Rugby': 8.3, 'Gymnastics': 4.0, 'Hiking': 6.0, 'Surfing': 6.0,
  'Skateboarding': 5.0, 'Baseball': 5.0, 'Ice Hockey': 8.0, 'Skiing': 7.0,
  'Snowboarding': 6.0, 'Archery': 4.3, 'Fencing': 6.0, 'Weightlifting': 6.0,
  'Track & Field': 7.0, 'Wrestling': 6.0, 'Climbing': 8.0, 'Kayaking': 7.0,
  'Sailing': 3.3, 'Polo': 6.5, 'Handball': 8.0, 'Squash': 7.3,
  'Diving': 3.0, 'General Fitness': 5.0, 'Parkour': 8.0, 'Triathlon': 9.5,
  'Equestrian': 5.5, 'Netball': 6.0, 'Lacrosse': 7.8, 'Ultimate Frisbee': 7.0,
  'Water Polo': 10.0, 'Synchronized Swimming': 8.0, 'Rafting': 6.0,
  'Canoeing': 7.0, 'Bobsleigh': 5.3, 'Curling': 4.0, 'Speed Skating': 10.0,
  'Sledding': 5.0, 'Judo': 6.5, 'Karate': 7.0, 'Taekwondo': 7.0,
  'Kickboxing': 9.0, 'Muay Thai': 9.0, 'Jiu Jitsu': 8.0, 'Sprinting': 12.8,
  'Hurdles': 12.0, 'Long Jump': 8.0, 'High Jump': 8.0, 'Pole Vault': 8.0,
  'Shot Put': 5.0, 'Discus': 5.0, 'Javelin': 5.0, 'Road Cycling': 8.0,
  'Mountain Biking': 8.5, 'BMX': 8.5, 'Track Cycling': 10.0,
  'Indoor Cycling': 7.0, 'Mountaineering': 7.0, 'Orienteering': 9.0,
  'Roller Skating': 7.0, 'Calisthenics': 5.0, 'Pilates': 3.8, 'Crossfit': 8.5,
  'Stretching': 2.3, 'Bootcamp': 8.0, 'Ballet': 5.0, 'Hip Hop': 5.8,
  'Zumba': 6.0, 'Ballroom': 4.5, 'Salsa': 4.5, 'Contemporary': 5.0,
  'Jazz': 5.0, 'Breakdance': 6.0, 'Tap Dance': 4.5, 'Darts': 2.5,
  'Billiards': 2.5, 'Bowling': 3.8, 'Shooting': 2.5,
  'Show Jumping': 5.5, 'Dressage': 4.5, 'Horse Racing': 8.0,
  'Cheerleading': 6.0, 'Trampolining': 4.5, 'Decathlon': 9.0,
  'Floorball': 7.0, 'Racquetball': 7.3, 'Paddle Tennis': 6.5,
  'Kite Surfing': 7.0, 'Wind Surfing': 7.0
};

 
 
 
 
 
 
 
 
 

 
 
function intensityFactor(intensity) {
  const i = String(intensity || '').trim().toLowerCase();
  if (i === 'light' || i === 'خفيف') return 0.75;
  if (i === 'intense' || i === 'intense' || i === 'شديد') return 1.25;
  return 1.0;  
}

 
 
 
 
 
function kcalForSpan(met, intensity, weightKg, secs) {
  const s = Math.max(0, Number(secs) || 0);
  return (Number(met) || 5) * intensityFactor(intensity) * 3.5 * (Number(weightKg) || 70) / 200 * (s / 60);
}

 
 
function minsFromSecs(secs) {
  return Math.max(0, Math.round(((Number(secs) || 0) / 60) * 10) / 10);
}

 
 
 
function fmtMins(mins) {
  return String(Math.round((Number(mins) || 0)));
}

 
 
 
function kcalForSession(s) {
  if (!s) return 0;
  const real = parseFloat(s.calories);
  if (!isNaN(real) && real > 0) return Math.round(real);
  let weight = 70;
  try { const u = currentUser(); if (u && u.profile && u.profile.weight) weight = u.profile.weight; } catch (e) {}
  const met = SESSION_SPORT_MET[s.sport] || 6.0;
  const minutes = (Number(s.duration) || 0);
   
  return Math.round(met * intensityFactor(s.intensity) * 3.5 * weight / 200 * minutes);
}

 
 
 
 
 
 
 
 
 
function getDailyKcalTarget() {
  let weight = 70;
  try {
    const u = currentUser();
    if (u && u.profile && u.profile.weight) weight = parseFloat(u.profile.weight) || 70;
    if (u && u.goalPlan && u.goalPlan.dailyExBurn && u.goalPlan.dailyExBurn >= 150 && u.goalPlan.dailyExBurn <= 700) {
      return Math.round(u.goalPlan.dailyExBurn / 25) * 25;
    }
  } catch (e) {}
  const mins = getDailyGoalMinutes() || 30;
  const est = 6.0 * weight * (mins / 60);
  // Realistic workout active calorie burn target: 300 to 500 kcal (workouts alone cannot burn 3,000 kcal)
  return Math.max(250, Math.min(500, Math.round(est / 25) * 25));
}

 
function getWeekTrainedDays() {
  try {
    const u = currentUser();
    const set = {};
    (u.sessions || []).forEach(function (s) {
      if (!s.date) return;
      const d = new Date(s.date + 'T00:00:00');
      const now = new Date(); now.setHours(0, 0, 0, 0);
      const diff = Math.floor((now - d) / 86400000);
      if (diff >= 0 && diff < 7) set[s.date] = 1;
    });
    return Object.keys(set).length;
  } catch (e) { return 0; }
}

 
function setRingArc(el, ratio, startFromFull) {
  if (!el) return;
  const r = parseFloat(el.getAttribute('r')) || 50;
  const C = 2 * Math.PI * r;
  el.style.strokeDasharray = C + ' ' + C;
  el.style.display = 'block';
  el.style.visibility = 'visible';
  el.style.opacity = '1';
  const pct = Math.max(0, Math.min(1, Number(ratio) || 0));

  if (typeof window.animateRing60Fps === 'function') {
    const forceStart = startFromFull ? 0 : undefined;
    window.animateRing60Fps(el, pct, 850, forceStart);
    return;
  }

  const targetOffset = C * (1 - pct);
  el.style.transition = 'stroke-dashoffset 0.85s cubic-bezier(0.22, 1, 0.36, 1)';
  el.style.strokeDashoffset = targetOffset;
}

function renderActivityRings(fromFull) {
  const u = currentUser();
  if (!u) return;
  checkAndResetDailyStats(u);
  const arc1 = document.getElementById('ring-kcal-arc');
  if (!arc1) return;
  const ar = (store.lang === 'ar');
  const todaySessions = (u.sessions || []).filter(function (s) { return (s.date || '').slice(0, 10) === localDateStr(); });
  // Heal any historical inflated daily exercise calories in todaySessions to match exact getWorkoutCalories
  todaySessions.forEach(function (s) {
    if (s && (s.sport === 'Daily Exercise' || s.sport === 'Daily workout') && s.note && typeof getWorkoutCalories === 'function') {
      const exp = getWorkoutCalories(s.note);
      if (exp && s.calories !== exp) s.calories = exp;
    }
  });
  let kcal = Math.round(todaySessions.reduce(function (sum, s) { return sum + kcalForSession(s); }, 0));
  let todayMin = todaySessions.reduce(function (sum, s) { return sum + (Number(s.duration) || 0); }, 0);
  let workoutsToday = todaySessions.length;

  if (todaySessions.length > 0) {
    if (u.todayCalories && u.todayCaloriesDate === localDateStr()) {
      u.todayCalories = kcal;
    }
    if (u.tracker && u.tracker.date === localDateStr()) {
      u.tracker.calories = kcal;
    }
  } else {
    if (u.todayCaloriesDate === localDateStr() && u.todayCalories > kcal) {
      kcal = Math.round(u.todayCalories);
    } else if (u.todayCaloriesDate !== localDateStr()) {
      kcal = 0;
      u.todayCalories = 0;
      u.todayCaloriesDate = localDateStr();
    }
    if (u.tracker && u.tracker.date === localDateStr() && u.tracker.calories > kcal) {
      kcal = Math.max(kcal, Math.round(u.tracker.calories));
    } else if (u.tracker && u.tracker.date !== localDateStr()) {
      u.tracker.calories = 0;
      u.tracker.minutes = 0;
      u.tracker.date = localDateStr();
    }
  }
  if (u.tracker && u.tracker.minutes && u.tracker.date === localDateStr() && u.tracker.minutes > todayMin) {
    todayMin = Math.max(todayMin, Math.round(u.tracker.minutes));
  } else if (!u.tracker || u.tracker.date !== localDateStr()) {
    if (todaySessions.length === 0) todayMin = 0;
  }

  const goalMins = Math.max(1, Math.round(getDailyGoalMinutes()));
  const kcalTarget = getDailyKcalTarget();
  let workoutsTarget = 1;

  // Restore daily drill target from user's current workout plan (e.g. 17 workouts)
  try {
    if (typeof deState !== 'undefined' && deState.workouts && deState.workouts.length > 1) {
      workoutsTarget = deState.workouts.length;
    } else {
      const dp = u.dailyPlan;
      if (dp && dp.dailyPlan && dp.dailyPlan.length) {
        const day = dp.dailyPlan[Math.min(dp.currentDay || 0, dp.dailyPlan.length - 1)];
        const wList = (day && day.workouts) || [];
        if (wList.length > 1) workoutsTarget = wList.length;
      }
    }
  } catch (e) {}

  const doneDrills = (typeof deState !== 'undefined' && deState.workouts) ? deState.workouts.filter(function (w) { return w.done; }).length : 0;
  const drillSessions = todaySessions.filter(function (s) { return s && (s.sport === 'Daily Exercise' || s.sport === 'Daily workout'); }).length;
  const loggedWorkouts = todaySessions.filter(function (s) { return s && (s.type === 'workout_logger' || (s.sport && s.sport !== 'Daily Exercise' && s.sport !== 'Daily workout')); }).length;

  if (workoutsTarget > 1) {
    const allDone = (typeof deState !== 'undefined' && deState.workouts && deState.workouts.length > 0 && deState.workouts.every(function (w) { return w.done; }));
    if (allDone) {
      workoutsToday = workoutsTarget;
    } else {
      workoutsToday = Math.max(doneDrills, drillSessions);
    }
    if (loggedWorkouts > 0) {
      workoutsToday += loggedWorkouts;
    }
  } else {
    const allDone = (typeof deState !== 'undefined' && deState.workouts && deState.workouts.length > 0 && deState.workouts.every(function (w) { return w.done; }));
    const dailyWorkoutDone = allDone ? 1 : (drillSessions > 0 ? 1 : 0);
    workoutsToday = loggedWorkouts + dailyWorkoutDone;
    if (workoutsToday === 0 && todaySessions.length > 0) {
      workoutsToday = todaySessions.length;
    }
  }

  setRingArc(arc1, kcal / kcalTarget, fromFull);
  setRingArc(document.getElementById('ring-mins-arc'), todayMin / goalMins, fromFull);
  setRingArc(document.getElementById('ring-ex-arc'), workoutsToday / workoutsTarget, fromFull);
  const center = document.getElementById('rings-center-num');
  if (center) { center.textContent = kcal; }
   
   
   
   
   
  const centerTgt = document.getElementById('rings-center-target');
  if (centerTgt) { centerTgt.textContent = '/ ' + kcalTarget; }
  const legendTgt = document.getElementById('ring-kcal-target');
  if (legendTgt) { legendTgt.textContent = '/ ' + kcalTarget; }
  const minsTgt = document.getElementById('ring-mins-target');
  if (minsTgt) { minsTgt.textContent = '/ ' + goalMins; }
  const workoutsTgt = document.getElementById('ring-workouts-target');
  if (workoutsTgt) { workoutsTgt.textContent = '/ ' + workoutsTarget; }
  const v1 = document.getElementById('ring-kcal-val');
  if (v1) v1.textContent = kcal;
  const v2 = document.getElementById('ring-mins-val');
  if (v2) v2.textContent = fmtMins(todayMin);
  const v3 = document.getElementById('ring-ex-val');
  if (v3) v3.textContent = workoutsToday;
   
  var consumedKcal = 0;
  try {
    var dlog = getDietLog();
    var dToday = localDateStr();
    consumedKcal = dlog.filter(function (x) {
      return (x.date && x.date === dToday) || (!x.date && (x.loggedAt || '').startsWith(dToday));
    }).reduce(function (s, x) { return s + (x.kcal || 0); }, 0);
  } catch (e) {}
  var cEl = document.getElementById('ring-kcal-consumed');
  if (cEl) cEl.textContent = consumedKcal;
  var mEl = document.getElementById('ring-train-mins');
  if (mEl) mEl.textContent = fmtMins(todayMin);
}

 
function setMobileKcalRing() {
  try { renderActivityRings(); } catch (e) {}
}

function renderCoachRecommendation() {
  const u = currentUser(), p = u.profile;
  const recEl = document.getElementById('recommendation-content');
   
   
  if (!p) {
    if (recEl) recEl.innerHTML = '<p style="color:var(--muted);"><i class="fa-solid fa-circle-info"></i> <span data-ar="أكمل ملفك الشخصي للحصول على توصيات مخصصة.">Complete your profile to get personalized recommendations.</span></p>';
    setTimeout(applyTranslations, 0);
    return;
  }
  const ar = (store.lang === 'ar');
  const goalAr = GOAL_AR_NAMES[p.goal] || p.goal;

   
   
   
  try {
    const sportMap = {
      'Lose weight':         ['Running', 'Cycling', 'Boxing', 'Swimming', 'Sprinting', 'Bootcamp', 'Crossfit', 'Track & Field'],
      'Build muscle':        ['Weightlifting', 'Calisthenics', 'Crossfit', 'Gymnastics', 'Climbing', 'Rugby', 'Wrestling'],
      'Improve endurance':   ['Running', 'Cycling', 'Swimming', 'Rowing', 'Triathlon', 'Marathon', 'Road Cycling'],
      'Stay healthy':        ['Yoga', 'Pilates', 'General Fitness', 'Stretching', 'Zumba', 'Hiking', 'Bootcamp'],
      'Improve flexibility': ['Yoga', 'Pilates', 'Stretching', 'Gymnastics', 'Ballet', 'Contemporary', 'Martial Arts'],
      'Sports performance':  [voltaNormalizeSport(p.sport) || 'General Fitness', 'Crossfit', 'Sprinting', 'Weightlifting', 'Bootcamp', 'Track & Field']
    };

     
     
    const goalKey = Object.keys(sportMap).find(k => k.toLowerCase() === (p.goal || '').toLowerCase());
    let recs = sportMap[goalKey] || sportMap['Stay healthy'];
    const cleanProfileSport = voltaNormalizeSport(p.sport);
    if (cleanProfileSport && cleanProfileSport !== 'General Fitness' && !recs.includes(cleanProfileSport)) recs.unshift(cleanProfileSport);

     
    recs = filterSportsBySurvey(recs, u.survey || {}, p)
      .filter(n => SPORTS.some(x => x.name.toLowerCase() === String(n || '').trim().toLowerCase()));

     
    if (!recs || recs.length === 0) {
      recs = (cleanProfileSport && cleanProfileSport !== 'General Fitness')
        ? [cleanProfileSport]
        : ['General Fitness'];
    }

     
     
     
    if (recs.length < 6) {
      const pool = (sportMap[goalKey] || sportMap['Stay healthy'])
        .concat(['General Fitness', 'Yoga', 'Pilates', 'Stretching', 'Zumba', 'Bootcamp', 'Calisthenics', 'Contemporary', 'Hiking', 'Hip Hop', 'Breakdance'])
        .filter(n => !recs.includes(n));
      const reFiltered = filterSportsBySurvey(pool, u.survey || {}, p);
      recs = recs.concat(reFiltered);
    }

     
     
    const alwaysSafe = ['General Fitness', 'Yoga', 'Pilates', 'Stretching', 'Calisthenics', 'Zumba'];
    let safetyIdx = 0;
    while (recs.length < 4 && safetyIdx < alwaysSafe.length) {
      const next = alwaysSafe[safetyIdx];
      if (!recs.includes(next)) recs.push(next);
      safetyIdx++;
    }

    store.recommendedSports = recs.slice(0, 6);
  } catch(e) {
    console.warn('renderCoachRecommendation error:', e);
     
    store.recommendedSports = ['General Fitness', 'Yoga', 'Pilates', 'Stretching', 'Calisthenics', 'Zumba'].slice(0, 6);
  }
   
   
   
   
   
   
   
   

  document.getElementById('recommendation-content').innerHTML = `
    <p style="color:var(--muted);font-size:.92rem;line-height:1.55;"><span data-ar="بناءً على هدفك (">Based on your goal (</span><b>${ar ? goalAr : p.goal}</b><span data-ar=") ورياضتك المفضلة، نوصي بهذه الرياضات:">) and favorite sport, we recommend these sports:</span></p>
    <div class="rec-chips">
      ${store.recommendedSports.map((name, i) => {
        const sp = SPORTS.find(x=>x.name===name) || {name: name, icon:'fa-dumbbell'};
        const cls = ['rc-blue','rc-green','rc-violet','rc-amber','rc-blue','rc-red'][i % 6];
        return `<span class="rec-chip ${cls}" onclick="setDefaultSport('${name}')"><i class="fa-solid ${sp.icon}"></i> ${getSportName(sp)}</span>`;
      }).join('')}
    </div>
  `;
  setTimeout(applyTranslations, 0);
}

 
 
 
 
function filterSportsBySurvey(names, survey, profile) {
  if (!survey) survey = {};
  const equipment = (survey.equipment || '').toLowerCase();
  const hasNoEquipment = equipment === '' || equipment === 'none' || equipment === 'no' || equipment === 'nothing';
  const medical = survey.medical || 'None';
  const injury = (profile && profile.injury) || survey.injury || 'None';
  const environment = survey.environment || 'Mixed';

  return names.filter(name => {
    const sport = SPORTS.find(s => s.name === name);
    if (!sport) return true;  
     
    if (hasNoEquipment) {
      const equipList = (sport.equip || []).map(e => e.toLowerCase());
       
      const needsRealEquip = equipList.length > 0 && !equipList.includes('none');
      if (needsRealEquip) return false;
    }
     
    const highIntensityOutdoors = ['Marathon', 'Triathlon', 'Boxing', 'Crossfit', 'Sprinting', 'Muay Thai', 'Kickboxing', 'Martial Arts', 'Judo', 'Karate', 'Taekwondo', 'Wrestling', 'Jiu Jitsu', 'Rowing', 'Mountaineering', 'Decathlon', 'Ironman'];
    if (medical === 'Diabetes' || medical === 'Hypertension' || medical === 'Heart condition') {
      if (highIntensityOutdoors.includes(name)) return false;
    }
    if (medical === 'Asthma') {
       
      if (['Marathon', 'Triathlon', 'Mountaineering', 'Decathlon', 'Sprinting'].includes(name)) return false;
    }
     
    if (injury === 'Knees') {
      if (['Running', 'Sprinting', 'Marathon', 'Hiking', 'Skiing', 'Snowboarding', 'Mountaineering', 'Jumping'].includes(name)) return false;
    }
    if (injury === 'Lower back') {
      if (['Weightlifting', 'Rowing', 'Crossfit', 'Golf', 'Tennis'].includes(name)) return false;
    }
    if (injury === 'Shoulders') {
      if (['Boxing', 'Swimming', 'Tennis', 'Badminton', 'Volleyball', 'Weightlifting'].includes(name)) return false;
    }
     
    if (environment === 'Home') {
      if (sport.outdoor === true) {
         
        const homeFriendlyOutdoors = ['Running', 'Cycling', 'Hiking', 'Calisthenics', 'Bootcamp', 'Parkour', 'Roller Skating'];
        if (!homeFriendlyOutdoors.includes(name)) return false;
      }
    }
    return true;  
  });
}

function setDefaultSport(name) {
  store.defaultSport = name;
  showTab('sports');
  setTimeout(() => {
    showWorkout(name);
  }, 300);
}

function renderChart() {
  const ctx = document.getElementById('weekChart').getContext('2d');
  const ar = (store.lang === 'ar');
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const labels = days.map(d => ar ? (DAY_AR_NAMES[d] || d) : d);
  const data = [0,0,0,0,0,0,0];
  const sessions = currentUser().sessions || [];
   
   
   
   
   
   
  const now = new Date();
  const todayDow = now.getDay();  
   
  const mondayOffset = (todayDow === 0) ? 6 : (todayDow - 1);
  const startOfWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate() - mondayOffset);
  sessions.forEach(s => {
    if (!s.date) return;
     
     
     
    const sDate = new Date(s.date + 'T00:00:00');
     
    const diffDays = Math.round((sDate - startOfWeek) / 86400000);
    if (diffDays >= 0 && diffDays < 7) data[diffDays] += (Number(s.duration) || 0);
  });
  if (weekChart) weekChart.destroy();
   
   
   
   
  const chartEmpty = data.every(v => !v);
  const chartEmptyEl = document.getElementById('week-chart-empty');
  const chartBoxEl = document.getElementById('weekly-activity-panel')
    ? document.getElementById('weekly-activity-panel').querySelector('.v-chart-box')
    : null;
  if (chartEmptyEl) chartEmptyEl.classList.toggle('hidden', !chartEmpty);
  if (chartBoxEl) chartBoxEl.style.display = chartEmpty ? 'none' : '';
   
   
   
  const todayBarIndex = mondayOffset;  
   
   
  const isLight = (document.documentElement.getAttribute('data-vfit-theme') === 'light');
  const barToday = isLight ? '#34c759' : '#30d158';
  const barDim = isLight ? 'rgba(52,199,89,.55)' : 'rgba(48,209,88,.38)';
  const colors = data.map((_, i) => i === todayBarIndex ? barToday : barDim);
  const chartFont = { family: (ar ? "'Lalezar', 'Cairo'" : 'Barlow') + ', Inter, sans-serif', size: 13, weight: 600 };
   
   
  weekChartStart = new Date(startOfWeek.getFullYear(), startOfWeek.getMonth(), startOfWeek.getDate());
  weekChart = new Chart(ctx, {
    type: 'bar',
    data: { labels: labels, datasets: [{ label: ar ? 'دقائق النشاط' : 'Minutes Active', data: data, backgroundColor: colors, hoverBackgroundColor: barToday, borderRadius: 8, borderSkipped: false, maxBarThickness: 46 }] },
    options: {
       
       
       
       
       
      maintainAspectRatio: false,
      resizeDelay: 120,
      plugins: { legend: { display: false }, tooltip: { titleFont: chartFont, bodyFont: chartFont } },
      scales: {
        y: { beginAtZero: true, grid: { color: (isLight ? 'rgba(16,24,40,.08)' : 'rgba(255,255,255,.07)'), drawBorder: false }, ticks: { color: (isLight ? '#6b7686' : '#97a1b4'), font: chartFont, precision: 0 } },
        x: { grid: { display: false }, ticks: { color: (isLight ? '#6b7686' : '#97a1b4'), font: chartFont } }
      },
      animation: { duration: 900, easing: 'easeOutQuart' },
       
       
       
       
      onClick: function (evt, elements, chart) {
        try {
          const pts = chart.getElementsAtEventForMode(evt, 'nearest', { intersect: true }, 1);
          if (!pts || !pts.length || !weekChartStart) return;
          const idx = pts[0].index;
          if (idx < 0 || idx > 6) return;
          const d = new Date(weekChartStart.getFullYear(), weekChartStart.getMonth(), weekChartStart.getDate() + idx);
          const ds = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
          openDaySummary(ds);
        } catch (e) { console.warn('chart click error:', e); }
      },
      onHover: function (evt, elements) {
        try { evt.native.target.style.cursor = (elements && elements.length) ? 'pointer' : 'default'; } catch (e) {}
      }
    }
  });
   
   
   
   
   
   
  setTimeout(function () {
    try {
      var cv = document.getElementById('weekChart');
      if (weekChart && cv && cv.offsetParent !== null) weekChart.resize();
    } catch (e) {}
  }, 620);
}

 
 
 
 
 
 
 
function openDaySummary(dateStr) {
  const ar = (store.lang === 'ar');
  if (!dateStr) return;
  const u = currentUser();

   
  const daySessions = (u.sessions || []).filter(s => (s.date || '').slice(0, 10) === dateStr);
  const totalMin = daySessions.reduce((a, s) => {
    let dur = Number(s.duration) || 0;
    if (s.sport === 'Daily Exercise' && typeof getWorkoutDuration === 'function' && s.note) {
      const dSec = getWorkoutDuration(s.note);
      if (dSec) dur = Math.round((dSec / 60) * 10) / 10;
    }
    return a + dur;
  }, 0);
  const totalKcal = daySessions.reduce((a, s) => a + (Number(s.calories) || Math.round(kcalForSession(s)) || 0), 0);

   
  let dayMeals = [];
  try {
    const log = (typeof getDietLog === 'function') ? getDietLog() : [];
    dayMeals = log.filter(m => {
      const md = m.date || ((m.loggedAt || '').slice(0, 10));
      return md === dateStr;
    });
  } catch (e) { dayMeals = []; }
  const mealsKcal = dayMeals.reduce((a, m) => a + (Number(m.kcal) || 0), 0);

   
  let dateLabel = dateStr;
  try {
    dateLabel = new Date(dateStr + 'T00:00:00').toLocaleDateString(ar ? 'ar-EG' : 'en-GB',
      { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  } catch (e) {}
  const isToday = dateStr === localDateStr();
  const todayBadge = isToday ? '<span class="ds-today-badge">' + (ar ? 'اليوم' : 'TODAY') + '</span>' : '';

   
  const statTile = (icon, val, lbl, cls) =>
    '<div class="ds-stat ' + (cls || '') + '"><i class="fa-solid ' + icon + '"></i><b>' + val + '</b><span>' + escapeHtml(lbl) + '</span></div>';
  const totalMinFormatted = (totalMin > 0 && totalMin < 1) ? (ar ? '<1 دقيقة' : '<1 minute') : fmtMins(totalMin);
  const statsHtml =
    statTile('fa-fire', Math.round(totalKcal), ar ? 'سعرة محروقة' : 'KCAL BURNT', 'ds-hot') +
    statTile('fa-stopwatch', totalMinFormatted, ar ? 'دقيقة نشاط' : 'MINUTES ACTIVE', 'ds-min') +
    statTile('fa-dumbbell', daySessions.length, ar ? 'تمارين' : 'WORKOUTS', '') +
    statTile('fa-utensils', dayMeals.length, ar ? 'وجبات' : 'MEALS EATEN', 'ds-meal');

   
  const SPORT_ICON_MAP = { 'Daily Exercise': 'fa-dumbbell', 'Running': 'fa-person-running', 'Cycling': 'fa-person-biking', 'Swimming': 'fa-person-swimming', 'Walking': 'fa-person-walking', 'Yoga': 'fa-spa', 'Boxing': 'fa-hand-fist', 'Football': 'fa-futbol', 'Basketball': 'fa-basketball', 'HIIT': 'fa-bolt', 'Marathon': 'fa-person-running', 'Gym Workout': 'fa-dumbbell' };
  let sessHtml = '';
  if (daySessions.length) {
    sessHtml = daySessions.map(s => {
      const ic = SPORT_ICON_MAP[s.sport] || 'fa-medal';
      const kcal = Math.round(s.calories || kcalForSession(s) || 0);
      let dur = Number(s.duration) || 0;
      if (s.sport === 'Daily Exercise' && typeof getWorkoutDuration === 'function' && s.note) {
        const dSec = getWorkoutDuration(s.note);
        if (dSec) dur = Math.round((dSec / 60) * 10) / 10;
      }
      const durText = (dur < 1) ? (ar ? '<1 دقيقة' : '<1 minute') : (Math.round(dur) + ' ' + (ar ? 'د' : 'min'));
      return '<div class="ds-row">' +
        '<span class="ds-row-ico"><i class="fa-solid ' + ic + '"></i></span>' +
        '<div class="ds-row-main"><b>' + escapeHtml(getSportName(SPORTS.find(x => x.name === s.sport)) || s.sport) + '</b>' +
        (s.note ? '<small class="ds-note"><i class="fa-solid fa-note-sticky"></i> ' + escapeHtml(s.note) + '</small>' : '') + '</div>' +
        '<div class="ds-row-nums">' +
          '<span><i class="fa-regular fa-clock"></i> ' + durText + '</span>' +
          (kcal ? '<span class="ds-hot-txt"><i class="fa-solid fa-fire"></i> ' + kcal + ' ' + (ar ? 'سعرة' : 'kcal') + '</span>' : '') +
          (s.intensity ? '<span>' + escapeHtml(s.intensity) + '</span>' : '') +
        '</div></div>';
    }).join('');
  } else {
    sessHtml = '<p class="ds-empty">' + (ar ? 'لا توجد تمارين في هذا اليوم.' : 'No workouts logged on this day.') + '</p>';
  }

   
  let mealsHtml = '';
  if (dayMeals.length) {
    mealsHtml = dayMeals.map(m => {
      const mTypeRaw = String(m.mealType || '');
      const mTypeLabel = (mTypeRaw === 'ai-meal') ? (ar ? 'الوجبات الموصى بها' : 'Recommended Meals') : (mTypeRaw ? mTypeRaw.replace(/-/g, ' ') : '');
      return '<div class="ds-row">' +
        '<span class="ds-row-ico ds-ico-meal"><i class="fa-solid fa-bowl-food"></i></span>' +
        '<div class="ds-row-main"><b>' + escapeHtml(m.name || 'Meal') + '</b>' +
        (mTypeLabel ? '<small>' + escapeHtml(mTypeLabel) + '</small>' : '') + '</div>' +
        '<div class="ds-row-nums">' +
          '<span class="ds-hot-txt"><i class="fa-solid fa-fire"></i> ' + (Number(m.kcal) || 0) + ' ' + (ar ? 'سعرة' : 'kcal') + '</span>' +
          (m.protein ? '<span>P ' + m.protein + 'g</span>' : '') +
          (m.carbs ? '<span>C ' + m.carbs + 'g</span>' : '') +
          (m.fat ? '<span>F ' + m.fat + 'g</span>' : '') +
        '</div></div>';
    }).join('');
  } else {
    mealsHtml = '<p class="ds-empty">' + (ar ? 'لا توجد وجبات مسجلة في هذا اليوم.' : 'No meals logged on this day.') + '</p>';
  }

   
  let modal = document.getElementById('day-summary-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'day-summary-modal';
    modal.className = 'modal-overlay';
    modal.style.zIndex = '10003';
    modal.innerHTML = '<div class="modal-content day-summary-content"><button class="modal-close" onclick="closeModal(\'day-summary-modal\')"></button><div id="day-summary-body"></div></div>';
    document.body.appendChild(modal);
  }
  document.getElementById('day-summary-body').innerHTML =
    '<div class="ds-head"><h3><i class="fa-solid fa-calendar-day"></i> ' + escapeHtml(dateLabel) + ' ' + todayBadge + '</h3></div>' +
    '<div class="ds-stats-grid">' + statsHtml + '</div>' +
    '<h4 class="ds-sub"><i class="fa-solid fa-dumbbell"></i> ' + (ar ? 'التمارين' : 'WORKOUTS') + ' <span>(' + daySessions.length + ')</span></h4>' +
    '<div class="ds-list">' + sessHtml + '</div>' +
    '<h4 class="ds-sub"><i class="fa-solid fa-utensils"></i> ' + (ar ? 'الوجبات' : 'MEALS') + ' <span>(' + dayMeals.length + (mealsKcal ? ' · ' + mealsKcal + ' ' + (ar ? 'سعرة' : 'kcal') : '') + ')</span></h4>' +
    '<div class="ds-list">' + mealsHtml + '</div>';
  modal.onclick = function(e) { if (e.target === modal) closeModal('day-summary-modal'); };
  openModal('day-summary-modal');
  setTimeout(applyTranslations, 0);
}

function fitSportCardLabels() {
  var labels = document.querySelectorAll('#sports-grid .sport-card b, #sport-search-grid .sport-card b');
  var pending = [];
  for (var i = 0; i < labels.length; i++) {
    var el = labels[i];
    try {
      if (!el.offsetWidth) continue;
      if (el.style.fontSize) el.style.removeProperty('font-size');
      pending.push(el);
    } catch(e) {}
  }
  setTimeout(function () {
    var meas = null;
    for (var j = 0; j < pending.length; j++) {
      var el = pending[j];
      try {
        if (!el.offsetWidth) continue;
        var card = el.closest('.sport-card') || el.parentElement;
        if (!card || !card.offsetWidth) continue;
        var ccs = window.getComputedStyle(card);
        var avail = card.clientWidth - parseFloat(ccs.paddingLeft) - parseFloat(ccs.paddingRight) - 4;
        if (avail < 10) continue;
        var cs = window.getComputedStyle(el);
        var base = parseFloat(cs.fontSize);
        if (!base || base < 5) continue;
        if (!meas) meas = document.createElement('canvas').getContext('2d');
        meas.font = cs.fontWeight + ' ' + base + 'px ' + cs.fontFamily;
        var words = (el.textContent || '').trim().split(/\s+/);
        var w = 0;
        for (var k = 0; k < words.length; k++) { var ww = meas.measureText(words[k]).width; if (ww > w) w = ww; }
        if (!w || w <= avail) continue;
        var fit = Math.floor((avail / w) * base * 2) / 2;
        if (fit < 12) fit = 12;
        if (fit > base) fit = base;
        el.style.setProperty('font-size', fit + 'px', 'important');
      } catch(e) {}
    }
  }, 0);
}

function renderSports() {
  const limit = store.sportsShown;
  const sortedSports = [...SPORTS].sort((a, b) => {
    const aRec = store.recommendedSports.includes(a.name) ? 0 : 1;
    const bRec = store.recommendedSports.includes(b.name) ? 0 : 1;
    return aRec - bRec;
  });
  let html = sortedSports.slice(0, limit).map((s, i) => `
    <div class="sport-card ${store.recommendedSports.includes(s.name) ? 'recommended' : ''}" id="sport-${i}" onclick="showWorkout('${s.name}')">
       ${store.recommendedSports.includes(s.name) ? `<span class="rec-badge" data-ar="موصى به">Recommended</span>` : ''}
       <button class="info-btn" onclick="event.stopPropagation(); showSportInfo('${s.name}')" style="top:8px; left:8px; right:auto;"><i class="fa-solid fa-circle-info"></i></button>
       <span class="s-icon"><i class="fa-solid ${s.icon}"></i></span><b>${getSportName(s)}</b>
     </div>`).join('');
  html += `<button class="see-more-btn" onclick="openSportSearch()"><i class="fa-solid fa-magnifying-glass"></i> <span data-ar="استكشف جميع الرياضات">Explore All Sports</span></button>`;
  document.getElementById('sports-grid').innerHTML = html;
  setTimeout(fitSportCardLabels, 0);
   
   
   
   
  if (!store.defaultSport) {
    const wd = document.getElementById('workout-detail');
    if (wd) wd.classList.add('hidden');
  }
   
   
  try { renderMusicPanel(); } catch(e) {}
   
   
   
  try { if (typeof renderTracker === 'function') renderTracker(); } catch(e) {}
  
  if (store.defaultSport) {
     
     
     
    const defaultSportName = store.defaultSport;
    store.defaultSport = null;
    setTimeout(() => showWorkout(defaultSportName), 100);
  }
}
function openSportSearch() {
  document.getElementById('sport-search-input').value = '';
  renderSportSearchList();
  openModal('sport-search-modal');
  setTimeout(function () { try { fitSportCardLabels(); } catch(e) {} }, 80);

  try { const sc = document.getElementById('sport-search-scroll'); if (sc) sc.scrollTop = 0; } catch(e) {}
}
function renderSportSearchList() {
  const query = document.getElementById('sport-search-input').value.toLowerCase();
  const filtered = SPORTS.filter(s => getSportName(s).toLowerCase().includes(query));
  document.getElementById('sport-search-grid').innerHTML = filtered.map(s => `
    <div class="sport-card" onclick="closeModal('sport-search-modal'); showWorkout('${s.name}')">
       <button class="info-btn" onclick="event.stopPropagation(); showSportInfo('${s.name}')" style="top:8px; left:8px; right:auto;"><i class="fa-solid fa-circle-info"></i></button>
       <span class="s-icon"><i class="fa-solid ${s.icon}"></i></span><b>${getSportName(s)}</b>
    </div>
  `).join('') || `<p>No sports found.</p>`;
  setTimeout(fitSportCardLabels, 0);
}
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 

const EXTRA_EQUIP = {
  'Football': ['Shin Guards', 'Training Cones', 'Ball Pump'],
  'Basketball': ['Basketball Shoes', 'Ankle Brace', 'Training Cones'],
  'Tennis': ['Overgrip Tape', 'Wristbands', 'Tennis Bag'],
  'Swimming': ['Swim Cap', 'Kickboard', 'Pull Buoy'],
  'Running': ['Running Shorts', 'Hydration Belt', 'Reflective Vest'],
  'Cycling': ['Cycling Shorts', 'Bike Lights', 'Water Bottle Cage'],
  'Boxing': ['Mouthguard', 'Punching Bag', 'Hand Wraps'],
  'Volleyball': ['Knee Pads', 'Ball Pump', 'Ankle Brace'],
  'Golf': ['Golf Glove', 'Tees', 'Golf Bag'],
  'Cricket': ['Leg Pads', 'Batting Helmet', 'Batting Gloves'],
  'Badminton': ['Overgrip', 'Wristband', 'Racket Bag'],
  'Table Tennis': ['Racket Case', 'Edge Tape', 'Table Tennis Shoes'],
  'Martial Arts': ['Belt', 'Mouthguard', 'Punching Bag'],
  'Rowing': ['Rowing Gloves', 'Water Bottle', 'Padded Shorts'],
  'Rugby': ['Shoulder Pads', 'Headguard', 'Mouthguard'],
  'Gymnastics': ['Chalk', 'Wrist Guards', 'Grip Bag'],
  'Hiking': ['Trekking Poles', 'Water Bottle', 'First Aid Kit'],
  'Surfing': ['Leash', 'Wax', 'Board Bag'],
  'Skateboarding': ['Knee Pads', 'Elbow Pads', 'Wrist Guards'],
  'Baseball': ['Batting Helmet', 'Batting Gloves', 'Catcher Mitt'],
  'Ice Hockey': ['Hockey Helmet', 'Pucks', 'Hockey Bag'],
  'Skiing': ['Ski Goggles', 'Helmet', 'Ski Bag'],
  'Snowboarding': ['Snowboard Goggles', 'Wrist Guards', 'Helmet'],
  'Archery': ['Arm Guard', 'Finger Tab', 'Quiver'],
  'Fencing': ['Fencing Jacket', 'Fencing Glove', 'Body Cord'],
  'Weightlifting': ['Lifting Belt', 'Chalk', 'Wrist Wraps'],
  'Track & Field': ['Spike Wrench', 'Starting Blocks', 'Throwing Shoes'],
  'Wrestling': ['Wrestling Shoes', 'Headgear', 'Knee Pads'],
  'Climbing': ['Climbing Shoes', 'Chalk Bag', 'Carabiners'],
  'Kayaking': ['Life Jacket', 'Dry Bag', 'Paddle Leash'],
  'Sailing': ['Life Jacket', 'Sailing Gloves', 'Dry Bag'],
  'Polo': ['Polo Helmet', 'Riding Boots', 'Riding Gloves'],
  'Handball': ['Handball Shoes', 'Resin', 'Knee Pads'],
  'Squash': ['Squash Goggles', 'Wristband', 'Overgrip'],
  'Diving': ['Diving Mask', 'Snorkel', 'Fins'],
  'General Fitness': ['Resistance Band', 'Yoga Mat', 'Water Bottle'],
  'Parkour': ['Parkour Shoes', 'Grip Gloves', 'Knee Pads'],
  'Triathlon': ['Tri Suit', 'Swim Cap', 'Energy Gels'],
  'Equestrian': ['Riding Helmet', 'Riding Boots', 'Riding Gloves'],
  'Netball': ['Netball Shoes', 'Knee Pads', 'Bib'],
  'Lacrosse': ['Lacrosse Helmet', 'Shoulder Pads', 'Arm Pads'],
  'Ultimate Frisbee': ['Cleats', 'Water Bottle', 'Training Cones'],
  'Water Polo': ['Swim Cap', 'Mouthguard', 'Ear Guards'],
  'Synchronized Swimming': ['Nose Clip', 'Swim Cap', 'Gel'],
  'Rafting': ['Life Jacket', 'Helmet', 'Dry Bag'],
  'Canoeing': ['Life Jacket', 'Dry Bag', 'Paddle Leash'],
  'Bobsleigh': ['Sled Helmet', 'Sled Shoes', 'Winter Gloves'],
  'Curling': ['Curling Broom', 'Curling Slider', 'Gloves'],
  'Speed Skating': ['Skin Suit', 'Helmet', 'Goggles'],
  'Sledding': ['Sled Helmet', 'Winter Gloves', 'Knee Pads'],
  'Judo': ['Judo Belt', 'Mouthguard', 'Knee Pads'],
  'Karate': ['Karate Belt', 'Mouthguard', 'Chest Guard'],
  'Taekwondo': ['Taekwondo Belt', 'Chest Guard', 'Shin Guards'],
  'Kickboxing': ['Shin Guards', 'Mouthguard', 'Punching Bag'],
  'Muay Thai': ['Muay Thai Shorts', 'Shin Guards', 'Mouthguard'],
  'Jiu Jitsu': ['Belt', 'Rash Guard', 'Mouthguard'],
  'Sprinting': ['Spike Wrench', 'Starting Blocks', 'Sprint Spikes'],
  'Marathon': ['Energy Gels', 'Hydration Belt', 'Anti-Chafe Balm'],
  'Hurdles': ['Spike Wrench', 'Starting Blocks', 'Sprint Spikes'],
  'Long Jump': ['Spike Wrench', 'Jumping Shoes', 'Chalk'],
  'High Jump': ['Spike Wrench', 'Jumping Shoes', 'Landing Mat'],
  'Pole Vault': ['Spike Wrench', 'Vaulting Pole Grip', 'Landing Mat'],
  'Shot Put': ['Shot Put Shoes', 'Wrist Wrap', 'Chalk'],
  'Discus': ['Discus Shoes', 'Wrist Wrap', 'Throwing Towel'],
  'Javelin': ['Javelin Shoes', 'Elbow Sleeve', 'Throwing Towel'],
  'Road Cycling': ['Cycling Gloves', 'Bike Lights', 'Saddle Bag'],
  'Mountain Biking': ['MTB Gloves', 'Knee Pads', 'Hydration Pack'],
  'BMX': ['BMX Helmet', 'Knee Pads', 'Elbow Pads'],
  'Track Cycling': ['Cycling Gloves', 'Chain Lube', 'Spare Wheels'],
  'Indoor Cycling': ['Cycling Shoes', 'Towel', 'Water Bottle'],
  'Mountaineering': ['Climbing Harness', 'Carabiners', 'Headlamp'],
  'Orienteering': ['Whistle', 'Map Case', 'Compass'],
  'Roller Skating': ['Knee Pads', 'Wrist Guards', 'Helmet'],
  'Crossfit': ['Wrist Wraps', 'Knee Sleeves', 'Jump Rope'],
  'Calisthenics': ['Wrist Wraps', 'Chalk', 'Resistance Band'],
  'Pilates': ['Resistance Band', 'Pilates Ring', 'Foam Roller'],
  'Yoga': ['Yoga Block', 'Yoga Strap', 'Bolster'],
  'Stretching': ['Foam Roller', 'Resistance Band', 'Yoga Strap'],
  'Bootcamp': ['Water Bottle', 'Towel', 'Resistance Band'],
  'Ballet': ['Ballet Tights', 'Ballet Skirt', 'Hair Pins'],
  'Hip Hop': ['Dance Sneakers', 'Knee Pads', 'Water Bottle'],
  'Zumba': ['Dance Shoes', 'Sweatband', 'Water Bottle'],
  'Ballroom': ['Dance Shoes', 'Shoe Brush', 'Dance Bag'],
  'Salsa': ['Dance Shoes', 'Shoe Brush', 'Dance Bag'],
  'Contemporary': ['Dance Shoes', 'Knee Pads', 'Water Bottle'],
  'Jazz': ['Jazz Shoes', 'Hair Pins', 'Water Bottle'],
  'Breakdance': ['Knee Pads', 'Beanie', 'Handkerchief'],
  'Tap Dance': ['Tap Shoe Brush', 'Shoe Bag', 'Water Bottle'],
  'Darts': ['Dart Case', 'Flight Punch', 'Tip Sharpener'],
  'Billiards': ['Chalk', 'Cue Case', 'Bridge Stick'],
  'Bowling': ['Wrist Brace', 'Bowling Towel', 'Shoe Covers'],
  'Shooting': ['Shooting Glasses', 'Ear Muffs', 'Shooting Mat'],
  'Show Jumping': ['Riding Helmet', 'Riding Boots', 'Riding Gloves'],
  'Dressage': ['Riding Helmet', 'Riding Boots', 'Riding Crop'],
  'Horse Racing': ['Riding Helmet', 'Riding Boots', 'Riding Crop'],
  'Cheerleading': ['Hair Bow', 'Mouthguard', 'Practice Mat'],
  'Trampolining': ['Trampoline Socks', 'Chalk', 'Grip Bag'],
  'Decathlon': ['Spike Wrench', 'Starting Blocks', 'Energy Gels'],
  'Floorball': ['Floorball Shoes', 'Eye Guard', 'Shin Guards'],
  'Racquetball': ['Overgrip', 'Wristband', 'Racquetball Goggles'],
  'Paddle Tennis': ['Overgrip', 'Wristband', 'Paddle Bag'],
  'Kite Surfing': ['Harness', 'Wetsuit', 'Kite Pump'],
  'Wind Surfing': ['Harness', 'Wetsuit', 'Mast Extension']
};

 
 
 
 
const FIELD_REQUIREMENTS = ['Court', 'Field', 'Track', 'Pool', 'Beach', 'Road', 'Rink', 'Ice', 'Snow', 'Wall', 'Studio', 'Park', 'Course', 'Range', 'Horse', 'Stones'];

 
const EQUIP_AR_NAMES = {
  'Cleats': 'الأحذية المسننة', 'Shoes': 'حذاء', 'Basketball Shoes': 'حذاء كرة السلة',
  'Running Shorts': 'شورت جري', 'Sled Shoes': 'أحذية الزلاجة',
  'Cycling Shoes': 'حذاء ركوب الدراجات', 'Dance Sneakers': 'أحذية رقص رياضية',
  'Dance Shoes': 'حذاء رقص', 'Jazz Shoes': 'حذاء الجاز', 'Tap Shoes': 'حذاء التاب',
  'Bowling Shoes': 'حذاء البولينج', 'Boots': 'أحذية طويلة', 'Riding Boots': 'أحذية الفروسية',
  'Wrestling Shoes': 'حذاء المصارعة', 'Handball Shoes': 'حذاء كرة اليد',
  'Floorball Shoes': 'حذاء الفلوربول', 'Table Tennis Shoes': 'حذاء تنس الطاولة',
  'Parkour Shoes': 'حذاء الباركور', 'Jumping Shoes': 'حذاء الوثب',
  'Shot Put Shoes': 'حذاء دفع الجلة', 'Discus Shoes': 'حذاء رمي القرص',
  'Javelin Shoes': 'حذاء رمي الرمح', 'Hurdle Shoes': 'حذاء الحواجز',
  'Throwing Shoes': 'حذاء الرمي', 'Sprint Spikes': 'مسامير العدو',
  'Spikes': 'مسامير', 'Skates': 'أحذية التزلج', 'Tap Shoe Brush': 'فرشاة حذاء التاب',
  'Helmet': 'خوذة', 'Polo Helmet': 'خوذة البولو', 'Riding Helmet': 'خوذة الفروسية',
  'Hockey Helmet': 'خوذة الهوكي', 'BMX Helmet': 'خوذة بي إم إكس',
  'Sled Helmet': 'خوذة الزلاجة', 'Lacrosse Helmet': 'خوذة اللاكروس',
  'Batting Helmet': 'خوذة الضرب',
  'Gloves': 'قفازات', 'Wraps': 'لفافات', 'Hand Wraps': 'لفافات اليد',
  'Cycling Gloves': 'قفازات ركوب الدراجات', 'MTB Gloves': 'قفازات دراجات الجبال',
  'Sailing Gloves': 'قفازات الإبحار', 'Riding Gloves': 'قفازات الفروسية',
  'Fencing Glove': 'قفاز المبارزة', 'Grip Gloves': 'قفازات القبضة',
  'Winter Gloves': 'قفازات شتوية', 'Golf Glove': 'قفاز الجولف',
  'Batting Gloves': 'قفازات الضرب', 'Rowing Gloves': 'قفازات التجديف',
  'Goalkeeper Gloves': 'قفازات حارس المرمى',
  'Wrist Wraps': 'لفافات المعصم', 'Wrist Guards': 'واقيات المعصم',
  'Wristbands': 'أساور المعصم', 'Wristband': 'سوار المعصم',
  'Wrist Brace': 'دعامة المعصم', 'Wrist Wrap': 'لفافة المعصم',
  'Elbow Pads': 'واقيات الكوع', 'Knee Pads': 'واقيات الركبة',
  'Knee Sleeves': 'أكمام الركبة', 'Knee Guards': 'واقيات الركبة',
  'Ankle Brace': 'دعامة الكاحل', 'Shin Guards': 'واقيات الساق',
  'Arm Pads': 'واقيات الذراع', 'Arm Guard': 'واقي الذراع',
  'Mouthguard': 'واقي الفم', 'Headguard': 'واقي الرأس',
  'Chest Guard': 'واقي الصدر', 'Ear Guards': 'واقيات الأذن',
  'Eye Guard': 'واقي العين', 'Squash Goggles': 'نظارات الإسكواش',
  'Racquetball Goggles': 'نظارات الراكيت بول', 'Ski Goggles': 'نظارات التزلج',
  'Snowboard Goggles': 'نظارات التزلج على الثلج', 'Goggles': 'نظارات',
  'Shooting Glasses': 'نظارات الرماية', 'Ear Muffs': 'واقيات الأذن',
  'Ear protection': 'واقي الأذن', 'Mask': 'قناع',
  'Swim Cap': 'قبعة السباحة', 'Swimsuit': 'شورت سباحة', 'Swim Trunks': 'شورت سباحة',
  'Kickboard': 'لوح الركل', 'Pull Buoy': 'عوامة السحب',
  'Fins': 'زعانف', 'Snorkel': 'أنبوب التنفس', 'Diving Mask': 'قناع الغوص',
  'Nose Clip': 'مشبك الأنف', 'Gel': 'جل', 'Caps': 'قبعات',
  'Ball': 'كرة', 'Balls': 'كرات', 'Tennis Balls (Can)': 'كرات التنس (علبة)',
  'Shuttlecock': 'الريشة', 'Frisbee': 'الفريسبي', 'Pucks': 'أقراص الهوكي',
  'Discus': 'القرص', 'Javelin': 'الرمح', 'Shot': 'الجلة', 'Crossbar': 'العارضة',
  'Racket': 'مضرب', 'Paddle': 'مضرب', 'Stick': 'عصا',
  'Overgrip': 'مقبض إضافي', 'Overgrip Tape': 'شريط المقبض الإضافي',
  'Edge Tape': 'شريط الحافة', 'Racket Case': 'حالة المضرب',
  'Racket Grip': 'مقبض المضرب', 'Racket Bag': 'حقيبة المضرب',
  'Paddle Bag': 'حقيبة المضرب', 'Tennis Bag': 'حقيبة التنس',
  'Cue': 'عصا البلياردو', 'Bridge Stick': 'عصا الجسر', 'Cue Case': 'حالة عصا البلياردو',
  'Clubs': 'عصي الجولف', 'Bat': 'مضرب', 'Mallet': 'مطرقة البولو',
  'Board': 'لوح', 'Surfboard': 'لوح ركوب الأمواج', 'Snowboard': 'لوح التزلج',
  'BMX Bike': 'دراجة بي إم إكس', 'Road Bike': 'دراجة الطريق', 'MTB': 'دراجة الجبال',
  'Track Bike': 'دراجة المضمار', 'Stationary Bike': 'دراجة ثابتة', 'Bike': 'دراجة',
  'Kayak': 'كاياك', 'Canoe': 'كانو', 'Raft': 'قارب مطاطي', 'Boat': 'قارب',
  'Oars': 'مجاديف', 'Paddle': 'مجداف', 'Paddle Leash': 'حبل المجداف',
  'Sled': 'زلاجة', 'Trampoline': 'ترامبولين', 'Kite': 'طائرة ورقية',
  'Sail': 'شراع', 'Harness': 'حزام التعليق', 'Mast Extension': 'تمديد الصاري',
  'Kite Pump': 'مضخة الطائرة الورقية',
  'Barbell': 'بار حديد', 'Plates': 'أوزان', 'Bar': 'بار',
  'Jump Rope': 'حبل القفز', 'Resistance Band': 'شريط المقاومة',
  'Foam Roller': 'أسطوانة الإسفنج', 'Yoga Mat': 'سجادة اليوغا',
  'Yoga Block': 'مكعب اليوغا', 'Yoga Strap': 'حزام اليوغا', 'Bolster': 'وسادة اليوغا',
  'Pilates Ring': 'حلقة البيلاتس', 'Mat': 'سجادة', 'Towel': 'منشفة',
  'Water Bottle': 'زجاجة ماء', 'Water Bottle Cage': 'حامل الزجاجة',
  'Hydration Belt': 'حزام الترطيب', 'Hydration Pack': 'حقيبة الترطيب',
  'Energy Gels': 'أكياس الطاقة', 'Anti-Chafe Balm': 'بلسم منع الاحتكاك',
  'Reflective Vest': 'سترة عاكسة', 'Saddle Bag': 'حقيبة السرج',
  'Bike Lights': 'أضواء الدراجة', 'Chain Lube': 'زيت السلسلة',
  'Spare Wheels': 'عجلات احتياطية',
  'Climbing Shoes': 'أحذية التسلق', 'Chalk Bag': 'حقيبة الطباشير',
  'Carabiners': 'كارابينات', 'Climbing Harness': 'حزام التسلق',
  'Crampons': 'مسامير التسلق', 'Ropes': 'حبال', 'Headlamp': 'مصباح الرأس',
  'Bow': 'قوس', 'Arrows': 'سهام', 'Quiver': 'كنانة الأسهم',
  'Finger Tab': 'وسادة الإصبع', 'Rifle': 'بندقية', 'Shooting Mat': 'سجادة الرماية',
  'Foil': 'سيف المبارزة', 'Fencing Jacket': 'سترة المبارزة', 'Body Cord': 'سلك الجسم',
  'Gi': 'بدلة الفنون القتالية', 'Belt': 'حزام', 'Judo Belt': 'حزام الجودو',
  'Karate Belt': 'حزام الكاراتيه', 'Taekwondo Belt': 'حزام التايكوندو',
  'Punching Bag': 'كيس الملاكمة', 'Muay Thai Shorts': 'شورت المواي تاي',
  'Rash Guard': 'قميص الطفح',
  'Tees': 'حوامل الكرة', 'Golf Bag': 'حقيبة الجولف',
  'Leg Pads': 'واقيات الساق',
  'Riding Crop': 'سوط الفروسية', 'Polo Knee Guards': 'واقيات ركبة البولو',
  'Backpack': 'حقيبة ظهر', 'Trekking Poles': 'عصي المشي',
  'First Aid Kit': 'حقيبة إسعافات', 'Map': 'خريطة', 'Compass': 'بوصلة',
  'Whistle': 'صفارة', 'Map Case': 'حالة الخريطة',
  'Skin Suit': 'بدلة الجلد', 'Ski Bag': 'حقيبة التزلج',
  'Wax': 'شمع', 'Leash': 'حبل الأمان', 'Board Bag': 'حقيبة اللوح',
  'Wetsuit': 'بدلة الغوص',
  'Tri Suit': 'بدلة التراثلون',
  'Resin': 'الراتنج', 'Bib': 'الزق',
  'Bowling Towel': 'منشفة البولينج', 'Shoe Covers': 'أغطية الأحذية',
  'Curling Broom': 'مكنسة الكيرلنج', 'Curling Slider': 'مزلقة الكيرلنج',
  'Hair Bow': 'ربطة الشعر', 'Practice Mat': 'سجادة التدريب',
  'Trampoline Socks': 'جوارب الترامبولين',
  'Ballet Tights': 'جوارب الباليه', 'Ballet Skirt': 'تنورة الباليه',
  'Hair Pins': 'دبابيس الشعر', 'Beanie': 'قبعة', 'Handkerchief': 'منديل',
  'Sweatband': 'عصابة العرق', 'Dance Bag': 'حقيبة الرقص',
  'Dart Case': 'حالة السهام', 'Flight Punch': 'مثقاب الريشة',
  'Tip Sharpener': 'مبرد السن',
  'Chalk': 'طباشير',
  'Throwing Towel': 'منشفة الرمي', 'Elbow Sleeve': 'كُم الكوع',
  'Vaulting Pole Grip': 'مقبض زانة القفز', 'Landing Mat': 'سجادة الهبوط',
  'Starting Blocks': 'كتل البداية', 'Spike Wrench': 'مفتاح المسامير',
  'Life Jacket': 'سترة النجاة', 'Dry Bag': 'حقيبة جافة',
  'Shoulder Pads': 'واقيات الكتف',
  'Training Cones': 'مخروطات التدريب', 'Ball Pump': 'مضخة الكرة',
  'Lifting Belt': 'حزام رفع الأثقال',
  'Grip Bag': 'حقيبة القبضة',
  'Hockey Bag': 'حقيبة الهوكي',
  'Various': 'متنوع', 'None': 'لا شيء',
  'Headgear': 'واقي الرأس',
  'Shoe Brush': 'فرشاة الأحذية', 'Shoe Bag': 'حقيبة الأحذية',
  'Netball Shoes': 'حذاء كرة الشبكة',
  'Padded Shorts': 'شورت مبطن',
  'Catcher Mitt': 'قفاز الاستقبال',
  'Pole': 'زانة'
};

 
 
 
 
 
function getSportEquip(sport) {
  if (!sport) return [];
  const base = (sport.equip || []).filter(function(e) { return e && e !== 'None' && e !== 'none'; });
  const extra = EXTRA_EQUIP[sport.name] || [];
  const all = base.concat(extra);
  return all
    .filter(function(e) { return FIELD_REQUIREMENTS.indexOf(e) === -1; })
    .filter(function(v, i, a) { return a.indexOf(v) === i; });
}

 
function getEquipName(equip) {
  if (!equip) return '';
  if (store.lang === 'ar') return EQUIP_AR_NAMES[equip] || equip;
  return equip;
}

 
 
 
 
 
 
 
 
function buyEquipment(sportName, equipName) {
  var q = String(equipName || '');
   
   
   
   
   
   
  if (/swimsuit|bikini|swim\s*wear|swimwear|swim\s*suit|trunks?|swim\s*shorts?|speedo/i.test(q)) {
    const url = 'https://www.amazon.eg/s?k=' + encodeURIComponent("Men's Swim Trunks") + '&s=price-asc-rank';
    const a = document.createElement('a');
    a.href = url; a.target = '_blank'; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    return;
  }
   
  if (/tri\s*suit|skin\s*suit/i.test(q)) q = "Men's " + q;
  const query = q + ' for ' + sportName;
  const url = 'https://www.amazon.eg/s?k=' + encodeURIComponent(query) + '&s=price-asc-rank';
  const a = document.createElement('a');
  a.href = url;
  a.target = '_blank';
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

function showSportInfo(name) {
  const s = SPORTS.find(x=>x.name===name);
  if (!s) return;
  document.getElementById('sport-modal-title').textContent = getSportName(s);
  const equips = getSportEquip(s);
  const buyBtnText = (store.lang === 'ar') ? 'شراء' : 'Buy';
  const noEquipText = (store.lang === 'ar') ? 'لا توجد معدات مطلوبة' : 'No equipment required';
  const equipHtml = equips.length
    ? equips.map(function(e) {
        const safeE = e.replace(/'/g, "\\'");
        const safeName = s.name.replace(/'/g, "\\'");
        return '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;background:var(--bg);border-radius:10px;margin-bottom:8px;flex-wrap:nowrap;">' +
          '<span style="display:flex;align-items:center;gap:8px;font-size:.92rem;font-weight:600;min-width:0;flex:1;overflow:visible;">' +
            '<i class="fa-solid fa-circle-check" style="color:var(--green);flex-shrink:0;font-size:1.05rem;line-height:1;overflow:visible;vertical-align:middle;"></i>' +
            '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + getEquipName(e) + '</span>' +
          '</span>' +
          '<button class="btn primary small sport-equip-buy-btn" style="margin:0 !important;padding:8px 14px;font-size:.82rem;font-weight:700;flex-shrink:0;height:38px;min-height:38px;width:auto;display:inline-flex;align-items:center;justify-content:center;align-self:center;" onclick="buyEquipment(\'' + safeName + '\',\'' + safeE + '\')">' +
            '<i class="fa-solid fa-cart-shopping"></i> ' + buyBtnText +
          '</button>' +
        '</div>';
      }).join('')
    : '<p style="color:var(--muted);font-size:.88rem;text-align:center;padding:12px;">' + noEquipText + '</p>';
  document.getElementById('sport-modal-equip').innerHTML = equipHtml;
  document.getElementById('sport-modal-map-btn').onclick = () => { const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name)}+near+me`; const a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); document.body.removeChild(a); };
  openModal('sport-modal');
  const smEl = document.getElementById('sport-modal');
  if (smEl) {
    const sc = smEl.querySelector('.modal-content');
    if (sc) sc.scrollTop = 0;
  }
  setTimeout(applyTranslations, 0);
}
function isSportDrillCompletedToday(sportName, drillName) {
  try {
    const user = currentUser();
    if (!user || !Array.isArray(user.sessions)) return false;
    const today = localDateStr();
    const cleanSport = String(sportName || '').trim().toLowerCase();
    const cleanDrill = String(drillName || '').trim().toLowerCase();
    return user.sessions.some(function(sess) {
      if (!sess) return false;
      const d = (sess.date || '').slice(0, 10);
      if (d !== today || !sess.isSportDrill || !sess.completedToLimit) return false;
      const sSport = String(sess.sport || '').trim().toLowerCase();
      const sNote = String(sess.note || '').trim().toLowerCase();
      return sSport === cleanSport && sNote === cleanDrill;
    });
  } catch (e) { return false; }
}

function startSportDrill(sportName, drillName, intensity) {
  try {
    const user = currentUser();
    if (!user) { alert(store.lang === 'ar' ? 'يرجى تسجيل الدخول أولاً' : 'Sign in required.'); return; }
    const met = SESSION_SPORT_MET[sportName] || 6.0;
    const weightKg = (user.profile && user.profile.weight) ? Number(user.profile.weight) : 70;
    const durationMins = 5;
    const cals = Math.max(15, Math.round(kcalForSpan(met, intensity || 'Moderate', weightKg, durationMins * 60)));

    if (typeof startRecoveryActivityTracker === 'function') {
      const started = startRecoveryActivityTracker({
        title: drillName + ' (' + sportName + ')',
        sport: sportName,
        drill: drillName,
        durationMinutes: durationMins,
        calories: cals,
        blocks: [{ name: drillName, mins: durationMins }],
        onComplete: function(res) {
          const finalMins = (res && res.durationMinutes) || durationMins;
          const finalCals = (res && res.calories) || cals;
          logSportDrillSession(sportName, drillName, intensity, finalMins, finalCals);
        }
      });
      if (started) {
        toast(store.lang === 'ar' ? 'بدأ تمرين الرياضة! انقر على إيقاف وتسجيل لحفظ تقدمك في أي وقت.' : 'Sport drill started! Tap Stop & Log anytime to record your progress.', 'info');
        return;
      }
    }
    // Fallback: force open live session
    startLiveSession(sportName);
  } catch (e) {
    console.error('startSportDrill error:', e);
    try { startLiveSession(sportName); } catch (_) {}
  }
}

function logSportDrillSession(sportName, drillName, intensity, durationMins, cals) {
  const user = currentUser();
  if (!user) return;
  if (!user.sessions) user.sessions = [];
  if (!Array.isArray(user.history)) user.history = [];
  const today = localDateStr();
  user.sessions.push({
    sport: sportName,
    date: today,
    duration: durationMins,
    calories: cals,
    intensity: intensity || 'Moderate',
    note: drillName,
    isSportDrill: true,
    completedToLimit: true
  });
  user.history.unshift({
    id: 'drill_' + Date.now(),
    date: today,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    type: 'workout_logger',
    exercise: drillName + ' (' + sportName + ')',
    sets: 1,
    reps: durationMins + ' min',
    weightUsed: 0,
    intensity: intensity || 'Moderate',
    cals: cals,
    location: 'Gym'
  });
  if (user.todayCaloriesDate === today) {
    user.todayCalories = (user.todayCalories || 0) + cals;
  } else {
    user.todayCalories = cals;
    user.todayCaloriesDate = today;
  }
  if (!user.tracker || typeof user.tracker !== 'object') user.tracker = {};
  user.tracker.calories = (parseFloat(user.tracker.calories) || 0) + cals;
  user.tracker.minutes = (parseFloat(user.tracker.minutes) || 0) + durationMins;
  user.tracker.date = today;
  saveUser(store.session, user);
  try { renderHome(); renderTracker(); renderActivityRings(); } catch (e) {}
  try { if (typeof renderWorkoutLoggerHistory === 'function') renderWorkoutLoggerHistory(); } catch (e) {}
  try { if (window.VoltaFeatures && VoltaFeatures.renderStreaksTab) VoltaFeatures.renderStreaksTab(); } catch (e) {}
  try { if (window.VoltaFeatures && VoltaFeatures.renderWorkoutHistory) VoltaFeatures.renderWorkoutHistory(); } catch (e) {}
  try { if (typeof checkDailyGoalReached === 'function') checkDailyGoalReached(); } catch (e) {}
  try { if (window.VoltaSounds) VoltaSounds.play('success'); } catch (e) {}
  toast((store.lang === 'ar' ? 'تم حفظ تمرين الرياضة — ' : 'Sport drill saved — ') + durationMins + (store.lang === 'ar' ? ' د · ≈' : ' min · ≈') + cals + (store.lang === 'ar' ? ' سعرة' : ' kcal'), 'success');
  const curIntensity = document.getElementById('pre-session-intensity')?.value || 'Moderate';
  if (typeof window.renderWorkoutCardsInline === 'function') {
    window.renderWorkoutCardsInline(curIntensity);
  }
}

function showWorkout(name) {
  const s = SPORTS.find(x => x.name === name);
  if (!s) {
    console.warn('showWorkout: sport not found:', name);
    const d = document.getElementById('workout-detail');
    if (d) d.classList.add('hidden');
    return;
  }
  document.querySelectorAll('.sport-card').forEach(c => c.classList.remove('selected'));
  if (event && event.currentTarget) event.currentTarget.classList.add('selected');
  const d = document.getElementById('workout-detail');
  d.classList.remove('hidden');

  const renderWorkoutCards = (intensity) => {
    const drills = getDrillsForIntensity(s, intensity);
    const ar = (store.lang === 'ar');
    const movesHtml = drills.map((w, idx) => {
      const isDone = isSportDrillCompletedToday(s.name, w);
      const safeSport = s.name.replace(/'/g, "\\'");
      const safeDrill = w.replace(/'/g, "\\'");
      const actionHtml = isDone
        ? '<div style="display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;">' +
            '<span class="vai-ready ok" style="display:inline-flex;align-items:center;gap:4px;font-size:.78rem;font-weight:700;color:var(--green);padding:4px 9px;background:rgba(34,197,94,.12);border-radius:14px;"><i class="fa-solid fa-check"></i> ' + (ar ? 'مكتمل' : 'Completed') + '</span>' +
            '<button type="button" class="vp-cta vp-cta-blue sport-drill-start-btn" style="padding:6px 12px;font-size:.8rem;font-weight:700;border-radius:18px;min-height:34px;width:auto;" onclick="startSportDrill(\'' + safeSport + '\',\'' + safeDrill + '\',\'' + intensity + '\')"><i class="fa-solid fa-rotate-right"></i> ' + (ar ? 'إعادة' : 'Restart') + '</button>' +
          '</div>'
        : '<button type="button" class="vp-cta vp-cta-blue sport-drill-start-btn" style="padding:7px 14px;font-size:.82rem;font-weight:700;border-radius:18px;min-height:36px;width:auto;" onclick="startSportDrill(\'' + safeSport + '\',\'' + safeDrill + '\',\'' + intensity + '\')"><i class="fa-solid fa-play"></i> ' + (ar ? 'ابدأ التمرين' : 'Start Workout') + '</button>';

      return '<div class="vai-recov-move" style="animation-delay:' + (idx * 0.05) + 's;" data-sport-drill="' + idx + '">' +
        '<div class="vai-recov-move-header">' +
          '<span class="vai-recov-move-min">5<small>' + (ar ? 'د' : 'min') + '</small></span>' +
          '<div>' + actionHtml + '</div>' +
        '</div>' +
        '<div class="vai-recov-move-txt"><b>' + w + '</b><span>' + (ar ? 'تمرين تدريب ومهارة رياضية' : 'Sports Agility & Skill Drill') + '</span></div>' +
      '</div>';
    }).join('');

    return '<div class="vai-answers-head" style="margin-bottom:8px;"><i class="fa-solid ' + s.icon + '"></i> ' + (ar ? 'تمارين تدريب ' + getSportName(s) : getSportName(s) + ' TRAINING DRILLS') + ' · 5 ' + (ar ? 'دقيقة لكل تمرين' : 'MIN PER DRILL') + '</div>' +
      '<div class="vai-recov-session">' +
        '<div class="vai-recov-session-title">' + getSportName(s) + ' · ' + (ar ? (intensity === 'Light' ? 'شدة خفيفة' : intensity === 'Intense' ? 'شدة عالية' : 'شدة معتدلة') : intensity + ' Intensity') + '</div>' +
        movesHtml +
        '<div class="vai-recov-session-note"><i class="fa-solid fa-circle-info"></i> ' + (ar ? 'ركز على التوافق الحركي والسرعة والأداء السليم.' : 'Focus on agility, explosive movement, and proper mechanics.') + '</div>' +
      '</div>';
  };
  const intensityLabel = store.lang === 'ar' ? 'الشدة:' : 'Intensity:';
  const lightOpt = store.lang === 'ar' ? 'خفيف' : 'Light';
  const modOpt = store.lang === 'ar' ? 'معتدل' : 'Moderate';
  const intenseOpt = store.lang === 'ar' ? 'شديد' : 'Intense';
  const startBtnText = store.lang === 'ar' ? 'ابدأ جلسة مباشرة' : 'Start Live Session';
  d.innerHTML = `<h3><i class="fa-solid ${s.icon}"></i> ${getSportName(s)}</h3>
    <div style="margin-top: 16px;" id="workout-cards-container">${renderWorkoutCards('Moderate')}</div>
    <div style="display: flex; gap: 10px; flex-wrap: wrap; align-items: center; margin: 16px 0;">
        <label style="margin:0; font-size: .85rem; font-weight: 600; color: var(--muted);">${intensityLabel}</label>
        <select id="pre-session-intensity" style="width: auto; margin: 0; padding: 8px;" onchange="document.getElementById('workout-cards-container').innerHTML = ''; renderWorkoutCardsInline(this.value);">
            <option value="Light">${lightOpt}</option><option value="Moderate" selected>${modOpt}</option><option value="Intense">${intenseOpt}</option>
        </select>
    </div>
    <button class="btn primary fit" onclick="startLiveSession('${s.name}')"><i class="fa-solid fa-play"></i> ${startBtnText}</button>
    <div id="live-session-ui" style="margin-top:16px;"></div>
    <div id="inline-logger" class="hidden inline-logger" style="margin-top:16px;"></div>`;
  window.renderWorkoutCardsInline = function(intensity) { document.getElementById('workout-cards-container').innerHTML = renderWorkoutCards(intensity); }
  d.scrollIntoView({ behavior: 'smooth' });
   
  setTimeout(applyTranslations, 0);
}

 
 
 
 
 

var recoveryActivityTimer = null;
var recoveryActivity = null;
function recoveryClockText(seconds) {
  const safe = Math.max(0, Math.floor(Number(seconds) || 0));
  return String(Math.floor(safe / 60)).padStart(2, '0') + ':' + String(safe % 60).padStart(2, '0');
}
function stopAndLogRecoveryActivity() {
  finishRecoveryActivityTracker(false, true);
}
window.stopAndLogRecoveryActivity = stopAndLogRecoveryActivity;

function startRecoveryActivityTracker(options) {
  options = options || {};
  const durationSeconds = Math.max(60, Math.round((Number(options.durationMinutes) || 0) * 60));
  const overlay = document.getElementById('session-overlay');
  const actions = overlay && overlay.querySelector('.session-actions');
  if (!durationSeconds || !overlay || !actions) return false;
  if (recoveryActivityTimer) clearInterval(recoveryActivityTimer);
  if (sessionTimerInt) clearInterval(sessionTimerInt);
  if (marathonTimerInt) clearInterval(marathonTimerInt);
  recoveryActivity = {
    title: String(options.title || 'Recovery workout'), blocks: Array.isArray(options.blocks) ? options.blocks : [],
    durationSeconds: durationSeconds, calories: Math.max(0, Number(options.calories) || 0),
    startAt: Date.now(), pausedMs: 0, pausedAt: 0, paused: false, finished: false,
    onComplete: typeof options.onComplete === 'function' ? options.onComplete : function () {}
  };
  const nameEl = document.getElementById('session-sport-name');
  const timerEl = document.getElementById('session-timer');
  const caloriesEl = document.getElementById('session-calories');
  const distanceEl = document.getElementById('session-distance');
  const exitBtn = overlay.querySelector('.session-exit-btn');
  if (nameEl) nameEl.textContent = recoveryActivity.title;
  if (timerEl) timerEl.textContent = recoveryClockText(durationSeconds);
  if (caloriesEl) caloriesEl.innerHTML = '<i class="fa-solid fa-fire"></i> 0 kcal';
  if (distanceEl) { distanceEl.style.display = ''; distanceEl.textContent = 'Activity · ' + Math.round(durationSeconds / 60) + ' min'; }
  const ar = (typeof store !== 'undefined' && store.lang === 'ar');
  actions.innerHTML = '<button class="btn primary" id="session-pause-btn" onclick="toggleRecoveryActivityPause()"><i class="fa-solid fa-pause"></i> <span data-ar="إيقاف مؤقت">' + (ar ? 'إيقاف مؤقت' : 'Pause') + '</span></button>';
  document.getElementById('session-pause-timer').classList.add('hidden');
  
  // Embed Spotify playlist under pause and stop & log buttons
  const playlistContainer = document.getElementById('session-playlist-container');
  if (playlistContainer) {
    let plId = '37i9dQZF1DX76Wlfdnj7AP';
    if (options.sport && typeof getRandomPlaylist === 'function') {
      try { plId = getRandomPlaylist(options.sport); } catch (e) {}
    } else if (options.mood && typeof getVibePlaylistIds === 'function') {
      try {
        const moodVibe = (typeof MOOD_VIBES !== 'undefined' && MOOD_VIBES[options.mood]) || 'pop';
        const pls = getVibePlaylistIds(moodVibe, 1);
        if (pls && pls.length) plId = pls[0];
      } catch (e) {}
    }
    playlistContainer.innerHTML = '<h3 style="font-size: 0.95rem; margin: 14px 0 8px; color: var(--text); display: flex; align-items: center; justify-content: center; gap: 6px;"><i class="fa-solid fa-music" style="color:var(--accent);"></i> <span data-ar="قائمة تشغيل الموسيقى المقترحة للتدريب">' + (ar ? 'قائمة تشغيل الموسيقى المقترحة' : 'Workout Music Playlist') + '</span></h3>' +
      playlistEmbedHtml(plId, options.sport ? (options.sport + ' Workout') : 'Workout Music') +
      (!navigator.onLine ? '<p style="margin-top:8px;font-size:.78rem;color:var(--amber);"><i class="fa-solid fa-wifi"></i> <span data-ar="أنت غير متصل - قد لا تعمل قائمة التشغيل حتى تعاود الاتصال.">You\'re offline - playlist may not load until you reconnect.</span></p>' : '');
    try { if (window.VoltaMediaHub) VoltaMediaHub.hydrate(playlistContainer); } catch (e) {}
  }

  if (exitBtn) exitBtn.onclick = exitRecoveryActivity;
  overlay.classList.add('active');
  overlay.style.display = 'flex';
  updateRecoveryActivityTracker();
  recoveryActivityTimer = setInterval(updateRecoveryActivityTracker, 1000);
  return true;
}
function updateRecoveryActivityTracker() {
  const session = recoveryActivity;
  if (!session || session.paused || session.finished) return;
  const elapsed = Math.min(session.durationSeconds, Math.floor((Date.now() - session.startAt - session.pausedMs) / 1000));
  const remaining = Math.max(0, session.durationSeconds - elapsed);
  let activeBlock = null, activeIndex = -1, passed = 0;
  for (let i = 0; i < session.blocks.length; i++) {
    const blockSeconds = Math.max(1, Math.round((Number(session.blocks[i].mins) || 0) * 60));
    if (elapsed < passed + blockSeconds) { activeBlock = session.blocks[i]; activeIndex = i; break; }
    passed += blockSeconds;
  }
  const nameEl = document.getElementById('session-sport-name');
  const timerEl = document.getElementById('session-timer');
  const caloriesEl = document.getElementById('session-calories');
  const distanceEl = document.getElementById('session-distance');
  if (nameEl) nameEl.textContent = activeBlock && activeBlock.name ? activeBlock.name : session.title;
  if (timerEl) timerEl.textContent = recoveryClockText(remaining);
  const kcal = Math.min(session.calories, Math.round(session.calories * elapsed / session.durationSeconds));
  if (caloriesEl) caloriesEl.innerHTML = '<i class="fa-solid fa-fire"></i> ' + kcal + ' kcal';
  if (distanceEl) distanceEl.textContent = (activeIndex >= 0 ? (activeIndex + 1) + ' / ' + session.blocks.length + ' · ' : '') + recoveryClockText(elapsed) + ' elapsed';
  if (remaining <= 0) finishRecoveryActivityTracker(false);
}
function toggleRecoveryActivityPause() {
  const session = recoveryActivity;
  if (!session || session.finished) return;
  const btn = document.getElementById('session-pause-btn');
  if (session.paused) {
    session.pausedMs += Date.now() - session.pausedAt;
    session.pausedAt = 0; session.paused = false;
  } else { session.paused = true; session.pausedAt = Date.now(); }
  if (btn) btn.innerHTML = session.paused ? '<i class="fa-solid fa-play"></i> <span>Continue</span>' : '<i class="fa-solid fa-pause"></i> <span>Pause</span>';
  const notice = document.getElementById('session-pause-timer');
  if (notice) { notice.classList.toggle('hidden', !session.paused); notice.textContent = session.paused ? 'Paused — tap Continue when ready.' : ''; }
}
function exitRecoveryActivity() { finishRecoveryActivityTracker(true, false); }
function stopAndLogRecoveryActivity() { finishRecoveryActivityTracker(false, true); }
function finishRecoveryActivityTracker(manual, isStopAndLog) {
  const session = recoveryActivity;
  if (!session || session.finished) return;
  session.finished = true;
  if (recoveryActivityTimer) clearInterval(recoveryActivityTimer);
  recoveryActivityTimer = null;
  if (session.paused && session.pausedAt) session.pausedMs += Date.now() - session.pausedAt;
  const elapsedSeconds = Math.min(session.durationSeconds, Math.max(0, Math.floor((Date.now() - session.startAt - session.pausedMs) / 1000)));
  const loggedMinutes = Math.max(1, Math.round(elapsedSeconds / 60));
  const loggedCalories = Math.max(10, Math.min(session.calories, Math.round(session.calories * Math.max(elapsedSeconds, 30) / session.durationSeconds)));
  const isDoneOnly = (!manual && elapsedSeconds >= session.durationSeconds - 2);
  const isCompleted = Boolean(isStopAndLog || isDoneOnly || !manual);
  const result = {
    title: session.title,
    elapsedSeconds: elapsedSeconds,
    durationMinutes: loggedMinutes,
    calories: loggedCalories,
    completed: isCompleted
  };
  const callback = session.onComplete;
  recoveryActivity = null;
  const overlay = document.getElementById('session-overlay');
  if (overlay) {
    overlay.classList.remove('active');
    overlay.style.display = 'none';
    const exitBtn = overlay.querySelector('.session-exit-btn');
    if (exitBtn) exitBtn.onclick = exitSession;
    const actions = overlay.querySelector('.session-actions');
    if (actions) actions.innerHTML = '<button class="btn primary" onclick="stopLiveSession()"><i class="fa-solid fa-stop"></i> <span data-ar="إيقاف وتسجيل">Stop &amp; Log</span></button><button class="btn ghost" id="session-pause-btn" onclick="pauseLiveSession()"><i class="fa-solid fa-pause"></i> <span data-ar="إيقاف مؤقت">Pause</span></button>';
  }
  const playlist = document.getElementById('session-playlist-container');
  if (playlist) playlist.innerHTML = '';
  const distance = document.getElementById('session-distance');
  if (distance) distance.style.display = 'none';
  if (isCompleted && typeof callback === 'function') {
    try { callback(result); } catch (e) { console.error('Activity tracker save callback failed:', e); }
  }
}
function startLiveSession(name) {
  if (recoveryActivity) finishRecoveryActivityTracker(true);
  if (sessionTimerInt) clearInterval(sessionTimerInt); if (pauseCountdownInt) clearInterval(pauseCountdownInt); isPaused = false;
  currentLogSport = name;
  currentLogIntensity = document.getElementById('pre-session-intensity').value;
  sessionStart = Date.now();
  const s = SPORTS.find(x => x.name === name);
  document.getElementById('session-sport-name').textContent = getSportName(s);
  document.getElementById('session-timer').textContent = "00:00";
  document.getElementById('session-calories').innerHTML = '<i class="fa-solid fa-fire"></i> 0 kcal';
  const playlistId = getRandomPlaylist(name);
  const sessPlEl = document.getElementById('session-playlist-container');
  if (sessPlEl) {
    sessPlEl.innerHTML = `<h3 style="font-size: 1rem; margin-bottom: 10px; color: var(--text);"><i class="fa-solid fa-music"></i> <span data-ar="قائمة التشغيل الموصى بها">Recommended Playlist</span></h3>${playlistEmbedHtml(playlistId, name + ' Workout')}${!navigator.onLine ? '<p style="margin-top:8px;font-size:.78rem;color:var(--amber);"><i class="fa-solid fa-wifi"></i> <span data-ar="أنت غير متصل — قد لا تحمل قائمة التشغيل حتى تعود للاتصال.">You\'re offline — the playlist may not load until you reconnect.</span></p>' : ''}`;
    try { if (window.VoltaMediaHub) VoltaMediaHub.hydrate(sessPlEl); } catch (e) {}
  }
  const pauseBtn = document.getElementById('session-pause-btn');
  pauseBtn.classList.remove('hidden');
  pauseBtn.onclick = pauseLiveSession;
  pauseBtn.innerHTML = '<i class="fa-solid fa-pause"></i> <span data-ar="إيقاف مؤقت">Pause</span>';
  document.getElementById('session-pause-timer').classList.add('hidden');
  document.getElementById('session-overlay').classList.add('active');
  sessionTimerInt = setInterval(updateSessionTime, 1000);
}
function updateSessionTime() {
  if (isPaused) return;
  const elapsed = Math.floor((Date.now() - sessionStart) / 1000);
  const mins = Math.floor(elapsed / 60).toString().padStart(2, '0');
  const secs = (elapsed % 60).toString().padStart(2, '0');
  document.getElementById('session-timer').textContent = `${mins}:${secs}`;
   
   
   
  const met = SESSION_SPORT_MET[currentLogSport] || 6.0;
  const u = currentUser();
  const weightKg = (u && u.profile && u.profile.weight) ? u.profile.weight : 70;
  const raw = kcalForSpan(met, currentLogIntensity, weightKg, elapsed);
   
   
  const cals = Math.max(0, Math.round(raw));
  document.getElementById('session-calories').innerHTML = `<i class="fa-solid fa-fire"></i> ${cals} kcal`;
}
function pauseLiveSession() {
  if (isPaused) return;
  isPaused = true;
  pauseSpotifyEmbed();
  const btn = document.getElementById('session-pause-btn');
  if (btn) {
    btn.classList.remove('hidden');
    btn.onclick = resumeLiveSession;
    btn.innerHTML = '<i class="fa-solid fa-play"></i> <span data-ar="متابعة">Continue</span>';
  }
  const pauseNotice = document.getElementById('session-pause-timer');
  if (pauseNotice) {
    pauseNotice.classList.remove('hidden');
    pauseNotice.innerHTML = '<span data-ar="متوقف مؤقتاً — اضغط متابعة عند الاستعداد">Paused — tap Continue when ready</span>';
  }
  if (pauseCountdownInt) clearInterval(pauseCountdownInt);
}
function pauseSpotifyEmbed() { const iframe = document.querySelector('#session-playlist-container iframe'); if (iframe) { try { iframe.contentWindow.postMessage({ type: 'pause' }, '*'); } catch(e) {} } }
function resumeSpotifyEmbed() { const iframe = document.querySelector('#session-playlist-container iframe'); if (iframe) { try { iframe.contentWindow.postMessage({ type: 'play' }, '*'); } catch(e) {} } }
function resumeLiveSession() {
  if (!isPaused) return;
  isPaused = false;
  resumeSpotifyEmbed();
  const btn = document.getElementById('session-pause-btn');
  if (btn) {
    btn.classList.remove('hidden');
    btn.onclick = pauseLiveSession;
    btn.innerHTML = '<i class="fa-solid fa-pause"></i> <span data-ar="إيقاف مؤقت">Pause</span>';
  }
  const pauseNotice = document.getElementById('session-pause-timer');
  if (pauseNotice) pauseNotice.classList.add('hidden');
}
function exitSession() {
  if (recoveryActivity) { finishRecoveryActivityTracker(true); return; }
  clearInterval(sessionTimerInt); clearInterval(pauseCountdownInt); isPaused = false; pauseSpotifyEmbed();
   
  if (marathonTimerInt) { clearInterval(marathonTimerInt); marathonTimerInt = null; }
  marathonStart = null; marathonPaused = false; marathonPausedMs = 0;
  document.getElementById('session-playlist-container').innerHTML = '';
  document.getElementById('session-overlay').classList.remove('active');
  document.getElementById('live-session-ui').innerHTML = `<p style="color:var(--muted); font-weight:600;" data-ar="تم إنهاء الجلسة دون تسجيل.">Session exited without logging.</p>`;
}
function stopLiveSession() {
  clearInterval(sessionTimerInt); clearInterval(pauseCountdownInt); isPaused = false; pauseSpotifyEmbed();
  document.getElementById('session-playlist-container').innerHTML = '';
  document.getElementById('session-overlay').classList.remove('active');
   
   
   
  const elapsedSec = Math.max(1, Math.floor((Date.now() - sessionStart) / 1000));
  const elapsedMins = minsFromSecs(elapsedSec);
   
  const met = SESSION_SPORT_MET[currentLogSport] || 6.0;
  const u = currentUser();
  const weightKg = (u && u.profile && u.profile.weight) ? u.profile.weight : 70;
  const cals = Math.max(1, Math.round(kcalForSpan(met, currentLogIntensity, weightKg, elapsedSec)));
  document.getElementById('live-session-ui').innerHTML = `<p style="color:var(--green); font-weight:600;" data-ar="تم إيقاف الجلسة! المدة: ${fmtMins(elapsedMins)} دقيقة، السعرات: ${cals} سعرة">Session stopped! Duration: ${fmtMins(elapsedMins)}m, Calories: ${cals}kcal</p>`;
   
   
   
  currentLogDurationMins = elapsedMins;
  currentLogCalories = cals;
  const logger = document.getElementById('inline-logger');
  logger.classList.remove('hidden');
  const arLog = (store.lang === 'ar');
  logger.innerHTML = `<h4 style="margin-bottom:6px;" data-ar="تسجيل الجلسة: ${getSportName(SPORTS.find(x=>x.name===currentLogSport))}">Log Session: ${getSportName(SPORTS.find(x=>x.name===currentLogSport))}</h4>` +
    `<p style="font-size:.8rem;color:var(--muted);margin-bottom:10px;"><i class="fa-solid fa-regular fa-clock"></i> ${fmtMins(elapsedMins)} min · <i class="fa-solid fa-fire" style="color:var(--amber);"></i> ${cals} kcal · ${currentLogIntensity}</p>` +
    `<label style="font-size:.82rem;font-weight:600;color:var(--muted);margin-bottom:4px;display:block;" data-ar="ملاحظة الجلسة">Session note</label>` +
    `<input type="text" id="log-note" placeholder="${arLog ? 'كيف كانت الجلسة؟ (اختياري)' : 'How did it go? (optional)'}" data-ar-ph="كيف كانت الجلسة؟ (اختياري)" style="width:100%;padding:10px 13px;border:1px solid var(--line);border-radius:10px;font-size:.92rem;margin-bottom:10px;">` +
    `<button class="btn primary small" onclick="saveInlineSession()"><i class="fa-solid fa-check"></i> <span data-ar="حفظ الجلسة">Save Session</span></button>`;
  setTimeout(applyTranslations, 0);
}
function getSessionStats() { const sessions = currentUser().sessions || []; const totalMin = sessions.reduce((a, s) => a + s.duration, 0); const weekAgo = Date.now() - 7 * 864e5; const weekMin = sessions.filter(s => new Date(s.date).getTime() >= weekAgo).reduce((a, s) => a + s.duration, 0); const perSport = {}; sessions.forEach(s => { perSport[s.sport] = (perSport[s.sport] || 0) + s.duration; }); const top = Object.entries(perSport).sort((a, b) => b[1] - a[1])[0]; return { total: sessions.length, totalMin, weekMin, top }; }
 
 
 
function getTodayMinutes() {
  try {
    const u = currentUser();
    const sessions = (u && u.sessions) || [];
    const today = localDateStr();
    return sessions
      .filter(s => (s.date || '').slice(0, 10) === today)
      .reduce((a, s) => a + (Number(s.duration) || 0), 0);
  } catch(e) { return 0; }
}
 
 
 
 
 
 
 
function getDailyGoalMinutes() {
  try {
    const u = currentUser();
    if (!u) return 30;
     
     
     
     
     
    if (u.stopTraining) return 0;
    let base;
     
    const t = u.survey && u.survey.time;
    if (t === '15 minutes') base = 15;
    else if (t === '30 minutes') base = 30;
    else if (t === '45 minutes') base = 45;
    else if (t === '60+ minutes') base = 45;    
    else {
       
      const sched = (u.survey && u.survey.schedule) || '3-4';
      if (sched === '1-2') base = 15;
      else if (sched === '3-4') base = 30;
      else if (sched === '5+') base = 45;
      else base = 60;  
    }
    return base;
  } catch(e) { return 30; }
}

function setBusyMode() {}
function setStopTraining() {}
function renderTracker() { const stats = getSessionStats(); document.getElementById('tr-total').textContent = stats.total; document.getElementById('tr-minutes').textContent = fmtMins(stats.totalMin); document.getElementById('tr-week').textContent = fmtMins(stats.weekMin); document.getElementById('tr-top').textContent = stats.top ? getSportName(SPORTS.find(x=>x.name===stats.top[0])) : '--'; }
 
 
 
 
function saveInlineSession() {
  const note = (document.getElementById('log-note') && document.getElementById('log-note').value || '').trim();
  const date = localDateStr();
  const duration = Number(currentLogDurationMins) || 0;
  const intensity = currentLogIntensity || 'Moderate';
  if (!currentLogSport || duration <= 0) { alert('Session data missing — please restart the session.'); return; }
  const u = currentUser(); if (!u.sessions) u.sessions = [];
   
   
   
  const cals = currentLogCalories || Math.max(1, Math.round(kcalForSpan(SESSION_SPORT_MET[currentLogSport] || 6.0, intensity, (u.profile && u.profile.weight) || 70, duration * 60)));
  u.sessions.push({ sport: currentLogSport, date, duration: Math.round(duration * 10) / 10, calories: cals, intensity, note });
  if (!Array.isArray(u.history)) u.history = [];
  u.history.unshift({
    id: 'live_' + Date.now(),
    date: date,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    type: 'workout_logger',
    exercise: currentLogSport + (note ? ' - ' + note : ''),
    sets: 1,
    reps: duration + ' min',
    weightUsed: 0,
    intensity: intensity,
    cals: cals,
    location: 'Gym'
  });
  if (!u.tracker || typeof u.tracker !== 'object') u.tracker = {};
  u.tracker.calories = (parseFloat(u.tracker.calories) || 0) + cals;
  u.tracker.minutes = (parseFloat(u.tracker.minutes) || 0) + duration;
  u.tracker.date = date;
  u.todayCalories = (parseFloat(u.todayCalories) || 0) + cals;
  u.todayCaloriesDate = date;
  saveUser(store.session, u);
  document.getElementById('inline-logger').innerHTML = `<p style="color:var(--green);font-weight:600;"><i class="fa-solid fa-check-circle"></i> <span data-ar="تم تسجيل الجلسة بنجاح!">Session logged successfully!</span></p>`;
  renderTracker(); renderHome(); renderChart(); checkDailyGoalReached();
  try { if (typeof renderWorkoutLoggerHistory === 'function') renderWorkoutLoggerHistory(); } catch(e) {}
  try { if (typeof renderActivityRings === 'function') renderActivityRings(); } catch(e) {}
  try { if (typeof playHomeRingsAnimation === 'function') playHomeRingsAnimation(); } catch(e) {}
  try { if (window.VoltaFeatures && VoltaFeatures.renderStreaksTab) VoltaFeatures.renderStreaksTab(); } catch(e) {}
  setTimeout(applyTranslations, 0);
}
function bumpStreak() {
  const u = currentUser();
  const today = new Date().toDateString();
  if (u.lastDone === today) return u.streak;
  const yesterday = new Date(Date.now() - 864e5).toDateString();
  u.streak = (u.lastDone === yesterday) ? (u.streak || 0) + 1 : 1;
  u.lastDone = today;
  saveUser(store.session, u);
  return u.streak;
}

 
 
 
 
 
 
 
 
 
 
 
 
function showVoltaToast(message, type, duration) {
  try {
    var host = document.getElementById('volta-toast-host');
    if (!host) {
      host = document.createElement('div');
      host.id = 'volta-toast-host';
      host.style.cssText = 'position:fixed;top:14px;left:50%;transform:translateX(-50%);z-index:12000;display:flex;flex-direction:column;gap:8px;align-items:center;pointer-events:none;width:max-content;max-width:92vw;';
      document.body.appendChild(host);
    }
    var t = document.createElement('div');
    t.className = 'volta-toast';
    var bg = (type === 'error') ? '#c94444' : (type === 'info') ? 'var(--accent)' : '#1d9d6b';
    t.style.cssText = 'background:' + bg + ';color:#fff;padding:11px 18px;border-radius:12px;font-size:.88rem;font-weight:600;box-shadow:0 10px 30px rgba(0,0,0,.22);max-width:92vw;text-align:center;';
    t.textContent = String(message || '');
    host.appendChild(t);
    setTimeout(function () {
      if (!t.parentNode) return;
      t.style.transition = 'opacity .3s ease, transform .3s ease';
      t.style.opacity = '0';
      t.style.transform = 'translateY(-14px)';
      setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 320);
    }, duration || 2600);
  } catch (e) {   }
}
function toast(message, type, duration) {
  return showVoltaToast(message, type, duration);
}
window.toast = toast;

function localDateStr(d) {
  d = d || new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return y + '-' + m + '-' + day;
}

 
 
 
 
 
 
 
function checkDailyGoalReached() {
  try {
    const u = currentUser();
    if (!u) return;
    const todayMin = getTodayMinutes();
     
     
     
    const dailyGoal = Math.max(1, Math.round(getDailyGoalMinutes()));
    if (todayMin < dailyGoal) return;  
    const today = new Date().toDateString();
    if (u.lastDone === today && (u.streakGoalCountedFor || '') === today) return;  
     
    const newStreak = bumpStreak();
    u.lastDone = today;
    u.streakGoalCountedFor = today;
    saveUser(store.session, u);
     
    showStreakPopup(newStreak);
     
    try { renderHome(); } catch(e) {}
  } catch(e) { console.warn('checkDailyGoalReached error:', e); }
}
function showStreakPopup(streakCount) {
  const overlay = document.getElementById('streak-popup-overlay');
  const countEl = document.getElementById('streak-popup-count');
  if (!overlay || !countEl) return;
  countEl.textContent = streakCount;
  overlay.classList.add('active');
   
  try { if (window.VoltaSounds) VoltaSounds.play('success'); } catch (e) {}
   
  if (window._streakPopupTimer) clearTimeout(window._streakPopupTimer);
  window._streakPopupTimer = setTimeout(function() {
    overlay.classList.remove('active');
  }, 3500);
   
  try { applyTranslations(); } catch(e) {}
}
function closeStreakPopup() {
  const overlay = document.getElementById('streak-popup-overlay');
  if (!overlay) return;
  overlay.classList.remove('active');
  if (window._streakPopupTimer) { clearTimeout(window._streakPopupTimer); window._streakPopupTimer = null; }
}

 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
function showGreatWorkPopup(opts) {
  try {
    const overlay = document.getElementById('great-work-overlay');
    const subEl = document.getElementById('great-work-sub');
    const headlineEl = document.getElementById('great-work-headline');
    if (!overlay) return;
     
    try { if (window.VoltaSounds) VoltaSounds.play('win'); } catch (e2) {}
    const ar = (store.lang === 'ar');
     
    let subText = ar
      ? 'لقد أكملت تمرين اليوم. استمر!'
      : "You crushed today's workout. Keep it up!";
    let headlineText = ar ? 'عمل رائع!' : 'GREAT WORK!';
    if (opts) {
      if (opts.planComplete) {
        subText = ar
          ? 'لقد أكملت جميع أيام خطتك! يمكنك بدء خطة جديدة.'
          : "You've completed all days of your plan! Time to start a new one.";
        headlineText = ar ? 'إنجاز أسطوري!' : 'PLAN COMPLETE!';
      } else if (opts.day && opts.totalDays) {
        subText = ar
          ? `أحسنت! انتقلت إلى اليوم ${opts.day} من ${opts.totalDays}.`
          : `You're now on Day ${opts.day} of ${opts.totalDays}.`;
      }
    }
    if (subEl) subEl.textContent = subText;
    if (headlineEl) headlineEl.textContent = headlineText;
     
    var streakNumEl = document.getElementById('gw-streak-number');
    var streak = 0;
    try {
      var u = currentUser();
      if (u && u.streak) streak = parseInt(u.streak, 10) || 0;
    } catch(e) {}
    if (streakNumEl) {
      streakNumEl.textContent = '0';
      var current = 0;
      var target = streak;
      var step = Math.max(1, Math.ceil(target / 30));
      var countUpTimer = setInterval(function() {
        current += step;
        if (current >= target) {
          current = target;
          clearInterval(countUpTimer);
          streakNumEl.classList.add('pulse');
          setTimeout(function() { streakNumEl.classList.remove('pulse'); }, 600);
        }
        streakNumEl.textContent = String(current);
      }, 40);
    }
     
     
     
     
     
    overlay.classList.remove('active');
    void overlay.offsetWidth;   
    overlay.classList.add('active');
     
     
    try { if (window.voltaCelebrate) window.voltaCelebrate('great'); } catch(e) {}
     
    try { applyTranslations(); } catch(e) {}
     
    if (window._greatWorkTimer) clearTimeout(window._greatWorkTimer);
    window._greatWorkTimer = setTimeout(function() {
      overlay.classList.remove('active');
      try { renderHome(); } catch(e) {}
      try { renderTracker(); } catch(e) {}
      try { if (typeof renderActivityRings === 'function') renderActivityRings(); } catch(e) {}
      try { if (typeof playHomeRingsAnimation === 'function') playHomeRingsAnimation(); } catch(e) {}
    }, 4000);
     
     
     
    try { if (navigator.vibrate) navigator.vibrate([200, 100, 200, 100, 400]); } catch(e) {}
     
    try { if (typeof playDoneBeep === 'function') playDoneBeep(); } catch(e) {}
  } catch(e) { console.warn('showGreatWorkPopup error:', e); }
}
function closeGreatWorkPopup() {
  const overlay = document.getElementById('great-work-overlay');
  if (!overlay) return;
  overlay.classList.remove('active');
  if (window._greatWorkTimer) { clearTimeout(window._greatWorkTimer); window._greatWorkTimer = null; }
  try { renderHome(); } catch(e) {}
  try { renderTracker(); } catch(e) {}
  try { if (typeof renderActivityRings === 'function') renderActivityRings(); } catch(e) {}
  try { if (typeof playHomeRingsAnimation === 'function') playHomeRingsAnimation(); } catch(e) {}
}

 
 
 
 
 
function showWeeklyProgressSurvey() {
  // Never show if user is logged out or on landing/auth/guest screen
  const sess = (typeof store !== 'undefined' && store.session) || localStorage.getItem('fb_session');
  if (!sess) return;
  const appScreen = document.getElementById('screen-app');
  if (!appScreen || !appScreen.classList.contains('active')) return;
  const landingScreen = document.getElementById('screen-landing');
  if (landingScreen && landingScreen.classList.contains('active')) return;
  const authScreen = document.getElementById('screen-auth');
  if (authScreen && authScreen.classList.contains('active')) return;

  const u = currentUser();
  if (!u || !u.profile || !u.surveyCompleted) return;
  const ar = (store.lang === 'ar');
  const body = document.getElementById('weekly-survey-body');
  if (!body) return;
  const impW = (window.VoltaFeatures && VoltaFeatures.getUnits && VoltaFeatures.getUnits() === 'imperial');
  const wUnitTxt = impW ? 'lb' : 'kg';
  const wUnitAr = impW ? 'رطل' : 'كجم';
  const wDispVal = u.profile.weight ? (impW ? (Math.round(Number(u.profile.weight) * 2.20462 * 10) / 10) : u.profile.weight) : '';
  body.innerHTML = `
    <label style="font-size:.85rem;font-weight:600;color:var(--muted);" data-ar="وزنك الحالي (${wUnitAr})">Current weight (${wUnitTxt})</label>
    <input type="number" id="weekly-weight" value="${wDispVal}" min="30" max="700" step="0.1" style="margin-bottom:14px;" />

    <label style="font-size:.85rem;font-weight:600;color:var(--muted);" data-ar="مستوى طاقتك (1-10)">Energy level (1-10)</label>
    <input type="range" id="weekly-energy" min="1" max="10" value="5" style="margin-bottom:6px;" />
    <div style="text-align:center;color:var(--accent);font-weight:700;font-size:1.2rem;" id="weekly-energy-display">5</div>

    <label style="font-size:.85rem;font-weight:600;color:var(--muted);margin-top:14px;display:block;" data-ar="مدى رضاك عن تقدمك (1-10)">Satisfaction with progress (1-10)</label>
    <input type="range" id="weekly-satisfaction" min="1" max="10" value="5" style="margin-bottom:6px;" />
    <div style="text-align:center;color:var(--accent);font-weight:700;font-size:1.2rem;" id="weekly-satisfaction-display">5</div>

    <label style="font-size:.85rem;font-weight:600;color:var(--muted);margin-top:14px;display:block;" data-ar="أكبر تحدٍّ واجهته هذا الأسبوع">Biggest challenge this week</label>
    <select id="weekly-challenge" style="margin-bottom:6px;">
      <option value="Time" data-ar="وقت ضيق">Lack of time</option>
      <option value="Motivation" data-ar="نقص الحافز">Low motivation</option>
      <option value="Energy" data-ar="نقص الطاقة">Low energy</option>
      <option value="Injury" data-ar="إصابة">Injury / pain</option>
      <option value="Diet" data-ar="الالتزام بالحمية">Diet adherence</option>
      <option value="None" data-ar="لا شيء - سار بسلاسة">None - it went smoothly</option>
    </select>
  `;
   
  const eSlider = document.getElementById('weekly-energy');
  const eDisp = document.getElementById('weekly-energy-display');
  if (eSlider && eDisp) eSlider.oninput = () => eDisp.textContent = eSlider.value;
  const sSlider = document.getElementById('weekly-satisfaction');
  const sDisp = document.getElementById('weekly-satisfaction-display');
  if (sSlider && sDisp) sSlider.oninput = () => sDisp.textContent = sSlider.value;
  openModal('weekly-survey-modal');
  setTimeout(applyTranslations, 0);
}
function saveWeeklySurvey() {
  try {
    const u = currentUser();
    if (!u) return;
    const weight = parseFloat(document.getElementById('weekly-weight').value);
    const energy = parseInt(document.getElementById('weekly-energy').value) || 5;
    const satisfaction = parseInt(document.getElementById('weekly-satisfaction').value) || 5;
    const challenge = document.getElementById('weekly-challenge').value;
     
    if (!isNaN(weight) && weight >= 30 && weight <= 300) {
      u.profile.weight = weight;
      if (!u.weightLog) u.weightLog = [];
      u.weightLog.push({ date: new Date().toISOString(), weight: weight });
      if (u.weightLog.length > 60) u.weightLog = u.weightLog.slice(-60);
    }
    u.lastWeeklySurvey = Date.now();
    if (!u.goalPlan) {
      saveUser(store.session, u);
      try { calculateGoalPlan(); } catch(e) {}
      Object.assign(u, currentUser() || {});
    }
    const goalState = u.goalPlan ? getGoalProgressState(u.goalPlan, u.profile.weight, u.profile.goal) : null;
    let updatedDaysLeft = goalState ? goalState.daysLeft : null;
    if (u.goalPlan && goalState && goalState.hasWeightTarget) {
      const remDays = goalState.isReached ? 0 : estimateGoalDays(u.profile.goal, goalState.remainingKg, 1);
      updatedDaysLeft = remDays;
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() + remDays);
      u.goalPlan.targetDate = localDateStr(targetDate);
      u.goalPlan.daysNeeded = remDays;
      u.goalPlan.remainingWeight = goalState.remainingKg;
      u.goalPlan.goalUpdatedAt = Date.now();
    }
    if (!u.weeklySurveyHistory) u.weeklySurveyHistory = [];
    u.weeklySurveyHistory.push({
      date: new Date().toISOString(),
      weight: weight || u.profile.weight,
      energy: energy,
      satisfaction: satisfaction,
      challenge: challenge,
      remainingWeight: goalState ? goalState.remainingKg : null,
      remainingDays: updatedDaysLeft,
      progressPct: goalState ? Math.round(goalState.progress) : null,
      goalReached: goalState ? !!goalState.isReached : false
    });
    if (u.weeklySurveyHistory.length > 12) u.weeklySurveyHistory = u.weeklySurveyHistory.slice(-12);
    saveUser(store.session, u);
    try { calculateGoalPlan(); } catch(e) {}
    try {
      const u2 = currentUser();
      if (u2) {
        saveUser(store.session, u2);
        if (window.VoltaCloudSync && typeof window.VoltaCloudSync.syncUserToCloud === 'function') {
          window.VoltaCloudSync.syncUserToCloud(store.session, u2);
        }
      }
    } catch(e) {}
    closeModal('weekly-survey-modal');
    try { renderHome(); renderProfile(); renderTracker(); } catch(e) {}
  } catch(e) { console.warn('saveWeeklySurvey error:', e); closeModal('weekly-survey-modal'); }
}
function closeWeeklySurvey() {
  closeModal('weekly-survey-modal');
}

function renderDiet() {
  const u = currentUser(), p = u.profile, s = u.survey;
  let bmr = p.gender === 'Female' ? 447.6 + (9.25 * p.weight) + (3.1 * p.height) - (4.33 * p.age) : 88.36 + (13.4 * p.weight) + (4.8 * p.height) - (5.68 * p.age);
  let days = s?.schedule || '3-4'; let af = days === '1-2' ? 1.375 : days === '3-4' ? 1.55 : days === '5+' ? 1.725 : 1.9;
  let tdee = bmr * af; let target = tdee;
  if (p.goal === 'Lose weight') target = tdee - 500; else if (p.goal === 'Build muscle') target = tdee + 300;
  let proG = Math.round(p.weight * 2); let fatG = Math.round((target * 0.25) / 9); let carbG = Math.round((target - (proG * 4) - (fatG * 9)) / 4);
  window.__voltaDietTargets = { kcal: Math.max(800, Math.round(target)), p: Math.max(0, proG), c: Math.max(0, carbG), f: Math.max(0, fatG) };
  const ar = (store.lang === 'ar');
  const kcalUnit = ar ? 'سعرة' : 'kcal';
  const pLabel = ar ? 'ب' : 'P';
  const cLabel = ar ? 'ك' : 'C';
  const fLabel = ar ? 'د' : 'F';
   
   
   
  document.getElementById('diet-targets').innerHTML = `<div class="diet-target" data-ar="الهدف اليومي: ${Math.round(target)} سعرة">Daily Target: ${Math.round(target)} kcal</div><div class="diet-macros"><span class="macro-pill macro-p" data-ar="${proG}جم بروتين">${proG}g Protein</span><span class="macro-pill macro-c" data-ar="${carbG}جم كربوهيدرات">${carbG}g Carbs</span><span class="macro-pill macro-f" data-ar="${fatG}جم دهون">${fatG}g Fat</span></div>`;
   
   
   
   
  try {
    const log = getDietLog();
    const today = localDateStr();
     
     
     
     
    const todayKcal = Math.round(log.filter(x => (x.date && x.date === today) || (!x.date && (x.loggedAt || '').startsWith(today))).reduce((s, x) => s + (x.kcal || 0), 0));
    const targetKcal = Math.round(target);
    const pct = Math.min(100, Math.round((todayKcal / targetKcal) * 100));
    const dietProgressEl = document.getElementById('diet-progress-bar');
    if (dietProgressEl) {
      const ar2 = (store.lang === 'ar');
      dietProgressEl.innerHTML = `
        <div class="goal-progress-header" style="margin-bottom:8px;">
          <span><i class="fa-solid fa-apple-whole" style="color:var(--accent);margin-right:6px;"></i><span data-ar="السعرات اليوم: ">Calories today: </span><b>${todayKcal}</b><span data-ar=" من "> / </span><b>${targetKcal}</b><span data-ar=" سعرة"> kcal</span></span>
          <span>${pct}%</span>
        </div>
        <div class="goal-progress-bar-bg">
          <div class="goal-progress-bar-fill" style="width:${pct}%; background: linear-gradient(90deg, var(--accent), ${pct >= 100 ? 'var(--red)' : 'var(--green)'});"></div>
        </div>
        <small style="color:var(--muted);font-size:.78rem;display:block;margin-top:6px;" data-ar="يتحديث عند إضافة وجبات لسجل اليوم.">Updates when you log meals today.</small>
      `;
    }
  } catch(e) { console.warn('diet progress bar error:', e); }
   
   
   
   
   
  try { renderDietPlanPanel(); } catch(e) {}
  const dietWork = function () {
    try {
      const source = (typeof dailyAiMealsPanel === 'function' && dailyAiMealsPanel().length >= 4)
        ? dailyAiMealsPanel()
        : getDailyItems((MEALS_DB && MEALS_DB.length) ? MEALS_DB : MEALS, 6);
      renderDietMealsCards(source, { gemini: true, catalog: true });
    } catch (e) { console.warn('diet cards error:', e); }
    setTimeout(function () { try { maybeShowGeminiMeals(); } catch (e) {} }, 0);
    setTimeout(function () { try { if (typeof renderCoachMealsForUser === 'function') renderCoachMealsForUser(); } catch(e) {} }, 90);
  };
  setTimeout(dietWork, 0);
}

 
 
 
 
 
function logAIMeal(mealName, btnIdx) {
  try {
     
    const _src = (MEALS_DB && MEALS_DB.length) ? MEALS_DB : MEALS;
    const m = _src.find(x => x.name === mealName);
    if (!m) return;
    const log = getDietLog();
     
     
     
     
    const today = (typeof localDateStr === 'function') ? localDateStr() : null;
    const displayName = getMealName(m);
    const alreadyLogged = log.some(function(x) {
      return x.mealType === 'ai-meal'
        && x.date === today
        && x.name === displayName;
    });
    if (alreadyLogged) {
       
      const btn0 = document.getElementById('diet-log-meal-btn-' + btnIdx);
      if (btn0) {
        const ar0 = (store.lang === 'ar');
         
         
        const ll0 = ar0 ? 'تم التسجيل' : 'Logged';
        btn0.innerHTML = '<i class="fa-solid fa-check"></i> <span>' + ll0 + '</span>';
        btn0.style.background = 'var(--green)';
        btn0.style.color = '#fff';
        btn0.disabled = true;
        btn0.style.cursor = 'default';
      }
      return;
    }
    log.push({
      id: Date.now(),
      name: displayName,
      brand: '',
      kcal: m.kcal || 0,
      protein: m.p || 0,
      carbs: m.c || 0,
      fat: m.f || 0,
      fiber: 0,
      serving: '1 serving',
      barcode: '',
      mealType: 'ai-meal',
      loggedAt: new Date().toISOString(),
      date: localDateStr()    
    });
    saveDietLog(log);
     
     
    try { renderDietLog(); renderDiet(); renderHome(); } catch(e) {}
     
     
    const btn = document.getElementById('diet-log-meal-btn-' + btnIdx);
    if (btn) {
      const ar = (store.lang === 'ar');
      const loggedLabel = ar ? 'تم التسجيل' : 'Logged';
      btn.innerHTML = '<i class="fa-solid fa-check"></i> <span>' + loggedLabel + '</span>';
      btn.style.background = 'var(--green)';
      btn.style.color = '#fff';
      btn.disabled = true;
      btn.style.cursor = 'default';
    }
  } catch(e) { console.warn('logAIMeal error:', e); }
}
 
 
 
 
 
 

 
 
 
 
 
 
 
 
 
 
function voltaUserCountryFallback() {
  try {
    const u = currentUser();
    const pc = u && ((u.profile && u.profile.country) || (u.survey && u.survey.country));
    if (pc) return String(pc).trim();
  } catch (e) {}
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (/^(?:Africa\/Cairo|Egypt)$/i.test(tz)) return 'Egypt';
  } catch (e2) {}
  return '';
}
function mealEngineOptions(kcalTarget, count, seed) {
  let location = {};
  try { location = JSON.parse(localStorage.getItem(LOC_INFO_CACHE_KEY) || '{}') || {}; } catch (e) {}
  return {
    country: voltaUserCountryFallback() || location.country || '', city: location.city || '', dietPref: currentDietPref(),
    targetKcal: Number(kcalTarget) || 0, count: Math.max(1, Math.min(6, Number(count) || 3)),
    email: String((store && store.session) || 'anon'), day: new Date().toDateString(), seed: Number(seed) || 0
  };
}
window.mealEngineOptions = mealEngineOptions;

function pickMealsForType(type, kcalTarget, count) {
  try {
    const engine = window.VoltaMealEngine;
    if (!engine || typeof engine.selectForType !== 'function') return [];
    return engine.selectForType(type, mealEngineOptions(kcalTarget, count, 0)).map(function (meal) { return meal.name; }).filter(Boolean);
  } catch (e) { console.warn('pickMealsForType error:', e); return []; }
}
window.pickMealsForType = pickMealsForType;    

 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
var MEAL_LIGHT_RE = /(fruit|fruits|berry|berries|banana|apple|orange|grape|mango|pineapple|watermelon|melon|peach|pear|figs?\b|dates?\b|strawberry|strawberries|kiwi|papaya|guava|pomegranate|yogurt|yoghurt|labneh|laban|ayran|cottage|smoothie|salad|chia|fresh)/i;
var MEAL_HEAVY_RE = /(fried|deep[- ]?fried|burger|pizza|pie\b|pastry|croissant|creamy|cream\b|cheese|cheddar|mozzarella|butter|ghee|meatloaf|meat loaf|wings|bbq|barbecue|ribs\b|steak|lasagna|gravy|chocolate|cake\b|brownie|donut|doughnut|casserole|biryani|kabsa|machboos|feteer|hawawshi)/i;
function mealLightness(m) {
  try {
    if (!m) return 0;
    let sc = 0;
    const hay = String(m.name || '') + ' ' + String(m.desc || '') + ' ' + ((m.ingredients) || []).join(' ');
    if (MEAL_LIGHT_RE.test(hay)) sc += 2.5;
    if (MEAL_HEAVY_RE.test(hay)) sc -= 3;
    const tags = (m.tags || []).map(function (x) { return String(x).toLowerCase(); });
    if (tags.indexOf('low calorie') !== -1 || tags.indexOf('light') !== -1) sc += 1.5;
    if (tags.indexOf('quick') !== -1) sc += 0.5;
    if (tags.indexOf('comfort food') !== -1) sc -= 1.5;
    const k = Number(m.kcal) || 0;
    if (k && k <= 250) sc += 1; else if (k >= 500) sc -= 1;
    return sc;
  } catch (e) { return 0; }
}
window.mealLightness = mealLightness;
 
 
 
function mealSlotSortKey(m, kcalTarget, light) {
  const d = kcalTarget ? Math.abs((Number(m.kcal) || 0) - kcalTarget) : 0;
  const lf = (light && typeof window.mealLightness === 'function') ? window.mealLightness(m) * 60 : 0;
  return d - lf;
}
window.mealSlotSortKey = mealSlotSortKey;

function mealAllowedByDietPref(m, pref) {
  try { return !window.VoltaMealEngine || !window.VoltaMealEngine.allowedByDiet ? true : window.VoltaMealEngine.allowedByDiet(m, pref || 'None'); }
  catch (e) { return false; }
}
window.mealAllowedByDietPref = mealAllowedByDietPref;

function dailyAiMealSet() {
  const empty = { breakfast: [], lunch: [], dinner: [], snack: [] };
  try {
    const record = (typeof geminiMealsToday === 'function' && geminiMealsToday()) ||
      (typeof buildEngineMealRecord === 'function' && buildEngineMealRecord(false));
    const meals = record && Array.isArray(record.meals) ? record.meals : [];
    const result = { breakfast: [], lunch: [], dinner: [], snack: [] };
    meals.forEach(function (meal) {
      const type = String(meal && meal.mealType || '').toLowerCase();
      if (result[type] && meal.name && mealAllowedByDietPref(meal, currentDietPref())) result[type].push(meal);
    });
    return result;
  } catch (e) { return empty; }
}
window.dailyAiMealSet = dailyAiMealSet;            

 
 
 
 
function dailyAiMealsPanel() {
  try {
    const set = dailyAiMealSet();
    const flat = [];
    const seen = {};
    ['breakfast', 'lunch', 'dinner', 'snack'].forEach(t => {
      if (set[t] && set[t][0] && !seen[set[t][0].name]) { seen[set[t][0].name] = 1; flat.push(set[t][0]); }
    });
    ['breakfast', 'lunch', 'dinner', 'snack'].forEach(t => {
      const next = (set[t] || [])[1];
      if (next && flat.length < 8 && !seen[next.name]) { seen[next.name] = 1; flat.push(next); }
    });
    return flat;
  } catch (e) { return []; }
}
window.dailyAiMealsPanel = dailyAiMealsPanel;

function suggestionsForSlot(type, kcalTarget, count) {
  try {
    const wanted = Math.max(1, Math.min(6, Number(count) || 3));
    const rec = (typeof geminiMealsToday === 'function' && geminiMealsToday()) ||
      (typeof buildEngineMealRecord === 'function' && buildEngineMealRecord(false));
    const sameSlot = (rec && rec.meals || []).filter(function (meal) {
      return String(meal.mealType || '').toLowerCase() === String(type || '').toLowerCase() && mealAllowedByDietPref(meal, currentDietPref());
    });
    const names = [], seen = Object.create(null);
    sameSlot.forEach(function (meal) {
      const name = (typeof geminiDisplayName === 'function') ? geminiDisplayName(meal) : meal.name;
      if (name && !seen[name] && names.length < wanted) { seen[name] = true; names.push(name); }
    });
    const extras = pickMealsForType(type, kcalTarget, wanted + 2);
    extras.forEach(function (name) { if (name && !seen[name] && names.length < wanted) { seen[name] = true; names.push(name); } });
    return names;
  } catch (e) { console.warn('suggestionsForSlot error:', e); return []; }
}
window.suggestionsForSlot = suggestionsForSlot;    

 
 
 
 
 
function jumpToGeneratedMeal(name) {
  try {
    showTab('diet');
  } catch (e) {}
  requestAnimationFrame(function () {
    let target = null;
    try {
       
       
      const clean = (typeof cleanMealVariantName === 'function') ? cleanMealVariantName : String;
      const want = clean(name);
      document.querySelectorAll('#diet-meals .diet-card').forEach(function (card) {
        const n = card.getAttribute('data-meal-name');
        if (!target && (n === name || clean(n) === want)) target = card;
      });
      if (target) name = target.getAttribute('data-meal-name') || name;
    } catch (e) {}
    if (target) {
      try { target.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { target.scrollIntoView(); }
      target.classList.remove('vp-meal-flash');
      void target.offsetWidth;    
      target.classList.add('vp-meal-flash');
      setTimeout(function () { target.classList.remove('vp-meal-flash'); }, 2200);
    } else {
       
      showMealInfo(name);
    }
  });
}
window.jumpToGeneratedMeal = jumpToGeneratedMeal;

function renderDietPlanHtml(plan, ar) {
  if (!plan || !plan.diet) return '';
  const d = plan.diet;
  const kcalUnit = ar ? 'سعرة' : 'kcal';
  const pLabel = ar ? 'ب' : 'P', cLabel = ar ? 'ك' : 'C', fLabel = ar ? 'د' : 'F';
  const typeLabels = ar
    ? { breakfast: 'الفطور', lunch: 'الغداء', dinner: 'العشاء', snack: 'وجبة خفيفة' }
    : { breakfast: 'Breakfast', lunch: 'Lunch', dinner: 'Dinner', snack: 'Snack' };
  let html = '<div class="plan-stats">' +
    '<span class="plan-stat-pill"><b>' + d.dailyCalories + '</b> ' + (ar ? 'سعرة/يوم' : 'kcal/day') + '</span>' +
    '<span class="plan-stat-pill"><b>' + d.macros.p + 'g</b> ' + (ar ? 'بروتين' : 'protein') + '</span>' +
    '<span class="plan-stat-pill"><b>' + d.macros.c + 'g</b> ' + (ar ? 'كربهيدرات' : 'carbs') + '</span>' +
    '<span class="plan-stat-pill"><b>' + d.macros.f + 'g</b> ' + (ar ? 'دهون' : 'fat') + '</span>' +
     
     
    '<span class="plan-stat-pill"><i class="fa-solid fa-droplet" style="color:var(--accent);"></i> <b>' + ((typeof waterTargetLiters === 'function' ? waterTargetLiters() : d.hydrationLiters) || '--') + 'L</b> ' + (ar ? 'ماء/يوم' : 'water/day') + '</span>' +
  '</div>';
   
   
   
   
   
   
   
  html += '<div class="plan-split-card diet-plan-card"><div class="plan-meal-schedule" style="display:block;">';
  (d.mealSchedule || []).forEach(function(meal) {
    const tLabel = typeLabels[meal.type] || meal.type;
     
     
     
     
     
     
     
    const mealMacros = (meal.targetMacros || {});
    const macroTags = (meal.targetCalories
      ? '<div class="plan-macro-tags">' +
          '<span class="dmt dmt-kcal"><b>' + meal.targetCalories + '</b> ' + (ar ? 'سعرة' : 'kcal') + '</span>' +
          '<span class="dmt dmt-carbs"><b>' + (mealMacros.c || 0) + 'g</b> ' + (ar ? 'كربوهيدرات' : 'carbs') + '</span>' +
          '<span class="dmt dmt-protein"><b>' + (mealMacros.p || 0) + 'g</b> ' + (ar ? 'بروتين' : 'protein') + '</span>' +
          '<span class="dmt dmt-fat"><b>' + (mealMacros.f || 0) + 'g</b> ' + (ar ? 'دهون' : 'fat') + '</span>' +
        '</div>'
      : '');
    html += '<div class="plan-meal-row">';
     
     
     
    html += '<div class="plan-meal-head">' +
      '<span class="plan-meal-name">' + tLabel + '</span>' +
      macroTags +
    '</div>';
     
     
     
    let sug = null;
    try {
      if (typeof suggestionsForSlot === 'function') sug = suggestionsForSlot(meal.type, meal.targetCalories, 3);
    } catch (e) { sug = null; }
    if (!sug || !sug.length) sug = (meal.suggestions && meal.suggestions.length) ? meal.suggestions : null;    
    if (!sug || !sug.length) sug = pickMealsForType(meal.type, meal.targetCalories);    
    if (sug && sug.length) {
      html += '<div class="plan-food-grid">';
      sug.slice(0, 3).forEach(function(name) {
         
         
         
        const mObj = (function () {
          try { if (window.__voltaMealCards && window.__voltaMealCards.meals) { const c = window.__voltaMealCards.meals.find(x => x && (x.name === name || x.nameEn === name || x.baseName === name)); if (c) return c; } } catch (e) {}
          try { if (window.VoltaMealEngine && typeof VoltaMealEngine.allMeals === 'function') { const eHit = VoltaMealEngine.allMeals().find(x => x && (x.name === name || x.nameEn === name)); if (eHit) return eHit; } } catch (e) {}
          try { if (MEALS_DB && MEALS_DB.length) { const h = MEALS_DB.find(x => x.name === name); if (h) return h; } } catch (e) {}
          try { if (window.VOLTA_MEAL_SEED && window.VOLTA_MEAL_SEED.length) { const s = window.VOLTA_MEAL_SEED.find(x => x.name === name); if (s) return s; } } catch (e) {}
          return MEALS.find(x => x.name === name) || null;
        })();
         
         
        const disp = mObj ? getMealName(mObj) : cleanMealVariantName(name);
        const esc = String(name).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '&quot;');
        html += '<button type="button" class="plan-food-chip plan-food-chip-btn" onclick="jumpToGeneratedMeal(\'' + esc + '\')" aria-label="' + disp + '">' + disp + '</button>';
      });
      html += '</div>';
    }
    html += '</div>';
  });
  html += '</div></div>';
  return html;
}
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
function healSingleMealDietPlan(u) {
  try {
    if (!u || !u.plan || !u.plan.diet) return false;
    const d = u.plan.diet;
    const ms = d.mealSchedule;
    const STD = function (kc, mc) {
      return [
        { type: 'breakfast', portion: 0.25 },
        { type: 'lunch',     portion: 0.30 },
        { type: 'dinner',    portion: 0.30 },
        { type: 'snack',     portion: 0.15 }
      ].map(function (m) {
        return {
          type: m.type,
          targetCalories: Math.round(kc * m.portion),
          targetMacros: {
            p: Math.round(mc.p * m.portion),
            c: Math.round(mc.c * m.portion),
            f: Math.round(mc.f * m.portion)
          },
          suggestions: []
        };
      });
    };
     
    if (!Array.isArray(ms) || ms.length < 2) {
      const kc = d.dailyCalories || 2000;
      const mc = d.macros || { p: 150, c: 200, f: 55 };
      d.mealSchedule = STD(kc, mc);
      d.mealsPerDay = 3;
      if (store.session) { try { saveUser(store.session, u); } catch (e) {} }
      return true;
    }
     
    const hasSnack = ms.some(function (m) { return String(m.type || '').toLowerCase() === 'snack'; });
    if (!hasSnack) {
      const kc = d.dailyCalories || 2000;
      const mc = d.macros || { p: 150, c: 200, f: 55 };
      ms.forEach(function (m) {
        m.targetCalories = Math.round((m.targetCalories || 0) * 0.85);
        if (m.targetMacros) {
          m.targetMacros.p = Math.round((m.targetMacros.p || 0) * 0.85);
          m.targetMacros.c = Math.round((m.targetMacros.c || 0) * 0.85);
          m.targetMacros.f = Math.round((m.targetMacros.f || 0) * 0.85);
        }
        m.suggestions = m.suggestions || [];
      });
      ms.push({
        type: 'snack',
        targetCalories: Math.round(kc * 0.15),
        targetMacros: { p: Math.round(mc.p * 0.15), c: Math.round(mc.c * 0.15), f: Math.round(mc.f * 0.15) },
        suggestions: []
      });
      if (store.session) { try { saveUser(store.session, u); } catch (e) {} }
      return true;
    }
    return false;
  } catch (e) { return false; }
}
window.healSingleMealDietPlan = healSingleMealDietPlan;

function renderDietPlanPanel() {
  try {
    const u = currentUser();
    const panel = document.getElementById('diet-plan-panel');
    const body = document.getElementById('diet-plan-body');
    if (!panel || !body) return;
     
    if (u && u.plan && u.plan.diet) {
      const mealContext = (typeof currentMealContextKey === 'function') ? currentMealContextKey() : '';
      if (mealContext && u.plan.diet.mealContextKey !== mealContext) {
        u.plan.diet.mealContextKey = mealContext;
        (u.plan.diet.mealSchedule || []).forEach(function (meal) {
          meal.suggestions = [];
          meal.suggestionContextKey = mealContext;
        });
        try { if (store.session && typeof saveUser === 'function') saveUser(store.session, u); } catch (e) {}
      }
      healSingleMealDietPlan(u);
    }
    const ar = (store.lang === 'ar');
    if (!u || !u.plan || !u.plan.diet) { panel.style.display = 'none'; return; }
    panel.style.display = 'block';
    const newHtml = renderDietPlanHtml(u.plan, ar);
    if (body.innerHTML !== newHtml) {
      body.innerHTML = newHtml;
      if (typeof applyTranslations === 'function') applyTranslations();
    }
     
    const needsFill = (u.plan.diet.mealSchedule || []).some(m => !m.suggestions || !m.suggestions.length);
    if (window.__R9_DEBUG) console.log('[R9-heal]', JSON.stringify({ needsFill: needsFill, hasDB: !!window.VoltaDB, hasPlan: !!window.VoltaPlan }));
    if (needsFill && window.VoltaPlan && VoltaPlan.populateMealSuggestions) {
      VoltaPlan.populateMealSuggestions(u.plan).then(function () {
        try {
          const body2 = document.getElementById('diet-plan-body');
          const newHtml2 = renderDietPlanHtml(u.plan, ar);
          if (body2 && body2.innerHTML !== newHtml2) {
            body2.innerHTML = newHtml2;
            if (typeof renderPlan === 'function') { try { renderPlan(); } catch (e) {} }
          }
        } catch (e) {}
        if (window.__R9_DEBUG) console.log('[R9-heal-done]');
      }).catch(function (e) { if (window.__R9_DEBUG) console.log('[R9-heal-ERR]', String(e)); });
    }
  } catch(e) { console.warn('renderDietPlanPanel error:', e); }
}
function showMealInfo(name) {
   
   
  let m = null;
  try { if (MEALS_DB && MEALS_DB.length) m = MEALS_DB.find(x=>x.name===name) || null; } catch(e) {}
  if (!m && window.VOLTA_MEAL_SEED && window.VOLTA_MEAL_SEED.length) m = window.VOLTA_MEAL_SEED.find(x=>x.name===name) || null;
  if (!m) m = MEALS.find(x=>x.name===name) || null;
   
   
  if (!m && window.__voltaMealCards && window.__voltaMealCards.meals.length) {
    m = window.__voltaMealCards.meals.find(function (x) { return x && x.name === name; }) || null;
  }
  if (!m) return;
  const ar = (store.lang === 'ar');
  const kcalUnit = ar ? 'سعرة' : 'kcal';
  const pLabel = ar ? 'ب' : 'P';
  const cLabel = ar ? 'ك' : 'C';
  const fLabel = ar ? 'د' : 'F';
  document.getElementById('modal-title').textContent = getMealName(m);
  document.getElementById('modal-desc').textContent = getMealDesc(m);
  document.getElementById('modal-macros').innerHTML = `<span class="macro-pill macro-kcal">${m.kcal} ${kcalUnit}</span><span class="macro-pill macro-p">${pLabel}: ${m.p}g</span><span class="macro-pill macro-c">${cLabel}: ${m.c}g</span><span class="macro-pill macro-f">${fLabel}: ${m.f}g</span>`;
   
  const ingTitle = document.getElementById('modal-ing-title');
  const recTitle = document.getElementById('modal-rec-title');
  ingTitle.textContent = ar ? 'التغذية والمكونات' : 'Nutrition & Ingredients';
  ingTitle.setAttribute('data-ar', 'التغذية والمكونات');
  recTitle.textContent = ar ? 'خطوات التحضير' : 'Recipe Steps';
  recTitle.setAttribute('data-ar', 'خطوات التحضير');
   
   
   
  recTitle.style.display = '';
  document.getElementById('modal-recipe').style.display = '';
  document.getElementById('modal-ingredients').innerHTML = getMealIngredients(m).map(i => `<li>${i}</li>`).join('');
  document.getElementById('modal-recipe').innerHTML = getMealRecipe(m).map(r => `<li>${r}</li>`).join('');
   
   
   
  window.__voltaCurrentMealName = m.name;
  const mlogBtn = document.getElementById('meal-modal-log-btn');
  if (mlogBtn) {
    mlogBtn.removeAttribute('data-ar');
    mlogBtn.style.display = '';
    mlogBtn.setAttribute('onclick', 'logCurrentMealFromModal()');
  }
  openModal('meal-modal');
  setTimeout(applyTranslations, 0);
}
 
 
 
function showGeminiMealInfo(idx) {
  try {
    const displayed = window.__voltaMealCards && window.__voltaMealCards.gemini ? window.__voltaMealCards.meals : null;
    let m = displayed ? (displayed[idx] || null) : null;
    const recBase = geminiMealsToday();
    const rec = recBase ? geminiApplyLang(recBase) : null;
    if (!m && rec) m = (rec.meals || [])[idx] || null;
    if (!m) return;
    const ar = (store.lang === 'ar');
    const kcalUnit = ar ? 'سعرة' : 'kcal';
    const pLabel = ar ? 'ب' : 'P';
    const cLabel = ar ? 'ك' : 'C';
    const fLabel = ar ? 'د' : 'F';
    document.getElementById('modal-title').textContent = geminiDisplayName(m);
    document.getElementById('modal-desc').textContent = ar ? (m.descAr && hasArabicScript(m.descAr) ? m.descAr : getMealDesc(m)) : (m.descEn || m.desc || '');
    const fiberLabel = ar ? 'ألياف' : 'fiber';
    document.getElementById('modal-macros').innerHTML = `<span class="macro-pill macro-kcal">${m.kcal} ${kcalUnit}</span><span class="macro-pill macro-p">${pLabel}: ${m.p}g</span><span class="macro-pill macro-c">${cLabel}: ${m.c}g</span><span class="macro-pill macro-f">${fLabel}: ${m.f}g</span><span class="macro-pill">${fiberLabel}: ${m.fiber || 0}g</span>`;
    const ingTitle = document.getElementById('modal-ing-title');
    const recTitle = document.getElementById('modal-rec-title');
    ingTitle.textContent = ar ? 'المكونات' : 'Ingredients';
    ingTitle.setAttribute('data-ar', 'المكونات');
    const ingList = ar ? getMealIngredients(m) : (m.ingredientsEn || m.ingredients || []);
    document.getElementById('modal-ingredients').innerHTML = (ingList || []).map(i => `<li>${i}</li>`).join('') || '<li>—</li>';
     
    const steps = ar ? getMealRecipe(m) : (m.recipeEn || m.recipe || []);
    const recList = document.getElementById('modal-recipe');
    recTitle.style.display = steps.length ? '' : 'none';
    recList.style.display = steps.length ? '' : 'none';
    recTitle.textContent = ar ? 'خطوات التحضير' : 'Recipe Steps';
    recTitle.setAttribute('data-ar', 'خطوات التحضير');
    recList.innerHTML = steps.map(r => `<li>${r}</li>`).join('');
    window.__voltaCurrentMealName = m.name;
    const mlogBtn = document.getElementById('meal-modal-log-btn');
    if (mlogBtn) {
      mlogBtn.removeAttribute('data-ar');
      mlogBtn.style.display = '';
      mlogBtn.setAttribute('onclick', 'logGeminiMealFromModal(' + idx + ')');
    }
    openModal('meal-modal');
    setTimeout(applyTranslations, 0);
  } catch (e) { console.warn('showGeminiMealInfo error:', e); }
}
window.showGeminiMealInfo = showGeminiMealInfo;
 
function logGeminiMealFromModal(idx) {
  try { logGeminiMeal(idx); } catch (e) {}
}
window.logGeminiMealFromModal = logGeminiMealFromModal;
 
function logCurrentMealFromModal() {
  try {
    const name = window.__voltaCurrentMealName;
    if (!name) return;
    logAIMeal(name, -1);    
     
    try { if (window.VoltaSounds) VoltaSounds.play('success'); } catch (e) {}
    try { closeModal('meal-modal'); } catch (e) {}
  } catch (e) { console.warn('logCurrentMealFromModal error:', e); }
}

function renderCalc() {
  const u = currentUser(), p = u.profile;
  const imp = (window.VoltaFeatures && VoltaFeatures.getUnits && VoltaFeatures.getUnits() === 'imperial');
  document.getElementById('calc-current-display').textContent = (window.VoltaFeatures && VoltaFeatures.fmtWeight) ? VoltaFeatures.fmtWeight(p.weight) : (p.weight + ' kg');
   
   
   
   
   
   
   
   
   
  const targetInput = document.getElementById('calc-target-only');
  if (targetInput && !targetInput.value) {
    let autoTarget;
     
    if (u.survey && u.survey.weight_goal) {
      const wg = String(u.survey.weight_goal).replace(/[^0-9.]/g, '');
      if (wg && parseFloat(wg) > 0) autoTarget = parseFloat(wg);
    }
     
    if (!autoTarget && u.goalPlan && u.goalPlan.targetWeight) {
      autoTarget = parseFloat(u.goalPlan.targetWeight);
    }
     
    if (!autoTarget) {
      const heightInches = p.height / 2.54;
      const inchesOver5Ft = Math.max(0, heightInches - 60);
      const idealWeight = p.gender === 'Female' ? 45.5 + (2.3 * inchesOver5Ft) : 50 + (2.3 * inchesOver5Ft);
      if (p.goal === 'Lose weight') {
        autoTarget = Math.max(idealWeight, p.weight * 0.93);
      } else if (p.goal === 'Build muscle') {
        autoTarget = p.weight * 1.05;
      } else {
        autoTarget = idealWeight;
      }
    }
     
    if (!autoTarget || autoTarget < 30 || autoTarget > 300) autoTarget = p.weight;
    targetInput.value = autoTarget.toFixed(1);
  }
   
   
  setTimeout(autoCalculateGoal, 150);
}
 
 
 
 
 
 
 
 
 
let _autoCalcTimer = null;
function autoCalculateGoal() {
   
  if (_autoCalcTimer) clearTimeout(_autoCalcTimer);
  _autoCalcTimer = setTimeout(function() {
    try {
      const val = parseFloat(document.getElementById('calc-target-only').value);
      if (!val || val < 30 || val > 300) return;  
      calculateGoalFancy();
    } catch(e) {   }
  }, 400);
}
 
 
function prefillCalcTarget() {
  try {
    const u = currentUser();
    if (!u) return;
    const input = document.getElementById('calc-target-only');
    if (!input) return;
     
    if (input.value && parseFloat(input.value) > 0) return;
     
    if (u.goalPlan && u.goalPlan.targetWeight) {
      input.value = u.goalPlan.targetWeight;
       
      setTimeout(autoCalculateGoal, 100);
      return;
    }
     
    if (u.survey && u.survey.weight_goal) {
      const wg = String(u.survey.weight_goal).replace(/[^0-9.]/g, '');
      if (wg) {
        input.value = wg;
        setTimeout(autoCalculateGoal, 100);
        return;
      }
    }
     
    if (u.profile && u.profile.weight && u.survey && u.survey.goal) {
      const w = u.profile.weight;
      const g = u.survey.goal;
      let target = w;
      if (g === 'Lose weight') target = Math.round((w * 0.9) * 10) / 10;
      else if (g === 'Build muscle') target = Math.round((w * 1.05) * 10) / 10;
      else if (g === 'Improve endurance') target = Math.round((w * 0.95) * 10) / 10;
      else target = w;  
      if (target > 0) {
        input.value = target;
        setTimeout(autoCalculateGoal, 100);
      }
    }
  } catch(e) { console.warn('prefillCalcTarget error:', e); }
}
function calculateGoalFancy() {
  const u = currentUser(), p = u.profile, s = u.survey;
  const current = p.weight;
  const target = parseFloat(document.getElementById('calc-target-only').value);
  if (!target) { alert("Please enter a target weight."); return; }
  if (target < 30 || target > 300) { alert("Target weight must be between 30 and 300 kg."); return; }
  const diff = current - target;
  const totalKcal = Math.abs(diff) * 7700;
  let bmr = (p.gender === 'Female')
    ? (10 * current) + (6.25 * p.height) - (5 * p.age) - 161
    : (10 * current) + (6.25 * p.height) - (5 * p.age) + 5;
  let days = s?.schedule || '3-4';
  let af = (days === '1-2' || days === '1-2 days') ? 1.25 : (days === '3-4' || days === '3-4 days') ? 1.375 : (days === '5+' || days === '5+ days') ? 1.5 : 1.6;
  let tdee = bmr * af;
  const sessions = u.sessions || [];
  const weekAgo = Date.now() - 7 * 864e5;
  const exCal = sessions.filter(s => new Date(s.date).getTime() >= weekAgo).reduce((a, s) => a + kcalForSession(s), 0);
  const dailyExBurn = exCal / 7;
  let dailyDeficit = 500;
  if (diff < 0) dailyDeficit = 300;
  let totalDailyBurn = tdee + dailyExBurn;
  let daysNeeded = Math.ceil(totalKcal / dailyDeficit);
  let targetDate = new Date(); targetDate.setDate(targetDate.getDate() + daysNeeded);
   
   
   
  u.goalPlan = {
    startWeight: u.goalPlan?.startWeight || current,
    targetWeight: target,
    targetDate: targetDate.toISOString().slice(0, 10),
    daysNeeded: daysNeeded,
    targetCals: Math.round(tdee + (diff > 0 ? -dailyDeficit : dailyDeficit)),
    tdee: Math.round(tdee),
    dailyDeficit: dailyDeficit,
    dailyExBurn: Math.round(dailyExBurn),
    totalDailyBurn: Math.round(totalDailyBurn),
    startDate: u.goalPlan?.startDate || localDateStr(),
    savedAt: Date.now(),
    goalUpdatedAt: Date.now()
  };
  saveUser(store.session, u);
  const targetDisp = (window.VoltaFeatures && VoltaFeatures.fmtWeight) ? VoltaFeatures.fmtWeight(target) : (target + ' kg');
  document.getElementById('calc-fancy-result').classList.remove('hidden');
  document.getElementById('calc-fancy-result').innerHTML = `
    <div class="calc-result-days">${daysNeeded}</div>
    <div class="calc-result-label" data-ar="أيام للوصول إلى ${targetDisp}">Days to reach ${targetDisp}</div>
    <div style="text-align:center; margin-bottom:16px;"><small><span data-ar="التاريخ المستهدف: ">Target Date: </span><b>${targetDate.toLocaleDateString()}</b></small></div>
    <div style="text-align:center; margin-bottom:16px;"><small data-ar="تم تحديث لوحة التحكم بهذا الهدف.">Dashboard updated with this goal.</small></div>
    <div class="calc-result-grid">
      <div class="calc-result-item"><b>${Math.round(tdee)}</b><small data-ar="الصيانة اليومية (TDEE)">Daily Maintenance (TDEE)</small></div>
      <div class="calc-result-item"><b>${Math.round(dailyExBurn)}</b><small data-ar="متوسط حرق التمرين">Avg Exercise Burn</small></div>
      <div class="calc-result-item"><b>${Math.round(totalDailyBurn)}</b><small data-ar="إجمالي الحرق اليومي">Total Daily Burn</small></div>
      <div class="calc-result-item"><b>${dailyDeficit}</b><small data-ar="عجز ${diff > 0 ? 'يومي' : 'فائض يومي'}">Daily ${diff > 0 ? 'Deficit' : 'Surplus'}</small></div>
    </div>
  `;
  setTimeout(applyTranslations, 0);
   
  try { renderHome(); } catch(e) {}
}

 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
function autoSetGoalWeight() {
  try {
    const u = currentUser();
    if (!u || !u.profile) { alert('Please complete your profile first.'); return; }
    const p = u.profile;
    const s = u.survey || {};
    const goal = s.goal || p.goal || 'Lose weight';
    const current = p.weight || 70;
     
    const heightInches = (p.height || 170) / 2.54;
    const inchesOver5Ft = Math.max(0, heightInches - 60);
    const ibw = (p.gender === 'Female')
      ? (45.5 + 2.3 * inchesOver5Ft)
      : (50   + 2.3 * inchesOver5Ft);
    let target;
    if (goal === 'Build muscle') {
      target = current + 3;   
    } else if (goal === 'Lose weight') {
      target = Math.max(ibw - 5, current * 0.90);   
    } else if (goal === 'Improve endurance') {
      target = ibw;
    } else {
      target = ibw;   
    }
     
    target = Math.max(30, Math.min(300, target));
    target = Math.round(target * 10) / 10;
     
    const targetInput = document.getElementById('calc-target-only');
    if (!targetInput) return;
    targetInput.value = target.toFixed(1);
     
    targetInput.dispatchEvent(new Event('input', { bubbles: true }));
     
    try {
      targetInput.style.transition = 'background-color .3s ease';
      targetInput.style.backgroundColor = 'var(--accent-soft)';
      setTimeout(function() { targetInput.style.backgroundColor = ''; }, 600);
    } catch(e) {}
  } catch(e) {
    console.warn('autoSetGoalWeight error:', e);
    alert('Could not compute a goal weight. Please complete your profile first.');
  }
}

 
 
 
 
 
function autoSetGoalWeightFromProfile() {
  try {
    const u = currentUser();
    if (!u || !u.profile) { alert('Please complete your profile first.'); return; }
    const p = u.profile;
    const s = u.survey || {};
    const goal = s.goal || p.goal || 'Lose weight';
    const current = p.weight || 70;
    const heightInches = (p.height || 170) / 2.54;
    const inchesOver5Ft = Math.max(0, heightInches - 60);
    const ibw = (p.gender === 'Female')
      ? (45.5 + 2.3 * inchesOver5Ft)
      : (50   + 2.3 * inchesOver5Ft);
    let target;
    if (goal === 'Build muscle') {
      target = current + 3;
    } else if (goal === 'Lose weight') {
      target = Math.max(ibw - 5, current * 0.90);
    } else if (goal === 'Improve endurance') {
      target = ibw;
    } else {
      target = ibw;
    }
    target = Math.max(30, Math.min(300, target));
    target = Math.round(target * 10) / 10;
     
    const diff = current - target;
    const totalKcal = Math.abs(diff) * 7700;
    const bmr = (p.gender === 'Female')
      ? (10 * current) + (6.25 * p.height) - (5 * p.age) - 161
      : (10 * current) + (6.25 * p.height) - (5 * p.age) + 5;
    const days = s?.schedule || '3-4';
    const af = (days === '1-2' || days === '1-2 days') ? 1.25 : (days === '3-4' || days === '3-4 days') ? 1.375 : (days === '5+' || days === '5+ days') ? 1.5 : 1.6;
    const tdee = bmr * af;
    const sessions = u.sessions || [];
    const weekAgo = Date.now() - 7 * 864e5;
    const exCal = sessions.filter(x => new Date(x.date).getTime() >= weekAgo).reduce((a, x) => a + kcalForSession(x), 0);
    const dailyExBurn = exCal / 7;
    const dailyDeficit = diff < 0 ? 300 : 500;
    const totalDailyBurn = tdee + dailyExBurn;
    const daysNeeded = Math.max(1, Math.ceil(totalKcal / dailyDeficit));
    const targetDate = new Date(); targetDate.setDate(targetDate.getDate() + daysNeeded);
     
    u.goalPlan = {
      startWeight: u.goalPlan?.startWeight || current,
      targetWeight: target,
      targetDate: targetDate.toISOString().slice(0, 10),
      daysNeeded: daysNeeded,
      targetCals: Math.round(tdee + (diff > 0 ? -dailyDeficit : dailyDeficit)),
      tdee: Math.round(tdee),
      dailyDeficit: dailyDeficit,
      dailyExBurn: Math.round(dailyExBurn),
      totalDailyBurn: Math.round(totalDailyBurn),
      startDate: u.goalPlan?.startDate || localDateStr(),
      savedAt: Date.now(),
      goalUpdatedAt: Date.now()
    };
    saveUser(store.session, u);
     
    try { renderProfile(); renderHome(); } catch(e) {}
     
    const ar = (store.lang === 'ar');
    const msg = ar ? 'تم ضبط الوزن المستهدف على ' + target.toFixed(1) + ' كجم' : 'Goal weight set to ' + target.toFixed(1) + ' kg';
     
    try {
      let toast = document.getElementById('auto-goal-toast');
      if (!toast) {
        toast = document.createElement('div');
        toast.id = 'auto-goal-toast';
        toast.style.cssText = 'position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:var(--green);color:#fff;padding:12px 20px;border-radius:10px;font-size:.9rem;font-weight:600;z-index:99999;box-shadow:0 4px 12px rgba(0,0,0,.2);opacity:0;transition:opacity .3s ease;';
        document.body.appendChild(toast);
      }
      toast.textContent = '✓ ' + msg;
      toast.style.opacity = '1';
      setTimeout(function() { toast.style.opacity = '0'; }, 2500);
    } catch(e) {}
  } catch(e) {
    console.warn('autoSetGoalWeightFromProfile error:', e);
    alert('Could not compute a goal weight. Please complete your profile first.');
  }
}

 
let deState = { step: 1, view: 'front', muscles: [], numDays: 7, daysOfWeek: [], workouts: [], currentWorkout: 0, initialized: false, dailyPlan: null, currentDay: 0, restUntil: 0, restDone: false, wizardOpen: false, aiAssist: { form: false, reps: false } };

 
 
 
 
function saveDailyPlan() {
  try {
    const u = currentUser();
    if (!u) return;
    u.dailyPlan = {
      muscles: deState.muscles,
      numDays: deState.numDays,
      daysOfWeek: deState.daysOfWeek,
      dailyPlan: deState.dailyPlan,
      currentDay: deState.currentDay,
      view: deState.view,
       
       
       
      source: deState.planSource || 'custom',
      savedAt: Date.now(),
       
       
       
      currentDayDate: (typeof localDateStr === 'function') ? localDateStr() : null
    };
    saveUser(store.session, u);
  } catch(e) { console.warn('saveDailyPlan error:', e); }
}

 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
function rolloverDailyPlanIfNeeded() {
  try {
    const u = currentUser();
    if (!u || !u.dailyPlan || !u.dailyPlan.dailyPlan) return false;
    const today = (typeof localDateStr === 'function') ? localDateStr() : null;
    if (!today) return false;
    const savedDay = u.dailyPlan.currentDayDate;
     
     
    if (!savedDay) {
      u.dailyPlan.currentDayDate = today;
      saveUser(store.session, u);
      return false;
    }
     
    if (savedDay === today) return false;
     
    const cd = u.dailyPlan.currentDay || 0;
    if (u.dailyPlan.dailyPlan[cd]) {
       
      if (u.dailyPlan.dailyPlan[cd].workouts) {
        u.dailyPlan.dailyPlan[cd].workouts.forEach(function(w) { w.done = false; });
      }
       
      u.dailyPlan.dailyPlan[cd].completed = false;
      u.dailyPlan.dailyPlan[cd].completedAt = null;
    }
     
    deState.dailyPlan = u.dailyPlan.dailyPlan;
    deState.currentDay = cd;
    if (deState.dailyPlan[cd] && deState.dailyPlan[cd].workouts) {
      deState.workouts = deState.dailyPlan[cd].workouts;
    }
    deState.currentWorkout = 0;
    deState.restUntil = 0;
    deState.restDone = false;
     
    u.dailyPlan.currentDayDate = today;
    saveUser(store.session, u);
    return true;   
  } catch(e) { console.warn('rolloverDailyPlanIfNeeded error:', e); return false; }
}
function loadDailyPlan() {
  try {
    const u = currentUser();
    if (!u || !u.dailyPlan) return false;
    const p = u.dailyPlan;
    if (!p.dailyPlan || !p.dailyPlan.length) return false;
     
     
     
     
    try { rolloverDailyPlanIfNeeded(); } catch(e) {}
     
    const p2 = u.dailyPlan || p;
    deState.muscles = p2.muscles || [];
    deState.numDays = p2.numDays || 7;
    deState.daysOfWeek = p2.daysOfWeek || [];
    deState.dailyPlan = p2.dailyPlan;
    deState.currentDay = Math.min(p2.currentDay || 0, p2.dailyPlan.length - 1);
    deState.view = p2.view || 'front';
    deState.workouts = deState.dailyPlan[deState.currentDay].workouts || [];
     
     
     
     
     
     
    if (deState.dailyPlan.length) {
      let needSave = false;
      for (let d = 0; d < deState.dailyPlan.length; d++) {
        const day = deState.dailyPlan[d];
        if (!day) continue;
        const before = (day.workouts || []).length;
        day.workouts = dedupeDayWorkouts(day.workouts || []);
        if ((day.workouts.length !== before) && deState.muscles.length) {
          const mus = day.muscleGroups || deState.muscles;
          topUpDayWorkouts(day.workouts, mus, 4);
        }
        if (day.workouts.length !== before) needSave = true;
      }
      deState.workouts = deState.dailyPlan[deState.currentDay].workouts || [];
      if (needSave) {
        mirrorDailyListsToPlan();    
        saveDailyPlan();             
      }
    }
     
    let cw = 0;
    for (let i = 0; i < deState.workouts.length; i++) { if (!deState.workouts[i].done) { cw = i; break; } cw = i + 1; }
    deState.currentWorkout = Math.min(cw, deState.workouts.length);
    deState.step = 4;
    deState.initialized = true;
    return true;
  } catch(e) { console.warn('loadDailyPlan error:', e); return false; }
}
function clearDailyPlan() {
  try {
    const u = currentUser();
    if (!u) return;
    delete u.dailyPlan;
    saveUser(store.session, u);
  } catch(e) { console.warn('clearDailyPlan error:', e); }
}

 
 
 
 
 
 
 
 
 
 
 
function migratePlansV27() {
  try {
    const u = currentUser();
    if (!u || u.v27WorkoutFormula) return;
    u.v27WorkoutFormula = true;
    let touched = false;
     
    if (u.survey && u.survey.time === '60+ minutes') { u.survey.time = '45 minutes'; touched = true; }
    const target = (typeof getTargetWorkoutsPerDay === 'function') ? getTargetWorkoutsPerDay() : 5;
     
     
    if (u.dailyPlan && Array.isArray(u.dailyPlan.dailyPlan)) {
      u.dailyPlan.dailyPlan.forEach(function (day) {
        if (!day || !Array.isArray(day.workouts)) return;
        day.workouts.forEach(function (w) {
          if (w && w.sets !== 2) { w.sets = 2; touched = true; }
        });
        if (day.workouts.length > target) {
          const done = day.workouts.filter(function (w) { return w && w.done; });
          const rest = day.workouts.filter(function (w) { return !(w && w.done); });
          day.workouts = done.concat(rest).slice(0, Math.max(target, done.length));
          touched = true;
        }
      });
    }
     
    if (u.plan && u.plan.workout && Array.isArray(u.plan.workout.schedule)) {
      u.plan.workout.schedule.forEach(function (day) {
        if (!day || !Array.isArray(day.exercises)) return;
        day.exercises.forEach(function (ex) {
          if (ex && ex.sets !== 2) { ex.sets = 2; touched = true; }
        });
        if (day.exercises.length > target) { day.exercises = day.exercises.slice(0, target); touched = true; }
      });
    }
    if (touched) saveUser(store.session, u);
  } catch (e) { console.warn('migratePlansV27 error:', e); }
}
window.migratePlansV27 = migratePlansV27;

 
 
 
 
 
 
 
 
 
 
 
function migratePlansV28() {
  try {
    const u = currentUser();
    if (!u || u.v28Formula) return;
    u.v28Formula = true;
    let touched = false;
    const target = (typeof getTargetWorkoutsPerDay === 'function') ? getTargetWorkoutsPerDay() : 12;
    const groups = (typeof V28_FORMULA_GROUPS !== 'undefined') ? V28_FORMULA_GROUPS : ['Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core'];
     
    if (u.dailyPlan && Array.isArray(u.dailyPlan.dailyPlan)) {
      u.dailyPlan.dailyPlan.forEach(function (day) {
        if (!day || !Array.isArray(day.workouts)) return;
        day.workouts.forEach(function (w) {
          if (w && w.sets !== 2) { w.sets = 2; touched = true; }
        });
        if (day.workouts.length > target) {
          const done = day.workouts.filter(function (w) { return w && w.done; });
          const rest = day.workouts.filter(function (w) { return !(w && w.done); });
          day.workouts = done.concat(rest).slice(0, Math.max(target, done.length));
          touched = true;
        } else if (day.workouts.length < target) {
           
          const before = day.workouts.length;
          topUpDayWorkouts(day.workouts, groups, target);
          if (day.workouts.length !== before) touched = true;
        }
         
        day.workouts.forEach(function (w) {
          if (w && w.sets !== 2) { w.sets = 2; touched = true; }
        });
      });
    }
     
    if (u.plan && u.plan.workout && Array.isArray(u.plan.workout.schedule)) {
      u.plan.workout.schedule.forEach(function (day) {
        if (!day || !Array.isArray(day.exercises)) return;
        day.exercises.forEach(function (ex) {
          if (ex && ex.sets !== 2) { ex.sets = 2; touched = true; }
        });
        if (day.exercises.length > target) { day.exercises = day.exercises.slice(0, target); touched = true; }
      });
    }
    if (touched) saveUser(store.session, u);
  } catch (e) { console.warn('migratePlansV28 error:', e); }
}
window.migratePlansV28 = migratePlansV28;

 
 
 
 
 
 
 
 
 
 
 
 
 
 
function dePlanHubHtml(u, ar) {
  const hasPlan = !!(u.plan && u.plan.workout);
  const w = hasPlan ? u.plan.workout : {};
  const split = w.splitType || 'Custom';
  const dpw = w.daysPerWeek || (w.schedule ? w.schedule.length : 0) || 0;
  const spm = w.sessionMinutes || 30;
  let html = '<div class="panel daily-exercise-container">' +
    '<div class="de-step-title" data-ar="خطتك التدريبية">' + (ar ? 'خطتك التدريبية' : 'Your Training Plan') + '</div>';
  if (hasPlan) {
    html += '<div class="de-step-desc" data-ar="ابدأ تمرين اليوم، أو اطّلع على خطتك، أو أنشئ خطة جديدة.">' +
      (ar ? 'ابدأ تمرين اليوم، أو اطّلع على خطتك، أو أنشئ خطة جديدة.' : 'Start today\u2019s workout, view your plan, or create a new one.') + '</div>' +
      '<div class="plan-stats" style="margin:14px 0 4px;">' +
        '<span class="plan-stat-pill"><b>' + split + '</b> ' + (ar ? 'تقسيم' : 'split') + '</span>' +
        '<span class="plan-stat-pill"><b>' + dpw + '</b> ' + (ar ? 'أيام/أسبوع' : 'days/week') + '</span>' +
        '<span class="plan-stat-pill"><b>' + spm + '</b> ' + (ar ? 'دقيقة/جلسة' : 'min/session') + '</span>' +
      '</div>' +
      '<button class="btn primary" style="width:100%;margin-top:20px;" onclick="openPlanScheduleSetup()"><i class="fa-solid fa-play"></i> <span data-ar="ابدأ بهذه الخطة">' + (ar ? 'ابدأ بهذه الخطة' : 'Train This Plan') + '</span></button>' +
      '<button class="btn ghost" style="width:100%;margin-top:10px;" onclick="openPlanViewPopup()"><i class="fa-solid fa-eye"></i> <span data-ar="عرض خطتي الحالية">' + (ar ? 'عرض خطتي الحالية' : 'View Current Plan') + '</span></button>';
  } else {
    html += '<div class="de-step-desc" data-ar="لا توجد خطة بعد. ابدأ خطة جديدة الآن — تستغرق دقيقة واحدة فقط.">' +
      (ar ? 'لا توجد خطة بعد. ابدأ خطة جديدة الآن — تستغرق دقيقة واحدة فقط.' : 'No plan yet. Start a new one now — it only takes a minute.') + '</div>';
  }
  html += '<button class="btn ' + (hasPlan ? 'ghost' : 'primary') + '" style="width:100%;margin-top:10px;" onclick="openDeWizard()"><i class="fa-solid fa-wand-magic-sparkles"></i> <span data-ar="بدء خطة جديدة">' + (ar ? 'بدء خطة جديدة' : 'Start a New Plan') + '</span></button>' +
    '<button class="btn ghost" style="width:100%;margin-top:10px;" onclick="openWorkoutBuilder()"><i class="fa-solid fa-hammer"></i> <span data-ar="إنشاء تمرين مخصص">' + (ar ? 'إنشاء تمرين مخصص' : 'Build a Custom Workout') + '</span></button>' +
    '</div>';
  return html;
}
 
 
 
function openDeWizard() {
  deState.wizardOpen = true;
  deState.planChoiceMade = true;
  deState.planSource = 'custom';
  deState.planMode = 'wizard';
  deState.step = 1;
  renderDailyExercise();
}
 
 
function deBackToHub() {
  deState.wizardOpen = false;
  deState.step = 0;
  renderDailyExercise();
}

 
function dismissDePlanChoice() { openDeWizard(); }

 
 
 
 
 
function openPlanViewPopup() {
  try {
    const u = currentUser();
    const ar = (store.lang === 'ar');
    if (!u || !u.plan || !u.plan.workout) return;
    const w = u.plan.workout;
    const body = document.getElementById('plan-view-body');
    if (!body) return;
    const sub = document.getElementById('plan-view-sub');
    var uniqueScheduleDays = dedupeFullPlanViewerDays(w.schedule || []).length;
    if (sub) {
      sub.textContent = (w.splitType || 'Custom') + ' · ' +
        (uniqueScheduleDays || w.daysPerWeek || 0) + (ar ? ' أيام/أسبوع · ' : ' days/week · ') +
        (w.sessionMinutes || 30) + (ar ? ' دقيقة/جلسة' : ' min/session');
    }
    let html = '<div class="plan-schedule">';
    var sched = w.schedule || [];
     
     
     
     
     
     
    var seen = {}, dupLabels = false, deduped = [];
    sched.forEach(function (d, idx) {
      var raw = String(d.day || '').trim().toLowerCase();
      var k = raw.slice(0, 3) || ('day-' + idx);
      if (seen[k]) { dupLabels = true; return; }
      seen[k] = true; deduped.push(d);
    });
    sched = deduped;
     
     
    var VISIBLE_CHIPS = 7;
    var pvDayCard = function (label, day, cardIdx, isToday) {
      var exs = day.exercises || [];
      var h = '<div class="plan-day">';
      h += '<div class="plan-day-header"><span class="plan-day-name-wrap"><b>' + label + '</b>' +
        (isToday ? ' <span style="display:inline-block;background:var(--accent);color:#fff;font-size:.62rem;font-weight:800;padding:2px 7px;border-radius:999px;vertical-align:middle;margin-left:4px;">' + (ar ? 'اليوم' : 'Today') + '</span>' : '') +
        '<span class="plan-day-count">' + exs.length + (ar ? ' تمرين' : ' exercises') + '</span></span>' +
        ' <span class="plan-day-focus">' + (day.focus || '') + '</span></div>';
      h += '<div class="plan-day-exercises">';
      h += exs.slice(0, VISIBLE_CHIPS).map(function (ex) { return '<span class="plan-exercise-tag">' + ex.name + '</span>'; }).join('');
      if (exs.length > VISIBLE_CHIPS) {
        h += exs.slice(VISIBLE_CHIPS).map(function (ex) { return '<span class="plan-exercise-tag" data-extra="' + cardIdx + '" hidden>' + ex.name + '</span>'; }).join('');
        h += '<button type="button" class="plan-more-toggle" id="pvr-btn-' + cardIdx + '" data-open="0" onclick="togglePlanDayMore(' + cardIdx + ')">+' + (exs.length - VISIBLE_CHIPS) + (ar ? ' المزيد' : ' more') + '</button>';
      }
      h += '</div>';
      if (day.cardio && day.cardio.type) {
        h += '<div class="plan-cardio"><i class="fa-solid fa-heart-pulse" style="color:var(--red);"></i> ' + day.cardio.type + (day.cardio.duration ? ' · ' + day.cardio.duration + 'min' : '') + (day.cardio.intensity ? ' · ' + day.cardio.intensity : '') + '</div>';
      }
      h += '</div>';
      return h;
    };
     
     
     
     
     
     
    var WEEK_EN = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    var WEEK_AR = ['الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت', 'الأحد'];
    var todayKey3 = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'][new Date().getDay()];
    var weekdayMap = null;
    if (!dupLabels && sched.length) {
      weekdayMap = [null, null, null, null, null, null, null];
      var allWeekday = true;
      sched.forEach(function (d) {
        var k = (d.day || '').trim().toLowerCase().slice(0, 3);
        var idx = -1;
        for (var wi = 0; wi < 7; wi++) { if (WEEK_EN[wi].toLowerCase().slice(0, 3) === k) { idx = wi; break; } }
        if (idx < 0 || weekdayMap[idx]) allWeekday = false;
        else weekdayMap[idx] = d;
      });
      if (!allWeekday) weekdayMap = null;
    }
    if (weekdayMap) {
      var pvCardIdx = 0;
      for (var pvWi = 0; pvWi < 7; pvWi++) {
        var pvDay = weekdayMap[pvWi];
        var pvName = ar ? WEEK_AR[pvWi] : WEEK_EN[pvWi];
        var pvIsToday = WEEK_EN[pvWi].toLowerCase().slice(0, 3) === todayKey3;
        if (pvDay) {
          html += pvDayCard(pvName, pvDay, pvCardIdx++, pvIsToday);
        } else {
          html += '<div class="plan-day plan-rest-day" style="opacity:.75;">' +
            '<div class="plan-day-header"><span class="plan-day-name-wrap"><b>' + pvName + '</b>' +
            (pvIsToday ? ' <span style="display:inline-block;background:var(--accent);color:#fff;font-size:.62rem;font-weight:800;padding:2px 7px;border-radius:999px;vertical-align:middle;margin-left:4px;">' + (ar ? 'اليوم' : 'Today') + '</span>' : '') +
            '<span class="plan-day-count">' + (ar ? 'تعافي' : 'recover') + '</span></span>' +
            ' <span class="plan-day-focus" style="background:var(--accent-soft);color:var(--accent);">' + (ar ? 'يوم راحة' : 'Rest day') + '</span></div>' +
            '<div class="plan-day-exercises"><span class="plan-rest-note">' +
            (ar ? 'لا توجد تمارين مجدولة — دع جسمك يتعافى: امشِ قليلًا، تمدد، ونم جيدًا.' : 'No training scheduled — let your body recover: light walk, stretch, and sleep well.') + '</span></div>' +
            '</div>';
        }
      }
    } else {
      sched.forEach(function (day, di) {
        var label = day.day || '';
        if (dupLabels || !label) label = ar ? ('يوم ' + (di + 1)) : ('Day ' + (di + 1));
        html += pvDayCard(label, day, di, false);
      });
       
       
       
      if (sched.length < 7) {
        var restN = Math.max(0, 7 - sched.length);
        html += '<div class="plan-day plan-rest-day" style="opacity:.75;">' +
          '<div class="plan-day-header"><span class="plan-day-name-wrap"><b>' + (ar ? 'بين الأيام' : 'In between') + '</b>' +
          '<span class="plan-day-count">' + (ar ? 'تعافي' : 'recover') + '</span></span>' +
          ' <span class="plan-day-focus" style="background:var(--accent-soft);color:var(--accent);">' + (ar ? 'يوم راحة' : 'Rest day') + '</span></div>' +
          '<div class="plan-day-exercises"><span class="plan-rest-note">' +
          (ar ? (restN + ' أيام راحة موزعة بين أيام تدريبك — امشِ وتمدد ونم جيدًا.')
              : (restN + ' rest days spread between your training days — light walk, stretch, and sleep well.')) + '</span></div>' +
          '</div>';
      }
    }
    html += '</div>';
     
     
     
     
    body.innerHTML = html;
    if (typeof applyTranslations === 'function') applyTranslations();
    openModal('plan-view-modal');
  } catch (e) { console.warn('openPlanViewPopup error:', e); }
}
function closePlanViewPopup() { try { closeModal('plan-view-modal'); } catch (e) {} }

 
 
 
function toolbarViewCurrentPlan() {
  const u = currentUser();
  const ar = (store.lang === 'ar');
  if (!u || !u.plan || !u.plan.workout) {
    try {
      showVoltaToast(ar ? 'لا توجد خطة بعد — اضغط "بدء خطة جديدة" أولاً'
                        : 'No plan yet — tap "Start a New Plan" first', 'info');
    } catch (e) {}
    return;
  }
  openPlanViewPopup();
}

 
 
 
function togglePlanDayMore(di) {
  try {
    var scope = document.getElementById('plan-view-body');
    if (!scope) return;
    var extras = scope.querySelectorAll('span.plan-exercise-tag[data-extra="' + di + '"]');
    var btn = document.getElementById('pvr-btn-' + di);
    if (!extras.length || !btn) return;
    var ar = (store.lang === 'ar');
    var open = btn.getAttribute('data-open') === '1';
    for (var i = 0; i < extras.length; i++) {
      if (open) extras[i].setAttribute('hidden', '');
      else extras[i].removeAttribute('hidden');
    }
    btn.setAttribute('data-open', open ? '0' : '1');
    btn.textContent = open
      ? '+' + extras.length + (ar ? ' المزيد' : ' more')
      : (ar ? 'عرض أقل' : 'Show less');
    if (open) {
      var card = btn.closest ? btn.closest('.plan-day') : null;
      if (card && card.scrollIntoView) { try { card.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) {} }
    }
  } catch (e) { console.warn('togglePlanDayMore error:', e); }
}

 
 
 
 
 
 
 
 
 
 
 
 
 
var V28_FORMULA_GROUPS = ['Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core'];
function workoutsPerGroupPerDay(minutes) {
  const m = Math.max(15, Math.min(45, Math.round(Number(minutes) || 15)));
  return (m >= 45) ? 5 : (m >= 30 ? 4 : 2);    
}
window.workoutsPerGroupPerDay = workoutsPerGroupPerDay;
 
 
function workoutsPerSession(minutes, groupCount) {
  const g = Math.max(1, groupCount || V28_FORMULA_GROUPS.length);
  return workoutsPerGroupPerDay(minutes) * g;
}
window.workoutsPerSession = workoutsPerSession;
function getTargetWorkoutsPerDay() {
   
   
  const goalMin = (typeof getDailyGoalMinutes === 'function') ? getDailyGoalMinutes() : 30;
  return workoutsPerSession(goalMin);
}
 
 
function buildDeTopUpPool(muscleGroups, existingNames) {
  const pool = [];
  const seen = {};
  (existingNames || []).forEach(n => { seen[n] = true; });
   
   
   
  const noEquip = userHasNoEquipment();
  const _uEq = (typeof currentUser === 'function' && currentUser()) || {};
  const _eqRaw = String((_uEq.survey && _uEq.survey.equipment) || '').toLowerCase();
  const _hasDb = !noEquip && /dumbbell|\bdb\b|دمبل/.test(_eqRaw);
  const _hasKb = !noEquip && /kettlebell|\bkb\b|كيتل/.test(_eqRaw);
  const _hasBands = !noEquip && /band|أحزمة|حزام/.test(_eqRaw);
  const _hasBarbell = !noEquip && /barbell|بار/.test(_eqRaw);
  const _hasPullup = !noEquip && /pull[- ]?up|chin[- ]?up|عقلة/.test(_eqRaw);
  const _hasMat = !noEquip && /mat|yoga|سجادة/.test(_eqRaw);
  const _hasRope = !noEquip && /rope|حبل/.test(_eqRaw);
  const _hasBench = !noEquip && /bench|بنش/.test(_eqRaw);
  const _hasBars = !noEquip && /push[- ]?up\s*bar|مقابض/.test(_eqRaw);
  const _hasRoller = !noEquip && /ab\s*roller|wheel|عجلة/.test(_eqRaw);
  const _hasBall = !noEquip && /stability\s*ball|swiss\s*ball|كرة/.test(_eqRaw);
  const _hasMachine = !noEquip && /machine|cable|full gym|gym/.test(_eqRaw);
  const _allowedForHomeEq = (name, dbEq) => {
    const e = String(dbEq || 'Bodyweight').toLowerCase();
    const needsBar = workoutNeedsBarOrRig(name) || !!WORKOUT_DB_NEEDS_EQUIP[name];
    if (noEquip) return e === 'bodyweight' && !needsBar;
    if (e === 'bodyweight') return !needsBar || _hasPullup;
    if (e === 'dumbbell') return _hasDb;
    if (e === 'kettlebell') return _hasKb || _hasDb;
    if (e === 'bands') return _hasBands;
    if (e === 'barbell') return _hasBarbell;
    if (e === 'pull-up bar') return _hasPullup;
    if (e === 'yoga mat') return _hasMat;
    if (e === 'jump rope') return _hasRope;
    if (e === 'adjustable bench') return _hasBench;
    if (e === 'push-up bars') return _hasBars;
    if (e === 'ab roller') return _hasRoller;
    if (e === 'stability ball') return _hasBall;
    if (e === 'machine') return _hasMachine;
    return false;
  };
  (muscleGroups || []).forEach(m => {
    (WORKOUT_DB[m] || []).forEach(w => {
      if (!seen[w]) {
        if (!_allowedForHomeEq(w, 'Bodyweight')) return;
        seen[w] = true; pool.push({ name: w, info: WORKOUT_INFO[w] || { muscle: m } });
      }
    });
  });
  if (typeof WORKOUTS_DB !== 'undefined' && WORKOUTS_DB && WORKOUTS_DB.length) {
    WORKOUTS_DB.forEach(function(w) {
      if ((muscleGroups || []).indexOf(w.muscleGroup) !== -1 && !seen[w.name]) {
        if (!_allowedForHomeEq(w.name, w.equipment)) return;
        seen[w.name] = true;
        pool.push({ name: w.name, info: { muscle: w.muscleGroup, desc: w.description, img: w.image || '' } });
      }
    });
  }
  return pool;
}
 
 
 
 
function topUpDayWorkouts(dayWorkouts, muscleGroups, target) {
  if (!dayWorkouts || dayWorkouts.length >= target) return dayWorkouts;
  const pool = buildDeTopUpPool(muscleGroups, dayWorkouts.map(w => w.name));
  if (!pool.length) return dayWorkouts;
   
   
  for (let i = 0; i < pool.length && dayWorkouts.length < target; i++) {
    dayWorkouts.push({ name: pool[i].name, info: pool[i].info, sets: 2, reps: '10-12', done: false });
  }
  return dayWorkouts;
}
 
 
 
 
 
 
 
function mirrorDailyListsToPlan() {
  try {
    const u = currentUser();
    if (!u || !u.plan || !u.plan.workout || !Array.isArray(u.plan.workout.schedule)) return false;
    if (!deState.dailyPlan || !deState.dailyPlan.length) return false;
    const sched = u.plan.workout.schedule;
    deState.dailyPlan.forEach(function(day, d) {
      if (!sched[d]) return;
      sched[d].exercises = (day.workouts || []).map(function(w) {
         
         
         
         
        return { name: w.name, sets: w.sets || 2, reps: w.reps || '10-12', muscleGroup: (w.info && w.info.muscle) || 'Full Body' };
      });
    });
    saveUser(store.session, u);    
    if (typeof renderPlan === 'function') { try { renderPlan(); } catch(e) {} }
    return true;
  } catch(e) { console.warn('mirrorDailyListsToPlan error:', e); return false; }
}

 
 
 
 
 
 
 
 
function openPlanScheduleSetup() {
  try {
    const u = currentUser();
    const w = (u && u.plan && u.plan.workout) || {};
    const sched = Array.isArray(w.schedule) ? w.schedule : [];
    const isCustomPlan = !!(sched[0] && sched[0].customWorkout);
    const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const preset = [];
    sched.forEach(function (day) {
      const k = (day && day.day ? String(day.day) : '').trim().toLowerCase().slice(0, 3);
      const idx = dayNames.findIndex(function (x) { return x.toLowerCase() === k; });
      if (idx >= 0 && preset.indexOf(idx) === -1) preset.push(idx);
    });
    deState.daysOfWeek = preset;
    deState.numDays = Math.max(7, Math.min(30, parseInt((u && u.dailyPlan && u.dailyPlan.numDays) || w.durationDays || sched.length || 7, 10)));
    if (!isCustomPlan) {
      const savedMuscles = (u && Array.isArray(u.targetMuscles) && u.targetMuscles.length)
        ? u.targetMuscles.slice()
        : ((u && u.survey && Array.isArray(u.survey.target_muscles) && u.survey.target_muscles.length)
          ? u.survey.target_muscles.slice()
          : ['Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core']);
      deState.muscles = savedMuscles;
      deState.initialized = true;
      deState.planMode = 'survey';
      deState.wizardOpen = true;
      deState.step = 1;
    } else {
      deState.planMode = 'custom';
      deState.wizardOpen = false;    
      deState.step = 5;
    }
    renderDailyExercise();
  } catch (e) { console.warn('openPlanScheduleSetup error:', e); }
}

function deConfirmMusclesStep() {
  const ar = (store.lang === 'ar');
  if (!deState.muscles || !deState.muscles.length) {
    alert(ar ? 'يرجى اختيار مجموعة عضلية واحدة على الأقل.' : 'Please select at least one muscle group.');
    return;
  }
  if (deState.planMode === 'survey') {
    try {
      const u = currentUser();
      if (u) {
        u.targetMuscles = deState.muscles.slice();
        if (!u.survey) u.survey = {};
        u.survey.target_muscles = deState.muscles.slice();
        if (window.VoltaPlan && typeof VoltaPlan.generate === 'function') {
          const regen = VoltaPlan.generate(u);
          if (regen) u.plan = regen;
        }
        saveUser(store.session, u);
      }
    } catch (e) { console.warn('deConfirmMusclesStep error:', e); }
    deState.wizardOpen = false;
    deState.step = 5;
    renderDailyExercise();
    return;
  }
  deNextStep(2);
}
 
function startAdoptedPlan() {
  const ar = (store.lang === 'ar');
  if (!deState.daysOfWeek || !deState.daysOfWeek.length) {
    alert(ar ? 'يرجى اختيار يوم واحد على الأقل.' : 'Please select at least one day.');
    return;
  }
  adoptDashboardPlan(parseInt(deState.numDays, 10) || 7, deState.daysOfWeek.slice());
}

 
 
 
 
 
 
function adoptDashboardPlan(numDays, daysOfWeek) {
  try {
    const u = currentUser();
    const ar = (store.lang === 'ar');
    if (!u || !u.plan || !u.plan.workout || !Array.isArray(u.plan.workout.schedule) || !u.plan.workout.schedule.length) {
      deState.planChoiceMade = true;
      renderDailyExercise();
      return;
    }
    const sched = u.plan.workout.schedule;
     
     
     
     
     
    const isCustomPlan = !!(sched[0] && sched[0].customWorkout);
    const target = getTargetWorkoutsPerDay();
    const customDays = Array.isArray(daysOfWeek) && daysOfWeek.length > 0;
    const totalDays = customDays
      ? Math.max(1, Math.min(30, parseInt(numDays, 10) || sched.length))
      : sched.length;
    const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const DAY_AR = ['الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت', 'الأحد'];
    const musclesSet = [];
    deState.dailyPlan = [];
    for (let d = 0; d < totalDays; d++) {
      const srcDay = sched[d % sched.length];
      let workouts = (srcDay.exercises || []).map(function (ex) {
         
         
        return { name: ex.name, sets: ex.sets, reps: ex.reps, info: getWorkoutInfo(ex.name, ex.muscleGroup), done: false };
      });
      if (srcDay.cardio && srcDay.cardio.type) {
        workouts.push({ name: srcDay.cardio.type, info: getWorkoutInfo(srcDay.cardio.type, 'Cardio'), done: false });
      }
       
      workouts = dedupeDayWorkouts(workouts);
       
       
       
       
       
      if (!srcDay.customWorkout) topUpDayWorkouts(workouts, srcDay.muscleGroups || [], target);
      (srcDay.muscleGroups || []).forEach(function (m) { if (musclesSet.indexOf(m) === -1) musclesSet.push(m); });
      let label;
      if (customDays) {
        const wd = daysOfWeek[d % daysOfWeek.length];
        const weekNo = Math.floor(d / daysOfWeek.length) + 1;
         
        label = (ar ? DAY_AR[wd] : DAY_NAMES[wd]) + ' · ' + (srcDay.focus || 'Training') +
          (totalDays > daysOfWeek.length ? (ar ? ' (الأسبوع ' + weekNo + ')' : ' (Week ' + weekNo + ')') : '');
      } else {
        label = (srcDay.day || ('Day ' + (d + 1))) + ' · ' + (srcDay.focus || 'Training');
      }
      deState.dailyPlan.push({ dayIndex: d, label: label, workouts: workouts, completed: false, completedAt: null, customWorkout: !!srcDay.customWorkout, duration: srcDay.duration || 30 });
    }
    deState.muscles = musclesSet;
    deState.numDays = totalDays;
    deState.daysOfWeek = customDays ? daysOfWeek.slice() : [];
    deState.currentDay = 0;
    deState.workouts = deState.dailyPlan[0].workouts;
    deState.currentWorkout = 0;
    deState.restUntil = 0;
    deState.restDone = false;
    deState.step = 4;
    deState.initialized = true;
    deState.planChoiceMade = true;
    deState.planSource = isCustomPlan ? 'custom' : 'dashboard';
    __wlDayCtx = -1;    
    if (isCustomPlan) {
       
       
       
       
       
       
      const src0 = sched[0] || {};
      const todayIdx = (new Date().getDay() + 6) % 7;
      const newSched = deState.dailyPlan.map(function (day, d) {
        const wd = customDays ? daysOfWeek[d % daysOfWeek.length] : todayIdx;
        return {
          day: DAY_NAMES[wd],
          focus: src0.focus || 'Custom',
          muscleGroups: (src0.muscleGroups || []).slice(),
          exercises: (day.workouts || []).map(function (w) {
            return { name: w.name, sets: w.sets || 2, reps: w.reps || '10-12', muscleGroup: (w.info && w.info.muscle) || 'Full Body' };
          }),
          cardio: null,
          duration: src0.duration || 30,
          customWorkout: true
        };
      });
      const planDoc = u.plan;
      if (planDoc && planDoc.workout) {
        planDoc.workout.schedule = newSched;
        planDoc.workout.daysPerWeek = customDays ? daysOfWeek.length : newSched.length;
        planDoc.workout.durationDays = totalDays;
        planDoc.workout.restDays = DAY_NAMES.filter(function (dn, i) {
          return customDays ? daysOfWeek.indexOf(i) === -1 : i !== todayIdx;
        });
        if (!planDoc.workout.sessionMinutes) planDoc.workout.sessionMinutes = src0.duration || 30;
        saveUser(store.session, u);
      }
      if (typeof renderPlan === 'function') { try { renderPlan(); } catch (e2) {} }
    } else {
      mirrorDailyListsToPlan();    
    }
    saveDailyPlan();
    renderDailyExercise();
    try { showVoltaToast(ar ? (isCustomPlan ? 'بدأ تدريب خطتك المخصصة' : 'تم تحميل خطتك من لوحة التحكم') : (isCustomPlan ? 'Custom plan training started' : 'Dashboard plan loaded'), 'success'); } catch(e) {}
  } catch(e) { console.warn('adoptDashboardPlan error:', e); }
}

 
 
 
 
 
 

 
 
 
function syncDailyPlanToDashboard() {
  try {
    const u = currentUser();
    if (!u || !deState.dailyPlan || !deState.dailyPlan.length) return;
    const ar = (store.lang === 'ar');
    const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const perDay = deState.dailyPlan[0].workouts.length;
     
     
    const sessMin = Math.max(15, (typeof getDailyGoalMinutes === 'function') ? getDailyGoalMinutes() : 30);
    const schedule = deState.dailyPlan.map(function(day, d) {
      let dayLabel = 'Day ' + (d + 1);
       
       
       
      if (deState.daysOfWeek && deState.daysOfWeek.length === deState.dailyPlan.length) {
        dayLabel = dayNames[deState.daysOfWeek[d]] || dayLabel;
      }
      return {
        day: dayLabel,
        focus: (deState.muscles || []).join(', ') || 'Full Body',
        muscleGroups: (deState.muscles || []).slice(),
        exercises: (day.workouts || []).map(function(w) {
           
           
          return { name: w.name, sets: w.sets || 2, reps: w.reps || '10-12', muscleGroup: (w.info && w.info.muscle) || 'Full Body' };
        }),
        cardio: null,
        duration: sessMin
      };
    });
    let plan = u.plan;
    if (!plan || !plan.diet || !plan.diet.mealSchedule) {
       
      const goalPlan = u.goalPlan || null;
      const weightKg = (u.profile && u.profile.weight) || 70;
      plan = {
        generatedAt: Date.now(),
        version: 1,
        workout: { splitType: 'Custom', daysPerWeek: schedule.length, sessionMinutes: sessMin, schedule: schedule, restDays: [] },
        diet: {
          dailyCalories: (goalPlan && goalPlan.targetCals) || 2000,
          macros: (goalPlan && goalPlan.macros) || { p: 150, c: 200, f: 55 },
          mealsPerDay: 3,
          hydrationLiters: Math.round(weightKg * 0.033 * 10) / 10,
          mealSchedule: [
            { type: 'breakfast', targetCalories: 500, targetMacros: { p: 38, c: 50, f: 14 }, suggestions: [] },
            { type: 'lunch',     targetCalories: 700, targetMacros: { p: 53, c: 70, f: 19 }, suggestions: [] },
            { type: 'dinner',    targetCalories: 600, targetMacros: { p: 45, c: 60, f: 17 }, suggestions: [] },
            { type: 'snack',     targetCalories: 200, targetMacros: { p: 15, c: 20, f: 5 },  suggestions: [] }
          ]
        },
        preferences: {}
      };
    } else {
       
      plan.workout = { splitType: 'Custom', daysPerWeek: schedule.length, sessionMinutes: sessMin, schedule: schedule, restDays: [] };
      plan.generatedAt = Date.now();
    }
    plan.source = 'daily-exercise';
    u.plan = plan;
    saveUser(store.session, u);
    if (typeof renderPlan === 'function') renderPlan();
    try { showVoltaToast(ar ? 'تم تحديث الخطة في لوحة التحكم' : 'Dashboard plan updated', 'success'); } catch(e) {}
  } catch(e) { console.warn('syncDailyPlanToDashboard error:', e); }
}
 
 
 
 
 
 
 
 
 
 
 
 

 
 
const WORKOUT_DB_NEEDS_EQUIP = {
   
  'Pec Flyes': 1, 'Chest Dips': 1,
   
  'Pull-ups': 1, 'Bent-over Rows': 1, 'Lat Pulldowns': 1, 'T-Bar Rows': 1,
  'Face Pulls': 1, 'Reverse Flyes': 1,
   
  'Shoulder Press': 1, 'Lateral Raises': 1, 'Front Raises': 1,
  'Arnold Press': 1, 'Upright Rows': 1,
   
  'Bicep Curls': 1, 'Tricep Extensions': 1, 'Hammer Curls': 1,
  'Preacher Curls': 1, 'Skull Crushers': 1, 'Concentration Curls': 1,
   
  'Hanging Knee Raises': 1
};
window.WORKOUT_DB_NEEDS_EQUIP = WORKOUT_DB_NEEDS_EQUIP;

 
 
 
function workoutNeedsBarOrRig(name) {
  var n = String(name || '').toLowerCase();
  if (!n) return false;
  return /(pull[ -]?up|chin[ -]?up|hanging|inverted row|muscle[ -]?up|dip[ -]?bar)/.test(n);
}
window.workoutNeedsBarOrRig = workoutNeedsBarOrRig;

 
 
 
 
function userHasNoEquipment(eq) {
  if (eq === undefined) {
    var _u = (typeof currentUser === 'function' && currentUser()) || {};
    var _s = _u.survey || {};
    eq = _s.equipment;
  }
  if (eq === null || eq === undefined) return true;
  var t = String(eq).trim().toLowerCase();
  if (!t) return true;                                         
  if (/^(none|no|nothing|nope|nil|n\/a|na|zero|0|-|_)$/.test(t)) return true;
  if (t.indexOf('none') !== -1 || t.indexOf('no equipment') !== -1 ||
      t.indexOf('nothing') !== -1 || t.indexOf('no gym') !== -1 ||
      t.indexOf('bodyweight') !== -1 || t.indexOf('body weight') !== -1 ||
      t.indexOf('body-weight') !== -1) return true;
  if (t.indexOf('لا شيء') !== -1 || t.indexOf('لا يوجد') !== -1 ||
      t.indexOf('بدون') !== -1) return true;                   
  return false;
}
window.userHasNoEquipment = userHasNoEquipment;

 
function exerciseAllowedWithoutEquipment(name, dbEquipment) {
  if (WORKOUT_DB_NEEDS_EQUIP[name]) return false;               
  if (dbEquipment && String(dbEquipment).toLowerCase() !== 'bodyweight') return false;
  if (workoutNeedsBarOrRig(name)) return false;                 
  return true;
}
window.exerciseAllowedWithoutEquipment = exerciseAllowedWithoutEquipment;

const WORKOUT_DB = {
  'Chest': ['Push-ups', 'Incline Push-ups', 'Pec Flyes', 'Decline Push-ups', 'Diamond Push-ups', 'Wide Push-ups'],
  'Back': ['Superman Hold', 'Bird Dog', 'Reverse Snow Angels', 'Bent-over Rows', 'Lat Pulldowns', 'T-Bar Rows', 'Face Pulls', 'Reverse Flyes'],
  'Legs': ['Squats', 'Lunges', 'Calf Raises', 'Wall Sits', 'Jump Squats', 'Glute Bridges', 'Step-ups', 'Bulgarian Split Squats'],
  'Shoulders': ['Shoulder Press', 'Lateral Raises', 'Front Raises', 'Pike Push-ups', 'Arnold Press', 'Upright Rows'],
  'Arms': ['Bicep Curls', 'Tricep Extensions', 'Hammer Curls', 'Dips', 'Preacher Curls', 'Skull Crushers', 'Concentration Curls'],
  'Core': ['Plank', 'Crunches', 'Russian Twists', 'Leg Raises', 'Mountain Climbers', 'Bicycle Crunches', 'Dead Bug', 'Hanging Knee Raises']
};
 
 
 
 
 
 
const WORKOUT_INFO = {
   
  'Push-ups': { muscle: 'Chest, Triceps', desc: 'Keep your body straight, lower until chest is 1 inch from the ground, then push up explosively.', img: 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/3ee05b78e8a9.jpg' },
  'Incline Push-ups': { muscle: 'Chest, Shoulders', desc: 'Place hands on an elevated surface (bench/step). Easier than standard push-ups, targets upper chest.', img: 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/983d757d7210.jpg' },
  'Chest Dips': { muscle: 'Chest, Triceps', desc: 'Support body on parallel bars, lean forward slightly, lower until chest stretches, push back up.', img: 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/bea8c964ea6c.jpg' },
  'Pec Flyes': { muscle: 'Chest', desc: 'Lie on bench, arms slightly bent, lower weights out to sides in arc motion, squeeze chest to return.', img: 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/8697b5da0210.jpg' },
  'Decline Push-ups': { muscle: 'Chest, Triceps', desc: 'Place feet on an elevated surface (bench/step), hands on floor. Targets upper chest, harder than standard.', img: 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/4d57ae52c11c.jpg' },
  'Diamond Push-ups': { muscle: 'Triceps, Chest', desc: 'Form a diamond with thumbs and index fingers under chest. Heavy tricep focus, harder than standard.', img: 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/8a3111128d12.jpg' },
  'Wide Push-ups': { muscle: 'Chest, Shoulders', desc: 'Place hands wider than shoulder-width. Targets outer chest, increases range of motion.', img: 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/2d1748ada421.jpg' },

   
   
   
   
   
  'Superman Hold': { muscle: 'Lower Back', desc: 'Lie face down, lift arms and legs simultaneously, hold at top for 2-3 seconds, lower with control.', img: 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/4a9512a34629.jpg' },
  'Bird Dog': { muscle: 'Back, Core', desc: 'On all fours, extend opposite arm and leg until both are straight and level, hold 2-3 seconds, return with control, alternate sides.', img: workoutImg('bird_dog') },
  'Reverse Snow Angels': { muscle: 'Upper Back, Rear Delts', desc: 'Lie face down, arms straight overhead, sweep them down to your sides keeping them off the floor, then return overhead.', img: workoutImg('reverse_snow_angels') },
  'Bent-over Rows': { muscle: 'Back, Biceps', desc: 'Hinge at hips, keep back flat, pull weight to lower ribs, squeeze shoulder blades together.', img: 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/0ed6a1495662.jpg' },
  'Lat Pulldowns': { muscle: 'Back, Biceps', desc: 'Pull the bar down to upper chest, squeeze lats, control the bar back up. Do not swing.', img: 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/632bd1aa6bc5.jpg' },
  'T-Bar Rows': { muscle: 'Back, Lats', desc: 'Stand over a T-bar, grip with both hands, pull up to lower chest, squeeze lats at the top.', img: 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/3c9f8aa96803.jpg' },
  'Face Pulls': { muscle: 'Shoulders, Upper Back', desc: 'Use a cable band at face height, pull toward forehead, external rotate shoulders, squeeze rear delts.', img: 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/13a9b645d817.jpg' },
  'Reverse Flyes': { muscle: 'Rear Delts, Upper Back', desc: 'Hinge forward with weights, raise arms out to sides targeting rear delts, slow and controlled.', img: 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/054cb476db14.jpg' },

   
  'Squats': { muscle: 'Legs, Glutes', desc: 'Feet shoulder-width, lower hips back and down as if sitting in a chair, keep chest up.', img: 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/d8e3eeb27ba2.jpg' },
  'Lunges': { muscle: 'Legs, Glutes', desc: 'Step forward, lower back knee toward the floor, keep front shin vertical, push back to start.', img: 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/26502eae6b4c.jpg' },
  'Calf Raises': { muscle: 'Calves', desc: 'Stand on edge of step, raise heels as high as possible, lower slowly for full stretch.', img: 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/d0480e0a563e.jpg' },
  'Wall Sits': { muscle: 'Quads, Glutes', desc: 'Lean back against a wall, slide down until thighs are parallel to floor, hold the position.', img: 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/cb660336b9f1.jpg' },
  'Jump Squats': { muscle: 'Legs, Glutes', desc: 'Perform a squat, explode upward into a jump, land softly with bent knees, immediately descend.', img: 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/6c6fabdd0b27.jpg' },
  'Glute Bridges': { muscle: 'Glutes, Hamstrings', desc: 'Lie on back, knees bent, drive hips up squeezing glutes at the top, lower with control.', img: 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/77ee23b33e5a.jpg' },
  'Step-ups': { muscle: 'Legs, Glutes', desc: 'Step onto a bench/box, drive through heel, fully stand on top, lower slowly, alternate legs.', img: 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/75ef93ce5b4e.jpg' },
  'Bulgarian Split Squats': { muscle: 'Quads, Glutes', desc: 'Rear foot on bench, front foot forward, lower until front thigh is parallel, drive through heel.', img: 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/567956db031c.jpg' },

   
  'Shoulder Press': { muscle: 'Shoulders, Triceps', desc: 'Sit or stand, press weights overhead until arms are straight, lower to shoulder level.', img: 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/c984fef1641a.jpg' },
  'Lateral Raises': { muscle: 'Shoulders', desc: 'Stand with weights at sides, raise arms out to shoulder height, lower slowly.', img: 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/a9e389092a53.jpg' },
  'Front Raises': { muscle: 'Shoulders', desc: 'Raise weights from thighs to shoulder height in front, keep arms straight, lower slowly.', img: 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/ffeb1e04b55e.jpg' },
  'Pike Push-ups': { muscle: 'Shoulders, Triceps', desc: 'Form an inverted V with hips high, lower head toward floor between hands, push back up.', img: 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/de201cadcef4.jpg' },
  'Arnold Press': { muscle: 'Shoulders', desc: 'Start with palms facing you at shoulder height, rotate palms outward as you press up, reverse on the way down.', img: 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/d974403515b0.jpg' },
  'Upright Rows': { muscle: 'Shoulders, Traps', desc: 'Hold barbell/dumbbells at waist, pull up along body to chin height leading with elbows, lower slowly.', img: 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/3ee08089152d.jpg' },

   
  'Bicep Curls': { muscle: 'Arms, Biceps', desc: 'Keep elbows tucked to your sides, curl weight up, squeeze bicep at the top, lower slowly.', img: 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/a3454eebc1e8.jpg' },
  'Tricep Extensions': { muscle: 'Arms, Triceps', desc: 'Hold weight overhead with both hands, lower behind head keeping elbows close to ears, extend back up.', img: 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/f7872b5e4829.jpg' },
  'Hammer Curls': { muscle: 'Arms, Biceps', desc: 'Hold weights with palms facing each other (neutral grip), curl up keeping the hammer grip throughout.', img: 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/d8250d47b146.jpg' },
  'Dips': { muscle: 'Triceps, Chest', desc: 'Support body on parallel bars or bench, lower by bending elbows to 90 degrees, push back up.', img: 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/20214258a4a6.jpg' },
  'Preacher Curls': { muscle: 'Biceps', desc: 'Rest arms on a preacher bench, curl weight up squeezing bicep, lower fully extended. Isolates biceps.', img: 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/1018dac2d57d.jpg' },
  'Skull Crushers': { muscle: 'Triceps', desc: 'Lie on bench, hold weight above forehead, lower by bending elbows to 90 degrees, extend back up.', img: 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/0c29be71dbdb.png' },
  'Concentration Curls': { muscle: 'Biceps', desc: 'Sit on bench, rest elbow against inner thigh, curl weight up with strict form, no swinging.', img: 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/3fae6c712f3c.jpg' },

   
  'Plank': { muscle: 'Core', desc: 'Rest on forearms and toes, keep body in a straight line from head to heels, brace your abs.', img: 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/958fea247814.jpg' },
  'Crunches': { muscle: 'Core, Abs', desc: 'Lie on back, knees bent, contract abs to lift shoulder blades off floor, lower with control.', img: 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/6a0b468956df.jpg' },
  'Russian Twists': { muscle: 'Core, Obliques', desc: 'Sit with knees bent, lean back slightly, rotate torso side to side touching floor each side.', img: 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/c5bcaf6dc3fa.jpg' },
  'Leg Raises': { muscle: 'Core, Lower Abs', desc: 'Lie flat, keep legs straight, raise them to 90 degrees, lower slowly without touching floor.', img: 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/d163f2695b72.jpg' },
  'Mountain Climbers': { muscle: 'Core, Cardio', desc: 'Start in plank position, alternately drive knees toward chest at a fast pace, keep hips low.', img: 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/d56c9d930ee6.jpg' },
  'Bicycle Crunches': { muscle: 'Core, Obliques', desc: 'Lie on back, bring opposite elbow to opposite knee in a cycling motion, extend other leg straight.', img: 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/930797913a67.jpg' },
  'Dead Bug': { muscle: 'Core', desc: 'Lie on back, arms up, knees at 90°. Lower opposite arm and leg slowly, return, alternate sides.', img: 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/118c4e92983e.jpg' },
  'Hanging Knee Raises': { muscle: 'Core, Lower Abs', desc: 'Hang from a bar, raise knees to chest by contracting abs, lower slowly without swinging.', img: 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/f2dc7a6e5bec.jpg' },

};
 
 
 
 
 
 
 
 
 
 
 
 
const WORKOUT_INFO_DEFAULT_DESC = 'Perform this exercise with proper form and controlled motion. Focus on the target muscle, breathe steadily, and avoid jerky movements.';
 
 
 
 
 
 
function voltaImgBucket(file) {
  const c = (String(file || '').trim().charAt(0) || 'a').toLowerCase();
  if (c <= 'c') return 'img1';
  if (c <= 'h') return 'img2';
  if (c <= 'r') return 'img3';
  return 'img4';
}
function workoutImgDir(key) { return voltaImgBucket(key) + '/exercises/'; }
 
const WORKOUT_INFO_DEFAULT_IMG = workoutImgDir('gym_generic') + 'gym_generic.jpg';

function normalizeExerciseName(name) {
  return (name || '').toString().toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ').trim();
}

 
const WORKOUT_IMG_LIB = {
  'pushup': 1, 'incline_pushup': 1, 'decline_pushup': 1, 'diamond_pushup': 1,
  'bench_press': 1, 'incline_db_press': 1, 'db_fly': 1, 'cable_crossover': 1,
  'machine_chest_press': 1, 'chest_dips': 1, 'tricep_dips': 1, 'db_pullover': 1,
  'pullup': 1, 'barbell_row': 1, 'db_row': 1, 'lat_pulldown': 1, 'cable_row': 1,
  'tbar_row': 1, 'inverted_row': 1, 'deadlift': 1, 'face_pulls': 1, 'superman': 1,
  'reverse_fly': 1, 'trx_row': 1, 'squat_bw': 1, 'barbell_squat': 1, 'sumo_squat': 1,
  'goblet_squat': 1, 'jump_squat': 1, 'lunge': 1, 'bulgarian_split_squat': 1,
  'leg_press': 1, 'leg_extension': 1, 'hamstring_curl': 1, 'calf_raise': 1,
  'step_up': 1, 'wall_sit': 1, 'rdl': 1, 'hip_thrust': 1,
  'shoulder_press': 1, 'arnold_press': 1, 'lateral_raise': 1, 'front_raise': 1,
  'pike_pushup': 1, 'upright_row': 1, 'handstand': 1, 'shrugs': 1,
  'bicep_curl': 1, 'hammer_curl': 1, 'preacher_curl': 1, 'concentration_curl': 1,
  'reverse_curl': 1, 'tricep_pushdown': 1, 'overhead_tricep_ext': 1,
  'skull_crusher': 1, 'close_grip_bench': 1,
  'plank': 1, 'side_plank': 1, 'crunch': 1, 'bicycle_crunch': 1, 'russian_twist': 1,
  'leg_raise': 1, 'flutter_kicks': 1, 'hanging_leg_raise': 1, 'mountain_climber': 1,
  'dead_bug': 1, 'bird_dog': 1, 'hollow_hold': 1, 'v_ups': 1, 'woodchopper': 1,
  'ab_rollout': 1,
   
   
   
  'reverse_snow_angels': 1, 'glute_bridge': 1, 'wide_pushup': 1, 'staggered_pushup': 1,
  'running': 1, 'hiit': 1, 'cycling': 1, 'jump_rope': 1, 'burpees': 1,
  'rowing_machine': 1, 'swimming': 1, 'stair_climber': 1, 'high_knees': 1,
  'box_jumps': 1, 'sprints': 1,
  'full_body': 1, 'gym_generic': 1
};
function workoutImg(key) {
  return workoutImgDir(key) + key + '.jpg';
}

 
 
 
 
 
 
 
 
 
function workoutSEImg(img) {
  if (typeof img !== 'string') return '';
  const m = img.match(/^img[1-4]?\/exercises\/([a-z0-9_]+)\.jpg$/i);
  return m ? (voltaImgBucket(m[1]) + '/exercises/se/' + m[1] + '.jpg') : '';
}

 
const WORKOUT_NAME_ALIAS = {
  'push ups': 'pushup', 'push up': 'pushup', 'pushups': 'pushup',
  'press ups': 'pushup', 'explosive push ups': 'pushup', 'staggered push ups': 'staggered_pushup',
  'wide push ups': 'wide_pushup', 'wide pushups': 'wide_pushup',
  'incline push ups': 'incline_pushup', 'incline pushups': 'incline_pushup',
  'decline push ups': 'decline_pushup', 'decline pushups': 'decline_pushup',
  'diamond push ups': 'diamond_pushup', 'diamond push ups tricep focus': 'diamond_pushup',
  'bench press': 'bench_press', 'close grip bench press': 'close_grip_bench',
  'incline barbell press': 'incline_db_press', 'incline dumbbell press': 'incline_db_press',
  'dumbbell fly': 'db_fly', 'dumbbell flyes': 'db_fly', 'pec flyes': 'db_fly',
  'pec deck machine': 'machine_chest_press', 'machine chest press': 'machine_chest_press',
  'cable crossover': 'cable_crossover',
  'chest dips': 'chest_dips', 'dips': 'tricep_dips', 'tricep dips': 'tricep_dips',
  'dumbbell pullover': 'db_pullover',
  'pull ups': 'pullup', 'pullups': 'pullup', 'pull up': 'pullup',
  'chin ups': 'pullup', 'chinups': 'pullup',
  'bent over rows': 'barbell_row', 'bent over barbell rows': 'barbell_row',
  'pendlay row': 'barbell_row', 't bar rows': 'tbar_row', 't bar row': 'tbar_row',
  'dumbbell rows': 'db_row', 'single arm lat pulldown': 'lat_pulldown',
  'lat pulldowns': 'lat_pulldown', 'lat pulldown': 'lat_pulldown',
  'seated cable row': 'cable_row', 'inverted rows': 'inverted_row',
  'trx rows': 'trx_row', 'deadlift': 'deadlift', 'romanian deadlift': 'rdl',
  'face pulls': 'face_pulls', 'face pull to press': 'face_pulls',
  'superman': 'superman', 'superman hold': 'superman',
  'reverse fly': 'reverse_fly', 'reverse flyes': 'reverse_fly', 'rear delt fly': 'reverse_fly',
  'squats': 'squat_bw', 'bodyweight squats': 'squat_bw', 'air squats': 'squat_bw',
  'barbell squats': 'barbell_squat', 'back squats': 'barbell_squat',
  'sumo squats': 'sumo_squat', 'goblet squats': 'goblet_squat',
  'jump squats': 'jump_squat', 'bulgarian split squats': 'bulgarian_split_squat',
  'lunges': 'lunge', 'walking lunges': 'lunge',
  'leg press': 'leg_press', 'leg extensions': 'leg_extension',
  'hamstring curls': 'hamstring_curl', 'leg curls': 'hamstring_curl',
  'calf raises': 'calf_raise', 'step ups': 'step_up', 'wall sits': 'wall_sit',
  'glute bridges': 'glute_bridge', 'hip thrusts': 'hip_thrust',
  'shoulder press': 'shoulder_press', 'dumbbell shoulder press': 'shoulder_press',
  'military press': 'shoulder_press', 'overhead press': 'shoulder_press',
  'landmine press': 'shoulder_press', 'arnold press': 'arnold_press',
  'lateral raises': 'lateral_raise', 'cable lateral raises': 'lateral_raise',
  'front raises': 'front_raise', 'pike push ups': 'pike_pushup', 'pike pushups': 'pike_pushup',
  'upright rows': 'upright_row', 'handstand hold': 'handstand', 'wall walks': 'handstand',
  'dumbbell shrugs': 'shrugs', 'shrugs': 'shrugs',
  'bicep curls': 'bicep_curl', 'barbell curls': 'bicep_curl', '21s bicep curls': 'bicep_curl',
  'spider curls': 'concentration_curl', 'concentration curls': 'concentration_curl',
  'preacher curls': 'preacher_curl', 'hammer curls': 'hammer_curl',
  'cable hammer curls': 'hammer_curl', 'reverse curls': 'reverse_curl',
  'tricep extensions': 'overhead_tricep_ext', 'overhead tricep extension': 'overhead_tricep_ext',
  'rope tricep extensions': 'tricep_pushdown', 'tricep pushdowns': 'tricep_pushdown',
  'skull crushers': 'skull_crusher',
  'plank': 'plank', 'side plank': 'side_plank',
  'crunches': 'crunch', 'bicycle crunches': 'bicycle_crunch',
  'russian twists': 'russian_twist', 'leg raises': 'leg_raise',
  'hanging leg raises': 'hanging_leg_raise', 'hanging knee raises': 'hanging_leg_raise',
  'mountain climbers': 'mountain_climber', 'dead bug': 'dead_bug',
  'bird dog': 'bird_dog', 'flutter kicks': 'flutter_kicks',
  'hollow body hold': 'hollow_hold', 'v ups': 'v_ups', 'v ups': 'v_ups',
  'cable woodchoppers': 'woodchopper', 'ab wheel rollout': 'ab_rollout',
  'running': 'running', 'sprint intervals': 'sprints', 'sprints': 'sprints',
  'cycling': 'cycling', 'jump rope': 'jump_rope', 'burpees': 'burpees',
  'rowing machine': 'rowing_machine', 'swimming': 'swimming',
  'stair climber': 'stair_climber', 'high knees': 'high_knees',
  'box jumps': 'box_jumps', 'full body circuit': 'full_body',
  'jumping jacks': 'hiit', 'hiit': 'hiit', 'stretching': 'full_body'
};

 
const WORKOUT_KEYWORD_RULES = [
  ['pike', 'pike_pushup'], ['incline', 'incline_pushup'], ['decline', 'decline_pushup'],
  ['diamond', 'diamond_pushup'], ['push up', 'pushup'], ['pushup', 'pushup'], ['press up', 'pushup'],
  ['close grip', 'close_grip_bench'],
  ['crossover', 'cable_crossover'], ['pec deck', 'machine_chest_press'],
  ['chest press', 'machine_chest_press'], ['machine press', 'machine_chest_press'],
  ['fly', 'db_fly'], ['flye', 'db_fly'],
  ['pullover', 'db_pullover'],
  ['chest dip', 'chest_dips'], ['dip', 'tricep_dips'],
  ['bench press', 'bench_press'],
  ['chin up', 'pullup'], ['pull up', 'pullup'], ['pullup', 'pullup'],
  ['lat pulldown', 'lat_pulldown'], ['pulldown', 'lat_pulldown'],
  ['inverted row', 'inverted_row'], ['trx', 'trx_row'], ['t bar', 'tbar_row'],
  ['cable row', 'cable_row'], ['seated row', 'cable_row'],
  ['upright row', 'upright_row'], ['row', 'barbell_row'],
  ['romanian deadlift', 'rdl'], ['rdl', 'rdl'], ['deadlift', 'deadlift'],
  ['face pull', 'face_pulls'],
  ['superman', 'superman'], ['rear delt', 'reverse_fly'], ['reverse fly', 'reverse_fly'],
  ['jump squat', 'jump_squat'], ['bulgarian', 'bulgarian_split_squat'],
  ['split squat', 'bulgarian_split_squat'], ['goblet', 'goblet_squat'],
  ['sumo', 'sumo_squat'], ['wall sit', 'wall_sit'],
  ['barbell squat', 'barbell_squat'], ['squat', 'squat_bw'],
  ['lunge', 'lunge'], ['calf raise', 'calf_raise'], ['calf', 'calf_raise'],
  ['step up', 'step_up'], ['leg press', 'leg_press'],
  ['leg extension', 'leg_extension'], ['leg curl', 'hamstring_curl'], ['hamstring', 'hamstring_curl'],
  ['glute bridge', 'glute_bridge'], ['hip thrust', 'hip_thrust'], ['bridge', 'hip_thrust'],
  ['arnold', 'arnold_press'],
  ['shoulder press', 'shoulder_press'], ['military press', 'shoulder_press'],
  ['overhead press', 'shoulder_press'], ['landmine', 'shoulder_press'],
  ['lateral raise', 'lateral_raise'], ['front raise', 'front_raise'],
  ['handstand', 'handstand'], ['wall walk', 'handstand'],
  ['shrug', 'shrugs'],
  ['hammer curl', 'hammer_curl'], ['preacher curl', 'preacher_curl'],
  ['concentration curl', 'concentration_curl'], ['spider curl', 'concentration_curl'],
  ['reverse curl', 'reverse_curl'], ['curl', 'bicep_curl'],
  ['skull', 'skull_crusher'],
  ['tricep pushdown', 'tricep_pushdown'], ['pushdown', 'tricep_pushdown'],
  ['rope extension', 'tricep_pushdown'], ['kickback', 'tricep_pushdown'],
  ['tricep extension', 'overhead_tricep_ext'], ['overhead tricep', 'overhead_tricep_ext'],
  ['tricep', 'tricep_pushdown'],
  ['bicycle crunch', 'bicycle_crunch'], ['crunch', 'crunch'],
  ['sit up', 'v_ups'], ['situp', 'v_ups'], ['v up', 'v_ups'], ['toe touch', 'v_ups'],
  ['side plank', 'side_plank'], ['plank', 'plank'],
  ['hanging leg raise', 'hanging_leg_raise'], ['hanging knee raise', 'hanging_leg_raise'],
  ['hanging', 'hanging_leg_raise'], ['leg raise', 'leg_raise'],
  ['russian twist', 'russian_twist'], ['twist', 'russian_twist'],
  ['mountain climber', 'mountain_climber'], ['dead bug', 'dead_bug'],
  ['bird dog', 'bird_dog'], ['flutter', 'flutter_kicks'], ['scissor', 'flutter_kicks'],
  ['hollow', 'hollow_hold'], ['woodchop', 'woodchopper'], ['wood chop', 'woodchopper'],
  ['ab wheel', 'ab_rollout'], ['rollout', 'ab_rollout'],
  ['sprint', 'sprints'], ['high knee', 'high_knees'],
  ['jump rope', 'jump_rope'], ['skipping', 'jump_rope'],
  ['box jump', 'box_jumps'], ['burpee', 'burpees'],
  ['rowing', 'rowing_machine'], ['stair', 'stair_climber'],
  ['cycle', 'cycling'], ['bike', 'cycling'], ['swim', 'swimming'],
  ['run', 'running'], ['walk', 'running'], ['jog', 'running'],
  ['jumping jack', 'hiit'], ['hiit', 'hiit'], ['circuit', 'full_body'], ['cardio', 'running']
];

 
const WORKOUT_MUSCLE_IMG = {
  'chest': 'bench_press', 'back': 'lat_pulldown', 'legs': 'barbell_squat',
  'shoulders': 'shoulder_press', 'arms': 'bicep_curl', 'biceps': 'bicep_curl',
  'triceps': 'tricep_pushdown', 'core': 'plank', 'abs': 'crunch',
  'cardio': 'running', 'full body': 'full_body', 'lower back': 'superman',
  'glutes': 'hip_thrust', 'calves': 'calf_raise', 'traps': 'shrugs'
};

 
function resolveWorkoutImage(name, fallbackMuscle) {
  const norm = normalizeExerciseName(name);
  if (!norm) return WORKOUT_INFO_DEFAULT_IMG;
   
  if (WORKOUT_NAME_ALIAS[norm]) return workoutImg(WORKOUT_NAME_ALIAS[norm]);
   
  for (const key in WORKOUT_INFO) {
    if (normalizeExerciseName(key) === norm && WORKOUT_INFO[key].img && WORKOUT_INFO[key].img.indexOf('z-cdn.chatglm.cn') === -1) {
       
      return WORKOUT_INFO[key].img;
    }
  }
   
  for (let i = 0; i < WORKOUT_KEYWORD_RULES.length; i++) {
    if (norm.indexOf(WORKOUT_KEYWORD_RULES[i][0]) !== -1) {
      return workoutImg(WORKOUT_KEYWORD_RULES[i][1]);
    }
  }
   
  const mus = normalizeExerciseName(fallbackMuscle || '');
  for (const mk in WORKOUT_MUSCLE_IMG) {
    if (mus.indexOf(mk) !== -1) return workoutImg(WORKOUT_MUSCLE_IMG[mk]);
  }
   
  return WORKOUT_INFO_DEFAULT_IMG;
}

 
function tWorkoutName(en) {
  if (!en) return en;
  if (store && store.lang !== 'ar') return en;
  const c = window.VOLTA_AR_WORKOUT_CONTENT;
  if (c && typeof c.tName === 'function') {
    const res = c.tName(en);
    if (res && res !== en) return res;
  }
  if (typeof WORKOUT_AR_NAMES !== 'undefined') {
    if (WORKOUT_AR_NAMES[en]) return WORKOUT_AR_NAMES[en];
    const lk = String(en).trim().toLowerCase();
    for (const k in WORKOUT_AR_NAMES) {
      if (k.toLowerCase() === lk) return WORKOUT_AR_NAMES[k];
    }
  }
  return (window.VOLTA_AR_DB && window.VOLTA_AR_DB.lookup && window.VOLTA_AR_DB.lookup(en)) || en;
}

function tWorkoutMuscle(m) {
  if (!m) return m;
  if (store && store.lang !== 'ar') return m;
  const c = window.VOLTA_AR_WORKOUT_CONTENT;
  if (c && typeof c.tMuscle === 'function') {
    const res = c.tMuscle(m);
    if (res && res !== m) return res;
  }
  if (typeof MUSCLE_AR_NAMES !== 'undefined') {
    if (MUSCLE_AR_NAMES[m]) return MUSCLE_AR_NAMES[m];
    if (String(m).indexOf(',') !== -1) {
      return String(m).split(',').map(p => MUSCLE_AR_NAMES[p.trim()] || tWorkoutMuscle(p.trim())).join('، ');
    }
  }
  return (window.VOLTA_AR_DB && window.VOLTA_AR_DB.lookup && window.VOLTA_AR_DB.lookup(m)) || m;
}

function tWorkoutEquip(eq) {
  if (!eq) return (store && store.lang === 'ar') ? 'وزن الجسم' : 'Bodyweight';
  if (store && store.lang !== 'ar') return eq;
  const c = window.VOLTA_AR_WORKOUT_CONTENT;
  if (c && typeof c.tEquip === 'function') return c.tEquip(eq);
  return (window.VOLTA_AR_DB && window.VOLTA_AR_DB.lookup && window.VOLTA_AR_DB.lookup(eq)) || eq;
}

function tWorkoutText(en) {
  if (!en) return en;
  if (store && store.lang !== 'ar') return en;
  const c = window.VOLTA_AR_WORKOUT_CONTENT;
  if (c && typeof c.tText === 'function') {
    const res = c.tText(en);
    if (res && res !== en) return res;
  }
  return (window.VOLTA_AR_DB && window.VOLTA_AR_DB.lookup && window.VOLTA_AR_DB.lookup(en)) || en;
}

function getWorkoutInfo(name, fallbackMuscle) {
  const base = (name && WORKOUT_INFO[name]) || {};
  let desc = (typeof base.desc === 'string' && base.desc.trim()) ? base.desc : '';
  let muscle = base.muscle || fallbackMuscle || '';
  let equipment = base.equipment || '';
  let steps = [], tips = [];
   
   
   
  if (typeof WORKOUTS_DB !== 'undefined' && Array.isArray(WORKOUTS_DB)) {
    const norm = normalizeExerciseName(name);
    for (let i = 0; i < WORKOUTS_DB.length; i++) {
      const w = WORKOUTS_DB[i];
      if (w && normalizeExerciseName(w.name) === norm) {
        if (!desc && w.description) {
          desc = w.description;
        }
         
         
        if (Array.isArray(w.steps)) steps = w.steps.slice();
        if (Array.isArray(w.tips)) tips = w.tips.slice();
        if (!muscle && w.muscleGroup) muscle = w.muscleGroup;
        if (!equipment && w.equipment) equipment = w.equipment;
        break;
      }
    }
  }
  let img = (typeof base.img === 'string' && base.img.trim()) ? base.img : '';
  if (!img || img.indexOf('z-cdn.chatglm.cn') !== -1) {
     
    img = resolveWorkoutImage(name, muscle || fallbackMuscle);
  }
  return {
    muscle:    muscle || fallbackMuscle || 'Full Body',
    equipment: equipment || 'Bodyweight',
    desc:      desc || WORKOUT_INFO_DEFAULT_DESC,
    img:       img,
    steps:     steps,
    tips:      tips
  };
}

 
 
 
 
 
 
 
 
 
 
const WORKOUT_MET = {
   
  'Push-ups': 8.0, 'Incline Push-ups': 4.5, 'Chest Dips': 6.0, 'Pec Flyes': 4.0,
  'Decline Push-ups': 9.0, 'Diamond Push-ups': 9.5, 'Wide Push-ups': 8.5,
   
  'Pull-ups': 8.0, 'Bent-over Rows': 5.0, 'Superman Hold': 3.5, 'Lat Pulldowns': 4.5,
  'T-Bar Rows': 5.5, 'Face Pulls': 3.5, 'Reverse Flyes': 3.5,
   
  'Squats': 5.0, 'Lunges': 5.5, 'Calf Raises': 3.5, 'Wall Sits': 4.0,
  'Jump Squats': 8.0, 'Glute Bridges': 4.0, 'Step-ups': 5.5, 'Bulgarian Split Squats': 6.0,
   
  'Shoulder Press': 4.5, 'Lateral Raises': 3.5, 'Front Raises': 3.5, 'Pike Push-ups': 6.0,
  'Arnold Press': 4.5, 'Upright Rows': 4.5,
   
  'Bicep Curls': 3.5, 'Tricep Extensions': 3.5, 'Hammer Curls': 3.5, 'Dips': 6.0,
  'Preacher Curls': 3.5, 'Skull Crushers': 3.5, 'Concentration Curls': 3.5,
   
  'Plank': 4.0, 'Crunches': 4.5, 'Russian Twists': 4.0, 'Leg Raises': 4.5,
  'Mountain Climbers': 8.0, 'Bicycle Crunches': 5.0, 'Dead Bug': 3.5, 'Hanging Knee Raises': 5.0,
   
  'Full Body Circuit': 7.0,
   
   
   
   
   
   
   
  'Bench Press': 5.0, 'Incline Dumbbell Press': 5.0, 'Dumbbell Fly': 4.0,
  'Cable Crossover': 4.0, 'Machine Chest Press': 5.0, 'Incline Barbell Press': 5.5,
  'Pec Deck Machine': 4.5, 'Explosive Push-Ups': 8.0, 'Dumbbell Pullover': 4.5,
  'Close-Grip Bench Press': 5.5,
   
  'Bent-Over Barbell Rows': 6.0, 'Dumbbell Rows': 5.5, 'Lat Pulldown': 4.5,
  'Seated Cable Row': 4.5, 'T-Bar Row': 5.5, 'Inverted Rows': 6.0,
  'Deadlift': 6.0, 'Chin-Ups': 8.0, 'Single-Arm Lat Pulldown': 4.5,
  'Superman': 3.5, 'Pendlay Row': 6.0, 'TRX Rows': 5.5, 'Reverse Fly': 3.5,
   
  'Bodyweight Squats': 5.0, 'Barbell Squats': 6.0, 'Romanian Deadlift': 6.0,
  'Leg Press': 5.0, 'Goblet Squats': 5.5, 'Leg Extensions': 4.0,
  'Hamstring Curls': 4.0, 'Sumo Squats': 5.5, 'Stair Climber': 9.0,
   
  'Dumbbell Shoulder Press': 5.0, 'Military Press': 5.5, 'Rear Delt Fly': 3.5,
  'Overhead Press': 5.5, 'Cable Lateral Raises': 3.5, 'Handstand Hold': 4.0,
  'Dumbbell Shrugs': 4.0, 'Face Pull to Press': 4.5, 'Landmine Press': 5.0,
  'Wall Walks': 7.0,
   
  'Tricep Pushdowns': 3.5, 'Cable Hammer Curls': 3.5,
  'Overhead Tricep Extension': 3.5, '21s Bicep Curls': 3.5,
  'Reverse Curls': 3.5, 'Diamond Push-Ups Tricep Focus': 9.0,
  'Rope Tricep Extensions': 3.5, 'Spider Curls': 3.5, 'Tricep Dips': 6.0,
   
  'Hanging Leg Raises': 5.0, 'Side Plank': 4.0, 'Bird Dog': 3.5,
  'Flutter Kicks': 3.5, 'Hollow Body Hold': 4.0, 'V-Ups': 5.0,
  'Cable Woodchoppers': 4.5, 'Ab Wheel Rollout': 5.0,
   
  'Running': 9.8, 'Cycling': 7.5, 'Jump Rope': 11.0, 'Burpees': 8.0,
  'Rowing Machine': 7.0, 'Swimming': 8.3, 'High Knees': 8.0,
  'Box Jumps': 8.5, 'Sprint Intervals': 12.0,
   
  'Staggered Push-Ups': 9.0, 'Reverse Snow Angels': 3.5, 'Walking Lunges': 6.0
};
 
 
 
 
 
 
function getWorkoutCalories(name) {
  try {
    const u = currentUser();
    const weightKg = (u && u.profile && u.profile.weight) ? u.profile.weight : 70;
    const met = WORKOUT_MET[name] || 5.0;
    const secs = (typeof getWorkoutDuration === 'function') ? getWorkoutDuration(name) : 60;
    const kcal = met * 3.5 * weightKg / 200 * (secs / 60);
     
    return Math.max(1, Math.round(kcal));
  } catch(e) { return 5; }
}

function showToast(msg) {
  var t = document.createElement('div');
  t.style.cssText = 'position:fixed;bottom:80px;left:50%;transform:translateX(-50%);background:#1a2233;color:#fff;padding:12px 20px;border-radius:10px;z-index:99999;font-size:.9rem;box-shadow:0 4px 12px rgba(0,0,0,.3);';
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(function() { t.style.opacity = '0'; t.style.transition = 'opacity .3s'; setTimeout(function() { t.remove(); }, 300); }, 3000);
}

function dedupeFullPlanViewerDays(plan) {
  if (!Array.isArray(plan)) return [];
  var seenWeekdays = Object.create(null), out = [];
  var weekday = {
    sunday: 'sun', sun: 'sun', 'الأحد': 'sun',
    monday: 'mon', mon: 'mon', 'الاثنين': 'mon', 'الإثنين': 'mon',
    tuesday: 'tue', tue: 'tue', 'الثلاثاء': 'tue',
    wednesday: 'wed', wed: 'wed', 'الأربعاء': 'wed',
    thursday: 'thu', thu: 'thu', 'الخميس': 'thu',
    friday: 'fri', fri: 'fri', 'الجمعة': 'fri',
    saturday: 'sat', sat: 'sat', 'السبت': 'sat'
  };
  plan.forEach(function (day, index) {
    day = day || {};
    var label = String(day.label || day.day || '').split('·')[0].trim();
    var normalized = label.toLowerCase().replace(/[.,]/g, '');
    var key = weekday[normalized] || weekday[normalized.slice(0, 3)];
    var preserveCustomWeeks = !!day.customWorkout || /\(week\s+\d+\)/i.test(String(day.label || ''));
    if (key && !preserveCustomWeeks) {
      if (seenWeekdays[key]) return;
      seenWeekdays[key] = true;
    }
    out.push(day);
  });
  return out.map(function (day, index) {
    return Object.assign({}, day, { dayIndex: index });
  });
}

function getFullPlanForViewer() {
  try {
    if (typeof deState !== 'undefined' && deState.dailyPlan && deState.dailyPlan.length > 0) {
      return dedupeFullPlanViewerDays(deState.dailyPlan);
    }
  } catch(e) {}
  try {
    var u = currentUser();
    if (u && u.dailyPlan && u.dailyPlan.dailyPlan && u.dailyPlan.dailyPlan.length > 0) {
      if (typeof deState !== 'undefined') {
        deState.dailyPlan = u.dailyPlan.dailyPlan;
        if (deState.currentDay === undefined || deState.currentDay === 0) {
          deState.currentDay = u.dailyPlan.currentDay || 0;
        }
      }
      return dedupeFullPlanViewerDays(u.dailyPlan.dailyPlan);
    }
    if (u && u.plan && u.plan.workout && u.plan.workout.schedule && u.plan.workout.schedule.length > 0) {
      var converted = convertDashboardToDailyPlan(u.plan.workout.schedule);
      if (converted && converted.length) {
        if (typeof deState !== 'undefined') {
          deState.dailyPlan = converted;
          if (deState.currentDay === undefined) deState.currentDay = 0;
        }
        return dedupeFullPlanViewerDays(converted);
      }
    }
  } catch(e) {}
  return null;
}

function convertDashboardToDailyPlan(schedule) {
  if (!schedule || !schedule.length) return [];
  var out = [];
  for (var i = 0; i < schedule.length; i++) {
    var day = schedule[i] || {};
    var exercises = day.exercises || [];
    var workouts = exercises.map(function(ex) {
      return { name: ex.name || ex.exercise || 'Exercise', sets: ex.sets, reps: ex.reps, done: !!ex.done };
    });
    if (day.cardio && day.cardio.type) {
      workouts.push({ name: day.cardio.type, done: !!day.cardio.done });
    }
    out.push({
      dayIndex: i,
      label: day.day || ('Day ' + (i + 1)),
      workouts: workouts,
      completed: workouts.length > 0 && workouts.every(function(w) { return w.done; }),
      completedAt: null,
      customWorkout: !!day.customWorkout,
      duration: day.duration || 30
    });
  }
  return out;
}

function renderFullPlanModalHtml(plan, currentDay, ar) {
  var totalDays = plan.length;
  var doneDays = 0;
  var totalWorkoutsAll = 0;
  var doneWorkoutsAll = 0;
  var musclesSet = {};
  for (var i = 0; i < plan.length; i++) {
    var wsI = (plan[i].workouts || []);
    totalWorkoutsAll += wsI.length;
    var dd = 0;
    for (var j = 0; j < wsI.length; j++) if (wsI[j].done) dd++;
    doneWorkoutsAll += dd;
    if (plan[i].completed || (wsI.length > 0 && dd === wsI.length)) doneDays++;
    if (plan[i].label) {
      var parts = String(plan[i].label).split('·');
      if (parts[1]) musclesSet[parts[1].trim()] = true;
    }
  }
  var splitType = Object.keys(musclesSet).length > 0 ? Object.keys(musclesSet).slice(0, 3).join('/') : (ar ? 'مخصص' : 'Custom');
  if (Object.keys(musclesSet).length > 3) splitType += '+' + (Object.keys(musclesSet).length - 3);
  if (!splitType) splitType = ar ? 'مخصص' : 'Custom';
  var daysPerWeek = Math.min(7, totalDays);
  var sessionMins = '';
  var customPlanView = plan.some(function (p) { return p && p.customWorkout; });
  try {
    var _u = currentUser();
    if (customPlanView && plan[0] && plan[0].duration) sessionMins = String(plan[0].duration);
    if (!sessionMins && _u && _u.survey && _u.survey.time) {
      var _m = String(_u.survey.time).match(/(\d+)/);
      if (_m) sessionMins = _m[1];
    }
  } catch(e) {}
  if (!sessionMins) sessionMins = '30';

  var day = plan[currentDay] || plan[0];
  var workouts = day.workouts || [];
  var completed = workouts.filter(function(w) { return w.done; }).length;
  var allDone = day.completed || (workouts.length > 0 && completed === workouts.length);
  var labelParts = String(day.label || '').split('·');
  var dayName = (labelParts[0] || ('Day ' + (currentDay + 1))).trim();
  var normalizedDay = dayName.toLowerCase().replace(/[.,]/g, '').trim();
  var weekdayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  var weekdayArabic = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  var todayWeekday = new Date().getDay();
  var isToday = false;
  for (var wd = 0; wd < weekdayNames.length; wd++) {
    if (normalizedDay === weekdayNames[wd] || normalizedDay === weekdayNames[wd].slice(0, 3) || normalizedDay === weekdayArabic[wd]) {
      isToday = wd === todayWeekday;
      break;
    }
  }
  var scheduledDate = String(day.date || day.dateISO || day.scheduledDate || '');
  if (!isToday && /^\d{4}-\d{2}-\d{2}$/.test(scheduledDate)) {
    var todayLocal = (typeof localDateStr === 'function') ? localDateStr() : new Date().toISOString().slice(0, 10);
    isToday = scheduledDate === todayLocal;
  }
  var focusName = (labelParts[1] || '').trim();
  var weekNo = totalDays > 7 ? Math.floor(currentDay / 7) + 1 : 1;
  var displayDay = dayName.toUpperCase();
  var displayFocus = (focusName || 'Training').toUpperCase();
  if (totalDays > 7) displayFocus += ' (WEEK ' + weekNo + ')';

  var COLLAPSE_THRESHOLD = 8;
  var shouldCollapse = workouts.length > COLLAPSE_THRESHOLD;
  var visibleCount = shouldCollapse ? COLLAPSE_THRESHOLD : workouts.length;
  var hiddenCount = workouts.length - visibleCount;

  var html = '';
  html += '<div class="fp-card">';
  html += '<button class="fp-close" onclick="closeFullPlanModal()" aria-label="' + (ar ? 'إغلاق' : 'Close') + '"><i class="fa-solid fa-xmark"></i></button>';
  html += '<div class="fp-head">';
  html += '<div class="fp-title-row">';
  html += '<i class="fa-solid fa-dumbbell fp-title-icon"></i>';
  html += '<span class="fp-title">' + (ar ? 'خطة التمرين' : 'WORKOUT PLAN') + '</span>';
  html += '</div>';
  html += '<div class="fp-stats">';
  html += '<div class="fp-stat">';
  html += '<div class="fp-stat-value">' + splitType + '</div>';
  html += '<div class="fp-stat-label">' + (ar ? 'النوع' : 'SPLIT') + '</div>';
  html += '</div>';
  html += '<div class="fp-stat-sep"></div>';
  html += '<div class="fp-stat">';
  html += '<div class="fp-stat-value">' + daysPerWeek + '</div>';
  html += '<div class="fp-stat-label">' + (ar ? 'أيام/أسبوع' : 'DAYS / WK') + '</div>';
  html += '</div>';
  html += '<div class="fp-stat-sep"></div>';
  html += '<div class="fp-stat">';
  html += '<div class="fp-stat-value">' + sessionMins + 'm</div>';
  html += '<div class="fp-stat-label">' + (ar ? 'للجلسة' : 'PER SESSION') + '</div>';
  html += '</div>';
  html += '</div>';
  html += '</div>';
  html += '<div class="fp-nav-row">';
  html += '<span class="fp-nav-count">' + (currentDay + 1) + ' ' + (ar ? 'من' : 'of') + ' ' + totalDays + '</span>';
  html += '<div class="fp-nav-btns">';
  html += '<button onclick="fpPrevDay(' + currentDay + ',' + totalDays + ')" class="fp-chevron' + (currentDay <= 0 ? ' disabled' : '') + '" ' + (currentDay <= 0 ? 'disabled' : '') + ' aria-label="' + (ar ? 'السابق' : 'Previous') + '"><i class="fa-solid fa-chevron-left"></i></button>';
  html += '<button onclick="fpNextDay(' + currentDay + ',' + totalDays + ')" class="fp-chevron' + (currentDay >= totalDays - 1 ? ' disabled' : '') + '" ' + (currentDay >= totalDays - 1 ? 'disabled' : '') + ' aria-label="' + (ar ? 'التالي' : 'Next') + '"><i class="fa-solid fa-chevron-right"></i></button>';
  html += '</div>';
  html += '</div>';
  html += '<div class="fp-body">';
  html += '<div class="fp-day-head-row">';
  html += '<div class="fp-day-name-wrap">';
  html += '<i class="fa-regular fa-calendar fp-day-cal"></i>';
  html += '<span class="fp-day-name">' + displayDay + ' · ' + displayFocus + '</span>';
  html += '</div>';
  if (isToday) {
    html += '<span class="fp-badge fp-badge-today">' + (ar ? 'اليوم' : 'Today') + '</span>';
  } else if (allDone) {
    html += '<span class="fp-badge fp-badge-done">✓ ' + (ar ? 'تم' : 'Done') + '</span>';
  }
  html += '</div>';
  html += '<div class="fp-day-sub-row">';
  html += '<span class="fp-progress-text">' + completed + '/' + workouts.length + ' ' + (ar ? 'مكتمل' : 'done') + '</span>';
  html += '</div>';
  html += '<div class="fp-progress-track"><div class="fp-progress-fill" style="width:' + (workouts.length ? Math.round(completed / workouts.length * 100) : 0) + '%;"></div></div>';
  html += '<div class="fp-ex-grid" id="fp-ex-grid-' + currentDay + '">';
  for (var w = 0; w < workouts.length; w++) {
    var wo = workouts[w];
    var hiddenStyle = (shouldCollapse && w >= visibleCount) ? 'display:none;' : '';
    html += '<div class="fp-ex-tile' + (wo.done ? ' done' : '') + '" data-idx="' + w + '" style="' + hiddenStyle + '">';
    if (wo.done) html += '<i class="fa-solid fa-check fp-ex-check"></i>';
    html += '<span class="fp-ex-name">' + (wo.name || (ar ? 'تمرين' : 'Exercise')) + '</span>';
    html += '</div>';
  }
  html += '</div>';
  if (shouldCollapse) {
    html += '<button onclick="fpToggleMoreExercises(' + currentDay + ')" id="fp-more-btn-' + currentDay + '" class="fp-more-btn">';
    html += '<i class="fa-solid fa-chevron-down" id="fp-more-icon-' + currentDay + '"></i>';
    html += '<span id="fp-more-text-' + currentDay + '">+' + hiddenCount + ' ' + (ar ? 'المزيد' : 'more') + '</span>';
    html += '</button>';
  }
  html += '</div>';
  html += '<div class="fp-footer">';
  html += '<span>' + doneDays + ' / ' + totalDays + ' ' + (ar ? 'يوم مكتمل' : 'days completed') + '</span>';
  html += '</div>';
  html += '</div>';
  return html;
}

function fpToggleMoreExercises(dayIdx) {
  try {
    var grid = document.getElementById('fp-ex-grid-' + dayIdx);
    var btn = document.getElementById('fp-more-btn-' + dayIdx);
    var icon = document.getElementById('fp-more-icon-' + dayIdx);
    var text = document.getElementById('fp-more-text-' + dayIdx);
    if (!grid) return;
    var tiles = grid.querySelectorAll('.fp-ex-tile');
    var expanded = (btn && btn.getAttribute('data-expanded') === '1');
    if (expanded) {
      for (var i = 0; i < tiles.length; i++) {
        var idx = parseInt(tiles[i].getAttribute('data-idx'), 10);
        if (idx >= 8) tiles[i].style.display = 'none';
      }
      btn.setAttribute('data-expanded', '0');
      if (icon) icon.style.transform = '';
      if (text) {
        var hidden = tiles.length - 8;
        text.textContent = '+' + hidden + ' ' + (typeof store !== 'undefined' && store.lang === 'ar' ? 'المزيد' : 'more');
      }
    } else {
      for (var j = 0; j < tiles.length; j++) tiles[j].style.display = 'flex';
      btn.setAttribute('data-expanded', '1');
      if (icon) icon.style.transform = 'rotate(180deg)';
      if (text) text.textContent = (typeof store !== 'undefined' && store.lang === 'ar' ? 'إخفاء' : 'Show less');
    }
  } catch(e) {}
}

function toggleFullPlanDay(dayIdx) {
  fpToggleMoreExercises(dayIdx);
}

function fpPrevDay(currentDay, totalDays) {
  if (currentDay <= 0) return;
  if (typeof deState !== 'undefined') {
    deState.currentDay = currentDay - 1;
    try { if (typeof saveDailyPlan === 'function') saveDailyPlan(); } catch(e) {}
  }
  openFullPlanModal();
}

function fpNextDay(currentDay, totalDays) {
  if (currentDay >= totalDays - 1) return;
  if (typeof deState !== 'undefined') {
    deState.currentDay = currentDay + 1;
    try { if (typeof saveDailyPlan === 'function') saveDailyPlan(); } catch(e) {}
  }
  openFullPlanModal();
}

function openFullPlanModal() {
  var modal = document.getElementById('full-plan-modal');
  var body = document.getElementById('full-plan-body');
  if (!modal || !body) {
    try { showToast(typeof store !== 'undefined' && store.lang === 'ar' ? 'تعذر فتح العرض' : 'Could not open view'); } catch(e) {}
    return;
  }
  var ar = (typeof store !== 'undefined' && store.lang === 'ar');

  if (typeof deState !== 'undefined' && !deState.dailyPlan && typeof loadDailyPlan === 'function') {
    try { loadDailyPlan(); } catch(e) {}
  }

  var plan = getFullPlanForViewer();
  if (!plan || plan.length === 0) {
    try { showToast(ar ? 'لا توجد خطة بعد. ابدأ خطة جديدة أولاً!' : 'No plan yet. Start a new plan first!'); } catch(e) { alert(ar ? 'لا توجد خطة بعد' : 'No plan yet'); }
    return;
  }

  var currentDay = (typeof deState !== 'undefined' && deState.currentDay !== undefined) ? deState.currentDay : 0;
  if (currentDay < 0 || currentDay >= plan.length) currentDay = 0;
  body.innerHTML = renderFullPlanModalHtml(plan, currentDay, ar);
  modal.classList.add('active');
  try { document.body.style.overflow = 'hidden'; } catch(e) {}
}

function closeFullPlanModal() {
  var modal = document.getElementById('full-plan-modal');
  if (modal) modal.classList.remove('active');
  try { document.body.style.overflow = ''; } catch(e) {}
}

/* ==========================================================================
   Exercise Drills Gallery (Integrated inside Daily Exercise Drills)
   ========================================================================== */

var _egActiveCategory = 'All';
var _egSearchQuery = '';

function getExerciseGalleryCategory(key) {
  var k = String(key || '').toLowerCase();
  if (/press|pushup|fly|chest|dips/.test(k) && !/shoulder|pike|arnold|tricep/.test(k)) return 'Chest';
  if (/row|pullup|pulldown|deadlift|face_pull|superman|snow_angel|tbar|inverted|trx/.test(k)) return 'Back';
  if (/squat|lunge|leg|calf|step_up|wall_sit|rdl|hip_thrust|hamstring/.test(k) && !/hanging_leg_raise/.test(k)) return 'Legs';
  if (/shoulder|arnold|lateral_raise|front_raise|pike|shrug|upright_row|handstand/.test(k)) return 'Shoulders';
  if (/curl|tricep|skull_crusher|close_grip/.test(k)) return 'Arms';
  if (/plank|crunch|twist|leg_raise|flutter|hanging_leg_raise|dead_bug|bird_dog|hollow|v_up|woodchopper|ab_rollout|bridge/.test(k)) return 'Core';
  return 'Cardio';
}

function openExerciseGalleryModal() {
  var modal = document.getElementById('exercise-gallery-modal');
  if (!modal) return;
  _egActiveCategory = 'All';
  _egSearchQuery = '';
  var searchInput = document.getElementById('eg-search-input');
  if (searchInput) searchInput.value = '';
  renderExerciseGalleryChips();
  renderExerciseGalleryGrid();
  modal.classList.add('active');
  try { document.body.style.overflow = 'hidden'; } catch (e) {}
}

function closeExerciseGalleryModal() {
  var modal = document.getElementById('exercise-gallery-modal');
  if (modal) modal.classList.remove('active');
  try { document.body.style.overflow = ''; } catch (e) {}
}

function renderExerciseGalleryChips() {
  var container = document.getElementById('eg-category-chips');
  if (!container) return;
  var ar = (typeof store !== 'undefined' && store && store.lang === 'ar');
  var cats = [
    { id: 'All', en: 'All', ar: 'الكل' },
    { id: 'Chest', en: 'Chest', ar: 'الصدر' },
    { id: 'Back', en: 'Back', ar: 'الظهر' },
    { id: 'Legs', en: 'Legs', ar: 'الأرجل' },
    { id: 'Shoulders', en: 'Shoulders', ar: 'الأكتاف' },
    { id: 'Arms', en: 'Arms', ar: 'الذراعين' },
    { id: 'Core', en: 'Core', ar: 'عضلات البطن' },
    { id: 'Cardio', en: 'Cardio', ar: 'كارديو' }
  ];
  container.innerHTML = cats.map(function (c) {
    var active = (c.id === _egActiveCategory) ? ' active' : '';
    return '<button type="button" class="eg-chip' + active + '" onclick="setExerciseGalleryCategory(\'' + c.id + '\')">' + (ar ? c.ar : c.en) + '</button>';
  }).join('');
}

function setExerciseGalleryCategory(cat) {
  _egActiveCategory = cat;
  renderExerciseGalleryChips();
  renderExerciseGalleryGrid();
}

function filterExerciseGallery(val) {
  if (typeof val === 'string') {
    _egSearchQuery = val.trim().toLowerCase();
  } else {
    var input = document.getElementById('eg-search-input');
    _egSearchQuery = (input ? input.value : '').trim().toLowerCase();
  }
  renderExerciseGalleryGrid();
}

function renderExerciseGalleryGrid() {
  var grid = document.getElementById('eg-grid');
  if (!grid) return;
  var ar = (typeof store !== 'undefined' && store && store.lang === 'ar');

  var keys = (typeof WORKOUT_IMG_LIB !== 'undefined') ? Object.keys(WORKOUT_IMG_LIB) : [];
  if (!keys.length) return;

  var items = keys.map(function (k) {
    var cat = getExerciseGalleryCategory(k);
    var title = k.split('_').map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join(' ');
    var info = (typeof getWorkoutInfo === 'function') ? getWorkoutInfo(title, cat) : {};
    var nameAr = (typeof WORKOUT_AR_NAMES !== 'undefined' && WORKOUT_AR_NAMES[title]) ? WORKOUT_AR_NAMES[title] : title;
    var muscleAr = (typeof MUSCLE_AR_NAMES !== 'undefined' && info.muscle && MUSCLE_AR_NAMES[info.muscle]) ? MUSCLE_AR_NAMES[info.muscle] : (info.muscle || cat);
    var seImg = (typeof workoutSEImg === 'function') ? workoutSEImg(typeof workoutImg === 'function' ? workoutImg(k) : '') : '';
    var fallbackImg = (typeof workoutImg === 'function') ? workoutImg(k) : '';
    return {
      key: k,
      name: title,
      nameDisplay: ar ? nameAr : title,
      category: cat,
      muscle: ar ? muscleAr : (info.muscle || cat),
      img: seImg || fallbackImg,
      fallbackImg: fallbackImg,
      desc: info.desc || '',
      steps: info.steps || []
    };
  });

  // Filter
  var filtered = items.filter(function (it) {
    if (_egActiveCategory !== 'All' && it.category !== _egActiveCategory) return false;
    if (_egSearchQuery) {
      var matchName = it.name.toLowerCase().includes(_egSearchQuery);
      var matchNameDisplay = it.nameDisplay.toLowerCase().includes(_egSearchQuery);
      var matchMuscle = it.muscle.toLowerCase().includes(_egSearchQuery);
      var matchCat = it.category.toLowerCase().includes(_egSearchQuery);
      if (!matchName && !matchNameDisplay && !matchMuscle && !matchCat) return false;
    }
    return true;
  });

  if (!filtered.length) {
    grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:40px 20px;color:var(--muted);">' +
      '<i class="fa-solid fa-magnifying-glass" style="font-size:2rem;margin-bottom:10px;opacity:.4;display:block;"></i>' +
      '<p style="margin:0;font-size:.95rem;">' + (ar ? 'لم يتم العثور على تمارين مطابقة لبحثك.' : 'No exercise drills found matching your search.') + '</p>' +
      '</div>';
    return;
  }

  grid.innerHTML = filtered.map(function (it) {
    var escapedName = it.name.replace(/'/g, "\\'");
    return '<div class="eg-card" onclick="viewGalleryExerciseDetail(\'' + escapedName + '\')">' +
      '<div class="eg-card-img-wrap">' +
        '<img src="' + it.img + '" alt="' + it.nameDisplay + '" class="eg-card-img" loading="eager" decoding="async" onerror="this.onerror=null;this.src=\'' + it.fallbackImg + '\'">' +
        '<span class="eg-card-badge">' + it.category + '</span>' +
        '<span class="eg-card-se-tag"><i class="fa-solid fa-arrows-left-right"></i> ' + (ar ? 'بداية ونهاية' : 'START / FINISH') + '</span>' +
      '</div>' +
      '<div class="eg-card-body">' +
        '<h4 class="eg-card-title">' + it.nameDisplay + '</h4>' +
        '<span class="eg-card-sub"><i class="fa-solid fa-bullseye" style="font-size:.7rem;margin-right:4px;"></i>' + it.muscle + '</span>' +
      '</div>' +
    '</div>';
  }).join('');
}

function viewGalleryExerciseDetail(name) {
  var ar = (typeof store !== 'undefined' && store && store.lang === 'ar');
  var exTitle = String(name || '');
  var key = (typeof normalizeExerciseName === 'function') ? normalizeExerciseName(exTitle).replace(/\s+/g, '_') : exTitle.toLowerCase().replace(/\s+/g, '_');
  var cat = getExerciseGalleryCategory(key);
  var info = (typeof getWorkoutInfo === 'function') ? getWorkoutInfo(exTitle, cat) : {};
  var nameDisplay = ar ? tWorkoutName(exTitle) : exTitle;
  var muscleDisplay = ar ? tWorkoutMuscle(info.muscle || cat) : (info.muscle || cat);
  var catDisplay = ar ? tWorkoutMuscle(cat) : cat;
  var descDisplay = (info.desc && ar) ? tWorkoutText(info.desc) : info.desc;
  var seImg = (typeof workoutSEImg === 'function') ? workoutSEImg(typeof workoutImg === 'function' ? workoutImg(key) : '') : '';
  var fallbackImg = (typeof workoutImg === 'function') ? workoutImg(key) : '';

  var modal = document.getElementById('workout-detail-modal');
  var body = document.getElementById('workout-detail-body');
  if (modal && body) {
    var stepsHtml = '';
    if (info.steps && info.steps.length) {
      stepsHtml = '<div class="wd-list-block" style="margin-top:14px;"><b class="wd-list-title">' + (ar ? 'خطوات الأداء' : 'How to perform') + '</b><ol class="wd-steps">' +
        info.steps.map(function (st) { return '<li>' + (ar ? tWorkoutText(st) : st) + '</li>'; }).join('') +
        '</ol></div>';
    }

    body.innerHTML = '<h3>' + nameDisplay + '</h3>' +
      '<div class="wd-burn-row" style="display:flex;align-items:center;gap:10px;padding:8px 12px;background:var(--accent-soft);border-radius:10px;margin:10px 0 14px;">' +
        '<i class="fa-solid fa-bullseye" style="color:var(--accent);font-size:.95rem;"></i>' +
        '<b style="font-size:.95rem;color:var(--text);">' + muscleDisplay + '</b>' +
        '<span style="font-size:.75rem;color:var(--muted);margin-left:auto;">' + catDisplay + '</span>' +
      '</div>' +
      '<div class="workout-detail-img-wrap" style="position:relative;margin:12px 0 16px;border-radius:12px;overflow:hidden;background:transparent;">' +
        '<img src="' + (seImg || fallbackImg) + '" class="workout-detail-img" alt="' + nameDisplay + '" style="width:100%;height:auto;display:block;" onerror="this.onerror=null;this.src=\'' + fallbackImg + '\'">' +
        '<span class="wd-se-label wd-se-start" style="position:absolute;top:10px;left:10px;background:rgba(0,0,0,.7);color:#fff;font-size:.7rem;font-weight:800;padding:4px 10px;border-radius:6px;">' + (ar ? 'البداية' : 'START') + '</span>' +
        '<span class="wd-se-label wd-se-finish" style="position:absolute;top:10px;right:10px;background:rgba(0,0,0,.7);color:#fff;font-size:.7rem;font-weight:800;padding:4px 10px;border-radius:6px;">' + (ar ? 'النهاية' : 'FINISH') + '</span>' +
      '</div>' +
      (descDisplay ? '<p style="color:var(--muted);font-size:.92rem;line-height:1.6;margin-bottom:12px;">' + descDisplay + '</p>' : '') +
      stepsHtml +
      '<div style="display:flex;gap:10px;margin-top:16px;">' +
        '<button type="button" class="btn primary" onclick="closeWorkoutDetail();showTab(\'logger\');selectLoggerExercise(\'' + exTitle.replace(/'/g, "\\'") + '\');" style="flex:1;padding:12px;font-size:.92rem;"><i class="fa-solid fa-pen-to-square"></i> ' + (ar ? 'تسجيل هذا التمرين' : 'Log This Exercise') + '</button>' +
      '</div>';
    modal.classList.add('active');
  }
}

window.openExerciseGalleryModal = openExerciseGalleryModal;
window.closeExerciseGalleryModal = closeExerciseGalleryModal;
window.filterExerciseGallery = filterExerciseGallery;
window.setExerciseGalleryCategory = setExerciseGalleryCategory;
window.viewGalleryExerciseDetail = viewGalleryExerciseDetail;

function renderDailyExercise() {
  const u = currentUser();
  if (!u.profile) return;
   
   
   
   
  if (!deState.dailyPlan && deState.step === 1 && !deState.wizardOpen) { loadDailyPlan(); }
  const container = document.getElementById('daily-exercise-content');
  const ar = (store.lang === 'ar');
   
   
   
   
   
   
  const __toolbar = document.querySelector('#tab-daily .daily-toolbar');
  const __hasPlan = !!(u && u.plan && u.plan && u.plan.workout);
  if (__toolbar) __toolbar.style.display = __hasPlan ? 'none' : '';
   
   
   
  try {
    const u = currentUser();
    if (u && (u.busyMode || u.stopTraining)) {
      delete u.busyMode;
      delete u.stopTraining;
      saveUser(store.session, u);
    }
  } catch(e) {}
   
  const mName = (m) => ar ? tWorkoutMuscle(m) : m;
   
  const dName = (d) => ar ? (DAY_AR_NAMES[d] || d) : d;
   
  const wName = (w) => ar ? tWorkoutName(w) : w;
  const nextLabel = ar ? 'التالي' : 'Next';
  const backLabel = ar ? 'رجوع' : 'Back';
  const genLabel = ar ? 'أنشئ الخطة' : 'Generate Plan';
  const finishLabel = ar ? 'إنهاء تمرين اليوم' : 'Finish Daily Workout';
  
  if ((deState.step === 0) || (deState.step === 1 && !deState.wizardOpen)) {
     
     
     
     
     
    if (__toolbar) __toolbar.style.display = 'none';    
    container.innerHTML = dePlanHubHtml(u, ar);
    setTimeout(applyTranslations, 0);
    return;
  }
  if (deState.step === 1) {
     
     
     
     
     
     
     
     
     
     
     
     
     
    if (!deState.initialized) {
      deState.muscles = ['Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core'];
      deState.initialized = true;
    }
    
    container.innerHTML = `
      <div class="panel daily-exercise-container">
        <div class="de-step-title" data-ar="ما العضلات التي تريد تدريبها؟">Which muscles do you want to train?</div>
        <div class="de-step-desc" data-ar="اختر العضلات المستهدفة لخطتك اليومية.">Select target muscles for your daily plan.</div>
        <div class="muscle-view-toggle">
          <button class="muscle-view-btn ${deState.view === 'front' ? 'active' : ''}" onclick="switchMuscleView('front')" data-ar="المنظر الأمامي">Front View</button>
          <button class="muscle-view-btn ${deState.view === 'back' ? 'active' : ''}" onclick="switchMuscleView('back')" data-ar="المنظر الخلفي">Back View</button>
        </div>
        <div class="muscle-selector-layout">
          <div class="body-figure">
            ${deState.view === 'front' ? getFrontSVG() : getBackSVG()}
          </div>
          <div class="muscle-buttons-grid">
            ${['Chest','Back','Legs','Shoulders','Arms','Core'].map(m => `
              <button class="muscle-select-btn ${deState.muscles.includes(m) ? 'selected' : ''}" onclick="toggleMuscle('${m}')">
                <i class="fa-solid fa-dumbbell"></i> ${mName(m)}
              </button>
            `).join('')}
          </div>
        </div>
        <button class="btn primary" style="width:100%;margin-top:24px;" onclick="deConfirmMusclesStep()">${nextLabel} <i class="fa-solid fa-arrow-right"></i></button>
        <button class="btn ghost" style="width:100%;margin-top:10px;" onclick="deBackToHub()"><i class="fa-solid fa-arrow-left"></i> ${backLabel}</button>
      </div>
    `;
  } else if (deState.step === 2) {
    container.innerHTML = `
      <div class="panel daily-exercise-container">
        <div class="de-step-title" data-ar="كم يوماً تريد التدريب؟">How many days do you want to train?</div>
        <div class="de-step-desc" data-ar="اختر بين 7 و 30 يوماً لخطتك.">Choose between 7 and 30 days for your plan.</div>
        <div class="de-days-slider">
          <input type="range" min="7" max="30" value="${deState.numDays}" oninput="deState.numDays=this.value; document.getElementById('de-days-val').textContent=this.value">
          <div class="de-days-display" id="de-days-val">${deState.numDays}</div>
        </div>
        <button class="btn primary" style="width:100%;margin-top:24px;" onclick="deNextStep(3)">${nextLabel} <i class="fa-solid fa-arrow-right"></i></button>
        <button class="btn ghost" style="width:100%;margin-top:10px;" onclick="deNextStep(1)"><i class="fa-solid fa-arrow-left"></i> ${backLabel}</button>
      </div>
    `;
  } else if (deState.step === 3) {
    const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
    container.innerHTML = `
      <div class="panel daily-exercise-container">
        <div class="de-step-title" data-ar="أي أيام الأسبوع؟">Which days of the week?</div>
        <div class="de-step-desc" data-ar="اختر الأيام التي تريد التمرين فيها.">Select the days you want to work out.</div>
        <div class="de-day-buttons">
          ${days.map((d, i) => `<button class="de-day-btn ${deState.daysOfWeek.includes(i) ? 'selected' : ''}" onclick="toggleDayOfWeek(${i}, this)"><i class="fa-solid fa-calendar-day"></i> ${dName(d)}</button>`).join('')}
        </div>
        <button class="btn primary" style="width:100%;margin-top:24px;" onclick="generateWorkoutList()">${genLabel} <i class="fa-solid fa-bolt"></i></button>
        <button class="btn ghost" style="width:100%;margin-top:10px;" onclick="deNextStep(2)"><i class="fa-solid fa-arrow-left"></i> ${backLabel}</button>
      </div>
    `;
  } else if (deState.step === 5) {
     
     
     
    const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
    const startLabel = ar ? 'ابدأ التدريب' : 'Start Training';
    container.innerHTML = `
      <div class="panel daily-exercise-container">
        <div class="de-step-title" data-ar="خطتك جاهزة — اضبط جدولك">Your plan is ready — set your schedule</div>
        <div class="de-step-desc" data-ar="اختر مدة التدريب وأيام الأسبوع التي ستتدرب فيها.">Choose how long you want to train and the days of the week you'll train on.</div>
        <div class="de-days-slider">
          <input type="range" min="7" max="30" value="${deState.numDays}" oninput="deState.numDays=this.value; document.getElementById('de-days-val').textContent=this.value">
          <div class="de-days-display" id="de-days-val">${deState.numDays}</div>
          <small style="display:block;text-align:center;color:var(--muted);font-size:.8rem;margin-top:-8px;" data-ar="عدد أيام التدريب في خطتك">${ar ? 'عدد أيام التدريب في خطتك' : 'training days in your plan'}</small>
        </div>
        <div class="de-day-buttons">
          ${days.map((d, i) => `<button class="de-day-btn ${deState.daysOfWeek.includes(i) ? 'selected' : ''}" onclick="toggleDayOfWeek(${i}, this)"><i class="fa-solid fa-calendar-day"></i> ${dName(d)}</button>`).join('')}
        </div>
        <button class="btn primary" style="width:100%;margin-top:24px;" onclick="startAdoptedPlan()">${startLabel} <i class="fa-solid fa-play"></i></button>
        <button class="btn ghost" style="width:100%;margin-top:10px;" onclick="deBackToHub()"><i class="fa-solid fa-arrow-left"></i> ${backLabel}</button>
      </div>
    `;
  } else if (deState.step === 4) {
    const totalDays = (deState.dailyPlan && deState.dailyPlan.length) ? deState.dailyPlan.length : 1;
    const dayNum = deState.currentDay + 1;
     
     
     
     
     
    const dayNumHtml = ar
      ? `اليوم <span class="de-day-num">${dayNum}</span> من ${totalDays}`
      : `Day <span class="de-day-num">${dayNum}</span> of ${totalDays}`;
    const headTitle = dayNumHtml;
    const newPlanLabel = ar ? 'خطة جديدة' : 'New Plan';
    container.innerHTML = `
      <div class="panel daily-exercise-container">
        <div class="de-day-header" style="display:flex;align-items:center;justify-content:space-between;gap:12px;text-align:left;">
          <div style="text-align:left;">
            <h2 style="margin:0;text-align:left;">${headTitle}</h2>
          </div>
          <button class="btn ghost small" style="flex-shrink:0;" onclick="resetDailyPlan()"><i class="fa-solid fa-rotate-right"></i> <span data-ar="خطة جديدة">${newPlanLabel}</span></button>
        </div>
        <!-- Round 6: calories burnt today popup at the top of the workout list -->
        <div id="de-today-kcal-popup" class="de-today-kcal-popup"></div>
        <!-- v3: the AI assists (Form Check / Rep Counter) now live INSIDE the
             workout-detail popup on a shared camera — the list stays clean. -->
        <div class="workout-list-container" id="workout-list-container"></div>
        <button class="btn primary" id="finish-workout-btn" style="width:100%;margin-top:24px;${deState.workouts.every(w => w.done) ? '' : 'opacity:.5;cursor:not-allowed;'}" ${deState.workouts.every(w => w.done) ? '' : 'disabled'} onclick="finishDailyWorkout()"><i class="fa-solid fa-check"></i> ${finishLabel}</button>
        ${!deState.workouts.every(w => w.done) ? `<p style="text-align:center;color:var(--muted);font-size:.82rem;margin-top:8px;">${ar ? 'أكمل جميع التمارين أولاً لإنهاء اليوم' : 'Complete all exercises to finish the day'}</p>` : ''}
      </div>
    `;
    renderWorkoutList();
    renderTodayKcalPopup();   
  }
  setTimeout(applyTranslations, 0);
}

 
 
 
 
function renderTodayKcalPopup() {
  try {
    const popup = document.getElementById('de-today-kcal-popup');
    if (!popup) return;
    const u = currentUser();
    if (!u) return;
    const ar = (store.lang === 'ar');
    const todaySessions = (u.sessions || []).filter(s => (s.date || '').slice(0, 10) === localDateStr());
    let todayKcal = Math.round(todaySessions.reduce((sum, s) => sum + kcalForSession(s), 0));
    if (u.todayCalories && u.todayCalories > todayKcal) todayKcal = Math.round(u.todayCalories);
    const kcalLabel = ar ? 'سعرة محروقة اليوم' : 'kcal burnt today';
    popup.innerHTML = `
      <div class="de-kcal-flame">
        <div class="de-kcal-flame-ic">
          <i class="fa-solid fa-fire"></i>
          <b class="de-kcal-flame-num">${todayKcal}</b>
        </div>
        <small class="de-kcal-flame-lbl">${kcalLabel}</small>
      </div>
    `;
  } catch(e) { console.warn('renderTodayKcalPopup error:', e); }
}

 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
function wdAssistLabels() {
  const ar = (store.lang === 'ar');
  return {
    form: ar ? 'مدقق الأداء' : 'Form Check',
    reps: ar ? 'عدّاد التكرارات' : 'Rep Counter',
    repsLbl: ar ? 'تكرار' : 'REPS',
    startCam: ar ? 'تشغيل الكاميرا…' : 'Starting camera…',
    denied: ar ? 'تم رفض إذن الكاميرا — اسمح بها من المتصفح (أو راجع الإعدادات ← كاميرا الذكاء).' : 'Camera permission denied — allow camera in your browser (or check Settings → AI Camera).',
    off: ar ? 'كاميرا الذكاء الاصطناعي متوقفة — فعّلها من الإعدادات ← كاميرا الذكاء.' : 'AI camera is OFF — enable it in Settings → AI Camera.',
    nocam: ar ? 'لا توجد كاميرا على هذا الجهاز.' : 'No camera found on this device.',
    camErr: ar ? 'تعذر تشغيل الكاميرا.' : 'Could not start the camera.',
    live: ar ? 'مباشر' : 'LIVE',
    finish: ar ? 'إنهاء المجموعة' : 'Finish Set',
    savedTo: ar ? 'تم حفظ المجموعة:' : 'Set saved:',
    noReps: ar ? 'لم يُعد أي تكرارات بعد.' : 'No reps counted yet.',
    suggest: ar ? 'اقترح لي وزناً' : 'Suggest My Weight'
  };
}
 
 
 
 
 
function wdAssistHtml(w) {
  const L = wdAssistLabels();
   
   
  const prem = (typeof VoltaPremium !== 'undefined') && VoltaPremium.isPremium();
  const lock = prem ? '' : '<span class="vp-ai-lock">PREMIUM</span>';
  const chip = (id, icon, label, onclick, pressed) => `
      <button type="button" id="${id}" class="wd-assist-chip ${prem ? '' : 'locked'}" onclick="${onclick}"${pressed ? ' aria-pressed="false"' : ''}>
        <i class="fa-solid ${icon}"></i> <span>${label}</span>
        ${lock}
      </button>`;
  return `
      <div class="wd-assist" id="wd-assist">
        ${chip('wd-chip-form', 'fa-video', L.form, "toggleWorkoutAssist('form')", true)}
        ${chip('wd-chip-reps', 'fa-stopwatch-20', L.reps, "toggleWorkoutAssist('reps')", true)}
        ${chip('wd-chip-suggest', 'fa-dumbbell', L.suggest, `deProgressLaunch('${__deAttr(w.name)}')`, false)}
        <span class="wd-cam-status" id="wd-cam-status"></span>
      </div>
      <div class="wd-cam-panel" id="wd-cam-panel" style="display:none;">
        <video id="wd-cam-video" playsinline muted></video>
        <div class="wd-cam-msg" id="wd-cam-msg"><i class="fa-solid fa-video"></i><div>${L.startCam}</div></div>
        <!-- v13 (user): "in rep counter, remove finish line and the words next
             to it, only display rep count and align it to the center" — the
             HUD is now JUST the number, centered (no finish-set flag button,
             no UP/DOWN phase, no tempo, no REPS label). Counted sets are
             auto-saved when the engine stops (wdAutoSaveSet below). -->
        <div class="wd-rep-hud" id="wd-rep-hud" style="display:none;">
          <b id="wd-rep-count">0</b>
        </div>
      </div>
      <div id="wd-form-result"></div>`;
}
 
 
 
 
 
function wdSetChip(kind, on) {
  const c = document.getElementById('wd-chip-' + kind);
  if (c) { c.classList.toggle('on', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); }
}
 
 
 
function wdApplyFeature(kind, on) {
  const eng = (typeof VoltaAI !== 'undefined') ? VoltaAI.getActiveEngine() : null;
  if (!eng || !eng.__wd) return;
  eng._chipState[kind] = !!on;
  wdSetChip(kind, !!on);
  if (kind === 'reps') {
     
     
    if (!on) { try { wdAutoSaveSet(eng); } catch (e) {} }
    eng.setReps(!!on);
    const hud = document.getElementById('wd-rep-hud');
    if (hud) hud.style.display = on ? 'flex' : 'none';
    if (on && eng.counter) { eng.counter.reps = 0; eng.counter.repIntervals = []; eng.counter.repLog = []; const c = document.getElementById('wd-rep-count'); if (c) c.textContent = '0'; }
  } else {
    eng.setForm(!!on);
    if (!on) { const slot = document.getElementById('wd-form-result'); if (slot) slot.innerHTML = ''; }
  }
   
   
   
   
   
  if (!eng._chipState.form && !eng._chipState.reps) {
    try { eng.stop(); } catch (e) {}
    try { if (typeof VoltaAI !== 'undefined' && VoltaAI.closeCamera) VoltaAI.closeCamera(); } catch (e2) {}
  }
}
 
 
 
 
 
 
function wdAssistStart(kind) {
  if (typeof VoltaAI === 'undefined') return null;
  if (typeof VoltaPremium === 'undefined' || !VoltaPremium.isPremium()) return null;
  const video = document.getElementById('wd-cam-video');
  if (!video) return null;
  const L = wdAssistLabels();
  const panel = document.getElementById('wd-cam-panel');
  const msg = document.getElementById('wd-cam-msg');
  const status = document.getElementById('wd-cam-status');
  const newEng = new VoltaAI.AssistEngine({
    videoEl: video,
    exercise: (deState.workouts[deState.currentWorkout] || {}).name || 'exercise',
    beep: (kind === 'reps'),
    onStatus: function (st) {
      const map = { starting: L.startCam, denied: L.denied, off: L.off, nocam: L.nocam, error: L.camErr, live: '', stopped: '' };
      if (msg) {
        if (map[st]) { msg.innerHTML = '<i class="fa-solid fa-video-slash"></i><div>' + map[st] + '</div>'; msg.style.display = 'flex'; }
        else if (st === 'live') { msg.style.display = 'none'; }
      }
      if (status) {
        if (st === 'live') { status.innerHTML = '<span class="dot"></span>' + L.live; status.classList.add('live'); }
        else { status.innerHTML = ''; status.classList.remove('live'); }
      }
      if ((st === 'starting' || st === 'live') && panel) {
        panel.style.display = 'block';
        const imgWrap = document.getElementById('workout-detail-img-wrap');
        if (imgWrap) imgWrap.style.display = 'none';
        if (st === 'live' && !document.getElementById('wd-pose-chip') && typeof VoltaAI.poseChipHtml === 'function') {
          panel.insertAdjacentHTML('beforeend', VoltaAI.poseChipHtml('wd-pose-chip'));
        }
      }
      if (st === 'denied' || st === 'nocam' || st === 'error' || st === 'off') {
         
         
        try { showVoltaToast(map[st] || L.camErr, 'error'); } catch (e) {}
        try { newEng.stop(); } catch (e2) {}
        try { VoltaAI.closeCamera(); } catch (e3) {}    
      }
    },
    onReps: function (r) {
      const c = document.getElementById('wd-rep-count');
      if (c) {
        c.textContent = r.reps;
         
        if (r.counted) { c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); }
      }
       
       
    },
    onForm: function (r) {
      if (r && r.premiumWall) { stopWorkoutAssist(); VoltaPremium.openHub('form-check'); return; }
      const slot = document.getElementById('wd-form-result');
      if (slot) { slot.innerHTML = VoltaAI.verdictHtml(r); setTimeout(applyTranslations, 0); }
    },
    onPose: function (p) {
       
      if (typeof VoltaAI.updatePoseChip === 'function') VoltaAI.updatePoseChip('wd-pose-chip', p);
    }
  });
  newEng.__wd = true;
  newEng._chipState = { form: (kind === 'form'), reps: (kind === 'reps') };
  newEng.onStop = function () {
    const panel2 = document.getElementById('wd-cam-panel');
    if (panel2) panel2.style.display = 'none';
    const imgWrap3 = document.getElementById('workout-detail-img-wrap');
    if (imgWrap3) imgWrap3.style.display = '';
    wdSetChip('form', false); wdSetChip('reps', false);
    const hud = document.getElementById('wd-rep-hud'); if (hud) hud.style.display = 'none';
    const st2 = document.getElementById('wd-cam-status'); if (st2) { st2.innerHTML = ''; st2.classList.remove('live'); }
  };
  const _origStop = newEng.stop.bind(newEng);
   
   
   
  newEng.stop = function () { try { wdAutoSaveSet(newEng); } catch (e) {} _origStop(); if (typeof newEng.onStop === 'function') newEng.onStop(); };
  VoltaAI.claimEngine(newEng);
  wdSetChip(kind, true);
  if (kind === 'reps') {
    newEng.setReps(true);
    const hud = document.getElementById('wd-rep-hud'); if (hud) hud.style.display = 'flex';
  } else {
    newEng.setForm(true);
  }
  newEng.start();
  return newEng;
}
function toggleWorkoutAssist(kind) {
  if (kind === 'reps' && window._wdCurrentIsStatic) {
    const ar = (store.lang === 'ar');
    try { showVoltaToast(ar ? 'تمرين ثبات — لا توجد عدّات لحسابها.' : 'Static exercise — Rep Counter is disabled.', 'info'); } catch (e) {}
    return;
  }
  const eng = (typeof VoltaAI !== 'undefined') ? VoltaAI.getActiveEngine() : null;
  const myEng = (eng && eng.__wd) ? eng : null;
  const isOn = myEng ? myEng._chipState[kind] : false;
   
   
  const aiAllowed = (typeof VoltaPremium === 'undefined') || VoltaPremium.isPremium();
  if (!isOn && !aiAllowed) {
    VoltaPremium.openHub(kind === 'form' ? 'form-check' : 'rep-count');
    return;
  }
  if (!myEng) {
     
     
    wdAssistStart(kind);
    return;
  }
   
  wdApplyFeature(kind, !isOn);
}
 
 
 
 
 
 
 
 
 
function wdAssistStartWithWorkout() {
  if (typeof VoltaAI === 'undefined') return;
   
   
   
  if (typeof VoltaPremium !== 'undefined' && !VoltaPremium.isPremium()) return;
  try { if (localStorage.getItem('fb_cam') === 'false') return; } catch (e) {}    
  const eng = (typeof VoltaAI.getActiveEngine === 'function') ? VoltaAI.getActiveEngine() : null;
  if (eng && !eng.__wd) return;               
  if (eng && eng.__wd) {
     
     
    if (!eng._chipState.form) { try { wdApplyFeature('form', true); } catch (e) {} }
    if (!window._wdCurrentIsStatic && !eng._chipState.reps) { try { wdApplyFeature('reps', true); } catch (e) {} }
    return;
  }
  const started = wdAssistStart(window._wdCurrentIsStatic ? 'form' : 'reps');      
  if (started) {
    const eng2 = VoltaAI.getActiveEngine();
    if (eng2 && eng2.__wd && !eng2._chipState.form) { try { wdApplyFeature('form', true); } catch (e) {} }
  }
}
window.wdAssistStartWithWorkout = wdAssistStartWithWorkout;
function wdAssistAdjust(delta) {
  const eng = (typeof VoltaAI !== 'undefined') ? VoltaAI.getActiveEngine() : null;
  if (eng && eng.__wd) eng.repAdjust(delta);
}
 
 
 
 
async function wdAutoSaveSet(eng) {
  try {
    if (!eng || !eng.counter || !(eng.counter.reps > 0)) return;
    const r = eng.finishSet();
    if (!(r.reps > 0)) return;
    if (typeof VoltaAI !== 'undefined') {
      await VoltaAI.saveRepSession({ type: 'rep', exercise: eng.exercise, reps: r.reps, durationSec: r.durationSec, tempoSec: r.tempoSec || 0 });
    }
    eng.counter.reps = 0; eng.counter.repIntervals = [];
    try { showVoltaToast(wdAssistLabels().savedTo + ' ' + r.reps + ' reps · ' + r.durationSec + 's', 'success'); } catch (e) {}
  } catch (e) {   }
}
 
async function wdAssistFinishSet() {
  const eng = (typeof VoltaAI !== 'undefined') ? VoltaAI.getActiveEngine() : null;
  if (!eng || !eng.__wd) return;
  await wdAutoSaveSet(eng);
}
 
function stopWorkoutAssist() {
  const eng = (typeof VoltaAI !== 'undefined') ? VoltaAI.getActiveEngine() : null;
  if (eng && eng.__wd) { try { eng.stop(); } catch (e) {} }
   
  try { if (typeof VoltaAI !== 'undefined' && VoltaAI.closeCamera) VoltaAI.closeCamera(); } catch (e) {}
}
 
 
 
function deRecoveryLaunch() {
  if (typeof VoltaPremium !== 'undefined' && !VoltaPremium.gate('recovery')) return;
  if (typeof VoltaAI !== 'undefined' && VoltaAI.openRecoveryIQ) { VoltaAI.openRecoveryIQ(); return; }
  showTab('recovery');
}
 
 
 
function deProgressLaunch(name) {
  if (typeof VoltaPremium !== 'undefined' && !VoltaPremium.gate('progression')) return;
  if (typeof VoltaAI !== 'undefined' && VoltaAI.openProgressIQ) VoltaAI.openProgressIQ(name);
}
 
 
function __deAttr(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'");
}
function getFrontSVG() {
  return `<svg viewBox="0 0 100 200">
    <circle cx="50" cy="20" r="15" fill="#eaf1fd" stroke="#6495ED" stroke-width="1" />
    <rect x="35" y="40" width="30" height="50" rx="10" fill="#eaf1fd" stroke="#6495ED" stroke-width="1" />
    <rect x="20" y="45" width="12" height="40" rx="6" fill="#eaf1fd" stroke="#6495ED" stroke-width="1" />
    <rect x="68" y="45" width="12" height="40" rx="6" fill="#eaf1fd" stroke="#6495ED" stroke-width="1" />
    <rect x="35" y="95" width="12" height="50" rx="6" fill="#eaf1fd" stroke="#6495ED" stroke-width="1" />
    <rect x="53" y="95" width="12" height="50" rx="6" fill="#eaf1fd" stroke="#6495ED" stroke-width="1" />
    <circle cx="43" cy="55" r="5" class="muscle-dot-svg ${deState.muscles.includes('Chest') ? 'selected' : ''}" onclick="toggleMuscle('Chest')"></circle>
    <circle cx="57" cy="55" r="5" class="muscle-dot-svg ${deState.muscles.includes('Chest') ? 'selected' : ''}" onclick="toggleMuscle('Chest')"></circle>
    <circle cx="28" cy="48" r="4" class="muscle-dot-svg ${deState.muscles.includes('Shoulders') ? 'selected' : ''}" onclick="toggleMuscle('Shoulders')"></circle>
    <circle cx="72" cy="48" r="4" class="muscle-dot-svg ${deState.muscles.includes('Shoulders') ? 'selected' : ''}" onclick="toggleMuscle('Shoulders')"></circle>
    <circle cx="25" cy="75" r="4" class="muscle-dot-svg ${deState.muscles.includes('Arms') ? 'selected' : ''}" onclick="toggleMuscle('Arms')"></circle>
    <circle cx="75" cy="75" r="4" class="muscle-dot-svg ${deState.muscles.includes('Arms') ? 'selected' : ''}" onclick="toggleMuscle('Arms')"></circle>
    <circle cx="50" cy="72" r="4" class="muscle-dot-svg ${deState.muscles.includes('Core') ? 'selected' : ''}" onclick="toggleMuscle('Core')"></circle>
    <circle cx="42" cy="110" r="4" class="muscle-dot-svg ${deState.muscles.includes('Legs') ? 'selected' : ''}" onclick="toggleMuscle('Legs')"></circle>
    <circle cx="58" cy="110" r="4" class="muscle-dot-svg ${deState.muscles.includes('Legs') ? 'selected' : ''}" onclick="toggleMuscle('Legs')"></circle>
  </svg>`;
}
function getBackSVG() {
  return `<svg viewBox="0 0 100 200">
    <circle cx="50" cy="20" r="15" fill="#eaf1fd" stroke="#6495ED" stroke-width="1" />
    <rect x="35" y="40" width="30" height="50" rx="10" fill="#eaf1fd" stroke="#6495ED" stroke-width="1" />
    <rect x="20" y="45" width="12" height="40" rx="6" fill="#eaf1fd" stroke="#6495ED" stroke-width="1" />
    <rect x="68" y="45" width="12" height="40" rx="6" fill="#eaf1fd" stroke="#6495ED" stroke-width="1" />
    <rect x="35" y="95" width="12" height="50" rx="6" fill="#eaf1fd" stroke="#6495ED" stroke-width="1" />
    <rect x="53" y="95" width="12" height="50" rx="6" fill="#eaf1fd" stroke="#6495ED" stroke-width="1" />
    <circle cx="50" cy="55" r="5" class="muscle-dot-svg ${deState.muscles.includes('Back') ? 'selected' : ''}" onclick="toggleMuscle('Back')"></circle>
    <circle cx="40" cy="65" r="4" class="muscle-dot-svg ${deState.muscles.includes('Back') ? 'selected' : ''}" onclick="toggleMuscle('Back')"></circle>
    <circle cx="60" cy="65" r="4" class="muscle-dot-svg ${deState.muscles.includes('Back') ? 'selected' : ''}" onclick="toggleMuscle('Back')"></circle>
    <circle cx="28" cy="48" r="4" class="muscle-dot-svg ${deState.muscles.includes('Shoulders') ? 'selected' : ''}" onclick="toggleMuscle('Shoulders')"></circle>
    <circle cx="72" cy="48" r="4" class="muscle-dot-svg ${deState.muscles.includes('Shoulders') ? 'selected' : ''}" onclick="toggleMuscle('Shoulders')"></circle>
    <circle cx="25" cy="75" r="4" class="muscle-dot-svg ${deState.muscles.includes('Arms') ? 'selected' : ''}" onclick="toggleMuscle('Arms')"></circle>
    <circle cx="75" cy="75" r="4" class="muscle-dot-svg ${deState.muscles.includes('Arms') ? 'selected' : ''}" onclick="toggleMuscle('Arms')"></circle>
    <circle cx="42" cy="110" r="4" class="muscle-dot-svg ${deState.muscles.includes('Legs') ? 'selected' : ''}" onclick="toggleMuscle('Legs')"></circle>
    <circle cx="58" cy="110" r="4" class="muscle-dot-svg ${deState.muscles.includes('Legs') ? 'selected' : ''}" onclick="toggleMuscle('Legs')"></circle>
  </svg>`;
}

function switchMuscleView(view) { deState.view = view; renderDailyExercise(); }
function toggleMuscle(m) {
  if (!deState.muscles.includes(m)) deState.muscles.push(m);
  else deState.muscles = deState.muscles.filter(x => x !== m);
  renderDailyExercise();
}
function deNextStep(step) { deState.step = step; renderDailyExercise(); }
function toggleDayOfWeek(i, el) {
  if (!deState.daysOfWeek.includes(i)) deState.daysOfWeek.push(i);
  else deState.daysOfWeek = deState.daysOfWeek.filter(x => x !== i);
  el.classList.toggle('selected');
}
 
 
 
 
 
 
 
 
 
 
 
 
 
 
function __voltaHashStr(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return h >>> 0;
}
function __voltaRng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function seededShuffle(list, rng) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
  }
  return a;
}
function userPlanSeed(purpose) {
  const u = currentUser() || {};
  const email = store.session || u.email || 'guest';
  const week = Math.floor(Date.now() / (7 * 86400000));
  return __voltaHashStr(email + '|' + (purpose || '') + '|w' + week);
}
 
 
function buildUserExercisePool(muscles) {
  const pool = []; const seen = {};
  const u = currentUser() || {};
  const s = u.survey || {};
  const equip = s.equipment || null;
  const diff = s.level || null;
   
  const noEquip = userHasNoEquipment(equip);
  (muscles || []).forEach(function (m) {
    (WORKOUT_DB[m] || []).forEach(function (w) {
      if (!seen[w]) {
       
      if (noEquip && !exerciseAllowedWithoutEquipment(w)) return;
      seen[w] = true; pool.push({ name: w, info: WORKOUT_INFO[w] || { muscle: m } }); }
    });
  });
  if (typeof WORKOUTS_DB !== 'undefined' && WORKOUTS_DB && WORKOUTS_DB.length) {
    WORKOUTS_DB.forEach(function (w) {
      if (!w || !w.name || seen[w.name]) return;
      if ((muscles || []).indexOf(w.muscleGroup) === -1) return;
       
       
       
      if (noEquip && !exerciseAllowedWithoutEquipment(w.name, w.equipment)) return;
       
      if (diff === 'Beginner' && w.difficulty !== 'Beginner') return;
      if (diff === 'Intermediate' && w.difficulty === 'Advanced') return;
      seen[w.name] = true;
      pool.push({ name: w.name, info: { muscle: w.muscleGroup, desc: w.description, img: w.image || '', _db: w } });
    });
  }
  if (!pool.length) pool.push({ name: 'Full Body Circuit', info: { muscle: 'Full Body' } });
  return pool;
}

 
 
 
 
 
 
 
function dedupeDayWorkouts(workouts) {
  const seen = {};
  const out = [];
  (workouts || []).forEach(function (w) {
    if (!w || !w.name || seen[w.name]) {
       
       
      if (w && w.name && w.done) {
        for (let i = 0; i < out.length; i++) { if (out[i].name === w.name) out[i].done = true; }
      }
      return;
    }
    seen[w.name] = 1;
    out.push({ name: w.name, info: w.info || null, done: !!w.done });
  });
  return out;
}
window.dedupeDayWorkouts = dedupeDayWorkouts;
function generateWorkoutList() {
  const ar = (store.lang === 'ar');
  if (deState.daysOfWeek.length === 0) { alert(ar ? 'يرجى اختيار يوم واحد على الأقل.' : 'Please select at least one day.'); return; }
  if (deState.muscles.length === 0) { alert(ar ? 'يرجى اختيار عضلة واحدة على الأقل.' : 'Please select at least one muscle.'); return; }
   
   
   
   
   
   
   
   
  const dailyGoalMin = (typeof getDailyGoalMinutes === 'function') ? getDailyGoalMinutes() : 15;
  const perGroup = (typeof workoutsPerGroupPerDay === 'function') ? workoutsPerGroupPerDay(dailyGoalMin) : 2;
  const groups = (deState.muscles.length ? deState.muscles.slice() : V28_FORMULA_GROUPS.slice());
  const groupPools = {};
  groups.forEach(function (g) {
    const pool = buildUserExercisePool([g]);
    groupPools[g] = seededShuffle(pool, __voltaRng(userPlanSeed('daily-wizard') + '|' + g));
  });
  deState.dailyPlan = [];
  for (let d = 0; d < deState.numDays; d++) {
    const dayWorkouts = [];
    const used = {};
     
     
     
    for (let n = 0; n < perGroup; n++) {
      for (let gi = 0; gi < groups.length; gi++) {
        const g = groups[(gi + d) % groups.length];
        const pool = groupPools[g] || [];
         
         
        let pick = null;
        for (let k = 0; k < pool.length; k++) {
          const cand = pool[(d * 2 + n * 3 + k) % pool.length];
          if (cand && !used[cand.name]) { pick = cand; break; }
        }
        if (!pick) continue;
        used[pick.name] = 1;
        dayWorkouts.push({ name: pick.name, info: pick.info, sets: 2, done: false });
      }
    }
     
     
    deState.dailyPlan.push({ dayIndex: d, workouts: dayWorkouts, completed: false, completedAt: null });
  }
  deState.currentDay = 0;
  deState.workouts = deState.dailyPlan[0].workouts;
  deState.currentWorkout = 0;
  deState.step = 4;
  deState.wizardOpen = false;    
  deState.planChoiceMade = true;
  deState.planSource = 'custom';
  __wlDayCtx = -1;    
  saveDailyPlan();
  syncDailyPlanToDashboard();    
  renderDailyExercise();
}
function resetDailyPlan() {
  const ar = (store.lang === 'ar');
  if (!confirm(ar ? 'هل تريد إلغاء الخطة الحالية والبدء من جديد؟' : 'Discard the current plan and start over?')) return;
  deState.step = 0; deState.muscles = []; deState.daysOfWeek = []; deState.workouts = [];
  deState.dailyPlan = null; deState.currentDay = 0; deState.initialized = false;
  deState.wizardOpen = false;    
   
  deState.planChoiceMade = false; deState.planSource = null;
  clearDailyPlan();
  renderDailyExercise();
}
function renderWorkoutList() {
  const container = document.getElementById('workout-list-container');
  if (!container) return;
  const ar = (store.lang === 'ar');
  const wName = (w) => ar ? tWorkoutName(w) : w;
  const mName = (m) => ar ? tWorkoutMuscle(m) : m;
  const restLabel = ar ? 'راحة' : 'Rest';
  const skipLabel = ar ? 'تخطي' : 'Skip';
  const restSecsLabel = ar ? 'ثانية' : 's';
   
   
   
   
   
   
  const WL_VISIBLE = 10;
  if (__wlDayCtx !== deState.currentDay) {
    __wlDayCtx = deState.currentDay;
    __wlExpanded = false;
  }
  const allDoneNow = deState.workouts.every(w => w.done);
  const forceExpand = !allDoneNow && (deState.currentWorkout >= WL_VISIBLE);
  const wlExpanded = __wlExpanded || forceExpand;
  const wlShown = wlExpanded ? deState.workouts.length : Math.min(WL_VISIBLE, deState.workouts.length);
  const wlHidden = deState.workouts.length - wlShown;
   
   
   
   
  const restRequired = (deState.restUntil && Date.now() < deState.restUntil);
  const kcalLabel = ar ? 'سعرة' : 'kcal';
  let html = '';
  deState.workouts.forEach((w, i) => {
    if (i >= wlShown) return;    
    let cls = 'locked';
    let canOpen = false;
    if (w.done) {
      cls = 'done';
    } else if (i === deState.currentWorkout) {
       
       
      if (restRequired) {
        cls = 'locked';
        canOpen = false;
      } else {
        cls = 'active';
        canOpen = true;
      }
    }
     
     
     
    const cals = getWorkoutCalories(w.name);
    html += `
      <div class="workout-block ${cls}" onclick="${canOpen ? `openWorkoutDetail(${i})` : ''}">
        <div class="workout-item-icon">
          <i class="fa-solid ${w.done ? 'fa-check' : canOpen ? 'fa-play' : 'fa-lock'}"></i>
        </div>
        <div class="workout-item-info">
          <b>${wName(w.name)}</b>
          <small>${mName(w.info?.muscle || 'Full Body')}</small>
          <span class="workout-cal-badge"><i class="fa-solid fa-fire"></i> ${cals} ${kcalLabel}</span>
        </div>
        ${i === deState.currentWorkout ? '<i class="fa-solid fa-chevron-right"></i>' : ''}
      </div>
    `;
     
     
     
     
     
     
     
     
     
    const isRestForJustDone = (i === deState.currentWorkout - 1) && w.done && (i < deState.workouts.length - 1) && (((i + 1) % 2) === 0);
    if (isRestForJustDone) {
      const nextIdx = i + 1;
       
      const restActive = restRequired && (nextIdx === deState.currentWorkout);
       
       
       
       
      const restStateClass = restActive ? ' active' : ' done';
       
      const initialDisplay = restActive ? ('60' + restSecsLabel) : ('0' + restSecsLabel);
      const initialPlayIcon = restActive ? 'fa-pause' : 'fa-check';
      html += `
        <div class="de-rest-timer${restStateClass}" id="de-rest">
          <div class="de-rest-timer-inner">
            <i class="fa-solid fa-hourglass-half" style="color:var(--accent);font-size:.9rem;"></i>
            <span class="de-rest-label">${restLabel}</span>
            <span class="de-rest-display" id="de-rest-display">${initialDisplay}</span>
            <div class="de-rest-btns">
              <button class="btn ghost small de-rest-play-btn" id="de-rest-play" onclick="toggleDeRest()"><i class="fa-solid ${initialPlayIcon}"></i></button>
              <button class="btn ghost small de-rest-skip-btn" id="de-rest-skip" onclick="skipDeRest()">${skipLabel}</button>
            </div>
          </div>
        </div>
      `;
    } else if ((i >= deState.currentWorkout) && (((i + 1) % 2) === 0) && (i < deState.workouts.length - 1)) {
       
       
       
       
      html += `
        <div class="de-rest-plan">
          <i class="fa-solid fa-hourglass-half"></i>
          <span>${restLabel} · 60${restSecsLabel}</span>
        </div>
      `;
    }
  });
   
  if (wlHidden > 0) {
    const moreLabel = ar ? 'المزيد' : 'more';
    html += `<button type="button" class="plan-more-toggle wl-more-btn" style="width:100%;margin-top:2px;justify-content:center;" onclick="toggleWorkoutListMore()"><i class="fa-solid fa-chevron-down"></i> +${wlHidden} ${moreLabel}</button>`;
  } else if (wlExpanded && deState.workouts.length > WL_VISIBLE && !forceExpand) {
    const lessLabel = ar ? 'عرض أقل' : 'Show less';
    html += `<button type="button" class="plan-more-toggle wl-more-btn" style="width:100%;margin-top:2px;justify-content:center;" onclick="toggleWorkoutListMore()"><i class="fa-solid fa-chevron-up"></i> ${lessLabel}</button>`;
  }
  container.innerHTML = html;
   
   
   
   
  if (restRequired && !deRestInterval) {
    startDeRest(deState.currentWorkout);
  }
}

 
let __wlExpanded = false;
let __wlDayCtx = -1;
function toggleWorkoutListMore() {
  __wlExpanded = !__wlExpanded;
  renderWorkoutList();
}
window.toggleWorkoutListMore = toggleWorkoutListMore;

 
 
 
 
 
 
 
 
 
 
 
 
 
let deRestInterval = null;      
let deRestSecsLeft = 0;         
let deRestPaused = false;       
let deRestForIdx = -1;          

function deRestActive() {
   
  return !!(deState.restUntil && Date.now() < deState.restUntil);
}

function startDeRest(idx) {
   
  if (deRestInterval) { clearInterval(deRestInterval); deRestInterval = null; }
  deRestForIdx = idx;
   
  deRestSecsLeft = 60;
  deRestPaused = false;
   
  updateDeRestUI();
   
  try { if (typeof playBeep === 'function') playBeep(800, 0.15); } catch(e) {}
  try { if (typeof vibrateDevice === 'function') vibrateDevice(100); } catch(e) {}
   
  deRestInterval = setInterval(deRestTick, 1000);
}

function deRestTick() {
  if (deRestPaused) return;
  deRestSecsLeft--;
  updateDeRestUI();
   
  try {
    if (deRestSecsLeft <= 3 && deRestSecsLeft > 0 && typeof playCountdownBeep === 'function') {
      playCountdownBeep();
    }
  } catch(e) {}
   
  if (deRestSecsLeft <= 0) {
    finishDeRest(false);
  }
}

function updateDeRestUI() {
   
   
   
  const ar = (store.lang === 'ar');
  const lbl = ar ? 'ثانية' : 's';
  const disp = document.getElementById('de-rest-display');
  if (disp) {
    const shown = deRestSecsLeft > 0 ? deRestSecsLeft : 0;
    disp.textContent = shown + lbl;
  }
  const playBtn = document.getElementById('de-rest-play');
  if (playBtn) {
    playBtn.innerHTML = deRestPaused
      ? '<i class="fa-solid fa-play"></i>'
      : '<i class="fa-solid fa-pause"></i>';
  }
}

function finishDeRest(skipped) {
   
  if (deRestInterval) { clearInterval(deRestInterval); deRestInterval = null; }
  deRestSecsLeft = 0;
  deRestPaused = false;
   
  deState.restUntil = 0;
   
  const ar = (store.lang === 'ar');
  const lbl = ar ? 'ثانية' : 's';
  const restEl = document.getElementById('de-rest');
  if (restEl) {
    restEl.classList.remove('active', 'paused');
    restEl.classList.add('done');
  }
  const disp = document.getElementById('de-rest-display');
  if (disp) disp.textContent = '0' + lbl;
  const playBtn = document.getElementById('de-rest-play');
  if (playBtn) playBtn.innerHTML = '<i class="fa-solid fa-check"></i>';
   
  if (!skipped) {
    try { if (typeof playDoneBeep === 'function') playDoneBeep(); } catch(e) {}
    try { if (typeof vibrateDevice === 'function') vibrateDevice([200, 100, 200]); } catch(e) {}
  }
   
  setTimeout(function() {
    try { renderWorkoutList(); } catch(e) {}
  }, 50);
}

function toggleDeRest() {
   
  const restEl = document.getElementById('de-rest');
   
  if (restEl && restEl.classList.contains('done')) return;
   
   
   
  if (!deRestInterval) {
    if (deRestActive()) {
       
      if (deRestSecsLeft <= 0) {
        deRestSecsLeft = Math.max(1, Math.ceil((deState.restUntil - Date.now()) / 1000));
      }
      deRestPaused = false;
      startDeRest(deRestForIdx);
    }
    return;
  }
   
  deRestPaused = !deRestPaused;
  updateDeRestUI();
  if (restEl) {
    if (deRestPaused) restEl.classList.add('paused');
    else restEl.classList.remove('paused');
  }
}

function skipDeRest() {
   
  finishDeRest(true);
}
let workoutTimerInt = null;
let workoutTimerStart = null;
let workoutTimerPaused = false;
let workoutAutoFinishTimer = null;
 
 
 
 
const WORKOUT_DURATION = {
  'Push-ups': 30, 'Incline Push-ups': 30, 'Chest Dips': 30, 'Pec Flyes': 40,
  'Pull-ups': 30, 'Bent-over Rows': 40, 'Superman Hold': 45, 'Lat Pulldowns': 40,
  'Squats': 45, 'Lunges': 40, 'Calf Raises': 40, 'Wall Sits': 60,
  'Shoulder Press': 35, 'Lateral Raises': 35, 'Front Raises': 35, 'Pike Push-ups': 30,
  'Bicep Curls': 35, 'Tricep Extensions': 35, 'Hammer Curls': 35, 'Dips': 30,
  'Plank': 60, 'Crunches': 40, 'Russian Twists': 45, 'Leg Raises': 40,
  'Full Body Circuit': 60
};
 
 
 
 
 
 
 
 
 
 
function workoutImportance(name) {
  const n = String(name || '').toLowerCase();
  if (/(squat|deadlift|bench|press|row|pull-up|pullup|chin-up|chinup|lunge|clean|jerk|snatch|thruster|hip thrust|step-up)/.test(n)) return 1;
  if (/(raise|fly|flye|curl|extension|crunch|plank|hold|kickback|shrug|calf|pulse|twist|leg raise)/.test(n)) return 3;
  return 2;
}
function getWorkoutDuration(name) {
   
   
  const legacyMap = WORKOUT_DURATION[name] || 45;
  const legacy = Math.min(90, Math.max(30, legacyMap));
  try {
    const totalExercises = (deState.workouts && deState.workouts.length) || 0;
    if (totalExercises <= 0) return legacy;  
    const p = workoutImportance(name);
    return p === 1 ? 90 : (p === 3 ? 45 : 60);
  } catch(e) { return legacy; }
}

 
 
 
function getWorkoutRestSecs() {
  return 60;
}
 
 
 
 
window.__wdImgFail = function (el) {
  try {
    el.onerror = null;
    const ls = document.getElementById('wd-se-label-start');
    const le = document.getElementById('wd-se-label-end');
    if (ls) ls.style.display = 'none';
    if (le) le.style.display = 'none';
    const se = el.getAttribute('data-se') || '';
    const classic = el.getAttribute('data-classic') || '';
    const cur = String(el.src || '');
    if (se && cur.indexOf(se) !== -1 && classic) { el.src = classic; return; }
    if (classic && cur.indexOf(classic) !== -1 && cur.indexOf(WORKOUT_INFO_DEFAULT_IMG) === -1) { el.src = WORKOUT_INFO_DEFAULT_IMG; return; }
    if (cur.indexOf(WORKOUT_INFO_DEFAULT_IMG) === -1) { el.src = WORKOUT_INFO_DEFAULT_IMG; return; }
    el.style.display = 'none';
    const wrap = document.getElementById('workout-detail-img-wrap');
    if (wrap) wrap.classList.add('img-failed');
  } catch (e) {}
};
function isStaticWorkout(name, info) {
  if (info && typeof info.isStatic === 'boolean') return info.isStatic;
  const n = String(name || '').toLowerCase();
  return /\b(plank|side plank|hollow body|hollow hold|wall sit|wall sits|handstand hold|superman|dead hang|l-sit|isometric|static|stretch|stretching|pose|cobra|downward dog|cat[- ]cow|child'?s pose|bridge hold|plank hold)\b/i.test(n);
}

function openWorkoutDetail(index) {
  if (!deState.workouts || !deState.workouts[index]) {
    try { if (typeof ensureDailyPlanLoaded === 'function') ensureDailyPlanLoaded(); } catch(e) {}
  }
  const w = (deState.workouts && deState.workouts[index]) || { name: 'Workout', info: { muscle: 'Full Body' } };
  const info = getWorkoutInfo(w && w.name, (w && w.info && w.info.muscle) || 'Full Body');
  const ar = (store.lang === 'ar');
  const isStatic = isStaticWorkout(w && w.name, info);
  window._wdCurrentIsStatic = isStatic;
  const wName = (x) => ar ? tWorkoutName(x) : x;
  const duration = getWorkoutDuration(w ? w.name : '');
  const L = wdAssistLabels();
  const prem = (typeof VoltaPremium !== 'undefined') && VoltaPremium.isPremium();
  const lock = prem ? '' : '<span class="vp-ai-lock">PREMIUM</span>';
  const assistChip = (id, icon, label, onclick, pressed, disabledStatic) => `
      <button type="button" id="${id}" class="wd-assist-chip ${disabledStatic ? 'is-disabled-static' : (prem ? '' : 'locked')}" onclick="${onclick}"${pressed ? ' aria-pressed="false"' : ''}${disabledStatic ? ' disabled aria-disabled="true" title="' + (ar ? 'تمرين ثبات — لا توجد عدّات' : 'Static hold — no reps to count') + '"' : ''}>
        <i class="fa-solid ${icon}"></i> <span>${label}</span>
        ${disabledStatic ? '' : (lock + '<span class="wd-assist-check" aria-hidden="true"><i class="fa-solid fa-circle-check"></i></span>')}
      </button>`;

  const startBtnLabel = ar ? 'ابدأ التمرين' : 'Start Workout';
  const seImg = workoutSEImg(info.img);
  const mustFinishTimerMsg = ar ? 'أكمل المؤقت أولاً لإكمال التمرين' : 'Finish the timer first to complete the exercise';
  const rawMuscleTag = (info && info.muscle) || (w && w.info && w.info.muscle) || 'Daily Workout';
  const muscleTag = ar ? tWorkoutMuscle(rawMuscleTag) : rawMuscleTag;
  const rawEquipTag = (info && info.equipment && info.equipment !== 'None') ? info.equipment : 'Bodyweight';
  const equipTag = ar ? tWorkoutEquip(rawEquipTag) : rawEquipTag;
  const eyebrowText = `${muscleTag} · ${equipTag}`;
  const typeBadgeHtml = isStatic
    ? `<span class="wd-type-badge is-static" id="wd-type-badge"><i class="fa-solid fa-pause"></i> ${ar ? 'ثابت (بدون عدّات)' : 'Static'}</span>`
    : `<span class="wd-type-badge is-dynamic" id="wd-type-badge"><i class="fa-solid fa-repeat"></i> ${ar ? 'ديناميكي (عدّاد التكرارات)' : 'Dynamic'}</span>`;
  const descText = ar ? tWorkoutText(info.desc) : info.desc;
  const stepsList = (info.steps || []).map(st => ar ? tWorkoutText(st) : st);
  const tipsList = (info.tips || []).map(tp => ar ? tWorkoutText(tp) : tp);

  document.getElementById('workout-detail-body').innerHTML = `
    <div class="wd-head">
      <div class="wd-eyebrow-row">
        <div class="wd-eyebrow">${eyebrowText}</div>
        ${typeBadgeHtml}
      </div>
      <h3>${wName(w.name)}</h3>
    </div>
    <div class="wd-scroll-body">
      <div class="wd-hero-grid">
        <div class="wd-img-frame" id="workout-detail-img-frame">
          <div class="workout-detail-img-wrap loading" id="workout-detail-img-wrap">
            <img src="${seImg || info.img}" class="workout-detail-img" alt="${wName(w.name)}" id="workout-detail-img-tag"
                 data-se="${seImg}" data-classic="${info.img}"
                 onerror="__wdImgFail(this)">
            ${seImg ? `<span class="wd-se-label wd-se-start" id="wd-se-label-start" style="display:none;top:10px;bottom:auto;" data-ar="البداية">${ar ? 'البداية' : 'START'}</span><span class="wd-se-label wd-se-end wd-se-finish" id="wd-se-label-end" style="display:none;top:10px;bottom:auto;" data-ar="النهاية">${ar ? 'النهاية' : 'FINISH'}</span>` : ''}
          </div>
          <div class="wd-cam-panel" id="wd-cam-panel" style="display:none;">
            <video id="wd-cam-video" autoplay playsinline muted></video>
            <div class="wd-cam-msg" id="wd-cam-msg"><i class="fa-solid fa-video"></i><div>${L.startCam}</div></div>
            <div class="wd-rep-hud" id="wd-rep-hud" style="display:none;">
              <b id="wd-rep-count">0</b>
            </div>
          </div>
        </div>
        <p class="wd-desc-mobile">${descText}</p>
        <div class="wd-side-col">
          <div class="wd-burn-row">
            <div class="wd-burn-ico"><i class="fa-solid fa-fire"></i></div>
            <div class="wd-burn-val">~${getWorkoutCalories(w.name)} ${ar ? 'سعرة' : 'kcal'}</div>
          </div>
          <div class="wd-assist" id="wd-assist">
            ${assistChip('wd-chip-form', 'fa-video', L.form, "toggleWorkoutAssist('form')", true, false)}
            ${assistChip('wd-chip-reps', 'fa-stopwatch-20', L.reps, "toggleWorkoutAssist('reps')", true, isStatic)}
            ${assistChip('wd-chip-suggest', 'fa-dumbbell', L.suggest, `deProgressLaunch('${__deAttr(w.name)}')`, false, false)}
            <span class="wd-cam-status" id="wd-cam-status"></span>
            ${isStatic ? `<div class="wd-static-rep-note">${ar ? 'تمرين ثبات — عدّاد التكرارات معطّل لعدم وجود تكرارات.' : 'Static hold — Rep Counter disabled (no reps to count).'}</div>` : ''}
          </div>
        </div>
      </div>
      <div id="wd-form-result"></div>
      <div class="wd-lists-grid">
        ${stepsList.length ? `<div class="wd-list-block"><b class="wd-list-title">${ar ? 'خطوات الأداء' : 'How to perform'}</b><ol class="wd-steps">${stepsList.map(st => `<li>${st}</li>`).join('')}</ol></div>` : ''}
        ${tipsList.length ? `<div class="wd-list-block is-tips"><b class="wd-list-title">${ar ? 'نصائح' : 'Coaching Tips'}</b><ul class="wd-tips">${tipsList.map(tp => `<li>${tp}</li>`).join('')}</ul></div>` : ''}
      </div>
    </div>
    <div class="wd-footer">
      <div class="workout-timer-display" id="workout-timer-display" style="display:none;">${String(Math.floor(duration/60)).padStart(2,'0')}:${String(duration%60).padStart(2,'0')}</div>
      <button class="btn ghost" id="workout-pause-btn" style="display:none;width:100%;" onclick="pauseWorkoutTimer()"><i class="fa-solid fa-pause"></i> <span data-ar="إيقاف مؤقت">${ar ? 'إيقاف مؤقت' : 'Pause'}</span></button>
      <div class="wd-footer-row">
        <p class="wd-desc-pc">${descText}</p>
        <div id="workout-btn-slot">
          <button class="btn primary" id="workout-start-timer-btn" onclick="startWorkoutTimer(${index})"><i class="fa-solid fa-play"></i> ${startBtnLabel}</button>
        </div>
      </div>
      <p style="text-align:center;color:var(--muted);font-size:.78rem;margin:0;display:none;" id="workout-complete-hint" data-ar="أكمل المؤقت أولاً لإكمال التمرين">${mustFinishTimerMsg}</p>
    </div>
  `;

  const imgTag = document.getElementById('workout-detail-img-tag');
  const imgWrap = document.getElementById('workout-detail-img-wrap');
  const imgFrame = document.getElementById('workout-detail-img-frame');
  if (imgTag && imgWrap) {
    const seLabelS = document.getElementById('wd-se-label-start');
    const seLabelE = document.getElementById('wd-se-label-end');
    const showImg = function (src, withSE) {
      imgWrap.classList.remove('loading', 'img-failed');
      imgTag.style.display = 'block';
      imgTag.src = src;
      if (seLabelS) seLabelS.style.display = withSE ? '' : 'none';
      if (seLabelE) seLabelE.style.display = withSE ? '' : 'none';
    };
    const failAll = function () {
      imgWrap.classList.remove('loading');
      imgWrap.classList.add('img-failed');
      imgTag.style.display = 'none';
      if (imgFrame) imgFrame.classList.add('is-hidden');
    };
    const trySrc = function (src, withSE, onFail) {
      if (!src) { onFail(); return; }
      const pre = new Image();
      pre.onload = function () { showImg(src, withSE); };
      pre.onerror = onFail;
      pre.src = src;
      if (pre.complete && pre.naturalWidth > 0) showImg(src, withSE);
    };
    if (imgTag.complete && imgTag.naturalWidth > 0) {
      showImg(imgTag.currentSrc || imgTag.src, !!seImg);
    } else {
      trySrc(seImg, true, function () {
        trySrc(info.img, false, function () {
          trySrc(WORKOUT_INFO_DEFAULT_IMG, false, failAll);
        });
      });
    }
  }
  try { forceLoadAllWorkoutImages(); } catch (e) {}
  openModal('workout-detail-modal');
   
   
  const closeBtn = document.getElementById('workout-detail-close');
  if (closeBtn) closeBtn.style.display = '';
}
function startWorkoutTimer(index) {
  if (workoutTimerInt) clearInterval(workoutTimerInt);
  workoutTimerPaused = false;
  workoutTimerStart = Date.now();
  const ar = (store.lang === 'ar');
  const completeBtnLabel = ar ? 'إكمال التمرين' : 'Complete Exercise';
   
  const w = deState.workouts[index];
  let secs = getWorkoutDuration(w ? w.name : '');
  const display = document.getElementById('workout-timer-display');
   
   
   
   
   
   
   
  document.body.classList.add('workout-in-progress');
   
   
   
   
   
  try { if (typeof wdAssistStartWithWorkout === 'function') wdAssistStartWithWorkout(); } catch (e) {}
  const btn = document.getElementById('workout-start-timer-btn');
  const btnSlot = document.getElementById('workout-btn-slot');
  const completeHint = document.getElementById('workout-complete-hint');
  const pauseBtn = document.getElementById('workout-pause-btn');
   
   
   
   
   
   
   
   
  if (btn) btn.style.display = 'none';
  if (btnSlot) btnSlot.innerHTML = '';
  if (completeHint) completeHint.style.display = 'none';
   
  const mins = Math.floor(secs / 60);
  const secsRem = secs % 60;
  if (display) { display.textContent = String(mins).padStart(2,'0') + ':' + String(secsRem).padStart(2,'0'); display.style.display = ''; }
  if (pauseBtn) pauseBtn.style.display = '';
  if (completeHint) completeHint.textContent = ar ? 'أكمل المؤقت أولاً لإكمال التمرين' : 'Finish the timer first to complete the exercise';
  workoutTimerInt = setInterval(() => {
    if (workoutTimerPaused) return;
    secs--;
     
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    if (display) display.textContent = String(m).padStart(2,'0') + ':' + String(s).padStart(2,'0');
    if (secs <= 0) {
      clearInterval(workoutTimerInt);
      if (display) { display.textContent = '00:00'; display.style.display = 'none'; }
       
       
       
      if (btnSlot) {
        btnSlot.innerHTML = '<button class="btn primary" style="width:100%;background:var(--green);" id="workout-complete-btn" onclick="completeWorkout(' + index + ')"><i class="fa-solid fa-check"></i> ' + completeBtnLabel + '</button>';
      }
       
      if (completeHint) {
        completeHint.textContent = ar ? 'يمكنك الآن إكمال التمرين' : 'You can now complete the exercise';
        completeHint.setAttribute('data-ar', 'يمكنك الآن إكمال التمرين');
        completeHint.style.display = '';
      }
       
      if (typeof playDoneBeep === 'function') playDoneBeep();
      if (typeof vibrateDevice === 'function') vibrateDevice([200, 100, 200]);
      if (workoutAutoFinishTimer) clearTimeout(workoutAutoFinishTimer);
      workoutAutoFinishTimer = setTimeout(function () {
        try { completeWorkout(index); } catch (e) {}
      }, 1300);
    }
  }, 1000);
}
function pauseWorkoutTimer() {
  const btn = document.getElementById('workout-pause-btn');
  if (!btn || !workoutTimerInt) return;
  workoutTimerPaused = !workoutTimerPaused;
  const ar = store.lang === 'ar';
  btn.innerHTML = workoutTimerPaused ? '<i class="fa-solid fa-play"></i> ' + (ar ? '<span>متابعة</span>' : '<span>Continue</span>') : '<i class="fa-solid fa-pause"></i> ' + (ar ? '<span>إيقاف مؤقت</span>' : '<span>Pause</span>');
}
function completeWorkout(index) {
  if (workoutAutoFinishTimer) {
    clearTimeout(workoutAutoFinishTimer);
    workoutAutoFinishTimer = null;
  }
  workoutTimerPaused = false;
  if (workoutTimerInt) {
    clearInterval(workoutTimerInt);
    workoutTimerInt = null;
  }
  if (!deState.workouts || !deState.workouts[index]) return;
  // Ensure drill is logged once only
  if (deState.workouts[index].done) return;
  deState.workouts[index].done = true;
  deState.currentWorkout++;

  const __wName = deState.workouts[index] ? deState.workouts[index].name : '';
  const __plannedSecs = (typeof getWorkoutDuration === 'function') ? getWorkoutDuration(__wName) : 60;
  const __elapsedSec = (workoutTimerStart ? Math.round((Date.now() - workoutTimerStart) / 1000) : __plannedSecs) || __plannedSecs;

  if (deState.dailyPlan && deState.dailyPlan[deState.currentDay]) {
    deState.dailyPlan[deState.currentDay].workouts = deState.workouts;
    saveDailyPlan();
  }

  if (deState.currentWorkout < deState.workouts.length &&
      (deState.currentWorkout % 2) === 0) {
    deState.restUntil = Date.now() + 60000;  
  }
  closeWorkoutDetail();
  renderWorkoutList();

  try {
    const u = currentUser();
    if (!u.sessions) u.sessions = [];

    const wName0 = __wName || 'Daily workout';
    const plannedSecs = __plannedSecs;
    const elapsedSec = __elapsedSec;
    const effSecs = Math.max(1, Math.min(elapsedSec, plannedSecs));  
    let weight = 70;
    try { if (u.profile && u.profile.weight) weight = parseFloat(u.profile.weight) || 70; } catch (e) {}
    const met = (typeof WORKOUT_MET !== 'undefined' && WORKOUT_MET[wName0]) || 5.0;
    const intensityLabel = met >= 7 ? 'Intense' : (met >= 4.5 ? 'Moderate' : 'Light');
    
    // Exercise drill realistic calorie calculation: match exact calories shown next to drill in daily exercise
    const cals = (typeof getWorkoutCalories === 'function') ? getWorkoutCalories(wName0) : Math.max(1, Math.round(met * 3.5 * weight / 200 * (plannedSecs / 60)));
    const estActiveMins = Math.max(0.5, Math.round((plannedSecs / 60) * 10) / 10);

    const today = localDateStr();
    // Guard against duplicate session entries for the same daily drill on the same date
    const existingIndex = u.sessions.findIndex(function(s) {
      if (!s) return false;
      const isDailyEx = (s.sport === 'Daily Exercise' || s.sport === 'Daily workout');
      return isDailyEx && (s.date || '').slice(0, 10) === today &&
             (s.note || '').trim().toLowerCase() === wName0.trim().toLowerCase();
    });
    const alreadyLogged = (existingIndex !== -1);

    if (!alreadyLogged) {
      u.sessions.push({
        sport: 'Daily Exercise',
        date: today,
        duration: estActiveMins,
        calories: cals,
        intensity: intensityLabel,
        note: wName0,
        timestamp: Date.now()
      });
      if (!u.tracker || typeof u.tracker !== 'object') u.tracker = {};
      u.tracker.calories = (parseFloat(u.tracker.calories) || 0) + cals;
      u.tracker.minutes = (parseFloat(u.tracker.minutes) || 0) + estActiveMins;
      u.tracker.date = today;
      u.todayCalories = (parseFloat(u.todayCalories) || 0) + cals;
      u.todayCaloriesDate = today;
    } else {
      // Drill was already logged: update calories to exact cals if needed, avoiding double counting
      const oldKcal = parseFloat(u.sessions[existingIndex].calories) || 0;
      u.sessions[existingIndex].calories = cals;
      u.sessions[existingIndex].duration = estActiveMins;
      if (oldKcal !== cals) {
        const delta = cals - oldKcal;
        if (!u.tracker || typeof u.tracker !== 'object') u.tracker = {};
        u.tracker.calories = Math.max(0, (parseFloat(u.tracker.calories) || 0) + delta);
        u.todayCalories = Math.max(0, (parseFloat(u.todayCalories) || 0) + delta);
        u.tracker.date = today;
        u.todayCaloriesDate = today;
      }
    }

    // Clean up any historical duplicate daily exercise drills in u.sessions
    const seenDrills = {};
    const cleanSessions = [];
    u.sessions.forEach(function(s) {
      if (!s) return;
      const isDailyEx = (s.sport === 'Daily Exercise' || s.sport === 'Daily workout');
      if (isDailyEx) {
        const d = (s.date || '').slice(0, 10);
        const n = (s.note || '').trim().toLowerCase();
        const key = d + '|' + n;
        if (seenDrills[key]) return;
        seenDrills[key] = true;
        if (s.note && typeof getWorkoutCalories === 'function') {
          s.calories = getWorkoutCalories(s.note);
        }
      }
      cleanSessions.push(s);
    });
    u.sessions = cleanSessions;

    saveUser(store.session, u);

    try { if (window.voltaCelebrate) window.voltaCelebrate('workout'); } catch (e) {}
    try { if (window.VoltaSounds) VoltaSounds.play('pop'); } catch (e) {}

    renderHome();    
    renderTracker();
    if (typeof renderActivityRings === 'function') renderActivityRings();
    try { if (typeof playHomeRingsAnimation === 'function') playHomeRingsAnimation(); } catch (e) {}
    checkDailyGoalReached();  

    try { renderTodayKcalPopup(); } catch(e) {}
  } catch(e) { console.warn('completeWorkout session log error:', e); }
  workoutTimerStart = null;

  const ar = (store.lang === 'ar');
   
   
   
   
   
   
   
   
  const finishBtn = document.getElementById('finish-workout-btn');
  if (finishBtn && deState.workouts.every(w => w.done)) {
    finishBtn.disabled = false;
    finishBtn.style.opacity = '1';
    finishBtn.style.cursor = 'pointer';
  }
   
   
   
   
   
   
   
   
   
   
   
   
   
   
  if (deState.workouts.every(w => w.done) && !window._autoFinishScheduled) {
    window._autoFinishScheduled = true;
    try { closeWorkoutDetail(); } catch(e) {}
     
    try {
      const fb = document.getElementById('finish-workout-btn');
      if (fb && fb.scrollIntoView) fb.scrollIntoView({behavior:'smooth', block:'center'});
    } catch(e) {}
    setTimeout(function() {
      window._autoFinishScheduled = false;
      try {
         
         
        if (deState.workouts && deState.workouts.length > 0 && deState.workouts.every(w => w.done)) {
          finishDailyWorkout();
        }
      } catch(e) { console.warn('Auto-finishDailyWorkout error:', e); }
    }, 1200);
  }
}
function closeWorkoutDetail() {
  if (workoutAutoFinishTimer) {
    clearTimeout(workoutAutoFinishTimer);
    workoutAutoFinishTimer = null;
  }
  closeModal('workout-detail-modal');
   
   
  try { stopWorkoutAssist(); } catch (e) {}
  if (workoutTimerInt) {
    clearInterval(workoutTimerInt);
    workoutTimerInt = null;
  }
  workoutTimerStart = null;
   
  document.body.classList.remove('workout-in-progress');
   
  const closeBtn = document.getElementById('workout-detail-close');
  if (closeBtn) closeBtn.style.display = '';
}
function finishDailyWorkout() {
  const ar = (store.lang === 'ar');
  if (!deState.workouts.every(w => w.done)) {
    return;
  }

  const u = currentUser();
  if (u) {
    if (!u.sessions) u.sessions = [];
    if (!u.tracker || typeof u.tracker !== 'object') u.tracker = {};
    const today = localDateStr();
    let weight = 70;
    try { if (u.profile && u.profile.weight) weight = parseFloat(u.profile.weight) || 70; } catch (e) {}

    let addedMins = 0;
    let addedKcal = 0;

    // 1. Ensure each finished drill from the current workout is logged into u.sessions
    (deState.workouts || []).forEach(function (w) {
      if (!w) return;
      const wName0 = w.name || 'Daily workout';
      const alreadyLogged = u.sessions.some(function (s) {
        if (!s) return false;
        const isDailyEx = (s.sport === 'Daily Exercise' || s.sport === 'Daily workout');
        return isDailyEx && (s.date || '').slice(0, 10) === today &&
               (s.note || '').trim().toLowerCase() === wName0.trim().toLowerCase();
      });
      if (!alreadyLogged) {
        const plannedSecs = (typeof getWorkoutDuration === 'function') ? getWorkoutDuration(wName0) : 60;
        const met = (typeof WORKOUT_MET !== 'undefined' && WORKOUT_MET[wName0]) || 5.0;
        const intensityLabel = met >= 7 ? 'Intense' : (met >= 4.5 ? 'Moderate' : 'Light');
        const cals = (typeof getWorkoutCalories === 'function') ? getWorkoutCalories(wName0) : Math.max(1, Math.round(met * 3.5 * weight / 200 * (plannedSecs / 60)));
        const estActiveMins = Math.max(0.5, Math.round((plannedSecs / 60) * 10) / 10);

        u.sessions.push({
          sport: 'Daily Exercise',
          date: today,
          duration: estActiveMins,
          calories: cals,
          intensity: intensityLabel,
          note: wName0,
          timestamp: Date.now()
        });
        addedMins += estActiveMins;
        addedKcal += cals;
      }
    });

    if (addedKcal > 0) {
      u.tracker.calories = (parseFloat(u.tracker.calories) || 0) + addedKcal;
      u.todayCalories = (parseFloat(u.todayCalories) || 0) + addedKcal;
      u.todayCaloriesDate = today;
    }
    if (addedMins > 0) {
      u.tracker.minutes = (parseFloat(u.tracker.minutes) || 0) + addedMins;
      u.tracker.date = today;
    }

    // 2. Clean up any historical duplicate daily exercise drills in u.sessions
    const seenDrills = {};
    const cleanSessions = [];
    u.sessions.forEach(function (s) {
      if (!s) return;
      const isDailyEx = (s.sport === 'Daily Exercise' || s.sport === 'Daily workout');
      if (isDailyEx) {
        const d = (s.date || '').slice(0, 10);
        const n = (s.note || '').trim().toLowerCase();
        const key = d + '|' + n;
        if (seenDrills[key]) return;
        seenDrills[key] = true;
      }
      cleanSessions.push(s);
    });
    u.sessions = cleanSessions;

    saveUser(store.session, u);
  }

  const finishedDayIdx = deState.currentDay;
  if (deState.dailyPlan && deState.dailyPlan[finishedDayIdx]) {
    deState.dailyPlan[finishedDayIdx].completed = true;
    deState.dailyPlan[finishedDayIdx].completedAt = Date.now();
  }
  bumpStreak();

  const nextDay = finishedDayIdx + 1;
  const totalDays = (deState.dailyPlan && deState.dailyPlan.length) ? deState.dailyPlan.length : 0;
  if (!deState.dailyPlan || nextDay >= totalDays) {
    showGreatWorkPopup({ planComplete: true });
    deState.step = 1; deState.muscles = []; deState.daysOfWeek = []; deState.workouts = [];
    deState.dailyPlan = null; deState.currentDay = 0; deState.initialized = false;
    __wlDayCtx = -1;    
    clearDailyPlan();
  } else {
    deState.currentDay = nextDay;
    deState.workouts = (deState.dailyPlan[nextDay].workouts || []).map(w => ({ name: w.name, sets: w.sets, reps: w.reps, info: w.info, done: false }));
    deState.currentWorkout = 0;
    saveDailyPlan();
    showGreatWorkPopup({ day: nextDay + 1, totalDays: totalDays });
  }
  renderDailyExercise();
  renderHome();
  renderTracker();
  if (typeof renderChart === 'function') renderChart();
  if (typeof renderActivityRings === 'function') renderActivityRings();
  if (typeof playHomeRingsAnimation === 'function') playHomeRingsAnimation();
  if (typeof checkDailyGoalReached === 'function') checkDailyGoalReached();
  if (typeof syncWithCloud === 'function') syncWithCloud();
}

function pickMood(btn) {
  selectedMood = btn.dataset.mood;
  document.querySelectorAll('.mood-card, .mood-btn').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
   
   
   
   
  setTimeout(function() {
    try {
      var goBtn = document.querySelector('.moodmorph-go');
      if (goBtn && goBtn.scrollIntoView) {
        goBtn.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    } catch(e) {}
  }, 200);
}

 
 
 
 
 
 
 
 
 
function updateEnergyLabel(val) {
  const v = parseInt(val, 10);
  if (isNaN(v)) return;

   
  const label = document.getElementById('energy-label');
  if (label) {
    label.textContent = v;
     
    label.classList.remove('mm2-pop-trigger');
    void label.offsetWidth;  
    label.classList.add('mm2-pop-trigger');
     
    label.style.animation = 'none';
    void label.offsetWidth;
    label.style.animation = 'mm2Pop .35s ease';
  }

   
  const stateClass = v <= 3 ? 'is-low' : (v <= 6 ? 'is-med' : 'is-high');
  const readout = label;
  const icon = document.getElementById('mm2-energy-icon');
  [readout, icon].forEach(el => {
    if (!el) return;
    el.classList.remove('is-low', 'is-med', 'is-high');
    el.classList.add(stateClass);
  });

   
   
   
   
   
   
   
   
   
   
   
   
   
   
   
  const input = document.getElementById('energy');
  if (input) {
    const pct = ((v - 1) / 9) * 100;  
    let c1, c2;
    if (v <= 3) { c1 = '#c94444'; c2 = '#b97b16'; }           
    else if (v <= 6) { c1 = '#b8860b'; c2 = '#93a9e6'; }      
    else { c1 = '#6495ED'; c2 = '#1d9d6b'; }                   
     
     
    const track = document.body.classList.contains('dark-mode')
      ? 'rgba(100,149,237,.30)' : '#ccd7f2';
     
    const isRTL = document.body.classList.contains('lang-ar');
    const bg = isRTL
      ? ('linear-gradient(to right, ' + track + ' 0%, ' + track + ' ' + (100 - pct) + '%, ' + c2 + ' ' + (100 - pct) + '%, ' + c1 + ' 100%)')
      : ('linear-gradient(to right, ' + c1 + ' 0%, ' + c2 + ' ' + pct + '%, ' + track + ' ' + pct + '%, ' + track + ' 100%)');
    input.style.setProperty('background', bg, 'important');
    input.classList.add('mm2-thumb-styled');
  }
}

 
 
try {
  document.addEventListener('DOMContentLoaded', function() {
    const input = document.getElementById('energy');
    if (input) updateEnergyLabel(input.value);
     
    try { if (typeof initSoundsToggle === 'function') initSoundsToggle(); } catch (e) {}
  });
   
  const _input = document.getElementById('energy');
  if (_input) updateEnergyLabel(_input.value);
  try { if (typeof initSoundsToggle === 'function') initSoundsToggle(); } catch (e) {}
} catch(e) {}

let currentMoodWorkoutCache = null;

function isMoodExerciseCompletedToday(exerciseText) {
  try {
    const user = currentUser();
    if (!user || !Array.isArray(user.sessions)) return false;
    const today = localDateStr();
    const cleanEx = String(exerciseText || '').trim().toLowerCase();
    return user.sessions.some(function(s) {
      if (!s) return false;
      const d = (s.date || '').slice(0, 10);
      if (d !== today || (!s.isMoodMorph && s.sport !== 'MoodMorph') || !s.completedToLimit) return false;
      const sNote = String(s.note || '').trim().toLowerCase();
      return sNote === cleanEx;
    });
  } catch (e) { return false; }
}

function startMoodExercise(index, exerciseText, energyVal) {
  try {
    const user = currentUser();
    if (!user) { alert(store.lang === 'ar' ? 'يرجى تسجيل الدخول أولاً' : 'Sign in required.'); return; }
    const energy = Number(energyVal) || 5;
    const durationMins = energy <= 3 ? 4 : energy <= 7 ? 6 : 8;
    const weightKg = (user.profile && user.profile.weight) ? Number(user.profile.weight) : 70;
    const met = energy <= 3 ? 3.0 : energy <= 7 ? 5.0 : 7.5;
    const cals = Math.max(12, Math.round(kcalForSpan(met, energy >= 8 ? 'Intense' : energy >= 4 ? 'Moderate' : 'Light', weightKg, durationMins * 60)));

    if (typeof startRecoveryActivityTracker === 'function') {
      const started = startRecoveryActivityTracker({
        title: exerciseText + ' (MoodMorph)',
        mood: (currentMoodWorkoutCache && currentMoodWorkoutCache.mood) || selectedMood || 'pumped',
        exercise: exerciseText,
        durationMinutes: durationMins,
        calories: cals,
        blocks: [{ name: exerciseText, mins: durationMins }],
        onComplete: function(res) {
          const finalMins = (res && res.durationMinutes) || durationMins;
          const finalCals = (res && res.calories) || cals;
          logMoodExerciseSession(exerciseText, energy, finalMins, finalCals);
        }
      });
      if (started) {
        toast(store.lang === 'ar' ? 'بدأ تمرين المزاج! انقر على إيقاف وتسجيل لحفظ تقدمك في أي وقت.' : 'Mood exercise started! Tap Stop & Log anytime to record your progress.', 'info');
        return;
      }
    }
    logMoodExerciseSession(exerciseText, energy, durationMins, cals);
  } catch (e) {
    console.error('startMoodExercise error:', e);
  }
}

function logMoodExerciseSession(exerciseText, energy, durationMins, cals) {
  const user = currentUser();
  if (!user) return;
  if (!user.sessions) user.sessions = [];
  if (!Array.isArray(user.history)) user.history = [];
  const today = localDateStr();
  user.sessions.push({
    sport: 'MoodMorph',
    date: today,
    duration: durationMins,
    calories: cals,
    intensity: energy >= 8 ? 'Intense' : energy >= 4 ? 'Moderate' : 'Light',
    note: exerciseText,
    isMoodMorph: true,
    completedToLimit: true
  });
  user.history.unshift({
    id: 'mood_' + Date.now(),
    date: today,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    type: 'workout_logger',
    exercise: exerciseText + ' (MoodMorph)',
    sets: 1,
    reps: durationMins + ' min',
    weightUsed: 0,
    intensity: energy >= 8 ? 'Intense' : energy >= 4 ? 'Moderate' : 'Light',
    cals: cals,
    location: 'Home'
  });
  if (user.todayCaloriesDate === today) {
    user.todayCalories = (user.todayCalories || 0) + cals;
  } else {
    user.todayCalories = cals;
    user.todayCaloriesDate = today;
  }
  if (!user.tracker || typeof user.tracker !== 'object') user.tracker = {};
  user.tracker.calories = (parseFloat(user.tracker.calories) || 0) + cals;
  user.tracker.minutes = (parseFloat(user.tracker.minutes) || 0) + durationMins;
  user.tracker.date = today;
  saveUser(store.session, user);
  try { renderHome(); renderTracker(); renderActivityRings(); } catch (e) {}
  try { if (typeof renderWorkoutLoggerHistory === 'function') renderWorkoutLoggerHistory(); } catch (e) {}
  try { if (window.VoltaFeatures && VoltaFeatures.renderStreaksTab) VoltaFeatures.renderStreaksTab(); } catch (e) {}
  try { if (window.VoltaFeatures && VoltaFeatures.renderWorkoutHistory) VoltaFeatures.renderWorkoutHistory(); } catch (e) {}
  try { if (typeof checkDailyGoalReached === 'function') checkDailyGoalReached(); } catch (e) {}
  try { if (window.VoltaSounds) VoltaSounds.play('success'); } catch (e) {}
  toast((store.lang === 'ar' ? 'تم حفظ تمرين المزاج — ' : 'Mood exercise saved — ') + durationMins + (store.lang === 'ar' ? ' د · ≈' : ' min · ≈') + cals + (store.lang === 'ar' ? ' سعرة' : ' kcal'), 'success');
  if (typeof renderCurrentMoodResult === 'function') {
    renderCurrentMoodResult();
  }
}

function renderCurrentMoodResult() {
  if (!currentMoodWorkoutCache) return;
  const c = currentMoodWorkoutCache;
  const ar = (store.lang === 'ar');
  const moodEmoji = { stressed: 'fa-bolt', sad: 'fa-face-frown', neutral: 'fa-face-meh', happy: 'fa-face-smile', pumped: 'fa-rocket' }[c.mood] || 'fa-bolt';
  const moodLabel = c.mood.charAt(0).toUpperCase() + c.mood.slice(1);
  const moodLabelAr = { stressed: 'مجهد', sad: 'منخفض', neutral: 'محايد', happy: 'سعيد', pumped: 'متحمس' }[c.mood] || moodLabel;
  const tierLabel = c.energyTier === 'low' ? (ar ? 'طاقة منخفضة' : 'Low Energy') : c.energyTier === 'high' ? (ar ? 'طاقة عالية' : 'High Energy') : (ar ? 'طاقة معتدلة' : 'Moderate Energy');
  const durationMins = c.energy <= 3 ? 4 : c.energy <= 7 ? 6 : 8;
  const totalMins = (c.workout || []).length * durationMins;
  const totalKcal = Math.round(totalMins * (c.energy <= 3 ? 4.5 : c.energy <= 7 ? 7.2 : 9.5));

  const movesHtml = c.workout.map((w, i) => {
    const isDone = isMoodExerciseCompletedToday(w);
    const safeW = w.replace(/'/g, "\\'");
    const actionHtml = isDone
      ? '<div style="display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;">' +
          '<span class="vai-ready ok" style="display:inline-flex;align-items:center;gap:4px;font-size:.78rem;font-weight:700;color:var(--green);padding:4px 9px;background:rgba(34,197,94,.12);border-radius:14px;"><i class="fa-solid fa-check"></i> ' + (ar ? 'مكتمل' : 'Completed') + '</span>' +
          '<button type="button" class="vp-cta vp-cta-blue vai-recov-block-start mm-drill-start-btn" style="padding:6px 12px;font-size:.8rem;font-weight:700;border-radius:18px;min-height:34px;width:auto;" onclick="startMoodExercise(' + i + ',\'' + safeW + '\',' + c.energy + ')"><i class="fa-solid fa-rotate-right"></i> ' + (ar ? 'إعادة' : 'Restart') + '</button>' +
        '</div>'
      : '<button type="button" class="vp-cta vp-cta-blue vai-recov-block-start mm-drill-start-btn" style="padding:7px 14px;font-size:.82rem;font-weight:700;border-radius:18px;min-height:36px;width:auto;" onclick="startMoodExercise(' + i + ',\'' + safeW + '\',' + c.energy + ')"><i class="fa-solid fa-play"></i> ' + (ar ? 'ابدأ التمرين' : 'Start Workout') + '</button>';

    return '<div class="vai-recov-move" style="animation-delay:' + (0.05 * i) + 's;" data-mood-block="' + i + '">' +
      '<div class="vai-recov-move-header">' +
        '<span class="vai-recov-move-min">' + durationMins + '<small>' + (ar ? 'د' : 'min') + '</small></span>' +
        '<div>' + actionHtml + '</div>' +
      '</div>' +
      '<div class="vai-recov-move-txt"><b>' + w + '</b><span>' + (ar ? 'تمرين مخصص للمزاج ومستوى الطاقة' : 'Mood & Energy Custom Exercise') + '</span></div>' +
    '</div>';
  }).join('');

  const resEl = document.getElementById('mood-result');
  resEl.classList.remove('hidden');
  resEl.innerHTML =
    '<div class="vai-answers-head" style="margin-bottom:8px;"><i class="fa-solid fa-wand-magic-sparkles"></i> ' + (ar ? 'تمرين المزاج الخاص بك' : 'YOUR MOOD WORKOUT') + ' · ' + totalMins + ' ' + (ar ? 'دقيقة' : 'MIN') + ' · ≈' + totalKcal + ' ' + (ar ? 'سعرة' : 'KCAL') + '</div>' +
    '<div class="vai-recov-session">' +
      '<div class="vai-recov-session-title"><i class="fa-solid ' + moodEmoji + '" style="color:var(--accent);margin-inline-end:6px;"></i>' + (ar ? 'تمرين ' + moodLabelAr : moodLabel + ' Workout') + ' · ' + tierLabel + ' (' + c.energy + '/10)</div>' +
      movesHtml +
      '<div class="vai-recov-session-note"><i class="fa-solid fa-circle-info"></i> ' + (ar ? 'تمرين مصمم علمياً لرفع طاقتك البدنية وتحسين مزاجك اليومي.' : 'Tailored routine engineered to optimize your energy and elevate mental focus.') + '</div>' +
    '</div>';
}

function generateMoodWorkout() {
  if (!selectedMood) { alert(store.lang === 'ar' ? 'اختر المزاج أولاً.' : 'Pick a mood first.'); return; }
  const energyInput = document.getElementById('energy');
  const energy = energyInput ? parseInt(energyInput.value, 10) : 5;
  const energyTier = energy <= 3 ? 'low' : energy <= 7 ? 'mid' : 'high';

  // Multi-tiered workout pools tailored to BOTH mood and energy level
  const pools = {
    stressed_low: ['5 min deep breathing', '3x15 cat-cow stretch', '5 min child pose', '3x10 arm circles', '10 min slow walk', '4x10 slow deep squats'],
    stressed_mid: ['4x10 slow deep squats', '3x45s plank', '2 min shadow boxing', '3x12 push-ups', '3x15 mountain climbers', '3x15 cat-cow stretch'],
    stressed_high: ['5x10 burpees', '4x30s intense shadow boxing', '4x20 mountain climbers', '4x15 jump squats', '4x30s sprint in place', '4x10 plyo push-ups'],

    sad_low: ['3x30s free movement', '10 min slow walk', '3x10 easy glute bridges', '3x10 arm circles', '5 min favorite music sway', '3x10 easy squats'],
    sad_mid: ['3x10 easy squats', '3x10 push-ups', '3x20 jumping jacks', '3x10 lunges', '2 min plank', '10 min brisk walk'],
    sad_high: ['4x15 jump squats', '4x10 burpees', '4x30s fast high knees', '4x12 plyo push-ups', '5 min high-tempo cardio dance', '4x20 mountain climbers'],

    neutral_low: ['3x10 bodyweight squats', '3x20s bird-dog', '2x30s gentle plank', '3x10 seated leg raises', '3x12 arm circles', '3x10 glute bridges'],
    neutral_mid: ['3x12 push-ups', '3x15 squats', '3x30s plank', '3x15 lunges', '3x20 sit-ups', '3x30s wall sit', '3x15 glute bridges'],
    neutral_high: ['4x20 push-ups', '4x20 jump squats', '4x45s plank', '4x20 lunges', '4x12 burpees', '4x25 mountain climbers', '4x15 v-ups'],

    happy_low: ['5 min joyful stretching', '3x10 easy squats', '3x30s balance hold', '5 min light dance', '3x10 arm circles', '3x12 calf raises'],
    happy_mid: ['4x30s jumping jacks', '3x12 jump squats', '3x10 burpees', '5 min dancing', '3x15 mountain climbers', '3x20 high knees', '3x15 skater jumps'],
    happy_high: ['5x30s high knees', '4x15 jump squats', '4x12 burpees', '4x20 skater jumps', '4x15 tuck jumps', '5x10 plyo push-ups'],

    pumped_low: ['3x12 tempo squats', '3x30s plank', '3x10 controlled push-ups', '3x12 walking lunges', '3x15 glute bridges', '3x12 calf raises'],
    pumped_mid: ['4x12 push-ups', '4x15 jump squats', '4x20 mountain climbers', '4x15 kettlebell swings', '3x12 burpees', '4x30s sprint in place'],
    pumped_high: ['5x10 burpees', '5x15 jump squats', '4x30s sprint in place', '4x10 plyo push-ups', '5x10 tuck jumps', '4x20 battle ropes']
  };

  const poolKey = selectedMood + '_' + energyTier;
  const availableDrills = pools[poolKey] || pools[selectedMood + '_mid'] || pools.neutral_mid;
  const workout = getDailyItems(availableDrills, 3);

  currentMoodWorkoutCache = {
    mood: selectedMood,
    energy: energy,
    energyTier: energyTier,
    workout: workout
  };

  renderCurrentMoodResult();

  document.getElementById('mood-music').classList.remove('hidden');
  const moodVibe = MOOD_VIBES[selectedMood] || 'pop';
  const todaysPlaylists = getVibePlaylistIds(moodVibe, 2);
  const plWrap = document.getElementById('playlist-container');
  if (plWrap) {
    plWrap.innerHTML = todaysPlaylists.map((id, idx) =>
      '<div class="music-playlist-card">' +
        '<div class="music-playlist-head"><span class="music-playlist-num">' + (idx + 1) + '</span><b>MoodMorph Playlist ' + (idx + 1) + '</b></div>' +
        playlistEmbedHtml(id, 'MoodMorph Playlist ' + (idx + 1)) +
      '</div>'
    ).join('') + (!navigator.onLine ? '<p style="margin-top:8px;font-size:.78rem;color:var(--amber);"><i class="fa-solid fa-wifi"></i> <span data-ar="أنت غير متصل — قد لا تُحمّل قوائم التشغيل حتى تعود للاتصال.">You\'re offline — playlists may not load until you reconnect.</span></p>' : '');
    try { if (window.VoltaMediaHub) VoltaMediaHub.hydrate(plWrap); } catch (e) {}
    try { if (window.VoltaYtPlayer && VoltaYtPlayer.hydrate) VoltaYtPlayer.hydrate(); } catch (e) {}
  }

  // Move the camera immediately to the workout list without scrolling down
  const resEl = document.getElementById('mood-result');
  if (resEl) {
    resEl.scrollIntoView({ behavior: 'auto', block: 'start' });
    try { window.scrollTo(0, resEl.offsetTop - 20); } catch (e) {}
  }
}
let meditationBreathInt = null;
function startMeditation() {
  document.getElementById('meditation-overlay').classList.add('active');
   
  const todaysTracks = getVibePlaylistIds('calm', 2);
  const medAudioEl = document.getElementById('meditation-audio');
  if (medAudioEl) {
    medAudioEl.innerHTML = todaysTracks.map((id, idx) =>
      '<div class="music-playlist-card">' +
        '<div class="music-playlist-head"><span class="music-playlist-num">' + (idx + 1) + '</span><b>Calm Meditation ' + (idx + 1) + '</b></div>' +
        playlistEmbedHtml(id, 'Calm Meditation ' + (idx + 1)) +
      '</div>'
    ).join('');
    try { if (window.VoltaMediaHub) VoltaMediaHub.hydrate(medAudioEl); } catch (e) {}
    try { if (window.VoltaYtPlayer && VoltaYtPlayer.hydrate) VoltaYtPlayer.hydrate(); } catch (e) {}
  }
  const circle = document.getElementById('breath-circle');
  let isGrowing = true;
  if (meditationBreathInt) clearInterval(meditationBreathInt);
  meditationBreathInt = setInterval(() => {
    if (isGrowing) { circle.classList.add('grow'); circle.textContent = store.lang === 'ar' ? 'شهيق' : 'Breathe In'; }
    else { circle.classList.remove('grow'); circle.textContent = store.lang === 'ar' ? 'زفير' : 'Breathe Out'; }
    isGrowing = !isGrowing;
  }, 4000);
}
function stopMeditation() { if (meditationBreathInt) clearInterval(meditationBreathInt); meditationBreathInt = null; document.getElementById('meditation-audio').innerHTML = ''; document.getElementById('meditation-overlay').classList.remove('active'); }

function initMap() {
  if (map) { map.invalidateSize(); return; }
  map = L.map('map-container').setView([51.505, -0.09], 13); 
   
   
   
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    crossOrigin: true
  }).addTo(map);
  const locCache = store.locCache;
   
   
  if (locCache) {
    map.setView([locCache.lat, locCache.lon], 13);
    mapMarkerA = L.marker([locCache.lat, locCache.lon]).addTo(map).bindPopup('Point A (You)').openPopup();
  } else if (store.locationEnabled && navigator.geolocation && navigator.onLine) {
    navigator.geolocation.getCurrentPosition(pos => {
      const lat = pos.coords.latitude, lon = pos.coords.longitude;
      store.locCache = { lat, lon, time: Date.now() };
      map.setView([lat, lon], 13);
      mapMarkerA = L.marker([lat, lon]).addTo(map).bindPopup('Point A (You)').openPopup();
    }, (err) => {
      console.warn('Map geolocation error:', err.message);
      map.setView([0,0], 2);
    }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
  } else {
     
     
    map.setView([0,0], 2);
  }
  map.on('click', function(e) {
    if (mapMarkerB) map.removeLayer(mapMarkerB);
    if (mapPolyline) map.removeLayer(mapPolyline);
    mapMarkerB = L.marker(e.latlng).addTo(map).bindPopup('Point B').openPopup();
    marathonDest = e.latlng;
    calculateDistance();
  });
}
function calculateDistance() {
  if (!mapMarkerA || !mapMarkerB) return;
  const lat1 = mapMarkerA.getLatLng().lat, lon1 = mapMarkerA.getLatLng().lng;
  const lat2 = mapMarkerB.getLatLng().lat, lon2 = mapMarkerB.getLatLng().lng;
  const R = 6371; 
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  marathonDist = R * c;
  document.getElementById('marathon-distance').textContent = marathonDist.toFixed(2) + ' km';
  mapPolyline = L.polyline([[lat1, lon1], [lat2, lon2]], {color: '#6495ED'}).addTo(map);
}
function startMarathon() {
  if (!marathonDest) { alert(store.lang === 'ar' ? 'يرجى تحديد النقطة ب على الخريطة أولاً.' : 'Please select Point B on the map first.'); return; }
  if (marathonTimerInt) clearInterval(marathonTimerInt);
  marathonStart = Date.now();
  marathonPaused = false;
  marathonPauseStart = null;
  marathonPausedMs = 0;
   
  const results = document.getElementById('marathon-results');
  if (results) results.style.display = 'none';
   
  const overlay = document.getElementById('session-overlay');
  const nameEl = document.getElementById('session-sport-name');
  const timerEl = document.getElementById('session-timer');
  const calEl = document.getElementById('session-calories');
  const distEl = document.getElementById('session-distance');
  if (nameEl) nameEl.textContent = (marathonType === 'bike') ? 'Cycling' : 'Running';
  if (timerEl) timerEl.textContent = '00:00';
  if (calEl) calEl.innerHTML = '<i class="fa-solid fa-fire"></i> 0 kcal';
  if (distEl) { distEl.style.display = ''; distEl.textContent = marathonDist.toFixed(2) + ' km'; }
   
  const actionsEl = overlay.querySelector('.session-actions');
  if (actionsEl) {
    actionsEl.innerHTML = '<button class="btn primary" onclick="stopMarathonSession()"><i class="fa-solid fa-stop"></i> <span data-ar="إيقاف وتسجيل">Stop & Log</span></button><button class="btn ghost" id="session-pause-btn" onclick="togglePauseMarathon()"><i class="fa-solid fa-pause"></i> <span data-ar="إيقاف مؤقت">Pause</span></button>';
  }
  document.getElementById('session-pause-timer').classList.add('hidden');
  document.getElementById('session-playlist-container').innerHTML = '';
  overlay.classList.add('active');
  marathonTimerInt = setInterval(function() {
    if (marathonPaused) return;
    const elapsedMs = Date.now() - marathonStart - marathonPausedMs;
    const elapsed = Math.floor(elapsedMs / 1000);
    const m = Math.floor(elapsed / 60).toString().padStart(2, '0');
    const s = (elapsed % 60).toString().padStart(2, '0');
    const h = Math.floor(elapsed / 3600);
    const tEl = document.getElementById('session-timer');
    if (tEl) tEl.textContent = (h > 0 ? h + ':' : '') + m + ':' + s;
     
     
    const met = (marathonType === 'bike') ? 7.5 : 9.8;
    const u = currentUser();
    const weightKg = (u && u.profile && u.profile.weight) ? u.profile.weight : 70;
    const kcal = Math.floor(met * 3.5 * weightKg / 200 * (elapsed / 60));
    const cEl = document.getElementById('session-calories');
    if (cEl) cEl.innerHTML = '<i class="fa-solid fa-fire"></i> ' + kcal + ' kcal';
    marathonLastCalories = kcal;
     
     
    marathonLastElapsedMins = minsFromSecs(elapsed);
     
    const mtEl = document.getElementById('marathon-timer');
    if (mtEl) mtEl.textContent = (h > 0 ? h.toString().padStart(2,'0') + ':' : '') + m + ':' + s;
    const mcEl = document.getElementById('marathon-calories');
    if (mcEl) mcEl.textContent = kcal + ' kcal';
     
    if (marathonTargetDist > 0) {
      const pct = Math.min(100, Math.round((marathonDist / marathonTargetDist) * 100));
      const pctEl = document.getElementById('marathon-progress-pct');
      const fillEl = document.getElementById('marathon-progress-fill');
      if (pctEl) pctEl.textContent = pct + '%';
      if (fillEl) fillEl.style.width = pct + '%';
    }
  }, 1000);
}

function stopMarathonSession() {
  if (!marathonStart) return;
  clearInterval(marathonTimerInt);
  marathonTimerInt = null;
  if (marathonPaused && marathonPauseStart) {
    marathonPausedMs += (Date.now() - marathonPauseStart);
    marathonPauseStart = null;
  }
  const elapsedMs = Date.now() - marathonStart - marathonPausedMs;
   
  const elapsedMins = minsFromSecs(elapsedMs / 1000);
  const elapsedSecs = Math.floor(elapsedMs / 1000);
  const u = currentUser();
  const sportName = (marathonType === 'bike') ? 'Cycling' : 'Running';
  const noteLabel = (marathonType === 'bike') ? 'Bicycle Marathon' : 'Marathon';
  let targetNote = marathonTargetDist > 0 ? ' (target: ' + marathonTargetDist + ' km)' : '';
  const finalCalories = marathonLastCalories || Math.max(1, Math.round(((marathonType === 'bike') ? 7.5 : 9.8) * 3.5 * (u?.profile?.weight || 70) / 200 * (elapsedSecs / 60)));
  u.sessions.push({
    sport: sportName,
    date: localDateStr(),
    duration: elapsedMins,
    calories: finalCalories,
    intensity: 'Intense',
    note: noteLabel + ': ' + marathonDist.toFixed(2) + ' km' + targetNote
  });
  if (!u.tracker || typeof u.tracker !== 'object') u.tracker = {};
  u.tracker.calories = (parseFloat(u.tracker.calories) || 0) + finalCalories;
  u.tracker.minutes = (parseFloat(u.tracker.minutes) || 0) + elapsedMins;
  u.todayCalories = (parseFloat(u.todayCalories) || 0) + finalCalories;
  saveUser(store.session, u);
   
  document.getElementById('session-overlay').classList.remove('active');
  document.getElementById('session-playlist-container').innerHTML = '';
   
  const resultsEl = document.getElementById('marathon-results');
  const resultsBody = document.getElementById('marathon-results-body');
  if (resultsEl && resultsBody) {
    const ar = (store.lang === 'ar');
    const h = Math.floor(elapsedSecs / 3600);
    const m = Math.floor((elapsedSecs % 3600) / 60);
    const s = elapsedSecs % 60;
    const timeStr = (h > 0 ? h + 'h ' : '') + m + 'm ' + s + 's';
    const targetRow = marathonTargetDist > 0
      ? '<div class="athlete-session-entry"><div><b>' + marathonTargetDist + ' km</b> <span style="color:var(--muted);">· ' + (ar ? 'الهدف' : 'Target') + '</span></div><span class="date">' + Math.min(100, Math.round((marathonDist / marathonTargetDist) * 100)) + '% ' + (ar ? 'اكتمل' : 'completed') + '</span></div>'
      : '';
    resultsBody.innerHTML =
      '<div class="athlete-session-entry"><div><b>' + marathonDist.toFixed(2) + ' km</b> <span style="color:var(--muted);">· ' + (ar ? 'المسافة' : 'Distance') + '</span></div><span class="date">' + (ar ? 'المسافة' : 'Distance') + '</span></div>' +
      '<div class="athlete-session-entry"><div><b>' + timeStr + '</b> <span style="color:var(--muted);">· ' + (ar ? 'الوقت' : 'Time') + '</span></div><span class="date">' + (ar ? 'المدة' : 'Duration') + '</span></div>' +
      '<div class="athlete-session-entry"><div><b>' + finalCalories + ' kcal</b> <span style="color:var(--muted);">· ' + (ar ? 'السعرات' : 'Calories') + '</span></div><span class="date"><i class="fa-solid fa-fire" style="font-size:.65rem;color:var(--red);"></i> ' + (ar ? 'محروقة' : 'burnt') + '</span></div>' +
      targetRow +
      '<p style="text-align:center;color:var(--green);font-weight:600;margin-top:12px;"><i class="fa-solid fa-circle-check"></i> ' + (ar ? 'تم تسجيل الجلسة في المتتبع!' : 'Session logged to tracker!') + '</p>';
    resultsEl.style.display = '';
    setTimeout(applyTranslations, 0);
  }
   
  marathonStart = null;
  marathonPaused = false;
  marathonPausedMs = 0;
   
  const timerEl = document.getElementById('marathon-timer');
  if (timerEl) timerEl.textContent = '00:00:00';
  const calEl = document.getElementById('marathon-calories');
  if (calEl) calEl.textContent = '0 kcal';
  const pauseBtn = document.getElementById('session-pause-btn');
  if (pauseBtn) pauseBtn.style.display = 'none';
  renderTracker(); renderHome(); checkDailyGoalReached();
  try { if (typeof renderActivityRings === 'function') renderActivityRings(); } catch (e) {}
  try { if (typeof playHomeRingsAnimation === 'function') playHomeRingsAnimation(); } catch (e) {}
}

function togglePauseMarathon() {
  if (!marathonStart) return;
  const pauseBtn = document.getElementById('session-pause-btn');
  const ar = (store.lang === 'ar');
  if (!marathonPaused) {
     
    marathonPaused = true;
    marathonPauseStart = Date.now();
    if (pauseBtn) {
      pauseBtn.innerHTML = '<i class="fa-solid fa-play"></i> ' + (ar ? '<span data-ar="استئناف">Resume</span>' : '<span>Resume</span>');
    }
  } else {
     
    marathonPaused = false;
    if (marathonPauseStart) {
      marathonPausedMs += (Date.now() - marathonPauseStart);
      marathonPauseStart = null;
    }
    if (pauseBtn) {
      pauseBtn.innerHTML = '<i class="fa-solid fa-pause"></i> ' + (ar ? '<span data-ar="إيقاف مؤقت">Pause</span>' : '<span>Pause</span>');
    }
  }
}


function renderWeatherDisabled() {
  const el = document.getElementById('weather-current'), sg = document.getElementById('safety-grid');
  const ar = store.lang === 'ar';
  if (el) el.innerHTML = '<i class="fa-solid fa-location-dot" style="color:var(--muted);margin-right:6px;"></i>' + (ar ? 'موقع الطقس معطّل في الإعدادات.' : 'Weather location is disabled in settings.');
  if (sg) sg.innerHTML = '<i>' + (ar ? 'فعّل الموقع في الإعدادات للحصول على تنبيهات السلامة الخارجية.' : 'Enable location in settings to get outdoor safety alerts.') + '</i>';
}
function loadWeather(force) {
  const el = document.getElementById('weather-current');
  if (!el) return;
  const ar = (store.lang === 'ar');
   
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    el.innerHTML = '<div style="padding:18px 12px;text-align:center;"><i class="fa-solid fa-cloud-arrow-down" style="font-size:26px;color:var(--muted);display:block;margin-bottom:10px;"></i><b data-ar="أنت غير متصل بالإنترنت">You are offline</b><br><small style="color:var(--muted);" data-ar="سيتم تحميل الطقس تلقائياً عند عودة الاتصال.">Weather will load automatically once you are back online.</small></div>';
    var sg = document.getElementById('safety-grid');
    if (sg) sg.innerHTML = '<div style="text-align:center;padding:20px;color:var(--muted);" data-ar="غير متاح دون اتصال — عد لاحقاً.">Not available offline — check back when you reconnect.</div>';
    setTimeout(applyTranslations, 0);
    return;
  }
  if (!store.locationEnabled) {
    el.innerHTML = '<i class="fa-solid fa-location-dot" style="color:var(--muted);margin-right:6px;"></i>' + (ar ? 'موقع الطقس معطّل في الإعدادات.' : 'Weather location is disabled in settings.');
    document.getElementById('safety-grid').innerHTML = '<i>' + (ar ? 'فعّل الموقع في الإعدادات للحصول على تنبيهات السلامة الخارجية.' : 'Enable location in settings to get outdoor safety alerts.') + '</i>';
    setTimeout(applyTranslations, 0);
    return;
  }
  const wCache = store.weatherCache;
  if (!force && wCache && (Date.now() - wCache.time < 3600000)) { lastWeather = wCache.data; renderWeather(); return; }
  const locCache = store.locCache;
  if (locCache && (Date.now() - locCache.time < 86400000)) { fetchWeather(locCache.lat, locCache.lon); return; }
  if (!navigator.geolocation) { el.textContent = ar ? 'الخدمات الجغرافية غير مدعومة.' : 'Geolocation not supported.'; return; }
  el.textContent = ar ? 'جارٍ طلب موقعك...' : 'Requesting your location...';
  navigator.geolocation.getCurrentPosition(pos => {
    const lat = pos.coords.latitude, lon = pos.coords.longitude;
    store.locCache = { lat, lon, time: Date.now() };
    fetchWeather(lat, lon);
  }, (err) => {
    console.warn('Weather geolocation error:', err.message);
    if (err.code === 1) {
      el.innerHTML = '<div style="padding:16px;text-align:center;"><i class="fa-solid fa-location-crosshairs" style="font-size:24px;color:var(--muted);display:block;margin-bottom:8px;"></i><b data-ar="تم رفض الوصول للموقع">Location access denied</b><br><small style="color:var(--muted);" data-ar="يرجى تفعيل الموقع في إعدادات المتصفح للحصول على بيانات الطقس. على iOS: الإعدادات > سفاري > الموقع. على أندرويد: الإعدادات > إعدادات الموقع > الموقع.">Please enable location in your browser settings to get weather data. On iOS: Settings > Safari > Location. On Android: Settings > Site settings > Location.</small><br><button class="btn" style="margin-top:12px;" onclick="loadWeather(true)"><i class="fa-solid fa-rotate"></i> <span data-ar="إعادة المحاولة">Retry</span></button></div>';
      document.getElementById('safety-grid').innerHTML = '<div style="text-align:center;padding:20px;color:var(--muted);" data-ar="فعّل الموقع في إعدادات المتصفح للحصول على تنبيهات السلامة الخارجية.">Enable location in browser settings to get outdoor safety alerts.</div>';
    } else if (err.code === 2) {
      el.textContent = ar ? 'الموقع غير متاح. حاول لاحقاً.' : 'Location unavailable. Try again later.';
    } else if (err.code === 3) {
      el.textContent = ar ? 'انتهت مهلة طلب الموقع. اضغط تحديث للمحاولة مرة أخرى.' : 'Location request timed out. Tap Refresh to try again.';
    } else {
      el.textContent = ar ? 'تعذّر الحصول على الموقع.' : 'Could not get location.';
    }
    setTimeout(applyTranslations, 0);
  }, { enableHighAccuracy: false, timeout: 15000, maximumAge: 300000 });
}
async function fetchWeather(lat, lon) {
  if (!store.locationEnabled) return;
  const el = document.getElementById('weather-current');
  const ar = (store.lang === 'ar');
  try {
    const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,precipitation,weather_code`);
    const data = await res.json(); 
    lastWeather = data.current; 
    store.weatherCache = { data: lastWeather, time: Date.now() };
    renderWeather();
  } catch (err) { el.textContent = ar ? 'تعذّر تحميل الطقس.' : 'Could not load weather.'; }
}
function renderWeather() {
  const w = lastWeather;
  const ar = (store.lang === 'ar');
  const tempUnit = ar ? '°م' : '°C';
   
  document.getElementById('weather-current').innerHTML = `<h3>${w.temperature_2m}${tempUnit}</h3>`;

   
  const hasRain = w.precipitation > 0;
  const isSnow = w.temperature_2m < 3 && w.precipitation > 0;
  const isFoggy = !hasRain && !isSnow && (w.weather_code >= 45 && w.weather_code <= 48);
  const isCloudy = !hasRain && !isSnow && !isFoggy && (w.weather_code >= 2 && w.weather_code <= 3);
  const isClearDay = !hasRain && !isSnow && !isFoggy && !isCloudy;

   
  const hour = new Date().getHours();
  const isDay = hour >= 6 && hour < 18;  

  const container = document.getElementById('weather-cloud-container');
  if (container) {
    container.classList.remove('weather-day', 'weather-night', 'weather-rainy', 'weather-snowy', 'weather-foggy', 'weather-cloudy', 'weather-clear');
    container.classList.add(isDay ? 'weather-day' : 'weather-night');
    if (isSnow) container.classList.add('weather-snowy');
    else if (hasRain) container.classList.add('weather-rainy');
    else if (isFoggy) container.classList.add('weather-foggy');
    else if (isCloudy) container.classList.add('weather-cloudy');
    else container.classList.add('weather-clear');
  }

   
  renderRandomClouds();

   
  const sunEl = document.getElementById('weather-sun');
  const moonEl = document.getElementById('weather-moon');
  const rainEl = document.getElementById('weather-rain');
  const snowEl = document.getElementById('weather-snow');
  const cloudsRow = document.getElementById('weather-clouds-row');
  if (sunEl) sunEl.style.display = isDay ? 'block' : 'none';
  if (moonEl) moonEl.style.display = (!isDay) ? 'block' : 'none';
  if (rainEl) rainEl.style.display = (hasRain && !isSnow) ? 'block' : 'none';
  if (snowEl) snowEl.style.display = isSnow ? 'block' : 'none';
   
  if (cloudsRow) cloudsRow.style.display = (isClearDay && isDay) ? 'none' : 'flex';

   
  const risks = hasRain;
  window._lastSafetySports = SPORTS.slice();
  renderSafetyGrid(window._lastSafetySports, risks);
  setTimeout(applyTranslations, 0);
}

 
 
const CLOUD_SHAPES = [
   
  'M25,55 Q12,55 12,42 Q12,30 25,28 Q28,15 42,15 Q52,5 68,12 Q82,5 92,18 Q106,18 106,32 Q106,45 92,50 L92,55 Q92,65 82,65 L38,65 Q25,65 25,55 Z',
   
  'M20,55 Q8,55 8,45 Q8,32 20,30 Q24,18 38,18 Q50,8 65,14 Q80,8 90,20 Q102,22 102,35 Q102,48 88,52 L88,55 Q88,63 78,63 L32,63 Q20,63 20,55 Z',
   
  'M28,58 Q14,58 14,45 Q14,32 28,30 Q30,15 46,12 Q58,2 72,10 Q88,2 96,15 Q108,18 108,32 Q108,46 94,52 L94,58 Q94,68 84,68 L38,68 Q28,68 28,58 Z',
   
  'M30,52 Q18,52 18,42 Q18,30 30,28 Q34,18 48,18 Q60,10 74,16 Q86,12 92,22 Q102,24 102,36 Q102,46 90,50 L90,52 Q90,60 80,60 L40,60 Q30,60 30,52 Z',
   
  'M22,55 Q10,55 10,44 Q10,30 24,28 Q28,12 46,12 Q60,4 76,12 Q92,6 100,18 Q110,20 110,34 Q110,46 96,52 L96,55 Q96,64 86,64 L34,64 Q22,64 22,55 Z',
   
  'M18,55 Q8,55 8,45 Q8,32 20,30 Q24,20 36,20 Q48,12 60,18 Q72,10 84,18 Q96,20 100,32 Q108,38 100,48 Q100,55 88,55 L88,58 Q88,65 78,65 L32,65 Q18,65 18,55 Z'
];

function renderRandomClouds() {
  var clouds = document.querySelectorAll('.weather-clouds-row .weather-cloud');
  clouds.forEach(function (cloud, idx) {
     
    var shapeIdx = parseInt(cloud.getAttribute('data-shape'), 10);
    if (isNaN(shapeIdx)) shapeIdx = idx % CLOUD_SHAPES.length;
    var path = CLOUD_SHAPES[shapeIdx % CLOUD_SHAPES.length];
    var gradId = 'cloudGrad-' + idx;
    cloud.innerHTML = '<svg viewBox="0 0 120 70" xmlns="http://www.w3.org/2000/svg" class="cloud-svg">' +
      '<defs><radialGradient id="' + gradId + '" cx="35%" cy="30%" r="70%">' +
      '<stop offset="0%" stop-color="#ffffff"/>' +
      '<stop offset="60%" stop-color="#f0f4f8"/>' +
      '<stop offset="100%" stop-color="#c8d2dc"/>' +
      '</radialGradient></defs>' +
      '<path d="' + path + '" fill="url(#' + gradId + ')" stroke="rgba(180,190,200,0.4)" stroke-width="0.5"/>' +
      '</svg>';
  });
}

function renderSafetyGrid(list, risks) {
  const grid = document.getElementById('safety-grid');
  if (!list || list.length === 0) {
    grid.innerHTML = '<div class="safety-empty"><i class="fa-solid fa-magnifying-glass" style="font-size:22px;display:block;margin-bottom:8px;opacity:.4;"></i><span data-ar="لا توجد رياضات تطابق بحثك.">No sports match your search.</span></div>';
    return;
  }
  grid.innerHTML = list.map(s => {
    const isSafe = !s.outdoor || !risks;
    const statusEn = !s.outdoor ? 'Indoor OK' : risks ? 'Unsafe' : 'Safe outside';
    const statusAr = !s.outdoor ? 'داخلي جيد' : risks ? 'غير آمن' : 'آمن خارجاً';
    const safetyClass = isSafe ? 'weather-safe-pill' : 'weather-unsafe-pill';
    return `
    <div class="safety-item">
      <span class="s-icon"><i class="fa-solid ${s.icon}"></i></span>
      <b>${getSportName(s)}</b>
      <span class="macro-pill ${safetyClass}" data-ar="${statusAr}">${statusEn}</span>
    </div>`;
  }).join('');
}

function filterSafetyGrid(query) {
  const clearBtn = document.getElementById('weather-search-clear');
  const q = (query || '').trim().toLowerCase();
  if (clearBtn) clearBtn.classList.toggle('visible', q.length > 0);
  if (!window._lastSafetySports) return;
  const w = lastWeather;
  const risks = w && w.precipitation > 0;
  if (!q) { renderSafetyGrid(window._lastSafetySports, risks); return; }
  const filtered = window._lastSafetySports.filter(s => {
    const name = (s.name || '').toLowerCase();
    const displayName = getSportName(s).toLowerCase();
    return name.includes(q) || displayName.includes(q);
  });
  renderSafetyGrid(filtered, risks);
}

function renderProfile() {
  const u = currentUser(), p = u.profile, s = u.survey;
  const verifiedEmail = (window.VoltaGoogle && window.VoltaGoogle.currentEmail && window.VoltaGoogle.currentEmail()) || (u && u.email) || (store && store.session) || '';
  const safeEmail = String(verifiedEmail).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  const ar = (store.lang === 'ar');
  const goalAr = ar ? (GOAL_AR_NAMES[p.goal] || p.goal) : p.goal;
  const cleanSport = voltaNormalizeSport(p.sport) || 'General Fitness';
  const sportAr = (function(){ const sp = cleanSport; const val = ar ? (SPORT_AR_NAMES[sp] || sp) : sp; return (val && val !== 'undefined' && String(sp) !== 'undefined') ? val : (ar ? 'غير محددة' : 'Not set'); })();

   
   
  const imp = (window.VoltaFeatures && VoltaFeatures.getUnits) ? VoltaFeatures.getUnits() === 'imperial' : false;
  const dispWeight = imp ? Math.round(p.weight * 2.2046226218 * 10) / 10 : p.weight;
  let dispHeight = p.height;
  if (imp) { const totalIn = p.height / 2.54; const ft = Math.floor(totalIn / 12); const inch = Math.round(totalIn - ft * 12); dispHeight = (inch === 12 ? (ft + 1) + "'0\"" : ft + "'" + inch + '"'); }

   
   
   
  const surveyName = (function () {
    const sName = (s && s.name && String(s.name).trim() && !/@/.test(String(s.name).trim())) ? String(s.name).trim() : '';
    if (sName && !(function(){ try { const lp = String(store.session||'').split('@')[0].toLowerCase().replace(/[._-]+/g,''); return lp && sName.toLowerCase().replace(/[._-]+/g,'') === lp; } catch(e){ return false; } })()) return sName;
    const viaHelper = voltaDisplayName();
    if (viaHelper) return viaHelper;
    if (p.name && !/@/.test(p.name)) return p.name;
    return ar ? 'الرياضي' : 'Athlete';
  })();
  const initials = surveyName.split(' ').slice(0, 2).map(w => w[0] || '').join('').toUpperCase();

   
  const sportObj = SPORTS.find(x => x.name === cleanSport);
  const sportIcon = sportObj ? sportObj.icon : 'fa-trophy';

   
  const goalIconMap = {
    'Lose weight': 'fa-arrow-trend-down',
    'Build muscle': 'fa-dumbbell',
    'Improve endurance': 'fa-heart-pulse',
    'Stay healthy': 'fa-heart',
    'Improve flexibility': 'fa-person-rays',
    'Sports performance': 'fa-medal'
  };
  const goalIcon = goalIconMap[p.goal] || 'fa-bullseye';

   
  const labels = ar ? {
    age: 'العمر', ageUnit: 'سنة',
    height: 'الطول', heightUnit: imp ? 'قدم' : 'سم',
    weight: 'الوزن', weightUnit: imp ? 'رطل' : 'كجم',
    goal: 'الهدف',
    favSport: 'الرياضة المفضلة',
    email: 'البريد'
  } : {
    age: 'Age', ageUnit: 'yrs',
    height: 'Height', heightUnit: imp ? 'ft' : 'cm',
    weight: 'Weight', weightUnit: imp ? 'lb' : 'kg',
    goal: 'Goal',
    favSport: 'Favorite Sport',
    email: 'Email'
  };

  const profileAvatarSrc = (window.VoltaProfileMedia && typeof VoltaProfileMedia.getAvatarDataUrl === 'function')
    ? VoltaProfileMedia.getAvatarDataUrl(u)
    : '';
  const profileAvatarHtml = profileAvatarSrc
    ? `<img class="volta-avatar-img" src="${profileAvatarSrc.replace(/"/g, '&quot;')}" alt="${surveyName.replace(/"/g, '&quot;')}" />`
    : initials;

  document.getElementById('profile-view').innerHTML = `
    <div class="profile-info-card">
      <div class="profile-hero">
        <div class="profile-avatar${profileAvatarSrc ? ' has-photo' : ''}">${profileAvatarHtml}</div>
        <div class="profile-hero-text">
          <div class="profile-hero-name">${surveyName}</div>
          <div class="profile-hero-badges">
            <span class="profile-hero-badge goal"><i class="fa-solid ${goalIcon}"></i> ${goalAr}</span>
            <span class="profile-hero-badge sport"><i class="fa-solid ${sportIcon}"></i> ${sportAr}</span>
          </div>
        </div>
      </div>
      <div class="profile-info-grid">
        <div class="profile-info-item">
          <div class="profile-info-icon"><i class="fa-solid fa-cake-candles"></i></div>
          <div class="profile-info-body">
            <div class="profile-info-label" data-ar="العمر">${labels.age}</div>
            <div class="profile-info-value">${p.age}<span class="unit" data-ar="سنة">${labels.ageUnit}</span></div>
          </div>
        </div>
        <div class="profile-info-item">
          <div class="profile-info-icon"><i class="fa-solid fa-ruler-vertical"></i></div>
          <div class="profile-info-body">
            <div class="profile-info-label" data-ar="الطول">${labels.height}</div>
            <div class="profile-info-value">${dispHeight}${imp ? '' : `<span class="unit" data-ar="سم">${labels.heightUnit}</span>`}</div>
          </div>
        </div>
        <div class="profile-info-item">
          <div class="profile-info-icon"><i class="fa-solid fa-weight-scale"></i></div>
          <div class="profile-info-body">
            <div class="profile-info-label" data-ar="الوزن">${labels.weight}</div>
            <div class="profile-info-value">${dispWeight}<span class="unit" data-ar="${imp ? 'رطل' : 'كجم'}">${labels.weightUnit}</span></div>
          </div>
        </div>
        <div class="profile-info-item">
          <div class="profile-info-icon"><i class="fa-solid fa-bullseye"></i></div>
          <div class="profile-info-body">
            <div class="profile-info-label" data-ar="الهدف">${labels.goal}</div>
            <div class="profile-info-value">${goalAr}</div>
          </div>
        </div>
        <div class="profile-info-item full-width">
          <div class="profile-info-icon"><i class="fa-solid ${sportIcon}"></i></div>
          <div class="profile-info-body">
            <div class="profile-info-label" data-ar="الرياضة المفضلة">${labels.favSport}</div>
            <div class="profile-info-value">${sportAr}</div>
          </div>
        </div>
        <div class="profile-info-item full-width">
          <div class="profile-info-icon"><i class="fa-solid fa-envelope"></i></div>
          <div class="profile-info-body">
            <div class="profile-info-label" data-ar="البريد الإلكتروني">${labels.email}</div>
            <div class="profile-info-value" id="profile-account-email">${safeEmail}</div>
          </div>
        </div>
      </div>
    </div>
  `;
  if (u.goalPlan) {
    const twDisp = (window.VoltaFeatures && VoltaFeatures.fmtWeight) ? VoltaFeatures.fmtWeight(u.goalPlan.targetWeight) : (u.goalPlan.targetWeight + ' kg');
    document.getElementById('profile-goal-plan').innerHTML = `<ul style="margin:0 0 12px 20px;line-height:1.9;font-size:.92rem;"><li><b data-ar="الوزن المستهدف:">Target Weight:</b> ${twDisp}</li><li><b data-ar="السعرات المستهدفة:">Target Calories:</b> ${u.goalPlan.targetCals} <span data-ar="سعرة">kcal</span></li><li><b data-ar="الصيانة (TDEE):">Maintenance (TDEE):</b> ${u.goalPlan.tdee} <span data-ar="سعرة">kcal</span></li></ul>`;
  } else { document.getElementById('profile-goal-plan').innerHTML = `<p style="color:var(--muted);" data-ar="لا توجد خطة هدف بعد.">No goal plan set yet.</p>`; }
   
  renderInBodyProfileCard();
  try { if (window.VoltaProfileMedia && typeof VoltaProfileMedia.renderProfilePlaylists === 'function') VoltaProfileMedia.renderProfilePlaylists(); } catch (e) {}
  setTimeout(applyTranslations, 0);
}

 
let pendingInBodyScan = null;  

function renderInBodyProfileCard() {
  const u = currentUser();
  const scan = u.inbodyScan || null;
  const statsBox = document.getElementById('inbody-profile-stats');
  const lastBox = document.getElementById('inbody-profile-last');
  const actionsBox = document.getElementById('inbody-profile-actions');

  if (!scan) {
    statsBox.innerHTML = '<div class="inbody-empty"><i class="fa-solid fa-circle-info" style="margin-right:6px;color:var(--accent);"></i><span data-ar="لا يوجد مسح InBody بعد. ارفق ورقتك أعلاه للبدء.">No InBody scan yet. Upload your sheet above to get started.</span></div>';
    lastBox.innerHTML = '';
    actionsBox.style.display = 'none';
    return;
  }

   
  const imp = (window.VoltaFeatures && VoltaFeatures.getUnits && VoltaFeatures.getUnits() === 'imperial');
  const dispW = (scan.weight !== undefined && scan.weight !== null && scan.weight !== '')
    ? (imp ? (Math.round(Number(scan.weight) * 2.20462 * 10) / 10) : scan.weight) : '';
  const dispH = (scan.height !== undefined && scan.height !== null && scan.height !== '')
    ? (imp && window.VoltaFeatures && VoltaFeatures.fmtHeight ? VoltaFeatures.fmtHeight(scan.height) : scan.height) : '';
  const dispM = (scan.muscle !== undefined && scan.muscle !== null && scan.muscle !== '')
    ? (imp ? (Math.round(Number(scan.muscle) * 2.20462 * 10) / 10) : scan.muscle) : '';
  const rows = [
    { label: 'Weight', labelAr: 'الوزن', icon: 'fa-weight-scale', val: dispW, unit: imp ? 'lb' : 'kg', unitAr: imp ? 'رطل' : 'كجم' },
    { label: 'Height', labelAr: 'الطول', icon: 'fa-ruler-vertical', val: dispH, unit: imp ? '' : 'cm', unitAr: imp ? '' : 'سم' },
    { label: 'BMI', labelAr: 'مؤشر كتلة الجسم', icon: 'fa-chart-pie', val: scan.bmi, unit: '', unitAr: '' },
    { label: 'Body Fat', labelAr: 'دهون الجسم', icon: 'fa-droplet', val: scan.bodyFat, unit: '%', unitAr: '%' },
    { label: 'Muscle Mass', labelAr: 'كتلة العضلات', icon: 'fa-dumbbell', val: dispM, unit: imp ? 'lb' : 'kg', unitAr: imp ? 'رطل' : 'كجم' },
    { label: 'BMR', labelAr: 'معدل الأيض الأساسي', icon: 'fa-fire', val: scan.bmr, unit: 'kcal', unitAr: 'سعرة' }
  ].filter(r => r.val !== undefined && r.val !== null && r.val !== '');

  statsBox.innerHTML = '<div class="inbody-stats-grid">' +
    rows.map(r => `<div class="inbody-stat"><div class="label" data-ar="${r.labelAr}"><i class="fa-solid ${r.icon}"></i> ${r.label}</div><div class="value">${r.val}${r.unit ? '<span class="unit"' + (r.unitAr ? ' data-ar="' + r.unitAr + '"' : '') + '>' + r.unit + '</span>' : ''}</div></div>`).join('') +
    '</div>';

   
  const scanDate = scan.scannedAt ? new Date(scan.scannedAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : 'Previously';
  lastBox.innerHTML = `<div class="inbody-last-scan"><i class="fa-solid fa-circle-check"></i> <span data-ar="آخر مسح: ${scanDate}">Last scan: ${scanDate}</span></div>`;
  actionsBox.style.display = 'flex';
}

 



























 
 
 
function voltaFixOcrDigits(token) {
  if (!token || !/\d/.test(token)) return null;            
  var fixed = token.replace(/[Oo]/g, '0').replace(/[lI|]/g, '1')
                   .replace(/S/g, '5').replace(/s/g, '5')
                   .replace(/B/g, '8').replace(/Z/g, '2')
                   .replace(/G/g, '6').replace(/D/g, '0')
                   .replace(/,/g, '.');
   
  if (!/^\d{1,6}(\.\d{1,3})?$/.test(fixed)) return null;
  return fixed;
}
 
 
function voltaNumberCandidates(str) {
  var out = [];
  if (!str) return out;
  var re = /([0-9OoIl|SsBbZzGgDd][0-9OoIl|SsBbZzGgDd.,]{0,8})\s*(lbs?|pounds?|kg|kgs?|kilograms?|kgs|cm|meters?|metres?|ft|feet|in(?:ch(?:es)?)?|kcal|cals?|cal)?\b/gi;
  var m;
  while ((m = re.exec(str)) !== null) {
    var raw = m[1];
    var fixed = voltaFixOcrDigits(raw);
    if (fixed === null) continue;
    var val = parseFloat(fixed);
    if (isNaN(val)) continue;
    out.push({ val: val, unit: (m[2] || '').toLowerCase(), raw: raw, idx: m.index });
  }
  return out;
}
function voltaRound1(v) { return Math.round(v * 10) / 10; }

function parseInBodyTextSingle(text) {
  if (!text || typeof text !== 'string') return {};
  var found = {};
  var t = text.replace(/[\u2018\u2019\u201C\u201D]/g, "'").replace(/[ \t]+/g, ' ');
  t = t.replace(/(\d),(\d)/g, '$1.$2');
  t = t.replace(/\bS(?=ft\.?\s*\d)/gi, '5');
  var lines = t.split(/\r?\n+/).map(function (l) { return l.trim(); }).filter(Boolean);
  var pageUsesLb = /\(\s*(?:lb|lbs|1b|ib|ibs)\s*\)/i.test(t) || /\b(?:pounds|lbs)\b/i.test(t);

  function collect(labelTest, extractFn, first) {
    var result;
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      if (!labelTest(line, line.toLowerCase())) continue;
      var value = extractFn(line, i);
      if (value !== undefined && value !== null) {
        result = value;
        if (first) return result;
      }
    }
    return result;
  }

  function numsAfterLabel(line, labelRe, lineIdx) {
    var m = line.match(labelRe);
    var from = m ? m.index + m[0].length : 0;
    var seg = line.slice(from, from + 100);
    var cands = voltaNumberCandidates(seg);
    var prevEnd = 0;
    cands.forEach(function (c) {
      if (!c.unit) {
        var before = seg.slice(prevEnd, c.idx);
        var um = before.match(/(\blbs?\b|\bpounds?\b|\bkg\b|\bkilograms?\b|\bcm\b|\bft\b|\bfeet\b|\bin\b|\binch(?:es)?\b|\bkcal\b|%)/i);
        if (um) c.unit = um[1].toLowerCase();
      }
      prevEnd = c.idx + String(c.raw).length + (c.unit ? c.unit.length + 1 : 0);
    });
    if (!cands.some(function (x) { return x.val > 0; }) && lineIdx !== undefined && lines[lineIdx + 1]) {
      cands = voltaNumberCandidates(lines[lineIdx + 1].slice(0, 100));
    }
    return cands;
  }

  function pickByUnit(cands, units, test) {
    var matching = cands.filter(function (c) { return test(c.val) && units.indexOf(c.unit) !== -1; });
    return matching.length ? matching[0] : undefined;
  }

  var compositionStart = lines.findIndex(function (line) { return /body\s*composition\s*analysis/i.test(line); });
  var muscleFatStart = lines.findIndex(function (line) { return /muscle\s*[-–]?\s*fat\s*analysis/i.test(line); });

  // InBody header tables place the subject’s height, age and sex on the line after the headings.
  var headerIndex = lines.findIndex(function (line) {
    return /height/i.test(line) && /age/i.test(line) && /gender|sex/i.test(line);
  });
  if (headerIndex < 0) {
    headerIndex = lines.findIndex(function (line) {
      return /height/i.test(line) && /\b(?:id|test\s*date|date)\b/i.test(line);
    });
  }
  var subjectLine = '';
  if (headerIndex >= 0) {
    for (var subjectIdx = headerIndex + 1; subjectIdx < Math.min(lines.length, headerIndex + 5); subjectIdx++) {
      if (/(?:cm|ft\.?|feet|inches|in)/i.test(lines[subjectIdx]) && /\b(?:female|male)\b/i.test(lines[subjectIdx])) {
        subjectLine = lines[subjectIdx];
        break;
      }
    }
  }
  var subjectHeight = subjectLine.match(/(\d{1,3}(?:\.\d+)?\s*cm|\d\s*(?:ft|ft\.|'|feet)\s*\.?\s*\d{1,2}(?:\.\d{1,2})?\s*(?:in|in\.|"|inches)?|\d{1,3}(?:\.\d+)?\s*(?:in|inches))/i);
  if (subjectHeight) {
    var htxt = subjectHeight[1];
    var hm = htxt.match(/([\d.]+)\s*cm/i);
    if (hm) { found.height = Math.round(parseFloat(hm[1]) * 10) / 10; found.heightUnit = 'cm'; }
    else {
      var ft = htxt.match(/(\d)\s*(?:ft|ft\.|'|feet)\s*\.?\s*(\d{1,2}(?:\.\d{1,2})?)/i);
      if (ft) {
        var inches = parseFloat(ft[2]);
        found.height = Math.round((parseInt(ft[1], 10) * 12 + inches) * 2.54 * 10) / 10;
        found.heightUnit = 'cm (from ' + ft[1] + 'ft ' + inches + 'in)';
      } else {
        var inch = htxt.match(/([\d.]+)\s*(?:in|inches)/i);
        if (inch) { found.height = Math.round(parseFloat(inch[1]) * 2.54 * 10) / 10; found.heightUnit = 'cm (from ' + inch[1] + ' in)'; }
      }
    }
    var ag = subjectLine.slice(subjectHeight.index + subjectHeight[0].length).match(/\b(\d{1,2})\s*(female|male)\b/i);
    if (ag) found.age = parseInt(ag[1], 10);
    var sx = subjectLine.match(/\b(female|male)\b/i);
    if (sx) found.gender = sx[1].charAt(0).toUpperCase() + sx[1].slice(1).toLowerCase();
  }

  // Prefer the explicit total in the Body Composition Analysis summary row.
  (function () {
    if (compositionStart < 0 || muscleFatStart <= compositionStart) return;
    for (var i = compositionStart + 1; i < muscleFatStart; i++) {
      var line = lines[i];
      if (!/sum\s*of\s*the\s*above/i.test(line)) continue;
      var m = line.match(/\bweight\b/i);
      if (!m) continue;
      var segment = line.slice(m.index + m[0].length, m.index + m[0].length + 100).replace(/\([^)]*\)/g, ' ');
      var cands = voltaNumberCandidates(segment);
      for (var j = cands.length - 1; j >= 0; j--) {
        if (!/^\d+(?:\.\d+)?$/.test(String(cands[j].raw))) continue;
        var v = cands[j].val;
        if (v >= 1000 && v <= 2200) v = v / 10;
        if (pageUsesLb && v >= 55 && v <= 660) {
          found.weight = voltaRound1(v * 0.453592);
          found.weightUnit = 'kg (from ' + v + ' lb)';
          return;
        }
        if (!pageUsesLb && v >= 25 && v <= 250) {
          found.weight = voltaRound1(v);
          found.weightUnit = 'kg';
          return;
        }
      }
    }
  })();

  // Some 580 sheets print total weight on the current Weight chart row as OCR 1303 for 130.3 lb.
  if (found.weight === undefined && muscleFatStart >= 0) {
    var obesityStartForWeight = lines.findIndex(function (line) { return /obesity\s*analysis/i.test(line); });
    for (var wi = muscleFatStart; wi < (obesityStartForWeight > muscleFatStart ? obesityStartForWeight : lines.length); wi++) {
      var weightLine = lines[wi];
      if (!/\bweight\b/i.test(weightLine) || /target|control/i.test(weightLine)) continue;
      var wm = weightLine.match(/\bweight\b/i);
      var part = weightLine.slice(wm.index + wm[0].length, wm.index + wm[0].length + 100).replace(/\([^)]*\)/g, ' ');
      var wc = voltaNumberCandidates(part);
      for (var wj = 0; wj < wc.length; wj++) {
        var rawWeight = String(wc[wj].raw);
        if (!/^\d+(?:\.\d+)?$/.test(rawWeight) || (!/\./.test(rawWeight) && rawWeight.length < 4)) continue;
        var weightValue = wc[wj].val;
        if (weightValue >= 1000 && weightValue <= 2200) weightValue = weightValue / 10;
        if (pageUsesLb && weightValue >= 55 && weightValue <= 660) {
          found.weight = voltaRound1(weightValue * 0.453592);
          found.weightUnit = 'kg (from ' + weightValue + ' lb)';
          break;
        }
        if (!pageUsesLb && weightValue >= 25 && weightValue <= 250) {
          found.weight = voltaRound1(weightValue);
          found.weightUnit = 'kg';
          break;
        }
      }
      if (found.weight !== undefined) break;
    }
  }

  // Fall back to another labeled weight when the top table is absent.
  if (found.weight === undefined) (function () {
    var re = /\bweight\b/i;
    var c = collect(function (line, low) { return low.indexOf('weight') !== -1; }, function (line, i) {
      var cands = numsAfterLabel(line, re, i).map(function (x) { return { val: x.val, unit: x.unit, idx: x.idx, raw: x.raw }; });
      cands.forEach(function (x) { if (x.val >= 1000 && x.val <= 2200) x.val = x.val / 10; });
      cands = cands.filter(function (x) { return x.val >= 25 && x.val <= 700; });
      if (!cands.length) return undefined;
      var kg = pickByUnit(cands, ['kg', 'kgs', 'kilograms'], function (v) { return v >= 25 && v <= 300; });
      if (kg) return { val: kg.val, unit: 'kg' };
      var lb = pickByUnit(cands, ['lb', 'lbs', 'pounds'], function (v) { return v >= 55 && v <= 660; });
      if (lb) return { val: voltaRound1(lb.val * 0.453592), unit: 'kg (from ' + lb.val + ' lb)' };
      var plausible = cands.filter(function (x) { return x.val >= 25 && x.val <= 220; });
      var first = plausible[0];
      if (first && first.val < 100) return { val: first.val, unit: 'kg' };
      var last = cands[cands.length - 1];
      if (last.val >= 300 && last.val <= 700) {
        var restored = voltaRound1(last.val / 10);
        if (restored >= 25 && restored <= 250) return { val: restored, unit: 'kg (decimal restored from OCR)' };
      }
      if (last.val > 200 && last.val <= 660) {
        var asKg = voltaRound1(last.val * 0.453592);
        if (asKg >= 25 && asKg <= 300) return { val: asKg, unit: 'kg (from ' + last.val + ' lb)' };
      }
      if (last.val >= 25 && last.val < 100) return { val: last.val, unit: 'kg' };
      if (last.val >= 100 && last.val <= 220) return { val: last.val, unit: 'kg', ambiguous: true };
      return undefined;
    });
    if (c) { found.weight = c.val; found.weightUnit = c.unit; if (c.ambiguous) found.weightAmbiguous = true; }
  })();

  // If the subject header was not in the expected position, use the first labeled height row.
  if (found.height === undefined) {
    var ftRe = /(\d)\s*(?:ft|ft\.|'|feet)\s*\.?\s*(\d{1,2}(?:\.\d{1,2})?)?\s*(?:in|in\.|"|inches)?/i;
    var h = collect(function (line, low) { return /\bheight\b/.test(low) || ftRe.test(line); }, function (line, i) {
      var ft = line.match(ftRe);
      if (ft) {
        var inch = ft[2] ? parseFloat(ft[2]) : 0;
        var cmv = Math.round((parseInt(ft[1], 10) * 12 + inch) * 2.54 * 10) / 10;
        if (cmv >= 100 && cmv <= 250) return { val: cmv, unit: 'cm (from feet/inches)' };
      }
      var cs = numsAfterLabel(line, /\bheight\b/i, i);
      var c = cs.find(function (x) { return x.unit === 'cm' && x.val >= 100 && x.val <= 250; }) || cs.find(function (x) { return !x.unit && x.val >= 130 && x.val <= 220; });
      return c ? { val: c.val, unit: 'cm' } : undefined;
    }, true);
    if (h) { found.height = h.val; found.heightUnit = h.unit; }
  }
  if (found.age === undefined) {
    var a = collect(function (line, low) { return /\bage\b/.test(low); }, function (line, i) {
      var cs = numsAfterLabel(line, /\bage\b/i, i).filter(function (x) { return x.val >= 5 && x.val <= 100; });
      return cs.length ? cs[0].val : undefined;
    }, true);
    if (a !== undefined) found.age = Math.round(a);
  }
  if (!found.gender) {
    var genderMatch = t.match(/\b(female|male)\b/i);
    if (genderMatch) found.gender = genderMatch[1].charAt(0).toUpperCase() + genderMatch[1].slice(1).toLowerCase();
  }

  // Prefer the report's labeled BMI value, not scale ticks from the adjacent graph.
  var bmi = collect(function (line, low) { return /body\s*mass\s*index|\bbmi\s*index\b/i.test(low); }, function (line, i) {
    var cs = numsAfterLabel(line, /body\s*mass\s*index|\bbmi\s*index\b/i, i).filter(function (x) { return x.val >= 10 && x.val <= 60; });
    return cs.length ? cs[0].val : undefined;
  }, true);
  if (bmi === undefined) {
    bmi = collect(function (line, low) { return /^\s*bmi\b/i.test(low); }, function (line, i) {
      var cs = numsAfterLabel(line, /\bbmi\b/i, i).filter(function (x) { return x.val >= 10 && x.val <= 60; });
      return cs.length ? cs[0].val : undefined;
    }, true);
  }
  if (bmi !== undefined) found.bmi = bmi;

  // Read only the printed Percent Body Fat row; normalize a missing OCR decimal (e.g. 352 -> 35.2).
  var bodyFat = collect(function (line, low) { return /percent\s*body\s*fat/i.test(low); }, function (line, i) {
    var cs = numsAfterLabel(line, /percent\s*body\s*fat/i, i);
    for (var j = 0; j < cs.length; j++) {
      var v = cs[j].val;
      if (v > 70 && v <= 700) v = v / 10;
      if (v >= 3 && v <= 70) return Math.round(v * 10) / 10;
    }
    return undefined;
  }, true);
  if (bodyFat !== undefined) found.bodyFat = bodyFat;

  var bodyFatMassKg;
  (function () {
    if (compositionStart < 0 || muscleFatStart <= compositionStart) return;
    for (var i = compositionStart + 1; i < muscleFatStart; i++) {
      var line = lines[i];
      var m = line.match(/body\s*fat\s*mass/i);
      if (!m) continue;
      var segment = line.slice(m.index + m[0].length, m.index + m[0].length + 100).replace(/\([^)]*\)/g, ' ');
      var cs = voltaNumberCandidates(segment).filter(function (x) { return x.val >= 2 && x.val <= 250; });
      if (!cs.length) continue;
      var v = cs[0].val;
      var lbUnit = /\b(?:lb|lbs|pounds|1b|ibs)\b/i.test(line) || pageUsesLb;
      bodyFatMassKg = lbUnit ? voltaRound1(v * 0.453592) : voltaRound1(v);
      return;
    }
  })();

  // Prefer the printed Skeletal Muscle Mass value; for compact 270S charts, read the value immediately under SMM.
  (function () {
    var idx = lines.findIndex(function (line) { return /skeletal\s*muscle\s*mass/i.test(line); });
    var value;
    var regionStart = idx >= 0 ? Math.max(0, idx - 2) : 0;
    if (idx >= 0) {
      for (var i = idx; i <= Math.min(lines.length - 1, idx + 1); i++) {
        var normalized = lines[i].replace(/(\d{1,3})[)\]]\s*\.?\s*(\d)\b/g, '$1.$2').replace(/(\d{2,3})\s+(\d)\b/g, '$1.$2');
        var mm = normalized.match(/skeletal\s*muscle\s*mass/i);
        var cs = voltaNumberCandidates(mm ? normalized.slice(mm.index + mm[0].length) : normalized).filter(function (x) { return x.val >= 15 && x.val <= 200; });
        if (cs.length) { value = cs[0].val; break; }
      }
    }
    if (value === undefined) {
      var smmIdx = lines.findIndex(function (line) { return /\bsmm\b/i.test(line); });
      if (smmIdx >= 0) {
        regionStart = Math.max(0, smmIdx - 1);
        for (var j = smmIdx + 1; j <= Math.min(lines.length - 1, smmIdx + 2); j++) {
          var fixed = lines[j].replace(/(\d{1,3})[)\]]\s*\.?\s*(\d)\b/g, '$1.$2').replace(/(\d{2,3})\s+(\d)\b/g, '$1.$2');
          var candidates = voltaNumberCandidates(fixed).filter(function (x) { return x.val >= 15 && x.val <= 200; });
          var decimal = fixed.match(/\b(\d{1,3}\.\d)\b/);
          if (decimal && parseFloat(decimal[1]) >= 15 && parseFloat(decimal[1]) <= 90) { value = parseFloat(decimal[1]); break; }
          if (candidates.length && candidates[0].val >= 15 && candidates[0].val <= 90) { value = candidates[0].val; break; }
        }
      }
    }
    if (value !== undefined) {
      var context = lines.slice(regionStart, Math.min(lines.length, (idx >= 0 ? idx : regionStart) + 3)).join(' ');
      var isLb = pageUsesLb || /\b(?:lb|lbs|pounds|ibs|1b)\b/i.test(context);
      if (isLb) { found.muscle = voltaRound1(value * 0.453592); found.muscleUnit = 'kg (converted from lb)'; }
      else { found.muscle = voltaRound1(value); found.muscleUnit = 'kg'; }
    }
  })();

  // Use the first numeric value following the exact basal-metabolic-rate label, not its reference range.
  var bmr = collect(function (line, low) { return /basal\s*metabolic\s*rate|\bbmr\b/i.test(low); }, function (line, i) {
    var cs = numsAfterLabel(line, /basal\s*metabolic\s*rate|\bbmr\b/i, i).filter(function (x) { return x.val >= 700 && x.val <= 6000; });
    return cs.length ? cs[0].val : undefined;
  }, true);
  if (bmr !== undefined) found.bmr = Math.round(bmr);

  // Cross-check weight against the two independent printed values (height and BMI).
  if (found.height !== undefined && found.height > 80 && found.bmi !== undefined && found.bmi > 10 && found.bmi < 60) {
    var hm = found.height / 100;
    if (found.weight !== undefined && found.weightAmbiguous) {
      var bmiAsKg = found.weight / (hm * hm);
      var bmiAsLb = (found.weight * 0.453592) / (hm * hm);
      if (Math.abs(bmiAsLb - found.bmi) < Math.abs(bmiAsKg - found.bmi)) {
        found.weight = voltaRound1(found.weight * 0.453592);
        found.weightUnit = 'kg (from lb — matched the sheet\'s BMI)';
      } else {
        found.weightUnit = 'kg (matched the sheet\'s BMI)';
      }
      delete found.weightAmbiguous;
    }
    var weightFromBmi = voltaRound1(found.bmi * hm * hm);
    if (found.weight === undefined) {
      found.weight = weightFromBmi;
      found.weightUnit = 'kg (derived from printed BMI + height)';
      found.weightNote = 'derived from the sheet’s BMI and height';
    } else {
      var relativeDelta = Math.abs(found.weight - weightFromBmi) / Math.max(weightFromBmi, 1);
      var weightTolerance = /decimal restored from OCR/i.test(found.weightUnit || '') ? 0.015 : 0.06;
      if (relativeDelta > weightTolerance) {
        found.weight = weightFromBmi;
        found.weightUnit = 'kg (derived from printed BMI + height)';
        found.weightNote = 'derived from the sheet’s BMI and height; OCR weight rejected';
      }
    }
  }
  if (found.weight !== undefined && found.height !== undefined && found.height > 80) {
    var calcBmi = found.weight / Math.pow(found.height / 100, 2);
    if (found.bmi === undefined || Math.abs(found.bmi - calcBmi) > 1.5) {
      found.bmi = Math.round(calcBmi * 10) / 10;
      found.bmiNote = (bmi === undefined) ? 'computed from weight + height' : 'computed from weight + height; OCR BMI rejected';
    }
  }
  if (bodyFatMassKg !== undefined && found.weight !== undefined && found.weight > 0) {
    var pbfFromMass = Math.round((bodyFatMassKg / found.weight) * 1000) / 10;
    if (pbfFromMass >= 3 && pbfFromMass <= 70 && (found.bodyFat === undefined || Math.abs(found.bodyFat - pbfFromMass) > 3)) {
      found.bodyFat = pbfFromMass;
      found.bodyFatNote = 'derived from Body Fat Mass + weight; OCR PBF rejected';
    }
  }
  if (found.muscle !== undefined && found.weight !== undefined && found.muscle > found.weight * 0.65) {
    var muscleKg = voltaRound1(found.muscle * 0.453592);
    if (muscleKg >= 15 && muscleKg <= 90 && muscleKg <= found.weight * 0.65) {
      found.muscle = muscleKg;
      found.muscleUnit = 'kg (converted from lb by range check)';
    }
  }

  if (found.bmr === undefined && found.weight !== undefined && found.height !== undefined && found.age !== undefined && found.gender) {
    var isMale = String(found.gender).toLowerCase().charAt(0) === 'm';
    var estimated = Math.round(10 * found.weight + 6.25 * found.height - 5 * found.age + (isMale ? 5 : -161));
    if (estimated > 700 && estimated < 6000) { found.bmr = estimated; found.bmrNote = 'estimated (Mifflin-St Jeor), not read from sheet'; }
  }
  return found;
}

function parseInBodyText(text) {
  if (!text || typeof text !== 'string') return {};
  var parts = text.split(/\n\s*--- OCR-ENHANCED ---\s*\n/);
  var parsed = parts.map(function (part) { return parseInBodyTextSingle(part); });
  function score(record) {
    return ['weight', 'height', 'age', 'gender', 'bmi', 'bodyFat', 'muscle', 'bmr'].reduce(function (n, key) {
      return n + (record && record[key] !== undefined && record[key] !== null ? 1 : 0);
    }, 0);
  }
  parsed.sort(function (a, b) { return score(b) - score(a); });
  var best = Object.assign({}, parsed[0] || {});
  parsed.slice(1).forEach(function (record) {
    Object.keys(record || {}).forEach(function (key) {
      if (/Note$/.test(key) && best[key.slice(0, -4)] !== undefined && best[key] === undefined) return;
      if (best[key] === undefined || best[key] === null || best[key] === '') best[key] = record[key];
    });
  });
  return best;
}

function preprocessImageForOCR(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const reader = new FileReader();
    reader.onload = e => { img.src = e.target.result; };
    reader.onerror = reject;
    img.onload = () => {
      try {
        const w0 = img.naturalWidth || img.width;
        const h0 = img.naturalHeight || img.height;
         
        const MAXSIDE = 2000;
        const longSide = Math.max(w0, h0);
        const scale = longSide > MAXSIDE ? MAXSIDE / longSide : Math.min(2, MAXSIDE / longSide);
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(w0 * scale));
        canvas.height = Math.max(1, Math.round(h0 * scale));
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        const n = canvas.width * canvas.height;
         
        const hist = new Uint32Array(256);
        const grays = new Uint8ClampedArray(n);
        for (let i = 0, p = 0; i < data.length; i += 4, p++) {
          let gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
          gray = gray < 0 ? 0 : (gray > 255 ? 255 : gray);
          const g = gray | 0;
          grays[p] = g;
          hist[g]++;
        }
         
        const cut = Math.max(1, Math.floor(n * 0.02));
        let lo = 0, hi = 255, acc = 0;
        for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc >= cut) { lo = v; break; } }
        acc = 0;
        for (let v = 255; v >= 0; v--) { acc += hist[v]; if (acc >= cut) { hi = v; break; } }
        if (hi - lo < 24) { lo = 0; hi = 255; }   
        const range = Math.max(1, hi - lo);
         
        const gamma = 0.85;                        
        for (let p = 0, i = 0; p < n; p++, i += 4) {
          let v = (grays[p] - lo) / range;         
          v = Math.pow(v, gamma);
          v = v * v * (3 - 2 * v) * 0.35 + v * 0.65;   
          const out = Math.max(0, Math.min(255, Math.round(v * 255)));
          data[i] = data[i + 1] = data[i + 2] = out;
        }
        ctx.putImageData(imageData, 0, 0);
        canvas.toBlob(blob => {
          if (blob) resolve(blob);
          else reject(new Error('Canvas toBlob failed'));
        }, 'image/png');
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = reject;
    reader.readAsDataURL(file);
  });
}

 







var __voltaInBodyWorker = null;
var __voltaInBodyWorkerPromise = null;
var __voltaInBodyProgress = null;
var __voltaInBodyQueue = Promise.resolve();

function __voltaGetInBodyWorker() {
  if (__voltaInBodyWorker) return Promise.resolve(__voltaInBodyWorker);
  if (__voltaInBodyWorkerPromise) return __voltaInBodyWorkerPromise;
  if (typeof Tesseract === 'undefined' || !Tesseract.createWorker) {
    return Promise.reject(new Error('The bundled offline OCR engine is missing. Refresh the app and try again.'));
  }
  var workerPath = new URL('vendor/tesseract/worker.min.js', document.baseURI).href;
  var corePath = new URL('vendor/tesseract/tesseract-core-simd-lstm.wasm.js', document.baseURI).href;
  var langPath = new URL('vendor/tesseract/tessdata/', document.baseURI).href;
  __voltaInBodyWorkerPromise = Tesseract.createWorker('eng', 1, {
    workerPath: workerPath,
    corePath: corePath,
    langPath: langPath,
    gzip: true,
    cacheMethod: 'write',
    logger: function (message) {
      if (!__voltaInBodyProgress || !message) return;
      var status = String(message.status || '');
      var value = Math.max(0, Math.min(1, Number(message.progress) || 0));
      var loading = status === 'recognizing text' ? 0 : 1;
      var pct = loading ? Math.round(value * 20) : Math.round(20 + value * 80);
      try { __voltaInBodyProgress(pct, status === 'recognizing text' ? 'Recognizing InBody text' : (status || 'Loading local OCR')); } catch (e) {}
    }
  }).then(function (worker) {
    __voltaInBodyWorker = worker;
    try { worker.setParameters({ preserve_interword_spaces: '1' }); } catch (e) {}
    return worker;
  }).catch(function (error) {
    __voltaInBodyWorkerPromise = null;
    throw error;
  });
  return __voltaInBodyWorkerPromise;
}

async function __voltaRunInBodyOCR(file, onProgress) {
  if (!file || !file.type || !/^image\/(png|jpeg|jpg|webp)$/i.test(file.type)) throw new Error('Choose a JPG, PNG, or WebP result-sheet image.');
  if (file.size > 25000000) throw new Error('This image is larger than 25 MB. Choose a smaller photo.');
  __voltaInBodyProgress = onProgress || null;
  var worker = await __voltaGetInBodyWorker();
  if (onProgress) onProgress(4, 'Using bundled offline OCR');
  var first = await worker.recognize(file);
  var firstText = first && first.data && first.data.text || '';
  if (onProgress) onProgress(52, 'Enhancing image for a second read');
  var enhancedBlob = await preprocessImageForOCR(file);
  var second = await worker.recognize(enhancedBlob);
  var secondText = second && second.data && second.data.text || '';
  if (onProgress) onProgress(100, 'Checking extracted fields');
  return firstText + '\n\n--- OCR-ENHANCED ---\n' + secondText;
}

function runInBodyOCR(file, onProgress) {
  var task = __voltaInBodyQueue.then(function () { return __voltaRunInBodyOCR(file, onProgress); }, function () { return __voltaRunInBodyOCR(file, onProgress); });
  __voltaInBodyQueue = task.catch(function () {});
  return task;
}
window.parseInBodyText = parseInBodyText;
window.runInBodyOCR = runInBodyOCR;
window.runInBodyOCR = runInBodyOCR;

function scanInBodyFromProfile(inputEl) {
  const file = inputEl.files && inputEl.files[0];
  if (!file) return;

   
  if (typeof runInBodyOCR !== 'function') { alert('The bundled offline OCR engine is unavailable. Refresh the app and try again.'); return; }

  showOcrOverlay('Scanning your InBody…', 'Reading body composition data');
  setOcrPhase('Enhancing image');

   
   
  runInBodyOCR(file, (pct, phaseText) => updateOcrProgress(pct, phaseText))
  .then(combinedText => {
    updateOcrProgress(100, 'Parsing results');
    const found = parseInBodyText(combinedText);

    const foundKeys = Object.keys(found).filter(k => !k.endsWith('Unit') && !k.endsWith('Note'));
    if (foundKeys.length === 0) {
      showOcrError('Could not read any fields from this image. Make sure the photo is clear, well-lit, and shows the InBody labels (Weight, Height, BMI, Body Fat, etc.), then try again.');
      return;
    }

    found.scannedAt = Date.now();
    found.fieldsCount = foundKeys.length;
    pendingInBodyScan = found;

     
    const u = currentUser();
    u.inbodyScan = found;
     
     
    try {
      if (!u.profile) u.profile = {};
      if (found.weight !== undefined) u.profile.weight = found.weight;
      if (found.height !== undefined) u.profile.height = found.height;
      if (found.age !== undefined) u.profile.age = found.age;
      if (found.gender !== undefined) u.profile.gender = String(found.gender).toLowerCase();
      if (!u.survey) u.survey = {};
      ['weight', 'height', 'age', 'gender'].forEach(k => {
        if (found[k] !== undefined) u.survey[k] = found[k];
      });
    } catch (e) {}
    saveUser(store.session, u);

     
    showOcrSuccess(foundKeys.length + ' field' + (foundKeys.length === 1 ? '' : 's') + ' read successfully');
    setTimeout(() => {
      hideOcrOverlay();
      renderInBodyProfileCard();
  try { if (window.VoltaProfileMedia && typeof VoltaProfileMedia.renderProfilePlaylists === 'function') VoltaProfileMedia.renderProfilePlaylists(); } catch (e) {}
      renderProfile();
       
      inputEl.value = '';
       
       
       
      promptForMissingInBodyFields(found);
    }, 1500);
  }).catch(err => {
    console.error('InBody OCR error (profile):', err);
    showOcrError('Could not read image. Please try a clearer photo.');
  });
}

function applyInBodyToProfile() {
  const u = currentUser();
  const scan = u.inbodyScan || pendingInBodyScan;
  if (!scan) { alert('No scan to apply. Upload an InBody sheet first.'); return; }

  let changes = [];
  if (scan.weight !== undefined) { u.profile.weight = scan.weight; changes.push('weight'); }
  if (scan.height !== undefined) { u.profile.height = scan.height; changes.push('height'); }
  if (scan.age !== undefined) { u.profile.age = scan.age; changes.push('age'); }
  if (scan.gender !== undefined) { u.profile.gender = scan.gender.toLowerCase(); changes.push('gender'); }

  saveUser(store.session, u);
  pendingInBodyScan = null;
  renderProfile();

   
  const msg = changes.length
    ? 'InBody data applied to your profile! Updated: ' + changes.join(', ') + '.'
    : 'No basic profile fields (weight, height, age, gender) were found in the scan, but body composition metrics (BMI, body fat, muscle mass, BMR) are saved above.';
  alert(msg);
}

 






const INBODY_FIELD_TO_SURVEY_KEY = {
  weight: 'weight',
  height: 'height',
  age: 'age',
  gender: 'gender'
};
 
 
const INBODY_EXTRA_FIELDS = [
  { key: 'bmi', label: 'BMI (Body Mass Index)', icon: 'fa-chart-pie', placeholder: 'e.g. 24.0', type: 'number', min: 8, max: 80 },
  { key: 'bodyFat', label: 'Body Fat %', icon: 'fa-droplet', placeholder: 'e.g. 18.5', type: 'number', min: 1, max: 70 },
  { key: 'muscle', label: 'Skeletal Muscle Mass (kg)', icon: 'fa-dumbbell', placeholder: 'e.g. 35.0', type: 'number', min: 10, max: 100 },
  { key: 'bmr', label: 'Basal Metabolic Rate (kcal)', icon: 'fa-fire', placeholder: 'e.g. 1650', type: 'number', min: 800, max: 5000 }
];

function promptForMissingInBodyFields(scan) {
  try {
    if (typeof surveyQuestions === 'undefined') return;
    const u = currentUser();
    if (!u) return;
    const survey = u.survey || {};
    const profile = u.profile || {};

     
     
    const missingSurveyKeys = [];
    ['weight', 'height', 'age', 'gender'].forEach(k => {
      const scanVal = scan[k];
      const surveyVal = survey[k];
      const profileVal = profile[k];
      const hasVal = (scanVal !== undefined && scanVal !== null && scanVal !== '')
                  || (surveyVal !== undefined && surveyVal !== null && surveyVal !== '')
                  || (profileVal !== undefined && profileVal !== null && profileVal !== '');
      if (!hasVal) missingSurveyKeys.push(k);
    });

     
    const missingExtras = INBODY_EXTRA_FIELDS.filter(f => scan[f.key] === undefined || scan[f.key] === null || scan[f.key] === '');

    const totalMissing = missingSurveyKeys.length + missingExtras.length;
    if (totalMissing === 0) return;  

     
    const surveyQuestionMap = {};
    surveyQuestions.forEach(q => { surveyQuestionMap[q.key] = q; });

    let fieldsHtml = '';

     
    missingSurveyKeys.forEach(key => {
      const q = surveyQuestionMap[key];
      if (!q) return;
      fieldsHtml += renderFollowupField(q);
    });

     
    missingExtras.forEach(f => {
      fieldsHtml += `
        <div class="followup-field" data-extra-key="${f.key}">
          <label><i class="fa-solid ${f.icon}"></i> ${f.label}</label>
          <input type="${f.type}" id="followup-${f.key}" placeholder="${f.placeholder || ''}" min="${f.min || ''}" max="${f.max || ''}" step="0.1" />
        </div>
      `;
    });

    const body = document.getElementById('inbody-followup-body');
    body.innerHTML = `
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:6px;">
        <div style="width:42px;height:42px;border-radius:12px;background:var(--accent);color:#fff;display:flex;align-items:center;justify-content:center;font-size:1.2rem;"><i class="fa-solid fa-clipboard-check"></i></div>
        <h2 style="margin:0;font-size:1.2rem;">Just a few more details</h2>
      </div>
      <p style="color:var(--muted);font-size:.88rem;margin-bottom:18px;">We couldn't read ${totalMissing} field${totalMissing === 1 ? '' : 's'} from your InBody sheet. Please fill them in below so we can give you the most accurate plan.</p>
      <div class="followup-form">${fieldsHtml}</div>
      <button class="btn primary" style="width:100%;margin-top:18px;" onclick="saveInBodyFollowup()"><i class="fa-solid fa-check"></i> Save & Apply</button>
      <button class="btn ghost" style="width:100%;margin-top:8px;" onclick="closeInBodyFollowup()">Skip for now</button>
    `;
    openModal('inbody-followup-modal');
  } catch (e) {
    console.warn('promptForMissingInBodyFields error:', e);
  }
}

function renderFollowupField(q) {
  const u = currentUser();
  const currentVal = (u.survey && u.survey[q.key]) || (u.profile && u.profile[q.key]) || '';
  if (q.type === 'text' || q.type === 'number') {
    return `
      <div class="followup-field" data-survey-key="${q.key}">
        <label><i class="fa-solid ${q.icon}"></i> ${q.q}</label>
        <input type="${q.type}" id="followup-${q.key}" placeholder="${q.placeholder || ''}" value="${currentVal}" />
      </div>
    `;
  } else if (q.type === 'multi_select') {
    const rawVal = String(surveyAnswers[q.key] || '');
    const selectedTokens = rawVal ? rawVal.split(/\s*,\s*/).map(x => x.trim()).filter(Boolean) : [];
    inputHtml = `<div class="survey-equip-grid">`;
    q.options.forEach(opt => {
      const isSelected = selectedTokens.includes(opt.val) || (opt.isNone && rawVal.toLowerCase() === 'none');
      const dispOpt = ar ? (opt.ar || opt.label) : opt.label;
      const escOpt = String(opt.val).replace(/'/g, "\\'");
      inputHtml += `<button type="button" class="survey-equip-chip ${opt.isNone ? 'is-none' : ''} ${isSelected ? 'selected' : ''}" data-equip-val="${escOpt}" onclick="toggleSurveyMultiOption('${escOpt}', this, ${!!opt.isNone})"><i class="fa-solid ${opt.icon || 'fa-dumbbell'}"></i><span>${dispOpt}</span></button>`;
    });
    inputHtml += `</div>`;
    inputHtml += `<div class="survey-equip-hint">${ar ? 'اختر كل ما يتوفر لديك في المنزل أو اختر "لا يوجد".' : 'Select all equipment you have at home, or choose "None".'}</div>`;
  } else if (q.type === 'select') {
    const opts = q.options.map(opt => {
      const sel = (currentVal === opt) ? 'selected' : '';
      return `<button type="button" class="followup-opt ${sel}" data-value="${opt}" onclick="this.parentElement.querySelectorAll('.followup-opt').forEach(b=>b.classList.remove('selected'));this.classList.add('selected');"><i class="fa-solid fa-check"></i> ${opt}</button>`;
    }).join('');
    return `
      <div class="followup-field" data-survey-key="${q.key}" data-select-key="${q.key}">
        <label><i class="fa-solid ${q.icon}"></i> ${q.q}</label>
        <div class="followup-opts">${opts}</div>
      </div>
    `;
  }
  return '';
}

function closeInBodyFollowup() {
  closeModal('inbody-followup-modal');
}

function saveInBodyFollowup() {
  const u = currentUser();
  if (!u) { closeInBodyFollowup(); return; }
  if (!u.survey) u.survey = {};
  if (!u.profile) u.profile = {};
  if (!u.inbodyScan) u.inbodyScan = {};

   
  document.querySelectorAll('.followup-field[data-survey-key]').forEach(wrap => {
    const key = wrap.dataset.surveyKey;
    const q = surveyQuestions.find(x => x.key === key);
    if (!q) return;
    let val;
    if (q.type === 'select') {
      const selBtn = wrap.querySelector('.followup-opt.selected');
      val = selBtn ? selBtn.dataset.value : null;
    } else {
      const inp = wrap.querySelector('input');
      val = inp ? inp.value.trim() : '';
      if (q.type === 'number' && val) val = parseFloat(val);
    }
    if (val !== null && val !== '' && val !== undefined) {
      u.survey[key] = val;
       
      if (['name', 'gender', 'age', 'height', 'weight', 'goal', 'sport', 'level', 'injury'].includes(key)) {
        u.profile[key] = (key === 'gender') ? String(val).toLowerCase() : val;
      }
       
      if (['weight', 'height', 'age', 'gender'].includes(key)) {
        if (key === 'gender') u.inbodyScan[key] = String(val).charAt(0).toUpperCase() + String(val).slice(1).toLowerCase();
        else u.inbodyScan[key] = (key === 'age') ? parseInt(val, 10) : parseFloat(val);
      }
    }
  });

   
  document.querySelectorAll('.followup-field[data-extra-key]').forEach(wrap => {
    const key = wrap.dataset.extraKey;
    const inp = wrap.querySelector('input');
    const val = inp ? inp.value.trim() : '';
    if (val) {
      const num = parseFloat(val);
      if (!isNaN(num)) u.inbodyScan[key] = num;
    }
  });

   
   
  try { calculateGoalPlan(); } catch(e) {}
  saveUser(store.session, u);
  closeInBodyFollowup();
  renderProfile();
   
  if (typeof renderHome === 'function') renderHome();
  if (typeof renderTracker === 'function') renderTracker();
}

 
 
 
 
let _ocrSafetyTimer = null;
function showOcrOverlay(title, subtitle) {
  const overlay = document.getElementById('ocr-overlay');
  if (!overlay) return;
  document.getElementById('ocr-title').textContent = title || 'Scanning…';
  document.getElementById('ocr-subtitle').textContent = subtitle || '';
  document.getElementById('ocr-progress-bar').style.width = '0%';
  document.getElementById('ocr-progress-pct').textContent = '0%';
  setOcrPhase('Initializing');
   
  document.getElementById('ocr-scanner-frame').style.display = '';
   
  document.querySelectorAll('.ocr-success-check, .ocr-error-icon').forEach(el => el.remove());
  overlay.classList.add('active');
  document.body.classList.add('ocr-active');
   
  if (_ocrSafetyTimer) clearTimeout(_ocrSafetyTimer);
  _ocrSafetyTimer = setTimeout(function () {
    if (overlay.classList.contains('active')) {
      console.warn('[Volta] OCR overlay auto-hidden after 30s timeout');
      hideOcrOverlay();
    }
  }, 30000);
}

function hideOcrOverlay() {
  document.getElementById('ocr-overlay').classList.remove('active');
  document.body.classList.remove('ocr-active');
  if (_ocrSafetyTimer) { clearTimeout(_ocrSafetyTimer); _ocrSafetyTimer = null; }
}

function updateOcrProgress(pct, phaseText) {
  pct = Math.max(0, Math.min(100, pct));
  document.getElementById('ocr-progress-bar').style.width = pct + '%';
  document.getElementById('ocr-progress-pct').textContent = pct + '%';
  if (phaseText) setOcrPhase(phaseText);
}

function setOcrPhase(text) {
  document.getElementById('ocr-phase-text').innerHTML = text + '<span class="ocr-typing"><span></span><span></span><span></span></span>';
}

function showOcrSuccess(message) {
  const frame = document.getElementById('ocr-scanner-frame');
  frame.style.display = 'none';
  const panel = document.getElementById('ocr-panel');
   
  const successEl = document.createElement('div');
  successEl.className = 'ocr-success-check';
  successEl.innerHTML = '<i class="fa-solid fa-check"></i>';
  panel.insertBefore(successEl, panel.firstChild);
  document.getElementById('ocr-title').textContent = message || 'Scan complete!';
  document.getElementById('ocr-subtitle').textContent = 'Updating your profile…';
  document.getElementById('ocr-progress-bar').style.width = '100%';
  document.getElementById('ocr-progress-pct').textContent = '100%';
  document.getElementById('ocr-phase-text').textContent = 'Done';
}

function showOcrError(message) {
  const frame = document.getElementById('ocr-scanner-frame');
  frame.style.display = 'none';
  const panel = document.getElementById('ocr-panel');
  const errEl = document.createElement('div');
  errEl.className = 'ocr-error-icon';
  errEl.innerHTML = '<i class="fa-solid fa-xmark"></i>';
  panel.insertBefore(errEl, panel.firstChild);
  document.getElementById('ocr-title').textContent = 'Scan failed';
  document.getElementById('ocr-subtitle').textContent = message || 'Could not read the image.';
  document.getElementById('ocr-progress-bar').style.width = '100%';
  document.getElementById('ocr-progress-bar').style.background = 'var(--red)';
  document.getElementById('ocr-progress-pct').textContent = '!';
  document.getElementById('ocr-progress-pct').style.color = 'var(--red)';
  document.getElementById('ocr-phase-text').textContent = 'Try again with a clearer photo';
   
  setTimeout(() => {
    hideOcrOverlay();
     
    document.getElementById('ocr-progress-bar').style.background = '';
    document.getElementById('ocr-progress-pct').style.color = '';
  }, 3000);
}

function formatReminderTimeLeft(r) {
  const ar = store.lang === 'ar';
  const diff = new Date((r.date || '') + 'T' + (r.time || '09:00')).getTime() - Date.now();
  if (!isFinite(diff) || diff <= 0) return ar ? 'حان الموعد' : 'Due now';
  const mins = Math.floor(diff / 60000), days = Math.floor(mins / 1440), hours = Math.floor((mins % 1440) / 60), rem = mins % 60;
  return ar ? (days ? days + ' يوم ' : '') + hours + ' ساعة و' + rem + ' دقيقة متبقية' : (days ? days + 'd ' : '') + hours + 'h ' + rem + 'm remaining';
}
function getNextRepeatDate(currentDateStr, repeatDays) {
  const pad = (n) => String(n).padStart(2, '0');
  const base = new Date((currentDateStr || '') + 'T12:00:00');
  if (isNaN(base.getTime())) {
    const now = new Date();
    base.setTime(now.getTime());
  }
  const days = (Array.isArray(repeatDays) && repeatDays.length > 0) ? repeatDays : [0, 1, 2, 3, 4, 5, 6];
  for (let i = 1; i <= 7; i++) {
    const nextD = new Date(base.getTime() + i * 86400000);
    if (days.includes(nextD.getDay())) {
      return `${nextD.getFullYear()}-${pad(nextD.getMonth() + 1)}-${pad(nextD.getDate())}`;
    }
  }
  const nextD = new Date(base.getTime() + 86400000);
  return `${nextD.getFullYear()}-${pad(nextD.getMonth() + 1)}-${pad(nextD.getDate())}`;
}

function formatRepeatBadge(r) {
  if (!r.repeat) return '';
  const days = Array.isArray(r.repeatDays) ? r.repeatDays : [];
  const ar = (typeof store !== 'undefined' && store.lang === 'ar') || (localStorage.getItem('vfit_lang') === 'ar');
  const dayNamesEn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const dayNamesAr = ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];
  let text = '';
  if (days.length === 0 || days.length === 7) {
    text = ar ? 'يومياً' : 'Daily';
  } else if (days.length === 5 && [1, 2, 3, 4, 5].every(d => days.includes(d))) {
    text = ar ? 'أيام الأسبوع' : 'Weekdays';
  } else if (days.length === 2 && [0, 6].every(d => days.includes(d))) {
    text = ar ? 'عطلة نهاية الأسبوع' : 'Weekends';
  } else {
    text = days.slice().sort((a,b)=>a-b).map(d => ar ? dayNamesAr[d] : dayNamesEn[d]).join(', ');
  }
  return `<span class="rem-repeat-badge" style="display:inline-flex;align-items:center;justify-content:center;gap:4px;font-size:0.78rem;font-weight:700;line-height:1.2;min-height:26px;padding:4px 10px;background:rgba(47,124,255,0.15);color:var(--accent);border-radius:6px;margin:0;box-sizing:border-box;"><i class="fa-solid fa-arrows-rotate"></i> <span>${text}</span></span>`;
}

function getReminderDateBounds() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const minYear = now.getFullYear();
  const maxYear = minYear + 10;
  const min = `${minYear}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const max = `${maxYear}-12-31`;
  return { min, max, minYear, maxYear };
}

function isValidReminderDate(dateStr) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dateStr || ''))) return false;
  const parts = dateStr.split('-').map(Number);
  const y = parts[0], m = parts[1], d = parts[2];
  const bounds = getReminderDateBounds();
  if (y < bounds.minYear || y > bounds.maxYear) return false;
  const dt = new Date(y, m - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return false;
  if (dateStr < bounds.min || dateStr > bounds.max) return false;
  return true;
}

function bindReminderDateBounds(dateInput) {
  if (!dateInput) return;
  const bounds = getReminderDateBounds();
  dateInput.min = bounds.min;
  dateInput.max = bounds.max;
  if (dateInput.dataset.boundsBound) return;
  dateInput.dataset.boundsBound = '1';
  const enforce = function () {
    const val = String(dateInput.value || '');
    if (!val) return;
    const yr = parseInt(val.split('-')[0], 10);
    const b = getReminderDateBounds();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(val) || !isFinite(yr) || yr > b.maxYear) {
      dateInput.value = b.max;
      const ar = (typeof store !== 'undefined' && store.lang === 'ar');
      if (typeof toast === 'function') toast(ar ? `الحد الأقصى للسنة هو ${b.maxYear}` : `Maximum allowed year is ${b.maxYear}`, 'error');
    } else if (val < b.min) {
      dateInput.value = b.min;
    }
  };
  dateInput.addEventListener('change', enforce);
  dateInput.addEventListener('blur', enforce);
}

function renderReminders() {
  const u = currentUser();
  const reminders = (u && Array.isArray(u.reminders)) ? u.reminders : [];
  const list = document.getElementById('reminders-list');

  const dateInput = document.getElementById('rem-date');
  if (dateInput) {
    bindReminderDateBounds(dateInput);
    if (!dateInput.value || !isValidReminderDate(dateInput.value)) {
      dateInput.value = getReminderDateBounds().min;
    }
  }
  if (!list) return;
  if (reminders.length === 0) { list.innerHTML = `<p style="color:var(--muted); text-align:center; padding: 20px 0;" data-ar="لا توجد تذكيرات بعد. أنشئ واحداً أعلاه!">No reminders yet. Create one above!</p>`; return; }
  list.innerHTML = reminders.map((r, i) => {
    const isEnabled = r.enabled !== false;
    const itemOpacity = isEnabled ? '1' : '0.55';
    const statusBadge = isEnabled
      ? `<span class="badge rem-status-badge" style="display:inline-flex;align-items:center;justify-content:center;background:rgba(48,209,88,0.15);color:var(--green);font-size:0.78rem;font-weight:700;line-height:1.2;min-height:26px;padding:4px 10px;border-radius:6px;margin:0;box-sizing:border-box;" data-ar="مفعل">Active</span>`
      : `<span class="badge rem-status-badge" style="display:inline-flex;align-items:center;justify-content:center;background:rgba(255,69,58,0.15);color:var(--red);font-size:0.78rem;font-weight:700;line-height:1.2;min-height:26px;padding:4px 10px;border-radius:6px;margin:0;box-sizing:border-box;" data-ar="معطل">Disabled</span>`;
    const parsedRemDt = new Date(r.date + 'T' + (r.time || '09:00'));
    const formattedDateStr = isNaN(parsedRemDt.getTime())
      ? `${r.date || ''} ${r.time || '09:00'}`.trim()
      : parsedRemDt.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
    return `
    <div class="reminder-item" data-reminder-row="${i}" style="opacity:${itemOpacity};transition:opacity .2s ease;padding:20px 22px;border-radius:16px;margin-bottom:14px;">
      <div class="r-details" style="display:flex;flex-direction:column;gap:5px;flex:1;min-width:200px;">
        <small class="rem-time-left" data-reminder-index="${i}" style="display:block;color:var(--accent);font-weight:700;font-size:.78rem;">${formatReminderTimeLeft(r)}</small>
        <b style="font-size:1.05rem;line-height:1.25;color:var(--text);margin:0;">${r.title}</b>
        <div style="display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin-top:2px;">
          ${statusBadge}
          ${formatRepeatBadge(r)}
          <small style="color:var(--muted);font-size:.8rem;">${formattedDateStr}</small>
        </div>
        ${r.note ? `<small style="display:block;margin-top:2px;color:var(--muted);">${r.note}</small>` : ''}
      </div>
      <div class="reminder-actions-row" style="display:inline-flex;align-items:center;gap:10px;margin:0;height:36px;flex-wrap:nowrap;">
        <button class="btn ghost small" onclick="exportToCalendar(${i})" style="height:36px;display:inline-flex;align-items:center;margin:0;"><i class="fa-solid fa-calendar-plus"></i> <span data-ar="إضافة للتقويم">Add to Calendar</span></button>
        <button class="btn ghost small" style="color: var(--red); border-color: var(--red-bg);height:36px;display:inline-flex;align-items:center;margin:0;" onclick="deleteReminder(${i})"><i class="fa-solid fa-trash"></i></button>
        <div style="display:inline-flex;align-items:center;justify-content:center;height:36px;margin:0;transform:none;">
          <label class="toggle-switch reminder-item-switch" title="${isEnabled ? 'Disable reminder' : 'Enable reminder'}" style="margin:0;display:inline-flex;align-items:center;transform:none;">
            <input type="checkbox" ${isEnabled ? 'checked' : ''} onchange="toggleReminderEnabled(${i}, this.checked)">
            <span class="toggle-slider"></span>
          </label>
        </div>
      </div>
    </div>`;
  }).join('');
  if (window._voltaReminderCountdown) clearInterval(window._voltaReminderCountdown);
  window._voltaReminderCountdown = setInterval(function () {
    document.querySelectorAll('.rem-time-left[data-reminder-index]').forEach(function (el) {
      const r = reminders[parseInt(el.getAttribute('data-reminder-index'), 10)];
      if (r) el.textContent = formatReminderTimeLeft(r);
    });
  }, 60000);
}

function toggleReminderEnabled(index, enabled) {
  try {
    index = parseInt(index, 10);
    const u = currentUser();
    if (!u || !Array.isArray(u.reminders) || !u.reminders[index]) return;
    const isNow = Boolean(enabled);
    u.reminders[index].enabled = isNow;
    if (typeof saveUser === 'function' && typeof store !== 'undefined' && store.session) {
      saveUser(store.session, u);
    }
    try { localStorage.setItem('vfit_reminders', JSON.stringify(u.reminders)); } catch (e) {}

    // Update notification alarms
    try {
      if (!isNow && window.VoltaNotifications && typeof VoltaNotifications.cancelAlarm === 'function') {
        VoltaNotifications.cancelAlarm(u.reminders[index].id);
      } else if (isNow && window.VoltaNotifications && typeof VoltaNotifications.scheduleAlarm === 'function') {
        const r = u.reminders[index];
        const triggerMs = Date.parse(r.date + 'T' + (r.time || '09:00') + ':00');
        if (triggerMs > Date.now()) {
          VoltaNotifications.scheduleAlarm(r.title, r.note, triggerMs, r.id);
        }
      }
    } catch (e) {}

    const ar = (typeof store !== 'undefined' && store.lang === 'ar');
    if (typeof showVoltaToast === 'function') {
      showVoltaToast(isNow ? (ar ? 'تم تفعيل التذكير' : 'Reminder enabled') : (ar ? 'تم تعطيل التذكير' : 'Reminder disabled'), 'info');
    }

    // Direct DOM update for responsiveness
    const row = document.querySelector(`.reminder-item[data-reminder-row="${index}"]`);
    if (row) {
      row.style.opacity = isNow ? '1' : '0.55';
      const badge = row.querySelector('.rem-status-badge');
      if (badge) {
        badge.style.background = isNow ? 'rgba(48,209,88,0.15)' : 'rgba(255,69,58,0.15)';
        badge.style.color = isNow ? 'var(--green)' : 'var(--red)';
        badge.textContent = isNow ? (ar ? 'مفعل' : 'Active') : (ar ? 'معطل' : 'Disabled');
      }
      const chk = row.querySelector('input[type="checkbox"]');
      if (chk) chk.checked = isNow;
    } else {
      renderReminders();
    }
  } catch (err) {
    console.error('toggleReminderEnabled error:', err);
    renderReminders();
  }
}
window.toggleReminderEnabled = toggleReminderEnabled;

function toggleAllReminders(enabled) {
  const u = currentUser();
  if (!u || !Array.isArray(u.reminders)) return;
  u.reminders.forEach(r => { r.enabled = !!enabled; });
  if (typeof saveUser === 'function' && typeof store !== 'undefined' && store.session) {
    saveUser(store.session, u);
  }
  renderReminders();
  const ar = (typeof store !== 'undefined' && store.lang === 'ar');
  if (typeof showVoltaToast === 'function') {
    showVoltaToast(enabled ? (ar ? 'تم تفعيل جميع التذكيرات' : 'All reminders enabled') : (ar ? 'تم تعطيل جميع التذكيرات' : 'All reminders disabled'), 'info');
  }
}
function saveReminder() {
  const title = document.getElementById('rem-title').value.trim();
  const date = document.getElementById('rem-date').value;
  const time = document.getElementById('rem-time').value;
  const note = document.getElementById('rem-note').value.trim();
  const repEl = document.getElementById('rem-repeat');
  const repeat = !!(repEl && (repEl.checked || repEl.value === '1' || repEl.value === 'true' || repEl.value === true));
  const daysEl = document.getElementById('rem-repeat-days');
  let repeatDays = [];
  try {
    repeatDays = daysEl && daysEl.value ? JSON.parse(daysEl.value) : [];
  } catch (e) { repeatDays = []; }
  if (repeat && (!Array.isArray(repeatDays) || repeatDays.length === 0)) {
    repeatDays = [0, 1, 2, 3, 4, 5, 6];
  }
  if (!title || !date) { alert('Please enter at least a title and date.'); return; }
  if (!isValidReminderDate(date)) {
    const bounds = getReminderDateBounds();
    const ar = (typeof store !== 'undefined' && store.lang === 'ar');
    const msg = ar
      ? `يرجى اختيار تاريخ صحيح بين اليوم ونهاية ${bounds.maxYear}.`
      : `Please choose a valid date between today and ${bounds.maxYear}.`;
    if (typeof toast === 'function') toast(msg, 'error');
    else alert(msg);
    const dateEl = document.getElementById('rem-date');
    if (dateEl) dateEl.value = bounds.min;
    return;
  }
  const u = currentUser(); if (!u.reminders) u.reminders = [];
  const remItem = { id: 'rem_' + Date.now(), title, date, time: time || '09:00', note, repeat: repeat, repeatDays: repeat ? repeatDays : [] };
  u.reminders.push(remItem);
  saveUser(store.session, u);
  try { localStorage.setItem('vfit_reminders', JSON.stringify(u.reminders)); } catch (e) {}

  // Schedule native background alarm in Service Worker for PWA when closed
  try {
    const triggerMs = Date.parse(date + 'T' + (time || '09:00') + ':00');
    if (triggerMs > Date.now() && window.VoltaNotifications && typeof VoltaNotifications.scheduleAlarm === 'function') {
      VoltaNotifications.scheduleAlarm(title, note, triggerMs, remItem.id);
    }
  } catch (e) {}

  document.getElementById('rem-title').value = '';
  if (repEl) { repEl.value = '0'; if (repEl.checked) repEl.checked = false; }
  if (daysEl) daysEl.value = '[]';
  const sumEl = document.getElementById('rem-repeat-summary');
  if (sumEl) { sumEl.textContent = ''; sumEl.style.display = 'none'; }
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  document.getElementById('rem-date').value = `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())}`;
  document.getElementById('rem-time').value = '09:00';
  document.getElementById('rem-note').value = '';
  renderReminders();
}
function deleteReminder(index) {
  const u = currentUser();
  u.reminders.splice(index, 1);
  saveUser(store.session, u);
  try { localStorage.setItem('vfit_reminders', JSON.stringify(u.reminders)); } catch (e) {}
  renderReminders();
}
function exportToCalendar(index) {
  const u = currentUser(); const r = u.reminders[index];
  const dt = new Date(`${r.date}T${r.time || '09:00'}`);
  const pad = (n) => String(n).padStart(2, '0');
  const formatICS = (date) => `${date.getFullYear()}${pad(date.getMonth()+1)}${pad(date.getDate())}T${pad(date.getHours())}${pad(date.getMinutes())}00`;
  const endDt = new Date(dt.getTime() + 3600000);
  const ics = `BEGIN:VCALENDAR\nVERSION:2.0\nBEGIN:VEVENT\nDTSTART:${formatICS(dt)}\nDTEND:${formatICS(endDt)}\nSUMMARY:${r.title}\nDESCRIPTION:${r.note || 'Volta Fitness Reminder'}\nEND:VEVENT\nEND:VCALENDAR`;
  const blob = new Blob([ics], {type: 'text/calendar'});
  const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'volta_reminder.ics'; document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
}
function checkReminders() {
  try {
    if (window.VoltaNotifications && typeof VoltaNotifications.isEnabled === 'function' && !VoltaNotifications.isEnabled()) return;
  } catch (e) { return; }
  const u = currentUser();
  if (!u || !u.reminders || u.reminders.length === 0) return;
  const now = new Date();
  let changed = false;

  u.reminders.forEach((r, i) => {
    if (r.enabled === false) return;
    const rDate = new Date(`${r.date}T${r.time || '09:00'}`);
    const diff = (rDate - now) / 1000;
    if (diff <= 0 && diff > -900 && !r.triggered) {
      if (typeof window.playReminderAlarm === 'function') {
        window.playReminderAlarm({ title: r.title, note: r.note, reminderId: r.id, repeat: !!r.repeat });
      }
      if (window.VoltaNotifications) {
        VoltaNotifications.sendReminder(r.title, r.note);
      } else {
        playReminderSound();
      }
      r.triggered = true;
      changed = true;

      if (r.repeat) {
        // Recurring phone alarm on chosen days: advance to next matching day and reset triggered
        r.date = getNextRepeatDate(r.date, r.repeatDays);
        r.triggered = false;
      } else {
        // One-time alarm: tag for removal once alarm runs out
        r._removeWhenDone = true;
      }
    }
  });

  // Auto-remove any past one-time alarms that finished ringing (> 50 seconds past trigger)
  const remaining = u.reminders.filter(r => {
    if (r.repeat) return true;
    if (!r.triggered) return true;
    const rDate = new Date(`${r.date}T${r.time || '09:00'}`);
    return ((now - rDate) / 1000) < 55;
  });
  if (remaining.length !== u.reminders.length) {
    u.reminders = remaining;
    changed = true;
    if (typeof renderReminders === 'function') renderReminders();
  }

  if (changed) {
    saveUser(store.session, u);
    try { localStorage.setItem('vfit_reminders', JSON.stringify(u.reminders)); } catch (e) {}
  }
}
function playReminderSound() {
  if (typeof window.playReminderAlarm === 'function') {
    window.playReminderAlarm({ title: 'Reminder' });
    return;
  }
  try {
    const audio = new Audio('sounds/alarm.mp3');
    audio.play().catch(function () {});
  } catch(e) {}
}

 
 
 
function toggleWaterReminder() {   }
function saveWaterSettings() {   }
function updateWaterPermissionStatus(perm) {   }
function renderWaterReminderUI() {   }

 
 
 
const COACH_ATHLETES_KEY = 'volta_coach_athletes';
const COACH_USERS_KEY = 'volta_coach_users';
const COACH_SESSION_KEY = 'volta_coach_session';
let coachSessionsChart = null;

function getCoachUsers() { try { return JSON.parse(localStorage.getItem(COACH_USERS_KEY)) || {}; } catch (err) { return {}; } }
function saveCoachUsers(users) { localStorage.setItem(COACH_USERS_KEY, JSON.stringify(users)); }
function hashPassword(pwd) { let hash = 0; for (let i = 0; i < pwd.length; i++) hash = ((hash << 5) - hash + pwd.charCodeAt(i)) | 0; return hash.toString(36) + '_' + pwd.length; }

let coachCurrentTab = 'login';
function switchCoachAuthTab(t) {
  coachCurrentTab = t;
  document.getElementById('coach-tab-login').classList.toggle('active', t==='login');
  document.getElementById('coach-tab-signup').classList.toggle('active', t==='signup');
  document.getElementById('coach-signup-fields').style.display = t==='signup' ? 'block' : 'none';
  document.getElementById('coach-forgot').style.display = t==='login' ? 'inline-flex' : 'none';
  document.getElementById('coach-submit-btn').textContent = t==='login' ? 'Log in as Coach' : 'Create Coach account';
  showCoachMsg('','');
}
function showCoachMsg(t,k) { const m = document.getElementById('coach-msg'); m.textContent = t; m.className = 'msg ' + (k||''); }
function handleCoachAuth(e) {
  e.preventDefault();
  const email = document.getElementById('coach-email').value.trim().toLowerCase();
  const password = document.getElementById('coach-password').value;
  const submitBtn = document.getElementById('coach-submit-btn');
  if (!email.includes('@') || !email.includes('.')) { showCoachMsg('Please enter a valid email address.','error'); return false; }
  if (password.length < 6) { showCoachMsg('Password must be at least 6 characters.','error'); return false; }
  submitBtn.disabled = true;
  const originalLabel = submitBtn.textContent;
  submitBtn.textContent = coachCurrentTab === 'login' ? 'Logging in…' : 'Creating account…';
  try {
    const users = getCoachUsers();
    const pwdHash = hashPassword(password);
    if (coachCurrentTab === 'signup') {
      const fullName = (document.getElementById('coach-fn').value || '').trim();
      const cert = document.getElementById('coach-cert').value;
      const specialty = document.getElementById('coach-spec').value;
      if (!fullName) { showCoachMsg('Please enter your full name.','error'); return false; }
      if (users[email]) { showCoachMsg('An account with that email already exists.','error'); return false; }
      users[email] = { fullName, email, cert, specialty, pwdHash };
      saveCoachUsers(users);
      showCoachMsg('Coach account created. Loading…','ok');
      localStorage.setItem(COACH_SESSION_KEY, email);
      setTimeout(() => enterCoachApp(users[email]), 500);
    } else {
      const user = users[email];
      if (!user) { showCoachMsg('No account found. Try signing up.','error'); return false; }
      if (user.pwdHash !== pwdHash) { showCoachMsg('Incorrect password.','error'); return false; }
      showCoachMsg('Welcome back, Coach!','ok');
      localStorage.setItem(COACH_SESSION_KEY, email);
      setTimeout(() => enterCoachApp(user), 500);
    }
  } finally { submitBtn.disabled = false; submitBtn.textContent = originalLabel; }
  return false;
}
function enterCoachApp(user) {
  const name = user.fullName || user.email.split('@')[0];
   
   
   
   
   
   
  showScreen('screen-coach-app');
   
   
   
  showCoachTab('coach-home');
  const first = name.split(' ')[0];
  document.getElementById('coach-first').textContent = first;
  document.getElementById('coach-name').textContent = name;
  document.getElementById('coach-email-1').textContent = user.email;
  document.getElementById('coach-email-2').textContent = user.email;
  document.getElementById('coach-initial').textContent = (first[0]||'C').toUpperCase();
  renderCoachAthletes(); updateCoachStats(); renderCoachSessionsTable(); renderCoachPlans();
   
   
   
  requestAnimationFrame(() => requestAnimationFrame(() => renderCoachSessionsChart()));
  window.scrollTo(0,0);
  updateAppVisibility();
  updateMobileMenuBtn();
}
function showCoachTab(t) {
  document.querySelectorAll('#screen-coach-app .tab').forEach(el => el.classList.remove('active'));
  document.getElementById('tab-'+t).classList.add('active');
  document.querySelectorAll('#screen-coach-app .side-btn[data-tab]').forEach(b => b.classList.toggle('active', b.dataset.tab===t));
  if (t === 'coach-home') { renderCoachAthletes(); updateCoachStats(); renderCoachSessionsTable(); requestAnimationFrame(() => requestAnimationFrame(() => renderCoachSessionsChart())); }
  if (t === 'coach-athletes') { renderCoachAthletes(); }
  if (t === 'coach-sessions') { renderCoachSessionsTable(); }
  if (t === 'coach-plans') { renderCoachPlans(); }
  if (t === 'coach-courses') { renderCoachCourses(); }
  setTimeout(() => applyTranslations(), 30);
}

 
const COACH_PLANS_KEY = 'fb_coach_plans';
const DEFAULT_COACH_PLANS = [
  { name: 'Base Building — 4 weeks', nameAr: 'بناء القاعدة — 4 أسابيع', category: 'Running', categoryAr: 'الجري', difficulty: 'Beginner', difficultyAr: 'مبتدئ', duration: '4 weeks', durationAr: '4 أسابيع', sessions: '4 sessions', sessionsAr: '4 جلسات', goal: 'Improve Endurance', goalAr: 'تحسين التحمل', equipment: 'Outdoor', equipmentAr: 'في الهواء الطلق', focus: ['Cardio','Lower Body'], focusAr: ['كارديو','الجزء السفلي'], desc: 'Progressive mileage build-up for new runners.', descAr: 'زيادة تدريجية في المسافة للعدائين الجدد.', workouts: ['Easy Zone 2 run (30 min)','Interval 400m x 8','Tempo run (25 min)','Long slow run (45 min)'], athletes: 12, isDefault: true },
  { name: 'Push / Pull / Legs', nameAr: 'دفع / سحب / أرجل', category: 'Strength', categoryAr: 'القوة', difficulty: 'Intermediate', difficultyAr: 'متوسط', duration: '8 weeks', durationAr: '8 أسابيع', sessions: '6 sessions', sessionsAr: '6 جلسات', goal: 'Increase Strength', goalAr: 'زيادة القوة', equipment: 'Full Gym', equipmentAr: 'صالة كاملة', focus: ['Upper Body','Lower Body','Power'], focusAr: ['الجزء العلوي','الجزء السفلي','القوة'], desc: 'Classic 6-day split for hypertrophy and strength.', descAr: 'تقسيم كلاسيكي 6 أيام لضخامة العضلات والقوة.', workouts: ['Push: Bench, OHP, Triceps','Pull: Deadlift, Rows, Biceps','Legs: Squat, RDL, Calves','Push: Incline Bench, Lateral Raises','Pull: Pull-ups, Face Pulls','Legs: Front Squat, Lunges'], athletes: 8, isDefault: true },
  { name: 'Zone 2 Ride Block', nameAr: 'كتلة ركوب المنطقة 2', category: 'Cycling', categoryAr: 'ركوب الدراجات', difficulty: 'Intermediate', difficultyAr: 'متوسط', duration: '6 weeks', durationAr: '6 أسابيع', sessions: '5 sessions', sessionsAr: '5 جلسات', goal: 'Improve Endurance', goalAr: 'تحسين التحمل', equipment: 'Outdoor', equipmentAr: 'في الهواء الطلق', focus: ['Cardio','Lower Body'], focusAr: ['كارديو','الجزء السفلي'], desc: 'Aerobic base building for cyclists.', descAr: 'بناء القاعدة الهوائية لراكبي الدراجات.', workouts: ['Zone 2 steady (60 min)','Zone 2 steady (90 min)','Hill repeats (45 min)','Zone 2 recovery (45 min)','Long Zone 2 (120 min)'], athletes: 5, isDefault: true }
];

 
 
 
 
function renderMyCoach() {
   
  try { renderMyEnrolledCourses(); } catch(e) { console.warn('renderMyEnrolledCourses error:', e); }
  try { renderAthleteCourses(); } catch(e) { console.warn('renderAthleteCourses error:', e); }
}

 
 
 
 
 

let _allCoursesCache = [];

async function fetchAllPublishedCourses() {
  var API_URL = window.VOLTA_API_BASE || window.location.origin;
  var resp = await fetch(API_URL + '/api/courses');
  if (!resp.ok) throw new Error('Server returned ' + resp.status);
  var data = await resp.json();
  return data.courses || [];
}

async function fetchMyEnrolledCourses() {
  var me = (store.session || '').toLowerCase();
  if (!me) return [];
  var API_URL = window.VOLTA_API_BASE || window.location.origin;
  var resp = await fetch(API_URL + '/api/courses/enrolled?user=' + encodeURIComponent(me));
  if (!resp.ok) throw new Error('Server returned ' + resp.status);
  var data = await resp.json();
  return data.courses || [];
}

function isEnrolledInCourse(courseId, enrolledList) {
  if (!enrolledList) return false;
  return enrolledList.some(function (c) { return String(c.id) === String(courseId); });
}

function escapeHtml(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderCourseCard(c, opts) {
  opts = opts || {};
  var ar = (store.lang === 'ar');
  var isEnrolled = opts.isEnrolled || false;
  var isBrowse = opts.context === 'browse';
  var enrolledCount = c.enrolledCount != null ? c.enrolledCount : (Array.isArray(c.enrolledAthletes) ? c.enrolledAthletes.length : 0);
  var max = c.maxAthletes || 0;
  var isFull = max > 0 && enrolledCount >= max;
  var typeLabel = c.type === 'video' ? (ar ? 'فيديو' : 'Video') : c.type === 'plan' ? (ar ? 'خطة' : 'Plan') : (ar ? 'مقال' : 'Article');
  var priceLabel = c.price > 0 ? (c.price + ' ' + (c.currency || 'USD')) : (ar ? 'مجاني' : 'Free');
  var capacityLabel = max > 0 ? (enrolledCount + ' / ' + max) : (enrolledCount + ' ' + (ar ? 'مشترك' : 'joined'));
  var levelLabel = c.skillLevel ? '<span><i class="fa-solid fa-signal"></i> ' + escapeHtml(c.skillLevel) + '</span>' : '';
  var durationLabel = c.duration ? '<span><i class="fa-solid fa-clock"></i> ' + escapeHtml(c.duration) + '</span>' : '';
  var coachName = c.coachName || (c.coachEmail ? c.coachEmail.split('@')[0] : (ar ? 'مدرب' : 'Coach'));
  var coachInitial = (coachName || '?').charAt(0).toUpperCase();

  var actionHtml = '';
  if (isEnrolled) {
    if (c.url) {
      actionHtml += '<a href="' + escapeHtml(c.url) + '" target="_blank" class="volta-course-open-btn"><i class="fa-solid fa-play"></i> ' + (ar ? 'فتح' : 'Open') + '</a>';
    }
    actionHtml += '<button class="volta-course-details-btn" onclick="showCourseDetails(' + c.id + ', true)"><i class="fa-solid fa-comment-dots"></i> ' + (ar ? 'محادثة' : 'Chat') + '</button>';
    if (opts.context === 'my-courses') {
      actionHtml += '<button class="volta-course-leave-btn" onclick="leaveCourse(' + c.id + ')"><i class="fa-solid fa-right-from-bracket"></i> ' + (ar ? 'مغادرة' : 'Leave') + '</button>';
    }
  } else {
    if (isFull) {
      actionHtml += '<button class="volta-course-join-btn" disabled><i class="fa-solid fa-lock"></i> ' + (ar ? 'مكتمل' : 'Full') + '</button>';
    } else {
      actionHtml += '<button class="volta-course-join-btn" onclick="enrollCourse(' + c.id + ')"><i class="fa-solid fa-plus"></i> ' + (ar ? 'انضمام' : 'Join') + '</button>';
    }
    actionHtml += '<button class="volta-course-details-btn" onclick="showCourseDetails(' + c.id + ', false)"><i class="fa-solid fa-circle-info"></i> ' + (ar ? 'تفاصيل' : 'Details') + '</button>';
  }

  var cardClasses = 'volta-course-card';
  if (isEnrolled && isBrowse) cardClasses += ' volta-course-card-enrolled';
  var enrolledOverlay = (isEnrolled && isBrowse) ? '<div class="volta-course-card-overlay"><i class="fa-solid fa-circle-check"></i> <span>' + (ar ? 'أنت مشترك في هذه الدورة' : 'You\'re already in this course') + '</span></div>' : '';

  return '<div class="' + cardClasses + '">' + enrolledOverlay +
    '<div class="volta-course-card-header">' +
      '<h4 class="volta-course-card-title">' + escapeHtml(c.title || '') + '</h4>' +
      '<span class="volta-course-card-type">' + typeLabel + '</span>' +
    '</div>' +
    '<p class="volta-course-card-desc">' + escapeHtml(c.description || c.message || '') + '</p>' +
    '<div class="volta-course-card-meta">' + levelLabel + durationLabel + '<span><i class="fa-solid fa-users"></i> ' + capacityLabel + '</span></div>' +
    '<div class="volta-course-card-coach">' +
      '<div class="volta-course-card-coach-avatar">' + coachInitial + '</div>' +
      '<div style="min-width:0;flex:1;">' +
        '<div class="volta-course-card-coach-name">' + escapeHtml(coachName) + '</div>' +
      '</div>' +
    '</div>' +
    '<div class="volta-course-card-footer">' +
      '<div>' +
        '<div class="volta-course-card-price ' + (c.price > 0 ? '' : 'free') + '">' + priceLabel + '</div>' +
        '<div class="volta-course-card-capacity ' + (isFull ? 'full' : '') + '">' + capacityLabel + '</div>' +
      '</div>' +
      '<div class="volta-course-card-actions">' + actionHtml + '</div>' +
    '</div>' +
  '</div>';
}

async function renderAthleteCourses() {
  var ar = (store.lang === 'ar');
  var list = document.getElementById('browse-courses-list');
  if (!list) return;
  var enrolled = [];
  try { enrolled = await fetchMyEnrolledCourses(); } catch (e) {}
  try {
    _allCoursesCache = await fetchAllPublishedCourses();
  } catch (e) {
    _allCoursesCache = [];
    list.innerHTML = '<p style="color:var(--muted);font-size:.88rem;text-align:center;padding:20px;">' + (ar ? 'تعذّر تحميل الدورات. تأكد من اتصالك بالإنترنت.' : 'Could not load courses. Check your connection.') + '</p>';
    return;
  }
  if (_allCoursesCache.length === 0) {
    list.innerHTML = '<div class="volta-course-empty"><i class="fa-solid fa-store"></i><p>' + (ar ? 'لا توجد دورات منشورة بعد' : 'No courses published yet') + '</p><p class="small">' + (ar ? 'تابع لاحقاً!' : 'Check back soon!') + '</p></div>';
    return;
  }
  list.innerHTML = '<div class="volta-courses-grid">' + _allCoursesCache.map(function (c) {
    return renderCourseCard(c, { isEnrolled: isEnrolledInCourse(c.id, enrolled), context: 'browse' });
  }).join('') + '</div>';
  setTimeout(applyTranslations, 0);
}

async function renderMyEnrolledCourses() {
  var ar = (store.lang === 'ar');
  var list = document.getElementById('my-courses-list');
  if (!list) return;
  var courses = [];
  try { courses = await fetchMyEnrolledCourses(); } catch (e) {
    list.innerHTML = '<p style="color:var(--muted);font-size:.88rem;text-align:center;padding:20px;">' + (ar ? 'تعذّر تحميل دوراتك.' : 'Could not load your courses.') + '</p>';
    return;
  }
  if (courses.length === 0) {
    list.innerHTML = '<div class="volta-course-empty"><i class="fa-solid fa-graduation-cap"></i><p>' + (ar ? 'لست مشتركاً في دورات بعد' : 'Not enrolled in any courses yet') + '</p><p class="small">' + (ar ? 'تصفح الدورات أدناه!' : 'Browse courses below!') + '</p></div>';
    return;
  }
  list.innerHTML = '<div class="volta-courses-grid">' + courses.map(function (c) {
    return renderCourseCard(c, { isEnrolled: true, context: 'my-courses' });
  }).join('') + '</div>';
  setTimeout(applyTranslations, 0);
}

function showCourseDetails(courseId, isEnrolled) {
  var c = _allCoursesCache.find(function (x) { return String(x.id) === String(courseId); });
  if (!c) { alert('Course not found.'); return; }
  var ar = (store.lang === 'ar');
  ensureCourseDetailsModal();
  var typeLabel = c.type === 'video' ? (ar ? 'فيديو' : 'Video') : c.type === 'plan' ? (ar ? 'خطة' : 'Plan') : (ar ? 'مقال' : 'Article');
  var priceLabel = c.price > 0 ? (c.price + ' ' + (c.currency || 'USD')) : (ar ? 'مجاني' : 'FREE');
  var isFree = !(c.price > 0);
  var coachName = c.coachName || (c.coachEmail ? c.coachEmail.split('@')[0] : (ar ? 'مدرب' : 'Coach'));
  var coachInitial = (coachName || '?').charAt(0).toUpperCase();
  var enrolledCount = c.enrolledCount != null ? c.enrolledCount : (Array.isArray(c.enrolledAthletes) ? c.enrolledAthletes.length : 0);
  var max = c.maxAthletes || 0;
  var capacityText = max > 0 ? (enrolledCount + ' / ' + max + ' ' + (ar ? 'رياضي' : 'athletes')) : (enrolledCount + ' ' + (ar ? 'مشترك' : 'enrolled'));
  var skillLevel = c.skillLevel || (ar ? 'الكل' : 'All levels');
  var duration = c.duration || (ar ? 'حسب الوتيرة' : 'Self-paced');

  var actionsHtml = '';
  if (isEnrolled) {
    if (c.url) {
      actionsHtml += '<a href="' + escapeHtml(c.url) + '" target="_blank" class="btn primary"><i class="fa-solid fa-play"></i> ' + (ar ? 'فتح الدورة' : 'Open Course') + '</a>';
    }
    if (c.coachEmail) {
      actionsHtml += '<button class="btn ghost" onclick="closeModal(\'course-details-modal\');VoltaChat.openWith(\'' + escapeHtml(c.coachEmail) + '\', \'' + escapeHtml(coachName).replace(/'/g, "\\\'") + '\')"><i class="fa-solid fa-comment-dots"></i> ' + (ar ? 'محادثة المدرب' : 'Message Coach') + '</button>';
    }
    actionsHtml += '<button class="btn ghost" onclick="closeModal(\'course-details-modal\');leaveCourse(' + c.id + ')" style="color:var(--red);"><i class="fa-solid fa-right-from-bracket"></i> ' + (ar ? 'مغادرة الدورة' : 'Leave Course') + '</button>';
  } else {
    var isFull = max > 0 && enrolledCount >= max;
    if (isFull) {
      actionsHtml += '<button class="btn primary" disabled style="opacity:.5;cursor:not-allowed;"><i class="fa-solid fa-lock"></i> ' + (ar ? 'الدورة مكتملة' : 'Course Full') + '</button>';
    } else {
      actionsHtml += '<button class="btn primary" onclick="closeModal(\'course-details-modal\');enrollCourse(' + c.id + ')"><i class="fa-solid fa-plus"></i> ' + (ar ? 'انضمام للدورة' : 'Join Course') + '</button>';
    }
    actionsHtml += '<button class="btn ghost" onclick="closeModal(\'course-details-modal\')">' + (ar ? 'إغلاق' : 'Close') + '</button>';
  }

  var body = document.getElementById('course-details-modal-body');
  body.innerHTML =
    '<div class="course-details-hero">' +
      '<button class="modal-close" onclick="closeModal(\'course-details-modal\')"></button>' +
      '<span class="type-pill">' + typeLabel + '</span>' +
      '<h3>' + escapeHtml(c.title || '') + '</h3>' +
      '<div class="price-row"><span class="price ' + (isFree ? 'free' : '') + '">' + priceLabel + '</span></div>' +
    '</div>' +
    '<div class="course-details-body">' +
      (c.coachEmail || coachName ? '<div class="course-details-coach"><div class="course-details-coach-avatar">' + coachInitial + '</div><div style="min-width:0;flex:1;"><div class="course-details-coach-name">' + escapeHtml(coachName) + '</div>' + (c.coachEmail ? '<div class="course-details-coach-email">' + escapeHtml(c.coachEmail) + '</div>' : '') + '</div></div>' : '') +
      '<p class="course-details-desc">' + escapeHtml(c.description || c.message || '') + '</p>' +
      '<div class="course-details-meta">' +
        '<div class="course-details-meta-item"><div class="label">' + (ar ? 'المستوى' : 'Level') + '</div><div class="value">' + escapeHtml(skillLevel) + '</div></div>' +
        '<div class="course-details-meta-item"><div class="label">' + (ar ? 'المدة' : 'Duration') + '</div><div class="value">' + escapeHtml(duration) + '</div></div>' +
        '<div class="course-details-meta-item"><div class="label">' + (ar ? 'السعة' : 'Capacity') + '</div><div class="value">' + capacityText + '</div></div>' +
        '<div class="course-details-meta-item"><div class="label">' + (ar ? 'النوع' : 'Type') + '</div><div class="value">' + escapeHtml(typeLabel) + '</div></div>' +
      '</div>' +
      '<div class="course-details-actions">' + actionsHtml + '</div>' +
    '</div>';
  openModal('course-details-modal');
}

function ensureCourseDetailsModal() {
  if (document.getElementById('course-details-modal')) return;
  var m = document.createElement('div');
  m.id = 'course-details-modal';
  m.className = 'modal-overlay';
  m.innerHTML = '<div class="modal-content"><div id="course-details-modal-body"></div></div>';
  document.body.appendChild(m);
  m.addEventListener('click', function (e) {
    if (e.target === m) closeModal('course-details-modal');
  });
}

async function enrollCourse(courseId) {
  var ar = (store.lang === 'ar');
  var me = (store.session || '').toLowerCase();
  if (!me) { alert(ar ? 'الرجاء تسجيل الدخول أولاً.' : 'Please log in first.'); return; }
  var c = _allCoursesCache.find(function (x) { return String(x.id) === String(courseId); });
  if (!c) { alert(ar ? 'الدورة غير موجودة.' : 'Course not found.'); return; }

  var API_URL = window.VOLTA_API_BASE || window.location.origin;
  try {
    var resp = await fetch(API_URL + '/api/courses/enroll', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ courseId: courseId, userEmail: me, userName: (currentUser().profile && currentUser().profile.name) || me })
    });
    var data = await resp.json();
    if (resp.ok && data.success) {
      alert(ar ? 'تم الاشتراك بنجاح! تجد الدورة في "دوراتي".' : 'Joined successfully! Find it in "My Courses".');
      await renderMyEnrolledCourses();
      await renderAthleteCourses();
    } else if (resp.status === 404) {
      alert(ar ? 'الدورة غير موجودة على الخادم.' : 'Course not found on server.');
    } else if (resp.status === 409) {
      alert(ar ? 'الدورة مكتملة.' : 'Course is full.');
    } else {
      alert((ar ? 'فشل الاشتراك: ' : 'Join failed: ') + (data.error || ''));
    }
  } catch (e) {
    alert(ar ? 'فشل الاتصال بالخادم. تأكد من اتصالك بالإنترنت.' : 'Could not connect to server. Check your connection.');
  }
}

async function leaveCourse(courseId) {
  var ar = (store.lang === 'ar');
  var me = (store.session || '').toLowerCase();
  if (!me) return;
  var c = _allCoursesCache.find(function (x) { return String(x.id) === String(courseId); });
  if (!c) return;
  var confirmMsg = ar ? 'هل أنت متأكد أنك تريد مغادرة "' + (c.title || '') + '"؟' : 'Are you sure you want to leave "' + (c.title || '') + '"?';
  if (!confirm(confirmMsg)) return;

  var API_URL = window.VOLTA_API_BASE || window.location.origin;
  try {
    var resp = await fetch(API_URL + '/api/courses/leave', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ courseId: courseId, userEmail: me })
    });
    if (resp.ok) {
      alert(ar ? 'غادرت الدورة.' : 'You left the course.');
      await renderMyEnrolledCourses();
      await renderAthleteCourses();
    } else {
      alert(ar ? 'فشل مغادرة الدورة.' : 'Failed to leave course.');
    }
  } catch (e) {
    alert(ar ? 'فشل الاتصال بالخادم.' : 'Could not connect to server.');
  }
}

function getCoachPlans() {
  try {
    const saved = JSON.parse(localStorage.getItem(COACH_PLANS_KEY) || 'null');
    if (saved && Array.isArray(saved)) return saved;
  } catch(e) {}
  return JSON.parse(JSON.stringify(DEFAULT_COACH_PLANS));
}
function saveCoachPlans(plans) { localStorage.setItem(COACH_PLANS_KEY, JSON.stringify(plans)); }
function renderCoachPlans() {
  const grid = document.getElementById('coach-plans-grid');
  if (!grid) return;
  const isAr = (store.lang === 'ar');
  const plans = getCoachPlans();
  const athleteWord = isAr ? 'رياضي' : 'athlete';
  const athletesWord = isAr ? 'رياضيون' : 'athletes';
  const viewLabel = isAr ? 'عرض' : 'View';
  const newPlanLabel = isAr ? 'خطة جديدة' : 'New plan';
  grid.innerHTML = plans.map((p, i) => {
    const name = (isAr && p.nameAr) ? p.nameAr : p.name;
    const category = (isAr && p.categoryAr) ? p.categoryAr : p.category;
    const difficulty = (isAr && p.difficultyAr) ? p.difficultyAr : p.difficulty;
    const duration = (isAr && p.durationAr) ? p.durationAr : p.duration;
    const sessions = (isAr && p.sessionsAr) ? p.sessionsAr : p.sessions;
    const athleteCount = p.athletes || 0;
    return `
    <div class="plan-card">
      <div class="plan-icon"><i class="fa-solid fa-clipboard-list"></i></div>
      <b>${name}</b>
      <small>${category}</small>
      <div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:4px;">
        <span style="font-size:.7rem;background:var(--accent-soft);color:var(--accent);padding:2px 8px;border-radius:8px;">${difficulty}</span>
        <span style="font-size:.7rem;background:var(--bg);color:var(--muted);padding:2px 8px;border-radius:8px;">${duration}</span>
        <span style="font-size:.7rem;background:var(--bg);color:var(--muted);padding:2px 8px;border-radius:8px;">${sessions}</span>
      </div>
      <div class="plan-foot">
        <span>${athleteCount} ${athleteCount === 1 ? athleteWord : athletesWord}</span>
        <button class="btn ghost small" onclick="viewPlanDetails(${i})">${viewLabel}</button>
        ${p.isDefault ? '' : `<button class="btn ghost small" onclick="deletePlan(${i})" style="color:var(--red);"><i class="fa-solid fa-trash"></i></button>`}
      </div>
    </div>
  `;
  }).join('') + `<button class="plan-card new" onclick="openNewPlanModal()"><i class="fa-solid fa-plus"></i><span>${newPlanLabel}</span></button>`;
}
function openNewPlanModal() {
  document.getElementById('np-name').value = '';
  document.getElementById('np-category').value = '';
  document.getElementById('np-difficulty').value = '';
  document.getElementById('np-duration').value = '';
  document.getElementById('np-sessions').value = '';
  document.getElementById('np-goal').value = '';
  document.getElementById('np-equipment').value = 'Bodyweight Only';
  document.getElementById('np-desc').value = '';
  document.getElementById('np-autogen').checked = true;
  document.getElementById('np-preview').style.display = 'none';
  document.getElementById('np-preview').innerHTML = '';
  document.querySelectorAll('#np-focus-chips .focus-chip').forEach(c => c.classList.remove('selected'));
  document.getElementById('new-plan-msg').textContent = '';
   
  const form = document.querySelector('#new-plan-modal form');
  if (form) form.removeAttribute('data-edit-idx');
  const modalH3 = document.querySelector('#new-plan-modal h3');
  if (modalH3) modalH3.innerHTML = '<i class="fa-solid fa-clipboard-list"></i> Create New Training Plan';
  const submitBtn = document.querySelector('#new-plan-modal form button[type="submit"]');
  if (submitBtn) submitBtn.innerHTML = '<i class="fa-solid fa-plus"></i> Create Plan';
  openModal('new-plan-modal');
}
function updatePlanGoalOptions() {
   
  const cat = document.getElementById('np-category').value;
  const goalSel = document.getElementById('np-goal');
  if (!cat) return;
   
  const suggestions = {
    'Running': 'Improve Endurance', 'Cycling': 'Improve Endurance', 'Swimming': 'Improve Endurance',
    'Triathlon': 'Improve Endurance', 'Rowing': 'Improve Endurance',
    'Strength': 'Increase Strength', 'CrossFit': 'Sports Performance',
    'HIIT': 'Lose Weight', 'Boxing': 'Sports Performance', 'Martial Arts': 'Sports Performance',
    'Football': 'Sports Performance', 'Basketball': 'Sports Performance', 'Tennis': 'Sports Performance',
    'Yoga': 'Enhance Mobility', 'Pilates': 'Enhance Mobility',
    'Rehabilitation': 'Rehabilitation', 'General Fitness': 'Maintain Fitness'
  };
  if (suggestions[cat] && !goalSel.value) goalSel.value = suggestions[cat];
}
function generatePlanWorkouts(category, goal, focus, sessions, equipment) {
  const sessCount = parseInt(sessions) || 4;
  const library = {
    'Running': ['Easy Zone 2 run','Tempo run','Interval 400m repeats','Hill sprints','Long slow distance','Fartlek','Recovery jog','Stride-outs'],
    'Cycling': ['Zone 2 steady ride','Threshold intervals','Hill repeats','Recovery spin','Long endurance ride','Sprint intervals','Sweet spot','Cadena drills'],
    'Swimming': ['Freestyle drills','Interval 100m repeats','Kick set','Pull set','Easy cooldown swim','Pace 50m sprints','Distance swim','Technique work'],
    'Strength': ['Squat 5x5','Bench Press 4x6','Deadlift 3x5','Overhead Press','Barbell Rows','Pull-ups','Romanian Deadlift','Accessory circuit'],
    'HIIT': ['Tabata (20/10)','EMOM 12 min','AMRAP 15 min','Sprint intervals','Circuit 5 rounds','Battle ropes','Box jumps','Burpees'],
    'CrossFit': ['WOD Cindy','Deadlift 5-3-1','Kipping pull-ups','Thrusters','Wall balls','Row intervals','Double-unders','Muscle-up drills'],
    'Yoga': ['Sun salutations','Vinyasa flow','Hip openers','Balance poses','Restorative','Inversion practice','Pranayama','Cool-down stretch'],
    'Pilates': ['Hundred','Roll-up','Leg circles','Swan dive','Side kicks','Plank series','Bridge','Cool-down'],
    'Boxing': ['Shadow boxing','Heavy bag rounds','Mitt work','Footwork drills','Conditioning','Jump rope','Defense drills','Sparring'],
    'Martial Arts': ['Shadow rounds','Pad work','Grappling drills','Cardio conditioning','Technique sparring','Mobility','Bag work','Recovery'],
    'Football': ['Sprint drills','Agility ladder','Passing drills','Conditioning','Plyometrics','Strength upper','Strength lower','Recovery'],
    'Basketball': ['Court sprints','Vertical jumps','Shooting drills','Defensive slides','Plyometrics','Strength upper','Conditioning','Recovery'],
    'Tennis': ['Court sprints','Serve practice','Groundstroke drills','Volley drills','Footwork ladder','Core circuit','Mobility','Recovery'],
    'Rowing': ['Steady state 6km','Interval 500m','Tech drills','UT2 10km','Race pace 2km','Core circuit','Mobility','Recovery'],
    'Triathlon': ['Brick session','Swim intervals','Zone 2 ride','Easy run','Open water swim','Long ride','Transition practice','Recovery'],
    'Rehabilitation': ['Mobility flow','Light resistance band','Stability work','Range of motion','Glute activation','Core stability','Foam rolling','Easy walk'],
    'General Fitness': ['Full-body strength','Cardio intervals','Mobility flow','Core circuit','Active recovery','Plyometrics','Flexibility','Conditioning']
  };
  const pool = library[category] || library['General Fitness'];
   
  const out = [];
  const used = new Set();
  for (let i = 0; i < Math.max(sessCount, 1); i++) {
    let pick = pool[i % pool.length];
    if (used.has(pick)) pick = pool[(i + 3) % pool.length];
    used.add(pick);
    out.push(pick);
  }
  return out;
}
function createPlan(e) {
  e.preventDefault();
  const name = document.getElementById('np-name').value.trim();
  const category = document.getElementById('np-category').value;
  const difficulty = document.getElementById('np-difficulty').value;
  const duration = document.getElementById('np-duration').value;
  const sessions = document.getElementById('np-sessions').value;
  const goal = document.getElementById('np-goal').value;
  const equipment = document.getElementById('np-equipment').value;
  const desc = document.getElementById('np-desc').value.trim();
  const focus = Array.from(document.querySelectorAll('#np-focus-chips .focus-chip.selected')).map(c => c.textContent.trim());
  const autogen = document.getElementById('np-autogen').checked;
  const form = document.querySelector('#new-plan-modal form');
  const editIdx = form && form.hasAttribute('data-edit-idx') ? parseInt(form.getAttribute('data-edit-idx')) : null;

  if (!name || !category || !difficulty || !duration || !sessions || !goal) {
    const msg = document.getElementById('new-plan-msg');
    msg.style.color = 'var(--red)';
    msg.textContent = 'Please fill in all required fields.';
    return false;
  }

  const workouts = autogen ? generatePlanWorkouts(category, goal, focus, sessions, equipment) : [];
  const plans = getCoachPlans();

  if (editIdx !== null && !isNaN(editIdx) && plans[editIdx]) {
     
    const existing = plans[editIdx];
    plans[editIdx] = Object.assign({}, existing, {
      name, category, difficulty, duration, sessions, goal, equipment, focus, desc, workouts
    });
    saveCoachPlans(plans);
    renderCoachPlans();
    closeModal('new-plan-modal');
    const pageSub = document.querySelector('#tab-coach-plans .page-sub');
    if (pageSub) {
      const original = 'Reusable plans you\'ve built for your roster.';
      pageSub.style.color = 'var(--green)';
      pageSub.innerHTML = '<i class="fa-solid fa-circle-check"></i> "' + name + '" updated successfully.';
      setTimeout(() => { pageSub.style.color = ''; pageSub.textContent = original; }, 4000);
    }
  } else {
     
    const plan = {
      name, category, difficulty, duration, sessions, goal, equipment, focus, desc,
      workouts, athletes: 0, createdAt: Date.now()
    };
    plans.push(plan);
    saveCoachPlans(plans);
    renderCoachPlans();
    closeModal('new-plan-modal');
    const pageSub = document.querySelector('#tab-coach-plans .page-sub');
    if (pageSub) {
      const original = 'Reusable plans you\'ve built for your roster.';
      pageSub.style.color = 'var(--green)';
      pageSub.innerHTML = '<i class="fa-solid fa-circle-check"></i> "' + name + '" created successfully and added to your plans.';
      setTimeout(() => { pageSub.style.color = ''; pageSub.textContent = original; }, 4000);
    }
  }
  return false;
}
function deletePlan(idx) {
  const plans = getCoachPlans();
  if (idx < 0 || idx >= plans.length) return;
  if (plans[idx].isDefault) return;
  if (!confirm('Delete "' + plans[idx].name + '"? This cannot be undone.')) return;
  plans.splice(idx, 1);
  saveCoachPlans(plans);
  renderCoachPlans();
}
function viewPlanDetails(idx) {
  const plans = getCoachPlans();
  if (idx < 0 || idx >= plans.length) return;
  const p = plans[idx];
  const modal = document.getElementById('goal-modal') || null;
   
  let detail = document.getElementById('plan-detail-modal');
  if (!detail) {
    detail = document.createElement('div');
    detail.id = 'plan-detail-modal';
    detail.className = 'modal-overlay';
    detail.style.zIndex = '10003';
    detail.innerHTML = '<div class="modal-content" style="max-width:520px;"><button class="modal-close" onclick="closeModal(\'plan-detail-modal\')"></button><div id="plan-detail-body"></div></div>';
    document.body.appendChild(detail);
  }
  document.getElementById('plan-detail-body').innerHTML = `
    <h3><i class="fa-solid fa-clipboard-list"></i> ${p.name}</h3>
    <div style="display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 14px;">
      <span style="font-size:.75rem;background:var(--accent-soft);color:var(--accent);padding:3px 10px;border-radius:10px;">${p.category}</span>
      <span style="font-size:.75rem;background:var(--bg);color:var(--muted);padding:3px 10px;border-radius:10px;">${p.difficulty}</span>
      <span style="font-size:.75rem;background:var(--bg);color:var(--muted);padding:3px 10px;border-radius:10px;">${p.duration}</span>
      <span style="font-size:.75rem;background:var(--bg);color:var(--muted);padding:3px 10px;border-radius:10px;">${p.sessions}</span>
      <span style="font-size:.75rem;background:var(--bg);color:var(--muted);padding:3px 10px;border-radius:10px;">${p.goal}</span>
    </div>
    ${p.equipment ? `<p style="font-size:.88rem;color:var(--muted);margin-bottom:6px;"><b style="color:var(--text);">Equipment:</b> ${p.equipment}</p>` : ''}
    ${p.focus && p.focus.length ? `<p style="font-size:.88rem;color:var(--muted);margin-bottom:6px;"><b style="color:var(--text);">Focus:</b> ${p.focus.join(', ')}</p>` : ''}
    ${p.desc ? `<p style="font-size:.88rem;color:var(--muted);margin-bottom:14px;line-height:1.55;">${p.desc}</p>` : ''}
    <h4><i class="fa-solid fa-list-check"></i> Weekly Workouts</h4>
    ${p.workouts && p.workouts.length ? '<ol style="margin-left:20px;line-height:1.9;font-size:.9rem;">' + p.workouts.map(w => '<li>' + w + '</li>').join('') + '</ol>' : '<p style="font-size:.88rem;color:var(--muted);">No workouts generated. Edit the plan to add sessions.</p>'}
    <div style="margin-top:16px;display:flex;gap:10px;">
      <button class="btn ghost" onclick="closeModal('plan-detail-modal')" style="flex:1;">Close</button>
      ${p.isDefault ? '' : '<button class="btn primary" onclick="closeModal(\'plan-detail-modal\'); openEditPlanModal(' + idx + ')" style="flex:1;"><i class="fa-solid fa-pen"></i> Edit</button>'}
    </div>
  `;
  openModal('plan-detail-modal');
}
function openEditPlanModal(idx) {
   
  const plans = getCoachPlans();
  const p = plans[idx];
  if (!p || p.isDefault) return;
  openNewPlanModal();
  document.getElementById('np-name').value = p.name || '';
  document.getElementById('np-category').value = p.category || '';
  document.getElementById('np-difficulty').value = p.difficulty || '';
  document.getElementById('np-duration').value = p.duration || '';
  document.getElementById('np-sessions').value = p.sessions || '';
  document.getElementById('np-goal').value = p.goal || '';
  document.getElementById('np-equipment').value = p.equipment || 'Bodyweight Only';
  document.getElementById('np-desc').value = p.desc || '';
  document.querySelectorAll('#np-focus-chips .focus-chip').forEach(c => {
    if (p.focus && p.focus.includes(c.textContent.trim())) c.classList.add('selected');
  });
   
  const form = document.querySelector('#new-plan-modal form');
  form.setAttribute('data-edit-idx', idx);
  form.querySelector('button[type="submit"]').innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Save Changes';
  document.querySelector('#new-plan-modal h3').innerHTML = '<i class="fa-solid fa-pen"></i> Edit Training Plan';
}
function logoutCoach() {
  localStorage.removeItem(COACH_SESSION_KEY);
  try { if (window.VoltaGoogle) window.VoltaGoogle.signOutIfAny(); } catch (e) {}
   
  showScreen('screen-landing');
  showCoachTab('coach-home');
  switchCoachAuthTab('login');
  document.getElementById('coach-email').value = '';
  document.getElementById('coach-password').value = '';
  updateAppVisibility();
}
function handleCoachFirebaseUser(firebaseUser) {
  if (!firebaseUser || !firebaseUser.email) return false;
  const email = String(firebaseUser.email).trim().toLowerCase();
  if (!email) return false;
  const users = getCoachUsers();
  const previous = users[email] || {};
  const fullName = firebaseUser.displayName || previous.fullName || email.split('@')[0];
  users[email] = Object.assign({}, previous, {
    fullName: fullName,
    email: email,
    cert: previous.cert || 'Not provided',
    specialty: previous.specialty || 'General Fitness',
    google: true,
    firebaseUid: firebaseUser.uid || previous.firebaseUid || null
  });
  saveCoachUsers(users);
  localStorage.setItem(COACH_SESSION_KEY, email);
  try { localStorage.setItem('volta_fb_on', '1'); localStorage.setItem('volta_fb_role', 'coach'); } catch (e) {}
  showCoachMsg('Welcome, Coach! Loading…', 'ok');
  enterCoachApp(users[email]);
  return true;
}
window.handleCoachFirebaseUser = handleCoachFirebaseUser;
function coachGoogleLogin() {
  if (!window.VoltaGoogle || !window.VoltaGoogle.isConfigured || !window.VoltaGoogle.isConfigured()) {
    showCoachMsg('Google sign-in is not configured in Firebase.', 'error');
    return false;
  }
  window.VoltaGoogle.signInWithGoogle('coach').then(function (user) {
    if (user) handleCoachFirebaseUser(user);
  }).catch(function (error) {
    showCoachMsg(window.VoltaGoogle.authErrorText ? window.VoltaGoogle.authErrorText(error, 'coach') : 'Google sign-in failed.', 'error');
  });
  return false;
}
function getCoachAthletes() { const coachEmail = localStorage.getItem(COACH_SESSION_KEY); try { const all = JSON.parse(localStorage.getItem(COACH_ATHLETES_KEY) || '{}'); return all[coachEmail] || []; } catch(e) { return []; } }
function saveCoachAthletes(athletes) { const coachEmail = localStorage.getItem(COACH_SESSION_KEY); const all = JSON.parse(localStorage.getItem(COACH_ATHLETES_KEY) || '{}'); all[coachEmail] = athletes; localStorage.setItem(COACH_ATHLETES_KEY, JSON.stringify(all)); }
function openAddAthleteModal() { document.getElementById('add-athlete-name').value = ''; document.getElementById('add-athlete-sport').value = ''; document.getElementById('add-athlete-level').value = ''; document.getElementById('add-athlete-email').value = ''; document.getElementById('add-athlete-notes').value = ''; document.getElementById('add-athlete-msg').textContent = ''; openModal('add-athlete-modal'); }
function addAthlete(e) {
  e.preventDefault();
  const name = document.getElementById('add-athlete-name').value.trim();
  const sport = document.getElementById('add-athlete-sport').value;
  const level = document.getElementById('add-athlete-level').value;
  const email = document.getElementById('add-athlete-email').value.trim();
  const notes = document.getElementById('add-athlete-notes').value.trim();
  if (!name || !sport || !level) { document.getElementById('add-athlete-msg').textContent = 'Please fill in all required fields.'; document.getElementById('add-athlete-msg').className = 'msg error'; return false; }
   
  const isAr = (store.lang === 'ar');
  if (!email) {
    document.getElementById('add-athlete-msg').textContent = isAr ? 'يرجى إدخال بريد إلكتروني.' : 'Please enter an email address.';
    document.getElementById('add-athlete-msg').className = 'msg error';
    return false;
  }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    document.getElementById('add-athlete-msg').textContent = isAr ? 'يرجى إدخال بريد إلكتروني صالح.' : 'Please enter a valid email address.';
    document.getElementById('add-athlete-msg').className = 'msg error';
    return false;
  }
   
  const existing = getCoachAthletes();
  if (existing.some(a => (a.email || '').toLowerCase() === email.toLowerCase())) {
    document.getElementById('add-athlete-msg').textContent = isAr ? 'هذا الرياضي موجود بالفعل في قائمتك.' : 'This athlete is already in your roster.';
    document.getElementById('add-athlete-msg').className = 'msg error';
    return false;
  }
  const athletes = getCoachAthletes();
  const initials = name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0,2);
  athletes.push({ id: Date.now(), name, sport, level, email, notes, initials, streak: 0, sessions: 0, status: 'new', addedAt: new Date().toISOString(), sessionLog: [], assignedPlan: null, lastSessionDate: null, goals: '', injuryNotes: '', phone: '' });
  saveCoachAthletes(athletes);
  closeModal('add-athlete-modal');
  renderCoachAthletes(); updateCoachStats(); renderCoachSessionsTable();
  return false;
}
function removeAthlete(id) { let a = getCoachAthletes(); a = a.filter(x => x.id !== id); saveCoachAthletes(a); renderCoachAthletes(); updateCoachStats(); renderCoachSessionsTable(); }
function renderCoachAthletes() {
  const athletes = getCoachAthletes();
  const grid = document.getElementById('coach-athletes-grid');
  const noEl = document.getElementById('coach-no-athletes');
  const countEl = document.getElementById('coach-athlete-count');
  const profileCountEl = document.getElementById('coach-profile-athlete-count');
  const isAr = (store.lang === 'ar');
  const athleteWord = isAr ? 'رياضي' : 'athlete';
  const athleteWordPlural = isAr ? 'رياضيون' : 'athletes';
  if (countEl) countEl.textContent = athletes.length + ' ' + (athletes.length === 1 ? athleteWord : athleteWordPlural);
  if (profileCountEl) { profileCountEl.textContent = athletes.length + ' ' + (athletes.length === 1 ? athleteWord : athleteWordPlural); profileCountEl.setAttribute('data-ar', athletes.length + ' رياضياً'); }
  if (athletes.length === 0) { grid.innerHTML = ''; noEl.style.display = 'block'; return; }
  noEl.style.display = 'none';
  const statusLabels = isAr ? { 'on-track': 'على المسار', 'needs-attention': 'بحاجة لاهتمام', 'new': 'جديد' } : { 'on-track': 'On track', 'needs-attention': 'Needs attention', 'new': 'New' };
  const streakLabel = isAr ? 'يوم في السلسلة' : '-day streak';
  const sessionsLabel = isAr ? 'جلسة' : 'sessions';
  const logLabel = isAr ? 'تسجيل جلسة' : 'Log Session';
  const statusLabel = isAr ? 'تغيير الحالة' : 'Change Status';
  const detailsLabel = isAr ? 'التفاصيل' : 'Details';
  grid.innerHTML = athletes.map(a => {
    const bc = a.status === 'on-track' ? 'badge-on-track' : a.status === 'needs-attention' ? 'badge-needs-attention' : 'badge-new';
    const statusKey = a.status || 'new';
    const bt = statusLabels[statusKey];
    const planBadge = a.assignedPlan ? `<span style="font-size:.7rem;background:var(--accent-soft);color:var(--accent);padding:2px 8px;border-radius:8px;margin-left:4px;"><i class="fa-solid fa-clipboard-list" style="font-size:.6rem;"></i> ${a.assignedPlan}</span>` : '';
     
    const paidBadge = a.paid ? `<span class="athlete-paid-badge" title="${isAr ? 'مدفوع' : 'Paid'} $${a.paidAmount}"><i class="fa-solid fa-circle-check" style="font-size:.6rem;"></i> ${isAr ? 'مدفوع' : 'Paid'}</span>` : '';
    return `<div class="athlete-card" style="cursor:pointer;" onclick="openAthleteDetail(${a.id})"><div class="avatar">${a.initials}</div><div class="a-body"><div class="a-top"><b>${a.name}</b><span class="badge ${bc}">${bt}</span> ${paidBadge}</div><small>${a.sport} · ${a.streak} ${streakLabel} · ${a.level}${planBadge}</small><p class="a-last">${a.sessions} ${sessionsLabel}${a.notes ? ' · ' + a.notes : ''}</p><div class="athlete-quick-actions" style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap;"><button class="btn ghost small" onclick="event.stopPropagation();openAthleteDetail(${a.id})" style="font-size:.78rem;padding:9px 14px;min-height:38px;"><i class="fa-solid fa-circle-info"></i> ${detailsLabel}</button><button class="btn ghost small" onclick="event.stopPropagation();openLogSessionModal(${a.id})" style="font-size:.78rem;padding:9px 14px;min-height:38px;"><i class="fa-solid fa-stopwatch"></i> ${logLabel}</button><button class="btn ghost small" onclick="event.stopPropagation();cycleAthleteStatus(${a.id})" style="font-size:.78rem;padding:9px 14px;min-height:38px;"><i class="fa-solid fa-arrows-rotate"></i> ${statusLabel}</button></div></div><button onclick="event.stopPropagation();removeAthlete(${a.id})" style="background:none;border:none;color:var(--red);cursor:pointer;font-size:.85rem;padding:4px 8px;align-self:flex-start;" title="Remove"><i class="fa-solid fa-xmark"></i></button></div>`;
  }).join('');
}
function updateCoachStats() {
  const athletes = getCoachAthletes();
  document.getElementById('coach-stat-athletes').textContent = athletes.length;
  document.getElementById('coach-stat-sessions').textContent = athletes.reduce((s, a) => s + a.sessions, 0);
  document.getElementById('coach-stat-attention').textContent = athletes.filter(a => a.status === 'needs-attention').length;
  document.getElementById('coach-stat-adherence').textContent = athletes.length > 0 ? Math.round((athletes.filter(a => a.status !== 'needs-attention').length / athletes.length) * 100) + '%' : '--';
}
function renderCoachSessionsTable() {
  const athletes = getCoachAthletes();
  const tbody1 = document.getElementById('coach-sessions-tbody');
  const tbody2 = document.getElementById('coach-home-sessions-tbody');
  const recList = document.getElementById('coach-rec-list');
  const isAr = (store.lang === 'ar');
  if (athletes.length === 0) {
    const emptyMsg = isAr ? 'لا يوجد رياضيون مسجلون بعد. أضف رياضيين لرؤية جلساتهم.' : 'No athletes logged yet. Add athletes to see their sessions.';
    const emptyHtml = `<tr><td colspan="5" style="text-align:center;padding:40px;color:var(--muted);">${emptyMsg}</td></tr>`;
    if(tbody1) tbody1.innerHTML = emptyHtml;
    if(tbody2) tbody2.innerHTML = emptyHtml;
    if(recList) recList.innerHTML = `<li>${isAr ? 'أضف رياضيين لتلقي توصيات مخصصة حولهم.' : 'Add athletes to receive personalized recommendations about them.'}</li>`;
    return;
  }
  const drillLabel = isAr ? 'تمرين' : 'drill';
  const loadLabels = isAr ? { Low: 'منخفض', Moderate: 'معتدل', High: 'عالٍ' } : { Low: 'Low', Moderate: 'Moderate', High: 'High' };
  const allLogs = [];
  athletes.forEach(a => {
    if (a.sessionLog && a.sessionLog.length > 0) {
      a.sessionLog.forEach(s => { allLogs.push({ athleteName: a.name, sport: a.sport, ...s }); });
    }
  });
  allLogs.sort((a, b) => new Date(b.date) - new Date(a.date));
  if (allLogs.length === 0) {
    const noSessionMsg = isAr ? 'لا توجد جلسات مسجلة بعد.' : 'No sessions logged yet.';
    const noSessionHtml = `<tr><td colspan="5" style="text-align:center;padding:40px;color:var(--muted);">${noSessionMsg}</td></tr>`;
    if(tbody1) tbody1.innerHTML = noSessionHtml;
    if(tbody2) tbody2.innerHTML = noSessionHtml;
  } else {
    const rows = allLogs.slice(0, 20).map(s => {
      const dateStr = new Date(s.date).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', { month: 'short', day: 'numeric' });
      const intensityKey = s.intensity || 'Moderate';
      const load = loadLabels[intensityKey] || intensityKey;
      let durHtml = `${s.duration || '--'}m`; if (s.calories) durHtml += ` &nbsp;<i class="fa-solid fa-fire" style="font-size:.65rem;color:var(--amber);"></i> ${s.calories}kcal`; if (s.sets) durHtml += ` &middot; ${s.sets}×`; if (s.distance) durHtml += ` &middot; ${s.distance}km`; return `<tr><td><b>${s.athleteName}</b></td><td>${s.sport} ${drillLabel}</td><td>${dateStr}</td><td style="white-space:nowrap;">${durHtml}</td><td><span class="load load-${intensityKey.toLowerCase()}">${load}</span></td></tr>`;
    }).join('');
    if(tbody1) tbody1.innerHTML = rows;
    if(tbody2) tbody2.innerHTML = rows;
  }
  if(recList) {
    recList.innerHTML = athletes.slice(0, 3).map(a => {
      const streak = a.streak || 0;
      if (streak === 0) return isAr ? `<li>${a.name} لم يبدأ بعد. شجّعه على تسجيل أول جلسة!</li>` : `<li>${a.name} hasn't started yet. Encourage them to log their first session!</li>`;
      return isAr ? `<li>${a.name} في سلسلة من ${streak} يوم. حافظ على الزخم مع الحمل التدريجي في ${a.sport}.</li>` : `<li>${a.name} is on a ${streak}-day streak. Keep up the momentum with progressive overload in ${a.sport}.</li>`;
    }).join('');
  }
}
function renderCoachSessionsChart() {
  const athletes = getCoachAthletes();
  const ctx = document.getElementById('coachSessionsChart');
  if (!ctx) return;
  if (coachSessionsChart) coachSessionsChart.destroy();
  const labels = athletes.length > 0 ? athletes.map(a => a.name.split(' ')[0]) : ['No athletes'];
  const data = athletes.length > 0 ? athletes.map(a => a.sessions) : [0];
  const colors = ['#6495ED','#1d9d6b','#b97b16','#c94444','#8b5cf6','#ec4899','#06b6d4','#84cc16'];
  coachSessionsChart = new Chart(ctx, {
    type: 'bar',
    data: { labels, datasets: [{ label: 'Sessions', data, backgroundColor: data.map((_, i) => colors[i % colors.length] + '33'), borderColor: data.map((_, i) => colors[i % colors.length]), borderWidth: 2, borderRadius: 6, barPercentage: 0.6 }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } }, x: { grid: { display: false } } } }
  });
}

 
 
 
const COACH_MEALS_KEY = 'volta_coach_meals';
function renderCoachMealsForUser() {
  const container = document.getElementById('diet-coach-meals');
  if (!container) return;
  const ar = (store.lang === 'ar');
  const kcalUnit = ar ? 'سعرة' : 'kcal';
  const pLabel = ar ? 'ب' : 'P';
  const cLabel = ar ? 'ك' : 'C';
  const fLabel = ar ? 'د' : 'F';
  const emptyMsg = ar ? 'لا توجد وجبات مخصصة بعد.' : 'No coach meals assigned yet.';
  const fromCoachMsg = ar ? 'من مدربك' : 'From your coach';
  const unableMsg = ar ? 'تعذّر تحميل وجبات المدرب.' : 'Unable to load coach meals.';
  const logBtnLabel = ar ? 'تسجيل هذه الوجبة' : 'Log this meal';
  const loggedLabel = ar ? 'تم التسجيل' : 'Logged';
  try {
    const allMeals = JSON.parse(localStorage.getItem(COACH_MEALS_KEY) || '{}');
    const myMeals = allMeals[store.session] || [];
    if (myMeals.length === 0) {
      container.innerHTML = `<div style="text-align:center;padding:20px;color:var(--muted);"><i class="fa-solid fa-utensils" style="font-size:24px;opacity:.4;display:block;margin-bottom:8px;"></i><span data-ar="لا توجد وجبات مخصصة بعد.">${emptyMsg}</span></div>`;
      return;
    }
     
     
     
     
    const dietLog = (typeof getDietLog === 'function') ? getDietLog() : [];
    const todayStr = (typeof localDateStr === 'function') ? localDateStr() : null;
    container.innerHTML = myMeals.map((m, idx) => {
      const dispName = m.name || 'Meal';
      const dispDesc = m.desc || '';
       
      const isLoggedToday = dietLog.some(function(x) {
        return x.mealType === 'coach-assigned' && x.date === todayStr && x.name === dispName;
      });
      const btnStyle = isLoggedToday
        ? 'background:var(--green);color:#fff;cursor:default;'
        : '';
      const btnAttrs = isLoggedToday ? 'disabled' : '';
      const btnInner = isLoggedToday
        ? '<i class="fa-solid fa-check"></i> <span>' + loggedLabel + '</span>'
        : '<i class="fa-solid fa-plus"></i> <span>' + logBtnLabel + '</span>';
      return `
      <div class="diet-card">
        <h4>${dispName}</h4>
        <p class="diet-desc">${dispDesc}</p>
        <div class="diet-macros">
          <span class="macro-pill macro-kcal">${m.kcal || '--'} ${kcalUnit}</span>
          <span class="macro-pill macro-p">${pLabel}: ${m.p || '--'}g</span>
          <span class="macro-pill macro-c">${cLabel}: ${m.c || '--'}g</span>
          <span class="macro-pill macro-f">${fLabel}: ${m.f || '--'}g</span>
        </div>
        <small style="color:var(--accent);font-weight:600;display:block;margin-top:8px;"><i class="fa-solid fa-user-tie"></i> <span data-ar="من مدربك">${fromCoachMsg}</span></small>
        <button class="btn primary small diet-log-meal-btn" id="coach-log-meal-btn-${idx}" onclick="logCoachMealForUser('${(m.name||'').replace(/'/g, "\\'")}', ${idx})" style="width:100%;margin-top:10px;font-size:.8rem;padding:8px;${btnStyle}" ${btnAttrs}>${btnInner}</button>
      </div>`;
    }).join('');
  } catch(e) { container.innerHTML = `<div style="text-align:center;padding:20px;color:var(--muted);"><span data-ar="تعذّر تحميل وجبات المدرب.">${unableMsg}</span></div>`; }
  setTimeout(applyTranslations, 0);
}

 
 
 
 
 
function logCoachMealForUser(mealName, btnIdx) {
  try {
    const allMeals = JSON.parse(localStorage.getItem(COACH_MEALS_KEY) || '{}');
    const myMeals = allMeals[store.session] || [];
    const m = myMeals.find(x => x.name === mealName);
    if (!m) return;
    const log = getDietLog();
     
    const today = (typeof localDateStr === 'function') ? localDateStr() : null;
    const alreadyLogged = log.some(function(x) {
      return x.mealType === 'coach-assigned'
        && x.date === today
        && x.name === m.name;
    });
    if (alreadyLogged) {
      const btn0 = document.getElementById('coach-log-meal-btn-' + btnIdx);
      if (btn0) {
        const ar0 = (store.lang === 'ar');
        const ll0 = ar0 ? 'تم التسجيل' : 'Logged';    
        btn0.innerHTML = '<i class="fa-solid fa-check"></i> <span>' + ll0 + '</span>';
        btn0.style.background = 'var(--green)';
        btn0.style.color = '#fff';
        btn0.disabled = true;
        btn0.style.cursor = 'default';
      }
      return;
    }
    log.push({
      id: Date.now(),
      name: m.name,
      brand: '',
      kcal: m.kcal || 0,
      protein: m.p || 0,
      carbs: m.c || 0,
      fat: m.f || 0,
      fiber: 0,
      serving: m.desc || '1 serving',
      barcode: '',
      mealType: 'coach-assigned',
      loggedAt: new Date().toISOString(),
      date: localDateStr()
    });
    saveDietLog(log);
    try { renderDietLog(); renderDiet(); renderHome(); } catch(e) {}
    const btn = document.getElementById('coach-log-meal-btn-' + btnIdx);
    if (btn) {
      const ar = (store.lang === 'ar');
      const loggedLabel = ar ? 'تم التسجيل' : 'Logged';    
      btn.innerHTML = '<i class="fa-solid fa-check"></i> <span>' + loggedLabel + '</span>';
      btn.style.background = 'var(--green)';
      btn.style.color = '#fff';
      btn.disabled = true;
      btn.style.cursor = 'default';
    }
  } catch(e) { console.warn('logCoachMealForUser error:', e); }
}

 
function coachLogMeal(e) {
  e.preventDefault();
  const ar = (store.lang === 'ar');
  const athleteEmail = document.getElementById('coach-meal-athlete').value;
  if (!athleteEmail) { alert(ar ? 'يرجى اختيار رياضي' : 'Please select an athlete'); return false; }
  const name = document.getElementById('coach-meal-name').value.trim();
  if (!name) return false;
  const kcal = parseInt(document.getElementById('coach-meal-kcal').value) || 0;
  const protein = parseFloat(document.getElementById('coach-meal-protein').value) || 0;
  const carbs = parseFloat(document.getElementById('coach-meal-carbs').value) || 0;
  const fat = parseFloat(document.getElementById('coach-meal-fat').value) || 0;
  const serving = document.getElementById('coach-meal-serving').value || 'coach-assigned';

   
   
  if (window.__editingCoachMeal) {
    const { athleteEmail: editEmail, mealIdx } = window.__editingCoachMeal;
    const allMeals = JSON.parse(localStorage.getItem(COACH_MEALS_KEY) || '{}');
    if (allMeals[editEmail] && allMeals[editEmail][mealIdx]) {
      allMeals[editEmail][mealIdx] = { name, desc: serving, kcal, p: protein, c: carbs, f: fat };
      localStorage.setItem(COACH_MEALS_KEY, JSON.stringify(allMeals));
       
      try {
        const key = 'volta_diet_log_' + editEmail;
        let log = JSON.parse(localStorage.getItem(key) || '[]');
         
         
        for (let i = log.length - 1; i >= 0; i--) {
          if (log[i].mealType === 'coach-assigned') {
            log[i].name = name;
            log[i].kcal = kcal;
            log[i].protein = protein;
            log[i].carbs = carbs;
            log[i].fat = fat;
            log[i].serving = serving;
            break;
          }
        }
        localStorage.setItem(key, JSON.stringify(log));
      } catch(e) {}
    }
     
    cancelEditCoachMeal();
    alert(ar ? 'تم تحديث الوجبة بنجاح!' : 'Meal updated successfully!');
    renderCoachMealsLog();
    return false;
  }

   
  const key = 'volta_diet_log_' + athleteEmail;
  let log = [];
  try { log = JSON.parse(localStorage.getItem(key) || '[]'); } catch(e) {}
  log.push({ id: Date.now(), name, brand: '', kcal, protein, carbs, fat, fiber: 0, serving, barcode: '', mealType: 'coach-assigned', loggedAt: new Date().toISOString(), date: localDateStr(), coachAssigned: true });
  localStorage.setItem(key, JSON.stringify(log));
   
  if (typeof voltaDB !== 'undefined') {
    voltaDB.put('dietLog', { email: athleteEmail, log });
  }

   
  const allMeals = JSON.parse(localStorage.getItem(COACH_MEALS_KEY) || '{}');
  if (!allMeals[athleteEmail]) allMeals[athleteEmail] = [];
  allMeals[athleteEmail].push({ name, desc: serving, kcal, p: protein, c: carbs, f: fat });
  localStorage.setItem(COACH_MEALS_KEY, JSON.stringify(allMeals));

   
  document.getElementById('coach-meal-name').value = '';
  document.getElementById('coach-meal-kcal').value = '0';
  document.getElementById('coach-meal-serving').value = '';
  document.getElementById('coach-meal-protein').value = '0';
  document.getElementById('coach-meal-carbs').value = '0';
  document.getElementById('coach-meal-fat').value = '0';

   
  alert(ar ? 'تم تسجيل الوجبة لرياضيك بنجاح!' : 'Meal logged for athlete successfully!');
  renderCoachMealsLog();
  return false;
}

function renderCoachMealsLog() {
  const container = document.getElementById('coach-meals-log-list');
  if (!container) return;
  const ar = (store.lang === 'ar');
  const allMeals = JSON.parse(localStorage.getItem(COACH_MEALS_KEY) || '{}');
  const athletes = getCoachAthletes();
  let allEntries = [];
  for (const [email, meals] of Object.entries(allMeals)) {
    const athlete = athletes.find(a => a.email === email);
    const athleteName = athlete ? athlete.name : (email || ar ? 'غير معروف' : 'Unknown');
     
    meals.forEach((m, i) => {
      allEntries.push({ ...m, athleteName, athleteEmail: email, mealIdx: i });
    });
  }
   
  allEntries = allEntries.slice(-20).reverse();
  if (allEntries.length === 0) {
    container.innerHTML = `<p style="color:var(--muted);text-align:center;padding:20px;">${ar ? 'لا توجد وجبات مسجلة بعد.' : 'No meals logged yet.'}</p>`;
    return;
  }
   
   
  const editLabel = ar ? 'تعديل' : 'Edit';
  const delLabel = ar ? 'حذف' : 'Delete';
  container.innerHTML = allEntries.map(e => `
    <div class="diet-log-entry" style="margin-bottom:8px;">
      <div class="diet-log-icon"><i class="fa-solid fa-utensils"></i></div>
      <div class="diet-log-body">
        <b>${e.name}</b>
        <small style="color:var(--accent);"><i class="fa-solid fa-user"></i> ${e.athleteName}</small>
        ${e.desc && e.desc !== 'coach-assigned' ? '<small style="color:var(--muted);"> · ' + e.desc + '</small>' : ''}
      </div>
      <span class="diet-log-kcal">${e.kcal || 0} kcal</span>
      <button class="diet-log-del" onclick="editCoachMeal('${e.athleteEmail}', ${e.mealIdx})" title="${editLabel}" style="color:var(--accent);"><i class="fa-solid fa-pen"></i></button>
      <button class="diet-log-del" onclick="deleteCoachMeal('${e.athleteEmail}', ${e.mealIdx})" title="${delLabel}"><i class="fa-solid fa-xmark"></i></button>
    </div>
  `).join('');
}

 
 
 
function editCoachMeal(athleteEmail, mealIdx) {
  try {
    const allMeals = JSON.parse(localStorage.getItem(COACH_MEALS_KEY) || '{}');
    const meals = allMeals[athleteEmail] || [];
    const m = meals[mealIdx];
    if (!m) return;
    const ar = (store.lang === 'ar');
     
    const sel = document.getElementById('coach-meal-athlete');
    if (sel) { sel.value = athleteEmail; sel.disabled = true; }   
    document.getElementById('coach-meal-name').value = m.name || '';
    document.getElementById('coach-meal-kcal').value = m.kcal || 0;
    document.getElementById('coach-meal-serving').value = (m.desc && m.desc !== 'coach-assigned') ? m.desc : '';
    document.getElementById('coach-meal-protein').value = m.p || 0;
    document.getElementById('coach-meal-carbs').value = m.c || 0;
    document.getElementById('coach-meal-fat').value = m.f || 0;
     
    window.__editingCoachMeal = { athleteEmail, mealIdx };
     
    const submitBtn = document.querySelector('#tab-coach-meals form button[type="submit"]');
    if (submitBtn) {
      submitBtn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> ' + (ar ? 'تحديث الوجبة' : 'Update Meal');
    }
     
    const cancelBtn = document.getElementById('coach-meal-cancel-btn');
    if (cancelBtn) cancelBtn.style.display = 'inline-flex';
     
    const form = document.querySelector('#tab-coach-meals form');
    if (form) form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch(e) { console.warn('editCoachMeal error:', e); }
}

 
function cancelEditCoachMeal() {
  window.__editingCoachMeal = null;
  const sel = document.getElementById('coach-meal-athlete');
  if (sel) sel.disabled = false;
   
  document.getElementById('coach-meal-name').value = '';
  document.getElementById('coach-meal-kcal').value = '0';
  document.getElementById('coach-meal-serving').value = '';
  document.getElementById('coach-meal-protein').value = '0';
  document.getElementById('coach-meal-carbs').value = '0';
  document.getElementById('coach-meal-fat').value = '0';
   
  const ar = (store.lang === 'ar');
  const submitBtn = document.querySelector('#tab-coach-meals form button[type="submit"]');
  if (submitBtn) {
    submitBtn.innerHTML = '<i class="fa-solid fa-utensils"></i> ' + (ar ? 'تسجيل الوجبة للرياضي' : 'Log Meal for Athlete');
  }
   
  const cancelBtn = document.getElementById('coach-meal-cancel-btn');
  if (cancelBtn) cancelBtn.style.display = 'none';
}

 
function deleteCoachMeal(athleteEmail, mealIdx) {
  try {
    const ar = (store.lang === 'ar');
    if (!confirm(ar ? 'هل أنت متأكد من حذف هذه الوجبة؟' : 'Are you sure you want to delete this meal?')) return;
    const allMeals = JSON.parse(localStorage.getItem(COACH_MEALS_KEY) || '{}');
    if (!allMeals[athleteEmail]) return;
    allMeals[athleteEmail].splice(mealIdx, 1);
    if (allMeals[athleteEmail].length === 0) delete allMeals[athleteEmail];
    localStorage.setItem(COACH_MEALS_KEY, JSON.stringify(allMeals));
    renderCoachMealsLog();
     
    if (window.__editingCoachMeal && window.__editingCoachMeal.athleteEmail === athleteEmail && window.__editingCoachMeal.mealIdx === mealIdx) {
      cancelEditCoachMeal();
    }
  } catch(e) { console.warn('deleteCoachMeal error:', e); }
}

function populateCoachMealAthletes() {
  const select = document.getElementById('coach-meal-athlete');
  if (!select) return;
  const athletes = getCoachAthletes();
   
  const ar = (store.lang === 'ar');
  select.innerHTML = '<option value="">' + (ar ? 'اختر رياضياً...' : 'Select athlete...') + '</option>';
  athletes.forEach(a => {
    const opt = document.createElement('option');
    opt.value = a.email || a.name;
    opt.textContent = a.name + (a.sport ? ' (' + a.sport + ')' : '');
    select.appendChild(opt);
  });
}

function autofillFromInBody() {
  const file = document.getElementById('inbody-file').files[0];
  if (!file) { setMsg('inbody-status', 'Please select an InBody result sheet image.', 'error'); return; }

   
  setMsg('inbody-status', '', '');
  const progressWrap = document.getElementById('inbody-progress-wrap');
  const progressBar = document.getElementById('inbody-progress-bar');
  const progressText = document.getElementById('inbody-progress-text');
  const resultsBox = document.getElementById('inbody-results');
  progressWrap.style.display = 'block';
  resultsBox.style.display = 'none';
  progressBar.style.width = '0%';
  progressText.textContent = 'Loading OCR engine…';

   
  if (typeof runInBodyOCR !== 'function') { setMsg('inbody-status', 'The bundled offline OCR engine is unavailable. Refresh the app and try again.', 'error'); progressWrap.style.display = 'none'; return; }

  runInBodyOCR(file, (pct, phaseText) => {
    progressBar.style.width = pct + '%';
    progressText.textContent = phaseText + '… ' + pct + '%';
  }).then(combinedText => {
    progressBar.style.width = '100%';
    progressText.textContent = 'Parsing results…';

     
    const found = parseInBodyText(combinedText);
    ['weight', 'height', 'age', 'gender'].forEach(k => {
      if (found[k] !== undefined) surveyAnswers[k] = found[k];
    });

    const foundKeys = Object.keys(found).filter(k => !k.endsWith('Unit') && !k.endsWith('Note'));
    if (foundKeys.length === 0) {
      progressWrap.style.display = 'none';
      setMsg('inbody-status', 'Could not read any fields from this image. Please enter your details manually in the survey.', 'error');
      return;
    }

     
     
    try {
      const u = currentUser();
      if (u) {
        found.scannedAt = Date.now();
        found.fieldsCount = foundKeys.length;
        u.inbodyScan = found;
        if (!u.survey) u.survey = {};
        ['weight', 'height', 'age', 'gender'].forEach(k => { if (found[k] !== undefined) u.survey[k] = found[k]; });
        saveUser(store.session, u);
      }
    } catch (e) {}

     
    const rows = [
      ['Weight', found.weight, 'kg'],
      ['Height', found.height, 'cm'],
      ['Age', found.age, 'yrs'],
      ['Gender', found.gender, ''],
      ['BMI', found.bmi, ''],
      ['Body Fat', found.bodyFat, '%'],
      ['Muscle Mass', found.muscle, 'kg'],
      ['BMR', found.bmr, 'kcal']
    ].filter(r => r[1] !== undefined && r[1] !== null && r[1] !== '');

    resultsBox.innerHTML = '<div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;color:var(--green);font-weight:700;font-size:.92rem;"><i class="fa-solid fa-circle-check"></i> ' + foundKeys.length + ' field' + (foundKeys.length === 1 ? '' : 's') + ' auto-filled</div>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px 14px;font-size:.85rem;">' +
        rows.map(r => '<div style="display:flex;justify-content:space-between;gap:8px;"><span style="color:var(--muted);">' + r[0] + ':</span><b>' + r[1] + (r[2] ? ' ' + r[2] : '') + '</b></div>').join('') +
      '</div>' +
      '<button type="button" class="btn primary" style="width:100%;margin-top:14px;" onclick="startQuickSurvey(window.__lastInBodyScan)"><i class="fa-solid fa-bolt"></i> <span>Continue · quick setup</span></button>';
    resultsBox.style.display = 'block';
    window.__lastInBodyScan = found;
    progressText.textContent = 'Done! Review extracted values, then continue.';
    setMsg('inbody-status', 'InBody read successfully — the survey was shortened to only the missing questions.', 'ok');
     
     
     
     
    // Keep the recognized values visible for review; the user continues explicitly.
  }).catch(err => {
    console.error('InBody OCR error:', err);
    progressWrap.style.display = 'none';
    setMsg('inbody-status', 'Could not read image. Please enter your details manually in the survey.', 'error');
  });
}

 
 
 
 
 
 
let MEALS_DB = [];        
let WORKOUTS_DB = [];     

 
 
(async function initVoltaDB() {
  try {
    if (!window.VoltaDB) { console.warn('[Volta] VoltaDB not loaded — using hardcoded fallback'); return; }
    await VoltaDB.init();
    MEALS_DB = await VoltaDB.meals.getAll();
    WORKOUTS_DB = await VoltaDB.workouts.getAll();
    console.log('[Volta] DB caches loaded: ' + MEALS_DB.length + ' meals, ' + WORKOUTS_DB.length + ' workouts');
     
     
     
    try {
      var activeTab = document.querySelector('#screen-app .tab.active');
      if (activeTab) {
        var tabName = activeTab.id.replace('tab-', '');
        if (tabName === 'diet' && typeof renderDiet === 'function') renderDiet();
        if (tabName === 'daily' && typeof renderDailyExercise === 'function') renderDailyExercise();
        if (tabName === 'sports' && typeof renderSports === 'function') renderSports();
      }
    } catch(e) {}
  } catch(e) {
    console.warn('[Volta] DB init failed — using hardcoded fallback:', e);
  }
})();

(function init() {
  try {
    applySettings();
    updateMobileMenuBtn();
  } catch(e) { console.warn('applySettings error:', e); }
  try { purgeLegacyDemoAccounts(); } catch (e) {}
  const splash = document.getElementById('splash-screen');
  const isMobileDevice = window.innerWidth <= 768;

   
  try { if (localStorage.getItem('volta_coach_session')) localStorage.removeItem('volta_coach_session'); } catch(e) {}
  const isCoach = false;
  
  const email = store.session;
  const isUser = email && store.users[email];
  
  const splashAnimIn = 80;
  const splashFullDuration = isMobileDevice ? 1300 : 1500;
  setTimeout(() => {
    if (splash) splash.classList.add('animate');
    setTimeout(() => {
      try {
        if (splash) splash.classList.add('hidden');
         
         
         
         
         
         
         
         
        var firstEverOpen = false;
        try {
          firstEverOpen = !localStorage.getItem('fb_opened_once');
          localStorage.setItem('fb_opened_once', '1');
        } catch (e) {}
        if (isUser && !firstEverOpen) {
          const u = store.users[email];
          if (!u.verified) { u.verified = true; saveUser(email, u); }
           
          enterAppOrSetup();
        } else {
          showScreen('screen-landing');
        }
        updateAppVisibility();
        updateMobileMenuBtn();
         
        var anyActive = document.querySelector('.screen.active');
        if (!anyActive) {
          var landing = document.getElementById('screen-landing');
          if (landing) landing.classList.add('active');
        }
      } catch(e) {
        console.error('Init splash transition error:', e);
         
        var landing = document.getElementById('screen-landing');
        if (landing) landing.classList.add('active');
        if (splash) splash.classList.add('hidden');
      }
    }, splashFullDuration);
  }, splashAnimIn);
  
  setInterval(checkReminders, 30000);
   
  try { if (window.VoltaNotifications) VoltaNotifications.init(); } catch(e) {}
   
  try { if (window.VoltaMarketplace) VoltaMarketplace.seedCoaches(); } catch(e) {}
   
   
  try {
    var _ocr = document.getElementById('ocr-overlay');
    if (_ocr) _ocr.classList.remove('active');
  } catch(e) {}
   
})();

 
 
 
 
let coachSessionTimerInt = null;
let coachSessionStart = null;
let coachSessionIsPaused = false;
let coachSessionAthleteId = null;
let coachSessionSets = 0;

function incrementCoachSets() {
  coachSessionSets++;
  document.getElementById('coach-ses-sets').textContent = coachSessionSets;
}

function openLogSessionModal(athleteId) {
  const athletes = getCoachAthletes();
  const a = athletes.find(x => x.id === athleteId);
  if (!a) return;
  coachSessionAthleteId = athleteId;
  coachSessionSets = 0;
  document.getElementById('coach-ses-athlete-name').textContent = a.name;
  document.getElementById('coach-ses-sport').textContent = a.sport + ' · ' + a.level;
  document.getElementById('coach-ses-timer').textContent = '00:00';
  document.getElementById('coach-ses-calories').innerHTML = '<i class="fa-solid fa-fire"></i> 0 kcal';
  document.getElementById('coach-ses-intensity').textContent = '--';
  document.getElementById('coach-ses-pace').textContent = '--';
  document.getElementById('coach-ses-heart').textContent = '--';
  document.getElementById('coach-ses-distance').textContent = '0.0';
  document.getElementById('coach-ses-sets').textContent = '0';
  document.getElementById('coach-ses-live-actions').style.display = 'flex';
  document.getElementById('coach-ses-log-form').classList.remove('visible');
  document.getElementById('coach-ses-pause-btn').style.display = '';
  document.getElementById('coach-ses-pause-btn').innerHTML = '<i class="fa-solid fa-pause"></i> <span data-ar="إيقاف مؤقت">Pause</span>';
  document.getElementById('coach-ses-pause-btn').onclick = pauseCoachSession;
  document.getElementById('coach-session-overlay').classList.add('active');
  coachSessionStart = Date.now();
  coachSessionIsPaused = false;
  if (coachSessionTimerInt) clearInterval(coachSessionTimerInt);
  coachSessionTimerInt = setInterval(updateCoachSessionTime, 1000);
}

function updateCoachSessionTime() {
  if (coachSessionIsPaused) return;
  const elapsed = Math.floor((Date.now() - coachSessionStart) / 1000);
  const mins = Math.floor(elapsed / 60).toString().padStart(2, '0');
  const secs = (elapsed % 60).toString().padStart(2, '0');
  document.getElementById('coach-ses-timer').textContent = `${mins}:${secs}`;
  const cals = Math.round(6.0 * ((typeof currentUser === 'function' && currentUser() && currentUser().profile && currentUser().profile.weight) || 70) * (elapsed / 3600));
  document.getElementById('coach-ses-calories').innerHTML = `<i class="fa-solid fa-fire"></i> ${cals} kcal`;
  const intensityMap = elapsed < 600 ? 'Low' : elapsed < 1800 ? 'Moderate' : 'High';
  document.getElementById('coach-ses-intensity').textContent = intensityMap;
  const paceMin = elapsed > 0 ? (elapsed / 60 / Math.max(1, (elapsed / 60) * 0.15)).toFixed(1) : '--';
  document.getElementById('coach-ses-pace').textContent = paceMin;
  const hr = Math.round(120 + (elapsed / 60) * 0.5 + Math.random() * 3);
  document.getElementById('coach-ses-heart').textContent = Math.min(hr, 185);
  const distKm = (elapsed / 60 * 0.15).toFixed(1);
  document.getElementById('coach-ses-distance').textContent = distKm;
  document.getElementById('coach-ses-sets').textContent = coachSessionSets;
}

function pauseCoachSession() {
  if (coachSessionIsPaused) return;
  coachSessionIsPaused = true;
  document.getElementById('coach-ses-pause-btn').innerHTML = '<i class="fa-solid fa-play"></i> Resume';
  document.getElementById('coach-ses-pause-btn').onclick = resumeCoachSession;
}

function resumeCoachSession() {
  coachSessionIsPaused = false;
  coachSessionStart += 500;
  document.getElementById('coach-ses-pause-btn').innerHTML = '<i class="fa-solid fa-pause"></i> <span data-ar="إيقاف مؤقت">Pause</span>';
  document.getElementById('coach-ses-pause-btn').onclick = pauseCoachSession;
}

function exitCoachSession() {
  if (coachSessionTimerInt) clearInterval(coachSessionTimerInt);
  coachSessionIsPaused = false;
  document.getElementById('coach-session-overlay').classList.remove('active');
}

function stopCoachSession() {
  if (coachSessionTimerInt) clearInterval(coachSessionTimerInt);
  coachSessionIsPaused = false;
  const elapsedMins = Math.max(1, Math.round((Date.now() - coachSessionStart) / 60000));
  const cals = Math.round(6.0 * ((typeof currentUser === 'function' && currentUser() && currentUser().profile && currentUser().profile.weight) || 70) * (elapsedMins / 60));
  const distKm = (elapsedMins * 0.15).toFixed(1);
  document.getElementById('coach-ses-live-actions').style.display = 'none';
  document.getElementById('coach-ses-log-form').classList.add('visible');
  document.getElementById('coach-ses-log-duration').value = elapsedMins;
  const intensityMap = elapsedMins < 10 ? 'Low' : elapsedMins < 30 ? 'Moderate' : 'High';
  document.getElementById('coach-ses-log-intensity').value = intensityMap;
  document.getElementById('coach-ses-log-calories').value = cals;
  document.getElementById('coach-ses-log-distance').value = distKm;
  document.getElementById('coach-ses-log-sets').value = coachSessionSets;
  document.getElementById('coach-ses-log-notes').value = '';
}

function saveCoachSessionLog() {
  const duration = parseInt(document.getElementById('coach-ses-log-duration').value);
  const intensity = document.getElementById('coach-ses-log-intensity').value;
  const calories = parseInt(document.getElementById('coach-ses-log-calories').value) || 0;
  const distance = parseFloat(document.getElementById('coach-ses-log-distance').value) || 0;
  const sets = parseInt(document.getElementById('coach-ses-log-sets').value) || 0;
  const notes = document.getElementById('coach-ses-log-notes').value.trim();
  if (!duration || duration < 1) { alert('Please enter a valid duration.'); return; }
  const athletes = getCoachAthletes();
  const a = athletes.find(x => x.id === coachSessionAthleteId);
  if (!a) return;
  if (!a.sessionLog) a.sessionLog = [];
  const today = localDateStr();
  a.sessionLog.push({ date: today, duration, intensity, calories, distance, sets, notes, loggedAt: new Date().toISOString() });
  a.sessions = (a.sessions || 0) + 1;
  const todayStr = new Date().toDateString();
  const yesterdayStr = new Date(Date.now() - 864e5).toDateString();
  if (a.lastSessionDate === todayStr) {   }
  else if (a.lastSessionDate === yesterdayStr) { a.streak = (a.streak || 0) + 1; }
  else { a.streak = 1; }
  a.lastSessionDate = todayStr;
  saveCoachAthletes(athletes);
  document.getElementById('coach-session-overlay').classList.remove('active');
  renderCoachAthletes(); updateCoachStats(); renderCoachSessionsTable(); renderCoachSessionsChart(); renderCoachWeeklyOverview();
}

 
const COACH_ANNOUNCEMENTS_KEY = 'volta_coach_announcements';
function getCoachAnnouncements() { const e = localStorage.getItem(COACH_SESSION_KEY); try { const a = JSON.parse(localStorage.getItem(COACH_ANNOUNCEMENTS_KEY) || '{}'); return a[e] || []; } catch(e) { return []; } }
function saveCoachAnnouncements(anns) { const e = localStorage.getItem(COACH_SESSION_KEY); const a = JSON.parse(localStorage.getItem(COACH_ANNOUNCEMENTS_KEY) || '{}'); a[e] = anns; localStorage.setItem(COACH_ANNOUNCEMENTS_KEY, JSON.stringify(a)); }
function openAnnouncementModal() { document.getElementById('announcement-title').value = ''; document.getElementById('announcement-message').value = ''; openModal('announcement-modal'); }
function saveAnnouncement() { const t = document.getElementById('announcement-title').value.trim(); const m = document.getElementById('announcement-message').value.trim(); if (!t || !m) { alert('Please fill in title and message.'); return; } const a = getCoachAnnouncements(); a.unshift({ id: Date.now(), title: t, message: m, date: new Date().toISOString() }); saveCoachAnnouncements(a); closeModal('announcement-modal'); renderCoachAnnouncements(); }
function deleteAnnouncement(id) { let a = getCoachAnnouncements(); a = a.filter(x => x.id !== id); saveCoachAnnouncements(a); renderCoachAnnouncements(); }
function renderCoachAnnouncements() { const l = document.getElementById('coach-announcements-list'); const n = document.getElementById('coach-no-announcements'); if (!l) return; const a = getCoachAnnouncements(); if (a.length === 0) { l.innerHTML = ''; if(n) n.style.display = 'block'; return; } if(n) n.style.display = 'none'; const isAr = (store.lang === 'ar'); l.innerHTML = a.map(x => { const d = new Date(x.date).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', { month: 'short', day: 'numeric' }); return `<div class="coach-announcement"><div><b>${x.title}</b><p>${x.message}</p><small style="color:var(--muted);font-size:.72rem;">${d}</small></div><div class="ann-actions"><button onclick="deleteAnnouncement(${x.id})" style="background:none;border:none;color:var(--red);cursor:pointer;font-size:.8rem;padding:2px 6px;"><i class="fa-solid fa-trash"></i></button></div></div>`; }).join(''); }

 
function renderCoachWeeklyOverview() { const g = document.getElementById('coach-weekly-grid'); if (!g) return; const athletes = getCoachAthletes(); const isAr = (store.lang === 'ar'); const dn = isAr ? ['أحد','إثنين','ثلاثاء','أربعاء','خميس','جمعة','سبت'] : ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']; const t = new Date(); const s = new Date(t); s.setDate(t.getDate() - t.getDay()); let h = ''; for (let i = 0; i < 7; i++) { const d = new Date(s); d.setDate(s.getDate() + i); const ds = d.toDateString(); const isT = ds === t.toDateString(); let c = 0; athletes.forEach(a => { if (a.sessionLog && a.sessionLog.length > 0) { a.sessionLog.forEach(sl => { if (new Date(sl.date).toDateString() === ds) c++; }); } }); h += `<div class="coach-weekly-day${isT ? ' today' : ''}"><small>${dn[i]}</small><b>${c}</b></div>`; } g.innerHTML = h; }

 
function openAthleteDetail(id) { const athletes = getCoachAthletes(); const a = athletes.find(x => x.id === id); if (!a) return; const isAr = (store.lang === 'ar'); const plans = getCoachPlans(); const po = plans.map((p) => `<option value="${p.name}" ${a.assignedPlan === p.name ? 'selected' : ''}>${p.name}</option>`).join(''); const body = document.getElementById('athlete-detail-body'); body.innerHTML = `<div class="athlete-detail-header"><div class="avatar" style="background:var(--accent-soft);color:var(--accent);">${a.initials}</div><div style="flex:1;"><h3 style="margin-bottom:2px;">${a.name}</h3><p style="color:var(--muted);font-size:.88rem;">${a.sport} · ${a.level}</p></div><span class="badge ${a.status === 'on-track' ? 'badge-on-track' : a.status === 'needs-attention' ? 'badge-needs-attention' : 'badge-new'}">${a.status || 'new'}</span></div><div class="athlete-detail-stats"><div class="athlete-detail-stat"><b>${a.streak || 0}</b><small>${isAr ? 'سلسلة' : 'Streak'}</small></div><div class="athlete-detail-stat"><b>${a.sessions || 0}</b><small>${isAr ? 'جلسات' : 'Sessions'}</small></div><div class="athlete-detail-stat"><b>${a.assignedPlan || '—'}</b><small>${isAr ? 'الخطة' : 'Plan'}</small></div><div class="athlete-detail-stat"><b>${a.sessionLog ? a.sessionLog.length : 0}</b><small>${isAr ? 'سجلات' : 'Logs'}</small></div></div><div style="margin-bottom:16px;"><label style="font-size:.82rem;font-weight:600;color:var(--muted);margin-bottom:6px;display:block;">${isAr ? 'تعيين خطة' : 'Assign Plan'}</label><select class="plan-assign-select" onchange="assignPlanToAthlete(${a.id}, this.value)"><option value="">${isAr ? '— لا خطة —' : '— No plan —'}</option>${po}</select></div>${a.goals ? `<div style="margin-bottom:12px;"><b style="font-size:.85rem;">${isAr ? 'الأهداف' : 'Goals'}</b><p style="font-size:.88rem;color:var(--muted);margin-top:2px;">${a.goals}</p></div>` : ''}${a.injuryNotes ? `<div style="margin-bottom:12px;"><b style="font-size:.85rem;color:var(--red);">${isAr ? 'إصابات' : 'Injury Notes'}</b><p style="font-size:.88rem;color:var(--muted);margin-top:2px;">${a.injuryNotes}</p></div>` : ''}${a.email ? `<div style="margin-bottom:12px;"><b style="font-size:.85rem;">${isAr ? 'البريد' : 'Email'}</b><p style="font-size:.88rem;color:var(--muted);margin-top:2px;">${a.email}</p></div>` : ''}<div style="margin-bottom:12px;"><b style="font-size:.85rem;">${isAr ? 'ملاحظات' : 'Notes'}</b><textarea id="athlete-detail-notes" rows="2" style="resize:vertical;margin-top:4px;width:100%;padding:8px 10px;border:1px solid var(--line);border-radius:8px;font-size:.88rem;background:var(--white);color:var(--text);" placeholder="${isAr ? 'ملاحظات...' : 'Add notes...'}">${a.notes || ''}</textarea><button class="btn ghost small" onclick="saveAthleteNotes(${a.id})" style="margin-top:6px;"><i class="fa-solid fa-floppy-disk"></i> ${isAr ? 'حفظ' : 'Save'}</button></div><div><b style="font-size:.85rem;">${isAr ? 'سجل الجلسات' : 'Session Log'}</b><div style="margin-top:8px;">${a.sessionLog && a.sessionLog.length > 0 ? a.sessionLog.slice().reverse().map(s => { const d = new Date(s.date).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', { month: 'short', day: 'numeric' }); let metrics = `<b>${s.duration || '--'}m</b>`; if (s.calories) metrics += ` · <span style="color:var(--amber);"><i class="fa-solid fa-fire" style="font-size:.65rem;"></i> ${s.calories}kcal</span>`; if (s.distance) metrics += ` · ${s.distance}km`; if (s.sets) metrics += ` · ${s.sets} sets`; metrics += ` · ${s.intensity || '--'}`; if (s.notes) metrics += ` · ${s.notes}`; return `<div class="athlete-session-entry"><div>${metrics}</div><span class="date">${d}</span></div>`; }).join('') : `<p style="color:var(--muted);font-size:.85rem;text-align:center;padding:12px;">${isAr ? 'لا توجد جلسات.' : 'No sessions yet.'}</p>`}</div></div><div style="display:flex;gap:10px;margin-top:16px;"><button class="btn ghost" onclick="closeModal('athlete-detail-modal')" style="flex:1;">${isAr ? 'إغلاق' : 'Close'}</button><button class="btn primary" onclick="closeModal('athlete-detail-modal');openLogSessionModal(${a.id})" style="flex:1;"><i class="fa-solid fa-stopwatch"></i> ${isAr ? 'تسجيل جلسة' : 'Log Session'}</button></div>`; openModal('athlete-detail-modal'); }

function assignPlanToAthlete(athleteId, planName) { const athletes = getCoachAthletes(); const a = athletes.find(x => x.id === athleteId); if (!a) return; a.assignedPlan = planName || null; saveCoachAthletes(athletes); renderCoachAthletes(); updateCoachStats(); }
function saveAthleteNotes(athleteId) { const notes = document.getElementById('athlete-detail-notes').value.trim(); const athletes = getCoachAthletes(); const a = athletes.find(x => x.id === athleteId); if (!a) return; a.notes = notes; saveCoachAthletes(athletes); renderCoachAthletes(); }

function cycleAthleteStatus(id) { const athletes = getCoachAthletes(); const a = athletes.find(x => x.id === id); if (!a) return; const c = ['new', 'on-track', 'needs-attention']; const i = c.indexOf(a.status || 'new'); a.status = c[(i + 1) % c.length]; saveCoachAthletes(athletes); renderCoachAthletes(); updateCoachStats(); }

function exportAthletesCSV() { const athletes = getCoachAthletes(); if (athletes.length === 0) { alert('No athletes to export.'); return; } const h = ['Name','Sport','Level','Status','Streak','Sessions','Email','Notes','Assigned Plan','Last Session Date']; const r = athletes.map(a => [a.name, a.sport, a.level, a.status, a.streak, a.sessions, a.email || '', a.notes || '', a.assignedPlan || '', a.lastSessionDate || '']); const csv = [h, ...r].map(row => row.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\n'); const blob = new Blob([csv], { type: 'text/csv' }); const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = 'athletes_export.csv'; link.click(); URL.revokeObjectURL(url); }

let coachAthleteFilter = 'all';
function setCoachFilter(filter) { coachAthleteFilter = filter; document.querySelectorAll('.coach-filter-chip').forEach(c => c.classList.toggle('active', c.dataset.filter === filter)); filterCoachAthletes(); }
function filterCoachAthletes() { const search = (document.getElementById('coach-athlete-search')?.value || '').toLowerCase(); const athletes = getCoachAthletes(); const filtered = athletes.filter(a => { const ms = !search || a.name.toLowerCase().includes(search) || a.sport.toLowerCase().includes(search) || (a.email || '').toLowerCase().includes(search); const mf = coachAthleteFilter === 'all' || (a.status || 'new') === coachAthleteFilter; return ms && mf; }); const grid = document.getElementById('coach-athletes-grid'); const noEl = document.getElementById('coach-no-athletes'); const countEl = document.getElementById('coach-athlete-count'); const isAr = (store.lang === 'ar'); const aw = isAr ? 'رياضي' : 'athlete'; const awp = isAr ? 'رياضيون' : 'athletes'; if (countEl) countEl.textContent = filtered.length + ' ' + (filtered.length === 1 ? aw : awp); if (filtered.length === 0) { grid.innerHTML = ''; noEl.style.display = 'block'; return; } noEl.style.display = 'none'; const sl = isAr ? { 'on-track': 'على المسار', 'needs-attention': 'بحاجة لاهتمام', 'new': 'جديد' } : { 'on-track': 'On track', 'needs-attention': 'Needs attention', 'new': 'New' }; const stkL = isAr ? 'يوم في السلسلة' : '-day streak'; const sesL = isAr ? 'جلسة' : 'sessions'; const logL = isAr ? 'تسجيل جلسة' : 'Log Session'; const chgL = isAr ? 'تغيير الحالة' : 'Change Status'; const detL = isAr ? 'التفاصيل' : 'Details'; grid.innerHTML = filtered.map(a => { const bc = a.status === 'on-track' ? 'badge-on-track' : a.status === 'needs-attention' ? 'badge-needs-attention' : 'badge-new'; const bt = sl[a.status || 'new']; const pb = a.assignedPlan ? `<span style="font-size:.7rem;background:var(--accent-soft);color:var(--accent);padding:2px 8px;border-radius:8px;margin-left:4px;"><i class="fa-solid fa-clipboard-list" style="font-size:.6rem;"></i> ${a.assignedPlan}</span>` : ''; const paidB = a.paid ? `<span class="athlete-paid-badge" title="${isAr ? 'مدفوع' : 'Paid'} $${a.paidAmount}"><i class="fa-solid fa-circle-check" style="font-size:.6rem;"></i> ${isAr ? 'مدفوع' : 'Paid'}</span>` : ''; return `<div class="athlete-card" style="cursor:pointer;" onclick="openAthleteDetail(${a.id})"><div class="avatar">${a.initials}</div><div class="a-body"><div class="a-top"><b>${a.name}</b><span class="badge ${bc}">${bt}</span> ${paidB}</div><small>${a.sport} · ${a.streak} ${stkL} · ${a.level}${pb}</small><p class="a-last">${a.sessions} ${sesL}${a.notes ? ' · ' + a.notes : ''}</p><div class="athlete-quick-actions" style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap;"><button class="btn ghost small" onclick="event.stopPropagation();openAthleteDetail(${a.id})" style="font-size:.78rem;padding:9px 14px;min-height:38px;"><i class="fa-solid fa-circle-info"></i> ${detL}</button><button class="btn ghost small" onclick="event.stopPropagation();openLogSessionModal(${a.id})" style="font-size:.78rem;padding:9px 14px;min-height:38px;"><i class="fa-solid fa-stopwatch"></i> ${logL}</button><button class="btn ghost small" onclick="event.stopPropagation();cycleAthleteStatus(${a.id})" style="font-size:.78rem;padding:9px 14px;min-height:38px;"><i class="fa-solid fa-arrows-rotate"></i> ${chgL}</button></div></div><button onclick="event.stopPropagation();removeAthlete(${a.id})" style="background:none;border:none;color:var(--red);cursor:pointer;font-size:.85rem;padding:4px 8px;align-self:flex-start;" title="Remove"><i class="fa-solid fa-xmark"></i></button></div>`; }).join(''); }

function updateCoachStats() { const athletes = getCoachAthletes(); const plans = getCoachPlans(); const today = new Date().toDateString(); document.getElementById('coach-stat-athletes').textContent = athletes.length; document.getElementById('coach-stat-sessions').textContent = athletes.reduce((s, a) => s + (a.sessions || 0), 0); document.getElementById('coach-stat-attention').textContent = athletes.filter(a => a.status === 'needs-attention').length; document.getElementById('coach-stat-adherence').textContent = athletes.length > 0 ? Math.round((athletes.filter(a => a.status !== 'needs-attention').length / athletes.length) * 100) + '%' : '--'; document.getElementById('coach-stat-plans').textContent = plans.length; document.getElementById('coach-stat-avg-streak').textContent = athletes.length > 0 ? Math.round(athletes.reduce((s, a) => s + (a.streak || 0), 0) / athletes.length) : 0; let ts = 0; athletes.forEach(a => { if (a.sessionLog && a.sessionLog.length > 0) { a.sessionLog.forEach(s => { if (new Date(s.date).toDateString() === today) ts++; }); } }); document.getElementById('coach-stat-today-sessions').textContent = ts; document.getElementById('coach-stat-on-track').textContent = athletes.filter(a => a.status === 'on-track').length; }

 
function setRoleTab(role) {
   
  var cb = document.getElementById('auth-coach-toggle');
  if (cb) cb.checked = false;
  var athleteTab = document.getElementById('role-tab-athlete');
  if (athleteTab) athleteTab.classList.add('active');
}

function toggleCoachMode() {
   
}

function toggleCoachAuthFields() {
   
  var fields = document.getElementById('auth-coach-fields');
  if (fields) fields.style.display = 'none';
}

 
const origHandleAuth = handleAuth;
handleAuth = function(e) {
   
  return origHandleAuth(e);
}

 

 
const origEnterCoachApp = function() {};
enterCoachApp = function(user) {   };

 
(function(){
  try {
    const style = document.createElement('style');
    style.textContent = `@media (max-width: 768px) {
    .modal-content { max-width: 100% !important; margin: 0; border-radius: 16px; }
    .modal-overlay { padding: 8px; }
    input, select, textarea { font-size: 16px !important; }
    .sessions-table { display: block; overflow-x: auto; white-space: nowrap; }
    .stat-card { padding: 14px; }
    .stat-card b { font-size: 1.05rem; }
    .stat-card small { font-size: .72rem; }
    .stat-icon { width: 36px; height: 36px; }
    .stat-icon i { font-size: 16px !important; }
  }`;
    if (document.head) document.head.appendChild(style);
  } catch(e) {}
})();



 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
let scannerStream = null;
let scannerDetector = null;
let scannerAnimFrame = null;
let lastScannedBarcode = null;
let lastScanResult = null;

function startBarcodeScanner() {
  const video = document.getElementById('scanner-video');
  const container = document.getElementById('scanner-camera-container');
  const startBtn = document.getElementById('scanner-start-btn');
  const stopBtn = document.getElementById('scanner-stop-btn');
  const fallback = document.getElementById('scanner-fallback');
  const status = document.getElementById('scanner-status');
  const ar = (store.lang === 'ar');

   
  if ('BarcodeDetector' in window) {
    try {
      scannerDetector = new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'code_39', 'qr_code'] });
    } catch(e) { scannerDetector = null; }
  }

  navigator.mediaDevices.getUserMedia({
    video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
  }).then(stream => {
    scannerStream = stream;
    video.srcObject = stream;
    container.style.display = 'block';
    startBtn.style.display = 'none';
    stopBtn.style.display = '';
    if (fallback) fallback.style.display = 'none';
    if (status) status.textContent = ar ? 'وجّه الكاميرا نحو الباركود واضغط التقاط' : 'Aim at barcode and tap Capture';
    video.play();
     
    let captureBtn = document.getElementById('scanner-capture-btn');
    if (!captureBtn) {
      captureBtn = document.createElement('button');
      captureBtn.id = 'scanner-capture-btn';
      captureBtn.className = 'btn primary small';
      captureBtn.style.cssText = 'position:absolute;bottom:14px;left:50%;transform:translateX(-50%);z-index:5;padding:10px 22px;font-weight:700;box-shadow:0 4px 14px rgba(0,0,0,.4);';
      captureBtn.innerHTML = '<i class="fa-solid fa-camera"></i> <span>' + (ar ? 'التقاط' : 'Capture') + '</span>';
      captureBtn.onclick = captureBarcodeFrame;
      container.appendChild(captureBtn);
    }
    captureBtn.style.display = '';
     
    if (scannerDetector) {
      scanFrame();
    }
  }).catch(err => {
    console.log('Camera not available:', err);
    container.style.display = 'none';
    if (fallback) fallback.style.display = 'block';
    startBtn.style.display = 'none';
    alert(ar ? 'تعذّر الوصول للكاميرا. تأكد من منح الإذن للمتصفح. يمكنك أيضاً إدخال الباركود يدوياً أو رفع صورة.' : 'Could not access the camera. Please grant camera permission, or enter the barcode manually / upload a photo.');
  });
}

 
function captureBarcodeFrame() {
  const video = document.getElementById('scanner-video');
  const ar = (store.lang === 'ar');
  const status = document.getElementById('scanner-status');
  if (!video || !video.videoWidth) {
    alert(ar ? 'الكاميرا غير جاهزة بعد.' : 'Camera not ready yet.');
    return;
  }
  if (status) status.textContent = ar ? 'جارٍ معالجة الصورة...' : 'Processing image...';
   
  const canvas = document.createElement('canvas');
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
   
  if (scannerDetector) {
    scannerDetector.detect(canvas).then(barcodes => {
      if (barcodes.length > 0) {
        const code = barcodes[0].rawValue;
        if (code !== lastScannedBarcode) {
          lastScannedBarcode = code;
          if (status) status.textContent = ar ? 'تم العثور على الباركود!' : 'Barcode found!';
          stopBarcodeScanner();
          lookupBarcode(code);
          return;
        }
      }
       
      if (status) status.textContent = ar ? 'لم يُعثر على باركود. حاول مرة أخرى أو أدخله يدوياً.' : 'No barcode detected. Try again or enter it manually.';
    }).catch(() => {
      if (status) status.textContent = ar ? 'تعذّر معالجة الصورة. أدخل الباركود يدوياً.' : 'Could not process image. Enter barcode manually.';
    });
  } else {
     
    if (status) status.textContent = ar ? 'متصفحك لا يدعم المسح التلقائي. أدخل الباركود يدوياً.' : 'Your browser does not support auto-detection. Enter the barcode manually.';
     
    const manualInput = document.getElementById('scanner-manual-input');
    if (manualInput) manualInput.focus();
  }
}

function scanFrame() {
  if (!scannerStream) return;
  const video = document.getElementById('scanner-video');
  if (!scannerDetector) return;
  scannerDetector.detect(video).then(barcodes => {
    if (barcodes.length > 0) {
      const code = barcodes[0].rawValue;
      if (code !== lastScannedBarcode) {
        lastScannedBarcode = code;
        const status = document.getElementById('scanner-status');
        if (status) status.textContent = store.lang === 'ar' ? 'تم المسح!' : 'Scanned!';
        stopBarcodeScanner();
        lookupBarcode(code);
      }
    }
  }).catch(() => {});
  scannerAnimFrame = requestAnimationFrame(scanFrame);
}

function stopBarcodeScanner() {
  if (scannerAnimFrame) cancelAnimationFrame(scannerAnimFrame);
  scannerAnimFrame = null;
  if (scannerStream) {
    scannerStream.getTracks().forEach(t => t.stop());
    scannerStream = null;
  }
  const video = document.getElementById('scanner-video');
  if (video) video.srcObject = null;
  const container = document.getElementById('scanner-camera-container');
  if (container) container.style.display = 'none';
  const startBtn = document.getElementById('scanner-start-btn');
  if (startBtn) startBtn.style.display = '';
  const stopBtn = document.getElementById('scanner-stop-btn');
  if (stopBtn) stopBtn.style.display = 'none';
   
  const captureBtn = document.getElementById('scanner-capture-btn');
  if (captureBtn) captureBtn.style.display = 'none';
  const fallback = document.getElementById('scanner-fallback');
  if (fallback) fallback.style.display = 'block';
}

async function scanBarcodeFromFile(input) {
  const file = input.files[0];
  if (!file) return;
  const img = new Image();
  img.src = URL.createObjectURL(file);
  img.onload = async () => {
    if ('BarcodeDetector' in window) {
      try {
        const detector = new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'code_39', 'qr_code'] });
        const barcodes = await detector.detect(img);
        if (barcodes.length > 0) {
          lookupBarcode(barcodes[0].rawValue);
        } else {
          alert(store.lang === 'ar' ? 'لم يتم العثور على باركود. جرب صورة أوضح أو أدخل الرقم يدوياً.' : 'No barcode found. Try a clearer image or enter the number manually.');
        }
      } catch(e) {
        alert(store.lang === 'ar' ? 'فشل في قراءة الباركود. أدخله يدوياً.' : 'Failed to read barcode. Enter it manually.');
      }
    } else {
      alert(store.lang === 'ar' ? 'متصفحك لا يدعم المسح التلقائي. أدخل الباركود يدوياً.' : 'Your browser doesn\'t support auto-scanning. Enter the barcode manually.');
    }
    URL.revokeObjectURL(img.src);
  };
  input.value = '';
}

 
 
 
 
let lastAIMealResult = null;

 
 
 
 
function voltaDownscaleImage(file, maxDim, quality) {
  return new Promise(function (resolve, reject) {
    try {
      maxDim = maxDim || 1024; quality = quality || 0.85;
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = function () {
        try {
          let w = img.naturalWidth, h = img.naturalHeight;
          const scale = Math.min(1, maxDim / Math.max(w, h));
          w = Math.max(1, Math.round(w * scale));
          h = Math.max(1, Math.round(h * scale));
          const canvas = document.createElement('canvas');
          canvas.width = w; canvas.height = h;
          const ctx = canvas.getContext('2d');
          if (!ctx) { URL.revokeObjectURL(url); reject(new Error('canvas unavailable')); return; }
          ctx.drawImage(img, 0, 0, w, h);
          const out = canvas.toDataURL('image/jpeg', quality);
          URL.revokeObjectURL(url);
          resolve(out);
        } catch (e) { URL.revokeObjectURL(url); reject(e); }
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('image decode failed')); };
      img.src = url;
    } catch (e) { reject(e); }
  });
}

 
 
 
 
 
 
 
 
 
const VOLTA_MEAL_GEMINI_MODELS = ['gemini-3.6-flash', 'gemini-3.5-flash-lite'];
function voltaMealPrompt(lang) {
   
   
   
  if (lang === 'ar') {
    return 'أنت خبير تغذية ومتخصص في التعرف على الأطعمة ولديك معرفة عميقة بأطباق كل بلد ومطبخ: المصري والشامي والخليجي والمغربي والأفريقي والتركي والهندي والباكستاني والصيني والياباني والكوري والتايلاندي والفيتنامي والمكسيكي والبرازيلي والأمريكي والإيطالي واليوناني والإسباني والفرنسي والألماني والروسي والفلبيني والإندونيسي — وأي أكل شعبي أو مختلط.\n\nحلّل الطعام/الوجبة الظاهرة في هذه الصورة.\n\n1. حدد الطبق — حتى لو كان اسمه محليًا أو وطنيًا (مثل: كشري، فول مدمس، ملوخية، سمبوسك، كفتة، شكشوكة، برياني، فو، بلوف، أرز الجولوف، أريبا، سيفيتشي، بوتين، تاكوياكي).\n2. قدّر قيمته الغذائية لحصة واقعية نموذجية من ذلك المطبخ (لكل حصة، وليس لكل 100 جرام).\n\nردّ بكائن JSON صالح فقط (بدون ماركداون، بدون أقواس كود، بدون نص إضافي) بهذا الشكل بالضبط:\n{\n  "name": "اسم الطبق بالعربية (بحد أقصى 40 حرفًا)",\n  "nameEn": "اسم الطبق بحروف لاتينية (بحد أقصى 40 حرفًا)",\n  "descEn": "نفس الجملة الوصفية بالإنجليزية (بحد أقصى 120 حرفًا)",\n  "description": "جملة قصيرة تصف الطبق بالعربية (بحد أقصى 120 حرفًا)",\n  "cuisine": "المطبخ الذي ينتمي إليه الطبق، بالإنجليزية",\n  "calories": رقم (سعرة، عدد صحي),\n  "protein": رقم (جرام، عدد صحي),\n  "carbs": رقم (جرام، عدد صحي),\n  "fat": رقم (جرام، عدد صحي),\n  "ingredients": ["المكون الرئيسي 1 بالعربية", "المكون الرئيسي 2 بالعربية", "المكون الرئيسي 3 بالعربية"]\n}\n\nالقواعد:\n- إذا لم تحتوِ الصورة على أي طعام، ردّ بـ: {"error":"no_food"}\n- "name" و "description" و "ingredients" يجب أن تُكتب بالعربية حصرًا؛ أما "nameEn" و "cuisine" فتبقى بحروف لاتينية دائمًا.\n- "descEn" بالإنجليزية حصرًا (تُعرض فورًا عندما يعمل التطبيق بالإنجليزية).\n- استخدم تقديرات واقعية لحصة متوسطة مما هو ظاهر.\n- اجعل كل قيمة رقمًا (بدون وحدات داخل النصوص).';
  }
  return 'You are an expert nutritionist and food recognition specialist with deep knowledge of dishes from EVERY country and cuisine: Egyptian, Levantine, Gulf, Maghrebi/Berber, African, Turkish, Indian, Pakistani, Chinese, Japanese, Korean, Thai, Vietnamese, Mexican, Brazilian, American, Italian, Greek, Spanish, French, German, Russian, Filipino, Indonesian — and any mixed or street food.\n\nAnalyze the food/meal shown in this photo.\n\n1. Identify the dish — even if it goes by a local or national name (e.g. koshari, ful medames, molokhia, sambousek, kofta, shakshuka, biryani, pho, plov, jollof rice, arepa, ceviche, poutine, takoyaki).\n2. Estimate its nutrition for a realistic typical serving of that cuisine (per serving, not per 100g).\n\nRespond with ONLY a valid JSON object (no markdown, no code fences, no extra text) using exactly this schema:\n{\n  "name": "dish name in English/Latin letters (max 40 chars)",\n  "nameEn": "the dish name in English/Latin script (max 40 chars)",\n  "nameAr": "the SAME dish name written in REAL Arabic script (max 40 chars)",\n  "descAr": "the same description sentence in Arabic (max 120 chars)",\n  "description": "one short sentence describing the dish in English (max 120 chars)",\n  "cuisine": "the cuisine the dish belongs to, in English",\n  "calories": number (kcal, integer),\n  "protein": number (grams, integer),\n  "carbs": number (grams, integer),\n  "fat": number (grams, integer),\n  "ingredients": ["main ingredient 1 in English", "main ingredient 2 in English", "main ingredient 3 in English"]\n}\n\nRules:\n- If the image contains NO food, respond with: {"error":"no_food"}\n- "name", "description", "ingredients" and "nameEn" MUST be written in English/Latin letters ALWAYS — for local dishes use the transliterated English name (e.g. "Koshari", "Ful Medames"), NEVER Arabic or any non-Latin script.\n- "nameAr" and "descAr" MUST be written in Arabic script — the app shows them instantly when it runs in Arabic (they are the same dish, not a translation request).\n- Use realistic estimates for an average portion of what is visible.\n- Keep every value a number (no units inside the strings).';
}
function voltaExtractMealJson(text) {
  if (!text) return null;
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const candidate = fenced ? fenced[1] : text;
  const s = candidate.indexOf('{'), e = candidate.lastIndexOf('}');
  if (s === -1 || e === -1 || e <= s) return null;
  try { return JSON.parse(candidate.slice(s, e + 1)); } catch (err) { return null; }
}
function voltaNormalizeMeal(p, lang) {
  const num = function (v) { const n = Number(v); return isFinite(n) && n >= 0 ? Math.round(n) : 0; };
  const str = function (v) { return (typeof v === 'string') ? v.trim() : ''; };
  const name = str(p.name);
  return {
    name: name || 'Unknown meal',
    nameEn: str(p.nameEn) || name,
    nameAr: str(p.nameAr),
    descAr: str(p.descAr),
    descEn: str(p.descEn),
    cuisine: str(p.cuisine) || 'Unknown',
    description: str(p.description).slice(0, 120),
    calories: num(p.calories), protein: num(p.protein), carbs: num(p.carbs), fat: num(p.fat),
    ingredients: Array.isArray(p.ingredients) ? p.ingredients.filter(function (i) { return typeof i === 'string' && i.trim(); }).slice(0, 8) : []
  };
}
 
 
 
 
async function analyzeMealWithGeminiDirect(base64Image, lang) {
  const m = base64Image.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.*)$/);
  if (!m) throw new Error('bad image data url');
  const key = (typeof window.VOLTA_GEMINI_KEY === 'string' && window.VOLTA_GEMINI_KEY) || '';
  if (!key) throw new Error('no user key set');
  const body = {
    contents: [{ parts: [ { text: voltaMealPrompt(lang) }, { inline_data: { mime_type: m[1], data: m[2] } } ] }],
    generationConfig: { temperature: 0.2, maxOutputTokens: 4096, responseMimeType: 'application/json' }
  };
  let lastErr = null;
  for (let i = 0; i < VOLTA_MEAL_GEMINI_MODELS.length; i++) {
    const ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    const timer = ctrl ? setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, 25000) : null;
    try {
      const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + VOLTA_MEAL_GEMINI_MODELS[i] + ':generateContent?key=' + encodeURIComponent(key), {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body), signal: ctrl ? ctrl.signal : undefined
      });
      const j = await r.json().catch(function () { return null; });
      if (!r.ok) {
        const msg = (j && j.error && j.error.message) || ('Gemini HTTP ' + r.status);
        if (r.status === 404 && i < VOLTA_MEAL_GEMINI_MODELS.length - 1) { lastErr = new Error(msg); if (timer) clearTimeout(timer); continue; }
        if (timer) clearTimeout(timer);
        throw new Error(msg);
      }
      if (timer) clearTimeout(timer);
      const parts = (j && j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts) || [];
      const text = parts.map(function (p) { return p.text || ''; }).join('');
      const parsed = voltaExtractMealJson(text);
      if (!parsed) throw new Error('Gemini returned no JSON');
      if (parsed.error === 'no_food') throw new Error('no_food');
      return voltaNormalizeMeal(parsed, lang);
    } catch (e) {
      if (timer) clearTimeout(timer);
      throw e;
    }
  }
  throw (lastErr || new Error('Gemini unavailable'));
}

 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
const GEMINI_MEALS_CACHE_KEY = 'volta_gemini_meals_v1';
const LOC_INFO_CACHE_KEY = 'fb_loc_info_v1';

 
 
 
 
async function voltaUserLocationInfo() {
  const day = new Date().toDateString();
  try {
    const cached = JSON.parse(localStorage.getItem(LOC_INFO_CACHE_KEY) || 'null');
    if (cached && cached.day === day) {
      if (cached.tz && /^(?:Africa\/Cairo|Egypt)$/i.test(cached.tz) && (!cached.country || /^ISO:/i.test(cached.country))) {
        cached.country = 'Egypt';
        try { localStorage.setItem(LOC_INFO_CACHE_KEY, JSON.stringify(cached)); } catch (e0) {}
      }
      return cached;
    }
  } catch (e) {}
  const info = { day: day, country: '', city: '', source: 'locale' };
  const revGeo = async function (lat, lon) {
    try {
      const r = await fetch('https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=' + encodeURIComponent(lat) + '&longitude=' + encodeURIComponent(lon) + '&localityLanguage=en');
      const j = await r.json();
      if (j && j.countryName) {
        return { country: String(j.countryName), city: String(j.city || j.locality || j.principalSubdivision || ''), lat: lat, lon: lon };
      }
    } catch (e) {}
    return null;
  };
   
  try {
    const lc = store.locCache;
    if (lc && typeof lc.lat === 'number') {
      const got = await revGeo(lc.lat, lc.lon);
      if (got) { info.country = got.country; info.city = got.city; info.source = 'coords'; }
    }
  } catch (e) {}
   
   
   
  if (!info.country) {
    let permState = '';
    try {
      const perm = await navigator.permissions.query({ name: 'geolocation' });
      permState = perm.state;    
    } catch (e) {}
    const locEnabled = (typeof store !== 'undefined') ? store.locationEnabled !== false : true;
    if (navigator.geolocation && permState !== 'denied' && (permState === 'granted' || locEnabled)) {
      const pos = await new Promise(function (resolve) {
        let settled = false;
        try {
          navigator.geolocation.getCurrentPosition(function (p) { if (!settled) { settled = true; resolve(p); } }, function () { if (!settled) { settled = true; resolve(null); } }, { enableHighAccuracy: false, timeout: 9000, maximumAge: 600000 });
          setTimeout(function () { if (!settled) { settled = true; resolve(null); } }, 9500);
        } catch (e) { resolve(null); }
      });
      if (pos) {
        const got = await revGeo(pos.coords.latitude, pos.coords.longitude);
        if (got) { info.country = got.country; info.city = got.city; info.source = 'live'; }
      } else if (permState !== 'granted') {
        info.source = 'denied';    
      }
    }
  }
   
  if (!info.country) {
    try {
      const langs = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || ''];
      let region = '';
      for (let i = 0; i < langs.length; i++) {
        const m = String(langs[i] || '').match(/-([A-Z]{2})$/);
        if (m) { region = m[1]; break; }
      }
      let tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
      if (/^(?:Africa\/Cairo|Egypt)$/i.test(tz)) {
        info.country = 'Egypt';
        info.city = info.city || '';
        info.tz = tz;
        info.source = 'timezone';
      } else if (region || tz) {
        info.country = region ? ('ISO:' + region) : '';    
        info.city = '';
        info.tz = tz;
        info.source = 'locale';
      }
    } catch (e) {}
  }
  try { localStorage.setItem(LOC_INFO_CACHE_KEY, JSON.stringify(info)); } catch (e) {}
  return info;
}

 
 
 
function currentDietPref() {
  try {
    const u = currentUser();
    if (!u) return 'None';
    const s = u.survey && u.survey.diet_pref;
    const pr = u.profile && (u.profile.diet_pref || u.profile.diet);
    const p = u.plan && u.plan.preferences && u.plan.preferences.diet_pref;
    return s || pr || p || 'None';
  } catch (e) { return 'None'; }
}
window.currentDietPref = currentDietPref;

 
 
 
 
 
 
 
 
 
 
 
function geminiMealGenPrompt(loc, targets, lang, dietPref, catalogNames) {
  const ar = (lang === 'ar');
  const place = loc && loc.country
    ? ((loc.country.indexOf('ISO:') === 0 ? (ar ? 'الدولة ذات الرمز الدولي ' : 'the country with ISO code ') + loc.country.slice(4) : loc.country) + (loc.city ? (ar ? ' ، وحول مدينة ' : ', around the city of ') + loc.city : '') + (loc.tz ? (ar ? ' (المنطقة الزمنية ' + loc.tz + ')' : ' (timezone ' + loc.tz + ')') : ''))
    : (ar ? 'بلد المستخدم (غير معروف — اختر وجبات لياقة عالمية شائعة).' : 'the user\'s country (unknown — pick widely popular international fitness meals)');
  const macroLine = targets
    ? (ar
      ? ('\n- هدف التغذية اليومي للمستخدم نحو ' + targets.kcal + ' سعرة، مع نحو ' + targets.p + ' جرام بروتين / ' + targets.c + ' جرام كارب / ' + targets.f + ' جرام دهون على مدار اليوم — اضبط حجم كل وجبة بحيث تبلغ الوجبات الثماني معًا هذا المستوى تقريبًا.')
      : ('\n- The user\'s daily nutrition target is ~' + targets.kcal + ' kcal with ~' + targets.p + 'g protein / ~' + targets.c + 'g carbs / ~' + targets.f + 'g fat across the day — size each meal so the EIGHT meals together roughly land in that budget.'))
    : (ar
      ? '\n- لا توجد أهداف تغذية معروفة — استخدم أحجام وجبات لياقة متوازنة.'
      : '\n- No nutrition targets known — use balanced fitness-portion sizes.');
   
   
   
   
   
  const pref = String(dietPref || 'None');
  let dietRules = '';
  if (pref === 'Vegetarian') {
    dietRules = ar
      ? '\n\nالمستخدم نباتي — قواعد صارمة:\n- ممنوع تمامًا: أي لحم أو دواجن أو سمك أو مأكولات بحرية أو جيلاتين أو مرق لحم أو شحم أو صلصات مبنية على اللحم.\n- البيض ومنتجات الألبان مسموحة. ابنِ وجبات نباتية عالية البروتين (بقوليات، توفو، بيض، ألبان، مكسرات).'
      : '\n\nTHE USER IS VEGETARIAN — STRICT RULES:\n- ABSOLUTELY NO meat, poultry, fish, seafood, gelatin, animal broth/stock, lard, or meat-based sauces.\n- Eggs and dairy ARE allowed. Build high-protein vegetarian meals (legumes, tofu, eggs, dairy, nuts).';
  } else if (pref === 'Vegan') {
    dietRules = ar
      ? '\n\nالمستخدم نباتي صرف (فيغان) — قواعد صارمة:\n- ممنوع تمامًا: اللحم والدواجن والسمك والمأكولات البحرية والبيض والحليب والجبن والزبادي والزبدة والقشطة والعسل والجيلاتين وأي منتج حيواني.\n- كل شيء نباتي 100% (بقوليات، توفو، تمبه، حبوب، مكسرات، بذور، خضروات، حليب نباتي).'
      : '\n\nTHE USER IS VEGAN — STRICT RULES:\n- ABSOLUTELY NO meat, poultry, fish, seafood, eggs, dairy, milk, cheese, yogurt, butter, cream, honey, gelatin, or animal broth/stock.\n- Everything must be 100% plant-based (legumes, tofu, tempeh, grains, nuts, seeds, vegetables, plant milk).';
  } else if (pref === 'Gluten-free') {
    dietRules = ar
      ? '\n\nالمستخدم يحتاج طعامًا خاليًا من الغلوتين (حساسية صارية) — قواعد صارمة:\n- ممنوع تمامًا: القمح والشعير والجاودار والبرغل والكسكس والسميد والشوفان العادي والخبز والمعكرونة والتورتيلا العادية وفتات الخبز والصلصات المكثفة بالدقيق وصويا صوص العادي.\n- مسموح: الأرز والبطاطس والكينوا والذرة والحنطة السوداء والشوفان المعتمد خالٍ من الغلوتين والبقوليات والبيض واللحوم/السمك الحلال والألبان والفاكهة والخضروات. استخدم صوص التاماري بدل صويا صوص.'
      : '\n\nTHE USER IS GLUTEN-FREE (celiac-safe) — STRICT RULES:\n- ABSOLUTELY NO wheat, barley, rye, spelt, bulgur, couscous, semolina, regular oats, malt, regular bread/pasta/pita/tortilla/wraps, breadcrumbs, flour-thickened sauces, or regular soy sauce.\n- Naturally gluten-free staples are fine: rice, potatoes, quinoa, corn, buckwheat, certified-gluten-free oats, legumes, eggs, meat/fish (halal), dairy, fruit, vegetables. Use tamari instead of soy sauce.';
  } else if (pref === 'Keto') {
    dietRules = ar
      ? '\n\nالمستخدم يتبع نظام الكيتو — قواعد صارمة:\n- اجعل كل وجبة منخفضة الكارب جدًا: بدون أرز أو معكرونة أو خبز أو بطاطس أو سكر أو شوفان أو عسل أو عصير فاكهة أو صلصات سكرية. التوت بكميات صغيرة فقط.\n- ابنِ الوجبات حول البروتين والدهون الصحية والخضروات منخفضة الكارب (بيض، لحوم/سمك حلال، جبن، أفوكادو، زيت زيتون، مكسرات، خضروات ورقية).'
      : '\n\nTHE USER IS KETO — STRICT RULES:\n- Keep every meal VERY LOW CARB: no rice, pasta, bread, potatoes, sugar, oats, honey, fruit juice, or sweet sauces. Berries in small amounts only.\n- Build meals around protein + healthy fats + low-carb vegetables (eggs, meat/fish (halal), cheese, avocado, olive oil, nuts, leafy greens).';
  }
   
   
   
   
  let catalogBlock = '';
  if (Array.isArray(catalogNames) && catalogNames.length) {
    const catList = catalogNames.map(function (n) { return '- ' + n; }).join('\n');
    catalogBlock = ar
      ? ('\n\nقاعدة بيانات الأطباق المحلية للتطبيق حول هذا البلد (' + catalogNames.length + ' طبقاً — اختر 8 منها أو أطباق قريبة جداً منها حسب القواعد أعلاه):\n' + catList)
      : ('\n\nTHE APP\'S LOCAL DISH DATABASE FOR THIS COUNTRY (' + catalogNames.length + ' dishes — choose today\'s 8 meals FROM THIS LIST, or very close local variants, subject to the rules above):\n' + catList);
  }
  if (ar) {
    return 'أنت خبير أطعمة محلية وخبير تغذية رياضية تعيش تمامًا في مكان إقامة المستخدم: ' + place + '.\n\nأنشئ ثماني وجبات يتناولها المستخدم اليوم. اختر الخيارات الشائعة والمحبوبة فعلًا التي يأكلها الناس حول هذا الموقع — أطباق محلية مفضلة ووجبات يومية شعبية ومكونات متوفرة بسهولة في ذلك البلد (وليس طعام جيم غربيًا عامًا إذا كان للمطبخ المحلي طابعه الخاص).\n\nقواعد غذائية مطلقة (تطبيق حلال):\n- حلال تمامًا: لا لحم خنزير إطلاقًا، ولا بيكون، ولا نقانق أو سلامي أو بيبروني.\n- لا كحول بأي شكل — لا نبيذ ولا جعة ولا روم ولا فودكا ولا ويسكي ولا نبيذ طبخ ولا ميرين ولا ساكي ولا فانيلا كحولية. استبدلها بمرق أو مرق خضروات أو عصير ليمون أو معجون طماطم.\n- اللحوم من الدجاج أو البقر أو الغنم أو الديك الرومي أو الماعز أو السمك/المأكولات البحرية (حلال الذبح) فقط. أطباق نباتية مرحب بها.\n- لا سوشي ولا أطباق السمك النيء.\n- لا أي إضافات غير حلال مهما كانت.' + dietRules + macroLine + '\n\nأعد وجبتين للفطور ووجبتين للغداء ووجبتين للعشاء ووجبتين خفيفتين (سناك) — 8 وجبات إجمالًا (حصص واقعية بسعرات وماكروز واقعية).\n- العشاء إجباري أن يكون خفيفًا وسهلًا: أكلات بسيطة بدون طهي أو بطهو أقل ما يمكن مثل الزبادي مع الفاكهة أو طبق فواكه أو جبن قريش أو سلطة صغيرة أو بيضة مسلوقة مع توست — وليس وجبة مطبوخة كاملة أبدًا.\n- الوجبات الخفيفة (سناك) أكلات خفيفة أيضًا: فاكهة، زبادي، حفنة مكسرات، حمص مع خضروات، أو ما شابه.' + '\n\nردّ بمصفوفة JSON صالحة فقط (بدون ماركداون وبدون أقواس كود) من 8 عناصر بالضبط:\n[\n  { "name": "اسم الوجبة بالعربية بحد أقصى 40 حرفًا",\n    "nameEn": "نفس اسم الوجبة بحروف لاتينية (إنجليزي)",\n    "desc": "جملة قصيرة شهية بالعربية بحد أقصى 100 حرف، تذكر أن الطبق شعبي حول هذا الموقع",\n    "descEn": "نفس الجملة بالإنجليزية (بحد أقصى 100 حرف)",\n    "kcal": رقم، "p": رقم (بروتين جرام)، "c": رقم (كارب جرام)، "f": رقم (دهون جرام)،\n    "mealType": "breakfast" أو "lunch" أو "dinner" أو "snack"،\n    "ingredients": ["3-6 مكونات رئيسية بالعربية"] }\n]\n\nالقواعد:\n- "name" و "desc" و "ingredients" بالعربية حصرًا؛ "nameEn" بحروف لاتينية دائمًا.\n- "descEn" بالإنجليزية حصرًا (تُعرض فورًا عندما يعمل التطبيق بالإنجليزية).\n- السعرات والماكروز أرقام بسيطة لحصة واقعية واحدة.\n- يجب أن تكون الأطباق معروفة وشعبية فعلًا حول الموقع.\n- كل وجبة يجب أن تحقق قواعد الحلال وقواعد النظام الغذائي الشخصي أعلاه — أي مخالفة واحدة تُبطل الإجابة كلها.' + catalogBlock;
  }
  return 'You are a local food expert and sports nutritionist living exactly where the user is: ' + place + '.\n\nGenerate EIGHT meals the user should eat today. Pick the POPULAR and better-loved real options people around this location actually eat — local favourites, well-rated everyday dishes and easily available ingredients from that country (NOT generic western gym food when the location has its own cuisine).\n\nABSOLUTE DIETARY RULES (halal app):\n- STRICTLY HALAL: no pork, no bacon, no ham, no lard, no pork sausage/salami/pepperoni.\n- NO ALCOHOL in any form — no wine, beer, rum, vodka, whiskey, cooking wine, mirin, sake, liqueur, alcohol-based vanilla. Use broth, stock, lemon juice or tomato paste instead.\n- Meat only from chicken, beef, lamb, turkey, goat or fish/seafood (halal-slaughterable). Vegetarian and vegan dishes are welcome.\n- NO SUSHI and no raw-fish dishes.\n- No non-halal additions of any kind.' + dietRules + macroLine + '\n\nReturn 2 breakfast, 2 lunch, 2 dinner and 2 snack meals (8 total — realistic portions, with realistic kcal/macros).\n- DINNER must always be LIGHT and EASY: simple no-cook or minimal-cook bites like yogurt with fruit, a fruit plate, cottage cheese, a small salad, or a boiled egg with toast — NEVER a full cooked meal.\n- SNACKS are light bites too: fruit, yogurt, a handful of nuts, hummus with veggies, or the like.\n\nRespond with ONLY a valid JSON array (no markdown, no code fences) of exactly 8 objects:\n[\n  { "name": "meal name in English (LATIN letters), max 40 chars",\n    "nameEn": "same meal name in English/Latin script",\n    "nameAr": "the SAME meal name written in REAL Arabic script (max 40 chars)",\n    "descAr": "the same appetizing sentence in Arabic (max 100 chars)",\n    "ingredientsAr": ["the same 3-6 main ingredients in Arabic"],\n    "desc": "one short appetizing sentence in English, max 100 chars, mention it is popular around this location",\n    "kcal": number, "p": number (protein g), "c": number (carbs g), "f": number (fat g),\n    "mealType": "breakfast" | "lunch" | "dinner" | "snack",\n    "ingredients": ["3-6 main ingredients in English"] }\n]\n\nRules:\n- "name", "desc", "ingredients" and "nameEn" in English.\n- "nameAr", "descAr" and "ingredientsAr" MUST be written in Arabic script — they are the Arabic versions of the SAME meals, shown INSTANTLY when the app runs in Arabic. Never leave them empty.\n- HARD RULE: the "name" MUST always be written in English/Latin letters — for local dishes use the transliterated English name (e.g. "Ful Medames", "Koshari", "Taameya Sandwich"), NEVER Arabic or any non-Latin script.\n- kcal/p/c/f are plain numbers for ONE realistic serving.\n- Dishes must be recognizable and genuinely popular around the location.\n- EVERY meal must satisfy BOTH the halal rules AND the user\'s personal dietary rules above — a single violation fails the whole answer.' + catalogBlock;
}

function voltaNormalizeGeminiMeals(arr, lang, dietPref) {
  const out = [];
  const seen = {};
  const prefTag = (dietPref && dietPref !== 'None' && dietPref !== 'Halal') ? dietPref : null;
  (Array.isArray(arr) ? arr : []).forEach(function (m) {
    if (!m || typeof m !== 'object') return;
    const num = function (v) { const n = Number(v); return isFinite(n) && n > 0 ? Math.round(n) : 0; };
    const str = function (v) { return (typeof v === 'string') ? v.trim() : ''; };
    const name = str(m.name);
    if (!name || seen[name]) return;
    seen[name] = 1;
    const type = ['breakfast', 'lunch', 'dinner', 'snack'].indexOf(String(m.mealType || '').toLowerCase()) !== -1 ? String(m.mealType).toLowerCase() : 'lunch';
    const ingClean = function (arr) {
      return (Array.isArray(arr) ? arr : []).filter(function (i) { return typeof i === 'string' && i.trim(); }).slice(0, 8);
    };
    const baseIsAr = hasArabicScript(name);
    out.push({
      name: name.slice(0, 60),
      nameEn: str(m.nameEn || name).slice(0, 60),
       
       
      nameAr: (str(m.nameAr) || (baseIsAr ? name : '')).slice(0, 60),
      descAr: (str(m.descAr) || (baseIsAr ? str(m.desc) : '')).slice(0, 140),
      descEn: (str(m.descEn) || (!baseIsAr ? str(m.desc) : '')).slice(0, 140),
      ingredientsAr: (ingClean(m.ingredientsAr).length || baseIsAr) ? ingClean(m.ingredientsAr).length ? ingClean(m.ingredientsAr) : ingClean(m.ingredients) : [],
      desc: str(m.desc).slice(0, 120),
      kcal: num(m.kcal), p: num(m.p), c: num(m.c), f: num(m.f),
      fiber: 0, diet: prefTag ? prefTag.toLowerCase() : 'halal', mealType: type,
      cuisine: str(m.cuisine) || 'Local',
      tags: ['Popular near you', 'Halal'].concat(prefTag ? [prefTag] : []),
      ingredients: ingClean(m.ingredients),
      recipe: [], image: '', gemini: true
    });
  });
  return out;
}

async function generateGeminiLocalMeals(force) {
  const key = (typeof window.VOLTA_GEMINI_KEY === 'string' && window.VOLTA_GEMINI_KEY) || '';
  if (!key || !navigator.onLine) return null;
  const loc = await voltaUserLocationInfo();
  if (loc.source === 'denied' && !loc.country && !loc.tz) {   }
   
  let targets = null;
  try {
    const u = currentUser();
    if (u && u.plan && u.plan.diet) {
      const d = u.plan.diet;
      targets = { kcal: Math.round(d.dailyCalories || 2000), p: d.macros && d.macros.p || 150, c: d.macros && d.macros.c || 200, f: d.macros && d.macros.f || 55 };
    }
  } catch (e) {}
  const lang = (store.lang === 'ar') ? 'ar' : 'en';
   
   
  const dietPref = currentDietPref();
   
   
  let catNames = null;
  try {
    if (window.VoltaMealEngine) {
      const cat = window.VoltaMealEngine.catalog(loc && loc.country, dietPref, 90);
      if (cat && cat.names && cat.names.length) catNames = cat.names;
    }
  } catch (e) {}
  const body = {
    contents: [{ parts: [{ text: geminiMealGenPrompt(loc, targets, lang, dietPref, catNames) }] }],
    generationConfig: { temperature: 0.85, maxOutputTokens: 4096, responseMimeType: 'application/json' }
  };
  let lastErr = null;
  for (let i = 0; i < VOLTA_MEAL_GEMINI_MODELS.length; i++) {
    const ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    const timer = ctrl ? setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, 26000) : null;
    try {
      const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + VOLTA_MEAL_GEMINI_MODELS[i] + ':generateContent?key=' + encodeURIComponent(key), {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body), signal: ctrl ? ctrl.signal : undefined
      });
      const j = await r.json().catch(function () { return null; });
      if (!r.ok) {
        const msg = (j && j.error && j.error.message) || ('Gemini HTTP ' + r.status);
        if (timer) clearTimeout(timer);
        if (r.status === 404 && i < VOLTA_MEAL_GEMINI_MODELS.length - 1) { lastErr = new Error(msg); continue; }
        throw new Error(msg);
      }
      if (timer) clearTimeout(timer);
      const parts = (j && j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts) || [];
      const text = parts.map(function (p) { return p.text || ''; }).join('');
      let parsed = null;
      try { parsed = JSON.parse(text); } catch (e) {
        const s = text.indexOf('['), e2 = text.lastIndexOf(']');
        if (s !== -1 && e2 > s) { try { parsed = JSON.parse(text.slice(s, e2 + 1)); } catch (e3) {} }
      }
      const meals = voltaNormalizeGeminiMeals(parsed, lang, dietPref);
      if (!meals.length) throw new Error('Gemini returned no meals');
      const record = {
        day: new Date().toDateString(),
        email: (typeof store !== 'undefined' && store.session) || '',
        diet: dietPref,    
        lang: lang,        
                           
                           
                           
        translations: {},  
        country: (loc && loc.country) || '', city: (loc && loc.city) || '', source: (loc && loc.source) || '',
        at: Date.now(), meals: meals
      };
      try { localStorage.setItem(GEMINI_MEALS_CACHE_KEY, JSON.stringify(record)); } catch (e) {}
      return record;
    } catch (e) {
      if (timer) clearTimeout(timer);
      lastErr = e;
      if (e && e.name === 'AbortError') break;
    }
  }
  if (!force) console.warn('[Gemini meals] generation failed:', lastErr && lastErr.message);
  return null;
}

 
 
 
 
function geminiMealsToday() {
  try {
    const r = JSON.parse(localStorage.getItem(GEMINI_MEALS_CACHE_KEY) || 'null');
    if (r && r.day === new Date().toDateString() && (r.meals || []).length >= 4) {
      if (!r.email || !store.session || r.email === store.session) {
        if (String(r.contextKey || '') === String(currentMealContextKey())) {
           
           
           
           
           
           
           
           
          return r;
        }
      }
    }
  } catch (e) {}
  return null;
}

 
 
 
 
 
 
function geminiCurLang() { return (store.lang === 'ar') ? 'ar' : 'en'; }
function geminiApplyLang(rec) {
  if (!rec) return rec;
  const cur = geminiCurLang();
  const base = String(rec.lang || 'en');
  const trMap = (rec.translations && rec.translations[cur]) || null;
  const db = (typeof window !== 'undefined') ? window.VOLTA_AR_DB : null;
  const meals = (rec.meals || []).map(function (m, i) {
    if (!m) return m;
    const stable = { baseName: m.baseName || m.name };
     
     
     
     
     
     
    if (cur === 'ar') {
      const arDesc = (m.descAr && hasArabicScript(m.descAr))
        ? m.descAr
        : (window.VoltaRecipeAR && m.desc && VoltaRecipeAR.desc(m.desc)) || m.desc;
      const arIngs = (m.ingredientsAr && m.ingredientsAr.length && hasArabicScript(m.ingredientsAr[0]))
        ? m.ingredientsAr
        : ((window.VoltaRecipeAR && Array.isArray(m.ingredients) && m.ingredients.length) ? m.ingredients.map(function (x) { return VoltaRecipeAR.ingredient(x); }) : m.ingredients);
      const arRecs = (m.recipeAr && m.recipeAr.length && hasArabicScript(m.recipeAr[0]))
        ? m.recipeAr
        : ((window.VoltaRecipeAR && Array.isArray(m.recipe) && m.recipe.length) ? m.recipe.map(function (x) { return VoltaRecipeAR.step(x); }) : m.recipe);
      if (m.nameAr && hasArabicScript(m.nameAr)) {
        return Object.assign({}, m, stable, {
          _src: 'inline',
          name: m.nameAr,
          descEn: m.descEn || m.desc,
          desc: arDesc,
          ingredientsEn: m.ingredientsEn || m.ingredients,
          ingredients: arIngs,
          recipeEn: m.recipeEn || m.recipe,
          recipe: arRecs
        });
      }
      const dbKey = (isLatinScript(m.nameEn) ? m.nameEn : '') || m.name;
      const dbRec = (db && db.mealRecords) ? db.mealRecords[dbKey] : null;
      const dbName = (db && db.meals) ? (db.meals[dbKey] || db.meals[m.name]) : null;
      if ((dbRec && dbRec.name) || dbName) {
        return Object.assign({}, m, stable, {
          _src: 'db',
          name: (dbRec && dbRec.name) || dbName,
          descEn: m.descEn || m.desc,
          desc: (dbRec && dbRec.desc) || arDesc,
          ingredientsEn: m.ingredientsEn || m.ingredients,
          ingredients: (dbRec && dbRec.ingredients && dbRec.ingredients.length) ? dbRec.ingredients : arIngs,
          recipeEn: m.recipeEn || m.recipe,
          recipe: arRecs
        });
      }
    } else {
      if (isLatinScript(m.nameEn) && hasArabicScript(m.name)) {
        return Object.assign({}, m, stable, {
          _src: 'inline-en',
          name: m.nameEn,
          desc: m.descEn || m.desc,
          ingredients: m.ingredientsEn || m.ingredients,
          recipe: m.recipeEn || m.recipe
        });
      }
       
       
       
      if (hasArabicScript(m.name) && db && db.rev) {
        const enFromDb = db.rev[String(m.name).trim()];
        if (enFromDb) {
          return Object.assign({}, m, stable, {
            _src: 'db-en',
            name: enFromDb,
            desc: m.descEn || m.desc
          });
        }
      }
    }
    const t = trMap ? (trMap[String(i)] || trMap[m.name]) : null;
    if (t) {
      return Object.assign({}, m, stable, {
        _src: 'tr',
        name: t.name || m.name,
        desc: t.desc || m.desc,
        ingredients: (t.ingredients && t.ingredients.length) ? t.ingredients : m.ingredients
      });
    }
    return Object.assign({}, m, stable);
  });
   
  const covered = meals.every(function (m) {
    if (!m) return true;
    return m._src === 'inline' || m._src === 'db' || m._src === 'inline-en' ||
      m._src === 'db-en' || m._src === 'tr' || base === cur;
  });
  return Object.assign({}, rec, { meals: meals, _needsTranslation: !covered });
}

 
 
 
 
 
function hasArabicScript(s) {
  return /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/.test(String(s || ''));
}
function isLatinScript(s) {
  s = String(s || '').trim();
  return s.length > 0 && !hasArabicScript(s);
}
function geminiDisplayName(m) {
  if (!m) return '';
   
   
   
  if (store.lang === 'ar') {
    if (m.nameAr && hasArabicScript(m.nameAr)) return cleanMealVariantName(m.nameAr);
    const db = window.VOLTA_AR_DB;
    if (db) {
      const dbName = db.meals[m.nameEn || m.name];
      if (dbName) return cleanMealVariantName(dbName);
    }
    return cleanMealVariantName(m.name);
  }
  if (hasArabicScript(m.name) && isLatinScript(m.nameEn)) return cleanMealVariantName(m.nameEn);
  if (hasArabicScript(m.name)) {
    const db = window.VOLTA_AR_DB;
    const enFromDb = (db && db.rev) ? db.rev[String(m.name).trim()] : null;
    if (enFromDb) return cleanMealVariantName(enFromDb);
  }
  return cleanMealVariantName(m.name);
}

 
 
function renderDietMealsCards(meals, meta) {
  const panel = document.getElementById('diet-meals');
  if (!panel) return;
  const ar = (store.lang === 'ar');
  const kcalUnit = ar ? 'سعرة' : 'kcal';
  const pLabel = ar ? 'ب' : 'P', cLabel = ar ? 'ك' : 'C', fLabel = ar ? 'د' : 'F';
  const logBtnLabel = ar ? 'تسجيل هذه الوجبة' : 'Log this meal';
  const loggedLabel = ar ? 'تم التسجيل' : 'Logged';
  const dietLog = getDietLog();
  const todayStr = (typeof localDateStr === 'function') ? localDateStr() : null;
  const gemini = !!(meta && meta.gemini);
  const catalogMeal = !!(meta && meta.catalog);
  let html = '';
   
   
   
   
   
   
   
   
   
   
   
  if (gemini) {
     
     
     
     
    html += '<div class="gemini-meal-src">' +
      '<span class="gemini-meal-caption" data-ar="وجبات مقترحة حسب أهدافك">' + (ar ? 'وجبات مقترحة حسب أهدافك' : 'Adaptive meal recommendations') + '</span>' +
      '<button class="gemini-meal-regen" id="gemini-meal-regen-btn" onclick="regenerateDietPlanConfirm(this)"><i class="fa-solid fa-rotate"></i> <span data-ar="إعادة توليد خطة غذائية أخرى">' + (ar ? 'إعادة توليد خطة غذائية أخرى' : 'Regenerate Another Diet Plan') + '</span></button>' +
      '</div>';
     
     
    if (meta && meta.trLoading) {
      html += '<div class="gemini-meal-tr-status"><i class="fa-solid fa-language fa-spin"></i><span>' + (ar ? 'جارٍ ترجمة وجباتك إلى العربية…' : 'Translating your meals…') + '</span></div>';
    } else if (meta && meta.trOffline) {
      html += '<div class="gemini-meal-tr-status off"><i class="fa-solid fa-wifi"></i><span>' + (ar ? 'أنت غير متصل — تظهر الوجبات بلغتها الأصلية وستُترجم تلقائياً عند عودة الاتصال.' : 'You\'re offline — meals show in their original language and will be translated automatically once you reconnect.') + '</span></div>';
    }
  } else {
     
     
    html += '<div class="gemini-meal-src">' +
      '<button class="gemini-meal-regen" id="gemini-meal-regen-btn" onclick="regenerateDietPlanConfirm(this)"><i class="fa-solid fa-rotate"></i> <span data-ar="إعادة توليد خطة غذائية أخرى">' + (ar ? 'إعادة توليد خطة غذائية أخرى' : 'Regenerate Another Diet Plan') + '</span></button>' +
      '</div>';
  }
  html += (meals || []).map(function (m, idx) {
     
     
    const dispName = gemini ? geminiDisplayName(m) : getMealName(m);
     
     
     
    const refKey = String(m.baseName || m.name);
    const isLoggedToday = dietLog.some(function (x) {
      return x.mealType === 'ai-meal' && x.date === todayStr &&
        (x.refKey ? x.refKey === refKey : x.name === dispName);
    });
    const btnStyle = isLoggedToday ? 'background:var(--green);color:#fff;cursor:default;' : '';
    const btnAttrs = isLoggedToday ? 'disabled' : '';
    const btnInner = isLoggedToday
      ? '<i class="fa-solid fa-check"></i> <span>' + loggedLabel + '</span>'
      : '<i class="fa-solid fa-plus"></i> <span>' + logBtnLabel + '</span>';
    const nameAttr = String(m.name).replace(/"/g, '&quot;');
    const onclick = gemini
      ? 'logGeminiMeal(' + idx + ')'
      : 'logAIMeal(\'' + String(m.name).replace(/'/g, "\\'") + '\', ' + idx + ')';
     
     
     
     
     
     
     
    const nameTap = gemini
      ? '<h4 class="diet-meal-name" onclick="showGeminiMealInfo(' + idx + ')">' + dispName + '</h4>'
      : '<h4 class="diet-meal-name" onclick="showMealInfo(\'' + String(m.name).replace(/'/g, "\\'") + '\')">' + dispName + '</h4>';
    const infoOnclick = gemini
      ? 'showGeminiMealInfo(' + idx + ')'
      : 'showMealInfo(\'' + String(m.name).replace(/'/g, "\\'") + '\')';
    const infoBtn = '<button class="diet-more-info" onclick="' + infoOnclick + '">' +
      '<i class="fa-solid fa-circle-info"></i> <span>' + (ar ? 'معلومات أكثر' : 'More info') + '</span></button>';
    const targetKcal = Number(m.slotTargetCalories) || Math.round((Number((window.__voltaDietTargets || {}).kcal) || 2000) * ({ breakfast: .12, lunch: .18, dinner: .12, snack: .08 }[String(m.mealType || '').toLowerCase()] || .12));
    const hiddenMealTags = { 'high fiber': true, 'high protein': true, 'on target': true };
    const rawTags = catalogMeal && window.VoltaMealEngine && window.VoltaMealEngine.nutritionTags
      ? window.VoltaMealEngine.nutritionTags(m, { targetKcal: targetKcal, dietPref: currentDietPref() }).filter(function (tag) {
          return !hiddenMealTags[String(tag || '').trim().toLowerCase()];
        }) : [];
    const tagAr = { 'Lower carb': 'كربوهيدرات أقل', 'Light': 'خفيفة', 'Gluten-free': 'خالٍ من الغلوتين', 'Vegetarian': 'نباتي', 'Vegan': 'نباتي صرف', 'Keto': 'كيتو', 'Halal': 'حلال' };
    const nutritionBadges = rawTags.length ? '<div class="diet-nutrition-badges">' + rawTags.map(function (tag) {
      return '<span class="diet-nutrition-badge">' + (ar ? (tagAr[tag] || tag) : tag) + '</span>';
    }).join('') + '</div>' : '';
    const ingLine = (gemini && m.ingredients && m.ingredients.length)
      ? '<p class="diet-desc" style="margin-top:-6px;font-size:.74rem;">' + m.ingredients.slice(0, 6).join(' · ') + '</p>'
      : '';
    return '<div class="diet-card" id="diet-meal-card-' + idx + '" data-meal-name="' + nameAttr + '">' +
      nameTap + '<p class="diet-desc">' + (gemini ? m.desc : getMealDesc(m)) + '</p>' + ingLine +
      '<div class="diet-macro-tags"><span class="dmt dmt-kcal"><b>' + m.kcal + '</b> ' + kcalUnit + '</span><span class="dmt dmt-carbs"><b>' + m.c + 'g</b> ' + cLabel + '</span><span class="dmt dmt-protein"><b>' + m.p + 'g</b> ' + pLabel + '</span><span class="dmt dmt-fat"><b>' + m.f + 'g</b> ' + fLabel + '</span></div>' + nutritionBadges +
      '<button class="btn primary small diet-log-meal-btn" id="diet-log-meal-btn-' + idx + '" onclick="' + onclick + '" style="width:100%;margin-top:10px;font-size:.8rem;padding:8px;' + btnStyle + '" ' + btnAttrs + '>' + btnInner + '</button>' +
      infoBtn +
      '</div>';
  }).join('');
  panel.innerHTML = html;
   
   
   
   
  try { window.__voltaMealCards = { meals: (meals || []), gemini: !!gemini }; } catch (e) {}
  setTimeout(applyTranslations, 0);
}

 
 
 
 
 
 
 
 
 
 
let __geminiMealsBusy = false;
 
 
 
 
function buildEngineMealRecord(forceNew) {
  try {
    if (!(window.VoltaMealEngine && window.VoltaMealEngine.TOTAL)) return null;
    let prevSeed = 0;
    try { prevSeed = Number(localStorage.getItem('fb_engine_seed') || 0) || 0; } catch (e) {}
    const seed = forceNew ? (prevSeed + 1) : prevSeed;
    try { localStorage.setItem('fb_engine_seed', String(seed)); } catch (e) {}
    const email = (typeof store !== 'undefined' && store.session) || '';
    const lang = (store.lang === 'ar') ? 'ar' : 'en';
    const dietPref = currentDietPref();
    let targets = window.__voltaDietTargets || null;
    if (!targets) {
      try {
        const u = currentUser(), d = u && u.plan && u.plan.diet;
        if (d) targets = { kcal: Math.round(d.dailyCalories || 2000), p: (d.macros && d.macros.p) || 150, c: (d.macros && d.macros.c) || 200, f: (d.macros && d.macros.f) || 55 };
      } catch (e) {}
    }
    if (!targets) targets = { kcal: 2000, p: 150, c: 200, f: 55 };
    let country = voltaUserCountryFallback(), city = '', source = country ? 'profile' : 'locale';
    try {
      const cached = JSON.parse(localStorage.getItem(LOC_INFO_CACHE_KEY) || 'null');
      if (cached) { if (!country) country = cached.country || ''; city = cached.city || ''; if (!country) source = cached.source || 'locale'; }
    } catch (e) {}
    const contextKey = currentMealContextKey();
    const rec = window.VoltaMealEngine.buildRecord({
      country: country, city: city, dietPref: dietPref,
      targets: targets, email: email, day: Date.now(), lang: lang, seed: seed, contextKey: contextKey,
      loc: { country: country, city: city, source: source }
    });
    if (rec && rec.meals && rec.meals.length) {
      try { localStorage.setItem(GEMINI_MEALS_CACHE_KEY, JSON.stringify(rec)); } catch (e) {}
      return rec;
    }
  } catch (e) { console.warn('[MealEngine] buildEngineMealRecord failed:', e); }
  return null;
}

async function maybeShowGeminiMeals() {
  if (__geminiMealsBusy) return;
  __geminiMealsBusy = true;
  try {
    const rec = geminiMealsToday() || buildEngineMealRecord(false);
    if (!rec || !rec.meals || !rec.meals.length) return;
    const shown = geminiApplyLang(rec);
    renderDietMealsCards(shown.meals, { gemini: true, catalog: true, country: rec.country, city: rec.city });
    try { renderPlan(); } catch (e) {}
    try { renderDietPlanPanel(); } catch (e) {}
  } catch (e) {} finally { __geminiMealsBusy = false; }
}
window.maybeShowGeminiMeals = maybeShowGeminiMeals;

let __dietEgyptBrowseOn = false;
let __dietSelectedCountry = '';
let __dietCountryPickerOpen = false;
let __dietSearchQuery = '';

const DIET_COUNTRY_AR = {
  All: 'كل الدول',
  Egyptian: 'مصر',
  Levantine: 'الشام',
  Gulf: 'الخليج',
  Maghrebi: 'المغرب العربي',
  Italian: 'إيطاليا',
  Mexican: 'المكسيك',
  Indian: 'الهند',
  Japanese: 'اليابان',
  Korean: 'كوريا',
  Chinese: 'الصين',
  Turkish: 'تركيا',
  Greek: 'اليونان',
  American: 'أمريكا',
  French: 'فرنسا',
  Spanish: 'إسبانيا',
  Thai: 'تايلاند',
  Vietnamese: 'فيتنام',
  Indonesian: 'إندونيسيا',
  Filipino: 'الفلبين',
  Pakistani: 'باكستان',
  Persian: 'إيران',
  Brazilian: 'البرازيل',
  British: 'بريطانيا',
  German: 'ألمانيا',
  'Eastern European': 'شرق أوروبا',
  EastAfrican: 'شرق أفريقيا',
  WestAfrican: 'غرب أفريقيا',
  International: 'عالمي'
};

function getAvailableDietCountries() {
  const seen = Object.create(null);
  const out = [];
  const push = (k) => {
    const key = String(k || '').trim();
    if (!key || seen[key]) return;
    seen[key] = true;
    out.push(key);
  };
  if (window.VOLTA_COUNTRY_MEALS) Object.keys(window.VOLTA_COUNTRY_MEALS).forEach(push);
  if (window.VOLTA_COUNTRY_MEALS_V60) Object.keys(window.VOLTA_COUNTRY_MEALS_V60).forEach(push);
  if (!seen.Egyptian) push('Egyptian');
  return out;
}

function getCountryMealsPool(countryKey) {
  if (!countryKey || countryKey === 'All') return getAllMealsSearchPool();
  if (countryKey === 'Egyptian') return getEgyptianMealsPool();
  const seen = Object.create(null);
  const out = [];
  const add = function (m) {
    if (!m || !m.name) return;
    const key = String(m.nameEn || m.name).toLowerCase().trim();
    if (!key || seen[key]) return;
    seen[key] = true;
    if (!m.cuisine) m.cuisine = countryKey;
    out.push(m);
  };
  if (window.VOLTA_COUNTRY_MEALS && Array.isArray(window.VOLTA_COUNTRY_MEALS[countryKey])) {
    window.VOLTA_COUNTRY_MEALS[countryKey].forEach(add);
  }
  if (window.VOLTA_COUNTRY_MEALS_V60 && Array.isArray(window.VOLTA_COUNTRY_MEALS_V60[countryKey])) {
    window.VOLTA_COUNTRY_MEALS_V60[countryKey].forEach(add);
  }
  getAllMealsSearchPool().forEach(function (m) {
    if (String(m.cuisine || '').toLowerCase() === countryKey.toLowerCase()) add(m);
  });
  return out;
}

function getEgyptianMealsPool() {
  const seen = Object.create(null);
  const out = [];
  const add = function (m) {
    if (!m || !m.name) return;
    const key = String(m.nameEn || m.name).toLowerCase().trim();
    if (!key || seen[key]) return;
    seen[key] = true;
    out.push(m);
  };
  if (Array.isArray(window.VOLTA_EGYPTIAN_DRIVE_200)) window.VOLTA_EGYPTIAN_DRIVE_200.forEach(add);
  if (Array.isArray(window.VOLTA_EGYPTIAN_TRADITIONAL_200)) window.VOLTA_EGYPTIAN_TRADITIONAL_200.forEach(add);
  if (window.VOLTA_COUNTRY_MEALS && Array.isArray(window.VOLTA_COUNTRY_MEALS.Egyptian)) {
    window.VOLTA_COUNTRY_MEALS.Egyptian.forEach(add);
  }
  if (window.VOLTA_COUNTRY_MEALS_V60 && Array.isArray(window.VOLTA_COUNTRY_MEALS_V60.Egyptian)) {
    window.VOLTA_COUNTRY_MEALS_V60.Egyptian.forEach(add);
  }
  if (window.VoltaMealEngine && typeof VoltaMealEngine.listCandidates === 'function') {
    try { VoltaMealEngine.listCandidates('Egypt', 'None', '').forEach(add); } catch (e) {}
  }
  return out;
}

function getAllMealsSearchPool() {
  const seen = Object.create(null);
  const out = [];
  const add = function (m, cuisineHint) {
    if (!m || !m.name) return;
    const key = String(m.nameEn || m.name).toLowerCase().trim();
    if (!key || seen[key]) return;
    seen[key] = true;
    if (cuisineHint && !m.cuisine) m.cuisine = cuisineHint;
    out.push(m);
  };
  getEgyptianMealsPool().forEach(m => add(m, 'Egyptian'));
  if (window.VOLTA_COUNTRY_MEALS) {
    Object.keys(window.VOLTA_COUNTRY_MEALS).forEach(c => {
      (window.VOLTA_COUNTRY_MEALS[c] || []).forEach(m => add(m, c));
    });
  }
  if (window.VOLTA_COUNTRY_MEALS_V60) {
    Object.keys(window.VOLTA_COUNTRY_MEALS_V60).forEach(c => {
      (window.VOLTA_COUNTRY_MEALS_V60[c] || []).forEach(m => add(m, c));
    });
  }
  if (window.VoltaMealEngine && typeof VoltaMealEngine.allMeals === 'function') {
    try { VoltaMealEngine.allMeals().forEach(m => add(m)); } catch (e) {}
  }
  if (Array.isArray(MEALS_DB)) MEALS_DB.forEach(m => add(m));
  if (Array.isArray(MEALS)) MEALS.forEach(m => add(m));
  return out;
}

function mapCountryTextToDietKey(raw) {
  const s = String(raw || '').toLowerCase().trim();
  if (!s) return '';
  if (/egypt|cairo|alex|giza|eg\b|مصر/.test(s)) return 'Egyptian';
  if (/saudi|uae|emirates|dubai|qatar|kuwait|bahrain|oman|gulf|riyadh|jeddah/.test(s)) return 'Gulf';
  if (/jordan|lebanon|syria|palestine|levant|beirut|amman/.test(s)) return 'Levantine';
  if (/morocco|algeria|tunisia|libya|maghreb|casablanca|tunis/.test(s)) return 'Maghrebi';
  if (/united states|usa|\bus\b|america|new_york|chicago|los_angeles|america\//.test(s)) return 'American';
  if (/united kingdom|\buk\b|britain|england|london/.test(s)) return 'British';
  if (/italy|rome|milan|italian/.test(s)) return 'Italian';
  if (/france|paris|french/.test(s)) return 'French';
  if (/germany|berlin|munich|german/.test(s)) return 'German';
  if (/spain|madrid|barcelona|spanish/.test(s)) return 'Spanish';
  if (/turkey|istanbul|ankara|turkish/.test(s)) return 'Turkish';
  if (/greece|athens|greek/.test(s)) return 'Greek';
  if (/india|delhi|mumbai|kolkata|indian/.test(s)) return 'Indian';
  if (/japan|tokyo|osaka|japanese/.test(s)) return 'Japanese';
  if (/korea|seoul|korean/.test(s)) return 'Korean';
  if (/china|beijing|shanghai|chinese/.test(s)) return 'Chinese';
  if (/mexico|mexican/.test(s)) return 'Mexican';
  if (/brazil|sao_paulo|brazilian/.test(s)) return 'Brazilian';
  if (/thai|bangkok/.test(s)) return 'Thai';
  if (/vietnam|hanoi|ho_chi_minh/.test(s)) return 'Vietnamese';
  if (/indonesia|jakarta/.test(s)) return 'Indonesian';
  if (/philippines|manila|filipino/.test(s)) return 'Filipino';
  if (/pakistan|karachi|lahore/.test(s)) return 'Pakistani';
  if (/iran|tehran|persian/.test(s)) return 'Persian';
  const avail = getAvailableDietCountries();
  const exact = avail.find(c => c.toLowerCase() === s);
  return exact || '';
}

function detectCurrentDietCountrySync() {
  try {
    const cached = JSON.parse(localStorage.getItem(LOC_INFO_CACHE_KEY) || 'null');
    if (cached && cached.country) {
      const m = mapCountryTextToDietKey(cached.country);
      if (m) return m;
    }
  } catch (e) {}
  try {
    if (typeof voltaUserCountryFallback === 'function') {
      const fb = mapCountryTextToDietKey(voltaUserCountryFallback());
      if (fb) return fb;
    }
  } catch (e) {}
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    const tzMatch = mapCountryTextToDietKey(tz);
    if (tzMatch) return tzMatch;
  } catch (e) {}
  try {
    const loc = navigator.language || '';
    const reg = (loc.split('-')[1] || '').toLowerCase();
    const regMap = { eg:'Egyptian', sa:'Gulf', ae:'Gulf', kw:'Gulf', qa:'Gulf', bh:'Gulf', om:'Gulf', jo:'Levantine', lb:'Levantine', ma:'Maghrebi', dz:'Maghrebi', tn:'Maghrebi', us:'American', gb:'British', it:'Italian', fr:'French', de:'German', es:'Spanish', tr:'Turkish', gr:'Greek', in:'Indian', jp:'Japanese', kr:'Korean', cn:'Chinese', mx:'Mexican', br:'Brazilian', th:'Thai', vn:'Vietnamese', id:'Indonesian', ph:'Filipino', pk:'Pakistani', ir:'Persian' };
    if (reg && regMap[reg]) return regMap[reg];
  } catch (e) {}
  return 'International';
}

function selectCurrentLocationCountry() {
  const ar = (store.lang === 'ar');
  const applyDetected = function (key) {
    const chosen = key || 'International';
    __dietSelectedCountry = chosen;
    __dietEgyptBrowseOn = true;
    __dietCountryPickerOpen = false;
    renderDietCountryPicker();
    renderFilteredDietCatalog();
    try {
      const cLabel = ar ? (DIET_COUNTRY_AR[chosen] || chosen) : chosen;
      showVoltaToast(ar ? ('تم اختيار أكلات: ' + cLabel) : ('Showing meals for your country: ' + cLabel), 'success');
    } catch (e) {}
  };
  const immediate = detectCurrentDietCountrySync();
  if (navigator.geolocation && immediate === 'International') {
    navigator.geolocation.getCurrentPosition(function (pos) {
      fetch('https://nominatim.openstreetmap.org/reverse?format=json&lat=' + pos.coords.latitude + '&lon=' + pos.coords.longitude)
        .then(r => r.json())
        .then(d => {
          const cName = d && d.address && (d.address.country || d.address.country_code || '');
          if (cName) {
            try { localStorage.setItem(LOC_INFO_CACHE_KEY, JSON.stringify({ country: cName, city: (d.address.city || d.address.town || ''), source: 'geo' })); } catch (e) {}
          }
          applyDetected(mapCountryTextToDietKey(cName) || immediate);
        })
        .catch(() => applyDetected(immediate));
    }, function () {
      applyDetected(immediate);
    }, { timeout: 3500 });
    return;
  }
  applyDetected(immediate);
}
window.selectCurrentLocationCountry = selectCurrentLocationCountry;

function renderDietCountryPicker() {
  const box = document.getElementById('diet-country-list');
  if (!box) return;
  box.style.display = __dietCountryPickerOpen ? 'flex' : 'none';
  if (!__dietCountryPickerOpen) return;
  const ar = (store.lang === 'ar');
  const detectedCurrent = detectCurrentDietCountrySync();
  const curLabel = ar ? 'دولتي الحالية' : 'Current Country';
  const curActive = (__dietSelectedCountry && __dietSelectedCountry === detectedCurrent);
  const currentBtn = `<button type="button" class="diet-country-pill ${curActive ? 'active' : ''}" id="diet-current-country-pill" onclick="selectCurrentLocationCountry()"><i class="fa-solid fa-location-crosshairs" style="margin-inline-end:5px;"></i>${curLabel}</button>`;
  const countries = ['All'].concat(getAvailableDietCountries());
  box.innerHTML = currentBtn + countries.map(function (c) {
    const active = (__dietSelectedCountry === c) || (!__dietSelectedCountry && c === 'All' && __dietEgyptBrowseOn);
    const label = ar ? (DIET_COUNTRY_AR[c] || c) : (c === 'All' ? 'All Countries' : c);
    const escC = String(c).replace(/'/g, "\\'");
    return `<button type="button" class="diet-country-pill ${active ? 'active' : ''}" onclick="selectDietCountry('${escC}')">${label}</button>`;
  }).join('');
}

function toggleCountryMealsPicker() {
  __dietCountryPickerOpen = !__dietCountryPickerOpen;
  renderDietCountryPicker();
}

function pickWorldMealsForUser(pool, count) {
  const pref = String(currentDietPref() || '').toLowerCase();
  const dailyKcal = Number((window.__voltaDietTargets && window.__voltaDietTargets.kcal) ||
    (currentUser() && currentUser().plan && currentUser().plan.diet && currentUser().plan.diet.dailyCalories) || 2000);
  const perMealTarget = Math.max(250, Math.round(dailyKcal / 3.5));
  const minKcal = Math.max(120, Math.round(perMealTarget * 0.45));
  const maxKcal = Math.round(perMealTarget * 1.65);

  const filtered = (pool || []).filter(function (m) {
    if (!m || !m.name) return false;
    const k = Number(m.kcal || m.calories || 0);
    if (k && (k < minKcal || k > maxKcal)) return false;
    if (pref && pref !== 'balanced' && pref !== 'standard' && pref !== 'none') {
      const hay = ((m.tags || []).join(' ') + ' ' + (m.desc || '') + ' ' + (m.name || '')).toLowerCase();
      if (pref.includes('vegan') && !/vegan|plant/.test(hay) && /chicken|beef|fish|salmon|tuna|egg|meat|lamb|shrimp|cheese|yogurt/.test(hay)) return false;
      if (pref.includes('vegetarian') && /chicken|beef|fish|salmon|tuna|meat|lamb|shrimp|turkey|steak/.test(hay)) return false;
      if (pref.includes('keto') && Number(m.c || 0) > 25) return false;
      if ((pref.includes('low-carb') || pref.includes('low carb')) && Number(m.c || 0) > 35) return false;
      if ((pref.includes('high-protein') || pref.includes('high protein')) && Number(m.p || 0) < 18) return false;
      if (pref.includes('halal') && /pork|bacon|ham|wine|alcohol/.test(hay)) return false;
    }
    return true;
  });

  const base = filtered.length >= 8 ? filtered : (pool || []);
  const byCountry = Object.create(null);
  base.forEach(function (m) {
    const c = String(m.cuisine || m.country || 'International');
    if (!byCountry[c]) byCountry[c] = [];
    byCountry[c].push(m);
  });
  const countryKeys = Object.keys(byCountry).sort(function () { return Math.random() - 0.5; });
  countryKeys.forEach(function (k) {
    byCountry[k].sort(function () { return Math.random() - 0.5; });
  });

  const out = [];
  let round = 0;
  while (out.length < (count || 24)) {
    let added = false;
    for (let i = 0; i < countryKeys.length && out.length < (count || 24); i++) {
      const list = byCountry[countryKeys[i]];
      if (list && list[round]) {
        out.push(list[round]);
        added = true;
      }
    }
    if (!added) break;
    round++;
  }
  return out;
}

function selectDietCountry(countryKey) {
  if (__dietSelectedCountry === countryKey && countryKey !== 'All') {
    __dietSelectedCountry = '';
    __dietEgyptBrowseOn = false;
  } else {
    __dietSelectedCountry = countryKey;
    __dietEgyptBrowseOn = true;
  }
  __dietCountryPickerOpen = false;
  renderDietCountryPicker();
  renderFilteredDietCatalog();
}

function renderFilteredDietCatalog() {
  const q = String(__dietSearchQuery || '').trim().toLowerCase();
  const ar = (store.lang === 'ar');
  const btn = document.getElementById('diet-egypt-btn');
  const lbl = document.getElementById('diet-country-btn-lbl');
  const activeCountry = __dietSelectedCountry || (__dietEgyptBrowseOn ? 'All' : '');
  if (btn) btn.classList.toggle('active', !!activeCountry || __dietCountryPickerOpen);
  if (lbl) {
    if (activeCountry) {
      lbl.textContent = ar ? (DIET_COUNTRY_AR[activeCountry] || activeCountry) : (activeCountry === 'All' ? 'All Countries' : activeCountry);
    } else {
      lbl.textContent = ar ? 'أكلات الدول' : 'Country Foods';
    }
  }
  if (!q && !activeCountry) {
    try {
      const rec = geminiMealsToday() || buildEngineMealRecord(false);
      if (rec && rec.meals && rec.meals.length) {
        const shown = geminiApplyLang(rec);
        renderDietMealsCards(shown.meals, { gemini: true, catalog: true, country: rec.country, city: rec.city });
        return;
      }
    } catch (e) {}
    renderDiet();
    return;
  }
  const sourcePool = activeCountry ? getCountryMealsPool(activeCountry) : getAllMealsSearchPool();
  const matches = q
    ? sourcePool.filter(function (m) {
        const hay = [
          m.name, m.nameEn, m.nameAr, m.desc, m.descEn, m.descAr, m.cuisine,
          (m.ingredients || []).join(' '), (m.ingredientsAr || []).join(' '), (m.tags || []).join(' ')
        ].join(' ').toLowerCase();
        return hay.indexOf(q) !== -1;
      })
    : sourcePool;
  if (!matches.length) {
    const panel = document.getElementById('diet-meals');
    if (panel) {
      panel.innerHTML = '<div class="gemini-meal-src"><span class="gemini-meal-caption">' +
        (ar ? 'لم يتم العثور على وجبات مطابقة. جرّب كلمة أخرى.' : 'No matching meals found. Try another search term.') +
        '</span></div>';
    }
    return;
  }
  const finalList = (!q && activeCountry === 'All')
    ? pickWorldMealsForUser(matches, 24)
    : matches.slice(0, 24);
  renderDietMealsCards(finalList, { gemini: true, catalog: true, country: activeCountry || undefined });
}

function onDietCatalogSearch(val) {
  __dietSearchQuery = String(val || '');
  renderFilteredDietCatalog();
}

function toggleEgyptianMealsBrowse() {
  toggleCountryMealsPicker();
}
window.onDietCatalogSearch = onDietCatalogSearch;
window.toggleEgyptianMealsBrowse = toggleEgyptianMealsBrowse;
window.toggleCountryMealsPicker = toggleCountryMealsPicker;
window.selectDietCountry = selectDietCountry;

 
 
 
 
 
 
 
 
let __geminiTrBusy = false;
async function geminiTranslateMeals(rec) {
  if (__geminiTrBusy || !rec) return;
  if (!navigator.onLine) return;
  const key = (typeof window.VOLTA_GEMINI_KEY === 'string' && window.VOLTA_GEMINI_KEY) || '';
  if (!key) return;
  const cur = geminiCurLang();
  __geminiTrBusy = true;
  try {
    const payload = (rec.meals || []).map(function (m, i) {
      return { i: i, name: m.name || '', desc: m.desc || '', ingredients: (m.ingredients || []).slice(0, 8) };
    });
    const prompt = (cur === 'ar')
      ? 'ترجم بيانات الوجبات التالية إلى العربية المبسّطة الواضحة (استخدم اسم الطبق كما يُعرف في المطبخ العربي عند الإمكان). أعد النتيجة بصيغة JSON فقط بهذا الشكل تماماً: {"meals":[{"i":0,"name":"...","desc":"...","ingredients":["..."] }]} دون أي نص إضافي. حافظ على نفس عدد الوجبات ونفس قيم i ونفس الأرقام والمقادير كما هي، واجعل الأسماء بالحروف العربية فقط.\n\n' + JSON.stringify(payload)
      : 'Translate the following meal data into natural, simple English. Transliterate dish names into Latin letters — NEVER Arabic script. Return ONLY JSON exactly in this shape: {"meals":[{"i":0,"name":"...","desc":"...","ingredients":["..."] }]} — no extra text. Keep the same number of meals, the same i values, and keep all numbers and amounts unchanged.\n\n' + JSON.stringify(payload);
    const body = {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.15, maxOutputTokens: 4096, responseMimeType: 'application/json' }
    };
    let parsed = null;
    for (let i = 0; i < VOLTA_MEAL_GEMINI_MODELS.length && !parsed; i++) {
      const ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
      const timer = ctrl ? setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, 22000) : null;
      try {
        const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + VOLTA_MEAL_GEMINI_MODELS[i] + ':generateContent?key=' + encodeURIComponent(key), {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body), signal: ctrl ? ctrl.signal : undefined
        });
        const j = await r.json().catch(function () { return null; });
        if (timer) clearTimeout(timer);
        if (!r.ok) {
          if (r.status === 404 && i < VOLTA_MEAL_GEMINI_MODELS.length - 1) continue;
          break;
        }
        const parts = (j && j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts) || [];
        const text = parts.map(function (p) { return p.text || ''; }).join('');
        try { parsed = JSON.parse(text); } catch (e) {
          const s = text.indexOf('{'), e2 = text.lastIndexOf('}');
          if (s !== -1 && e2 > s) { try { parsed = JSON.parse(text.slice(s, e2 + 1)); } catch (e3) {} }
        }
      } catch (e) { if (timer) clearTimeout(timer); }
    }
    const list = parsed && parsed.meals;
    if (list && list.length) {
      const map = {};
      list.forEach(function (t) {
        if (t && t.name && (t.i != null)) {
          map[String(t.i)] = { name: String(t.name), desc: String(t.desc || ''), ingredients: Array.isArray(t.ingredients) ? t.ingredients.map(String) : [] };
        }
      });
       
       
      const target = geminiMealsToday() || rec;
      target.translations = target.translations || {};
      target.translations[cur] = map;
      try { localStorage.setItem(GEMINI_MEALS_CACHE_KEY, JSON.stringify(target)); } catch (e) {}
      const shown2 = geminiApplyLang(target);
      renderDietMealsCards(shown2.meals, { gemini: true, country: target.country, city: target.city });
      try { renderPlan(); } catch (e) {}
      try { renderDietPlanPanel(); } catch (e) {}
    } else if (!navigator.onLine) {
       
       
      const cur0 = geminiMealsToday() || rec;
      const shown3 = geminiApplyLang(cur0);
      renderDietMealsCards(shown3.meals, { gemini: true, country: cur0.country, city: cur0.city, trOffline: true });
    } else {
       
       
       
       
      const cur1 = geminiMealsToday() || rec;
      const shown4 = geminiApplyLang(cur1);
      renderDietMealsCards(shown4.meals, { gemini: true, country: cur1.country, city: cur1.city });
    }
  } catch (e) {} finally { __geminiTrBusy = false; }
}

 
 
async function refreshGeminiMeals(btn) {
  const ar = (store.lang === 'ar');
  if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-rotate fa-spin"></i> <span>' + (ar ? 'جارٍ التحديث…' : 'Refreshing…') + '</span>'; }
  try {
    let rec = null;
    try { localStorage.removeItem(GEMINI_MEALS_CACHE_KEY); } catch (e) {}
    rec = buildEngineMealRecord(true);
    if (rec && rec.meals && rec.meals.length) {
      const shown = geminiApplyLang(rec);
      renderDietMealsCards(shown.meals, { gemini: true, catalog: true, country: rec.country, city: rec.city });
      try {
        const u = currentUser();
        if (u && u.plan && u.plan.diet && Array.isArray(u.plan.diet.mealSchedule)) {
          u.plan.diet.regenSeed = (Number(u.plan.diet.regenSeed) || 0) + 1;
          const bySlot = { breakfast: [], lunch: [], dinner: [], snack: [] };
          (rec.meals || []).forEach(function (m) {
            const mt = String(m.mealType || '').toLowerCase();
            const sug = {
              name: m.nameEn || m.name,
              nameEn: m.nameEn || m.name,
              nameAr: m.nameAr || m.name,
              kcal: Number(m.kcal) || 0,
              calories: Number(m.kcal) || 0,
              p: Number(m.p) || 0,
              c: Number(m.c) || 0,
              f: Number(m.f) || 0,
              desc: m.desc || '',
              descAr: m.descAr || '',
              ingredients: m.ingredients || []
            };
            if (bySlot[mt]) bySlot[mt].push(sug);
            else bySlot.snack.push(sug);
          });
          u.plan.diet.mealSchedule.forEach(function (slot, sIdx) {
            const sn = String(slot.name || slot.meal || '').toLowerCase();
            let key = 'snack';
            if (sn.includes('breakfast') || sn.includes('فطور')) key = 'breakfast';
            else if (sn.includes('lunch') || sn.includes('غداء')) key = 'lunch';
            else if (sn.includes('dinner') || sn.includes('عشاء')) key = 'dinner';
            const picks = bySlot[key] && bySlot[key].length ? bySlot[key] : (rec.meals || []).slice(sIdx, sIdx + 2).map(function (m) {
              return { name: m.nameEn || m.name, nameEn: m.nameEn || m.name, nameAr: m.nameAr || m.name, kcal: Number(m.kcal) || 0, calories: Number(m.kcal) || 0, p: Number(m.p) || 0, c: Number(m.c) || 0, f: Number(m.f) || 0 };
            });
            if (picks.length) slot.suggestions = picks;
          });
          if (store.session && typeof saveUser === 'function') saveUser(store.session, u);
        }
      } catch (e) {}
      try { renderPlan(); } catch (e) {}
      try { renderDietPlanPanel(); } catch (e) {}
      try { showVoltaToast(ar ? 'تم تحديث الخطة والوجبات حسب تفضيلاتك وأهدافك.' : 'Diet plan and meals regenerated for your targets.', 'success'); } catch (e) {}
    } else {
      try { showVoltaToast(ar ? 'لا توجد وجبات مناسبة متاحة لهذا الاختيار.' : 'No matching meals are available for this selection.', 'error'); } catch (e) {}
    }
  } catch (e) {
    try { showVoltaToast(ar ? 'تعذر تحديث الوجبات.' : 'Could not refresh meals.', 'error'); } catch (ignored) {}
  } finally {
    if (btn) { btn.disabled = false; btn.innerHTML = '<i class="fa-solid fa-rotate"></i> <span data-ar="إعادة توليد خطة غذائية أخرى">' + (ar ? 'إعادة توليد خطة غذائية أخرى' : 'Regenerate Another Diet Plan') + '</span>'; }
  }
}
window.refreshGeminiMeals = refreshGeminiMeals;

 
 
 
function regenerateDietPlanConfirm(btn) {
  const ar = (store.lang === 'ar');
  voltaConfirm(
    ar ? 'هل أنت متأكد أنك تريد إعادة توليد خطتك؟' : 'Are you sure you want to regenerate your plan?',
    function () { refreshGeminiMeals(btn); },
    { yesIcon: 'fa-rotate' }
  );
}
window.regenerateDietPlanConfirm = regenerateDietPlanConfirm;

 
function logGeminiMeal(idx) {
  try {
     
     
     
    const displayed = window.__voltaMealCards && window.__voltaMealCards.gemini ? window.__voltaMealCards.meals : null;
    let m = displayed ? (displayed[idx] || null) : null;
    const recBase = geminiMealsToday();
    const rec = recBase ? geminiApplyLang(recBase) : null;
    if (!m && rec) m = (rec.meals || [])[idx] || null;
    if (!m) return;
    const log = getDietLog();
    const today = (typeof localDateStr === 'function') ? localDateStr() : null;
    const dispName = geminiDisplayName(m);
    const refKey = String(m.baseName || m.name);
    const alreadyLogged = log.some(function (x) {
      return x.mealType === 'ai-meal' && x.date === today &&
        (x.refKey ? x.refKey === refKey : x.name === dispName);
    });
    if (alreadyLogged) {
      const btn0 = document.getElementById('diet-log-meal-btn-' + idx);
      if (btn0) {
        const ar0 = (store.lang === 'ar');
        btn0.innerHTML = '<i class="fa-solid fa-check"></i> <span>' + (ar0 ? 'تم التسجيل' : 'Logged') + '</span>';
        btn0.style.background = 'var(--green)'; btn0.style.color = '#fff';
        btn0.disabled = true; btn0.style.cursor = 'default';
      }
      return;
    }
    log.push({
      id: Date.now(),
      name: dispName,
      refKey: refKey,
      brand: ((rec && rec.country) || '') ? String((rec && rec.country) || '').replace('ISO:', '') : '',
      kcal: m.kcal || 0, protein: m.p || 0, carbs: m.c || 0, fat: m.f || 0, fiber: m.fiber || 0,
      serving: '1 serving',
      barcode: '',
      mealType: 'ai-meal',
      loggedAt: new Date().toISOString(),
      date: localDateStr()
    });
    saveDietLog(log);
    try { renderDietLog(); renderDiet(); renderHome(); } catch (e) {}
    const btn = document.getElementById('diet-log-meal-btn-' + idx);
    if (btn) {
      const ar = (store.lang === 'ar');
      btn.innerHTML = '<i class="fa-solid fa-check"></i> <span>' + (ar ? 'تم التسجيل' : 'Logged') + '</span>';
      btn.style.background = 'var(--green)'; btn.style.color = '#fff';
      btn.disabled = true; btn.style.cursor = 'default';
    }
  } catch (e) { console.warn('logGeminiMeal error:', e); }
}
window.logGeminiMeal = logGeminiMeal;

 
function voltaMealImageProfile(base64Image) {
  return new Promise(function (resolve) {
    try {
      const img = new Image();
      img.onload = function () {
        try {
          const S = 48;
          const c = document.createElement('canvas'); c.width = S; c.height = S;
          const ctx = c.getContext('2d', { willReadFrequently: true });
          ctx.drawImage(img, 0, 0, S, S);
          const d = ctx.getImageData(0, 0, S, S).data;
          let r = 0, g = 0, b = 0, n = 0, dark = 0, bright = 0;
          const buckets = { red: 0, green: 0, yellow: 0, brown: 0, white: 0, dark: 0 };
          for (let i = 0; i < d.length; i += 4) {
            const R = d[i], G = d[i + 1], B = d[i + 2];
            r += R; g += G; b += B; n++;
            const mx = Math.max(R, G, B), mn = Math.min(R, G, B);
            const lum = 0.299 * R + 0.587 * G + 0.114 * B;
            if (lum < 45) { buckets.dark++; dark++; continue; }
            if (lum > 215 && mx - mn < 30) { buckets.white++; bright++; continue; }
            if (R > 140 && G < 110 && B < 110) buckets.red++;
            else if (G > 110 && G > R + 20 && G > B + 20) buckets.green++;
            else if (R > 160 && G > 120 && B < 110) buckets.yellow++;
            else if (R >= G && G > B && R > 85 && R < 200) buckets.brown++;
          }
          const avg = { r: Math.round(r / n), g: Math.round(g / n), b: Math.round(b / n) };
          const dominant = Object.keys(buckets).sort(function (a, b2) { return buckets[b2] - buckets[a]; })[0];
          resolve({ avg: avg, buckets: buckets, dominant: dominant, darkRatio: dark / n, brightRatio: bright / n });
        } catch (e) { resolve(null); }
      };
      img.onerror = function () { resolve(null); };
      img.src = base64Image;
    } catch (e) { resolve(null); }
  });
}
 
 
 
async function voltaOfflineMealCandidates(base64Image) {
  const profile = await voltaMealImageProfile(base64Image);
  try {
    if (window.VoltaMealEngine && window.VoltaMealEngine.TOTAL) {
      let country = '';
      try {
        const cached = JSON.parse(localStorage.getItem(LOC_INFO_CACHE_KEY) || 'null');
        if (cached) country = cached.country || '';
      } catch (e) {}
      const res = window.VoltaMealEngine.matchProfile(profile, { country: country, dietPref: currentDietPref() });
      if (res && res.candidates && res.candidates.length) return { profile: profile, candidates: res.candidates };
    }
  } catch (e) { console.warn('[MealScanner] engine match failed, legacy fallback:', e); }
  let pool = (typeof MEALS_DB !== 'undefined' && MEALS_DB && MEALS_DB.length) ? MEALS_DB : null;
  if (!pool && window.VOLTA_MEAL_SEED && window.VOLTA_MEAL_SEED.length) pool = window.VOLTA_MEAL_SEED;
  if (!pool) pool = MEALS;
  const KEYWORDS = {
    green: ['salad', 'greens', 'broccoli', 'spinach', 'veg', 'kale', 'cucumber', 'avocado', 'zucchini', 'herb', 'cabbage', 'lettuce', 'green bean', 'asparagus', 'pesto'],
    red: ['tomato', 'pasta', 'pizza', 'chili', 'shakshuka', 'berries', 'marinara', 'bolognese', 'salsa', 'harissa', 'pepper', 'watermelon', 'strawberry', 'raspberry', 'curry'],
    yellow: ['curry', 'sweet potato', 'egg', 'mango', 'corn', 'pumpkin', 'cheese', 'pineapple', 'butter', 'noodle', 'turmeric', 'banana', 'honey', 'lemon'],
    brown: ['rice', 'chicken', 'beef', 'meat', 'stir', 'roast', 'potato', 'burger', 'steak', 'oats', 'quinoa', 'lentil', 'bean', 'chickpea', 'bread', 'pasta', 'wheat', 'shawarma', 'kebab', 'kofta', 'bulgur', 'peanut'],
    white: ['yogurt', 'oat', 'milk', 'rice', 'tofu', 'cottage', 'chia', 'pancake', 'cream', 'coconut', 'fish', 'cod', 'potato', 'pasta', 'mozzarella', 'feta', 'labneh', 'mushroom', 'onion', 'garlic', 'banana', 'cauliflower'],
    dark: ['chocolate', 'coffee', 'beef', 'salmon', 'tuna', 'dark', 'soy', 'date', 'prune', 'walnut', 'brownie', 'cocoa', 'tea']
  };
  const kws = (profile && KEYWORDS[profile.dominant]) ? KEYWORDS[profile.dominant] : [];
  const scored = pool.map(function (meal) {
    let score = 0;
    const hay = ((meal.name || '') + ' ' + ((meal.ingredients || []).join(' ')) + ' ' + ((meal.tags || []).join(' ')) + ' ' + (meal.desc || '')).toLowerCase();
    for (let i = 0; i < kws.length; i++) { if (hay.indexOf(kws[i]) !== -1) score += 3; }
     
    if (meal.mealType === 'lunch' || meal.mealType === 'dinner') score += 1;
    return { meal: meal, score: score };
  }).sort(function (a, b) { return b.score - a.score; });
   
  const seen = {}; const out = [];
  for (let i = 0; i < scored.length && out.length < 8; i++) {
    const m = scored[i].meal;
    if (!m || seen[m.name]) continue;
    seen[m.name] = 1; out.push(m);
  }
  return { profile: profile, candidates: out };
}
 
function voltaShowOfflineMealPicker(result) {
  return;
}
function renderOfflineMealList(list) {
  const el = document.getElementById('ai-meal-offline-list');
  if (!el) return;
  const ar = (store.lang === 'ar');
  if (!list.length) {
    el.innerHTML = '<p style="color:var(--muted);font-size:.82rem;text-align:center;padding:6px;">' + (ar ? 'لا نتائج — جرّب كلمة أخرى.' : 'No matches — try another word.') + '</p>';
    return;
  }
   
   
   
  const CAP = 40;
  const shown = list.slice(0, CAP);
  el.innerHTML = shown.map(function (m) {
    const idx = window.__voltaOfflineMeals.indexOf(m);
    return '<button type="button" class="offline-meal-pick" onclick="selectOfflineMeal(' + idx + ')">' +
      '<span class="offline-meal-pick-ic"><i class="fa-solid fa-utensils"></i></span>' +
      '<span class="offline-meal-pick-body"><b>' + getMealName(m) + '</b>' +
      '<small>' + (m.desc || '') + '</small></span>' +
      '<span class="offline-meal-pick-kcal">' + (m.kcal || 0) + ' kcal</span>' +
    '</button>';
  }).join('') +
  (list.length > CAP
    ? '<p style="color:var(--muted);font-size:.78rem;text-align:center;padding:6px;">' +
        (ar ? ('يُعرض أول ' + CAP + ' من ' + list.length + ' — اكتب للبحث في الكل.') : ('Showing the first ' + CAP + ' of ' + list.length + ' — type above to search them all.')) + '</p>'
    : '');
}
function filterOfflineMeals(q) {
  const all = window.__voltaOfflineMeals || [];
  const s = String(q || '').trim().toLowerCase();
  const list = s ? all.filter(function (m) { return ((m.name || '') + ' ' + (m.desc || '') + ' ' + ((m.ingredients || []).join(' '))).toLowerCase().indexOf(s) !== -1; }) : all;
  renderOfflineMealList(list);
}
function selectOfflineMeal(idx) {
  const m = (window.__voltaOfflineMeals || [])[idx];
  if (!m) return;
  const ar = (store.lang === 'ar');
   
   
   
  if (window.__voltaPlateMode) {
    window.__voltaPlateMode = false;
    const picker = document.getElementById('ai-meal-offline-picker');
    if (picker) picker.remove();
    window.__voltaOfflineMeals = null;
    if (mealPlates.length < MEAL_PLATE_MAX) {
      mealPlates.push(mealPlateFromDbMeal(m));
      renderMealPlates();
      try { if (typeof showVoltaToast === 'function') showVoltaToast((ar ? 'أُضيف الطبق — ' : 'Plate added — ') + getMealName(m), 'success'); } catch (e) {}
    }
    return;
  }
  const data = {
    name: getMealName(m) || m.name,
    nameEn: m.name,
    description: (m.desc || '') + (ar ? ' (مطابقة دون اتصال)' : ' (offline match)'),
    cuisine: m.cuisine || '',
    calories: m.kcal || 0, protein: m.p || 0, carbs: m.c || 0, fat: m.f || 0,
    ingredients: (m.ingredients || []).slice(0, 8)
  };
  const picker = document.getElementById('ai-meal-offline-picker');
  if (picker) picker.remove();
  window.__voltaOfflineMeals = null;
  voltaMealShowResult(data);
  try { if (typeof showVoltaToast === 'function') showVoltaToast(ar ? 'تمت مطابقة الوجبة دون اتصال!' : 'Meal matched offline!', 'success'); } catch (e) {}
}
 
 
 
 
 
 
 
 
let mealPlates = [];             
const MEAL_PLATE_MAX = 2;
function mealPlateFromData(data) {
  data = data || {};
  return {
    name: data.name || data.nameAr || 'Meal',
    kcal: Math.round(Number(data.calories) || 0),
    carbs: Math.round((Number(data.carbs) || 0) * 10) / 10,
    protein: Math.round((Number(data.protein) || 0) * 10) / 10,
    fat: Math.round((Number(data.fat) || 0) * 10) / 10,
    desc: data.description || data.descAr || '',
    ingredients: (data.ingredients || []).slice(0, 8)
  };
}
function mealPlateFromDbMeal(m) {
  m = m || {};
  return {
    name: (typeof getMealName === 'function') ? (getMealName(m) || m.name || 'Meal') : (m.name || 'Meal'),
    kcal: Math.round(Number(m.kcal) || 0),
    carbs: Math.round((Number(m.c) || 0) * 10) / 10,
    protein: Math.round((Number(m.p) || 0) * 10) / 10,
    fat: Math.round((Number(m.f) || 0) * 10) / 10,
    desc: m.desc || '',
    ingredients: (m.ingredients || []).slice(0, 8)
  };
}
function mealPlatesTotals(plates) {
  const t = { kcal: 0, carbs: 0, protein: 0, fat: 0 };
  (plates || []).forEach(function (p) {
    t.kcal += (Number(p.kcal) || 0);
    t.carbs += (Number(p.carbs) || 0);
    t.protein += (Number(p.protein) || 0);
    t.fat += (Number(p.fat) || 0);
  });
  return {
    kcal: Math.round(t.kcal),
    carbs: Math.round(t.carbs * 10) / 10,
    protein: Math.round(t.protein * 10) / 10,
    fat: Math.round(t.fat * 10) / 10
  };
}
function mealPlatesName(plates) {
  if (!plates || !plates.length) return 'Meal';
  if (plates.length === 1) return plates[0].name;
  const names = plates.map(function (p) { return p.name; });
  let joined = names.slice(0, 2).join(' + ');
  if (plates.length > 2) joined += ' +' + (plates.length - 2);
  return joined;
}
 
function renderMealPlates() {
  const ar = (store.lang === 'ar');
  const grid = document.getElementById('ai-meal-plates');
  const wrap = document.getElementById('ai-meal-plates-wrap');
  if (!grid || !wrap) return;
  if (!mealPlates.length) { wrap.style.display = 'none'; }
  else {
    wrap.style.display = '';
    let html = mealPlates.map(function (p, i) {
      return '<div class="plan-ex-chip ai-plate-chip" style="display:flex;flex-direction:column;align-items:flex-start;gap:3px;padding:9px 11px;position:relative;">' +
        '<span style="font-weight:700;font-size:.86rem;line-height:1.25;" dir="auto">' + escapeHtml(p.name) + '</span>' +
        '<span style="font-size:.74rem;color:var(--muted);display:flex;gap:8px;flex-wrap:wrap;">' +
          '<b style="color:var(--amber);">' + p.kcal + '</b>&nbsp;kcal' +
          '<span>·</span>' +
          '<b style="color:var(--accent);">' + p.carbs + 'g</b>&nbsp;' + (ar ? 'كربوهيدرات' : 'carbs') +
        '</span>' +
        '<button type="button" class="ai-plate-x" onclick="removeMealPlate(' + i + ')" title="' + (ar ? 'إزالة الطبق' : 'Remove plate') + '" aria-label="' + (ar ? 'إزالة الطبق' : 'Remove plate') + '"><i class="fa-solid fa-xmark"></i></button>' +
      '</div>';
    }).join('');
    if (mealPlates.length < MEAL_PLATE_MAX) {
      html += '<button type="button" class="plan-ex-chip ai-plate-add" onclick="addMealPlate()" style="display:flex;align-items:center;justify-content:center;gap:7px;min-height:52px;border-style:dashed;cursor:pointer;">' +
        '<i class="fa-solid fa-plus"></i> ' + (ar ? 'أضف طبقاً' : 'Add plate') + '</button>';
    }
    grid.innerHTML = html;
  }
   
  const nameEl = document.getElementById('ai-meal-name');
  const descEl = document.getElementById('ai-meal-desc');
  if (nameEl && mealPlates.length) nameEl.textContent = mealPlatesName(mealPlates);
  if (descEl) {
    if (mealPlates.length > 1) {
      descEl.textContent = mealPlates.length + (ar ? ' أطباق في هذه الوجبة' : ' plates in this meal');
    } else if (mealPlates.length === 1) {
      descEl.textContent = mealPlates[0].desc || '';
    }
  }
   
  const t = mealPlatesTotals(mealPlates);
  const kcalEl = document.getElementById('ai-meal-kcal');
  const carbsEl = document.getElementById('ai-meal-carbs');
  const pEl = document.getElementById('ai-meal-protein');
  const fEl = document.getElementById('ai-meal-fat');
  if (kcalEl) kcalEl.innerHTML = '<b>' + t.kcal + '</b> ' + (ar ? 'سعرة' : 'kcal');
  if (carbsEl) carbsEl.innerHTML = (ar ? 'كربوهيدرات' : 'carbs') + ' <b>' + t.carbs + 'g</b>';
  if (pEl) pEl.innerHTML = (ar ? 'بروتين' : 'protein') + ' <b>' + t.protein + 'g</b>';
  if (fEl) fEl.innerHTML = (ar ? 'دهون' : 'fat') + ' <b>' + t.fat + 'g</b>';
   
  const ingEl = document.getElementById('ai-meal-ingredients');
  if (ingEl) {
    const p0 = mealPlates[0];
    if (p0 && p0.ingredients && p0.ingredients.length > 0) {
      ingEl.innerHTML = '<b style="color:var(--text);">' + (ar ? 'المكونات: ' : 'Ingredients: ') + p0.ingredients.join(', ') + '</b>';
      ingEl.style.display = 'block';
    } else {
      ingEl.style.display = 'none';
    }
  }
}
window.removeMealPlate = function (i) {
  if (i < 0 || i >= mealPlates.length) return;
  mealPlates.splice(i, 1);
  renderMealPlates();
};
 
 
window.addMealPlate = function () {
  if (mealPlates.length >= MEAL_PLATE_MAX) return;
  let pool = null;
  try { if (typeof MEALS_DB !== 'undefined' && MEALS_DB && MEALS_DB.length) pool = MEALS_DB; } catch (e) {}
  if (!pool && window.VOLTA_MEAL_SEED && window.VOLTA_MEAL_SEED.length) pool = window.VOLTA_MEAL_SEED;
  if (!pool) pool = (typeof MEALS !== 'undefined') ? MEALS : [];
  window.__voltaOfflineMeals = pool;
  window.__voltaPlateMode = true;
  voltaShowOfflineMealPicker({ candidates: pool });
  try {
    const search = document.getElementById('ai-meal-offline-search');
    if (search) search.placeholder = (store.lang === 'ar') ? 'ابحث عن طبق…' : 'Search a plate…';
  } catch (e) {}
};
function voltaMealShowResult(data) {
  if (!document.getElementById('ai-meal-result-panel')) return;
  const ar = (store.lang === 'ar');
  const __ov1 = document.getElementById('ai-scan-overlay');
  if (__ov1) __ov1.style.display = 'none';
  const __ua1 = document.getElementById('ai-scan-upload-area');
  if (__ua1) __ua1.style.display = 'block';
   
   
   
   
  if (!ar && data && hasArabicScript(data.name) && isLatinScript(data.nameEn)) {
    data.name = data.nameEn;
  }
  lastAIMealResult = data;
   
   
   
  const shownPlate = Object.assign({}, data);
  if (ar && data.nameAr && hasArabicScript(data.nameAr)) shownPlate.name = data.nameAr;
  if (ar && data.descAr) shownPlate.description = data.descAr;
  if (!ar && hasArabicScript(shownPlate.name) && isLatinScript(data.nameEn)) shownPlate.name = data.nameEn;
   
  mealPlates = [mealPlateFromData(shownPlate)];
  renderMealPlates();
   
   
   
  const srcEl = document.getElementById('ai-meal-source');
  if (srcEl) {
    if (data.__source === 'on-device model') {
      const pct = Math.round((data.modelConfidence || 0) * 100);
      srcEl.textContent = (ar ? 'تم التعرف على الجهاز' : 'Recognized on-device') + ' · ' + (data.modelLabel || '') + ' · ' + pct + '%';
      srcEl.style.display = 'block';
    } else srcEl.style.display = 'none';
  }
  const notit = document.getElementById('ai-meal-notit');
  if (notit) {
    const cand = window.__voltaModelCandidates || [];
    notit.style.display = (data.__source === 'on-device model' && cand.length) ? 'block' : 'none';
  }
  const __rp = document.getElementById('ai-meal-result-panel');
  if (__rp) __rp.classList.remove('hidden');
}
 
 
window.showModelNotItPicker = function () {
  const cands = window.__voltaModelCandidates || [];
  if (!cands.length) return;
  window.__voltaPlateMode = false;    
  voltaShowOfflineMealPicker({ candidates: cands });
};
async function analyzeMealPhoto(inputEl) {
  if (!inputEl || !document.getElementById('ai-meal-result-panel')) return;
  const file = inputEl.files && inputEl.files[0];
  if (!file) return;
  const ar = (store.lang === 'ar');
  const lang = (store && store.lang === 'ar') ? 'ar' : 'en';

   
  document.getElementById('ai-scan-overlay').style.display = 'block';
  document.getElementById('ai-scan-upload-area').style.display = 'none';
  document.getElementById('ai-meal-result-panel').classList.add('hidden');
  const oldPicker = document.getElementById('ai-meal-offline-picker');
  if (oldPicker) oldPicker.remove();
  window.__voltaPlateMode = false;    
  mealPlates = [];

   
   
  let base64Image;
  try {
    base64Image = await voltaDownscaleImage(file, 1024, 0.85);
  } catch (e) {
    base64Image = await new Promise(function (resolve, reject) {
      const reader = new FileReader();
      reader.onload = function (ev) { resolve(ev.target.result); };
      reader.onerror = function () { reject(new Error('read failed')); };
      reader.readAsDataURL(file);
    });
  }
   
   
   
   
   
   
   
   
  let modelImage = null;
  try {
    modelImage = await new Promise(function (resolve, reject) {
      const reader = new FileReader();
      reader.onload = function (ev) { resolve(ev.target.result); };
      reader.onerror = function () { reject(new Error('read failed')); };
      reader.readAsDataURL(file);
    });
  } catch (eRead) { modelImage = null; }
  const API_URL = window.VOLTA_API_BASE || window.location.origin;

   
   
   
   
   
   
  try {
    const fm = window.VoltaFoodModel;
    if (fm && typeof fm.available === 'function' && (await fm.available())) {
      let country = '';
      try {
        const cachedLoc = JSON.parse(localStorage.getItem(LOC_INFO_CACHE_KEY) || 'null');
        if (cachedLoc) country = cachedLoc.country || '';
      } catch (e) {}
      const hit = await fm.scanPhoto(modelImage || base64Image, { country: country, dietPref: currentDietPref() });
      if (hit && hit.data) {
        document.getElementById('ai-scan-overlay').style.display = 'none';
        document.getElementById('ai-scan-upload-area').style.display = 'block';
        voltaMealShowResult(hit.data);
        window.__voltaModelCandidates = hit.candidates || [];
        inputEl.value = '';
        try {
          const pct = Math.round((hit.confidence || 0) * 100);
          showVoltaToast((ar ? 'تم التعرف على الوجبة على الجهاز' : 'Meal recognized on-device') + ' · ' + pct + '%', 'success');
        } catch (e) {}
        return;
      }
    }
  } catch (eModel) {
    console.warn('[FoodModel] local model pass failed — engine fallback:', eModel);
  }

   
   
   
   
   
  const engineReady = (window.VoltaMealEngine && window.VoltaMealEngine.TOTAL);
  const userKey = (typeof window.VOLTA_GEMINI_KEY === 'string' && window.VOLTA_GEMINI_KEY) || '';
  const online = !(typeof navigator !== 'undefined' && navigator.onLine === false);
  try {
    const result = await voltaOfflineMealCandidates(base64Image);
    document.getElementById('ai-scan-overlay').style.display = 'none';
    document.getElementById('ai-scan-upload-area').style.display = 'block';
    voltaShowOfflineMealPicker(result);
     
    if (userKey && online && engineReady) {
      analyzeMealWithGeminiDirect(base64Image, lang).then(function (data) {
         
         
        const picker = document.getElementById('ai-meal-offline-picker');
        const searchBox = document.getElementById('ai-meal-offline-search');
        if (!picker || (searchBox && document.activeElement === searchBox)) return;
        picker.remove();
        window.__voltaOfflineMeals = null;
        voltaMealShowResult(data);
        try { if (typeof showVoltaToast === 'function') showVoltaToast(ar ? 'تم تحليل الوجبة!' : 'Meal analyzed!', 'success'); } catch (e) {}
      }).catch(function () {   });
    }
    inputEl.value = '';
    return;
  } catch (errEngine) {
    console.error('AI meal analysis error (engine path):', errEngine);
  }

   
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    document.getElementById('ai-scan-overlay').style.display = 'none';
    document.getElementById('ai-scan-upload-area').style.display = 'block';
    const msg = (ar ? 'تعذر تحليل الصورة — حاول التقاط صورة أوضح.' : 'Could not analyze the photo — try a clearer picture.');
    try { if (typeof showVoltaToast === 'function') showVoltaToast(msg, 'error'); } catch (e) {}
    inputEl.value = '';
    return;
  }

   
  try {
    const ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
     
     
    const tier1TimeoutMs = (window.innerWidth <= 768) ? 12000 : 30000;
    const timer = ctrl ? setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, tier1TimeoutMs) : null;
    const response = await fetch(API_URL + '/api/analyze-meal', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image: base64Image, lang: lang }),
      signal: ctrl ? ctrl.signal : undefined
    });
    if (timer) clearTimeout(timer);
    if (!response.ok) throw new Error('Backend returned ' + response.status);
    const data = await response.json();
    if (data.error) throw new Error(data.error);
    voltaMealShowResult(data);
    try { if (typeof showVoltaToast === 'function') showVoltaToast(ar ? 'تم تحليل الوجبة!' : 'Meal analyzed!', 'success'); } catch (e) {}
    inputEl.value = '';
    return;
  } catch (err1) {
    console.warn('[MealScanner] backend tier failed, trying direct Gemini…', err1 && err1.message);
  }

   
  if (navigator.onLine) {
    try {
      const data = await analyzeMealWithGeminiDirect(base64Image, lang);
      voltaMealShowResult(data);
      try { if (typeof showVoltaToast === 'function') showVoltaToast(ar ? 'تم تحليل الوجبة!' : 'Meal analyzed!', 'success'); } catch (e) {}
      inputEl.value = '';
      return;
    } catch (err2) {
      console.warn('[MealScanner] direct Gemini tier failed, using offline matcher…', err2 && err2.message);
    }
  }

   
  try {
    const result = await voltaOfflineMealCandidates(base64Image);
    document.getElementById('ai-scan-overlay').style.display = 'none';
    document.getElementById('ai-scan-upload-area').style.display = 'block';
    voltaShowOfflineMealPicker(result);
  } catch (err3) {
    console.error('AI meal analysis error:', err3);
    document.getElementById('ai-scan-overlay').style.display = 'none';
    document.getElementById('ai-scan-upload-area').style.display = 'block';
    const msg = (ar ? 'تعذر تحليل الصورة — حاول التقاط صورة أوضح.' : 'Could not analyze the photo — try a clearer picture.');
    try { if (typeof showVoltaToast === 'function') showVoltaToast(msg, 'error'); } catch (e) {}
  }
  inputEl.value = '';
}

 
 
 
 
 
 
 
 
 
function logScannedAIMeal() {
   
   
  if (!mealPlates.length && !lastAIMealResult) return;
  const ar = (store.lang === 'ar');
  if (!mealPlates.length && lastAIMealResult) mealPlates = [mealPlateFromData(lastAIMealResult)];
  const t = mealPlatesTotals(mealPlates);
  const log = getDietLog();
  log.push({
    id: Date.now(),
    name: mealPlatesName(mealPlates),
    brand: '',
    kcal: t.kcal,
    protein: t.protein,
    carbs: t.carbs,
    fat: t.fat,
    fiber: 0,
    serving: mealPlates.length + (ar ? (mealPlates.length === 1 ? ' طبق' : ' أطباق') : (mealPlates.length === 1 ? ' plate' : ' plates')),
    plates: mealPlates.map(function (p) {
      return { name: p.name, kcal: p.kcal, carbs: p.carbs, protein: p.protein, fat: p.fat };
    }),
    barcode: '',
    mealType: 'ai-meal',
    loggedAt: new Date().toISOString(),
    date: localDateStr()
  });
  saveDietLog(log);
  renderDietLog();
  renderDiet();
  const __fp = document.getElementById('ai-meal-result-panel');
  if (__fp) __fp.classList.add('hidden');
  lastAIMealResult = null;
  mealPlates = [];
  try { if (typeof showVoltaToast === 'function') showVoltaToast(ar ? 'تمت إضافة الوجبة إلى السجل!' : 'Meal added to log!', 'success'); } catch(e) {}
}

async function lookupBarcode(code) {
  if (!code || code.trim().length < 4) { alert('Please enter a valid barcode.'); return; }
  code = code.trim();
  const status = document.getElementById('scanner-status');
  if (status) status.textContent = store.lang === 'ar' ? 'جارٍ البحث...' : 'Looking up...';
  const resultPanel = document.getElementById('scanner-result-panel');
  const resultContent = document.getElementById('scanner-result-content');
  const logBtn = document.getElementById('scanner-log-meal-btn');

  try {
    const resp = await fetch('https://world.openfoodfacts.org/api/v0/product/' + encodeURIComponent(code) + '.json');
    const data = await resp.json();
    if (data.status === 1 && data.product) {
      const p = data.product;
      const n = p.nutriments || {};
      const isAr = (store.lang === 'ar');
      const name = p.product_name || (isAr ? 'منتج غير معروف' : 'Unknown Product');
      const brand = p.brands || '';
      const kcal = Math.round(n['energy-kcal_100g'] || n['energy-kcal'] || 0);
      const protein = Math.round((n.proteins_100g || 0) * 10) / 10;
      const carbs = Math.round((n.carbohydrates_100g || 0) * 10) / 10;
      const fat = Math.round((n.fat_100g || 0) * 10) / 10;
      const fiber = Math.round((n.fiber_100g || 0) * 10) / 10;
      const serving = p.serving_size || (isAr ? 'لكل 100غ' : 'per 100g');
      const img = p.image_small_url || p.image_url || '';

      lastScanResult = { name, brand, kcal, protein, carbs, fat, fiber, serving, barcode: code, img, loggedAt: new Date().toISOString() };

      resultContent.innerHTML = `
        <div class="scanner-product-card">
          ${img ? `<img src="${img}" alt="${name}" style="width:80px;height:80px;object-fit:cover;border-radius:10px;float:right;margin-left:12px;" onerror="this.style.display='none'" />` : ''}
          <h4>${name}</h4>
          <div class="brand">${brand} · ${serving}</div>
          <div class="nutri-grid">
            <div class="scanner-nutri-item"><b>${kcal}</b><small>${isAr ? 'سعرة' : 'kcal'}</small></div>
            <div class="scanner-nutri-item"><b>${protein}g</b><small>${isAr ? 'بروتين' : 'Protein'}</small></div>
            <div class="scanner-nutri-item"><b>${carbs}g</b><small>${isAr ? 'كربوهيدرات' : 'Carbs'}</small></div>
            <div class="scanner-nutri-item"><b>${fat}g</b><small>${isAr ? 'دهون' : 'Fat'}</small></div>
            <div class="scanner-nutri-item"><b>${fiber}g</b><small>${isAr ? 'ألياف' : 'Fiber'}</small></div>
          </div>
        </div>`;
      resultPanel.classList.remove('hidden');
      logBtn.style.display = '';
      saveScannerHistory(lastScanResult);
    } else {
      resultContent.innerHTML = `<p style="color:var(--muted);text-align:center;padding:20px;">${store.lang === 'ar' ? 'لم يتم العثور على المنتج. جرب باركود آخر.' : 'Product not found. Try another barcode.'}</p>`;
      resultPanel.classList.remove('hidden');
      logBtn.style.display = 'none';
    }
  } catch(e) {
    resultContent.innerHTML = `<p style="color:var(--red);text-align:center;padding:20px;">${store.lang === 'ar' ? 'خطأ في الاتصال. تحقق من الإنترنت.' : 'Connection error. Check your internet.'}</p>`;
    resultPanel.classList.remove('hidden');
    logBtn.style.display = 'none';
  }
  renderScannerHistory();
}

function logScannedProduct() {
  if (!lastScanResult) return;
  const log = getDietLog();
  log.push({ ...lastScanResult, id: Date.now(), date: localDateStr() });
  saveDietLog(log);
  renderDietLog();
  try { renderHome(); } catch(e) {}
  document.getElementById('scanner-log-meal-btn').style.display = 'none';
  const isAr = (store.lang === 'ar');
  alert(isAr ? 'تمت إضافة المنتج إلى سجل الوجبات!' : 'Product added to meal log!');
}

function addManualMealLog() {
   
  document.getElementById('meal-name-input').value = '';
  document.getElementById('meal-type-input').value = 'lunch';
  document.getElementById('meal-kcal-input').value = '0';
  document.getElementById('meal-grams-input').value = '';
  document.getElementById('meal-protein-input').value = '0';
  document.getElementById('meal-carbs-input').value = '0';
  document.getElementById('meal-fat-input').value = '0';
  openModal('manual-meal-modal');
}

function submitManualMeal(e) {
  e.preventDefault();
  const name = document.getElementById('meal-name-input').value.trim();
  if (!name) return false;
  let kcal = parseInt(document.getElementById('meal-kcal-input').value) || 0;
  const protein = parseFloat(document.getElementById('meal-protein-input').value) || 0;
  const carbs = parseFloat(document.getElementById('meal-carbs-input').value) || 0;
  const fat = parseFloat(document.getElementById('meal-fat-input').value) || 0;
  const mealType = document.getElementById('meal-type-input').value;
   
  const grams = parseFloat(document.getElementById('meal-grams-input').value) || 0;
  const serving = grams > 0 ? (Math.round(grams * 10) / 10 + ' g') : '';
   
   
  if (!kcal && (protein || carbs || fat)) kcal = Math.round(4 * protein + 4 * carbs + 9 * fat);
  const log = getDietLog();
  log.push({ id: Date.now(), name, brand: '', kcal, protein, carbs, fat, fiber: 0, grams, serving, barcode: '', mealType, loggedAt: new Date().toISOString(), date: localDateStr() });
  saveDietLog(log);
   
  renderDietLog();
  try { renderHome(); } catch(e) {}
  closeModal('manual-meal-modal');
  return false;
}

function getDietLog() {
  try {
    const u = currentUser();
    if (!u) return [];
    const key = 'volta_diet_log_' + u.email;
    return JSON.parse(localStorage.getItem(key) || '[]');
  } catch(e) { return []; }
}

function saveDietLog(log) {
  const u = currentUser();
  if (!u) return;
  const key = 'volta_diet_log_' + u.email;
  localStorage.setItem(key, JSON.stringify(log));
   
  if (typeof voltaDB !== 'undefined') {
    voltaDB.put('dietLog', { email: u.email, log });
  }
   
   
   
  try {
    if (window.VoltaCloudSync) {
      window.VoltaCloudSync.syncDietLogToCloud(u.email, log);
    }
  } catch(e) {}
}

function deleteDietLogEntry(id) {
  const log = getDietLog().filter(x => x.id !== id);
  saveDietLog(log);
  renderDietLog();
  try { if (window.VoltaFeatures && VoltaFeatures.renderNutritionHistory) VoltaFeatures.renderNutritionHistory(); } catch(e) {}
}

function renderDietLog() {
  const container = document.getElementById('diet-log-list');
  if (!container) return;
  const log = getDietLog();
  const isAr = (store.lang === 'ar');
  const today = localDateStr();
   
   
  const todayLog = log.filter(x => (x.date && x.date === today) || (!x.date && (x.loggedAt || '').startsWith(today)));
  if (todayLog.length === 0) {
    container.innerHTML = `<p style="color:var(--muted);text-align:center;padding:12px;">${isAr ? 'لم تسجل أي وجبات بعد. أضف وجباتك يدوياً بالزر أعلاه.' : 'No meals logged yet. Log your meals manually with the button above.'}</p>`;
     
    try { renderDiet(); } catch(e) {}
    return;
  }
   
  const totalKcal = Math.round(todayLog.reduce((s, x) => s + (x.kcal || 0), 0));
   
   
  const totalCarbs = Math.round(todayLog.reduce((s, x) => s + (Number(x.carbs) || 0), 0) * 10) / 10;
   
   
   
   
  const totalProtein = Math.round(todayLog.reduce((s, x) => s + (Number(x.protein) || 0), 0) * 10) / 10;
  const totalFat = Math.round(todayLog.reduce((s, x) => s + (Number(x.fat) || 0), 0) * 10) / 10;
   
   
  const plateBlocks = function (x) {
    if (!x.plates || x.plates.length < 2) return '';
    return '<div class="plan-ex-grid ai-log-plates" style="grid-template-columns:repeat(auto-fill,minmax(128px,1fr));margin-top:7px;">' +
      x.plates.map(function (p) {
        return '<div class="plan-ex-chip ai-plate-chip" style="display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:7px 9px;">' +
          '<span style="font-weight:700;font-size:.8rem;line-height:1.25;" dir="auto">' + escapeHtml(p.name || '') + '</span>' +
          '<span style="font-size:.7rem;color:var(--muted);"><b style="color:var(--amber);">' + (p.kcal || 0) + '</b> kcal · <b style="color:var(--accent);">' + (p.carbs || 0) + 'g</b> ' + (isAr ? 'كربوهيدرات' : 'carbs') + '</span>' +
        '</div>';
      }).join('') + '</div>';
  };
   
   
  const macroTags = function (x) {
    const r1 = function (v) { return Math.round((Number(v) || 0) * 10) / 10; };
    return '<div class="diet-macro-tags">' +
      '<span class="dmt dmt-kcal"><b>' + (x.kcal || 0) + '</b> ' + (isAr ? 'سعرة' : 'kcal') + '</span>' +
      '<span class="dmt dmt-carbs"><b>' + r1(x.carbs) + 'g</b> ' + (isAr ? 'كربوهيدرات' : 'carbs') + '</span>' +
      '<span class="dmt dmt-protein"><b>' + r1(x.protein) + 'g</b> ' + (isAr ? 'بروتين' : 'protein') + '</span>' +
      '<span class="dmt dmt-fat"><b>' + r1(x.fat) + 'g</b> ' + (isAr ? 'دهون' : 'fats') + '</span>' +
      '</div>';
  };
  container.innerHTML = `<div class="diet-day-summary"><b>${totalKcal}</b> <small>${isAr ? 'سعرة اليوم' : 'kcal today'}</small> <span class="ddm-sep">|</span> <b>${totalCarbs}g</b> <small>${isAr ? 'كربوهيدرات' : 'carbs'}</small> <span class="ddm-sep">|</span> <b>${totalProtein}g</b> <small>${isAr ? 'بروتين' : 'protein'}</small> <span class="ddm-sep">|</span> <b>${totalFat}g</b> <small>${isAr ? 'دهون' : 'fats'}</small></div>` +
    todayLog.map(x => `<div class="diet-log-entry"><div class="diet-log-icon"><i class="fa-solid fa-utensils"></i></div><div class="diet-log-body"><b>${x.name}</b><small>${x.brand ? x.brand + ' · ' : ''}${x.serving || ''}</small>${plateBlocks(x)}${macroTags(x)}</div><button class="diet-log-del" onclick="deleteDietLogEntry(${x.id})" title="Remove"><i class="fa-solid fa-xmark"></i></button></div>`).join('');
   
  try { renderDiet(); } catch(e) {}
}

function saveScannerHistory(item) {
  try {
    const key = 'volta_scanner_history';
    const history = JSON.parse(localStorage.getItem(key) || '[]');
    history.unshift({ name: item.name, brand: item.brand, kcal: item.kcal, barcode: item.barcode, date: new Date().toISOString() });
    if (history.length > 20) history.length = 20;
    localStorage.setItem(key, JSON.stringify(history));
  } catch(e) {}
}

function renderScannerHistory() {
  const container = document.getElementById('scanner-history');
  if (!container) return;
  const isAr = (store.lang === 'ar');
  try {
    const history = JSON.parse(localStorage.getItem('volta_scanner_history') || '[]');
    if (history.length === 0) {
      container.innerHTML = `<p style="color:var(--muted);text-align:center;padding:12px;">${isAr ? 'لا توجد عمليات مسح سابقة.' : 'No recent scans.'}</p>`;
      return;
    }
    container.innerHTML = history.map(x => {
      const d = new Date(x.date).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', { month: 'short', day: 'numeric' });
      return `<div class="scanner-history-item" style="cursor:pointer;" onclick="lookupBarcode('${x.barcode}')"><div class="sh-icon"><i class="fa-solid fa-barcode"></i></div><div class="sh-body"><b>${x.name}</b><small>${x.brand || ''} · ${d}</small></div><span class="sh-kcal">${x.kcal || 0} kcal</span></div>`;
    }).join('');
  } catch(e) { container.innerHTML = ''; }
}

 
 
 
let timerAudioCtx = null;
let timerMode = 'rest';
let timerRunning = false;
let timerPaused = false;
let timerInterval = null;
let timerRemaining = 0;
let timerTotal = 0;
let timerCurrentRound = 1;
let timerTotalRounds = 8;
let timerPhase = 'idle';  
let restDuration = 90;
let timerLaps = [];
let timerStartTime = null;
let timerElapsed = 0;

function getTimerAudioCtx() {
  if (!timerAudioCtx) timerAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (timerAudioCtx.state === 'suspended') timerAudioCtx.resume();
  return timerAudioCtx;
}

function playBeep(freq, duration, type) {
   
   
   
   
  var st = document.getElementById('timer-sound-toggle');
  if (!st || !st.checked) return;
  try {
    const ctx = getTimerAudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (duration / 1000));
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + (duration / 1000));
  } catch(e) {}
}

function playCountdownBeep() { playBeep(880, 150, 'square'); }
function playWorkBeep() { playBeep(1200, 300, 'sawtooth'); }
function playRestBeep() { playBeep(600, 300, 'sine'); }
function playDoneBeep() {
  playBeep(1000, 200, 'square');
  setTimeout(() => playBeep(1200, 200, 'square'), 250);
  setTimeout(() => playBeep(1500, 400, 'square'), 500);
}

function vibrateDevice(pattern) {
   
   
  var vt = document.getElementById('timer-vibrate-toggle');
  if (!vt || !vt.checked) return;
  try { navigator.vibrate(pattern); } catch(e) {}
}

function testTimerSound() {
  playBeep(800, 200, 'sine');
  setTimeout(() => playBeep(1000, 200, 'sine'), 300);
  setTimeout(() => playBeep(1200, 300, 'sine'), 600);
  vibrateDevice([100, 50, 100]);
}

function setTimerMode(mode) {
  if (timerRunning) return;
  timerMode = mode;
  document.querySelectorAll('#timer-mode-tabs .btn').forEach(b => b.classList.remove('active'));
  document.getElementById('timer-mode-' + mode).classList.add('active');
  document.getElementById('rest-settings').style.display = mode === 'rest' ? '' : 'none';
  document.getElementById('hiit-settings').style.display = mode === 'hiit' ? '' : 'none';
  document.getElementById('tabata-settings').style.display = mode === 'tabata' ? '' : 'none';
  document.getElementById('stopwatch-settings').style.display = mode === 'stopwatch' ? '' : 'none';
  document.getElementById('timer-round-info').style.display = mode === 'stopwatch' ? 'none' : '';
  document.getElementById('timer-lap-btn').style.display = mode === 'stopwatch' ? '' : 'none';
  resetTimer();
}

function adjustRestTime(delta) {
  restDuration = Math.max(10, Math.min(300, restDuration + delta));
  document.getElementById('rest-duration-display').textContent = restDuration;
  document.getElementById('rest-duration-slider').value = restDuration;
}

function updateRestDuration(val) {
  restDuration = parseInt(val);
  document.getElementById('rest-duration-display').textContent = restDuration;
}

function formatTimerTime(seconds) {
  const m = Math.floor(Math.abs(seconds) / 60).toString().padStart(2, '0');
  const s = (Math.abs(seconds) % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

function startTimer() {
  if (timerRunning && timerPaused) {
     
    timerPaused = false;
    document.getElementById('timer-pause-btn').style.display = '';
    document.getElementById('timer-start-btn').style.display = 'none';
    return;
  }
  if (timerRunning) return;

   
  getTimerAudioCtx();

  timerRunning = true;
  timerPaused = false;
  timerLaps = [];
  timerCurrentRound = 1;
  timerStartTime = Date.now();
  timerElapsed = 0;

  document.getElementById('timer-start-btn').style.display = 'none';
  document.getElementById('timer-pause-btn').style.display = '';
  document.getElementById('timer-reset-btn').style.display = '';
  document.getElementById('timer-laps').innerHTML = '';

  if (timerMode === 'rest') {
    timerTotal = restDuration;
    timerRemaining = restDuration;
    timerPhase = 'rest';
    updateTimerPhaseLabel();
    timerInterval = setInterval(tickRestTimer, 1000);
  } else if (timerMode === 'hiit') {
    const workTime = parseInt(document.getElementById('hiit-work').value) || 40;
    const restTime = parseInt(document.getElementById('hiit-rest').value) || 20;
    timerTotalRounds = parseInt(document.getElementById('hiit-rounds').value) || 8;
    timerTotal = workTime;
    timerRemaining = workTime;
    timerPhase = 'work';
    timerCurrentRound = 1;
    updateTimerRoundInfo();
    updateTimerPhaseLabel();
    timerInterval = setInterval(() => tickHIITTimer(workTime, restTime), 1000);
  } else if (timerMode === 'tabata') {
    timerTotalRounds = parseInt(document.getElementById('tabata-rounds').value) || 8;
    timerTotal = 20;
    timerRemaining = 20;
    timerPhase = 'work';
    timerCurrentRound = 1;
    updateTimerRoundInfo();
    updateTimerPhaseLabel();
    timerInterval = setInterval(() => tickHIITTimer(20, 10), 1000);
  } else if (timerMode === 'stopwatch') {
    timerPhase = 'work';
    updateTimerPhaseLabel();
    timerInterval = setInterval(tickStopwatch, 100);
  }

   
  if (document.getElementById('timer-countdown-toggle').checked && timerMode !== 'stopwatch') {
    clearInterval(timerInterval);
    let countdown = 3;
    timerRemaining = countdown;
    timerPhase = 'countdown';
    updateTimerPhaseLabel();
    document.getElementById('timer-display').textContent = formatTimerTime(countdown);
    playCountdownBeep();
    vibrateDevice(50);
    const countdownInt = setInterval(() => {
      countdown--;
      if (countdown > 0) {
        document.getElementById('timer-display').textContent = formatTimerTime(countdown);
        playCountdownBeep();
        vibrateDevice(50);
      } else {
        clearInterval(countdownInt);
        timerPhase = timerMode === 'rest' ? 'rest' : 'work';
        if (timerMode === 'rest') {
          timerRemaining = restDuration;
          timerInterval = setInterval(tickRestTimer, 1000);
        } else if (timerMode === 'hiit') {
          const workTime = parseInt(document.getElementById('hiit-work').value) || 40;
          const restTime = parseInt(document.getElementById('hiit-rest').value) || 20;
          timerRemaining = workTime;
          timerInterval = setInterval(() => tickHIITTimer(workTime, restTime), 1000);
        } else if (timerMode === 'tabata') {
          timerRemaining = 20;
          timerInterval = setInterval(() => tickHIITTimer(20, 10), 1000);
        }
        updateTimerPhaseLabel();
        document.getElementById('timer-display').textContent = formatTimerTime(timerRemaining);
        playWorkBeep();
        vibrateDevice([100, 50, 100]);
      }
    }, 1000);
  }
}

function tickRestTimer() {
  if (timerPaused) return;
  timerRemaining--;
  document.getElementById('timer-display').textContent = formatTimerTime(timerRemaining);
  if (timerRemaining <= 3 && timerRemaining > 0) {
    playCountdownBeep();
    vibrateDevice(50);
  }
  if (timerRemaining <= 0) {
    clearInterval(timerInterval);
    timerRunning = false;
    timerPhase = 'done';
    updateTimerPhaseLabel();
    playDoneBeep();
    vibrateDevice([200, 100, 200, 100, 200]);
    document.getElementById('timer-pause-btn').style.display = 'none';
    document.getElementById('timer-start-btn').style.display = '';
    document.getElementById('timer-start-btn').querySelector('span').textContent = store.lang === 'ar' ? 'إعادة' : 'Restart';
  }
}

function tickHIITTimer(workTime, restTime) {
  if (timerPaused) return;
  timerRemaining--;
  document.getElementById('timer-display').textContent = formatTimerTime(timerRemaining);
  if (timerRemaining <= 3 && timerRemaining > 0) {
    playCountdownBeep();
    vibrateDevice(50);
  }
  if (timerRemaining <= 0) {
    if (timerPhase === 'work') {
       
      timerPhase = 'rest';
      timerRemaining = restTime;
      playRestBeep();
      vibrateDevice([100]);
    } else {
       
      timerCurrentRound++;
      if (timerCurrentRound > timerTotalRounds) {
        clearInterval(timerInterval);
        timerRunning = false;
        timerPhase = 'done';
        updateTimerPhaseLabel();
        playDoneBeep();
        vibrateDevice([200, 100, 200, 100, 200]);
        document.getElementById('timer-pause-btn').style.display = 'none';
        document.getElementById('timer-start-btn').style.display = '';
        document.getElementById('timer-start-btn').querySelector('span').textContent = store.lang === 'ar' ? 'إعادة' : 'Restart';
        return;
      }
      timerPhase = 'work';
      timerRemaining = workTime;
      playWorkBeep();
      vibrateDevice([100, 50, 100]);
    }
    updateTimerRoundInfo();
    updateTimerPhaseLabel();
  }
}

function tickStopwatch() {
  if (timerPaused) return;
  timerElapsed = Math.floor((Date.now() - timerStartTime) / 1000);
  document.getElementById('timer-display').textContent = formatTimerTime(timerElapsed);
}

function pauseTimer() {
  timerPaused = true;
  document.getElementById('timer-pause-btn').style.display = 'none';
  document.getElementById('timer-start-btn').style.display = '';
  document.getElementById('timer-start-btn').querySelector('span').textContent = store.lang === 'ar' ? 'استئناف' : 'Resume';
}

function resetTimer() {
  clearInterval(timerInterval);
  timerRunning = false;
  timerPaused = false;
  timerRemaining = 0;
  timerPhase = 'idle';
  timerLaps = [];
  timerElapsed = 0;
  document.getElementById('timer-display').textContent = '00:00';
  document.getElementById('timer-pause-btn').style.display = 'none';
  document.getElementById('timer-reset-btn').style.display = 'none';
  document.getElementById('timer-lap-btn').style.display = timerMode === 'stopwatch' ? '' : 'none';
  document.getElementById('timer-start-btn').style.display = '';
  const startSpan = document.getElementById('timer-start-btn').querySelector('span');
  if (startSpan) startSpan.textContent = store.lang === 'ar' ? 'ابدأ' : 'Start';
  document.getElementById('timer-phase-label').style.display = 'none';
  document.getElementById('timer-laps').innerHTML = '';
}

function recordLap() {
  if (!timerRunning || timerMode !== 'stopwatch') return;
  timerLaps.push(timerElapsed);
  const isAr = (store.lang === 'ar');
  document.getElementById('timer-laps').innerHTML = timerLaps.map((l, i) =>
    `<div class="timer-lap-item"><span>${isAr ? 'لفة' : 'Lap'} ${i + 1}</span><b>${formatTimerTime(l)}</b></div>`
  ).reverse().join('');
}

function updateTimerRoundInfo() {
  document.getElementById('timer-current-round').textContent = timerCurrentRound;
  document.getElementById('timer-total-rounds').textContent = timerTotalRounds;
}

function updateTimerPhaseLabel() {
  const label = document.getElementById('timer-phase-label');
  const isAr = (store.lang === 'ar');
  label.style.display = 'inline-block';
  label.className = '';
  if (timerPhase === 'countdown') {
    label.textContent = isAr ? 'العد التنازلي...' : 'Get ready...';
    label.classList.add('timer-phase-rest');
  } else if (timerPhase === 'work') {
    label.textContent = isAr ? 'عمل!' : 'WORK!';
    label.classList.add('timer-phase-work');
  } else if (timerPhase === 'rest') {
    label.textContent = isAr ? 'راحة' : 'REST';
    label.classList.add('timer-phase-rest');
  } else if (timerPhase === 'done') {
    label.textContent = isAr ? 'انتهى!' : 'DONE!';
    label.classList.add('timer-phase-done');
  } else {
    label.style.display = 'none';
  }
}

 
 
 
let voltaDB = null;

function initIndexedDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('volta_offline_db', 2);
    request.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains('users')) db.createObjectStore('users', { keyPath: 'email' });
      if (!db.objectStoreNames.contains('dietLog')) db.createObjectStore('dietLog', { keyPath: 'email' });
      if (!db.objectStoreNames.contains('coachAthletes')) db.createObjectStore('coachAthletes', { keyPath: 'coachEmail' });
      if (!db.objectStoreNames.contains('settings')) db.createObjectStore('settings', { keyPath: 'key' });
    };
    request.onsuccess = (e) => {
      voltaDB = e.target.result;
       
      voltaDB.put = function(storeName, data) {
        return new Promise((res, rej) => {
          const tx = this.transaction(storeName, 'readwrite');
          tx.objectStore(storeName).put(data);
          tx.oncomplete = () => res();
          tx.onerror = () => rej(tx.error);
        });
      };
      voltaDB.get = function(storeName, key) {
        return new Promise((res, rej) => {
          const tx = this.transaction(storeName, 'readonly');
          const req = tx.objectStore(storeName).get(key);
          req.onsuccess = () => res(req.result);
          req.onerror = () => rej(req.error);
        });
      };
      voltaDB.getAll = function(storeName) {
        return new Promise((res, rej) => {
          const tx = this.transaction(storeName, 'readonly');
          const req = tx.objectStore(storeName).getAll();
          req.onsuccess = () => res(req.result);
          req.onerror = () => rej(req.error);
        });
      };
      resolve(voltaDB);
    };
    request.onerror = () => reject(request.error);
  });
}

 
function syncToIndexedDB() {
  try {
    const users = store.users;
    if (users && voltaDB) {
      Object.entries(users).forEach(([email, data]) => {
        voltaDB.put('users', { email, data });
      });
    }
     
    if (voltaDB) {
      voltaDB.put('settings', { key: 'theme', value: store.theme });
      voltaDB.put('settings', { key: 'lang', value: store.lang });
    }
  } catch(e) { console.log('IndexedDB sync error:', e); }
}

 
function registerServiceWorker() {
   
   
   
  if (typeof window !== 'undefined' && window.VOLTA_NO_SW) return;
   
   
   
   
  try {
    if (typeof location !== 'undefined' && location.protocol === 'file:') return;
  } catch(e) { return; }
  if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').then(reg => {
      console.log('Service Worker registered:', reg.scope);
    }).catch(err => {
       
    });
  }
}

 
 
 
 
 
function setupOfflineDetection() {
  const banner = document.getElementById('offline-banner');
  if (!banner) return;
  const bannerText = banner.querySelector('span');
  const TEXT_OFFLINE_EN = "You're offline — your progress is saved on this device and will sync to the server automatically";
  const TEXT_OFFLINE_AR = 'أنت غير متصل — تقدمك محفوظ على هذا الجهاز وسيتم مزامنته مع السيرفر تلقائياً';
  let hideTimer = null;
  function setText(en, ar) { if (bannerText) { bannerText.setAttribute('data-ar', ar); bannerText.textContent = en; } }
  function updateOnlineStatus() {
    if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
    if (!navigator.onLine) {
      setText(TEXT_OFFLINE_EN, TEXT_OFFLINE_AR);
      banner.classList.add('visible');
       
      hideTimer = setTimeout(function () { banner.classList.remove('visible'); hideTimer = null; }, 2000);
    } else {
      banner.classList.remove('visible');
    }
  }
  window.addEventListener('online', updateOnlineStatus);
  window.addEventListener('offline', updateOnlineStatus);
  updateOnlineStatus();
}

 
initIndexedDB().then(() => {
  console.log('IndexedDB initialized');
  syncToIndexedDB();
}).catch(e => {
  console.log('IndexedDB init failed:', e);
});

 
setInterval(syncToIndexedDB, 30000);

 
 
 

 
 
 
registerServiceWorker();
setupOfflineDetection();



 
(function() {
  setTimeout(() => {
    const testIcon = document.querySelector('.sidebar .brand i');
    if (testIcon) {
      const cs = window.getComputedStyle(testIcon, '::before');
      if (!cs || cs.content === 'none' || cs.content === 'normal' || cs.fontFamily.indexOf('Font') === -1) {
         
        document.querySelectorAll('.sidebar .brand i').forEach(icon => {
          const fallback = document.createElement('span');
          fallback.className = 'brand-icon-fallback';
          fallback.textContent = 'V';
          fallback.style.display = 'flex';
          icon.replaceWith(fallback);
        });
      }
    }
  }, 3000);
})();

 
 
 
 
 
 
 

 
 
 
 
(function() {
  let lastDate = (typeof localDateStr === 'function') ? localDateStr() : null;
  setInterval(function() {
    try {
      const today = (typeof localDateStr === 'function') ? localDateStr() : null;
      if (today && lastDate && today !== lastDate) {
        lastDate = today;
         
        try {
          if (typeof checkAndResetDailyStats === 'function') {
            checkAndResetDailyStats();
          }
          if (typeof rolloverDailyPlanIfNeeded === 'function') {
            const rolled = rolloverDailyPlanIfNeeded();
            if (rolled && typeof renderDailyExercise === 'function') {
              renderDailyExercise();
            }
          }
        } catch(e) {}
         
        if (typeof renderTodayKcalPopup === 'function') renderTodayKcalPopup();
        if (typeof renderDailyExercise === 'function') renderDailyExercise();
        if (typeof renderHome === 'function') renderHome();
        if (typeof renderActivityRings === 'function') renderActivityRings();
        if (typeof playHomeRingsAnimation === 'function') playHomeRingsAnimation();
        if (typeof renderDietLog === 'function') renderDietLog();
        if (window.VoltaFeatures && typeof VoltaFeatures.renderStreaksTab === 'function') {
          VoltaFeatures.renderStreaksTab();
        }
      }
    } catch(e) {}
  }, 10000);
})();


 
 
 
let _coachCoursesCache = [];

function publishAnnouncement() {
  var title = document.getElementById('announce-title').value.trim();
  var desc = document.getElementById('announce-desc').value.trim();
  var type = document.getElementById('announce-type').value;
  var url = document.getElementById('announce-url').value.trim();
  var price = parseFloat(document.getElementById('announce-price').value) || 0;
  var currency = document.getElementById('announce-currency').value;
  var maxAthletes = parseInt(document.getElementById('announce-max').value, 10) || 0;
  var duration = document.getElementById('announce-duration').value.trim();
  var skillLevel = document.getElementById('announce-level').value;
  var msgEl = document.getElementById('announce-msg');
  var ar = (store.lang === 'ar');
  if (!title) { if (msgEl) { msgEl.textContent = ar ? 'الرجاء إدخال عنوان.' : 'Please enter a title.'; msgEl.className = 'msg error'; } return; }
  if (!desc) { if (msgEl) { msgEl.textContent = ar ? 'الرجاء إدخال وصف.' : 'Please enter a description.'; msgEl.className = 'msg error'; } return; }

  var coachEmail = localStorage.getItem(COACH_SESSION_KEY);
  var coachName = '';
  try {
    var cu = getCoachUsers();
    if (cu[coachEmail]) coachName = cu[coachEmail].fullName || '';
  } catch(e) {}
  var API_URL = window.VOLTA_API_BASE || window.location.origin;

  fetch(API_URL + '/api/publish-course', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      coachEmail: coachEmail, coachName: coachName,
      title: title, description: desc, type: type, url: url,
      price: price, currency: currency, maxAthletes: maxAthletes,
      duration: duration, skillLevel: skillLevel
    })
  }).then(function(resp) { return resp.json(); }).then(function(data) {
    if (data.success) {
      document.getElementById('announce-title').value = '';
      document.getElementById('announce-desc').value = '';
      document.getElementById('announce-url').value = '';
      document.getElementById('announce-duration').value = '';
      document.getElementById('announce-price').value = '0';
      document.getElementById('announce-max').value = '0';
      document.getElementById('announce-level').value = '';
      if (msgEl) { msgEl.textContent = ar ? 'تم نشر الدورة! يمكن للرياضيين رؤيتها الآن.' : 'Course published! Athletes can see it now.'; msgEl.className = 'msg ok'; }
    } else {
      if (msgEl) { msgEl.textContent = (ar ? 'فشل النشر: ' : 'Publish failed: ') + (data.error || ''); msgEl.className = 'msg error'; }
    }
  }).catch(function(err) {
    if (msgEl) { msgEl.textContent = (ar ? 'فشل الاتصال بالخادم.' : 'Failed to connect to server.'); msgEl.className = 'msg error'; }
  });
}

async function renderCoachCourses() {
  var ar = (store.lang === 'ar');
  var listEl = document.getElementById('coach-courses-list');
  var countEl = document.getElementById('coach-course-count');
  var coachEmail = localStorage.getItem(COACH_SESSION_KEY);
  if (!coachEmail || !listEl) return;

  var courses = [];
  try {
    var resp = await fetch(window.VOLTA_API_BASE + '/api/courses?coachEmail=' + encodeURIComponent(coachEmail));
    if (resp.ok) {
      var data = await resp.json();
      courses = data.courses || [];
    }
  } catch (e) {}

  _coachCoursesCache = courses;
  if (countEl) {
    var cnt = courses.length;
    countEl.textContent = cnt + ' ' + (cnt === 1 ? (ar ? 'دورة' : 'course') : (ar ? 'دورات' : 'courses'));
  }

  if (courses.length === 0) {
    listEl.innerHTML = '<div style="text-align:center;padding:40px 20px;color:var(--muted);">' +
      '<i class="fa-solid fa-graduation-cap" style="font-size:48px;opacity:.3;margin-bottom:14px;display:block;"></i>' +
      '<p style="font-size:1.05rem;font-weight:600;margin-bottom:6px;">' + (ar ? 'لا توجد دورات منشورة' : 'No courses published yet') + '</p>' +
      '<p style="font-size:.88rem;margin-bottom:14px;">' + (ar ? 'انتقل إلى "إعلان" لنشر دورتك الأولى.' : 'Go to "Announce" to publish your first course.') + '</p>' +
      '<button class="btn primary" onclick="showCoachTab(\'coach-announce\')"><i class="fa-solid fa-plus"></i> ' + (ar ? 'دورة جديدة' : 'New Course') + '</button>' +
    '</div>';
    return;
  }

  listEl.innerHTML = courses.map(renderCoachCourseCard).join('');
  setTimeout(applyTranslations, 0);

   
  courses.forEach(function (c) {
    fetchEnrolledAthletesForCourse(c.id).then(function (athletes) {
      var body = document.getElementById('coach-course-athletes-' + c.id);
      if (body) body.innerHTML = renderEnrolledAthletesList(athletes);
    });
  });
}

function renderCoachCourseCard(c) {
  var ar = (store.lang === 'ar');
  var enrolled = c.enrolledCount != null ? c.enrolledCount : (Array.isArray(c.enrolledAthletes) ? c.enrolledAthletes.length : 0);
  var max = c.maxAthletes || 0;
  var isFull = max > 0 && enrolled >= max;
  var typeLabel = c.type === 'video' ? (ar ? 'فيديو' : 'Video') : c.type === 'plan' ? (ar ? 'خطة' : 'Plan') : (ar ? 'مقال' : 'Article');
  var priceLabel = c.price > 0 ? (c.price + ' ' + (c.currency || 'USD')) : (ar ? 'مجاني' : 'Free');
  var capText = max > 0 ? (enrolled + ' / ' + max + ' ' + (ar ? 'رياضي' : 'athletes')) : (enrolled + ' ' + (ar ? 'مشترك' : 'enrolled'));
  var publishedDate = c.publishedAt ? new Date(c.publishedAt).toLocaleDateString(ar ? 'ar-EG' : 'en-US', { month: 'short', day: 'numeric' }) : '';
  return '<div class="panel" style="padding:16px;">' +
    '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:8px;">' +
      '<div style="flex:1;min-width:0;">' +
        '<h3 style="margin:0 0 4px;font-size:1.05rem;">' + escapeHtml(c.title || '') + '</h3>' +
        '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">' +
          '<span style="font-size:.7rem;background:var(--accent-soft);color:var(--accent);padding:2px 8px;border-radius:6px;font-weight:600;">' + typeLabel + '</span>' +
          '<span style="font-size:.7rem;background:var(--green-bg);color:var(--green);padding:2px 8px;border-radius:6px;font-weight:600;">' + priceLabel + '</span>' +
          (isFull ? '<span style="font-size:.7rem;background:#fff3e0;color:#e65100;padding:2px 8px;border-radius:6px;font-weight:600;">' + (ar ? 'مكتملة' : 'Full') + '</span>' : '') +
          (publishedDate ? '<small style="color:var(--muted);font-size:.72rem;">' + publishedDate + '</small>' : '') +
        '</div>' +
      '</div>' +
      '<button onclick="deleteCoachCourse(' + c.id + ')" style="background:none;border:1px solid var(--red);color:var(--red);cursor:pointer;font-size:.78rem;padding:9px 14px;min-height:38px;border-radius:8px;font-weight:600;flex-shrink:0;display:inline-flex;align-items:center;gap:4px;" title="' + (ar ? 'حذف الدورة' : 'Delete Course') + '"><i class="fa-solid fa-trash"></i> <span>' + (ar ? 'حذف' : 'Delete') + '</span></button>' +
    '</div>' +
    '<p style="color:var(--muted);font-size:.86rem;margin:6px 0 10px;line-height:1.5;">' + escapeHtml(c.description || '') + '</p>' +
    '<div style="display:flex;gap:14px;flex-wrap:wrap;font-size:.78rem;color:var(--muted);margin-bottom:12px;">' +
      (c.skillLevel ? '<span><i class="fa-solid fa-signal"></i> ' + escapeHtml(c.skillLevel) + '</span>' : '') +
      (c.duration ? '<span><i class="fa-solid fa-clock"></i> ' + escapeHtml(c.duration) + '</span>' : '') +
      '<span><i class="fa-solid fa-users"></i> ' + capText + '</span>' +
    '</div>' +
    '<div style="background:var(--bg);border-radius:10px;padding:10px 12px;">' +
      '<h4 style="margin:0 0 6px;font-size:.82rem;color:var(--muted);text-transform:uppercase;letter-spacing:.5px;font-weight:700;"><i class="fa-solid fa-user-check" style="margin-right:4px;"></i> ' + (ar ? 'الرياضيون المشتركون' : 'Enrolled Athletes') + '</h4>' +
      '<div id="coach-course-athletes-' + c.id + '"><p style="font-size:.82rem;color:var(--muted);padding:6px 0;"><i class="fa-solid fa-spinner fa-spin" style="margin-right:4px;"></i>' + (ar ? 'جارٍ التحميل...' : 'Loading...') + '</p></div>' +
    '</div>' +
  '</div>';
}

async function fetchEnrolledAthletesForCourse(courseId) {
  var coachEmail = localStorage.getItem(COACH_SESSION_KEY);
  var API_URL = window.VOLTA_API_BASE || window.location.origin;
  try {
    var resp = await fetch(API_URL + '/api/courses/' + encodeURIComponent(courseId) + '/athletes?coachEmail=' + encodeURIComponent(coachEmail));
    if (resp.ok) {
      var data = await resp.json();
      var emails = data.athletes || [];
      var roster = [];
      try {
        var allAthletes = JSON.parse(localStorage.getItem(COACH_ATHLETES_KEY) || '{}');
        roster = allAthletes[coachEmail] || [];
      } catch (e) {}
      return emails.map(function (email) {
        var rosterMatch = roster.find(function (a) { return (a.email || '').toLowerCase() === email; });
        return {
          email: email,
          name: rosterMatch ? (rosterMatch.name || email.split('@')[0]) : email.split('@')[0],
          sport: rosterMatch ? (rosterMatch.sport || '') : ''
        };
      });
    }
  } catch (e) {}
  return [];
}

function renderEnrolledAthletesList(athletes) {
  var ar = (store.lang === 'ar');
  if (!athletes || athletes.length === 0) {
    return '<p style="font-size:.82rem;color:var(--muted);padding:6px 0;">' + (ar ? 'لا يوجد رياضيون مشتركون بعد.' : 'No athletes enrolled yet.') + '</p>';
  }
  return '<div style="display:flex;flex-direction:column;gap:6px;">' + athletes.map(function (a) {
    var initial = (a.name || a.email || '?').charAt(0).toUpperCase();
    return '<div style="display:flex;align-items:center;gap:8px;padding:6px 8px;background:var(--white);border-radius:8px;border:1px solid var(--line);">' +
      '<div style="width:28px;height:28px;border-radius:50%;background:linear-gradient(135deg,var(--accent),#4a7bd9);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:.78rem;flex-shrink:0;">' + initial + '</div>' +
      '<div style="min-width:0;flex:1;">' +
        '<div style="font-size:.85rem;font-weight:600;">' + escapeHtml(a.name || '') + '</div>' +
        '<div style="font-size:.72rem;color:var(--muted);">' + escapeHtml(a.email || '') + (a.sport ? ' · ' + escapeHtml(a.sport) : '') + '</div>' +
      '</div>' +
      '<button class="btn ghost small" onclick="VoltaChat.openWith(\'' + escapeHtml(a.email || '').replace(/'/g, "\\'") + '\', \'' + escapeHtml(a.name || '').replace(/'/g, "\\'") + '\')" style="font-size:.78rem;padding:9px 12px;min-height:36px;min-width:36px;"><i class="fa-solid fa-comment-dots"></i></button>' +
    '</div>';
  }).join('') + '</div>';
}

function filterCoachCourses() {
  var q = (document.getElementById('coach-course-search').value || '').toLowerCase().trim();
  var listEl = document.getElementById('coach-courses-list');
  if (!listEl || !_coachCoursesCache) return;
  var filtered = !q ? _coachCoursesCache : _coachCoursesCache.filter(function (c) {
    return (c.title || '').toLowerCase().indexOf(q) !== -1 || (c.description || '').toLowerCase().indexOf(q) !== -1;
  });
  if (filtered.length === 0) {
    listEl.innerHTML = '<p style="color:var(--muted);font-size:.88rem;text-align:center;padding:20px;">No courses match your search.</p>';
    return;
  }
  listEl.innerHTML = filtered.map(renderCoachCourseCard).join('');
  filtered.forEach(function (c) {
    fetchEnrolledAthletesForCourse(c.id).then(function (athletes) {
      var body = document.getElementById('coach-course-athletes-' + c.id);
      if (body) body.innerHTML = renderEnrolledAthletesList(athletes);
    });
  });
}

async function deleteCoachCourse(courseId) {
  var ar = (store.lang === 'ar');
  var coachEmail = localStorage.getItem(COACH_SESSION_KEY);
  if (!coachEmail) return;
  var c = _coachCoursesCache.find(function (x) { return String(x.id) === String(courseId); });
  var title = c ? (c.title || '') : '';
  var confirmMsg = ar ? 'هل أنت متأكد أنك تريد حذف "' + title + '"؟' : 'Are you sure you want to delete "' + title + '"?';
  if (!confirm(confirmMsg)) return;
  try {
    var resp = await fetch(window.VOLTA_API_BASE + '/api/courses/delete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ courseId: courseId, coachEmail: coachEmail })
    });
    if (resp.ok) {
      var data = await resp.json();
      if (data.success) {
        alert(ar ? 'تم حذف الدورة.' : 'Course deleted.');
        await renderCoachCourses();
      }
    }
  } catch (e) {
    alert(ar ? 'فشل الاتصال بالخادم.' : 'Failed to connect to server.');
  }
}
function currentMealContextKey() {
  try {
    const user = currentUser() || {};
    const profile = user.profile || {};
    const planDiet = user.plan && user.plan.diet || {};
    const targets = window.__voltaDietTargets || {
      kcal: planDiet.dailyCalories || 2000,
      p: planDiet.macros && planDiet.macros.p || 150,
      c: planDiet.macros && planDiet.macros.c || 200,
      f: planDiet.macros && planDiet.macros.f || 55
    };
    let location = {};
    try { location = JSON.parse(localStorage.getItem(LOC_INFO_CACHE_KEY) || '{}') || {}; } catch (e) {}
    const effCountry = voltaUserCountryFallback() || location.country || '';
    return [store.session || 'anon', currentDietPref(), profile.goal || '', profile.weight || '', profile.height || '',
      Math.round(Number(targets.kcal) || 0), Math.round(Number(targets.p) || 0), Math.round(Number(targets.c) || 0),
      Math.round(Number(targets.f) || 0), effCountry, location.city || ''].join('|');
  } catch (e) { return [String((store && store.session) || 'anon'), currentDietPref()].join('|'); }
}
window.currentMealContextKey = currentMealContextKey;

/* ==========================================================================
   WORKOUT LOGGER (GYM & ANYWHERE, WEIGHT INPUT, WORKOUT DATABASE, CALORIE CALC)
   ========================================================================== */

var _allWorkoutDatabase = null;
var _selectedLoggerExercise = null;

function getAllWorkoutDatabase() {
  if (_allWorkoutDatabase) return _allWorkoutDatabase;
  var list = [];
  var seen = new Set();

  function addEx(name, category, muscle, met, defaultWeight, icon) {
    var clean = String(name || '').trim();
    if (!clean || seen.has(clean.toLowerCase())) return;
    seen.add(clean.toLowerCase());
    list.push({
      name: clean,
      category: category || 'Exercise',
      muscle: muscle || 'Full Body',
      met: met || 6.0,
      defaultWeight: defaultWeight || 0,
      icon: icon || 'fa-dumbbell'
    });
  }

  // 1. From WORKOUT_DB
  if (typeof WORKOUT_DB !== 'undefined') {
    Object.keys(WORKOUT_DB).forEach(function (cat) {
      (WORKOUT_DB[cat] || []).forEach(function (ex) {
        var info = (typeof WORKOUT_INFO !== 'undefined' && WORKOUT_INFO[ex]) || {};
        var met = (typeof WORKOUT_MET !== 'undefined' && WORKOUT_MET[ex]) || 6.0;
        var icon = cat === 'Legs' ? 'fa-person-walking' : cat === 'Core' ? 'fa-heart-pulse' : 'fa-dumbbell';
        addEx(ex, cat, info.muscle || cat, met, 0, icon);
      });
    });
  }

  // 2. From WORKOUT_INFO additions (Bench Press, Deadlifts, etc.)
  if (typeof WORKOUT_INFO !== 'undefined') {
    Object.keys(WORKOUT_INFO).forEach(function (ex) {
      var info = WORKOUT_INFO[ex] || {};
      var met = (typeof WORKOUT_MET !== 'undefined' && WORKOUT_MET[ex]) || 6.5;
      addEx(ex, 'Resistance Training', info.muscle || 'General', met, 20, 'fa-dumbbell');
    });
  }

  // Common Gym lifts
  [
    { name: 'Barbell Bench Press', cat: 'Chest', muscle: 'Chest, Triceps', met: 6.0, w: 60 },
    { name: 'Incline Dumbbell Press', cat: 'Chest', muscle: 'Upper Chest', met: 6.0, w: 20 },
    { name: 'Barbell Back Squat', cat: 'Legs', muscle: 'Quadriceps, Glutes', met: 7.0, w: 70 },
    { name: 'Deadlift', cat: 'Back', muscle: 'Posterior Chain, Lower Back', met: 7.5, w: 80 },
    { name: 'Romanian Deadlift', cat: 'Legs', muscle: 'Hamstrings, Glutes', met: 6.5, w: 50 },
    { name: 'Overhead Shoulder Press', cat: 'Shoulders', muscle: 'Deltoids, Triceps', met: 6.0, w: 35 },
    { name: 'Barbell Bicep Curl', cat: 'Arms', muscle: 'Biceps', met: 5.5, w: 25 },
    { name: 'Cable Tricep Pushdown', cat: 'Arms', muscle: 'Triceps', met: 5.5, w: 25 },
    { name: 'Leg Press', cat: 'Legs', muscle: 'Quadriceps, Glutes', met: 6.0, w: 100 },
    { name: 'Pull-ups', cat: 'Back', muscle: 'Lats, Biceps', met: 7.0, w: 0 },
    { name: 'Lat Pulldown', cat: 'Back', muscle: 'Lats, Biceps', met: 6.0, w: 45 },
    { name: 'Seated Cable Row', cat: 'Back', muscle: 'Mid-Back, Rhomboids', met: 6.0, w: 45 },
    { name: 'Leg Extension', cat: 'Legs', muscle: 'Quadriceps', met: 5.0, w: 35 },
    { name: 'Hamstring Leg Curl', cat: 'Legs', muscle: 'Hamstrings', met: 5.0, w: 35 }
  ].forEach(function (i) { addEx(i.name, i.cat, i.muscle, i.met, i.w, 'fa-dumbbell'); });

  // 3. From WORKOUTS_DB / window.VOLTA_WORKOUT_SEED (includes all home-equipment workouts)
  var seedLists = [];
  if (typeof WORKOUTS_DB !== 'undefined' && Array.isArray(WORKOUTS_DB)) seedLists.push(WORKOUTS_DB);
  if (typeof window !== 'undefined' && Array.isArray(window.VOLTA_WORKOUT_SEED)) seedLists.push(window.VOLTA_WORKOUT_SEED);
  seedLists.forEach(function (arr) {
    arr.forEach(function (w) {
      if (!w || !w.name) return;
      var defW = /barbell/i.test(w.equipment || '') ? 40 : (/dumbbell|kettlebell/i.test(w.equipment || '') ? 12 : 0);
      addEx(w.name, w.muscleGroup || 'General', (w.muscleGroup || 'General') + (w.equipment ? ' · ' + w.equipment : ''), w.met || 6.0, defW, w.muscleGroup === 'Cardio' ? 'fa-person-running' : 'fa-dumbbell');
    });
  });

  // 4. From SPORTS
  if (typeof SPORTS !== 'undefined' && Array.isArray(SPORTS)) {
    SPORTS.forEach(function (s) {
      addEx(s.name, 'Sport / Cardio', s.muscle || 'Cardio & Conditioning', s.met || 7.0, 0, 'fa-person-running');
    });
  }

  _allWorkoutDatabase = list;
  return list;
}

function filterWorkoutLoggerExercises(query) {
  var dropdown = document.getElementById('wl-search-results');
  if (!dropdown) return;
  var q = String(query || '').trim().toLowerCase();
  if (!q) {
    dropdown.style.display = 'none';
    dropdown.innerHTML = '';
    return;
  }
  var db = getAllWorkoutDatabase();
  var ar = (typeof store !== 'undefined' && store.lang === 'ar') || (localStorage.getItem('vfit_lang') === 'ar');
  var matches = db.filter(function (item) {
    return item.name.toLowerCase().includes(q) ||
           item.category.toLowerCase().includes(q) ||
           item.muscle.toLowerCase().includes(q);
  }).slice(0, 12);

  if (matches.length === 0) {
    dropdown.innerHTML = '<div style="padding:12px;text-align:center;color:var(--muted);font-size:.88rem;">' +
      (ar ? 'لم يتم العثور على تمرين مطابق. يمكنك استخدام الاسم كما كتبته.' : 'No matching exercises found. You can log it as custom.') +
      '</div>';
    dropdown.style.display = 'block';
    return;
  }

  dropdown.innerHTML = matches.map(function (m) {
    var safeName = m.name.replace(/'/g, "\\'");
    return '<div class="wl-dropdown-item" onclick="selectLoggerExercise(\'' + safeName + '\')">' +
      '<div style="display:flex;align-items:center;gap:10px;">' +
        '<i class="fa-solid ' + m.icon + '" style="color:var(--accent);width:20px;text-align:center;"></i>' +
        '<div>' +
          '<b style="font-size:.9rem;color:var(--text);display:block;">' + m.name + '</b>' +
          '<small style="color:var(--muted);">' + m.muscle + '</small>' +
        '</div>' +
      '</div>' +
      '<span class="badge" style="font-size:.72rem;padding:3px 8px;border-radius:6px;background:var(--accent-soft);color:var(--accent);">' + m.category + '</span>' +
    '</div>';
  }).join('');
  dropdown.style.display = 'block';
}

function selectLoggerExercise(name) {
  var db = getAllWorkoutDatabase();
  var ex = db.find(function (x) { return x.name.toLowerCase() === String(name || '').toLowerCase(); }) || {
    name: name,
    category: 'Exercise',
    muscle: 'Full Body',
    met: 6.0,
    defaultWeight: 0,
    icon: 'fa-dumbbell'
  };
  _selectedLoggerExercise = ex;

  var card = document.getElementById('wl-selected-card');
  var input = document.getElementById('wl-search-input');
  var dropdown = document.getElementById('wl-search-results');
  if (dropdown) dropdown.style.display = 'none';
  if (input) input.value = ex.name;

  if (card) {
    card.innerHTML =
      '<div style="display:flex;align-items:center;gap:12px;">' +
        '<div style="width:40px;height:40px;border-radius:10px;background:var(--accent);color:#fff;display:flex;align-items:center;justify-content:center;font-size:1.1rem;flex-shrink:0;">' +
          '<i class="fa-solid ' + ex.icon + '"></i>' +
        '</div>' +
        '<div>' +
          '<b style="font-size:1rem;color:var(--text);display:block;line-height:1.25;">' + ex.name + '</b>' +
          '<small style="color:var(--muted);">' + ex.category + ' · ' + ex.muscle + '</small>' +
        '</div>' +
      '</div>' +
      '<button type="button" class="btn ghost small wl-selected-close-btn" onclick="clearSelectedLoggerExercise()" title="Remove" aria-label="Remove" style="width:32px;height:32px;min-width:32px;min-height:32px;padding:0;margin:0;align-self:center;display:flex;align-items:center;justify-content:center;border-radius:50%;border:none;background:rgba(0,0,0,0.06);color:var(--text);cursor:pointer;"><i class="fa-solid fa-xmark"></i></button>';
    card.style.display = 'flex';
  }

  var weightInput = document.getElementById('wl-weight');
  if (weightInput && ex.defaultWeight && (!weightInput.value || weightInput.value === '0')) {
    var isImp = (typeof getUnits === 'function') ? (getUnits() === 'imperial') : false;
    weightInput.value = isImp ? Math.round(ex.defaultWeight * 2.2) : ex.defaultWeight;
  }
  calculateLoggerCalories();
}

function clearSelectedLoggerExercise() {
  _selectedLoggerExercise = null;
  var card = document.getElementById('wl-selected-card');
  if (card) card.style.display = 'none';
  var input = document.getElementById('wl-search-input');
  if (input) { input.value = ''; input.focus(); }
  calculateLoggerCalories();
}

function getLoggerExerciseCategory(name, exCategory) {
  var n = String(name || '').toLowerCase();
  var cat = String(exCategory || '').toLowerCase();

  // 1. Compound Strength
  if (/(bench press|squat|deadlift|overhead press|military press|shoulder press|leg press|bent-over row|barbell row|t-bar row|hack squat|hip thrust|romanian deadlift|rdl|clean and press|snatch|thruster)/.test(n)) {
    return 'compound_strength';
  }

  // 2. Calisthenics / Bodyweight
  if (/(push-up|push up|pushup|pull-up|pull up|pullup|chin-up|chin up|chinup|dip|muscle-up|muscle up|inverted row)/.test(n) && !/(leg press)/.test(n)) {
    return 'calisthenics';
  }

  // 3. Isolation Strength
  if (/(bicep curl|hammer curl|preacher curl|concentration curl|tricep extension|pushdown|skull crusher|lateral raise|front raise|pec fly|flyes|reverse fly|face pull|leg extension|leg curl|calf raise|shrug|wrist curl)/.test(n)) {
    return 'isolation_strength';
  }

  // 4. Core & Mobility
  if (/(plank|crunch|sit-up|sit up|russian twist|leg raise|mountain climber|bicycle crunch|dead bug|hanging knee|hollow body|superman|bird dog|yoga|stretching|pilates|mobility|foam roll)/.test(n)) {
    return 'core_mobility';
  }

  // 5. Cardio / Sports
  if (cat.includes('sport') || cat.includes('cardio') || /(running|sprint|jogging|cycling|bike|swimming|football|soccer|basketball|tennis|boxing|kickboxing|rowing|rugby|badminton|squash|volleyball|hiit|skipping|jump rope)/.test(n)) {
    return 'cardio_sport';
  }

  // Category fallback
  if (cat === 'chest' || cat === 'legs' || cat === 'back' || cat === 'shoulders') {
    return 'compound_strength';
  }
  if (cat === 'arms') {
    return 'isolation_strength';
  }
  if (cat === 'core') {
    return 'core_mobility';
  }

  return 'compound_strength';
}

function calculateLoggerCalories() {
  var resultEl = document.getElementById('wl-cal-result');
  if (!resultEl) return 0;

  var input = document.getElementById('wl-search-input');
  var name = (_selectedLoggerExercise && _selectedLoggerExercise.name) || (input && input.value.trim());

  var wEl = document.getElementById('wl-weight');
  var sEl = document.getElementById('wl-sets');
  var rEl = document.getElementById('wl-reps');
  var dEl = document.getElementById('wl-duration');

  var weightStr = wEl ? wEl.value.trim() : '';
  var setsStr = sEl ? sEl.value.trim() : '';
  var repsStr = rEl ? rEl.value.trim() : '';
  var durStr = dEl ? dEl.value.trim() : '';

  // Requirement: make it 0 at the start, and until all fields are filled
  if (!name || weightStr === '' || setsStr === '' || repsStr === '' || durStr === '') {
    resultEl.innerHTML = '<i class="fa-solid fa-fire" style="color:#ff6b00;margin-right:4px;"></i> 0 kcal';
    return 0;
  }

  var sets = parseInt(setsStr, 10);
  var reps = parseInt(repsStr, 10);
  var durationMin = parseFloat(durStr);
  var weightVal = parseFloat(weightStr) || 0;

  if (isNaN(sets) || sets <= 0 || isNaN(reps) || reps <= 0 || isNaN(durationMin) || durationMin <= 0) {
    resultEl.innerHTML = '<i class="fa-solid fa-fire" style="color:#ff6b00;margin-right:4px;"></i> 0 kcal';
    return 0;
  }

  var ex = _selectedLoggerExercise;
  var bodyWeightKg = 70;
  try {
    var u = (typeof currentUser === 'function') ? currentUser() : null;
    if (u && u.profile && u.profile.weight) {
      bodyWeightKg = parseFloat(u.profile.weight) || 70;
    }
  } catch(e){}

  var isImp = (typeof getUnits === 'function') ? (getUnits() === 'imperial') : false;
  var weightUsedKg = isImp ? (weightVal / 2.2046) : weightVal;

  var workoutType = getLoggerExerciseCategory(name, ex ? ex.category : '');
  var kcal = 0;

  if (workoutType === 'compound_strength') {
    // Multi-joint heavy load: work tonnage + aerobic metabolic base
    var tonnage = sets * reps * weightUsedKg;
    var mechBurn = tonnage * 0.0075;
    var baseBurn = 5.8 * bodyWeightKg * (durationMin / 60);
    kcal = Math.max(15, Math.round(baseBurn + mechBurn));
  } else if (workoutType === 'isolation_strength') {
    // Single-joint / localized load
    var isoTonnage = sets * reps * weightUsedKg;
    var isoMechBurn = isoTonnage * 0.0035;
    var isoBaseBurn = 4.2 * bodyWeightKg * (durationMin / 60);
    kcal = Math.max(12, Math.round(isoBaseBurn + isoMechBurn));
  } else if (workoutType === 'calisthenics') {
    // Bodyweight + added weight percentage
    var isPull = /(pull|chin|muscle)/i.test(name);
    var effectiveMass = (isPull ? bodyWeightKg * 0.95 : bodyWeightKg * 0.65) + weightUsedKg;
    var caliWork = sets * reps * effectiveMass * 0.0048;
    var caliBase = 5.2 * bodyWeightKg * (durationMin / 60);
    kcal = Math.max(15, Math.round(caliBase + caliWork));
  } else if (workoutType === 'cardio_sport') {
    // Cardiovascular sport output
    var sportMet = (ex && ex.met) ? ex.met : 8.0;
    var addedWeightFactor = 1 + (weightUsedKg > 0 ? Math.min(0.35, (weightUsedKg / 5) * 0.02) : 0);
    kcal = Math.max(20, Math.round(sportMet * bodyWeightKg * (durationMin / 60) * addedWeightFactor));
  } else if (workoutType === 'core_mobility') {
    // Core & mobility stabilization
    var coreBase = 3.6 * bodyWeightKg * (durationMin / 60);
    var coreVolume = (sets * reps * 0.45) + (weightUsedKg * sets * 0.05);
    kcal = Math.max(10, Math.round(coreBase + coreVolume));
  } else {
    // General default
    var genMet = (ex && ex.met) ? ex.met : 5.5;
    var genTonnage = sets * reps * weightUsedKg * 0.004;
    var genBase = genMet * bodyWeightKg * (durationMin / 60);
    kcal = Math.max(15, Math.round(genBase + genTonnage));
  }

  resultEl.innerHTML = '<i class="fa-solid fa-fire" style="color:#ff6b00;margin-right:4px;"></i> ~' + kcal + ' kcal';
  return kcal;
}

function submitLoggedWorkout() {
  var input = document.getElementById('wl-search-input');
  var name = (_selectedLoggerExercise && _selectedLoggerExercise.name) || (input && input.value.trim());
  var ar = (typeof store !== 'undefined' && store.lang === 'ar') || (localStorage.getItem('vfit_lang') === 'ar');
  if (!name) {
    alert(ar ? 'يرجى اختيار أو كتابة اسم التمرين.' : 'Please select or enter an exercise name.');
    if (input) input.focus();
    return;
  }

  var wEl = document.getElementById('wl-weight');
  var sEl = document.getElementById('wl-sets');
  var rEl = document.getElementById('wl-reps');
  var dEl = document.getElementById('wl-duration');

  var weightVal = parseFloat(wEl && wEl.value) || 0;
  var sets = parseInt(sEl && sEl.value, 10) || 1;
  var reps = parseInt(rEl && rEl.value, 10) || 1;
  var duration = parseInt(dEl && dEl.value, 10) || 15;
  var loc = (document.getElementById('wl-location') && document.getElementById('wl-location').value) || 'Gym';
  var isImp = (typeof getUnits === 'function') ? (getUnits() === 'imperial') : false;

  var kcal = calculateLoggerCalories();
  if (kcal <= 0) {
    var bodyWeightKg = 70;
    try {
      var cu = (typeof currentUser === 'function') ? currentUser() : null;
      if (cu && cu.profile && cu.profile.weight) bodyWeightKg = parseFloat(cu.profile.weight) || 70;
    } catch(e){}
    var weightUsedKg = isImp ? (weightVal / 2.2046) : weightVal;
    kcal = Math.max(15, Math.round(5.5 * bodyWeightKg * (duration / 60) + (sets * reps * weightUsedKg * 0.005)));
  }

  var u = (typeof currentUser === 'function') ? currentUser() : null;
  if (!u) return;
  if (!Array.isArray(u.history)) u.history = [];
  if (!Array.isArray(u.sessions)) u.sessions = [];
  if (!u.tracker || typeof u.tracker !== 'object') u.tracker = {};

  var today = (typeof localDateStr === 'function') ? localDateStr() : new Date().toISOString().slice(0, 10);
  var logId = 'wl_' + Date.now();

  var logItem = {
    id: logId,
    name: name,
    sport: name,
    type: 'workout_logger',
    weightUsed: weightVal,
    weightUnit: isImp ? 'lb' : 'kg',
    sets: sets,
    reps: reps,
    duration: duration,
    calories: kcal,
    location: loc,
    date: today,
    timestamp: Date.now()
  };

  // 1. History list
  u.history.unshift(logItem);

  // 2. u.sessions for dashboard rings, today's activity, calendar & charts
  var locLabel = ar ? (loc === 'Home' ? 'المنزل' : loc === 'Outdoors' ? 'في الهواء الطلق' : 'صالة الجيم') : loc;
  var noteText = (weightVal > 0 ? (weightVal + (isImp ? ' lb' : ' kg') + ' · ') : '') + sets + '×' + reps + ' (' + locLabel + ')';
  u.sessions.push({
    id: logId,
    sport: name,
    date: today,
    duration: duration,
    calories: kcal,
    intensity: 'Moderate',
    note: noteText,
    timestamp: Date.now()
  });

  // 3. Update tracker stats and daily totals
  u.tracker.calories = (parseFloat(u.tracker.calories) || 0) + kcal;
  u.tracker.minutes = (parseFloat(u.tracker.minutes) || 0) + duration;
  u.tracker.date = today;
  u.todayCalories = (parseFloat(u.todayCalories) || 0) + kcal;
  u.todayCaloriesDate = today;

  // 4. Bump streak
  if (typeof bumpStreak === 'function') {
    bumpStreak();
  }

  // 5. Persist user data
  if (typeof saveUser === 'function' && typeof store !== 'undefined' && store.session) {
    saveUser(store.session, u);
  }

  // 6. Update UI across dashboard and tracker
  if (typeof renderHome === 'function') renderHome();
  if (typeof renderTracker === 'function') renderTracker();
  if (typeof renderChart === 'function') renderChart();
  if (typeof renderActivityRings === 'function') renderActivityRings();
  if (typeof playHomeRingsAnimation === 'function') playHomeRingsAnimation();
  if (typeof checkDailyGoalReached === 'function') checkDailyGoalReached();
  try {
    if (window.VoltaFeatures && typeof VoltaFeatures.renderStreaksTab === 'function') {
      VoltaFeatures.renderStreaksTab();
    }
  } catch(e) {}
  if (typeof syncWithCloud === 'function') syncWithCloud();

  // Toast
  if (typeof showVoltaToast === 'function') {
    showVoltaToast((ar ? 'تم تسجيل التمرين: ' : 'Workout logged: ') + name + ' (+' + kcal + ' kcal)', 'success');
  }

  // Reset inputs
  clearSelectedLoggerExercise();
  if (wEl) wEl.value = '';
  if (sEl) sEl.value = '';
  if (rEl) rEl.value = '';
  if (dEl) dEl.value = '';
  var resEl = document.getElementById('wl-cal-result');
  if (resEl) resEl.innerHTML = '<i class="fa-solid fa-fire" style="color:#ff6b00;margin-right:4px;"></i> 0 kcal';

  renderWorkoutLoggerHistory();
  setTimeout(applyTranslations, 0);
}

function renderWorkoutLogger() {
  var isImp = (typeof getUnits === 'function') ? (getUnits() === 'imperial') : false;
  var wLabel = document.getElementById('wl-weight-label');
  var ar = (typeof store !== 'undefined' && store.lang === 'ar') || (localStorage.getItem('vfit_lang') === 'ar');
  if (wLabel) {
    wLabel.textContent = ar ? ('الوزن المستخدم (' + (isImp ? 'رطل' : 'كجم') + ')') : ('Weight used (' + (isImp ? 'lb' : 'kg') + ')');
  }
  calculateLoggerCalories();
  renderWorkoutLoggerHistory();
}

function renderWorkoutLoggerHistory() {
  var listEl = document.getElementById('wl-history-list');
  var countEl = document.getElementById('wl-today-count');
  if (!listEl) return;
  var u = (typeof currentUser === 'function') ? currentUser() : null;
  var logs = (u && Array.isArray(u.history)) ? u.history.filter(function (h) { return h && (h.type === 'workout_logger' || h.weightUsed !== undefined); }) : [];
  var ar = (typeof store !== 'undefined' && store.lang === 'ar') || (localStorage.getItem('vfit_lang') === 'ar');

  if (countEl) {
    var today = (typeof localDateStr === 'function') ? localDateStr() : new Date().toISOString().slice(0, 10);
    var todayLogs = logs.filter(function (h) { return h.date === today; });
    countEl.textContent = todayLogs.length + (ar ? ' تمرين اليوم' : ' today');
  }

  if (logs.length === 0) {
    listEl.innerHTML = '<p style="color:var(--muted);text-align:center;padding:18px 0;font-size:.9rem;">' +
      (ar ? 'لا توجد تمارين مسجلة حتى الآن. اختر أو ابحث عن تمرين أعلاه وسجّله!' : 'No logged workouts yet. Search an exercise above and log your session!') +
      '</p>';
    return;
  }

  listEl.innerHTML = logs.slice(0, 15).map(function (item) {
    var weightStr = (ar ? 'وزن الجسم' : 'Bodyweight');
    if (item.weightUsed > 0) {
      var curImp = (typeof getUnits === 'function') ? (getUnits() === 'imperial') : (window.VoltaFeatures && VoltaFeatures.getUnits && VoltaFeatures.getUnits() === 'imperial');
      var itemUnit = (item.weightUnit || 'kg').toLowerCase();
      var kgVal = (itemUnit === 'lb' || itemUnit === 'lbs') ? (Number(item.weightUsed) / 2.20462) : Number(item.weightUsed);
      var showVal = curImp ? (Math.round(kgVal * 2.20462 * 10) / 10) : (Math.round(kgVal * 10) / 10);
      var showUnit = curImp ? (ar ? 'رطل' : 'lb') : (ar ? 'كجم' : 'kg');
      weightStr = showVal + ' ' + showUnit;
    }
    var safeId = item.id;
    var locLabel = ar ? (item.location === 'Home' ? 'المنزل' : item.location === 'Outdoors' ? 'في الهواء الطلق' : 'صالة الجيم') : (item.location || 'Gym');
    return '<div class="wl-log-item">' +
      '<div style="display:flex;align-items:center;gap:12px;">' +
        '<div style="width:38px;height:38px;border-radius:10px;background:rgba(255,107,0,0.12);color:#ff6b00;display:flex;align-items:center;justify-content:center;font-size:1.1rem;flex-shrink:0;">' +
          '<i class="fa-solid fa-dumbbell"></i>' +
        '</div>' +
        '<div>' +
          '<b style="font-size:.95rem;color:var(--text);display:block;">' + item.name + '</b>' +
          '<small style="color:var(--muted);font-weight:600;">' + weightStr + ' · ' + (item.sets || 3) + '×' + (item.reps || 10) + ' · ' + (item.duration || 30) + ' min (' + locLabel + ')</small>' +
        '</div>' +
      '</div>' +
      '<div style="display:flex;align-items:center;gap:10px;">' +
        '<span style="display:inline-flex;align-items:center;gap:4px;font-size:1rem;font-weight:800;color:#ff6b00;font-family:\'Barlow Condensed\',sans-serif;"><i class="fa-solid fa-fire" style="color:#ff6b00;"></i> ' + (item.calories || 0) + ' kcal</span>' +
        '<button type="button" class="btn ghost small" onclick="deleteLoggedWorkout(\'' + safeId + '\')" style="color:var(--red);padding:6px 9px;min-height:0;border-radius:8px;"><i class="fa-solid fa-trash"></i></button>' +
      '</div>' +
    '</div>';
  }).join('');
}

function deleteLoggedWorkout(id) {
  var u = (typeof currentUser === 'function') ? currentUser() : null;
  if (!u) return;
  if (Array.isArray(u.history)) {
    var idx = u.history.findIndex(function (x) { return x && x.id === id; });
    if (idx >= 0) u.history.splice(idx, 1);
  }
  if (Array.isArray(u.sessions)) {
    var sIdx = u.sessions.findIndex(function (x) { return x && x.id === id; });
    if (sIdx >= 0) u.sessions.splice(sIdx, 1);
  }
  if (typeof saveUser === 'function' && typeof store !== 'undefined' && store.session) {
    saveUser(store.session, u);
  }
  if (typeof renderHome === 'function') renderHome();
  if (typeof renderTracker === 'function') renderTracker();
  renderWorkoutLoggerHistory();
}


var _workoutImagesPreloaded = false;
function forceLoadAllWorkoutImages() {
  if (_workoutImagesPreloaded) return;
  _workoutImagesPreloaded = true;
  try {
    if (typeof WORKOUT_IMG_LIB === 'undefined') return;
    var keys = Object.keys(WORKOUT_IMG_LIB);
    var idx = 0;
    function preloadBatch() {
      var batchEnd = Math.min(keys.length, idx + 8);
      for (; idx < batchEnd; idx++) {
        var k = keys[idx];
        var base = (typeof workoutImg === 'function') ? workoutImg(k) : '';
        var se = (typeof workoutSEImg === 'function' && base) ? workoutSEImg(base) : '';
        if (se) { var i1 = new Image(); i1.src = se; }
        if (base) { var i2 = new Image(); i2.src = base; }
      }
      if (idx < keys.length) setTimeout(preloadBatch, 60);
    }
    preloadBatch();
  } catch (e) {}
}
window.forceLoadAllWorkoutImages = forceLoadAllWorkoutImages;
if (typeof window !== 'undefined') {
  window.addEventListener('load', function () { setTimeout(forceLoadAllWorkoutImages, 1800); });
}
