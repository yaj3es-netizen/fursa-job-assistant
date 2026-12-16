// Fursa – UI strings (English / Arabic) and DOM localisation helpers.

export const STRINGS = {
  en: {
    appName: 'Fursa', tagline: 'Your bilingual job assistant',
    tabProfile: 'Profile', tabKeywords: 'Keywords', tabJobs: 'Jobs', tabTracker: 'Tracker', tabOutreach: 'Outreach', tabSettings: 'Settings',
    fillBtn: 'Fill form on this page', fillHint: 'Fills the application; you review and press Submit.',
    langToggle: 'العربية', themeToggle: 'Toggle theme', help: 'Help',
    // onboarding
    obTitle: 'Welcome to Fursa (فرصة)', obIntro: 'Find jobs faster, in Arabic and English. Fursa is built for fresh graduates in Saudi Arabia and the Gulf.',
    obP1: 'Upload your CV. It is read on your device and never uploaded.', obP2: 'Get broadened search keywords and open job searches in one click.',
    obP3: 'Fill applications automatically. You always review and press Submit yourself.', obP4: 'Track applications and get follow-up reminders.',
    obPrivacy: 'Your data stays in this browser. No account, no tracking, no servers.', obChooseLang: 'Choose language', obStart: 'Start: upload my CV', obSkip: 'Skip for now',
    // profile
    cvTitle: 'Your CV', cvDrop: 'Drop your CV here or click to choose (PDF, DOCX or TXT)', cvParsing: 'Reading your CV on this device…',
    cvParsed: 'CV read: {n} fields found. Check the details below and correct anything that is wrong.', cvError: 'Could not read this file: {e}',
    profileTitle: 'Profile details', completeness: 'Profile {n}% complete', saved: 'Saved', save: 'Save',
    fName: 'Full name', fFirst: 'First name', fLast: 'Last name', fEmail: 'Email', fPhone: 'Mobile', fCity: 'City', fCountry: 'Country',
    fNationality: 'Nationality', fIdType: 'ID / Iqama type', fNotice: 'Notice period', fSalary: 'Expected salary (SAR / month)', fRelocate: 'Willing to relocate',
    fGender: 'Gender (optional)', fUniversity: 'University', fDegree: 'Degree / major', fGradYear: 'Graduation year', fGpa: 'GPA', fLinkedin: 'LinkedIn', fGithub: 'GitHub',
    fPortfolio: 'Portfolio / website', fSkills: 'Skills (comma separated)', fExperience: 'Experience and internships (one per line)', fEducation: 'Education (one per line)',
    fSummary: 'Summary', fCover: 'Default cover letter (used by autofill)', fCoverGen: 'Generate from template', gcc: 'Gulf application details', links: 'Links', education: 'Education', more: 'Skills and experience',
    optNone: '—', optYes: 'Yes', optNo: 'No', optMale: 'Male', optFemale: 'Female', optPreferNot: 'Prefer not to say',
    idSaudi: 'Saudi National ID', idIqamaT: 'Iqama (transferable)', idIqamaNT: 'Iqama (not transferable)', idGcc: 'GCC National ID', idVisa: 'Visit visa / Passport', idOther: 'Other',
    nImmediate: 'Immediately', n2w: '2 weeks', n1m: '1 month', n2m: '2 months', n3m: '3 months',
    // keywords
    kwTitle: 'Search keywords', kwSuggest: 'Suggest from my CV', kwAi: 'Broaden with AI', kwAdd: 'Add', kwPlaceholder: 'Add a job title, e.g. محاسب or Data Analyst',
    kwEmpty: 'No keywords yet. Upload your CV or add a job title.', kwSuggested: '{n} keywords added from your CV.', kwSynonyms: 'Related titles (tap to add):',
    kwOnHint: 'Tap a keyword to switch it on or off. Only active keywords are used in searches.', locTitle: 'Locations', locCustom: 'Add another city', kwAiNeed: 'Turn on AI in Settings first.',
    kwAiAdded: '{n} AI keywords added.', srcCv: 'CV', srcDictionary: 'dictionary', srcGraduate: 'graduate', srcAi: 'AI', srcManual: 'you', remove: 'Remove',
    // jobs
    jobsSearchTitle: 'Search job boards', jobsSearchHint: 'Opens the board in a new tab with your keyword and location. Fursa does not read or automate these sites.',
    keyword: 'Keyword', location: 'Location', anyLocation: 'Saudi Arabia (all)', jadaratCopied: 'Keyword copied. Paste it into the Jadarat job title filter.',
    liveTitle: 'Live jobs from company career pages', liveHint: 'Public job feeds from {n} companies (Greenhouse, Lever, SmartRecruiters). Filtered by your active keywords and locations.',
    fetchJobs: 'Find matching jobs', fetching: 'Checking {done}/{total} company boards…', results: '{n} matching jobs', noResults: 'No matches. Try more keywords, add “Remote”, or remove a location.',
    hideSenior: 'Hide senior roles', filterPh: 'Filter results…', open: 'Open', saveTracker: 'Save', savedTracker: 'Saved ✓', shareWa: 'WhatsApp', match: 'match',
    boardsTitle: 'Company boards', boardsHint: 'Add a company that uses Greenhouse, Lever or SmartRecruiters: paste its board URL or type provider:token (e.g. greenhouse:stripe).',
    boardAdd: 'Add board', boardAdded: 'Board added ({n} jobs).', boardBad: 'Board not found or not public.', boardRemove: 'Remove', boardsReset: 'Reset to starter list', lastUpdated: 'Updated {t}',
    fetchErrors: '{n} boards could not be reached.',
    // tracker
    trTitle: 'Applications', trGoal: 'Applied today: {n} of {g}', trAddTitle: 'Add a job', trJobTitle: 'Job title', trCompany: 'Company', trUrl: 'Job link',
    trAddCurrent: 'Use current tab', trAdd: 'Add', trDuplicate: 'Already in your tracker.', trAdded: 'Added to tracker.', trEmpty: 'Nothing here yet. Save jobs from the Jobs tab or add one above.',
    stSaved: 'Saved', stApplied: 'Applied', stInterview: 'Interview', stOffer: 'Offer', stRejected: 'Rejected', all: 'All',
    trNotes: 'Notes', trFollow: 'Follow-up', trRemind: 'Remind me', trReminderSet: 'Reminder set for {d}.', trDelete: 'Delete', trConfirmDelete: 'Delete this job from your tracker?',
    trEmail: 'Email', trSavedOn: 'Saved {d}', trAppliedOn: 'Applied {d}', exportJson: 'Export JSON', exportCsv: 'Export CSV', importFile: 'Import JSON/CSV', imported: 'Imported {a} jobs ({s} duplicates skipped).',
    // outreach
    orTitle: 'Outreach', orJob: 'Job', orManual: '— Type company and role —', orCompany: 'Company', orRole: 'Role', orRecipient: 'Recipient name', orEmail: 'Recipient email',
    orTemplate: 'Template', tplApplication: 'Application email', tplFollowup: 'Follow-up after 7 days', tplThankyou: 'Thank-you after interview', tplNetworking: 'Networking message',
    orLang: 'Language', orSubject: 'Subject', orBody: 'Message', orGmail: 'Open in Gmail', orMailto: 'Open email app', orCopy: 'Copy', orCopied: 'Copied.', orWa: 'Share on WhatsApp',
    orAiCover: 'Write cover letter with AI', orAiWorking: 'Writing…', orSendNote: 'Fursa only opens a draft. You check it and press Send yourself.',
    orSummaryTitle: 'Daily summary', orSummaryHint: 'Send today’s progress to yourself or a mentor on WhatsApp.', orMyWa: 'WhatsApp number (optional, e.g. 9665XXXXXXXX)', orSummaryBtn: 'Share daily summary', orUseAsCover: 'Use as default cover letter', orCoverSaved: 'Saved as your default cover letter.',
    // settings
    stTitle: 'Settings', stLanguage: 'Language', stTheme: 'Theme', thSystem: 'System', thLight: 'Light', thDark: 'Dark', stGoal: 'Daily application goal', stReminder: 'Follow-up reminder after (days)',
    stAutofill: 'Autofill', stOverwrite: 'Overwrite fields that already have a value', stAts: 'Allow one-click fill on Greenhouse, Lever, Workday and SmartRecruiters', stAtsBtn: 'Allow', stAtsOk: 'Allowed ✓',
    stShortcut: 'Keyboard shortcut: Alt+Shift+F (change it at chrome://extensions/shortcuts)',
    stAi: 'AI assistant (optional)', stAiEnable: 'Use AI for keyword ideas and cover letters', stAiBase: 'API base URL (OpenAI-compatible)', stAiKey: 'API key', stAiModel: 'Model', stAiTest: 'Test connection',
    stAiOk: 'Connection works ✓', stAiFail: 'Connection failed: {e}', stAiNote: 'Your key is stored only in this browser and sent only to the URL above, and only when you use an AI button.', stAiPerm: 'Chrome will ask permission to contact this address.',
    stData: 'Your data', stExportAll: 'Download backup (JSON)', stImportAll: 'Restore backup', stDeleteAll: 'Delete all my data', stConfirmDelete: 'Delete your profile, keywords, tracker and settings? This cannot be undone.', stDeleted: 'All data deleted.', stRestored: 'Backup restored.',
    stPrivacy: 'Privacy', stPrivacyText: 'Fursa keeps everything in chrome.storage on this device. It has no servers, no analytics and no ads. Job feeds are fetched from public company APIs. Email and WhatsApp only open a draft for you to send. Autofill runs only when you ask, and never submits.',
    stHelp: 'Help & FAQ', stPrivacyPolicy: 'Privacy policy', version: 'Version {v}',
    // fill
    fillDone: '{n} fields filled. Please review and submit.', fillNone: 'No fillable fields found on this page.', fillBlocked: 'Fursa does not autofill on job boards such as LinkedIn, Indeed, Bayt, GulfTalent, Naukrigulf or Jadarat. Apply on the site yourself.',
    fillNoAccess: 'Fursa needs permission for this site first.', fillGrant: 'Allow on this site', fillNoTab: 'Open the application page in the current tab first.', fillNoProfile: 'Add your profile first (Profile tab).',
    toastFilled: '{n} fields filled. Please review and submit.', notifTitle: 'Follow-up reminder', notifBody: 'Time to follow up: {role} at {company}.',
    errGeneric: 'Something went wrong: {e}', offline: 'You seem to be offline.',
  },
  ar: {
    appName: 'فرصة', tagline: 'مساعدك الوظيفي بالعربية والإنجليزية',
    tabProfile: 'الملف', tabKeywords: 'الكلمات', tabJobs: 'الوظائف', tabTracker: 'المتابعة', tabOutreach: 'التواصل', tabSettings: 'الإعدادات',
    fillBtn: 'املأ نموذج هذه الصفحة', fillHint: 'يملأ نموذج التقديم، وأنت تراجعه وتضغط إرسال.',
    langToggle: 'English', themeToggle: 'تبديل المظهر', help: 'مساعدة',
    obTitle: 'مرحبًا بك في فرصة', obIntro: 'ابحث عن وظيفتك أسرع بالعربية والإنجليزية. صُممت فرصة لحديثي التخرج في السعودية والخليج.',
    obP1: 'ارفع سيرتك الذاتية، وستُقرأ على جهازك ولن تُرفع إلى أي مكان.', obP2: 'احصل على كلمات بحث موسّعة وافتح نتائج البحث بنقرة واحدة.',
    obP3: 'املأ طلبات التوظيف تلقائيًا، وأنت دائمًا من يراجع ويضغط إرسال.', obP4: 'تابع طلباتك واحصل على تذكيرات للمتابعة.',
    obPrivacy: 'بياناتك تبقى في هذا المتصفح. بلا حساب ولا تتبّع ولا خوادم.', obChooseLang: 'اختر اللغة', obStart: 'ابدأ برفع سيرتي الذاتية', obSkip: 'تخطَّ الآن',
    cvTitle: 'سيرتك الذاتية', cvDrop: 'اسحب سيرتك الذاتية هنا أو انقر للاختيار (PDF أو DOCX أو TXT)', cvParsing: 'جارٍ قراءة سيرتك الذاتية على جهازك…',
    cvParsed: 'تمت القراءة: وجدنا {n} حقلًا. راجع البيانات بالأسفل وصحّح ما يلزم.', cvError: 'تعذّرت قراءة الملف: {e}',
    profileTitle: 'بيانات الملف', completeness: 'اكتمال الملف {n}٪', saved: 'تم الحفظ', save: 'حفظ',
    fName: 'الاسم الكامل', fFirst: 'الاسم الأول', fLast: 'اسم العائلة', fEmail: 'البريد الإلكتروني', fPhone: 'الجوال', fCity: 'المدينة', fCountry: 'الدولة',
    fNationality: 'الجنسية', fIdType: 'نوع الهوية / الإقامة', fNotice: 'فترة الإشعار', fSalary: 'الراتب المتوقع (ريال شهريًا)', fRelocate: 'مستعد للانتقال',
    fGender: 'الجنس (اختياري)', fUniversity: 'الجامعة', fDegree: 'الدرجة / التخصص', fGradYear: 'سنة التخرج', fGpa: 'المعدل', fLinkedin: 'لينكدإن', fGithub: 'جيت هب',
    fPortfolio: 'معرض الأعمال / الموقع', fSkills: 'المهارات (افصل بينها بفاصلة)', fExperience: 'الخبرات والتدريب (سطر لكل خبرة)', fEducation: 'التعليم (سطر لكل مؤهل)',
    fSummary: 'نبذة', fCover: 'خطاب التقديم الافتراضي (يُستخدم في التعبئة)', fCoverGen: 'إنشاء من القالب', gcc: 'بيانات التقديم الخليجية', links: 'الروابط', education: 'التعليم', more: 'المهارات والخبرات',
    optNone: '—', optYes: 'نعم', optNo: 'لا', optMale: 'ذكر', optFemale: 'أنثى', optPreferNot: 'أفضّل عدم الذكر',
    idSaudi: 'هوية وطنية سعودية', idIqamaT: 'إقامة (قابلة للنقل)', idIqamaNT: 'إقامة (غير قابلة للنقل)', idGcc: 'هوية خليجية', idVisa: 'تأشيرة زيارة / جواز سفر', idOther: 'أخرى',
    nImmediate: 'فورًا', n2w: 'أسبوعان', n1m: 'شهر', n2m: 'شهران', n3m: '٣ أشهر',
    kwTitle: 'كلمات البحث', kwSuggest: 'اقترح من سيرتي', kwAi: 'وسّع بالذكاء الاصطناعي', kwAdd: 'إضافة', kwPlaceholder: 'أضف مسمى وظيفيًا، مثل: محاسب أو Data Analyst',
    kwEmpty: 'لا توجد كلمات بعد. ارفع سيرتك أو أضف مسمى وظيفيًا.', kwSuggested: 'أضيفت {n} كلمة من سيرتك.', kwSynonyms: 'مسميات مرتبطة (انقر للإضافة):',
    kwOnHint: 'انقر على الكلمة لتفعيلها أو إيقافها. تُستخدم الكلمات المفعّلة فقط في البحث.', locTitle: 'المواقع', locCustom: 'أضف مدينة أخرى', kwAiNeed: 'فعّل الذكاء الاصطناعي من الإعدادات أولًا.',
    kwAiAdded: 'أضيفت {n} كلمة بالذكاء الاصطناعي.', srcCv: 'السيرة', srcDictionary: 'القاموس', srcGraduate: 'خريج', srcAi: 'ذكاء', srcManual: 'أنت', remove: 'حذف',
    jobsSearchTitle: 'ابحث في مواقع التوظيف', jobsSearchHint: 'يفتح الموقع في تبويب جديد بكلمتك وموقعك. فرصة لا تقرأ هذه المواقع ولا تؤتمتها.',
    keyword: 'الكلمة', location: 'الموقع', anyLocation: 'السعودية (الكل)', jadaratCopied: 'نُسخت الكلمة. الصقها في خانة المسمى الوظيفي في جدارات.',
    liveTitle: 'وظائف مباشرة من صفحات الشركات', liveHint: 'مصادر وظائف عامة من {n} شركة (Greenhouse وLever وSmartRecruiters)، مفلترة بكلماتك ومواقعك المفعّلة.',
    fetchJobs: 'ابحث عن وظائف مناسبة', fetching: 'جارٍ فحص {done} من {total} صفحة شركة…', results: '{n} وظيفة مناسبة', noResults: 'لا توجد نتائج. جرّب كلمات أكثر، أو أضف «عن بعد»، أو احذف أحد المواقع.',
    hideSenior: 'إخفاء الوظائف القيادية', filterPh: 'فلترة النتائج…', open: 'فتح', saveTracker: 'حفظ', savedTracker: 'محفوظة ✓', shareWa: 'واتساب', match: 'تطابق',
    boardsTitle: 'صفحات الشركات', boardsHint: 'أضف شركة تستخدم Greenhouse أو Lever أو SmartRecruiters: الصق رابط صفحة الوظائف أو اكتب provider:token (مثل greenhouse:stripe).',
    boardAdd: 'إضافة', boardAdded: 'أضيفت الصفحة ({n} وظيفة).', boardBad: 'الصفحة غير موجودة أو غير عامة.', boardRemove: 'حذف', boardsReset: 'استعادة القائمة الأساسية', lastUpdated: 'آخر تحديث {t}',
    fetchErrors: 'تعذّر الوصول إلى {n} صفحة.',
    trTitle: 'طلباتي', trGoal: 'قدّمت اليوم: {n} من {g}', trAddTitle: 'أضف وظيفة', trJobTitle: 'المسمى الوظيفي', trCompany: 'الشركة', trUrl: 'رابط الوظيفة',
    trAddCurrent: 'استخدم التبويب الحالي', trAdd: 'إضافة', trDuplicate: 'هذه الوظيفة موجودة في قائمتك.', trAdded: 'أضيفت إلى المتابعة.', trEmpty: 'لا شيء هنا بعد. احفظ وظائف من تبويب الوظائف أو أضف واحدة بالأعلى.',
    stSaved: 'محفوظة', stApplied: 'تم التقديم', stInterview: 'مقابلة', stOffer: 'عرض', stRejected: 'مرفوضة', all: 'الكل',
    trNotes: 'ملاحظات', trFollow: 'المتابعة', trRemind: 'ذكّرني', trReminderSet: 'تم ضبط التذكير في {d}.', trDelete: 'حذف', trConfirmDelete: 'حذف هذه الوظيفة من المتابعة؟',
    trEmail: 'بريد', trSavedOn: 'حُفظت {d}', trAppliedOn: 'قُدّمت {d}', exportJson: 'تصدير JSON', exportCsv: 'تصدير CSV', importFile: 'استيراد JSON/CSV', imported: 'تم استيراد {a} وظيفة (تُجوهل {s} مكرر).',
    orTitle: 'التواصل', orJob: 'الوظيفة', orManual: '— اكتب الشركة والوظيفة —', orCompany: 'الشركة', orRole: 'الوظيفة', orRecipient: 'اسم المستلم', orEmail: 'بريد المستلم',
    orTemplate: 'القالب', tplApplication: 'رسالة تقديم', tplFollowup: 'متابعة بعد ٧ أيام', tplThankyou: 'شكر بعد المقابلة', tplNetworking: 'رسالة تواصل مهني',
    orLang: 'اللغة', orSubject: 'الموضوع', orBody: 'الرسالة', orGmail: 'افتح في Gmail', orMailto: 'افتح تطبيق البريد', orCopy: 'نسخ', orCopied: 'تم النسخ.', orWa: 'مشاركة عبر واتساب',
    orAiCover: 'اكتب خطاب تقديم بالذكاء الاصطناعي', orAiWorking: 'جارٍ الكتابة…', orSendNote: 'فرصة تفتح مسودة فقط، وأنت تراجعها وتضغط إرسال بنفسك.',
    orSummaryTitle: 'الملخص اليومي', orSummaryHint: 'أرسل تقدّم اليوم لنفسك أو لمرشدك عبر واتساب.', orMyWa: 'رقم واتساب (اختياري، مثل 9665XXXXXXXX)', orSummaryBtn: 'مشاركة الملخص اليومي', orUseAsCover: 'استخدمه كخطاب افتراضي', orCoverSaved: 'تم حفظه كخطاب التقديم الافتراضي.',
    stTitle: 'الإعدادات', stLanguage: 'اللغة', stTheme: 'المظهر', thSystem: 'حسب النظام', thLight: 'فاتح', thDark: 'داكن', stGoal: 'هدف التقديم اليومي', stReminder: 'تذكير المتابعة بعد (أيام)',
    stAutofill: 'التعبئة التلقائية', stOverwrite: 'استبدال الحقول التي تحتوي على قيمة', stAts: 'السماح بالتعبئة بنقرة على Greenhouse وLever وWorkday وSmartRecruiters', stAtsBtn: 'سماح', stAtsOk: 'مسموح ✓',
    stShortcut: 'اختصار لوحة المفاتيح: Alt+Shift+F (يمكن تغييره من chrome://extensions/shortcuts)',
    stAi: 'مساعد الذكاء الاصطناعي (اختياري)', stAiEnable: 'استخدم الذكاء الاصطناعي لاقتراح الكلمات وكتابة الخطابات', stAiBase: 'عنوان API الأساسي (متوافق مع OpenAI)', stAiKey: 'مفتاح API', stAiModel: 'النموذج', stAiTest: 'اختبار الاتصال',
    stAiOk: 'الاتصال يعمل ✓', stAiFail: 'فشل الاتصال: {e}', stAiNote: 'يُحفظ مفتاحك في هذا المتصفح فقط، ويُرسل إلى العنوان أعلاه فقط عند استخدامك لأزرار الذكاء الاصطناعي.', stAiPerm: 'سيطلب Chrome إذنًا للاتصال بهذا العنوان.',
    stData: 'بياناتك', stExportAll: 'تنزيل نسخة احتياطية (JSON)', stImportAll: 'استعادة نسخة احتياطية', stDeleteAll: 'حذف جميع بياناتي', stConfirmDelete: 'حذف ملفك وكلماتك وطلباتك وإعداداتك؟ لا يمكن التراجع.', stDeleted: 'تم حذف جميع البيانات.', stRestored: 'تمت استعادة النسخة الاحتياطية.',
    stPrivacy: 'الخصوصية', stPrivacyText: 'تحفظ فرصة كل شيء في chrome.storage على جهازك. لا خوادم ولا تحليلات ولا إعلانات. تُجلب الوظائف من واجهات عامة للشركات. البريد وواتساب يفتحان مسودة فقط لترسلها بنفسك. التعبئة تعمل عند طلبك فقط ولا ترسل الطلب أبدًا.',
    stHelp: 'المساعدة والأسئلة الشائعة', stPrivacyPolicy: 'سياسة الخصوصية', version: 'الإصدار {v}',
    fillDone: 'تمت تعبئة {n} حقول. راجعها ثم أرسل الطلب.', fillNone: 'لم نجد حقولًا قابلة للتعبئة في هذه الصفحة.', fillBlocked: 'فرصة لا تعبّئ تلقائيًا في مواقع التوظيف مثل LinkedIn وIndeed وبيت.كوم وGulfTalent وNaukrigulf وجدارات. قدّم بنفسك على الموقع.',
    fillNoAccess: 'تحتاج فرصة إذنًا لهذا الموقع أولًا.', fillGrant: 'اسمح على هذا الموقع', fillNoTab: 'افتح صفحة التقديم في التبويب الحالي أولًا.', fillNoProfile: 'أضف بيانات ملفك أولًا (تبويب الملف).',
    toastFilled: 'تمت تعبئة {n} حقول – راجعها ثم أرسل الطلب.', notifTitle: 'تذكير بالمتابعة', notifBody: 'حان وقت المتابعة: {role} في {company}.',
    errGeneric: 'حدث خطأ: {e}', offline: 'يبدو أنك غير متصل بالإنترنت.',
  },
};

let current = 'en';

export function detectLang(navLang) {
  return /^ar\b/i.test(navLang || (typeof navigator !== 'undefined' ? navigator.language : 'en')) ? 'ar' : 'en';
}

export function setLang(lang) { current = STRINGS[lang] ? lang : 'en'; return current; }
export function getLang() { return current; }

export function t(key, vars = {}, lang = current) {
  let s = STRINGS[lang]?.[key] ?? STRINGS.en[key] ?? key;
  for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v));
  return s;
}

/** Apply translations to [data-i18n], [data-i18n-placeholder], [data-i18n-title], [data-i18n-aria] and set dir/lang. */
export function applyI18n(root = document, lang = current) {
  const html = root.documentElement || document.documentElement;
  html.lang = lang;
  html.dir = lang === 'ar' ? 'rtl' : 'ltr';
  root.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n, {}, lang); });
  root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => { el.placeholder = t(el.dataset.i18nPlaceholder, {}, lang); });
  root.querySelectorAll('[data-i18n-title]').forEach((el) => { el.title = t(el.dataset.i18nTitle, {}, lang); });
  root.querySelectorAll('[data-i18n-aria]').forEach((el) => { el.setAttribute('aria-label', t(el.dataset.i18nAria, {}, lang)); });
}
