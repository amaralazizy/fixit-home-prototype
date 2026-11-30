/* Mend it — content data.
   BRANDS is the single hotline table (brief v2, section I). Update numbers/hours here only;
   every screen and component reads from it. Text pairs are [English, Arabic]. */

/* schedule: per weekday (0 = Sunday … 6 = Saturday) -> [open, close] in Cairo time.
   null schedule = hours not confirmed, so no "Available now / Closed" status is shown. */
const DAILY = (o, c) => ({ 0: [o, c], 1: [o, c], 2: [o, c], 3: [o, c], 4: [o, c], 5: [o, c], 6: [o, c] });

const BRANDS = {
  samsung:   { name: ['Samsung', 'سامسونج'], hotline: '16580', site: 'samsung.com/eg/support/contact',
               hours: ['Daily 9:00–21:00', 'يوميًا 9:00–21:00'], schedule: DAILY('09:00', '21:00') },
  lg:        { name: ['LG', 'إل جي'], hotline: '19960', site: 'lg.com/eg_en/support/contact-us',
               hours: ['Sat–Thu 9:00–17:00', 'السبت–الخميس 9:00–17:00'],
               schedule: { 6: ['09:00', '17:00'], 0: ['09:00', '17:00'], 1: ['09:00', '17:00'], 2: ['09:00', '17:00'], 3: ['09:00', '17:00'], 4: ['09:00', '17:00'] } },
  toshiba:   { name: ['Toshiba', 'توشيبا'], hotline: '19319', site: 'elarabygroup.com', via: ['El Araby Group service', 'خدمة مجموعة العربي'] },
  sharp:     { name: ['Sharp', 'شارب'], hotline: '19319', site: 'sharpmea.com/service-centers', via: ['El Araby Group service', 'خدمة مجموعة العربي'] },
  tornado:   { name: ['Tornado', 'تورنيدو'], hotline: '19319', site: 'elarabygroup.com', via: ['El Araby Group service', 'خدمة مجموعة العربي'] },
  fresh:     { name: ['Fresh', 'فريش'], hotline: '19059', site: 'fresh.com.eg/en/contact', hours: ['After-sales 8:00–20:00', 'خدمة ما بعد البيع 8:00–20:00'] },
  beko:      { name: ['Beko', 'بيكو'], hotline: '16165', site: 'beko.com/eg-en/support/contact-us',
               hours: ['Mon–Fri 9:00–18:00', 'الاثنين–الجمعة 9:00–18:00'],
               schedule: { 1: ['09:00', '18:00'], 2: ['09:00', '18:00'], 3: ['09:00', '18:00'], 4: ['09:00', '18:00'], 5: ['09:00', '18:00'] } },
  bosch:     { name: ['Bosch', 'بوش'], hotline: '15196', site: 'bosch-home.com/eg',
               hours: ['Sat–Thu 9:00–19:00, Fri 10:00–19:00', 'السبت–الخميس 9:00–19:00، الجمعة 10:00–19:00'],
               schedule: { ...DAILY('09:00', '19:00'), 5: ['10:00', '19:00'] } },
  zanussi:   { name: ['Zanussi', 'زانوسي'], hotline: '19999', site: 'zanussi.com.eg' },
  ariston:   { name: ['Ariston', 'أريستون'], hotline: '19453', site: 'ariston.com/en-eg/support' },
  midea:     { name: ['Midea', 'ميديا'], hotline: '19111', site: 'midea.com/eg/support' },
  unionaire: { name: ['Unionaire', 'يونيون إير'], hotline: '19012', site: 'unionaire.com', hours: ['Sun–Thu (times: see brand site)', 'الأحد–الخميس (المواعيد: شوف موقع الماركة)'] },
  kiriazi:   { name: ['Kiriazi', 'كريازي'], hotline: '19091', site: 'kiriazi.com/contacts' },
  haier:     { name: ['Haier', 'هاير'], hotline: '15151', site: 'haier.com/eg/service-support',
               hours: ['Daily 8:00–22:00', 'يوميًا 8:00–22:00'], schedule: DAILY('08:00', '22:00') },
  philips:   { name: ['Philips', 'فيليبس'], hotline: '19900', site: 'philips.com.eg',
               hours: ['Sun–Thu 9:00–17:00', 'الأحد–الخميس 9:00–17:00'],
               schedule: { 0: ['09:00', '17:00'], 1: ['09:00', '17:00'], 2: ['09:00', '17:00'], 3: ['09:00', '17:00'], 4: ['09:00', '17:00'] } },
  whitewhale:{ name: ['White Whale', 'وايت ويل'], hotline: '19118', site: 'whitewhale.com.eg/Support' },
  blackdecker:{ name: ['Black+Decker', 'بلاك آند ديكر'], hotline: '0800 000 9537', site: 'blackanddecker.ae/support/contact-us',
               hours: ['Sun–Fri 7:00–17:00', 'الأحد–الجمعة 7:00–17:00'],
               schedule: { 0: ['07:00', '17:00'], 1: ['07:00', '17:00'], 2: ['07:00', '17:00'], 3: ['07:00', '17:00'], 4: ['07:00', '17:00'], 5: ['07:00', '17:00'] } },
};

/* Appliances: five brands each (brief v2, section B). */
const APPLIANCES = {
  washer:     { name: ['Washing machine', 'غسالة'], icon: 'washer', cat: 'laundry', brands: ['samsung', 'lg', 'toshiba', 'fresh', 'beko'] },
  fridge:     { name: ['Fridge', 'تلاجة'], icon: 'fridge', cat: 'kitchen', brands: ['samsung', 'lg', 'toshiba', 'sharp', 'fresh'] },
  microwave:  { name: ['Microwave', 'ميكروويف'], icon: 'microwave', cat: 'kitchen', brands: ['samsung', 'lg', 'sharp', 'toshiba', 'midea'] },
  oven:       { name: ['Oven and cooker', 'فرن وبوتاجاز'], icon: 'oven', cat: 'kitchen', brands: ['bosch', 'zanussi', 'beko', 'ariston', 'fresh'] },
  ac:         { name: ['Air conditioner', 'تكييف'], icon: 'ac', cat: 'climate', brands: ['lg', 'samsung', 'sharp', 'unionaire', 'midea'] },
  tv:         { name: ['TV', 'تليفزيون'], icon: 'tv', cat: 'media', brands: ['samsung', 'lg', 'toshiba', 'sharp', 'haier'] },
  heater:     { name: ['Water heater', 'سخان مياه'], icon: 'heater', cat: 'climate', brands: ['ariston', 'zanussi', 'bosch', 'unionaire', 'whitewhale'] },
  fan:        { name: ['Fan', 'مروحة'], icon: 'fan', cat: 'climate', brands: ['tornado', 'unionaire', 'kiriazi', 'fresh', 'midea'] },
  vacuum:     { name: ['Vacuum cleaner', 'مكنسة كهربائية'], icon: 'vacuum', cat: 'laundry', brands: ['philips', 'samsung', 'lg', 'beko', 'blackdecker'] },
  kettle:     { name: ['Kettle', 'غلاية مياه'], icon: 'kettle', cat: 'kitchen', brands: ['philips', 'toshiba', 'fresh', 'midea', 'blackdecker'] },
  dishwasher: { name: ['Dishwasher', 'غسالة أطباق'], icon: 'dishwasher', cat: 'laundry', brands: ['bosch', 'beko', 'lg', 'samsung', 'zanussi'] },
};
const COMMON = ['washer', 'fridge', 'ac', 'microwave', 'tv', 'heater'];
const CATEGORIES = [
  { id: 'kitchen', name: ['Kitchen', 'المطبخ'] },
  { id: 'laundry', name: ['Laundry and cleaning', 'الغسيل والتنظيف'] },
  { id: 'climate', name: ['Cooling and heating', 'التبريد والتدفئة'] },
  { id: 'media', name: ['Entertainment', 'الترفيه'] },
];

const PROBLEMS = [
  { id: 'power', name: ["Won't turn on", 'مش بيشتغل'] },
  { id: 'noise', name: ['Strange noise', 'صوت غريب'] },
  { id: 'leak', name: ['Leaking', 'بيسرّب مياه'] },
  { id: 'cool', name: ['Not cooling', 'مش بيبرّد'] },
  { id: 'code', name: ['Error code', 'كود خطأ'] },
];

/* Follow-up questions (max 3, one at a time, optional). */
const FOLLOWUPS = [
  { q: ['When did it start?', 'المشكلة بدأت إمتى؟'], a: [['Today', 'النهارده'], ['This week', 'الأسبوع ده'], ['Longer ago', 'من فترة أطول']] },
  { q: ['Do you see any lights or a display?', 'فيه أي لمبة أو شاشة منورة؟'], a: [['Yes', 'أيوه'], ['No', 'لأ'], ['Not sure', 'مش متأكد']] },
  { q: ['Any burning smell or sparks?', 'فيه ريحة حريق أو شرار؟'], a: [['Yes', 'أيوه'], ['No', 'لأ']] },
];

/* Diagnoses. Steps: one short instruction each, max 2 sentences. */
const DIAGNOSES = {
  washer: {
    cause: ['Clogged drain pump filter', 'فلتر طلمبة الصرف مسدود'],
    why: ['Lint, coins or hair block the filter, so water stays in the drum and the spin stops.', 'الوبر أو العملات أو الشعر بيسدّوا الفلتر، فالمياه بتفضل في الحلة والعصر بيقف.'],
    confidence: 'high', difficulty: 'easy', time: ['20–30 min', '20–30 دقيقة'], cost: ['EGP 0–150', '0–150 جنيه'],
    tools: [['Towels and a shallow tray', 'فوط وصينية واطية'], ['Flat screwdriver', 'مفك مسطح'], ['Rubber gloves', 'جوانتي كاوتش']],
    alt: { cause: ['Kinked or blocked drain hose', 'خرطوم الصرف مثني أو مسدود'], difficulty: 'easy' },
    steps: [
      { ic: 'plug', t: ['Unplug and close the water tap', 'افصل الكهربا واقفل محبس المية'], d: ['Pull the plug from the wall and close the tap behind the machine. Safety comes first.', 'اسحب الفيشة من الحيطة واقفل المحبس اللي ورا الغسالة. الأمان أولًا.'], warn: true },
      { ic: 'droplet', t: ['Get ready for water', 'جهّز مكان للمية'], d: ['Lay towels and a shallow tray under the bottom front corner. Some water will come out.', 'افرش فوط وحط صينية واطية تحت الركن الأمامي من تحت. هتنزل شوية مية.'] },
      { ic: 'search', t: ['Find the filter door', 'دوّر على باب الفلتر'], d: ['It is a small flap at the bottom front, usually on the right. Open it with a flat screwdriver.', 'هو غطا صغير تحت من قدّام، غالبًا ناحية اليمين. افتحه بمفك مسطح.'] },
      { ic: 'droplet', t: ['Drain the leftover water', 'صفّي المية الباقية'], d: ['Pull out the small hose, remove its cap and let the water flow into the tray. Close the cap when done.', 'طلّع الخرطوم الصغير وشيل غطاه وسيب المية تنزل في الصينية. اقفل الغطا لما تخلص.'] },
      { ic: 'wrench', t: ['Unscrew the filter', 'فك الفلتر'], d: ['Turn the filter counter-clockwise slowly. Keep the tray close, more water may come out.', 'لف الفلتر عكس عقارب الساعة بالراحة. خلّي الصينية قريبة، ممكن تنزل مية تاني.'] },
      { ic: 'sparkle', t: ['Clean the filter', 'نضّف الفلتر'], d: ['Remove lint, coins or hair and rinse the filter under the tap. Check the opening is clear.', 'شيل الوبر أو العملات أو الشعر واغسل الفلتر تحت الحنفية. اتأكد إن الفتحة نضيفة.'] },
      { ic: 'wrench', t: ['Put it back', 'رجّعه مكانه'], d: ['Screw the filter in clockwise until it is tight, then close the flap. A loose filter can leak.', 'اربط الفلتر مع عقارب الساعة لحد ما يتقفل كويس، واقفل الغطا. الفلتر المحلول ممكن يسرّب.'] },
      { ic: 'check', t: ['Test it', 'جرّبها'], d: ['Plug in, open the tap and run a short rinse and spin. Watch the filter door for leaks.', 'شغّل الكهربا وافتح المحبس وشغّل برنامج شطف وعصر قصير. راقب باب الفلتر لو فيه تسريب.'] },
    ],
  },
  fridge: {
    cause: ['Dusty condenser coils', 'ملفات المكثف عليها تراب'],
    why: ['Dust on the coils traps heat, so the fridge runs longer but cools less.', 'التراب على الملفات بيحبس الحرارة، فالتلاجة بتشتغل أكتر وتبرّد أقل.'],
    confidence: 'medium', difficulty: 'easy', time: ['30–45 min', '30–45 دقيقة'], cost: ['EGP 0', '0 جنيه'],
    tools: [['Vacuum with a brush tip', 'مكنسة بفرشة'], ['Soft brush', 'فرشة ناعمة'], ['Flashlight', 'كشاف']],
    alt: { cause: ['Worn door seal', 'جلدة الباب دايبة'], difficulty: 'medium' },
    steps: [
      { ic: 'plug', t: ['Unplug the fridge', 'افصل التلاجة'], d: ['Pull the plug from the wall. Keep the doors closed so food stays cold.', 'اسحب الفيشة من الحيطة. خلّي الأبواب مقفولة عشان الأكل يفضل بارد.'], warn: true },
      { ic: 'move', t: ['Pull it out gently', 'اسحبها لقدّام بالراحة'], d: ['Slide the fridge forward slowly, ideally with a second person. Don\'t pull on the cable.', 'اسحب التلاجة لقدّام بالراحة، والأحسن حد يساعدك. متشدّش من السلك.'] },
      { ic: 'search', t: ['Find the coils', 'دوّر على الملفات'], d: ['Look for black coils on the back or behind the bottom grille. Use the flashlight.', 'دوّر على ملفات سودا ورا التلاجة أو ورا الشبكة اللي تحت. استخدم الكشاف.'] },
      { ic: 'sparkle', t: ['Brush and vacuum the dust', 'نضّف التراب بالفرشة والمكنسة'], d: ['Brush the dust loose, then vacuum it away. Be gentle so you don\'t bend the coils.', 'فكّ التراب بالفرشة وبعدين اشفطه بالمكنسة. بالراحة عشان الملفات متتنيش.'] },
      { ic: 'wind', t: ['Clear the inside vents', 'فضّي فتحات الهوا من جوه'], d: ['Move food away from the back wall vents. Air needs space to flow.', 'بعّد الأكل عن فتحات الهوا في الضهر. الهوا محتاج مساحة يتحرك.'] },
      { ic: 'check', t: ['Plug in and wait', 'وصّلها واستنى'], d: ['Plug back in and set the middle setting. Check the cooling after 4 to 6 hours.', 'رجّع الفيشة واضبطها على الدرجة المتوسطة. شوف التبريد بعد 4 لـ 6 ساعات.'] },
    ],
  },
  ac: {
    cause: ['Clogged air filter', 'فلتر الهوا مسدود'],
    why: ['A dusty filter blocks airflow, so the room cools slowly and the unit works harder.', 'الفلتر المتّرب بيمنع الهوا، فالأوضة بتبرد ببطء والجهاز بيتعب.'],
    confidence: 'high', difficulty: 'easy', time: ['15–20 min', '15–20 دقيقة'], cost: ['EGP 0', '0 جنيه'],
    tools: [['Soft brush', 'فرشة ناعمة'], ['Mild soap', 'صابون خفيف'], ['Towel', 'فوطة']],
    alt: { cause: ['Low refrigerant gas', 'الفريون ناقص'], difficulty: 'hard' },
    steps: [
      { ic: 'plug', t: ['Turn off the power', 'اقفل الكهربا'], d: ['Switch off with the remote, then turn off its breaker or unplug it. Safety comes first.', 'اقفله بالريموت، وبعدين اقفل المفتاح بتاعه في اللوحة أو افصل الفيشة. الأمان أولًا.'], warn: true },
      { ic: 'search', t: ['Open the front panel', 'افتح الغطا الأمامي'], d: ['Lift the front panel from both sides until it clicks open. Don\'t force it.', 'ارفع الغطا الأمامي من الجنبين لحد ما يفتح. متضغطش عليه جامد.'] },
      { ic: 'move', t: ['Slide out the filters', 'طلّع الفلاتر'], d: ['Pull each mesh filter down and out. Note how they sit so you can refit them.', 'اسحب كل فلتر شبكة لتحت وبرّه. خد بالك كانوا راكبين إزاي.'] },
      { ic: 'droplet', t: ['Wash the filters', 'اغسل الفلاتر'], d: ['Rinse with lukewarm water and a little mild soap. Brush gently from the clean side.', 'اغسلهم بمية فاترة وشوية صابون خفيف. نضّف بالفرشة بالراحة.'] },
      { ic: 'sun', t: ['Let them dry fully', 'سيبهم ينشفوا خالص'], d: ['Shake off water and dry them in the shade. Wet filters can grow mould.', 'انفضهم من المية وسيبهم ينشفوا في الضل. الفلتر المبلول ممكن يعفّن.'] },
      { ic: 'check', t: ['Refit and test', 'ركّبهم وجرّب'], d: ['Slide the filters back, close the panel and power on. Set Cool at 24° for 15 minutes.', 'رجّع الفلاتر واقفل الغطا وشغّل. اضبطه تبريد على 24 لمدة 15 دقيقة.'] },
    ],
  },
  microwave: {
    unsafe: true,
    unsafeWhy: ['Microwaves store dangerous high voltage inside, even when unplugged. Never open the casing.', 'الميكروويف بيخزّن كهربا عالية جدًا جوّاه حتى وهو مفصول. متفتحش الغطا أبدًا.'],
    cause: ['Blown internal fuse', 'فيوز داخلي محروق'],
    why: ['A power surge or a faulty door switch can blow the fuse, so nothing lights up.', 'ارتفاع مفاجئ في الكهربا أو عطل في سويتش الباب ممكن يحرق الفيوز، فمفيش حاجة بتنور.'],
    confidence: 'medium', difficulty: 'hard', time: ['45–60 min (technician)', '45–60 دقيقة (فني)'], cost: ['EGP 150–600', '150–600 جنيه'],
    tools: [['A working lamp to test the socket', 'لمبة شغالة لتجربة البريزة']],
    alt: { cause: ['Faulty door switch', 'سويتش الباب عطلان'], difficulty: 'hard' },
    steps: [
      { ic: 'plug', t: ['Unplug it', 'افصله'], d: ['Pull the plug from the wall and wait a minute. Don\'t open any panel.', 'اسحب الفيشة واستنى دقيقة. متفتحش أي غطا.'], warn: true },
      { ic: 'zap', t: ['Test the socket', 'جرّب البريزة'], d: ['Plug a working lamp into the same socket. If it stays off, the problem is the socket or breaker.', 'وصّل لمبة شغالة في نفس البريزة. لو منورتش، المشكلة في البريزة أو المفتاح.'] },
      { ic: 'search', t: ['Check the door closes fully', 'اتأكد إن الباب بيتقفل كويس'], d: ['Open and close the door firmly. Wipe the latch area if food is stuck there.', 'افتح واقفل الباب كويس. امسح مكان القفل لو فيه بواقي أكل.'] },
      { ic: 'check', t: ['Test with a cup of water', 'جرّب بكوباية مية'], d: ['Plug in and heat a cup of water for 30 seconds. If it stays dead, call a technician.', 'وصّله وسخّن كوباية مية 30 ثانية. لو مشتغلش، كلّم فني.'] },
    ],
  },
  heater: {
    unsafe: true,
    unsafeWhy: ['Water heaters mix water, high power and pressure. Leave internal parts to a professional.', 'السخان فيه مية وكهربا عالية وضغط. سيب الأجزاء الداخلية للفني.'],
    cause: ['Tripped thermostat or failed heating element', 'الترموستات فصل أو السخان (الهيتر) بايظ'],
    why: ['Overheating can trip the safety thermostat, or the element can burn out with age and scale.', 'السخونة الزيادة ممكن تفصل الترموستات، أو الهيتر يتحرق مع الوقت والجير.'],
    confidence: 'medium', difficulty: 'hard', time: ['1–2 hours (technician)', 'ساعة لساعتين (فني)'], cost: ['EGP 300–900', '300–900 جنيه'],
    tools: [['Flashlight', 'كشاف']],
    alt: { cause: ['Breaker or wiring fault', 'عطل في المفتاح أو التوصيلات'], difficulty: 'hard' },
    steps: [
      { ic: 'plug', t: ['Switch it off', 'اقفله'], d: ['Turn the heater off at its switch and at the breaker. Don\'t touch it with wet hands.', 'اقفل السخان من المفتاح بتاعه ومن اللوحة. متلمسهوش وإيدك مبلولة.'], warn: true },
      { ic: 'zap', t: ['Check the breaker', 'بص على لوحة الكهربا'], d: ['If its breaker is down, switch it up once. If it trips again, stop and call a pro.', 'لو المفتاح بتاعه نازل، ارفعه مرة واحدة. لو فصل تاني، وقّف وكلّم فني.'] },
      { ic: 'droplet', t: ['Check the water supply', 'اتأكد من دخول المية'], d: ['Make sure the cold water valve to the heater is open. Run a hot tap to check flow.', 'اتأكد إن محبس المية الباردة للسخان مفتوح. افتح حنفية السخن وشوف المية نازلة.'] },
      { ic: 'clock', t: ['Wait and test', 'استنى وجرّب'], d: ['Switch it back on and wait one hour. If the water is still cold, call a technician.', 'شغّله تاني واستنى ساعة. لو المية لسه باردة، كلّم فني.'] },
    ],
  },
  generic: {
    cause: ['Power supply problem (plug, cable or socket)', 'مشكلة في الكهربا (الفيشة أو السلك أو البريزة)'],
    why: ['Most "won\'t work" problems start outside the appliance, at the socket, plug or breaker.', 'أغلب مشاكل "مش بيشتغل" بتبدأ برّه الجهاز، من البريزة أو الفيشة أو المفتاح.'],
    confidence: 'medium', difficulty: 'easy', time: ['10–15 min', '10–15 دقيقة'], cost: ['EGP 0–100', '0–100 جنيه'],
    tools: [['A working lamp or charger', 'لمبة أو شاحن شغال'], ['Flashlight', 'كشاف']],
    alt: { cause: ['Internal fault', 'عطل داخلي'], difficulty: 'hard' },
    steps: [
      { ic: 'plug', t: ['Unplug it', 'افصله'], d: ['Switch it off and pull the plug from the wall. Safety comes first.', 'اقفله واسحب الفيشة من الحيطة. الأمان أولًا.'], warn: true },
      { ic: 'search', t: ['Inspect the cable and plug', 'افحص السلك والفيشة'], d: ['Look for cracks, burns or loose pins. If you see damage, stop and call a pro.', 'دوّر على شروخ أو حروق أو سنون مخلخلة. لو فيه تلف، وقّف وكلّم فني.'] },
      { ic: 'zap', t: ['Test the socket', 'جرّب البريزة'], d: ['Plug a working lamp or charger into the same socket. No power means the socket is the problem.', 'وصّل لمبة أو شاحن شغال في نفس البريزة. لو مفيش كهربا، العيب في البريزة.'] },
      { ic: 'home', t: ['Check the breaker panel', 'بص على لوحة الكهربا'], d: ['Find the breaker for that room. If it is down, switch it up once.', 'دوّر على مفتاح الأوضة دي. لو نازل، ارفعه مرة واحدة.'] },
      { ic: 'check', t: ['Try another socket', 'جرّب بريزة تانية'], d: ['Plug the appliance into a socket you know works. Switch it on and test.', 'وصّل الجهاز في بريزة متأكد إنها شغالة. شغّله وجرّب.'] },
    ],
  },
};
const diagFor = (appliance) => DIAGNOSES[appliance] || DIAGNOSES.generic;

const GUIDES = [
  { appliance: 'washer', title: ['Clean a washing machine drain filter', 'تنضيف فلتر صرف الغسالة'] },
  { appliance: 'ac', title: ['Wash your AC air filters', 'غسيل فلاتر التكييف'] },
  { appliance: 'fridge', title: ['Dust the fridge condenser coils', 'تنضيف ملفات مكثف التلاجة'] },
  { appliance: 'tv', title: ['TV won\'t turn on: power checks', 'التليفزيون مش بيشتغل: افحص الكهربا'] },
];

const SAMPLE_REPAIRS = [
  { id: 'r1', appliance: 'washer', brand: 'lg', status: 'progress', step: 2, date: '2026-11-28' },
  { id: 'r2', appliance: 'ac', brand: 'samsung', status: 'fixed', date: '2026-11-12' },
  { id: 'r3', appliance: 'microwave', brand: 'sharp', status: 'notfixed', date: '2026-10-30' },
  { id: 'r4', appliance: 'fridge', brand: 'toshiba', status: 'fixed', date: '2026-10-02' },
];

const SAVED_APPLIANCES = [
  { appliance: 'washer', brand: 'lg', model: 'F4R5VYL0W' },
  { appliance: 'ac', brand: 'samsung', model: 'AR18TSHZ' },
  { appliance: 'fridge', brand: 'toshiba', model: '' },
];

const FAQ = [
  { cat: 'safety', q: ['Is it safe to repair appliances myself?', 'هل آمن إني أصلّح الأجهزة بنفسي؟'], a: ['Many small fixes are safe if you unplug first and follow each step. We flag repairs that need a pro with a red banner, and you can stop anytime.', 'تصليحات كتير بسيطة آمنة لو فصلت الكهربا الأول ومشيت خطوة بخطوة. وبننبهك بشريط أحمر لو التصليح محتاج فني، وتقدر توقف في أي وقت.'] },
  { cat: 'safety', q: ['Why do I unplug before every repair?', 'ليه لازم أفصل الكهربا قبل أي تصليح؟'], a: ['Electricity can hurt you even when the appliance is switched off. Unplugging removes the power fully.', 'الكهربا ممكن تأذيك حتى والجهاز مقفول. فصل الفيشة بيقطع الكهربا تمامًا.'] },
  { cat: 'diagnosis', q: ['How accurate is the diagnosis?', 'التشخيص دقيق قد إيه؟'], a: ['We show how sure we are: High, Medium or Low. A photo and a short description make it more accurate.', 'بنوضّح درجة تأكدنا: عالية أو متوسطة أو منخفضة. الصورة والوصف القصير بيخلّوه أدق.'] },
  { cat: 'diagnosis', q: ['What counts as a free diagnosis?', 'إيه اللي بيتحسب تشخيص مجاني؟'], a: ['Each result you receive counts as one. Cancelled or failed diagnoses don\'t count. You get 3 free every month.', 'كل نتيجة بتوصلك بتتحسب واحد. التشخيص اللي اتلغى أو فشل مش بيتحسب. ليك 3 مجانًا كل شهر.'] },
  { cat: 'repairs', q: ['Can I pause a repair and come back later?', 'ممكن أوقف التصليح وأكمّل بعدين؟'], a: ['Yes. Your progress saves automatically. Find it in Repairs or on the Home screen.', 'أيوه. تقدمك بيتحفظ تلقائيًا. هتلاقيه في التصليحات أو في الرئيسية.'] },
  { cat: 'repairs', q: ['Where do the brand hotlines come from?', 'أرقام خدمة العملاء جاية منين؟'], a: ['From each brand\'s official Egypt support page. Numbers can change, so check the brand\'s site before calling.', 'من صفحة الدعم الرسمية لكل ماركة في مصر. الأرقام ممكن تتغير، فاتأكد من موقع الماركة قبل ما تتصل.'] },
  { cat: 'billing', q: ['How do I cancel Mend it Plus?', 'ألغي Mend it Plus إزاي؟'], a: ['Go to Profile, then Subscription, and tap Cancel. You keep Plus until the end of the period you paid for.', 'روح للحساب، وبعدين الاشتراك، ودوس إلغاء. هتفضل معاك المزايا لآخر المدة اللي دفعتها.'] },
  { cat: 'billing', q: ['What do I get with Mend it Plus?', 'إيه اللي بآخده مع Mend it Plus؟'], a: ['Unlimited diagnoses, every guided fix, priority chat support and offline guides.', 'تشخيص بلا حدود، وكل خطوات التصليح، ودعم بالشات بأولوية، وأدلة تشتغل من غير نت.'] },
  { cat: 'account', q: ['How do I change the language?', 'أغيّر اللغة إزاي؟'], a: ['Go to Profile, then Language. Switch between Arabic and English anytime.', 'روح للحساب، وبعدين اللغة. تقدر تبدّل بين العربي والإنجليزي في أي وقت.'] },
  { cat: 'account', q: ['How do I delete my account?', 'أمسح حسابي إزاي؟'], a: ['Go to Profile, then Delete account. This removes your data and can\'t be undone.', 'روح للحساب، وبعدين مسح الحساب. ده بيمسح بياناتك ومينفعش يترجع.'] },
];
const FAQ_CATS = [
  { id: 'all', name: ['All', 'الكل'] },
  { id: 'safety', name: ['Safety', 'الأمان'] },
  { id: 'diagnosis', name: ['Diagnosis', 'التشخيص'] },
  { id: 'repairs', name: ['Repairs', 'التصليح'] },
  { id: 'billing', name: ['Billing', 'الدفع'] },
  { id: 'account', name: ['Account', 'الحساب'] },
];
const REPORT_TYPES = [
  { id: 'diag', name: ['Wrong diagnosis', 'تشخيص غلط'] },
  { id: 'unsafe', name: ['Unsafe step', 'خطوة مش آمنة'] },
  { id: 'bug', name: ['App bug', 'مشكلة في التطبيق'] },
  { id: 'billing', name: ['Billing', 'الدفع'] },
];

const SAFETY_TIPS = [
  ['Never open a microwave\'s casing. It can hold a dangerous charge even when unplugged.', 'متفتحش غطا الميكروويف أبدًا. ممكن يكون فيه كهربا خطيرة حتى وهو مفصول.'],
];

const PRICES = { monthly: 79, yearly: 569 }; // EGP. Yearly = 40% off 12 x monthly.
