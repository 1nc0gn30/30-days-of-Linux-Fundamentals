/* =====================================================================
 * Universal Accessibility & Top-30 Languages Engine (WCAG 2.2 AA/AAA)
 * Zero floating buttons — launcher lives cleanly inside <footer>.
 * Real full-page in-place translation via Google Translate Element
 * (loaded strictly on demand when a non-English language is selected).
 * Supports:
 *   - Top 30 world languages with native autonyms & automatic RTL layout
 *   - Full-page live DOM translation (Google Translate Element + googtrans)
 *   - Blind & low-vision: skip links, Web Speech read-aloud, live ARIA,
 *     keyboard shortcuts (Alt+A / Alt+R / Alt+S / Esc), focus trap,
 *     semantic landmark & alt/label hygiene, screen-reader art cleanup
 *   - Vision: text scale (90–200%), AAA high-contrast dark/light/invert,
 *     SVG feColorMatrix CVD filters (deuteranopia, protanopia, tritanopia, mono)
 *   - Cognitive / Dyslexia: dyslexia font, WCAG 1.4.12 spacing, reading ruler,
 *     simplified reading mode, hide media
 *   - Motion / Vestibular: OS prefers-reduced-motion + manual pause toggle
 *   - Motor / Touch: 48px large targets, big high-contrast cursor
 * ===================================================================== */
(function () {
  'use strict';
  if (window.__UA11Y_LOADED__) return;
  window.__UA11Y_LOADED__ = true;

  var STORAGE_KEY = 'ua11y_prefs_v2';
  var LEGACY_STORAGE_KEY = 'ua11y_prefs_v1';

  // Top 30 global languages (covering >80% of online speakers)
  // Format: [code, autonym, englishName, dir, ttsLang]
  var LANGS = [
    ['en', 'English', 'English', 'ltr', 'en-US'],
    ['zh', '中文 (简体)', 'Chinese (Simplified)', 'ltr', 'zh-CN'],
    ['zh-TW', '繁體中文', 'Chinese (Traditional)', 'ltr', 'zh-TW'],
    ['es', 'Español', 'Spanish', 'ltr', 'es-ES'],
    ['hi', 'हिन्दी', 'Hindi', 'ltr', 'hi-IN'],
    ['ar', 'العربية', 'Arabic (RTL)', 'rtl', 'ar-SA'],
    ['bn', 'বাংলা', 'Bengali', 'ltr', 'bn-BD'],
    ['pt', 'Português', 'Portuguese', 'ltr', 'pt-BR'],
    ['ru', 'Русский', 'Russian', 'ltr', 'ru-RU'],
    ['ja', '日本語', 'Japanese', 'ltr', 'ja-JP'],
    ['pa', 'ਪੰਜਾਬੀ', 'Punjabi', 'ltr', 'pa-IN'],
    ['de', 'Deutsch', 'German', 'ltr', 'de-DE'],
    ['jv', 'Basa Jawa', 'Javanese', 'ltr', 'jv-ID'],
    ['ko', '한국어', 'Korean', 'ltr', 'ko-KR'],
    ['fr', 'Français', 'French', 'ltr', 'fr-FR'],
    ['te', 'తెలుగు', 'Telugu', 'ltr', 'te-IN'],
    ['vi', 'Tiếng Việt', 'Vietnamese', 'ltr', 'vi-VN'],
    ['mr', 'मराठी', 'Marathi', 'ltr', 'mr-IN'],
    ['ta', 'தமிழ்', 'Tamil', 'ltr', 'ta-IN'],
    ['tr', 'Türkçe', 'Turkish', 'ltr', 'tr-TR'],
    ['ur', 'اردو', 'Urdu (RTL)', 'rtl', 'ur-PK'],
    ['it', 'Italiano', 'Italian', 'ltr', 'it-IT'],
    ['th', 'ไทย', 'Thai', 'ltr', 'th-TH'],
    ['pl', 'Polski', 'Polish', 'ltr', 'pl-PL'],
    ['uk', 'Українська', 'Ukrainian', 'ltr', 'uk-UA'],
    ['fa', 'فارسی', 'Persian (RTL)', 'rtl', 'fa-IR'],
    ['id', 'Bahasa Indonesia', 'Indonesian', 'ltr', 'id-ID'],
    ['nl', 'Nederlands', 'Dutch', 'ltr', 'nl-NL'],
    ['he', 'עברית', 'Hebrew (RTL)', 'rtl', 'he-IL'],
    ['sv', 'Svenska', 'Swedish', 'ltr', 'sv-SE']
  ];

  // Google Translate code overrides
  var GT_CODE_MAP = {
    'zh': 'zh-CN',
    'zh-TW': 'zh-TW',
    'jv': 'jw'
  };

  function toGtCode(code) {
    return GT_CODE_MAP[code] || code;
  }

  var INCLUDED_GT_LANGS = LANGS
    .filter(function (l) { return l[0] !== 'en'; })
    .map(function (l) { return toGtCode(l[0]); })
    .join(',');

  // Native Studio UI strings (30 languages — drawer stays notranslate so controls stay crisp)
  // Keys: [a11y, subtitle, skipMain, skipNav, footerBtn, tabLang, tabAccess, tabKeys,
  //        readPage, pause, stop, reset, close, searchLang, fallbackLink, on, off]
  var UI_I18N = {
    'en': ['Accessibility & Language', '30 languages · Full-page translate · WCAG 2.2 AAA', 'Skip to main content', 'Skip to navigation', 'Language & Accessibility', 'Languages', 'Accessibility', 'Shortcuts', 'Read page aloud', 'Pause', 'Stop', 'Reset all', 'Close', 'Filter 30 languages…', 'Open in Google Translate ↗', 'ON', 'OFF'],
    'zh': ['无障碍与语言', '30 种语言 · 整页翻译 · WCAG 2.2 AAA', '跳转到主要内容', '跳转到导航', '语言与无障碍', '语言', '无障碍', '快捷键', '朗读页面', '暂停', '停止', '全部重置', '关闭', '搜索 30 种语言…', '在 Google 翻译中打开 ↗', '开', '关'],
    'zh-TW': ['無障礙與語言', '30 種語言 · 整頁翻譯 · WCAG 2.2 AAA', '跳至主要內容', '跳至導覽', '語言與無障礙', '語言', '無障礙', '快捷鍵', '朗讀頁面', '暫停', '停止', '全部重設', '關閉', '搜尋 30 種語言…', '在 Google 翻譯中開啟 ↗', '開', '關'],
    'es': ['Accesibilidad e idioma', '30 idiomas · Traducción completa · WCAG 2.2 AAA', 'Saltar al contenido principal', 'Saltar a la navegación', 'Idioma y accesibilidad', 'Idiomas', 'Accesibilidad', 'Atajos', 'Leer página en voz alta', 'Pausar', 'Detener', 'Restablecer', 'Cerrar', 'Buscar entre 30 idiomas…', 'Abrir en Google Translate ↗', 'ON', 'OFF'],
    'hi': ['सुगम्यता और भाषा', '30 भाषाएँ · पूरा पेज अनुवाद · WCAG 2.2 AAA', 'मुख्य सामग्री पर जाएँ', 'नेविगेशन पर जाएँ', 'भाषा और सुगम्यता', 'भाषाएँ', 'सुगम्यता', 'शॉर्टकट', 'पेज पढ़कर सुनाएँ', 'रोकें', 'बंद करें', 'रीसेट करें', 'बंद करें', '30 भाषाएँ खोजें…', 'Google अनुवाद में खोलें ↗', 'चालू', 'बंद'],
    'ar': ['إمكانية الوصول واللغة', '30 لغة · ترجمة كاملة · WCAG 2.2 AAA', 'انتقل إلى المحتوى الرئيسي', 'انتقل إلى التنقل', 'اللغة وإمكانية الوصول', 'اللغات', 'الوصول', 'اختصارات', 'قراءة الصفحة بصوت عالٍ', 'إيقاف مؤقت', 'إيقاف', 'إعادة ضبط', 'إغلاق', 'ابحث في 30 لغة…', 'افتح في ترجمة Google ↗', 'مفعّل', 'متوقف'],
    'bn': ['অ্যাক্সেসিবিলিটি ও ভাষা', '৩০টি ভাষা · পুরো পৃষ্ঠা অনুবাদ · WCAG 2.2 AAA', 'মূল বিষয়বস্তুতে যান', 'নেভিগেশনে যান', 'ভাষা ও অ্যাক্সেসিবিলিটি', 'ভাষা', 'সহায়কতা', 'শর্টকাট', 'পৃষ্ঠাটি পড়ে শোনান', 'বিরতি', 'থামান', 'রিসেট করুন', 'বন্ধ করুন', '৩০টি ভাষা খুঁজুন…', 'Google Translate-এ খুলুন ↗', 'চালু', 'বন্ধ'],
    'pt': ['Acessibilidade e idioma', '30 idiomas · Tradução completa · WCAG 2.2 AAA', 'Pular para o conteúdo principal', 'Pular para a navegação', 'Idioma e acessibilidade', 'Idiomas', 'Acessibilidade', 'Atalhos', 'Ler página em voz alta', 'Pausar', 'Parar', 'Redefinir', 'Fechar', 'Filtrar 30 idiomas…', 'Abrir no Google Tradutor ↗', 'ON', 'OFF'],
    'ru': ['Доступность и язык', '30 языков · Полный перевод · WCAG 2.2 AAA', 'Перейти к основному содержимому', 'Перейти к навигации', 'Язык и доступность', 'Языки', 'Доступность', 'Клавиши', 'Читать страницу вслух', 'Пауза', 'Стоп', 'Сбросить всё', 'Закрыть', 'Поиск среди 30 языков…', 'Открыть в Google Переводчике ↗', 'ВКЛ', 'ВЫКЛ'],
    'ja': ['アクセシビリティと言語', '30言語 · ページ全体翻訳 · WCAG 2.2 AAA', 'メインコンテンツへスキップ', 'ナビゲーションへスキップ', '言語・アクセシビリティ', '言語', '支援設定', '操作キー', 'ページを読み上げる', '一時停止', '停止', 'すべてリセット', '閉じる', '30言語から検索…', 'Google 翻訳で開く ↗', 'ON', 'OFF'],
    'pa': ['ਪਹੁੰਚਯੋਗਤਾ ਅਤੇ ਭਾਸ਼ਾ', '30 ਭਾਸ਼ਾਵਾਂ · ਪੂਰਾ ਪੰਨਾ ਅਨੁਵਾਦ · WCAG 2.2 AAA', 'ਮੁੱਖ ਸਮੱਗਰੀ ਤੇ ਜਾਓ', 'ਨੈਵੀਗੇਸ਼ਨ ਤੇ ਜਾਓ', 'ਭਾਸ਼ਾ ਅਤੇ ਪਹੁੰਚਯੋਗਤਾ', 'ਭਾਸ਼ਾਵਾਂ', 'ਪਹੁੰਚਯੋਗਤਾ', 'ਸ਼ਾਰਟਕੱਟ', 'ਪੰਨਾ ਉੱਚੀ ਪੜ੍ਹੋ', 'ਰੋਕੋ', 'ਬੰਦ ਕਰੋ', 'ਰੀਸੈੱਟ', 'ਬੰਦ ਕਰੋ', '30 ਭਾਸ਼ਾਵਾਂ ਖੋਜੋ…', 'Google Translate ਵਿੱਚ ਖੋਲ੍ਹੋ ↗', 'ਚਾਲੂ', 'ਬੰਦ'],
    'de': ['Barrierefreiheit & Sprache', '30 Sprachen · Vollübersetzung · WCAG 2.2 AAA', 'Zum Hauptinhalt springen', 'Zur Navigation springen', 'Sprache & Barrierefreiheit', 'Sprachen', 'Barrierefrei', 'Tastenkürzel', 'Seite vorlesen', 'Pause', 'Stopp', 'Zurücksetzen', 'Schließen', '30 Sprachen filtern…', 'In Google Übersetzer öffnen ↗', 'AN', 'AUS'],
    'jv': ['Aksesibilitas & Basa', '30 basa · Terjemahan kebak · WCAG 2.2 AAA', 'Langsung menyang isi utama', 'Langsung menyang navigasi', 'Basa & Aksesibilitas', 'Basa', 'Aksesibilitas', 'Pintasan', 'Waca kaca kanthi swara', 'Leren', 'Mandheg', 'Reset kabeh', 'Tutup', 'Golek 30 basa…', 'Bukak ing Google Translate ↗', 'ON', 'OFF'],
    'ko': ['접근성 및 언어', '30개 언어 · 전체 페이지 번역 · WCAG 2.2 AAA', '본문으로 건너뛰기', '내비게이션으로 건너뛰기', '언어 및 접근성', '언어', '접근성', '단축키', '페이지 읽어주기', '일시정지', '중지', '모두 초기화', '닫기', '30개 언어 검색…', 'Google 번역에서 열기 ↗', '켜짐', '꺼짐'],
    'fr': ['Accessibilité et langue', '30 langues · Traduction complète · WCAG 2.2 AAA', 'Aller au contenu principal', 'Aller à la navigation', 'Langue et accessibilité', 'Langues', 'Accessibilité', 'Raccourcis', 'Lire la page à haute voix', 'Pause', 'Arrêter', 'Réinitialiser', 'Fermer', 'Filtrer 30 langues…', 'Ouvrir dans Google Traduction ↗', 'ON', 'OFF'],
    'te': ['యాక్సెసిబిలిటీ & భాష', '30 భాషలు · పూర్తి పేజీ అనువాదం · WCAG 2.2 AAA', 'ప్రధాన కంటెంట్‌కు వెళ్ళండి', 'నావిగేషన్‌కు వెళ్ళండి', 'భాష & యాక్సెసిబిలిటీ', 'భాషలు', 'యాక్సెసిబిలిటీ', 'షార్ట్‌కట్‌లు', 'పేజీని చదివి వినిపించు', 'పాజ్', 'ఆపు', 'రీసెట్ చేయి', 'మూసివేయి', '30 భాషలను శోధించండి…', 'Google Translate‌లో తెరువు ↗', 'ఆన్', 'ఆఫ్'],
    'vi': ['Trợ năng & Ngôn ngữ', '30 ngôn ngữ · Dịch toàn trang · WCAG 2.2 AAA', 'Chuyển đến nội dung chính', 'Chuyển đến điều hướng', 'Ngôn ngữ & Trợ năng', 'Ngôn ngữ', 'Trợ năng', 'Phím tắt', 'Đọc trang thành tiếng', 'Tạm dừng', 'Dừng', 'Đặt lại tất cả', 'Đóng', 'Tìm 30 ngôn ngữ…', 'Mở bằng Google Dịch ↗', 'BẬT', 'TẮT'],
    'mr': ['सुलभता आणि भाषा', '30 भाषा · संपूर्ण पृष्ठ भाषांतर · WCAG 2.2 AAA', 'मुख्य मजकुरावर जा', 'नेव्हिगेशनवर जा', 'भाषा आणि सुलभता', 'भाषा', 'सुलभता', 'शॉर्टकट', 'पृष्ठ मोठ्याने वाचा', 'थांबवा', 'बंद करा', 'रीसेट करा', 'बंद करा', '30 भाषा शोधा…', 'Google अनुवाद मध्ये उघडा ↗', 'सुरू', 'बंद'],
    'ta': ['அணுகல்தன்மை & மொழி', '30 மொழிகள் · முழுப் பக்க மொழிபெயர்ப்பு · WCAG 2.2 AAA', 'முக்கிய உள்ளடக்கத்திற்குச் செல்லவும்', 'வழிசெலுத்தலுக்குச் செல்லவும்', 'மொழி & அணுகல்தன்மை', 'மொழிகள்', 'அணுகல்தன்மை', 'குறுக்குவழிகள்', 'பக்கத்தை உரக்கப் படி', 'இடைநிறுத்து', 'நிறுத்து', 'மீட்டமை', 'மூடு', '30 மொழிகளைத் தேடு…', 'Google Translate இல் திற ↗', 'இயக்கம்', 'நிறுத்தம்'],
    'tr': ['Erişilebilirlik ve Dil', '30 dil · Tam sayfa çeviri · WCAG 2.2 AAA', 'Ana içeriğe atla', 'Gezinmeye atla', 'Dil ve Erişilebilirlik', 'Diller', 'Erişilebilirlik', 'Kısayollar', 'Sayfayı sesli oku', 'Duraklat', 'Durdur', 'Tümünü sıfırla', 'Kapat', '30 dilde ara…', 'Google Çeviri’de aç ↗', 'AÇIK', 'KAPALI'],
    'ur': ['رسائی اور زبان', '30 زبانیں · مکمل ترجمہ · WCAG 2.2 AAA', 'مرکزی مواد پر جائیں', 'نیویگیشن پر جائیں', 'زبان اور رسائی', 'زبانیں', 'رسائی', 'شارٹ کٹس', 'صفحہ بلند آواز میں پڑھیں', 'روکیں', 'بند کریں', 'ری سیٹ کریں', 'بند کریں', '30 زبانیں تلاش کریں…', 'Google Translate میں کھولیں ↗', 'آن', 'آف'],
    'it': ['Accessibilità e lingua', '30 lingue · Traduzione completa · WCAG 2.2 AAA', 'Vai al contenuto principale', 'Vai alla navigazione', 'Lingua e accessibilità', 'Lingue', 'Accessibilità', 'Scorciatoie', 'Leggi la pagina ad alta voce', 'Pausa', 'Ferma', 'Ripristina tutto', 'Chiudi', 'Filtra 30 lingue…', 'Apri in Google Traduttore ↗', 'ON', 'OFF'],
    'th': ['การเข้าถึงและภาษา', '30 ภาษา · แปลทั้งหน้า · WCAG 2.2 AAA', 'ข้ามไปยังเนื้อหาหลัก', 'ข้ามไปยังเมนูนำทาง', 'ภาษาและการเข้าถึง', 'ภาษา', 'การเข้าถึง', 'คีย์ลัด', 'อ่านออกเสียงหน้านี้', 'หยุดชั่วคราว', 'หยุด', 'รีเซ็ตทั้งหมด', 'ปิด', 'ค้นหา 30 ภาษา…', 'เปิดใน Google แปลภาษา ↗', 'เปิด', 'ปิด'],
    'pl': ['Dostępność i język', '30 języków · Pełne tłumaczenie · WCAG 2.2 AAA', 'Przejdź do głównej treści', 'Przejdź do nawigacji', 'Język i dostępność', 'Języki', 'Dostępność', 'Skróty', 'Czytaj stronę na głos', 'Pauza', 'Stop', 'Resetuj wszystko', 'Zamknij', 'Filtruj 30 języków…', 'Otwórz w Tłumaczu Google ↗', 'WŁ', 'WYŁ'],
    'uk': ['Доступність і мова', '30 мов · Повний переклад · WCAG 2.2 AAA', 'Перейти до основного вмісту', 'Перейти до навігації', 'Мова і доступність', 'Мови', 'Доступність', 'Клавіші', 'Читати сторінку вголос', 'Пауза', 'Стоп', 'Скинути все', 'Закрити', 'Пошук серед 30 мов…', 'Відкрити в Google Перекладачі ↗', 'УВІМК', 'ВИМК'],
    'fa': ['دسترسی‌پذیری و زبان', '۳۰ زبان · ترجمه کامل · WCAG 2.2 AAA', 'پرش به محتوای اصلی', 'پرش به ناوبری', 'زبان و دسترسی‌پذیری', 'زبان‌ها', 'دسترسی‌پذیری', 'میان‌برها', 'خواندن صفحه با صدای بلند', 'مکث', 'توقف', 'بازنشانی همه', 'بستن', 'جستجو در ۳۰ زبان…', 'باز کردن در ترجمه گوگل ↗', 'روشن', 'خاموش'],
    'id': ['Aksesibilitas & Bahasa', '30 bahasa · Terjemahan penuh · WCAG 2.2 AAA', 'Lewati ke konten utama', 'Lewati ke navigasi', 'Bahasa & Aksesibilitas', 'Bahasa', 'Aksesibilitas', 'Pintasan', 'Bacakan halaman', 'Jeda', 'Berhenti', 'Atur ulang', 'Tutup', 'Cari 30 bahasa…', 'Buka di Google Terjemahan ↗', 'ON', 'OFF'],
    'nl': ['Toegankelijkheid & Taal', '30 talen · Volledige vertaling · WCAG 2.2 AAA', 'Ga naar hoofdinhoud', 'Ga naar navigatie', 'Taal & Toegankelijkheid', 'Talen', 'Toegankelijk', 'Sneltoetsen', 'Lees pagina voor', 'Pauze', 'Stop', 'Alles resetten', 'Sluiten', 'Filter 30 talen…', 'Openen in Google Translate ↗', 'AAN', 'UIT'],
    'he': ['נגישות ושפה', '30 שפות · תרגום מלא · WCAG 2.2 AAA', 'דלג לתוכן הראשי', 'דלג לניווט', 'שפה ונגישות', 'שפות', 'נגישות', 'קיצורים', 'קריאת העמוד בקול', 'השהה', 'עצור', 'איפוס הכל', 'סגור', 'חפש ב-30 שפות…', 'פתח ב-Google Translate ↗', 'פעיל', 'כבוי'],
    'sv': ['Tillgänglighet & Språk', '30 språk · Helöversättning · WCAG 2.2 AAA', 'Hoppa till huvudinnehåll', 'Hoppa till navigering', 'Språk & Tillgänglighet', 'Språk', 'Tillgänglig', 'Genvägar', 'Läs upp sidan', 'Pausa', 'Stoppa', 'Återställ allt', 'Stäng', 'Filtrera 30 språk…', 'Öppna i Google Översätt ↗', 'PÅ', 'AV']
  };

  var DEFAULTS = {
    lang: 'en',
    scale: '100',
    contrast: 'default',
    cvd: 'none',
    spacing: 'default',
    dyslexia: false,
    ruler: false,
    links: false,
    focus: false,
    simplify: false,
    hideMedia: false,
    targets: false,
    cursor: false,
    motion: (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) ? 'reduce' : 'default',
    ttsRate: 1.0
  };

  function loadPrefs() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        return Object.assign({}, DEFAULTS, parsed);
      }
    } catch (_) {}
    return Object.assign({}, DEFAULTS);
  }

  function savePrefs() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch (_) {}
  }

  var prefs = loadPrefs();
  var lastFocused = null;
  var activeTab = 'lang';
  var isSpeaking = false;
  var isPaused = false;
  var uiRoot = null;
  var drawerEl = null;
  var backdropEl = null;
  var footerSlotEl = null;
  var footerBtnEl = null;
  var liveEl = null;
  var rulerTop = null;
  var rulerBot = null;
  var rulerBand = null;
  var gtLoading = false;
  var gtReady = false;
  var gtError = false;
  var txStatusState = 'idle'; // idle | busy | ok | error
  var txStatusText = '';
  var pendingGtLang = null;
  var footerTimer = null;
  var drawerRendered = false;

  function getLangMeta(code) {
    for (var i = 0; i < LANGS.length; i++) {
      if (LANGS[i][0] === code) return LANGS[i];
    }
    return LANGS[0];
  }

  function t(idx) {
    var arr = UI_I18N[prefs.lang] || UI_I18N.en;
    return arr[idx] !== undefined ? arr[idx] : UI_I18N.en[idx];
  }

  function announce(msg) {
    if (!liveEl) return;
    liveEl.textContent = '';
    setTimeout(function () {
      liveEl.textContent = msg;
    }, 40);
  }

  function setTxStatus(state, text) {
    txStatusState = state;
    txStatusText = text;
    if (!drawerEl) return;
    var el = drawerEl.querySelector('#ua11y-tx-status');
    if (el) {
      el.setAttribute('data-state', state);
      el.textContent = text;
    }
  }

  /* -------------------------------------------------------------------
   * Google Translate Element Integration (real full-page translation)
   * ------------------------------------------------------------------- */
  function isIpOrLocalhost(host) {
    if (!host || host === 'localhost') return true;
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) return true;
    if (host.indexOf(':') >= 0) return true;
    return false;
  }

  function getDomainVariants() {
    var host = window.location.hostname || '';
    var variants = [''];
    if (!isIpOrLocalhost(host)) {
      var parts = host.split('.');
      if (parts.length >= 2) {
        var root = parts.slice(-2).join('.');
        variants.push(host);
        variants.push('.' + host);
        variants.push(root);
        variants.push('.' + root);
      }
    }
    return variants.filter(function (v, i, arr) { return arr.indexOf(v) === i; });
  }

  function hasGoogTransCookie() {
    return /(?:^|;\s*)googtrans=\/[^;]+/.test(document.cookie || '');
  }

  function clearGoogTransCookies() {
    getDomainVariants().forEach(function (dom) {
      var base = 'googtrans=; path=/; max-age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax';
      document.cookie = dom ? (base + '; domain=' + dom) : base;
    });
  }

  function setGoogTransCookie(langCode) {
    if (langCode === 'en') {
      clearGoogTransCookies();
      return;
    }
    var val = '/en/' + toGtCode(langCode);
    var host = window.location.hostname || '';
    document.cookie = 'googtrans=' + val + '; path=/; SameSite=Lax';
    if (!isIpOrLocalhost(host)) {
      var parts = host.split('.');
      if (parts.length >= 2) {
        var root = '.' + parts.slice(-2).join('.');
        document.cookie = 'googtrans=' + val + '; path=/; domain=' + root + '; SameSite=Lax';
      }
    }
  }

  function ensureGtHost() {
    var host = document.getElementById('ua11y-gt-host');
    if (!host) {
      host = document.createElement('div');
      host.id = 'ua11y-gt-host';
      host.className = 'notranslate';
      host.setAttribute('translate', 'no');
      host.setAttribute('aria-hidden', 'true');
      document.body.appendChild(host);
    }
    return host;
  }

  function applyComboValue(langCode, attempt) {
    var tries = attempt || 0;
    var gtCode = toGtCode(langCode);
    var combo = document.querySelector('#ua11y-gt-host select.goog-te-combo') || document.querySelector('select.goog-te-combo');
    if (combo) {
      var hasOpt = false;
      for (var i = 0; i < combo.options.length; i++) {
        if (combo.options[i].value === gtCode) { hasOpt = true; break; }
      }
      if (!hasOpt && tries < 25) {
        setTimeout(function () { applyComboValue(langCode, tries + 1); }, 180);
        return;
      }
      if (combo.value !== gtCode) {
        combo.value = gtCode;
        combo.dispatchEvent(new Event('change', { bubbles: true }));
      } else {
        combo.dispatchEvent(new Event('change', { bubbles: true }));
      }
      var meta = getLangMeta(langCode);
      setTxStatus('ok', 'Translating full page → ' + meta[1] + ' (' + meta[2] + ')');
      setTimeout(function () {
        // Re-assert RTL/LTR direction on document root for Arabic/Urdu/Persian/Hebrew
        document.documentElement.setAttribute('dir', meta[3]);
        document.documentElement.setAttribute('lang', meta[0]);
      }, 650);
      return;
    }
    if (tries < 40) {
      setTimeout(function () { applyComboValue(langCode, tries + 1); }, 200);
    } else {
      gtError = true;
      setTxStatus('error', 'Translator blocked by browser/ad-blocker — use link below.');
    }
  }

  function loadGoogleTranslate(targetLang) {
    if (targetLang === 'en') return;
    pendingGtLang = targetLang;
    setGoogTransCookie(targetLang);
    ensureGtHost();
    setTxStatus('busy', 'Translating full page…');

    if (gtReady) {
      applyComboValue(targetLang, 0);
      return;
    }

    if (!window.__ua11yGtInit) {
      window.__ua11yGtInit = function () {
        try {
          new window.google.translate.TranslateElement({
            pageLanguage: 'en',
            includedLanguages: INCLUDED_GT_LANGS,
            autoDisplay: false,
            multilanguagePage: true
          }, 'ua11y-gt-host');
          gtReady = true;
          gtLoading = false;
          if (pendingGtLang && pendingGtLang !== 'en') {
            applyComboValue(pendingGtLang, 0);
          }
        } catch (_) {
          gtLoading = false;
          gtError = true;
          setTxStatus('error', 'Translator failed to initialize — use link below.');
        }
      };
    }

    if (gtLoading) return;
    gtLoading = true;
    gtError = false;

    var script = document.createElement('script');
    script.id = 'ua11y-gt-script';
    script.src = 'https://translate.google.com/translate_a/element.js?cb=__ua11yGtInit';
    script.async = true;
    script.defer = true;
    script.onerror = function () {
      gtLoading = false;
      gtError = true;
      setTxStatus('error', 'Translator blocked by network/ad-blocker — use link below.');
    };
    document.head.appendChild(script);

    setTimeout(function () {
      if (!gtReady && gtLoading) {
        gtLoading = false;
        gtError = true;
        setTxStatus('error', 'Translator timed out — use link below.');
      }
    }, 10000);
  }

  function selectLanguage(langCode) {
    var meta = getLangMeta(langCode);
    var wasTranslated =
      document.documentElement.classList.contains('translated-ltr') ||
      document.documentElement.classList.contains('translated-rtl') ||
      hasGoogTransCookie() ||
      (prefs.lang !== 'en');

    prefs.lang = meta[0];
    applyDomPrefs();

    if (meta[0] === 'en') {
      pendingGtLang = null;
      clearGoogTransCookies();
      setTxStatus('ok', 'Original English');
      renderUI();
      announce('Language reset to English.');
      if (wasTranslated) {
        setTimeout(function () { window.location.reload(); }, 80);
      }
      return;
    }

    renderUI();
    loadGoogleTranslate(meta[0]);
    announce('Translating full page to ' + meta[2] + (meta[3] === 'rtl' ? ' (right to left)' : ''));
  }

  function applyDomPrefs() {
    var html = document.documentElement;
    var meta = getLangMeta(prefs.lang);
    html.setAttribute('lang', meta[0]);
    html.setAttribute('dir', meta[3]);
    html.setAttribute('data-ua11y-scale', prefs.scale);
    html.setAttribute('data-ua11y-contrast', prefs.contrast);
    html.setAttribute('data-ua11y-cvd', prefs.cvd);
    html.setAttribute('data-ua11y-spacing', prefs.spacing);
    html.setAttribute('data-ua11y-dyslexia', String(Boolean(prefs.dyslexia)));
    html.setAttribute('data-ua11y-ruler', String(Boolean(prefs.ruler)));
    html.setAttribute('data-ua11y-links', String(Boolean(prefs.links)));
    html.setAttribute('data-ua11y-focus', String(Boolean(prefs.focus)));
    html.setAttribute('data-ua11y-simplify', String(Boolean(prefs.simplify)));
    html.setAttribute('data-ua11y-hide-media', String(Boolean(prefs.hideMedia)));
    html.setAttribute('data-ua11y-targets', String(Boolean(prefs.targets)));
    html.setAttribute('data-ua11y-cursor', String(Boolean(prefs.cursor)));
    html.setAttribute('data-ua11y-motion', prefs.motion);
    savePrefs();
  }

  /* -------------------------------------------------------------------
   * Inline Footer Launcher (replaces floating button completely)
   * ------------------------------------------------------------------- */
  function createFooterLauncher() {
    if (footerSlotEl) return footerSlotEl;
    footerSlotEl = document.createElement('div');
    footerSlotEl.className = 'ua11y-footer-slot notranslate';
    footerSlotEl.setAttribute('translate', 'no');

    footerBtnEl = document.createElement('button');
    footerBtnEl.type = 'button';
    footerBtnEl.className = 'ua11y-footer-btn notranslate';
    footerBtnEl.setAttribute('translate', 'no');
    footerBtnEl.setAttribute('aria-haspopup', 'dialog');
    footerBtnEl.setAttribute('aria-expanded', 'false');
    footerBtnEl.setAttribute('aria-controls', 'ua11y-drawer');
    footerBtnEl.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<circle cx="12" cy="12" r="10"/>' +
        '<path d="M2 12h20"/>' +
        '<path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>' +
      '</svg>' +
      '<span class="ua11y-fab-label">' + t(4) + '</span>' +
      '<span class="ua11y-fab-badge">EN</span>';
    footerBtnEl.addEventListener('click', toggleDrawer);
    footerSlotEl.appendChild(footerBtnEl);
    return footerSlotEl;
  }

  function pickTargetFooter() {
    var footers = document.querySelectorAll('footer');
    if (!footers.length) return null;
    for (var i = footers.length - 1; i >= 0; i--) {
      var f = footers[i];
      if (f.closest('.ua11y-ui-root')) continue;
      if (f.offsetParent !== null || f.getClientRects().length > 0) return f;
    }
    return footers[footers.length - 1];
  }

  function ensureFooterLauncher() {
    if (footerSlotEl && footerSlotEl.isConnected) return;
    var footer = pickTargetFooter();
    if (!footer) return;
    var slot = createFooterLauncher();
    if (!footer.contains(slot)) {
      footer.appendChild(slot);
    }
    // Remove any accidental duplicates
    var extras = document.querySelectorAll('.ua11y-footer-slot');
    extras.forEach(function (node) {
      if (node !== slot) node.remove();
    });
  }

  function scheduleFooterCheck() {
    if (footerSlotEl && footerSlotEl.isConnected) return;
    if (footerTimer) return;
    footerTimer = setTimeout(function () {
      footerTimer = null;
      ensureFooterLauncher();
    }, 150);
  }

  // Screen-reader & semantic landmark hygiene pass (safe, non-destructive)
  function runA11yHygiene() {
    var main = document.querySelector('main, [role="main"], #main-content');
    if (main && !main.id) main.id = 'main-content';
    if (main && !main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
    var rootMain = !main && document.querySelector('#root');
    if (rootMain && !rootMain.id) rootMain.id = 'main-content';

    var nav = document.querySelector('nav');
    if (nav && !nav.getAttribute('aria-label')) nav.setAttribute('aria-label', 'Primary navigation');

    var header = document.querySelector('header');
    if (header && !header.getAttribute('role')) header.setAttribute('role', 'banner');

    var footer = document.querySelector('footer');
    if (footer && !footer.getAttribute('role')) footer.setAttribute('role', 'contentinfo');

    // Mark decorative ASCII/braille art blocks aria-hidden so blind users don't hear dot codes
    document.querySelectorAll('pre').forEach(function (pre) {
      if (pre.getAttribute('aria-live') || pre.hasAttribute('data-keep-sr')) return;
      var txt = (pre.textContent || '').slice(0, 400);
      var brailleCount = (txt.match(/[\u2800-\u28FF]/g) || []).length;
      if (brailleCount >= 12) {
        pre.setAttribute('aria-hidden', 'true');
      }
    });

    // Give fallback aria-label to icon-only buttons from title if missing
    document.querySelectorAll('button, a').forEach(function (el) {
      if (el.getAttribute('aria-label') || el.getAttribute('aria-labelledby')) return;
      var txt = (el.textContent || '').trim();
      if (!txt && el.getAttribute('title')) {
        el.setAttribute('aria-label', el.getAttribute('title'));
      }
    });
  }

  // Built-in Web Speech Read-Aloud Engine
  function pickVoice(ttsLang) {
    if (!('speechSynthesis' in window)) return null;
    var voices = window.speechSynthesis.getVoices() || [];
    var exact = voices.find(function (v) { return v.lang && v.lang.toLowerCase() === ttsLang.toLowerCase(); });
    if (exact) return exact;
    var base = ttsLang.split('-')[0].toLowerCase();
    return voices.find(function (v) { return v.lang && v.lang.toLowerCase().indexOf(base) === 0; }) || null;
  }

  function getReadableText() {
    var sel = window.getSelection ? String(window.getSelection()).trim() : '';
    if (sel.length > 3) return sel.slice(0, 6000);
    var container = document.querySelector('main, [role="main"], article, #root') || document.body;
    var clone = container.cloneNode(true);
    clone.querySelectorAll('.ua11y-ui-root, .ua11y-skip-links, .ua11y-footer-slot, #ua11y-gt-host, script, style, svg, canvas, pre[aria-hidden="true"], [aria-hidden="true"]').forEach(function (n) { n.remove(); });
    return (clone.innerText || clone.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 6000);
  }

  function stopSpeech() {
    if (!('speechSynthesis' in window)) return;
    try { window.speechSynthesis.cancel(); } catch (_) {}
    isSpeaking = false;
    isPaused = false;
    syncSpeechButtons();
  }

  function toggleReadAloud() {
    if (!('speechSynthesis' in window)) {
      announce('Speech synthesis is unavailable in this browser.');
      return;
    }
    if (isSpeaking && !isPaused) {
      window.speechSynthesis.pause();
      isPaused = true;
      announce('Reading paused.');
      syncSpeechButtons();
      return;
    }
    if (isSpeaking && isPaused) {
      window.speechSynthesis.resume();
      isPaused = false;
      announce('Reading resumed.');
      syncSpeechButtons();
      return;
    }
    var txt = getReadableText();
    if (!txt) {
      announce('No readable text found.');
      return;
    }
    stopSpeech();
    var meta = getLangMeta(prefs.lang);
    var u = new SpeechSynthesisUtterance(txt);
    u.lang = meta[4];
    u.rate = Number(prefs.ttsRate || 1.0);
    var v = pickVoice(meta[4]);
    if (v) u.voice = v;
    u.onend = function () { isSpeaking = false; isPaused = false; syncSpeechButtons(); announce('Finished reading.'); };
    u.onerror = function () { isSpeaking = false; isPaused = false; syncSpeechButtons(); };
    isSpeaking = true;
    isPaused = false;
    syncSpeechButtons();
    announce('Reading page aloud in ' + meta[2]);
    window.speechSynthesis.speak(u);
  }

  function syncSpeechButtons() {
    if (!drawerEl) return;
    var playBtn = drawerEl.querySelector('#ua11y-tts-play');
    if (playBtn) {
      playBtn.innerHTML = (isSpeaking && !isPaused) ? ('<span aria-hidden="true">⏸</span> ' + t(9)) : ('<span aria-hidden="true">▶</span> ' + t(8));
    }
  }

  function updateRuler(y) {
    if (!prefs.ruler || !rulerTop) return;
    var h = 76;
    var topY = Math.max(0, Math.min(window.innerHeight - h, y - h / 2));
    rulerTop.style.top = '0px';
    rulerTop.style.height = topY + 'px';
    rulerBand.style.top = topY + 'px';
    rulerBot.style.top = (topY + h) + 'px';
    rulerBot.style.height = Math.max(0, window.innerHeight - topY - h) + 'px';
  }

  function openDrawer() {
    if (!drawerRendered) {
      drawerRendered = true;
      renderUI();
    }
    lastFocused = document.activeElement;
    drawerEl.inert = false;
    drawerEl.removeAttribute('inert');
    drawerEl.classList.add('open');
    backdropEl.classList.add('open');
    drawerEl.setAttribute('aria-hidden', 'false');
    if (footerBtnEl) footerBtnEl.setAttribute('aria-expanded', 'true');
    setTimeout(function () {
      var closeBtn = drawerEl.querySelector('.ua11y-close');
      if (closeBtn) closeBtn.focus();
    }, 30);
    announce(t(0) + ' opened.');
  }

  function closeDrawer() {
    if (!drawerEl.classList.contains('open')) return;
    drawerEl.classList.remove('open');
    backdropEl.classList.remove('open');
    drawerEl.setAttribute('aria-hidden', 'true');
    drawerEl.inert = true;
    if (footerBtnEl) footerBtnEl.setAttribute('aria-expanded', 'false');
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    } else if (footerBtnEl) {
      footerBtnEl.focus();
    }
    announce(t(0) + ' closed.');
  }

  function toggleDrawer() {
    if (drawerEl.classList.contains('open')) closeDrawer();
    else openDrawer();
  }

  function focusMain() {
    var main = document.querySelector('#main-content, main, [role="main"]') || document.querySelector('#root, body');
    if (main) {
      if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
      main.focus({ preventScroll: false });
      main.scrollIntoView({ behavior: prefs.motion === 'reduce' ? 'auto' : 'smooth', block: 'start' });
      announce(t(2));
    }
  }

  function renderUI() {
    if (!uiRoot) return;
    var meta = getLangMeta(prefs.lang);
    var gtTarget = prefs.lang === 'en' ? 'es' : toGtCode(prefs.lang);
    var translateHref = 'https://translate.google.com/translate?sl=en&tl=' + encodeURIComponent(gtTarget) + '&u=' + encodeURIComponent(window.location.href);

    if (footerBtnEl) {
      footerBtnEl.setAttribute('aria-label', t(0) + ' (Alt+A)');
      var fl = footerBtnEl.querySelector('.ua11y-fab-label');
      var fb = footerBtnEl.querySelector('.ua11y-fab-badge');
      if (fl) fl.textContent = t(4);
      if (fb) fb.textContent = meta[0].toUpperCase();
    }

    var skipMain = document.getElementById('ua11y-skip-main');
    var skipNav = document.getElementById('ua11y-skip-nav');
    var skipOpen = document.getElementById('ua11y-skip-open');
    if (skipMain) skipMain.textContent = t(2);
    if (skipNav) skipNav.textContent = t(3);
    if (skipOpen) skipOpen.textContent = t(0);

    var statusLabel = txStatusText || (prefs.lang === 'en' ? 'Original English' : ('Translated → ' + meta[1]));
    var statusState = txStatusState === 'idle' ? (prefs.lang === 'en' ? 'ok' : 'busy') : txStatusState;

    var langButtonsHtml = LANGS.map(function (l) {
      var pressed = l[0] === prefs.lang;
      return '<button type="button" class="ua11y-lang-btn" data-lang="' + l[0] + '" data-search="' + (l[1] + ' ' + l[2] + ' ' + l[0]).toLowerCase() + '" aria-pressed="' + pressed + '" lang="' + l[0] + '" dir="' + l[3] + '">' +
        '<strong>' + l[1] + '</strong><small>' + l[2] + '</small></button>';
    }).join('');

    function toggleRow(key, label) {
      var on = Boolean(prefs[key]);
      return '<button type="button" class="ua11y-toggle" data-toggle="' + key + '" aria-pressed="' + on + '">' +
        '<span>' + label + '</span>' +
        '<span class="ua11y-state-pill">' + (on ? t(15) : t(16)) + '</span></button>';
    }

    function segBtns(attr, val, options) {
      return options.map(function (o) {
        return '<button type="button" class="ua11y-chip" data-' + attr + '="' + o[0] + '" aria-pressed="' + (String(val) === String(o[0])) + '">' + o[1] + '</button>';
      }).join('');
    }

    drawerEl.innerHTML =
      '<div class="ua11y-head">' +
        '<div><h2 id="ua11y-heading" class="ua11y-title">' + t(0) + '</h2>' +
        '<p class="ua11y-subtitle">' + t(1) + '</p></div>' +
        '<button type="button" class="ua11y-close" id="ua11y-close-btn" aria-label="' + t(12) + '">×</button>' +
      '</div>' +
      '<div class="ua11y-tabs" role="tablist" aria-label="' + t(0) + '">' +
        '<button type="button" role="tab" class="ua11y-tab" data-tab="lang" aria-selected="' + (activeTab === 'lang') + '">' + t(5) + ' (30)</button>' +
        '<button type="button" role="tab" class="ua11y-tab" data-tab="access" aria-selected="' + (activeTab === 'access') + '">' + t(6) + '</button>' +
        '<button type="button" role="tab" class="ua11y-tab" data-tab="keys" aria-selected="' + (activeTab === 'keys') + '">' + t(7) + '</button>' +
      '</div>' +
      '<div class="ua11y-body">' +
        '<div class="ua11y-panel ' + (activeTab === 'lang' ? 'active' : '') + '" role="tabpanel">' +
          '<div class="ua11y-group">' +
            '<h3 class="ua11y-group-title">' + t(5) + ' · LTR &amp; RTL</h3>' +
            '<div id="ua11y-tx-status" class="ua11y-tx-status" data-state="' + statusState + '" role="status">' + statusLabel + '</div>' +
            '<label for="ua11y-lang-search" class="ua11y-sr-only">' + t(13) + '</label>' +
            '<input id="ua11y-lang-search" class="ua11y-input" type="search" placeholder="' + t(13) + '" autocomplete="off">' +
            '<div class="ua11y-lang-grid" id="ua11y-lang-grid">' + langButtonsHtml + '</div>' +
            '<div class="ua11y-btn-row" style="margin-top:12px;">' +
              '<a class="ua11y-action secondary" href="' + translateHref + '" target="_blank" rel="noopener noreferrer">' + t(14) + '</a>' +
            '</div>' +
            '<p class="ua11y-note">Selecting any language translates the entire website in-place automatically (including headings, body copy, cards, and buttons) and sets RTL layout for Arabic, Urdu, Persian, and Hebrew. Select <strong>English</strong> to restore the original page. Fallback link above works if an ad-blocker blocks Google Translate.</p>' +
          '</div>' +
        '</div>' +
        '<div class="ua11y-panel ' + (activeTab === 'access' ? 'active' : '') + '" role="tabpanel">' +
          '<div class="ua11y-group">' +
            '<h3 class="ua11y-group-title">Screen Reader / Read Aloud</h3>' +
            '<div class="ua11y-btn-row">' +
              '<button type="button" class="ua11y-action" id="ua11y-tts-play"><span aria-hidden="true">▶</span> ' + t(8) + '</button>' +
              '<button type="button" class="ua11y-action secondary" id="ua11y-tts-stop"><span aria-hidden="true">■</span> ' + t(10) + '</button>' +
            '</div>' +
            '<label for="ua11y-rate" class="ua11y-note" style="display:flex;justify-content:space-between;margin-top:10px;"><span>Speed</span><strong id="ua11y-rate-val">' + Number(prefs.ttsRate).toFixed(1) + '×</strong></label>' +
            '<input id="ua11y-rate" class="ua11y-slider" type="range" min="0.7" max="2.0" step="0.1" value="' + prefs.ttsRate + '">' +
          '</div>' +
          '<div class="ua11y-group">' +
            '<h3 class="ua11y-group-title">Text Size (Zoom)</h3>' +
            '<div class="ua11y-seg">' + segBtns('scale', prefs.scale, [['90','90%'],['100','100%'],['115','115%'],['130','130%'],['150','150%'],['175','175%'],['200','200%']]) + '</div>' +
          '</div>' +
          '<div class="ua11y-group">' +
            '<h3 class="ua11y-group-title">Contrast (WCAG AAA)</h3>' +
            '<div class="ua11y-seg">' + segBtns('contrast', prefs.contrast, [['default','Default'],['high-dark','Dark AAA'],['high-light','Light AAA'],['invert','Invert']]) + '</div>' +
          '</div>' +
          '<div class="ua11y-group">' +
            '<h3 class="ua11y-group-title">Color-Blindness Filters (CVD)</h3>' +
            '<div class="ua11y-seg">' + segBtns('cvd', prefs.cvd, [['none','None'],['deuteranopia','Deuteranopia'],['protanopia','Protanopia'],['tritanopia','Tritanopia'],['mono','Mono']]) + '</div>' +
          '</div>' +
          '<div class="ua11y-group">' +
            '<h3 class="ua11y-group-title">Text Spacing (WCAG 1.4.12)</h3>' +
            '<div class="ua11y-seg">' + segBtns('spacing', prefs.spacing, [['default','Default'],['comfort','Comfort'],['wide','Wide']]) + '</div>' +
          '</div>' +
          '<div class="ua11y-group">' +
            '<h3 class="ua11y-group-title">Vision, Cognitive, Motion &amp; Motor</h3>' +
            '<div class="ua11y-toggle-list">' +
              toggleRow('dyslexia', 'Dyslexia-friendly font') +
              toggleRow('ruler', 'Reading ruler / focus mask') +
              toggleRow('focus', 'Enhanced focus rings') +
              toggleRow('links', 'Underline &amp; highlight links') +
              toggleRow('simplify', 'Simplified reading mode') +
              toggleRow('hideMedia', 'Hide images &amp; video') +
              toggleRow('targets', 'Large touch targets (48px+)') +
              toggleRow('cursor', 'Oversized high-contrast cursor') +
              '<button type="button" class="ua11y-toggle" data-motion="toggle" aria-pressed="' + (prefs.motion === 'reduce') + '">' +
                '<span>Reduce / stop motion</span>' +
                '<span class="ua11y-state-pill">' + (prefs.motion === 'reduce' ? t(15) : t(16)) + '</span></button>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="ua11y-panel ' + (activeTab === 'keys' ? 'active' : '') + '" role="tabpanel">' +
          '<div class="ua11y-group">' +
            '<h3 class="ua11y-group-title">Keyboard &amp; Screen-Reader Shortcuts</h3>' +
            '<ul class="ua11y-shortcuts">' +
              '<li><span>Open / close this menu</span><span class="ua11y-kbd">Alt + A</span></li>' +
              '<li><span>Read page / pause aloud</span><span class="ua11y-kbd">Alt + R</span></li>' +
              '<li><span>Skip to main content</span><span class="ua11y-kbd">Alt + S</span></li>' +
              '<li><span>Close menu &amp; return focus</span><span class="ua11y-kbd">Esc</span></li>' +
              '<li><span>Move between controls</span><span class="ua11y-kbd">Tab / Shift+Tab</span></li>' +
            '</ul>' +
            '<p class="ua11y-note">Decorative Braille/ASCII/canvas backgrounds are hidden from screen readers automatically. Windows High Contrast (<code>forced-colors</code>), OS <code>prefers-reduced-motion</code>, and <code>prefers-contrast</code> are respected out of the box.</p>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="ua11y-foot">' +
        '<button type="button" class="ua11y-action secondary" id="ua11y-reset-btn">' + t(11) + '</button>' +
        '<button type="button" class="ua11y-action" id="ua11y-done-btn">' + t(12) + '</button>' +
      '</div>';

    bindDrawerEvents();
    syncSpeechButtons();
  }

  function bindDrawerEvents() {
    var closeBtn = drawerEl.querySelector('#ua11y-close-btn');
    var doneBtn = drawerEl.querySelector('#ua11y-done-btn');
    var resetBtn = drawerEl.querySelector('#ua11y-reset-btn');
    if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
    if (doneBtn) doneBtn.addEventListener('click', closeDrawer);
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        var wasTranslated =
          document.documentElement.classList.contains('translated-ltr') ||
          document.documentElement.classList.contains('translated-rtl') ||
          hasGoogTransCookie() ||
          prefs.lang !== 'en';
        stopSpeech();
        clearGoogTransCookies();
        prefs = Object.assign({}, DEFAULTS);
        applyDomPrefs();
        setTxStatus('ok', 'Original English');
        renderUI();
        announce('All accessibility and language settings reset.');
        if (wasTranslated) {
          setTimeout(function () { window.location.reload(); }, 80);
        }
      });
    }

    drawerEl.querySelectorAll('.ua11y-tab').forEach(function (tab) {
      tab.addEventListener('click', function () {
        activeTab = tab.getAttribute('data-tab');
        renderUI();
        var next = drawerEl.querySelector('[data-tab="' + activeTab + '"]');
        if (next) next.focus();
      });
    });

    var searchIn = drawerEl.querySelector('#ua11y-lang-search');
    if (searchIn) {
      searchIn.addEventListener('input', function () {
        var q = searchIn.value.trim().toLowerCase();
        drawerEl.querySelectorAll('.ua11y-lang-btn').forEach(function (btn) {
          var hit = !q || btn.getAttribute('data-search').indexOf(q) >= 0;
          btn.style.display = hit ? 'flex' : 'none';
        });
      });
    }

    drawerEl.querySelectorAll('.ua11y-lang-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        selectLanguage(btn.getAttribute('data-lang'));
      });
    });

    drawerEl.querySelectorAll('[data-scale]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        prefs.scale = btn.getAttribute('data-scale');
        applyDomPrefs();
        renderUI();
        announce('Text size set to ' + prefs.scale + ' percent.');
      });
    });
    drawerEl.querySelectorAll('[data-contrast]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        prefs.contrast = btn.getAttribute('data-contrast');
        applyDomPrefs();
        renderUI();
        announce('Contrast mode set to ' + prefs.contrast + '.');
      });
    });
    drawerEl.querySelectorAll('[data-cvd]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        prefs.cvd = btn.getAttribute('data-cvd');
        applyDomPrefs();
        renderUI();
        announce('Color vision filter set to ' + prefs.cvd + '.');
      });
    });
    drawerEl.querySelectorAll('[data-spacing]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        prefs.spacing = btn.getAttribute('data-spacing');
        applyDomPrefs();
        renderUI();
        announce('Text spacing set to ' + prefs.spacing + '.');
      });
    });
    drawerEl.querySelectorAll('[data-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-toggle');
        prefs[key] = !prefs[key];
        applyDomPrefs();
        renderUI();
        if (key === 'ruler' && prefs.ruler) updateRuler(window.innerHeight / 2);
        announce(key + ' ' + (prefs[key] ? 'enabled' : 'disabled'));
      });
    });
    var motionBtn = drawerEl.querySelector('[data-motion="toggle"]');
    if (motionBtn) {
      motionBtn.addEventListener('click', function () {
        prefs.motion = prefs.motion === 'reduce' ? 'default' : 'reduce';
        applyDomPrefs();
        renderUI();
        announce('Reduced motion ' + (prefs.motion === 'reduce' ? 'enabled' : 'disabled'));
      });
    }

    var ttsPlay = drawerEl.querySelector('#ua11y-tts-play');
    var ttsStop = drawerEl.querySelector('#ua11y-tts-stop');
    var rateIn = drawerEl.querySelector('#ua11y-rate');
    if (ttsPlay) ttsPlay.addEventListener('click', toggleReadAloud);
    if (ttsStop) ttsStop.addEventListener('click', function () { stopSpeech(); announce('Reading stopped.'); });
    if (rateIn) {
      rateIn.addEventListener('input', function () {
        prefs.ttsRate = Number(rateIn.value);
        var rv = drawerEl.querySelector('#ua11y-rate-val');
        if (rv) rv.textContent = prefs.ttsRate.toFixed(1) + '×';
        savePrefs();
      });
    }
  }

  function injectSvgFilters() {
    var div = document.createElement('div');
    div.className = 'ua11y-svg-defs';
    div.setAttribute('aria-hidden', 'true');
    div.innerHTML =
      '<svg xmlns="http://www.w3.org/2000/svg">' +
        '<defs>' +
          '<filter id="ua11y-deuteranopia"><feColorMatrix type="matrix" values="0.625 0.375 0 0 0  0.7 0.3 0 0 0  0 0.3 0.7 0 0  0 0 0 1 0"/></filter>' +
          '<filter id="ua11y-protanopia"><feColorMatrix type="matrix" values="0.567 0.433 0 0 0  0.558 0.442 0 0 0  0 0.242 0.758 0 0  0 0 0 1 0"/></filter>' +
          '<filter id="ua11y-tritanopia"><feColorMatrix type="matrix" values="0.95 0.05 0 0 0  0 0.433 0.567 0 0  0 0.475 0.525 0 0  0 0 0 1 0"/></filter>' +
        '</defs>' +
      '</svg>';
    document.body.appendChild(div);
  }

  function mount() {
    applyDomPrefs();
    injectSvgFilters();

    // Skip links (first Tab stops, focus-only — invisible until focused)
    var skipWrap = document.createElement('div');
    skipWrap.className = 'ua11y-skip-links notranslate';
    skipWrap.setAttribute('translate', 'no');
    skipWrap.setAttribute('role', 'navigation');
    skipWrap.setAttribute('aria-label', 'Skip links');
    skipWrap.innerHTML =
      '<a href="#main-content" class="ua11y-skip" id="ua11y-skip-main">' + t(2) + '</a>' +
      '<a href="#site-nav" class="ua11y-skip" id="ua11y-skip-nav">' + t(3) + '</a>' +
      '<button type="button" class="ua11y-skip" id="ua11y-skip-open">' + t(0) + '</button>';
    document.body.insertBefore(skipWrap, document.body.firstChild);

    document.getElementById('ua11y-skip-main').addEventListener('click', function (e) { e.preventDefault(); focusMain(); });
    document.getElementById('ua11y-skip-nav').addEventListener('click', function (e) {
      e.preventDefault();
      var nav = document.querySelector('nav, #site-nav');
      if (nav) { nav.setAttribute('tabindex', '-1'); nav.focus(); }
    });
    document.getElementById('ua11y-skip-open').addEventListener('click', openDrawer);

    // UI Root (NO floating button!)
    uiRoot = document.createElement('div');
    uiRoot.className = 'ua11y-ui-root notranslate';
    uiRoot.setAttribute('translate', 'no');

    liveEl = document.createElement('div');
    liveEl.className = 'ua11y-sr-only';
    liveEl.setAttribute('aria-live', 'polite');
    liveEl.setAttribute('aria-atomic', 'true');
    uiRoot.appendChild(liveEl);

    backdropEl = document.createElement('div');
    backdropEl.className = 'ua11y-backdrop';
    backdropEl.addEventListener('click', closeDrawer);
    uiRoot.appendChild(backdropEl);

    drawerEl = document.createElement('aside');
    drawerEl.id = 'ua11y-drawer';
    drawerEl.className = 'ua11y-drawer notranslate';
    drawerEl.setAttribute('translate', 'no');
    drawerEl.setAttribute('role', 'dialog');
    drawerEl.setAttribute('aria-modal', 'true');
    drawerEl.setAttribute('aria-labelledby', 'ua11y-heading');
    drawerEl.setAttribute('aria-hidden', 'true');
    drawerEl.inert = true;
    uiRoot.appendChild(drawerEl);

    // Reading ruler layers
    rulerTop = document.createElement('div');
    rulerTop.className = 'ua11y-ruler-top';
    rulerBand = document.createElement('div');
    rulerBand.className = 'ua11y-ruler-band';
    rulerBot = document.createElement('div');
    rulerBot.className = 'ua11y-ruler-bot';
    document.body.appendChild(rulerTop);
    document.body.appendChild(rulerBand);
    document.body.appendChild(rulerBot);

    document.body.appendChild(uiRoot);
    ensureFooterLauncher();
    var initMeta = getLangMeta(prefs.lang);
    if (footerBtnEl) {
      footerBtnEl.setAttribute('aria-label', t(0) + ' (Alt+A)');
      var fb0 = footerBtnEl.querySelector('.ua11y-fab-badge');
      if (fb0) fb0.textContent = initMeta[0].toUpperCase();
    }
    runA11yHygiene();

    // Auto-load Google Translate if user previously chose a non-English language
    if (prefs.lang !== 'en') {
      loadGoogleTranslate(prefs.lang);
    } else if (hasGoogTransCookie()) {
      clearGoogTransCookies();
    }

    // Re-run footer mount & hygiene cleanly across SPA hydration / route changes
    setTimeout(function () { ensureFooterLauncher(); runA11yHygiene(); }, 700);
    setTimeout(function () { ensureFooterLauncher(); runA11yHygiene(); }, 2000);
    if ('MutationObserver' in window) {
      var obs = new MutationObserver(function () {
        scheduleFooterCheck();
      });
      obs.observe(document.body, { childList: true, subtree: true });
    }

    document.addEventListener('pointermove', function (e) {
      if (prefs.ruler) updateRuler(e.clientY);
    }, { passive: true });

    document.addEventListener('focusin', function (e) {
      if (prefs.ruler && e.target && e.target.getBoundingClientRect) {
        var r = e.target.getBoundingClientRect();
        updateRuler(r.top + r.height / 2);
      }
    });

    // Global keyboard shortcuts + dialog focus trap
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawerEl.classList.contains('open')) {
        e.preventDefault();
        closeDrawer();
        return;
      }
      if (e.altKey && !e.ctrlKey && !e.metaKey) {
        var k = e.key.toLowerCase();
        if (k === 'a') { e.preventDefault(); toggleDrawer(); return; }
        if (k === 'r') { e.preventDefault(); toggleReadAloud(); return; }
        if (k === 's') { e.preventDefault(); focusMain(); return; }
      }
      if (e.key === 'Tab' && drawerEl.classList.contains('open')) {
        var focusables = Array.prototype.slice.call(
          drawerEl.querySelectorAll('button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
        ).filter(function (el) { return el.offsetParent !== null && !el.disabled; });
        if (!focusables.length) return;
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
