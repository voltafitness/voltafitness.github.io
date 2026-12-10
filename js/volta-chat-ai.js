window.VoltaChatAI = (function () {
  'use strict';

  var state = { open: false, processing: false, history: [], queue: [], status: 'idle' };
  var CHAT_API_ORIGIN = window.VOLTA_CHAT_API_ORIGIN || 'https://voltaapp-bepmbwpe.manus.space';
  function resolveChatUrl() {
    if (window.VOLTA_CHAT_API_URL) return window.VOLTA_CHAT_API_URL;
    if (window.VOLTA_API_BASE && window.VOLTA_API_BASE.indexOf('vercel.app') === -1) {
      return window.VOLTA_API_BASE.replace(/\/+$/, '') + '/api/ai/chat';
    }
    if (location.protocol === 'http:' || location.protocol === 'https:') {
      var h = location.hostname;
      if (h === 'localhost' || h === '127.0.0.1') {
        return location.origin + '/api/ai/chat';
      }
      if (h.indexOf('manus.space') !== -1) {
        return location.origin + '/api/ai/chat';
      }
    }
    return CHAT_API_ORIGIN + '/api/ai/chat';
  }
  var CHAT_API_URL = resolveChatUrl();
  var USER_ID_KEY = 'volta_dify_user_v1';
  var CONVERSATION_KEY = 'volta_dify_conversation_v1';

  var DEFAULT_WELCOME_EN = 'Type your question here.. Replies are streamed from AI chat when you are online.';
  var DEFAULT_WELCOME_AR = 'اكتب سؤالك هنا.. تُعرض الإجابات من المحادثة الذكية مباشرة عند الاتصال بالإنترنت.';
  var GOAL_AR_MAP = {
    'lose weight': 'خسارة الوزن',
    'build muscle': 'بناء العضلات',
    'improve endurance': 'تحسين التحمل',
    'stay healthy': 'الحفاظ على الصحة',
    'improve flexibility': 'تحسين المرونة',
    'sports performance': 'الأداء الرياضي'
  };

  function isArabic() {
    try { return typeof store !== 'undefined' && store.lang === 'ar'; } catch (e) { return false; }
  }
  function T(en, ar) { return isArabic() ? ar : en; }
  function goalLabel(raw, ar) {
    var s = String(raw || '').trim();
    if (!ar) return s || 'overall fitness';
    return GOAL_AR_MAP[s.toLowerCase()] || s || 'تحسين اللياقة والصحة';
  }
  function applyLocale() {
    var ar = isArabic();
    var btn = document.getElementById('volta-ai-chat-btn');
    if (btn) {
      btn.setAttribute('aria-label', T('Open Volta AI chat', 'افتح محادثة فولتا الذكية'));
      btn.title = T('AI fitness chat', 'محادثة لياقة ذكية');
    }
    var modal = document.getElementById('volta-ai-chat-modal');
    if (!modal) return;
    var win = modal.querySelector('.vcoach-window');
    if (win) {
      win.setAttribute('dir', ar ? 'rtl' : 'ltr');
      win.setAttribute('aria-label', T('Volta AI fitness coach', 'مدرب فولتا الذكي للياقة'));
    }
    var headTitle = modal.querySelector('.vcoach-head-txt b');
    if (headTitle) headTitle.textContent = T('Volta AI Coach', 'مدرب فولتا الذكي');
    var offSpan = modal.querySelector('#vcoach-offline-banner span');
    if (offSpan) offSpan.textContent = T('Offline — connect to use AI chat.', 'غير متصل — اتصل بالإنترنت لاستخدام المحادثة الذكية.');
    var note = modal.querySelector('.vcoach-privacy-note');
    if (note) note.textContent = T('Messages are sent securely to the configured AI service when you chat.', 'تُرسل الرسائل بأمان إلى خدمة الذكاء الاصطناعي المُعدّة عند استخدام المحادثة.');
    var input = document.getElementById('vcoach-input');
    if (input) {
      input.setAttribute('placeholder', T('Type your question here..', 'اكتب سؤالك هنا..'));
      input.setAttribute('dir', ar ? 'rtl' : 'ltr');
    }
    var sendBtn = document.getElementById('vcoach-send');
    if (sendBtn) sendBtn.setAttribute('aria-label', T('Send', 'إرسال'));
    if (state.history.length && state.history[0] && state.history[0].who === 'coach') {
      if (state.history[0].q === DEFAULT_WELCOME_EN || state.history[0].q === DEFAULT_WELCOME_AR) {
        state.history[0].q = T(DEFAULT_WELCOME_EN, DEFAULT_WELCOME_AR);
      }
    }
    renderHistory();
  }
  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function format(text) {
    return esc(text).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
  }
  function randomId() {
    try { if (window.crypto && typeof window.crypto.randomUUID === 'function') return 'volta_' + window.crypto.randomUUID().replace(/-/g, ''); } catch (e) {}
    return 'volta_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 18);
  }
  function userId() {
    try {
      var id = localStorage.getItem(USER_ID_KEY);
      if (id && /^[A-Za-z0-9_.:-]{1,128}$/.test(id)) return id;
      id = randomId(); localStorage.setItem(USER_ID_KEY, id); return id;
    } catch (e) { return randomId(); }
  }
  function conversationId() {
    try { return localStorage.getItem(CONVERSATION_KEY) || ''; } catch (e) { return ''; }
  }
  function saveConversationId(value) {
    try { if (value) localStorage.setItem(CONVERSATION_KEY, String(value)); } catch (e) {}
  }


  function ensureButton() {
    if (document.getElementById('volta-ai-chat-btn')) return;
    var button = document.createElement('button');
    button.id = 'volta-ai-chat-btn'; button.type = 'button';
    button.setAttribute('aria-label', T('Open Volta AI chat', 'افتح محادثة فولتا الذكية'));
    button.title = T('AI fitness chat', 'محادثة لياقة ذكية');
    button.innerHTML = '<i class="fa-solid fa-comment-dots"></i>';
    button.addEventListener('click', function (event) { event.stopPropagation(); toggle(); });
    document.body.appendChild(button);
  }

  function ensureModal() {
    if (document.getElementById('volta-ai-chat-modal')) return;
    var modal = document.createElement('div');
    modal.id = 'volta-ai-chat-modal'; modal.className = 'modal-overlay'; modal.style.zIndex = '10020';
    modal.innerHTML =
      '<div class="modal-content vcoach-window" role="dialog" aria-modal="true" aria-label="Volta AI fitness coach">' +
        '<button class="modal-close" type="button" id="vcoach-close" aria-label="Close"></button>' +
        '<div class="vcoach-head">' +
          '<span class="vcoach-ava"><i class="fa-solid fa-comment-dots"></i></span>' +
          '<div class="vcoach-head-txt"><b>' + esc(T('Volta AI Coach', 'مدرب فولتا الذكي')) + '</b></div>' +
        '</div>' +
        '<div id="vcoach-offline-banner" class="vcoach-offline-banner" role="status" hidden>' +
          '<i class="fa-solid fa-wifi"></i><span>' + esc(T('Offline — connect to use AI chat.', 'غير متصل — اتصل بالإنترنت لاستخدام المحادثة الذكية.')) + '</span>' +
        '</div>' +
        '<div class="vcoach-body" id="vcoach-body" aria-live="polite"></div>' +
        '<div class="vcoach-chips" id="vcoach-chips"></div>' +
        '<div class="vcoach-privacy-note">' + esc(T('Messages are sent securely to the configured AI service when you chat.', 'تُرسل الرسائل بأمان إلى خدمة الذكاء الاصطناعي المُعدّة عند استخدام المحادثة.')) + '</div>' +
        '<div class="vcoach-input-wrap">' +
          '<textarea id="vcoach-input" rows="1" maxlength="1200" placeholder="' + esc(T('Type your question here..', 'اكتب سؤالك هنا..')) + '"></textarea>' +
          '<button type="button" id="vcoach-send" aria-label="' + esc(T('Send', 'إرسال')) + '"><i class="fa-solid fa-paper-plane"></i></button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(modal);

    document.getElementById('vcoach-close').addEventListener('click', close);
    modal.addEventListener('click', function (event) { if (event.target === modal) close(); });
    document.getElementById('vcoach-send').addEventListener('click', sendCurrent);
    var input = document.getElementById('vcoach-input');
    input.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); sendCurrent(); }
    });
    input.addEventListener('input', function () {
      this.style.height = 'auto'; this.style.height = Math.min(this.scrollHeight, 110) + 'px';
      updateSendButton();
    });
    document.addEventListener('keydown', function (event) { if (event.key === 'Escape' && state.open) close(); });
    updateNetworkStatus();
  }

  function bubble(item) {
    var content = item.pending
      ? '<span class="vcoach-model-wait"><i class="fa-solid fa-circle-notch fa-spin"></i> ' + esc(item.q) + '</span>'
      : format(item.q);
    var retry = item.retry ? '<button type="button" class="vcoach-retry" data-retry="1">' + esc(T('Retry', 'إعادة المحاولة')) + '</button>' : '';
    return '<div class="vcoach-msg ' + (item.who === 'coach' ? 'coach' : 'me') + '"><div class="vcoach-bubble">' + content + retry + '</div></div>';
  }
  function renderHistory() {
    var body = document.getElementById('vcoach-body');
    if (!body) return;
    body.innerHTML = state.history.map(bubble).join('');
    body.querySelectorAll('[data-retry="1"]').forEach(function (button) {
      button.addEventListener('click', function () { retryFailed(); });
    });
    body.scrollTop = body.scrollHeight;
  }
  function renderChips() {
    var box = document.getElementById('vcoach-chips');
    if (!box) return;
    box.innerHTML = '';
    box.hidden = true;
    box.setAttribute('aria-hidden', 'true');
  }

  function setStatus(status) {
    state.status = status || state.status;
    var label = document.getElementById('vcoach-status-label');
    var banner = document.getElementById('vcoach-offline-banner');
    if (label) { label.textContent = ''; label.hidden = true; label.removeAttribute('data-state'); }
    if (banner) banner.hidden = !!navigator.onLine;
    updateSendButton();
  }
  function updateNetworkStatus() {
    setStatus(navigator.onLine ? 'online' : 'offline');
    var banner = document.getElementById('vcoach-offline-banner');
    if (banner) banner.hidden = true; // Local AI coach is always available
  }
  function updateSendButton() {
    var button = document.getElementById('vcoach-send');
    if (button) button.disabled = state.processing;
  }
  function errorMessage(error) {
    var code = error && error.code || '';
    if (!navigator.onLine) return T('You are offline. Volta Local Coach is answering your request.', 'أنت غير متصل. يجيبك الآن مدرب فولتا الذكي المحلي.');
    if (code === 'dify_not_configured') return T('AI chat is not configured on the server yet. Switching to Volta Local Coach.', 'لم يتم إعداد المحادثة الذكية على الخادم بعد. جارٍ التحويل إلى مدرب فولتا المحلي.');
    return T('Could not reach AI chat. Switching to Volta Local Coach.', 'تعذّر الاتصال بالمحادثة الذكية. جارٍ التحويل إلى مدرب فولتا المحلي.');
  }

  function generateLocalCoachAnswer(query) {
    var q = String(query || '').toLowerCase().trim();
    var ar = isArabic() || /[\u0600-\u06FF]/.test(q);
    var u = null;
    try { u = (typeof currentUser === 'function') ? currentUser() : null; } catch (e) {}
    var name = (u && u.name) || (u && u.profile && u.profile.name) || (ar ? 'البطل' : 'Champion');
    var goal = goalLabel((u && u.profile && u.profile.goal) || (u && u.goal), ar);
    var weight = (u && u.profile && u.profile.weight) || 70;

    // 1. Greetings
    if (/^(hi|hello|hey|welcome|howdy|sup|good morning|good evening|مرحبا|أهلا|اهلا|سلام|السلام عليكم|صباح الخير|مساء الخير)/i.test(q)) {
      if (ar) {
        return 'أهلاً بك يا ' + name + '! 👋 أنا مدربك الذكي في فولتا (Volta AI Coach).\n\nأنا أعمل معك حتى عند فتح التطبيق محلياً دون إنترنت! كيف يمكنني مساعدتك اليوم في تمرينك، تغذيتك، أو استشفائك؟';
      }
      return 'Hey ' + name + '! 👋 I am your Volta AI Fitness Coach.\n\nI work seamlessly right here in local mode! What would you like to focus on today? I can help with workouts, nutrition, calorie burn, progressive overload, or recovery.';
    }

    // 2. Chest & Push
    if (/(chest|bench press|push-up|pushup|pec|صدر|بنش|ضغط)/i.test(q)) {
      if (ar) {
        return '**نصائح مدرب فولتا لتدريب الصدر:**\n\n' +
          '• **التمرين الأساسي**: ابدأ بالبنش برس (Barbell or Dumbbell Bench Press) 3-4 مجموعات (6-10 تكرارات) مع الحفاظ على قوس أسفل الظهر الطبيعي.\n' +
          '• **تثبيت الكتف**: اسحب لوحي الكتف للخلف والأسفل (Scapular Retraction) لحماية المفاصل وتركيز الضغط على الصدر.\n' +
          '• **العزل والتمدد**: اختم بالمتوازي (Dips) أو الفتح بالكيبل/الدمبل (Pec Flyes) بمجموعات 10-12 تكرار للضخ الكامل.\n' +
          '• **الاستشفاء**: اترك 48 ساعة راحة قبل تمرين الصدر مرة أخرى.';
      }
      return '**Volta Coach Chest Training Guide:**\n\n' +
        '• **Main Compound**: Flat or incline dumbbell/barbell bench press (3-4 sets of 6-10 reps) for progressive overload.\n' +
        '• **Shoulder Safety**: Keep shoulder blades retracted and depressed to protect your rotator cuffs and isolate chest fibers.\n' +
        '• **Stretch & Isolation**: Cable flyes or dips (3 sets of 10-12 reps) to achieve full stretch and peak contraction.\n' +
        '• **Recovery**: Allow at least 48 hours for muscle recovery before your next chest session.';
    }

    // 3. Back & Pull
    if (/(back|pull-up|pullup|lat|row|deadlift|ظهر|عقلة|سحب|سحب ظهر|ديدليفت)/i.test(q)) {
      if (ar) {
        return '**دليل مدرب فولتا لعضلات الظهر:**\n\n' +
          '• **العرض (V-Taper)**: تمرين العقلة (Pull-ups) أو السحب العالي بالكيبل (Lat Pulldowns) 3-4 مجموعات (8-12 تكرار).\n' +
          '• **السماكة والكثافة**: التجديف بالبار (Barbell Rows) أو التجديف بالكيبل جالساً مع سحب الكوع للخلف وليس اليد.\n' +
          '• **السلسلة الخلفية**: الرفعة الميتة الرومانية (RDL) لتقوية أوتار الركبة وعضلات الظهر السفلي.\n' +
          '• **نصيحة ذهبية**: اضغط في نهاية كل سحبة لثانية واحدة لتفعيل عضلة اللاتس بالكامل.';
      }
      return '**Volta Coach Back Training Blueprint:**\n\n' +
        '• **Vertical Pulling (Width)**: Pull-ups or lat pulldowns (3-4 sets of 8-12 reps) to develop the V-taper.\n' +
        '• **Horizontal Rowing (Thickness)**: Barbell bent-over rows or seated cable rows pulling with the elbows.\n' +
        '• **Posterior Chain**: Romanian deadlifts (RDLs) for lower back and hamstring strength.\n' +
        '• **Mind-Muscle Connection**: Hold the contracted position for 1 second on each rep to fully recruit the lats.';
    }

    // 4. Legs / Squats
    if (/(leg|squat|lunge|quad|hamstring|calf|أرجل|رجل|سكوات|فخذ|سمانة|طعن)/i.test(q)) {
      if (ar) {
        return '**دليل تدريب الأرجل الكامل من فولتا:**\n\n' +
          '• **السكوات**: الأساس لبناء القوة وحرق السعرات العالية. انزل بمستوى موازٍ للأرض مع تثبيت الكعبين.\n' +
          '• **الفخذ الخلفي والأرداف**: تمرين RDL وثني الأرجل بالماكينة (Hamstring Curls) للحفاظ على توازن مفصل الركبة.\n' +
          '• **الطعنات الفردية (Bulgarian Split Squat)**: لعلاج الفروق العضلية وتفعيل عضلات التوازن.\n' +
          '• **السمانة**: تمرين رفع السمانة واقفاً وجالساً بمجموعات مكثفة وبطء في النزول.';
      }
      return '**Volta Coach Lower Body Strategy:**\n\n' +
        '• **Compound Pillar**: Barbell back squats or goblet squats (3-4 sets of 6-10 reps) for power and calorie burn.\n' +
        '• **Posterior Chain**: Romanian deadlifts and lying leg curls to balance quad dominance.\n' +
        '• **Single-Leg Balance**: Bulgarian split squats or walking lunges to fix muscular imbalances and hip stability.\n' +
        '• **Calves**: Standing and seated calf raises with a full pause at the stretch position.';
    }

    // 5. Arms & Shoulders
    if (/(arm|bicep|tricep|shoulder|delts|ذراع|باي|تراي|كتف|أكتاف)/i.test(q)) {
      if (ar) {
        return '**نصائح مدرب فولتا للأكتاف والذراعين:**\n\n' +
          '• **الأكتاف**: ضغط الأكتاف (Overhead Press) للقوة، والرفرفة الجانبية (Lateral Raises) لمظهر الأكتاف العريضة.\n' +
          '• **الترايسبس (60% من حجم الذراع)**: الدفع بالكيبل لأسفل والضغط الفرنسي (Skull Crushers).\n' +
          '• **البايسبس**: التبادل بالدمبل وبار الزجزاج مع التركيز على النزول البطيء (2-3 ثوان).';
      }
      return '**Volta Coach Arms & Shoulders Focus:**\n\n' +
        '• **Shoulders**: Overhead press for shoulder mass + strict dumbbell lateral raises (12-15 reps) for 3D width.\n' +
        '• **Triceps**: Cable pushdowns and overhead tricep extensions (triceps represent 60% of upper arm size).\n' +
        '• **Biceps**: Incline dumbbell curls and hammer curls focusing on slow eccentric control.\n' +
        '• **Frequency**: Train arms and shoulders twice weekly with 10-14 total weekly sets.';
    }

    // 6. Abs, Core & Belly Fat
    if (/(abs|core|plank|belly|fat loss|بطن|عضلات بطن|كور|بلانك|كرش)/i.test(q)) {
      if (ar) {
        return '**حقائق إبراز عضلات البطن من مدرب فولتا:**\n\n' +
          '• **السر الحقيقي**: عضلات البطن تظهر عبر عجز السعرات الحرارية المناسب (Calorie Deficit) لحرق دهون الجسم الكلية.\n' +
          '• **التمارين الفعالة**: البلانك (Plank)، رفع الأرجل معلقاً (Hanging Leg Raises)، وكرنش الكيبل (Cable Crunch).\n' +
          '• **التدريب**: درب البطن 2-3 مرات أسبوعياً كأي عضلة أخرى (3 مجموعات من 12-15 تكرار).';
      }
      return '**Volta Coach Core & Abs Reality:**\n\n' +
        '• **Reveal Your Abs**: Visible abs are primarily driven by achieving a consistent caloric deficit to lower body fat.\n' +
        '• **Core Training**: Hanging leg raises, cable rope crunches, and ab rollouts build dense rectus abdominis fibers.\n' +
        '• **Stability**: Planks and bird-dogs build transverse abdominal strength and protect your lower back.\n' +
        '• **Cadence**: Train abs 2-3 times per week with 3-4 sets per exercise.';
    }

    // 7. Nutrition, Diet & Calories
    if (/(food|diet|protein|nutrition|calor|eat|carbs|fat|تغذية|بروتين|سعرات|دايت|أكل|اكل|وجبة|وجبات)/i.test(q)) {
      var recProtein = Math.round(weight * 1.8);
      if (ar) {
        return '**إرشادات التغذية الذكية من مدرب فولتا:**\n\n' +
          '• **البروتين اليومي**: تحتاج حوالي **' + recProtein + ' جم بروتين** يومياً (1.8 جم لكل كجم من وزنك: ' + weight + ' كجم).\n' +
          '• **أفضل المصادر**: صدور الدجاج، التونة، البيض، الزبادي اليوناني، العدس، الفول، والجبن القريش.\n' +
          '• **السعرات**: ' + (goal.toLowerCase().includes('lose') || goal.toLowerCase().includes('خسارة') ? 'حافظ على عجز معتدل (300-500 سعرة) لحرق الدهون مع الحفاظ على العضلات.' : 'حافظ على سعرات الصيانة مع زيادة طفيفة (200-300 سعرة) للبناء العضلي.') + '\n' +
          '• **الماء**: اشرب 3-4 لتر ماء يومياً لطاقة التدريب والاستشفاء.';
      }
      return '**Volta Coach Nutrition Protocol:**\n\n' +
        '• **Protein Target**: Consume roughly **' + recProtein + 'g of protein** daily (~1.8g per kg of your ' + weight + 'kg weight).\n' +
        '• **Nutrient-Dense Sources**: Chicken breast, eggs, tuna, Greek yogurt, lentils, beans, and lean meats.\n' +
        '• **Calorie Strategy**: ' + (goal.toLowerCase().includes('lose') ? 'Aim for a moderate 300-500 kcal deficit for lean fat loss.' : 'Target a clean 200-300 kcal surplus to support lean muscle gain.') + '\n' +
        '• **Hydration**: Drink 3 to 4 liters of water each day for optimum metabolic rate and muscle fullness.';
    }

    // 8. Recovery & Sleep
    if (/(sore|recovery|sleep|rest|tired|doms|pain|ألم|الم|استشفاء|نوم|راحة|تعب|إرهاق)/i.test(q)) {
      if (ar) {
        return '**خطة الاستشفاء والتعافي من فولتا:**\n\n' +
          '• **ألم العضلات بعد التمرين (DOMS)**: طبيعي تماماً، ويقل مع التزامك بالجدول.\n' +
          '• **النوم**: 7 إلى 9 ساعات نوم يومياً لضمان إفراز هرمونات البناء والاستشفاء.\n' +
          '• **الاستشفاء النشط**: المشي الخفيف 20 دقيقة وشرب كمية ماء كافية.\n' +
          '• **الإطالة**: خذ 5 دقائق بعد كل تمرين لإطالة العضلات وتقليل الشد.';
      }
      return '**Volta Coach Recovery & Sleep Protocol:**\n\n' +
        '• **DOMS**: Muscle soreness peaks at 24-48 hours. Continue light mobility or walking to stimulate blood flow.\n' +
        '• **Sleep**: Prioritize 7 to 9 hours of restorative sleep where muscle protein repair occurs.\n' +
        '• **Active Recovery**: A 20-minute brisk walk and proper hydration accelerate muscle recovery.\n' +
        '• **Mobility**: Dedicate 5-10 minutes to static stretches post-workout to relieve joint tension.';
    }

    // 9. Routine / Split / Workouts
    if (/(split|routine|plan|schedule|جدول|نظام|خطة|تقسيم|تمرين)/i.test(q)) {
      if (ar) {
        return '**الجداول التدريبية المقترحة لك في فولتا:**\n\n' +
          '• **3 أيام أسبوعياً**: جدول الجسم الكامل (Full Body) مع يوم راحة بين كل تمرين.\n' +
          '• **4 أيام أسبوعياً**: جدول علوي / سفلي (Upper / Lower).\n' +
          '• **5-6 أيام أسبوعياً**: جدول الدفع / السحب / الأرجل.\n\n' +
          'يمكنك تسجيل كل تمرين وأوزانك في **مسجّل التمارين** لنتائج دقيقة وحساب فوري للسعرات!';
      }
      return '**Volta Coach Training Splits:**\n\n' +
        '• **3 Days / Week**: Full Body workout (Monday / Wednesday / Friday) focusing on compounds.\n' +
        '• **4 Days / Week**: Upper / Lower split allowing higher volume per muscle group.\n' +
        '• **5-6 Days / Week**: Push / Pull / Legs (PPL) split for maximum frequency.\n\n' +
        'Remember to log each session in the **Workout Logger** tab to track your volume progress!';
    }

    // 10. Cardio, Fat Loss, Cutting
    if (/(cardio|run|jog|treadmill|hiit|burn|fat loss|cut|shred|حرق|دهون|تنشيف|جري|كارديو)/i.test(q)) {
      if (ar) {
        return '**بروتوكول حرق الدهون والكارديو من فولتا:**\n\n' +
          '• **عجز السعرات**: هو العامل الأساسي لحرق الدهون. احرص على عجز 300-500 سعرة يومياً.\n' +
          '• **نوع الكارديو**: الكارديو منخفض الشدة المستمر (LISS كالمشي المائل 30 دقيقة) يحافظ على الكتلة العضلية.\n' +
          '• **التوقيت**: مارس الكارديو بعد تمرين المقاومة أو في أيام الراحة لتفادي التأثير على قوتك.';
      }
      return '**Volta Coach Fat Loss & Cardio Protocol:**\n\n' +
        '• **Caloric Deficit**: Fat loss is fundamentally driven by a modest 300-500 kcal deficit.\n' +
        '• **LISS Cardio**: Incline treadmill walking (30 mins at 12% incline, 4.5 km/h) optimizes fat oxidation while sparing muscle.\n' +
        '• **Timing**: Perform cardio post-weightlifting or on rest days to preserve lifting strength.';
    }

    // 11. Supplements, Creatine, Whey
    if (/(creatine|protein powder|whey|supplement|bcaa|omega|مكمل|كرياتين|واي|بروتين باودر)/i.test(q)) {
      if (ar) {
        return '**دليل المكملات المعتمدة علمياً من فولتا:**\n\n' +
          '• **الكرياتين مونوهيدرات**: 5 جم يومياً في أي وقت مع الماء. يعزز مخازن الطاقة ATP وقوة الرفع.\n' +
          '• **واي بروتين**: مكمل مريح للوصول لهدف البروتين اليومي (1-2 سكوب).\n' +
          '• **الأساسيات الصحية**: أوميجا 3 وفيتامين D3 والمغنيسيوم لصحة المفاصل والنوم.';
      }
      return '**Volta Coach Evidence-Based Supplement Guide:**\n\n' +
        '• **Creatine Monohydrate**: 5 grams daily consistently. Increases intramuscular ATP and power output.\n' +
        '• **Whey Protein**: A convenient tool to help hit your target daily intake (1.8-2.2g/kg).\n' +
        '• **Health Essentials**: Omega-3 fish oil, Vitamin D3, and Magnesium Glycinate for joints and deeper recovery.';
    }

    // 12. Dynamic Contextual Guidance
    var cleanQ = q.replace(/[?!.,]/g, '').trim();
    if (ar) {
      return '**إجابة مدرب فولتا الذكي لك يا ' + name + ':**\n\n' +
        'بناءً على هدفك الحالي (' + goal + '):\n\n' +
        '• **بخصوص سؤالك ("' + (cleanQ.length > 50 ? cleanQ.slice(0, 48) + '...' : cleanQ) + '")**: السر دائماً يكمن في التوافق بين الأداء الحركي الصحيح والتغذية الداعمة.\n' +
        '• **التركيز اليوم**: احرص على شرب ما لا يقل عن 3 لترات من الماء وتناول كمية كافية من البروتين (حوالي ' + Math.round(weight * 1.8) + ' جم).\n' +
        '• **في التمرين**: سجل جولاتك وأوزانك في **مسجّل التمارين**، واحرص على مبدأ الزيادة التدريجية.\n\n' +
        'أخبرني بالمزيد من التفاصيل حول ما تحتاجه تحديداً وسأصمم لك النصيحة المناسبة فوراً!';
    }
    return '**Volta Coach Guidance for ' + name + ':**\n\n' +
      'Tailored to your goal (' + goal + '):\n\n' +
      '• **Regarding your inquiry ("' + (cleanQ.length > 50 ? cleanQ.slice(0, 48) + '...' : cleanQ) + '")**: The key is aligning precise mechanical execution with targeted recovery.\n' +
      '• **Daily Target**: Prioritize reaching approximately ' + Math.round(weight * 1.8) + 'g protein today alongside 3.5L of water.\n' +
      '• **In Training**: Log your weights and reps in the **Workout Logger** to track your progressive overload session to session.\n\n' +
      'Let me know any specific exercise, meal, or split details and I will break it down step by step!';
  }

  async function streamLocalAnswer(reply, text) {
    var words = text.split(' ');
    var current = '';
    for (var i = 0; i < words.length; i++) {
      current += (i === 0 ? '' : ' ') + words[i];
      reply.q = current;
      reply.pending = true;
      renderHistory();
      if (i % 4 === 0 && i < words.length - 1) {
        await new Promise(function (resolve) { setTimeout(resolve, 16); });
      }
    }
    reply.q = text;
    reply.pending = false;
    reply.done = true;
    renderHistory();
  }

  async function processQueue() {
    if (state.processing) return;
    state.processing = true; updateSendButton();
    try {
      while (state.queue.length) {
        var job = state.queue.shift();
        if (!job || !job.reply) continue;
        setStatus('connecting');

        var handled = false;
        var apiUrl = resolveChatUrl();

        if (navigator.onLine) {
          try {
            var response = await fetch(apiUrl, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'Accept': 'text/event-stream' },
              cache: 'no-store',
              credentials: 'omit',
              body: JSON.stringify({ query: job.q, user: userId(), conversation_id: conversationId(), lang: isArabic() ? 'ar' : 'en' })
            });
            if (response.ok) {
              var sse = window.VoltaDifySSE;
              if (sse && typeof sse.consume === 'function') {
                var result = await sse.consume(response, function (answer) {
                  if (answer) { job.reply.q = answer; job.reply.pending = true; renderHistory(); }
                });
                if (result.conversationId) saveConversationId(result.conversationId);
                job.reply.q = result.answer || T('AI chat returned an answer.', 'أجابت المحادثة الذكية.');
                job.reply.pending = false; job.reply.done = true; job.reply.retry = false;
                handled = true;
                setStatus('online');
              }
            }
          } catch (e) {
            console.warn('[VoltaChatAI] Dify stream attempt error, falling back to local coach:', e);
            handled = false;
          }
        }

        if (!handled && navigator.onLine) {
          try {
            var liveRes = await fetch('https://text.pollinations.ai/', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                messages: [
                  { role: 'system', content: 'You are Volta Coach, an elite personal fitness, nutrition, workout, and recovery AI coach. Always answer the athlete directly, concisely, and with practical actionable steps. ' + (isArabic() ? 'IMPORTANT: The user interface is currently set to Arabic. You MUST respond completely in natural Arabic unless the user explicitly asks for another language.' : 'Respond cleanly in English.') },
                  { role: 'user', content: job.q }
                ]
              })
            });
            if (liveRes.ok) {
              var liveText = await liveRes.text();
              if (liveText && liveText.trim() && !liveText.includes('<html>')) {
                await streamLocalAnswer(job.reply, liveText.trim());
                job.reply.pending = false; job.reply.done = true; job.reply.retry = false;
                handled = true;
                setStatus('online');
              }
            }
          } catch (liveErr) {
            console.warn('[VoltaChatAI] Live AI fallback error:', liveErr);
          }
        }

        // If offline or remote fetch failed, use the Volta Local AI Coach seamlessly
        if (!handled) {
          var localAnswer = generateLocalCoachAnswer(job.q);
          await streamLocalAnswer(job.reply, localAnswer);
          job.reply.pending = false;
          job.reply.done = true;
          job.reply.retry = false;
          setStatus('online');
        }
        renderHistory();
      }
    } finally {
      state.processing = false;
      setStatus('online');
    }
  }

  function retryFailed() {
    var failed = state.history.filter(function (item) { return item.who === 'coach' && item.retry; });
    if (!failed.length) return;
    var item = failed[failed.length - 1];
    item.retry = false; item.pending = true; item.done = false;
    state.queue.push({ q: item.userQuestion || T('Please answer my last question.', 'أجب عن سؤالي السابق من فضلك.'), reply: item });
    renderHistory(); processQueue();
  }
  function ask(question) {
    var q = String(question || '').trim().slice(0, 1200);
    if (!q) return false;
    state.history.push({ who: 'me', q: q, done: true });
    var reply = { who: 'coach', q: T('Analyzing with Volta AI Coach…', 'جارٍ التحليل عبر مدرب فولتا الذكي…'), pending: true, done: false, userQuestion: q };
    state.history.push(reply); state.queue.push({ q: q, reply: reply });
    renderHistory(); processQueue();
    var input = document.getElementById('vcoach-input');
    if (input) { input.value = ''; input.style.height = 'auto'; input.focus(); }
    return true;
  }
  function sendCurrent() {
    var input = document.getElementById('vcoach-input');
    if (input) ask(input.value);
  }
  function open() {
    ensureButton(); ensureModal(); applyLocale(); renderChips();
    if (!state.history.length) state.history.push({
      who: 'coach', done: true,
      q: T(DEFAULT_WELCOME_EN, DEFAULT_WELCOME_AR)
    });
    renderHistory();
    var modal = document.getElementById('volta-ai-chat-modal');
    if (typeof openModal === 'function') openModal('volta-ai-chat-modal'); else if (modal) modal.classList.add('active');
    state.open = true; updateNetworkStatus();
    setTimeout(function () { try { document.getElementById('vcoach-input').focus(); } catch (e) {} }, 0);
  }
  function close() {
    var modal = document.getElementById('volta-ai-chat-modal');
    if (typeof closeModal === 'function' && modal) closeModal('volta-ai-chat-modal'); else if (modal) modal.classList.remove('active');
    state.open = false;
  }
  function toggle() { state.open ? close() : open(); }
  function clear() {
    state.history = []; state.queue = [];
    try { localStorage.removeItem(CONVERSATION_KEY); } catch (e) {}
    renderHistory(); updateSendButton();
  }
  function getStatus() {
    return { open: state.open, processing: state.processing, queued: state.queue.length, provider: 'AI chat', online: !!navigator.onLine, endpoint: CHAT_API_URL };
  }
  function boot() { ensureButton(); ensureModal(); applyLocale(); updateNetworkStatus(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true }); else boot();
  window.addEventListener('online', updateNetworkStatus);
  window.addEventListener('offline', updateNetworkStatus);

  return { open: open, close: close, toggle: toggle, ask: ask, clear: clear, status: getStatus, retry: retryFailed, refreshLocale: applyLocale };
})();
