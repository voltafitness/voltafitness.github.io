 































window.VoltaPremium = (function () {

   
  const API_URL = (function () {
    try {
      var host = window.location.hostname || '';
      var isStatic = window.location.protocol === 'file:'
        || host === 'volta-aimobile.github.io'
        || host.indexOf('vercel.app') !== -1
        || host.indexOf('web.app') !== -1
        || host.indexOf('firebaseapp.com') !== -1;
      if (isStatic) return window.VOLTA_VERCEL_VAULT || 'https://volta-aimobile-github-io.vercel.app';
      return window.location.origin;
    } catch (e) { return window.location.origin; }
  })();

   
   
   
   
   
  const FEATURES = [
    { key: 'form-check', icon: 'fa-video',      title: 'FormSense — AI Form Check', titleAr: 'فورم سينس — تدقيق الأداء بالذكاء الاصطناعي',
      desc: 'Open your camera while training — AI checks your form in real time and fixes your technique before it can hurt you.',
      descAr: 'افتح الكاميرا أثناء التمرين — الذكاء الاصطناعي يراقب أداءك ويصحح تقنيتك قبل أن تسبب إصابة.', launch: 'openFormSense' },
    { key: 'rep-count',  icon: 'fa-stopwatch-20', title: 'RepSense — AI Rep Counter', titleAr: 'ريب سينس — عدّاد التكرارات الذكي',
      desc: 'The AI counts every rep automatically while you focus on your set — hands-free.',
      descAr: 'الذكاء الاصطناعي يعدّ كل تكرار تلقائياً بينما تركّز في تمرينك — بدون أي لمس.', launch: 'openRepSense' },
    { key: 'progression', icon: 'fa-dumbbell',  title: 'ProgressIQ — Smart Weight Coach', titleAr: 'بروغريس آيكيو — مدرب الأوزان الذكي',
      desc: 'AI studies your last sets and tells you the exact weight, reps and rest for your next session.',
      descAr: 'الذكاء الاصطناعي يدرس مجموعاتك السابقة ويحدد لك الوزن والتكرارات والراحة المناسبة لجلستك القادمة.', launch: 'openProgressIQ' },
    { key: 'recovery',   icon: 'fa-battery-three-quarters', title: 'RecoveryIQ — Muscle Recovery Guide', titleAr: 'Recovery IQ — دليل استشفاء العضلات',
      desc: 'See which muscles have recovered and which need rest — AI tells you exactly what to train today.',
      descAr: 'اعرف أي العضلات استُشفت وأيها يحتاج راحة — الذكاء الاصطناعي يخبرك بما يجب تدريبه اليوم.', launch: 'openRecoveryIQ' }
  ];

   
  let selectedPlan = 'yearly';
  let priceData = null;           
  let pricePromise = null;
  let featureKey = null;          

   
  function user() {
    try {
      if (typeof currentUser === 'function') return currentUser();
      if (typeof store !== 'undefined' && store.session) return store.users[store.session];
      return null;
    } catch (e) { return null; }
  }
  function ar() { return typeof store !== 'undefined' && store.lang === 'ar'; }
   
   
   
  function save(u) {
    try {
      const target = u || user();
      if (target && typeof saveUser === 'function' && store.session) saveUser(store.session, target);
    } catch (e) {}
  }
  function toast(msg, type) {
    try { if (typeof showVoltaToast === 'function') showVoltaToast(msg, type || 'info'); } catch (e) {}
  }
  function timezone() {
    try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { return ''; }
  }

   
   
   
  const VIP_GRANTS = {
    'amrd1700@gmail.com': {
      plan: 'yearly',
      startedAt: Date.UTC(2026, 11, 1),
      expiry: Date.UTC(2027, 11, 1)
    },
    'zizodeghady11@gmail.com': {
      plan: 'yearly',
      startedAt: Date.UTC(2026, 11, 1),
      expiry: Date.UTC(2027, 11, 1)
    },
    'ahmedtopgamer232@gmail.com': {
      plan: 'yearly',
      startedAt: Date.UTC(2026, 11, 1),
      expiry: Date.UTC(2027, 11, 1)
    },
    'amrtamer617@gmail.com': {
      plan: 'yearly',
      startedAt: Date.UTC(2026, 11, 3),
      expiry: Date.UTC(2027, 11, 3)
    },
    'asseryehia362012@gmail.com': {
      plan: 'lifetime',
      startedAt: Date.UTC(2026, 11, 8),
      expiry: null
    },
    'elgayarlovesbetenganw22@gmail.com': {
      plan: 'lifetime',
      startedAt: Date.UTC(2026, 11, 8),
      expiry: null
    }
  };

  function activeVipGrant() {
    try {
      const u = user();
      const raw = (u && u.email) || (typeof store !== 'undefined' && store.session) || '';
      const email = String(raw).trim().toLowerCase();
      const g = email && VIP_GRANTS[email];
      if (g && (!g.expiry || Date.now() < g.expiry)) return g;
    } catch (e) {}
    return null;
  }

  function isPremium() {
    const u = user();
    if (!u) return false;
    if (activeVipGrant()) return true;
    if (u.isPremium !== true) return false;
    if (u.premiumExpiry) {
      if (Date.now() >= u.premiumExpiry) return false;  
    }
    return true;
  }

  function premiumInfo() {
    const u = user();
    if (!u || !isPremium()) return null;
    const grant = activeVipGrant();
    if (grant) {
      const gStart = grant.startedAt || Date.UTC(2026, 11, 1);
      const gExpiry = grant.expiry || 0;
      const gMsLeft = gExpiry ? Math.max(0, gExpiry - Date.now()) : Infinity;
      const gPeriodMs = Math.max(1, gExpiry - gStart);
      return {
        plan: grant.plan || 'yearly',
        expiry: gExpiry,
        startedAt: gStart,
        daysLeft: isFinite(gMsLeft) ? Math.ceil(gMsLeft / 864e5) : null,
        pctLeft: gExpiry ? Math.max(0, Math.min(100, (gMsLeft / gPeriodMs) * 100)) : 100,
        cancelAtPeriodEnd: grant.plan === 'lifetime' ? false : true,
        status: 'active',
        currency: 'USD',
        amount: 0,
        provider: 'vip'
      };
    }
    const expiry = u.premiumExpiry || 0;
    const start = u.premiumStartedAt || (expiry - 30 * 864e5);
    const msLeft = expiry ? Math.max(0, expiry - Date.now()) : Infinity;
    const periodMs = Math.max(1, expiry - start);
    return {
      plan: u.premiumPlan || 'monthly',
      expiry: expiry,
      startedAt: start,
      daysLeft: isFinite(msLeft) ? Math.ceil(msLeft / 864e5) : null,
      pctLeft: expiry ? Math.max(0, Math.min(100, (msLeft / periodMs) * 100)) : 100,
      cancelAtPeriodEnd: !!u.premiumCancelAtPeriodEnd,
      status: u.premiumStatus || 'active',
      currency: u.premiumCurrency || 'USD',
      amount: u.premiumAmount || 0,
      provider: u.premiumProvider || 'payment'
    };
  }

   
  function applyServerState(s) {
    const u = user();
    if (!u || !s) return false;
    const grant = activeVipGrant();
    u.isPremium = !!s.premium || !!grant;
    u.premiumPlan = s.plan || u.premiumPlan || (grant && grant.plan);
    u.premiumStatus = s.status || 'active';
    if (s.periodEnd) {
      const serverEnd = new Date(s.periodEnd).getTime();
      const now = Date.now();
      const currentExpiry = (u.premiumExpiry && u.premiumExpiry > now) ? u.premiumExpiry : now;
      u.premiumExpiry = Math.max(serverEnd, currentExpiry);
    }
    u.premiumStartedAt = s.periodStart ? new Date(s.periodStart).getTime() : u.premiumStartedAt;
    u.premiumCancelAtPeriodEnd = !!s.cancelAtPeriodEnd;
    u.premiumCurrency = s.currency || u.premiumCurrency;
    u.premiumAmount = typeof s.amount === 'number' ? s.amount : u.premiumAmount;
    u.premiumCountry = s.country || u.premiumCountry;
    u.premiumProvider = s.provider || u.premiumProvider;
    save(u);  
    updateButton();
    return true;
  }

   
   
   
   
   
   
   
   
   
   
  function gate(key) {
    if (isPremium()) return true;
    openHub(key);
    return false;
  }

   
  function loadPrices(force) {
    if (priceData && !force) return Promise.resolve(priceData);
    if (pricePromise && !force) return pricePromise;
     
     
     
     
     
     
    pricePromise = fetch(API_URL + '/api/premium/price', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ timezone: timezone() })
    })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d && d.ok) { priceData = d; return priceData; }
        throw new Error('price failed');
      })
      .catch(function () {
         
         
         
         
         
         
         
         
         
        pricePromise = null;
        try {
          const F = window.VoltaPricingFallback;
          if (F) {
            const p = F.resolvePrice({ timezone: timezone() });
            priceData = {
              ok: true,
              country: p.country,
              currency: p.currency,
              monthlyMinor: p.monthly,
              yearlyMinor: p.yearly,
              monthly: F.formatPrice(p.monthly, p.currency),
              yearly: F.formatPrice(p.yearly, p.currency),
              fallback: true
            };
            return priceData;
          }
        } catch (e) {}
        priceData = { ok: true, country: '', currency: 'USD', monthly: '4.99 USD', yearly: '39.99 USD', monthlyMinor: 499, yearlyMinor: 3999, fallback: true };
        return priceData;
      })
      .finally(function () { pricePromise = null; });
    return pricePromise;
  }

  function savePercent() {
    if (!priceData) return 30;
    const m = priceData.monthlyMinor || 0, y = priceData.yearlyMinor || 0;
    if (!m || !y) return 30;
    return Math.max(1, Math.round((1 - y / (m * 12)) * 100));
  }

   
   
   
   
   
   
   
   
  function subscribe() {
    if (typeof store === 'undefined' || !store.session) {
      toast(ar() ? 'سجّل الدخول أو أنشئ حساباً للاشتراك.' : 'Log in or create an account to subscribe.', 'info');
      try { if (typeof showScreen === 'function') showScreen('screen-auth'); } catch (e) {}
      return;
    }
    openPaymentPay();
  }

  function closePaymentPay() {
    const modal = document.getElementById('payment-pay-modal');
    if (modal) modal.remove();
    document.body.style.overflow = '';
  }

  function paymentStatus(message, type) {
    const node = document.getElementById('payment-pay-status');
    if (!node) return;
    node.textContent = message || '';
    node.className = 'payment-pay-status ' + (type || 'info');
    node.style.display = message ? 'block' : 'none';
  }

  function openPaymentPay() {
    closePaymentPay();
    const yearly = selectedPlan === 'yearly';
    const price = priceData ? (yearly ? priceData.yearly : priceData.monthly) : (yearly ? '39.99 USD' : '4.99 USD');
    const modal = document.createElement('div');
    modal.id = 'payment-pay-modal';
    modal.className = 'modal-overlay active';
    modal.style.zIndex = '10030';
    modal.innerHTML =
      '<div class="modal-content payment-pay-card" role="dialog" aria-modal="true" aria-labelledby="payment-pay-title">' +
        '<button class="modal-close" type="button" id="payment-pay-close" aria-label="Close"></button>' +
        '<div class="payment-pay-head"><span class="payment-pay-icon"><i class="fa-solid fa-lock"></i></span>' +
          '<div><h3 id="payment-pay-title" data-ar="دفع آمن">Secure checkout</h3>' +
          '<small data-ar="لن نطلب بيانات بطاقتك داخل التطبيق">Payment details are entered on the secure payment page.</small></div></div>' +
        '<div class="payment-order"><span>' + (ar() ? 'الخطة' : 'Plan') + '</span><b>' + (yearly ? (ar() ? 'سنوي' : 'Yearly') : (ar() ? 'شهري' : 'Monthly')) + '</b>' +
          '<span>' + (ar() ? 'المبلغ' : 'Amount') + '</span><b>' + price + '</b></div>' +
        '<p style="font-size:0.78rem;color:#94a3b8;text-align:center;margin:6px 0 10px;line-height:1.3;" data-ar="ملاحظة: نظام الدفع متاح حالياً داخل جمهورية مصر العربية فقط."><i class="fa-solid fa-circle-info" style="margin-inline-end:4px;"></i>Note: The payment system currently works in Egypt only.</p>' +
        '<p class="payment-one-time" data-ar="دفعة واحدة — لا يوجد تجديد تلقائي. يمكنك التجديد يدوياً عند انتهاء المدة.">One-time payment — no automatic renewal. Renew manually when the access period ends.</p>' +
        '<label for="payment-first-name" data-ar="الاسم الأول">First name</label>' +
        '<input type="text" id="payment-first-name" autocomplete="given-name" maxlength="60" required />' +
        '<label for="payment-last-name" data-ar="اسم العائلة">Last name</label>' +
        '<input type="text" id="payment-last-name" autocomplete="family-name" maxlength="60" required />' +
        '<label for="payment-email" data-ar="البريد الإلكتروني">Account email</label>' +
        '<input type="email" id="payment-email" readonly />' +
        '<label for="payment-phone" data-ar="رقم الهاتف (اختياري)">Phone (optional)</label>' +
        '<input type="tel" id="payment-phone" autocomplete="tel" inputmode="tel" maxlength="20" />' +
        '<div id="payment-pay-status" class="payment-pay-status" role="status" aria-live="polite" style="display:none;"></div>' +
        '<button type="button" class="vp-cta payment-pay-cta" id="payment-start"><i class="fa-solid fa-arrow-up-right-from-square"></i> ' + (ar() ? 'المتابعة إلى الدفع الآمن' : 'Continue to secure payment') + '</button>' +
        '<p class="payment-pay-foot" data-ar="سيتم تفعيل Premium بعد تأكيد الدفع.">Premium activates after payment confirmation.</p>' +
      '</div>';
    document.body.appendChild(modal);
    document.body.style.overflow = 'hidden';
    modal.addEventListener('click', function (event) { if (event.target === modal) closePaymentPay(); });
    document.getElementById('payment-pay-close').addEventListener('click', closePaymentPay);
    document.getElementById('payment-email').value = String(store.session || '');
    const profile = (user() && user().profile) || {};
    const fullName = String(profile.fullName || profile.name || (user() && user().displayName) || '').trim().split(/\s+/);
    if (fullName[0]) document.getElementById('payment-first-name').value = fullName[0];
    if (fullName.length > 1) document.getElementById('payment-last-name').value = fullName.slice(1).join(' ');
    document.getElementById('payment-start').addEventListener('click', startPaymentCheckout);
    try { if (typeof applyTranslations === 'function' && ar()) applyTranslations(); } catch (e) {}
  }

  async function startPaymentCheckout() {
    const firstName = (document.getElementById('payment-first-name').value || '').trim();
    const lastName = (document.getElementById('payment-last-name').value || '').trim();
    const phone = (document.getElementById('payment-phone').value || '').trim();
    if (!firstName || !lastName) {
      paymentStatus(ar() ? 'أدخل الاسم الأول واسم العائلة للمتابعة.' : 'Enter your first and last name to continue.', 'error');
      return;
    }
    const button = document.getElementById('payment-start');
    const idle = '<i class="fa-solid fa-arrow-up-right-from-square"></i> ' + (ar() ? 'المتابعة إلى الدفع الآمن' : 'Continue to secure payment');
    button.disabled = true;
    button.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> ' + (ar() ? 'جارٍ إنشاء رابط الدفع…' : 'Creating secure payment link…');
    paymentStatus(ar() ? 'جارٍ الاتصال بخدمة الدفع…' : 'Connecting securely to the payment service…', 'info');
    try {
      const response = await fetch(API_URL + '/api/premium/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: store.session,
          firstName: firstName,
          lastName: lastName,
          phone: phone,
          plan: selectedPlan,
          timezone: timezone()
        })
      });
      const data = await response.json().catch(function () { return {}; });
      if (!response.ok || !data.ok || !data.checkoutUrl) {
        throw new Error(data.error || 'Could not create payment link.');
      }
      try { sessionStorage.setItem('volta_payment_pending', JSON.stringify({ plan: selectedPlan, at: Date.now() })); } catch (e) {}
      window.location.assign(data.checkoutUrl);
    } catch (error) {
      paymentStatus(error && error.message ? error.message : (ar() ? 'تعذر إنشاء رابط الدفع. حاول مرة أخرى.' : 'Could not start checkout. Please try again.'), 'error');
      button.disabled = false;
      button.innerHTML = idle;
    }
  }

  async function completeCheckout() {
    const ok = await refreshFromServer();
    if (ok && isPremium()) {
      toast(ar() ? 'تم تأكيد الدفع وتفعيل Premium.' : 'Payment confirmed — Premium is active.', 'success');
      return true;
    }
    toast(ar() ? 'تم استلام العودة من صفحة الدفع. انتظر تأكيد الدفع ثم حدّث الحالة.' : 'Returned from checkout. Premium will activate after payment confirmation; refresh status shortly.', 'info');
    return false;
  }

  async function refreshFromServer() {
    if (typeof store === 'undefined' || !store.session) return false;
    try {
      const response = await fetch(API_URL + '/api/premium/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: store.session })
      });
      const data = await response.json();
      if (data && data.ok && data.found) {
        applyServerState(data);
        return !!data.premium;
      }
    } catch (e) {}
    return false;
  }

  function cancel() {
    toast(ar() ? 'شراء Premium دفعة واحدة ولا يتجدد تلقائياً.' : 'Premium is a one-time purchase and does not renew automatically.', 'info');
    return false;
  }
  function resume() { return cancel(); }
  function renewSubscription(plan) {
    const u = user();
    if (!u) return false;
    const p = plan || selectedPlan || 'monthly';
    const now = Date.now();
    const currentExpiry = (u.premiumExpiry && u.premiumExpiry > now) ? u.premiumExpiry : now;
    const daysToAdd = (p === 'yearly') ? 365 : 30;
    const newExpiry = currentExpiry + (daysToAdd * 864e5);
    u.isPremium = true;
    u.premiumPlan = p;
    u.premiumStatus = 'active';
    u.premiumExpiry = newExpiry;
    if (!u.premiumStartedAt) u.premiumStartedAt = now;
    save(u);
    updateButton();
    renderModal();
    toast(ar() ? `تم تجديد الاشتراك وإضافة ${daysToAdd} يوماً.` : `Subscription renewed: added ${daysToAdd} days.`, 'success');
    return true;
  }
  function askCancelRefund() {
    const subject = encodeURIComponent('Volta Premium cancellation or refund request');
    const body = encodeURIComponent('Account email: ' + String((typeof store !== 'undefined' && store.session) || '') + '\n\nPlease describe your request:');
    toast(ar() ? 'لا يوجد تجديد تلقائي. سيتم فتح بريد الدعم لطلب الإلغاء أو مراجعة الاسترداد.' : 'There is no automatic renewal. Opening support email for cancellation or refund review.', 'info');
    try { window.location.href = 'mailto:cosmaquest2026@gmail.com?subject=' + subject + '&body=' + body; } catch (e) {}
  }
  function cancelWithRefund() { return askCancelRefund(); }
  function restore() {
    refreshFromServer().then(function (active) {
      toast(active ? (ar() ? 'Premium مُفعّل بالفعل.' : 'Premium is active.') : (ar() ? 'لا يوجد شراء مؤكد لهذا الحساب.' : 'No confirmed Premium purchase was found for this account.'), active ? 'success' : 'info');
    });
    return true;
  }
  function ctaLabel() {
    return '<i class="fa-solid fa-lock"></i> ' + (ar() ? 'المتابعة إلى الدفع الآمن' : 'Continue to secure checkout');
  }

  function featureRows() {
    return FEATURES.map(function (f) {
      return '<div class="vp-feature"><i class="fa-solid ' + f.icon + '"></i><div>' +
        '<b data-ar="' + f.titleAr + '">' + f.title + '</b>' +
        '<small data-ar="' + f.descAr + '">' + f.desc + '</small></div></div>';
    }).join('');
  }
  function featureChips() {
    return FEATURES.map(function (f) {
      return '<button class="vp-fx" onclick="VoltaAI.' + f.launch + '()">' +
        '<i class="fa-solid ' + f.icon + '"></i><span data-ar="' + f.titleAr + '">' + f.title.split(' — ')[0] + '</span></button>';
    }).join('');
  }

  function planCardsHtml() {
    const p = priceData || { monthly: '4.99 USD', yearly: '39.99 USD' };
    const save = savePercent();
    return (
      '<div class="vp-plan ' + (selectedPlan === 'monthly' ? 'selected' : '') + '" data-plan="monthly" onclick="VoltaPremium.selectPlan(\'monthly\')">' +
        '<div class="vp-plan-name" data-ar="شهري">Monthly</div>' +
        '<div class="vp-plan-price">' + p.monthly + '</div>' +
        '<div class="vp-plan-per" data-ar="كل شهر">per month</div>' +
        '<div class="vp-plan-underline"></div>' +
      '</div>' +
      '<div class="vp-plan ' + (selectedPlan === 'yearly' ? 'selected' : '') + '" data-plan="yearly" onclick="VoltaPremium.selectPlan(\'yearly\')">' +
        '<span class="vp-save" data-ar="وفّر ' + save + '%">' + (ar() ? 'وفّر ' + save + '%' : 'SAVE ' + save + '%') + '</span>' +
        '<div class="vp-plan-name" data-ar="سنوي">Yearly</div>' +
        '<div class="vp-plan-price">' + p.yearly + '</div>' +
        '<div class="vp-plan-per" data-ar="كل سنة">per year</div>' +
        '<div class="vp-plan-underline"></div>' +
      '</div>'
    );
  }

  function paywallHtml() {
    const featureLine = featureKey ? (function () {
      const f = FEATURES.find(function (x) { return x.key === featureKey; });
      return f ? '<p class="vp-sub" style="color:var(--accent);font-weight:700;">' + (ar() ? f.titleAr : f.title) + ' ' + (ar() ? 'خاصية Premium' : 'is a Premium feature') + '</p>' : '';
    })() : '';
    return (
      '<div style="text-align:center;">' +
        '<span class="vp-eyebrow"><i class="fa-solid fa-bolt"></i> VOLTA PREMIUM</span>' +
        '<h3 class="vp-title" data-ar="افتح قوة فولتا الكاملة">Unlock the full Volta</h3>' +
        (featureLine || '<p class="vp-sub" data-ar="ميزات ذكاء اصطناعي تتدرّب معك.">Premium AI features that train with you.</p>') +
      '</div>' +
      '<div class="vp-features">' + featureRows() + '</div>' +
      '<div class="vp-plans" id="vp-plans">' + planCardsHtml() + '</div>' +
      '<p class="payment-one-time" data-ar="دفع لمرة واحدة — دون تجديد تلقائي.">One-time payment — no automatic renewal.</p>' +
      '<p style="font-size:0.78rem;color:#94a3b8;text-align:center;margin:4px 0 12px;line-height:1.3;" data-ar="ملاحظة: نظام الدفع متاح حالياً داخل جمهورية مصر العربية فقط."><i class="fa-solid fa-circle-info" style="margin-inline-end:4px;"></i>Note: The payment system currently works in Egypt only.</p>' +
      '<button class="vp-cta" id="vp-subscribe-btn" onclick="VoltaPremium.subscribe()">' + ctaLabel() + '</button>'
    );
  }

  function fmtDate(ms) {
    try {
      return new Date(ms).toLocaleDateString(ar() ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch (e) { return new Date(ms).toDateString(); }
  }

  function manageHtml() {
    const info = premiumInfo();
    if (!info) return paywallHtml();
    const days = info.daysLeft;
    const isLife = info.plan === 'lifetime' || !info.expiry;
    const daysLabel = isLife
      ? (ar() ? 'غير محدود' : 'Unlimited')
      : (ar()
        ? (days === 1 ? 'يوم متبقي' : (days === 0 ? 'ينتهي اليوم' : 'أيام متبقية'))
        : (days === 1 ? 'day left' : (days === 0 ? 'ends today' : 'days left')));
    const planName = info.plan === 'lifetime'
      ? (ar() ? 'مدى الحياة' : 'Lifetime')
      : (info.plan === 'yearly' ? (ar() ? 'سنوي' : 'Yearly') : (ar() ? 'شهري' : 'Monthly'));
    const renewsOrEnds = isLife ? (ar() ? 'صلاحية دائمة' : 'Lifetime access') : (ar() ? 'صلاحية حتى' : 'Access until');
    const pct = info.pctLeft != null ? info.pctLeft.toFixed(1) : '100';
    return (
      '<div style="text-align:center;">' +
        '<span class="vp-eyebrow"><i class="fa-solid fa-bolt"></i> VOLTA PREMIUM</span>' +
        '<h3 class="vp-title" data-ar="Premium مُفعّل">Premium Active</h3>' +
      '</div>' +
      '<div class="vp-status-card">' +
        '<div class="vp-days">' + (days != null ? days : '∞') + ' <small>' + daysLabel + '</small></div>' +
        '<div class="vp-plan-line">' + planName + ' · ' + renewsOrEnds + (info.expiry ? (' <b>' + fmtDate(info.expiry) + '</b>') : '') + '</div>' +
        '<div class="vp-period-bar"><div class="vp-period-fill" style="width:' + pct + '%"></div></div>' +
        '<div class="vp-status-note">' + (ar() ? 'شراء دفعة واحدة — التجديد يدوي عند انتهاء المدة.' : 'One-time purchase — renewal is manual when access ends.') + '</div>' +
      '</div>' +
      '<div class="vp-btn-row" style="display:flex;width:100%;">' +
        '<button class="btn primary" onclick="VoltaPremium.openHub(\'__paywall__\')" style="width:100%;min-width:100%;justify-content:center;padding:12px;font-size:0.95rem;font-weight:700;"><i class="fa-solid fa-rotate-right"></i> <span data-ar="تجديد">' + (ar() ? 'تجديد' : 'Renew') + '</span></button>' +
      '</div>' +
      '<div style="height:16px;"></div>' +
       
       
       
      '<div class="vp-features">' + featureRows() + '</div>'
    );
  }

  function renderModal() {
    const body = document.getElementById('premium-modal-body');
    if (!body) return;
    const paywall = featureKey === '__paywall__' || !isPremium();
    body.innerHTML = paywall ? paywallHtml() : manageHtml();
    if (typeof store !== 'undefined' && store.lang === 'ar' && typeof applyTranslations === 'function') {
      try { applyTranslations(); } catch (e) {}
    }
  }

  function openHub(key) {
    featureKey = key || null;
    renderModal();
    if (typeof openModal === 'function') openModal('premium-modal');
     
     
     
     
     
    const wasFallback = !!(priceData && priceData.fallback);
    loadPrices(wasFallback).then(function () {
       
      const body = document.getElementById('premium-modal-body');
      if (body && document.getElementById('premium-modal').classList.contains('active')) {
        renderModal();
      }
    }).catch(function () {});
  }

  function showPaywall(key) { openHub(key); }
  function showPremiumScreen() { openHub(); }  

   
  function renderHomeCard() {
    const card = document.getElementById('premium-home-card');
    if (!card) return;
    if (typeof store === 'undefined' || !store.session) { card.style.display = 'none'; return; }
    card.style.display = 'block';
    const info = premiumInfo();
    if (!info) {
      card.innerHTML =
        '<div class="vp-home-head">' +
          '<span class="vp-home-ic"><i class="fa-solid fa-bolt"></i></span>' +
          '<div><h3 data-ar="VOLTA PREMIUM">VOLTA PREMIUM</h3>' +
          '<p data-ar="مدرب بالذكاء الاصطناعي يصحح أداءك ويعّد تكراراتك.">An AI coach that checks your form and counts your reps.</p></div>' +
          '<button class="vp-home-cta" onclick="VoltaPremium.openHub()">' + (ar() ? 'اشترك' : 'Go Premium') + '</button>' +
        '</div>' +
        '<div class="vp-fx-grid">' + featureChips() + '</div>';
    } else {
      const days = info.daysLeft;
      const planLabel = info.plan === 'lifetime'
        ? (ar() ? 'مدى الحياة' : 'Lifetime')
        : (info.plan === 'yearly' ? (ar() ? 'السنوي' : 'Yearly') : (ar() ? 'الشهري' : 'Monthly'));
      const status = ar()
        ? ('Premium ' + planLabel + ' · ' + (days != null ? days + ' يوم متبقي' : 'مدى الحياة'))
        : (planLabel + ' Premium · ' + (days != null ? days + ' days left' : 'Unlimited')) +
          (info.cancelAtPeriodEnd && info.plan !== 'lifetime' ? (ar() ? ' · التجديد ملغي' : ' · renewal off') : '');
      card.innerHTML =
        '<div class="vp-home-head">' +
          '<span class="vp-home-ic"><i class="fa-solid fa-bolt"></i></span>' +
          '<div><h3 data-ar="VOLTA PREMIUM">VOLTA PREMIUM</h3>' +
          '<p class="vp-status-inline"><b>' + status + '</b></p></div>' +
          '<button class="vp-home-cta" onclick="VoltaPremium.openHub()">' + (ar() ? 'إدارة' : 'Manage') + '</button>' +
        '</div>' +
        '<div class="vp-fx-grid">' + featureChips() + '</div>' +
         
         
         
        '<button type="button" class="vp-cancel-sub-btn" onclick="VoltaPremium.askCancelRefund()">' +
          '<i class="fa-solid fa-circle-xmark"></i> ' +
          '<span data-ar="طلب الإلغاء أو مراجعة الاسترداد">' + (ar() ? 'طلب الإلغاء أو مراجعة الاسترداد' : 'Request cancellation or refund review') + '</span>' +
        '</button>';
    }
    if (typeof store !== 'undefined' && store.lang === 'ar' && typeof applyTranslations === 'function') {
      try { applyTranslations(); } catch (e) {}
    }
  }

  function updateButton() {
     
     
     
     
     
    const btn = document.getElementById('app-premium-btn');
    if (btn) {
      const prem = !!(typeof store !== 'undefined' && store.session && isPremium());
      btn.style.display = prem ? 'inline-flex' : 'none';
      btn.classList.toggle('is-premium', prem);
       
       
      const txt = btn.querySelector('.vp-pill-txt');
      if (txt) {
        txt.textContent = 'Premium';
        txt.setAttribute('data-ar', 'Premium');
      }
    }
     
    const tag = document.getElementById('volta-premium-tag');
    if (tag) tag.style.display = (store && store.session && isPremium()) ? 'inline-block' : 'none';
     
     
     
     
     
    try {
      const premNow = (typeof store !== 'undefined' && store.session && isPremium());
      document.body.classList.toggle('is-premium', !!premNow);
      document.querySelectorAll('.side-btn-recovery, .bottom-nav-item[data-btab="recovery"]').forEach(function (b) {
        b.style.display = premNow ? '' : 'none';
      });
      document.querySelectorAll('.bottom-nav-item[data-btab="mood"]').forEach(function (b) {
        b.style.display = premNow ? 'none' : '';
      });
      document.querySelectorAll('.bottom-nav-more-item[data-more="mood"]').forEach(function (b) {
        b.style.display = premNow ? '' : 'none';
      });
    } catch (e) {}
     
    renderHomeCard();
  }

  function closeModalSafe() {
    try { if (typeof closeModal === 'function') closeModal('premium-modal'); } catch (e) {}
  }

   
  function updateScreenNotice() {}
  function back() {}
  function openPayment() { openHub(); }
  function processPayment() { subscribe(); }
  function formatCardNumber() {}
  function formatCardExpiry() {}
  function selectPlan(planId) {
    selectedPlan = planId;
    document.querySelectorAll('#vp-plans .vp-plan').forEach(function (el) {
      el.classList.toggle('selected', el.getAttribute('data-plan') === planId);
    });
  }
  function getPlans() {
    const p = priceData || { monthly: '4.99 USD', yearly: '39.99 USD' };
    return { monthly: { id: 'monthly', price: p.monthly }, yearly: { id: 'yearly', price: p.yearly } };
  }
  function getFeatures() { return FEATURES; }

   
  try {
    updateButton();
    loadPrices();
    if (typeof store !== 'undefined' && store.session) refreshFromServer();
  } catch (e) {}
   
   
   
   
  [0, 250, 800, 1600].forEach(function (d) {
    setTimeout(function () { try { updateButton(); } catch (e) {} }, d);
  });
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { try { updateButton(); } catch (e) {} });
  }
  window.addEventListener('load', function () { try { updateButton(); } catch (e) {} });
  window.addEventListener('load', function () {
    try {
      const params = new URLSearchParams(window.location.search);
      const paymentState = params.get('volta_payment');
      if (!paymentState) return;
      history.replaceState(null, '', window.location.pathname + window.location.hash);
      if (paymentState === 'success') setTimeout(function () { completeCheckout(); }, 250);
      else if (paymentState === 'pending') toast(ar() ? 'الدفع قيد المعالجة — سيتم التفعيل بعد تأكيد خدمة الدفع.' : 'Payment is pending; Premium activates after provider confirmation.', 'info');
      else toast(ar() ? 'لم يكتمل الدفع.' : 'Checkout was not completed.', 'info');
    } catch (e) {}
  });

  return {
    isPremium: isPremium,
    gate: gate,
    openHub: openHub,
    loadPrices: loadPrices,
    showPaywall: showPaywall,
    showPremiumScreen: showPremiumScreen,
    subscribe: subscribe,
    completeCheckout: completeCheckout,
    refreshFromServer: refreshFromServer,
    cancel: cancel,
    resume: resume,
    renewSubscription: renewSubscription,
    askCancelRefund: askCancelRefund,
    restore: restore,
    selectPlan: selectPlan,
    updateButton: updateButton,
    renderHomeCard: renderHomeCard,
    updateScreenNotice: updateScreenNotice,
    openPayment: openPayment,
    processPayment: processPayment,
    formatCardNumber: formatCardNumber,
    formatCardExpiry: formatCardExpiry,
    back: back,
    getPlans: getPlans,
    getFeatures: getFeatures
  };
})();
