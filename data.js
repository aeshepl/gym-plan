// محتوى البرنامج كله هنا — التطبيق بيقرا منه
const CRYPTO = {
  salt: "q0zK9ty+cqt7X95OT0tPuw==",
  check: "wyUyEDQp+ykUTtn9YiSGfK1NP0/qte24RGwC2yUC",
  iterations: 150000
};

const START_DATE = "2026-09-24";

// ============ التمارين ============
const EX = {
  "knee-warmup": {
    en: "Knee Warm-up", ar: "تسخين الركبة", video: "knee-warmup",
    cues: ["Leg extension بوزن خفيف جدًا", "من 25 لـ 35 عدة متواصلين", "الهدف تسخين مش تعب"]
  },
  "leg-extension": {
    en: "Leg Extension", ar: "رفرفة أمامي", video: "leg-extension",
    cues: ["المخدة فوق الكاحل، وركبتك على محور الماكينة", "اطلع لفوق واعصر ثانية", "انزل في 3 ثواني"],
  },
  "leg-press": {
    en: "Leg Press", ar: "دفع رجل", video: "leg-press",
    cues: ["ضهرك ووسطك لازقين في المخدة طول الوقت", "انزل لحد 90° تقريبًا من غير ما وسطك يترفع", "متقفلش الركبة على الآخر فوق"],
    safe: "حمّل الطارات بإيدك الشمال بس، وافتح واقفل الأمان بالشمال"
  },
  "belt-squat": {
    en: "Belt Squat", ar: "سكوات بالحزام", video: "belt-squat",
    cues: ["الحزام على وسطك والوزن متعلق بين رجليك", "انزل سكوات وضهرك مفرود وصدرك لفوق", "إيديك على البار اللي قدامك للتوازن بس"],
    safe: "مفيش أي وزن على كتفك — ده بديل السكوات والهاك سكوات",
    alt: "لو الماكينة مش موجودة: Leg press برجل واحدة 3×10–12 لكل رجل"
  },
  "adduction": {
    en: "Adduction Machine", ar: "ضم الرجلين", video: "adduction",
    cues: ["ضهرك لازق في المسند", "ضم ببطء واعصر ثانية", "ارجع في 3 ثواني ومتسيبش الوزن يخبط"]
  },
  "abduction": {
    en: "Abduction Machine", ar: "فتح الرجلين", video: "abduction",
    cues: ["اقعد مفرود أو مايل لقدام شوية", "افتح لآخر مدى واعصر ثانية", "ارجع ببطء"]
  },
  "seated-calf": {
    en: "Seated Calf Raise", ar: "سمانة قاعد", video: "seated-calf",
    cues: ["انزل لآخر مدى واقف ثانيتين تحت", "اطلع لآخر مدى واعصر", "من غير نطنطة"],
    safe: "حط الطارات وارفع المسند بإيدك الشمال"
  },
  "leg-press-calf": {
    en: "Leg Press Calf Raise", ar: "سمانة على الـLeg press", video: "leg-press-calf",
    cues: ["صوابع رجلك على طرف المنصة والركبة مفرودة بس مش مقفولة", "انزل لآخر مدى وقف ثانيتين", "ادفع لفوق واعصر"],
    safe: "خلي الأمان مقفول لو ينفع، والتحميل بالشمال"
  },
  "seated-leg-curl": {
    en: "Seated Leg Curl", ar: "رفرفة خلفي قاعد", video: "seated-leg-curl",
    cues: ["المخدة فوق الكاحل ومخدة الفخد قافلة عليك كويس", "شد لتحت لآخر مدى واعصر ثانية", "ارجع في 3 ثواني"],
    safe: "بدل الـProne اللي كان في برنامجك: هنا دراعك مش ممدود قدام راسك، وكمان أحسن للخلفيات"
  },
  "hip-thrust": {
    en: "Hip Thrust Machine", ar: "هيب ثرست ماكينة", video: "hip-thrust-m",
    cues: ["ضهرك على المخدة والحزام على وسطك", "ادفع بكعبك واقفل فوق ثانية واعصر الجلوتس", "دقنك لتحت ومتقوّسش وسطك"],
    safe: "إيديك على المقابض جنب وسطك بس، متدفعش بيهم"
  },
  "back-extension": {
    en: "45° Back Extension", ar: "ظهر سفلي 45°", video: "back-extension-m",
    cues: ["إيديك متربعة على صدرك", "انزل ببطء واطلع لحد ما جسمك يبقى خط مستقيم بس", "متزوّدش لورا"],
    safe: "ممنوع الإيد ورا الراس. لو عايز تتقّل: طارة على صدرك وإيدك الشمال ماسكاها"
  },
  "sit-ups": {
    en: "Bench Sit-ups", ar: "بطن على البنش", video: "sit-ups",
    cues: ["إيديك متربعة على صدرك", "اطلع بالبطن مش بشد الرقبة", "انزل ببطء"],
    safe: "ممنوع الإيد ورا الراس"
  },
  "dead-bug": {
    en: "Dead Bug (Legs only)", ar: "ديد باج بالرجل بس", video: "dead-bug-m",
    cues: ["نام على ضهرك وإيديك على الأرض جنبك", "وسطك لازق في الأرض طول الوقت", "نزّل رجل وارجعها وبعدين التانية"],
    safe: "الإيدين ثابتين على الأرض، متطلعهمش فوق زي النسخة العادية"
  },
  "reverse-crunch": {
    en: "Reverse Crunch", ar: "بطن عكسي", video: "reverse-crunch-m",
    cues: ["نام على ضهرك وإيديك على الأرض جنبك", "اسحب ركبك لصدرك وارفع وسطك شوية", "انزل ببطء"],
    safe: "متمسكش حاجة ورا راسك"
  },
  "wrist-curl-seated": {
    en: "Seated DB Wrist Curl", ar: "رسغ قاعد (الكف لفوق)", video: "wrist-curl-seated",
    cues: ["ساعدك ساند على فخدك والرسغ برا الركبة", "نزّل الدمبل لآخر مدى وارجع اقفل واعصر", "الساعد ثابت، الحركة من الرسغ بس"],
    safe: "الدراعين الاتنين بنفس الوزن، والدراع مسنود فمفيش حمل على الكتف"
  },
  "reverse-wrist-curl": {
    en: "Reverse Wrist Curl", ar: "رسغ عكسي (الكف لتحت)", video: "reverse-wrist-curl",
    cues: ["ساعدك على البنش والكف لتحت", "ارفع ضهر إيدك لفوق ببطء", "وزن أخف من الرسغ العادي"]
  },
  "pro-supination": {
    en: "DB Pronation / Supination", ar: "لف الساعد", video: "pro-supination",
    cues: ["امسك الدمبل من طرف واحد (زي الشاكوش)", "ساعدك ساند على البنش أو فخدك", "لف ببطء يمين وشمال، وزن خفيف جدًا"]
  },
  "gripper": {
    en: "Hand Gripper", ar: "قبضة", video: "gripper",
    cues: ["اقفل لآخر ما يقفل وامسك ثانية", "افتح ببطء", "دراعك لازق في جنبك"]
  },
  "db-curl": {
    en: "Dumbbell Curl", ar: "باي دمبل", video: "db-curl",
    cues: ["الكوع لازق في جنبك وميتحركش لقدام", "اطلع واعصر ثانية وانزل في 3 ثواني", "من غير مرجحة"]
  },
  "hammer-curl": {
    en: "Seated Hammer Curl", ar: "هامر قاعد", video: "hammer-curl",
    cues: ["الكف في وش جسمك (مسكة الشاكوش)", "الكوع لازق في جنبك", "اقعد على بنش بضهر عشان متتمرجحش"]
  },
  "preacher-curl": {
    en: "DB Preacher Curl", ar: "باي على الإسكوت", video: "preacher-curl",
    cues: ["ضهر دراعك كله ساند على المخدة", "انزل ببطء ومتفردش الكوع بسرعة تحت", "دراع واحد في المرة"]
  },
  "one-arm-row": {
    en: "Single-arm Cable Row", ar: "سحب ظهر بدراع واحد", video: "one-arm-row",
    cues: ["الإيد التانية مرتاحة على فخدك", "اسحب لحد وسطك والكوع لازق في جنبك", "ارجع ببطء ومتلفّش جسمك"],
    safe: "في الرجوع متسيبش الكابل يشد دراعك لقدام لآخره، وقّف قبلها بشوية"
  },
  "one-arm-pushdown": {
    en: "Single-arm Pushdown", ar: "تراي بدراع واحد", video: "one-arm-pushdown",
    cues: ["الكوع لازق في جنبك", "افرد لآخر مدى واعصر", "الإيد التانية مرتاحة"]
  },
  // ---- المرحلة التانية: الجزء العلوي ----
  "close-row": {
    en: "Close-grip Seated Row", ar: "سحب ظهر أرضي مسكة ضيقة", video: "close-row",
    cues: ["المسكة الضيقة (المتوازية)، وضهرك مفرود", "اسحب لحد بطنك والكوع لازق في جنبك، واعصر ضهرك ثانية", "ارجع ببطء"],
    safe: "في الرجوع متميلش لقدام وتسيب الوزن يشد كتفك لآخره"
  },
  "chest-press": {
    en: "Machine Chest Press", ar: "ضغط صدر ماكينة", video: "chest-press",
    cues: ["الكرسي على ارتفاع يخلي المقابض في مستوى نص صدرك أو تحت شوية", "لو فيه مسكة متوازية (الكفوف في وش بعض) استعملها", "ادفع وافرد من غير ما تقفل الكوع بعنف"],
    safe: "أهم حاجة: في الرجوع وقّف لما الكوع يبقى في خط جسمك. متسيبش المقابض ترجع وراك وتعمل stretch للصدر. ابدأ الحركة والمقابض قدامك، مش من ورا"
  },
  "floor-press": {
    en: "DB Floor Press (Neutral)", ar: "ضغط دمبل على الأرض", video: "floor-press",
    cues: ["نام على الأرض ورجلك مثنية، والكفوف في وش بعض", "نزّل لحد ما ضهر دراعك يلمس الأرض وقف ثانية، وبعدين ادفع", "الكوع حوالي 45° من جسمك، مش مفتوح على الجنب"],
    safe: "الأرض بتوقّف الكوع قبل ما يرجع لورا، فده أأمن ضغط لكتفك دلوقتي. في الآخر نزّل الدمبل على صدرك ثم بطنك، متسيبهاش تقع على الجنب"
  },
  "cable-lateral": {
    en: "Cable Lateral Raise", ar: "كتف جانبي كابل", video: "cable-lateral",
    cues: ["دراع واحد في المرة، والكابل من تحت", "ارفع لقدام شوية مش على الجنب بالظبط (زاوية 30°)", "اطلع لحد تحت مستوى الكتف بشوية، وانزل ببطء"],
    safe: "متطلعش أعلى من مستوى الكتف ومتلفّش دراعك لبرا. وزن خفيف جدًا"
  },
  "db-lateral": {
    en: "DB Lateral Raise", ar: "كتف جانبي دمبل", video: "db-lateral",
    cues: ["ميلة بسيطة لقدام والكوع مثني شوية", "ارفع لقدام شوية (زاوية 30°) لحد تحت مستوى الكتف بشوية", "انزل في 3 ثواني"],
    safe: "في الفيديو بيطلع لمستوى الكتف؛ إنت وقّف قبلها بشوية. وزن خفيف"
  },
  "pushdown": {
    en: "Bar Triceps Pushdown", ar: "تراي بار على الكابل", video: "pushdown",
    cues: ["الكوعين لازقين في جنبك", "افرد لآخر مدى واعصر", "ارجع لحد زاوية 90° بس"]
  },
  "close-pulldown": {
    en: "Close-grip Lat Pulldown", ar: "سحب ظهر عالي مسكة ضيقة", video: "close-pulldown",
    cues: ["مسكة على عرض كتفك أو أضيق، والبار قدامك (مش ورا راسك أبدًا)", "اسحب لحد أعلى صدرك والكوع نازل لتحت ولقدام", "في الطلوع وقّف قبل ما دراعك يتفرد على الآخر"],
    safe: "ممنوع المسكة الواسعة. وزن خفيف أول أسبوعين"
  },
  "reverse-fly": {
    en: "Reverse Pec Deck", ar: "كتف خلفي ماكينة", video: "reverse-fly",
    cues: ["صدرك على المخدة والمقابض المتوازية", "افتح لحد ما دراعك يبقى في خط جسمك بالظبط، ووقف", "ارجع ببطء"],
    safe: "متعديش خط جسمك لورا. وزن خفيف"
  },
  "shrugs": {
    en: "DB Shrugs", ar: "ترابيس دمبل", video: "shrugs",
    cues: ["ارفع كتافك لودانك واعصر ثانية", "من غير ما تلف كتافك", "انزل ببطء"],
    safe: "ابدأ بوزن متوسط مش تقيل، لأن الدمبل بيشد الكتف لتحت. شيل الدمبل من الرف بالإيدين قريب من جسمك"
  },
  "rdl": {
    en: "DB Romanian Deadlift", ar: "رومانيان ديدليفت دمبل", video: "rdl",
    cues: ["ركبتك مثنية سنة، وانزل بوسطك لورا وضهرك مفرود", "الدمبل ماشي لازق في رجلك لحد نص السمانة تقريبًا", "اطلع بعصر الجلوتس"],
    safe: "ابدأ بوزن متوسط، لأن الدمبل المدلدل بيشد الكتف. شيله من الأرض بركبك مش بضهرك"
  },
  // ---- برنامج جيمياوي (المرحلة 3) ----
  "incline-db-press": {
    en: "Incline Dumbbell Press", ar: "صدر عالي دمبل", video: "incline-db-press",
    cues: ["البنش مايل 30° تقريبًا", "انزل ببطء في 2–3 ثواني لحد أعلى صدرك", "ادفع لفوق من غير ما تخبط الدمبلز في بعض"]
  },
  "chest-fly": {
    en: "Chest Flies Machine", ar: "فراشة صدر ماكينة", video: "chest-fly",
    cues: ["الكرسي على ارتفاع يخلي المقابض في مستوى صدرك", "اقفل قدام صدرك واعصر ثانية", "ارجع ببطء"]
  },
  "flat-db-press": {
    en: "Flat Dumbbell Press", ar: "صدر مستوي دمبل", video: "flat-db-press",
    cues: ["لوحي الكتف مضمومين ولازقين في البنش", "انزل ببطء لحد مستوى صدرك", "ادفع لفوق وفوق صدرك بالظبط"]
  },
  "incline-machine-press": {
    en: "Incline Chest Press (Machine)", ar: "صدر عالي ماكينة", video: "incline-machine-press",
    cues: ["الكرسي على ارتفاع يخلي المقابض في مستوى أعلى صدرك", "ادفع لقدام ولفوق شوية", "ارجع ببطء"]
  },
  "low-cable-fly": {
    en: "Low-to-High Cable Fly", ar: "فراشة كابل من تحت", video: "low-cable-fly",
    cues: ["البكرة تحت خالص، وميلة بسيطة لقدام", "اجمع إيديك قدام صدرك وإنت طالع لفوق", "إيدك تحت مستوى الكتف طول الوقت"],
    safe: "بديل آمن للفراشة: دراعك مش بيتفتح على الجنب في مستوى الكتف. في الرجوع إيدك متعديش خط جسمك لورا"
  },
  "db-shoulder-press": {
    en: "Dumbbell Shoulder Press", ar: "ضغط كتف دمبل", video: "db-shoulder-press",
    cues: ["اقعد على بنش بضهر مفرود", "ادفع لفوق من غير ما تقفل الكوع", "انزل ببطء لحد مستوى ودنك"]
  },
  "landmine-press": {
    en: "Standing Landmine Press", ar: "ضغط لاندماين واقف", video: "landmine-press",
    cues: ["طرف البار في الركنة أو الـLandmine، والطرف التاني في إيدك قدام كتفك", "ادفع لقدام ولفوق في خط مايل", "انزل ببطء لحد مستوى كتفك"],
    safe: "بديل آمن لضغط الكتف: دراعك ماشي قدامك مش على الجنب، فكتفك مش بيروح لوضع الرمي. ابدأ بالبار فاضي"
  },
  "cable-overhead-tri": {
    en: "Cable Overhead Triceps", ar: "تراي فوق الراس كابل", video: "cable-overhead-tri",
    cues: ["ضهرك للكابل وميلة لقدام", "الكوع ثابت جنب راسك، وافرد لقدام", "ارجع ببطء"]
  },
  "neutral-pulldown": {
    en: "Neutral Lat Pulldown", ar: "سحب ظهر عالي متوازي", video: "neutral-pulldown",
    cues: ["المسكة المتوازية الواسعة زي الفيديو", "اسحب لحد أعلى صدرك والكوع نازل لتحت", "اطلع ببطء"]
  },
  "wide-row": {
    en: "Seated Row Wide Grip", ar: "سحب أرضي مسكة واسعة", video: "wide-row",
    cues: ["مسكة واسعة على البار", "اسحب لحد أسفل صدرك واعصر لوحي الكتف", "ارجع ببطء"]
  },
  "straight-arm-pulldown": {
    en: "Straight Arm Pulldown", ar: "سحب دراع مفرود", video: "straight-arm-pulldown",
    cues: ["ميلة بسيطة لقدام والدراع مفرود تقريبًا", "اسحب البار لحد فخدك بضهرك", "ارجع ببطء"]
  },
  "incline-db-curl": {
    en: "Incline Dumbbell Curl", ar: "باي دمبل على بنش مايل", video: "incline-db-curl",
    cues: ["البنش مايل 45–60°", "الكوع ثابت، واطلع واعصر", "انزل ببطء"]
  },
  "ez-cable-curl": {
    en: "EZ Bar Cable Curl (Wide Grip)", ar: "باي كابل بار EZ مسكة واسعة", video: "ez-cable-curl",
    cues: ["الكوعين لازقين في جنبك", "اطلع واعصر ثانية", "انزل ببطء"]
  },
  "cable-wrist-curl": {
    en: "Cable Wrist Curl", ar: "رسغ كابل", video: "cable-wrist-curl",
    cues: ["الساعد ثابت، والحركة من الرسغ بس", "نزّل لآخر مدى واقفل واعصر", "وزن خفيف وعدات نضيفة"]
  },
  "hack-squat": {
    en: "Hack Squat", ar: "هاك سكوات", video: "hack-squat",
    cues: ["رجلك في نص المنصة على عرض الكتف", "انزل لحد 90° أو أعمق لو مريح", "ادفع بكعبك"]
  },
  "prone-leg-curl": {
    en: "Prone Leg Curl", ar: "رفرفة خلفي نايم", video: "prone-leg-curl",
    cues: ["المخدة فوق الكاحل", "شد لفوق لآخر مدى واعصر ثانية", "انزل في 3 ثواني"]
  },
  // استريتشات
  "stretch-quads": {
    en: "Quads Stretch", ar: "استريتش أماميات", video: "stretch-quads",
    cues: ["اسند بإيدك الشمال", "لو مسكك لرجلك اليمين بإيدك اليمين بيوجع الكتف: نام على جنبك الشمال واستعمل فوطة"]
  },
  "stretch-hams": {
    en: "Hamstrings Stretch", ar: "استريتش خلفيات", video: "stretch-hams",
    cues: ["انزل لقدام وضهرك مفرود", "إيديك مدلدلة من غير وزن"]
  },
  "stretch-figure4": {
    en: "Figure-4 Glute Stretch", ar: "استريتش جلوتس (نايم)", video: "stretch-figure4",
    cues: ["نام على ضهرك وحط كاحل على ركبة الرجل التانية", "اسحب الفخد ناحيتك براحة", "بدل استريتش الجلوتس القديم اللي كان ساند فيه على إيده ورا"]
  },
  "stretch-calves": {
    en: "Calves Stretch", ar: "استريتش سمانة", video: "stretch-calves",
    cues: ["اقف على طرف سلمة وسيب كعبك ينزل", "امسك بإيدك الشمال على مستوى صدرك، مش فوق راسك زي الفيديو"]
  },
  "stretch-forearm": {
    en: "Forearm Stretch", ar: "استريتش ساعد", video: "stretch-forearm",
    cues: ["دراعك تحت مستوى الكتف شوية", "اسحب الصوابع براحة"]
  }
};

// ============ علامات الريسك ============
// high = «ريسك» (وضع الرمي أو فوق الراس) • med = «ريسك بسيط» (آمن لو اتلعب بالشروط) • alt = البديل الآمن
const RISK = {
  "incline-db-press": { level: "high", why: "تحت الحركة الكوع بيرجع ورا جسمك ودراعك مفتوح وملفوف لبرا، وده نفس وضع الخلع. ولما تتعب الدمبل ممكن يشد الكتف لتحت.", alt: "incline-machine-press" },
  "chest-fly": { level: "high", why: "دراعك مفتوح على الجنب في مستوى الكتف وبيرجع لورا: ده بالظبط وضع الرمي اللي فيه الليميتيشن.", alt: "low-cable-fly" },
  "flat-db-press": { level: "high", why: "تحت الحركة الكوع بيرجع ورا جسمك والدمبل بيلف دراعك لبرا. وفي آخر المجموعة الدمبل لو وقع على الجنب ممكن يطلّع الكتف.", alt: "floor-press" },
  "db-shoulder-press": { level: "high", why: "ضغط فوق الراس ودراعك مفتوح وملفوف لبرا: ده أخطر وضع لكتفك دلوقتي، والليميتيشن مش هيخليك توصله صح.", alt: "landmine-press" },
  "cable-overhead-tri": { level: "high", why: "دراعك فوق راسك والكابل بيشدّه لورا في آخر الحركة.", alt: "one-arm-pushdown" },
  "neutral-pulldown": { level: "high", why: "المسكة الواسعة فوق الراس بتفتح دراعك على الجنب وتلفّه لبرا: وضع الرمي.", alt: "close-pulldown" },
  "incline-db-curl": { level: "high", why: "دراعك متدلدل ورا جسمك، وده بيشد مقدمة الكتف ووتر الباي الطويل، واللي كان حواليه سوايل في الرنين.", alt: "hammer-curl" },
  "hack-squat": { level: "high", why: "المقابض جنب راسك بتحط كتفك في وضع الرمي وإنت شايل وزن تقيل. لو هتلعبه امسك المقابض اللي تحت لو موجودة.", alt: "belt-squat" },
  "chest-press": { level: "med", why: "آمن لو الكوع موقفش ورا خط جسمك في الرجوع. ابدأ والمقابض قدامك." },
  "incline-machine-press": { level: "med", why: "أأمن من الدمبل، بس متسيبش المقابض ترجع ورا خط جسمك.", alt: "chest-press" },
  "wide-row": { level: "med", why: "الكوع بيتفتح في مستوى الكتف وبيرجع ورا جسمك. وقّف والكوع في خط جسمك.", alt: "close-row" },
  "straight-arm-pulldown": { level: "med", why: "الحركة بتبدأ ودراعك فوق راسك. ابدأ من مستوى وشك مش من فوق خالص.", alt: "one-arm-row" },
  "close-pulldown": { level: "med", why: "فوق الراس بمسكة ضيقة. في الطلوع وقّف قبل ما دراعك يتفرد على الآخر." },
  "reverse-fly": { level: "med", why: "متعديش بدراعك خط جسمك لورا." },
  "db-lateral": { level: "med", why: "لحد مستوى الكتف بس، ومتلفّش دراعك لبرا.", alt: "cable-lateral" },
  "cable-lateral": { level: "med", why: "لحد مستوى الكتف بس، ومتلفّش دراعك لبرا." },
  "prone-leg-curl": { level: "med", why: "دراعك ممدود قدام راسك وإنت ماسك المقابض. امسك المقابض اللي جنب المخدة لو موجودة.", alt: "seated-leg-curl" },
  "shrugs": { level: "med", why: "الدمبل بيشد الكتف لتحت. وزن متوسط، وشيله من الرف قريب من جسمك." },
  "rdl": { level: "med", why: "الوزن المدلدل بيشد الكتف لتحت. ابدأ بوزن متوسط." }
};
for (const [k, r] of Object.entries(RISK)) EX[k].risk = r;

// ============ الحصص ============
// kind: warm | lift | cardio | stretch
// gate: بيظهر بس لما تفعّله من الإعدادات • hideWhen: بيختفي لما الـgate ده يتفعّل
const WARM_GYM = { kind: "task", text: "5–8 دقايق عجلة أو مشي خفيف", sub: "على المشاية امسك بالشمال بس لو محتاج" };
const WARM_KNEE = { kind: "lift", key: "knee-warmup", ex: "knee-warmup", sets: 1, reps: "25–35", rest: 60 };
const WARM_PHYSIO = { kind: "task", text: "تمارين الفيزيو بتاعتك كتسخين — 5 دقايق", sub: "تمارين الأستك أو الحركة اللي الفيزيو مديهالك، بخفة. الهدف تسخين الكتف مش تعبه" };
const WARM_WALK = { kind: "task", text: "مشاية 5–10 دقايق", sub: "مشي خفيف تسخين" };
const TREADMILL = { kind: "cardio", key: "treadmill-20", min: 20, text: "مشاية 20 دقيقة بعد التمرين", steps: ["سرعة 5–7", "ميل 0، ولو عايز تحرق أكتر خليه 5–8%"], sub: "متسندش على الجوانب" };
const STRETCH_LEGS = { kind: "stretch", items: ["stretch-quads", "stretch-hams", "stretch-figure4", "stretch-calves"], hold: "30–60 ثانية لكل استريتش" };
const STRETCH_ARMS = { kind: "stretch", items: ["stretch-forearm", "stretch-hams", "stretch-quads"], hold: "30–60 ثانية لكل استريتش" };

const SESSIONS = {
  legsA: {
    title: "رجل A", sub: "أماميات • ضم • سمانة • بطن",
    blocks: [
      { title: "تسخين", items: [WARM_GYM, WARM_KNEE] },
      { title: "التمرين", items: [
        { kind: "lift", key: "leg-extension", ex: "leg-extension", sets: 3, reps: "10–12", rest: 90, note: "قبلهم مجموعتين خفاف تسخين" },
        { kind: "lift", key: "leg-press-q", ex: "leg-press", sets: 4, reps: "10–12", rest: 150, note: "رجلك في النص وعرض الكتف ← تركيز أماميات" },
        { kind: "lift", key: "belt-squat", ex: "belt-squat", sets: 3, reps: "10–12", rest: 120 },
        { kind: "lift", key: "adduction", ex: "adduction", sets: 3, reps: "12–15", rest: 90 },
        { kind: "lift", key: "seated-calf", ex: "seated-calf", sets: 4, reps: "12–15", rest: 60 },
        { kind: "lift", key: "sit-ups", ex: "sit-ups", sets: 3, reps: "12–15", rest: 60 },
        { kind: "lift", key: "dead-bug", ex: "dead-bug", sets: 3, reps: "10 لكل رجل", rest: 45 }
      ]},
      { title: "استريتش", items: [STRETCH_LEGS] }
    ]
  },
  legsB: {
    title: "رجل B", sub: "خلفيات • جلوتس • ظهر سفلي • بطن",
    blocks: [
      { title: "تسخين", items: [WARM_GYM, WARM_KNEE] },
      { title: "التمرين", items: [
        { kind: "lift", key: "seated-leg-curl", ex: "seated-leg-curl", sets: 4, reps: "10–12", rest: 90, note: "قبلهم مجموعتين خفاف تسخين" },
        { kind: "lift", key: "hip-thrust", ex: "hip-thrust", sets: 4, reps: "10–12", rest: 120 },
        { kind: "lift", key: "leg-press-g", ex: "leg-press", sets: 3, reps: "10–12", rest: 150, note: "رجلك فوق وواسعة ← تركيز جلوتس وخلفيات" },
        { kind: "lift", key: "rdl", ex: "rdl", sets: 3, reps: "10–12", rest: 120, gate: "phase2b" },
        { kind: "lift", key: "back-extension", ex: "back-extension", sets: 3, reps: "12–15", rest: 90, hideWhen: "phase2b" },
        { kind: "lift", key: "abduction", ex: "abduction", sets: 3, reps: "12–15", rest: 75 },
        { kind: "lift", key: "leg-press-calf", ex: "leg-press-calf", sets: 4, reps: "12–15", rest: 60 },
        { kind: "lift", key: "reverse-crunch", ex: "reverse-crunch", sets: 3, reps: "12–15", rest: 60 }
      ]},
      { title: "استريتش", items: [STRETCH_LEGS] }
    ]
  },
  armsA: {
    phase: 1, title: "ساعد وباي", sub: "ساعد • رسغ • باي • كارديو إنترفال",
    blocks: [
      { title: "تسخين", items: [WARM_GYM] },
      { title: "التمرين", items: [
        { kind: "lift", key: "wrist-curl-seated", ex: "wrist-curl-seated", sets: 3, reps: "15–20", rest: 60 },
        { kind: "lift", key: "reverse-wrist-curl", ex: "reverse-wrist-curl", sets: 3, reps: "15–20", rest: 60 },
        { kind: "lift", key: "db-curl-L", ex: "db-curl", side: "الدراع الشمال", sets: 3, reps: "10–12", rest: 75 },
        { kind: "lift", key: "db-curl-R", ex: "db-curl", side: "الدراع اليمين — خفيف", sets: 2, reps: "12–15", rest: 75, gate: "rightBiceps", note: "نص وزن الشمال بالكتير، الكوع لازق في جنبك، وصفر ألم في الكتف" },
        { kind: "lift", key: "hammer-curl-L", ex: "hammer-curl", side: "الدراع الشمال", sets: 3, reps: "10–12", rest: 75 },
        { kind: "lift", key: "hammer-curl-R", ex: "hammer-curl", side: "الدراع اليمين — خفيف", sets: 2, reps: "12–15", rest: 75, gate: "rightBiceps", note: "نص وزن الشمال بالكتير، وصفر ألم" },
        { kind: "lift", key: "one-arm-row", ex: "one-arm-row", sets: 3, reps: "10–12", rest: 90, gate: "leftArm" },
        { kind: "lift", key: "pro-supination", ex: "pro-supination", sets: 2, reps: "12–15 لكل ناحية", rest: 45 },
        { kind: "lift", key: "gripper", ex: "gripper", sets: 3, reps: "لآخر عدة نضيفة", rest: 45 }
      ]},
      { title: "كارديو", items: [
        { kind: "cardio", key: "bike-hiit", min: 26, text: "عجلة إنترفال — 26 دقيقة", steps: ["5 دقايق خفيف", "8 مرات: 30 ثانية جامد + 90 ثانية خفيف", "5 دقايق تهدئة"], sub: "عجلة عادية أو بضهر. متشدّش بإيدك على المقابض" }
      ]},
      { title: "استريتش", items: [STRETCH_ARMS] }
    ]
  },
  armsB: {
    phase: 1, title: "ساعد وباي", sub: "باي • ساعد • قبضة • مشي incline",
    blocks: [
      { title: "تسخين", items: [WARM_GYM] },
      { title: "التمرين", items: [
        { kind: "lift", key: "preacher-L", ex: "preacher-curl", side: "الدراع الشمال", sets: 3, reps: "10–12", rest: 75 },
        { kind: "lift", key: "preacher-R", ex: "preacher-curl", side: "الدراع اليمين — خفيف", sets: 2, reps: "12–15", rest: 75, gate: "rightBiceps", note: "نص وزن الشمال بالكتير، وصفر ألم" },
        { kind: "lift", key: "hammer-curl-L", ex: "hammer-curl", side: "الدراع الشمال", sets: 3, reps: "10–12", rest: 75 },
        { kind: "lift", key: "wrist-curl-seated", ex: "wrist-curl-seated", sets: 3, reps: "15–20", rest: 60 },
        { kind: "lift", key: "reverse-wrist-curl", ex: "reverse-wrist-curl", sets: 3, reps: "15–20", rest: 60 },
        { kind: "lift", key: "one-arm-pushdown", ex: "one-arm-pushdown", sets: 3, reps: "12–15", rest: 75, gate: "leftArm" },
        { kind: "lift", key: "gripper", ex: "gripper", sets: 3, reps: "لآخر عدة نضيفة", rest: 45 }
      ]},
      { title: "كارديو", items: [
        { kind: "cardio", key: "incline-walk", min: 32, text: "مشي incline — 30–35 دقيقة", steps: ["ميل 8–12%", "سرعة 4.5–5.5", "تقدر تتكلم بس بتنهج شوية"], sub: "متتسندش على الجوانب. لو محتاج تمسك يبقى بالشمال" }
      ]},
      { title: "استريتش", items: [STRETCH_ARMS] }
    ]
  },
  upperA: {
    phase: 2, title: "علوي A", sub: "ضهر • صدر ماكينة • كتف • باي وتراي",
    blocks: [
      { title: "تسخين", items: [WARM_GYM, WARM_PHYSIO] },
      { title: "التمرين", items: [
        { kind: "lift", key: "close-row", ex: "close-row", sets: 3, reps: "12–15", rest: 90, note: "قبلها مجموعة خفيفة جدًا تسخين" },
        { kind: "lift", key: "close-pulldown", ex: "close-pulldown", sets: 3, reps: "10–12", rest: 90, gate: "phase2b" },
        { kind: "lift", key: "chest-press", ex: "chest-press", sets: 3, reps: "12–15", rest: 90, note: "قبلها مجموعة خفيفة جدًا تسخين" },
        { kind: "lift", key: "cable-lateral", ex: "cable-lateral", side: "كل دراع لوحده", sets: 2, reps: "12–15", rest: 45 },
        { kind: "lift", key: "pushdown", ex: "pushdown", sets: 3, reps: "12–15", rest: 60 },
        { kind: "lift", key: "db-curl", ex: "db-curl", side: "الدراعين", sets: 3, reps: "10–12", rest: 60, note: "اليمين ممكن يبقى أضعف شوية، العب الاتنين بوزن اليمين" },
        { kind: "lift", key: "wrist-curl-seated", ex: "wrist-curl-seated", sets: 2, reps: "15–20", rest: 45 }
      ]},
      { title: "كارديو", items: [
        { kind: "cardio", key: "bike-hiit-20", min: 20, text: "عجلة إنترفال — 20 دقيقة", steps: ["4 دقايق خفيف", "6 مرات: 30 ثانية جامد + 90 ثانية خفيف", "4 دقايق تهدئة"], sub: "متشدّش بإيدك على المقابض" }
      ]},
      { title: "استريتش", items: [STRETCH_ARMS] }
    ]
  },
  upperB: {
    phase: 2, title: "علوي B", sub: "ضهر بدراع • ضغط على الأرض • كتف • باي وتراي",
    blocks: [
      { title: "تسخين", items: [WARM_GYM, WARM_PHYSIO] },
      { title: "التمرين", items: [
        { kind: "lift", key: "one-arm-row", ex: "one-arm-row", side: "كل دراع لوحده", sets: 3, reps: "12–15", rest: 60, note: "ابدأ باليمين، والشمال بنفس الوزن والعدات" },
        { kind: "lift", key: "floor-press", ex: "floor-press", sets: 3, reps: "12–15", rest: 90, note: "قبلها مجموعة خفيفة جدًا تسخين" },
        { kind: "lift", key: "db-lateral", ex: "db-lateral", sets: 3, reps: "12–15", rest: 60 },
        { kind: "lift", key: "reverse-fly", ex: "reverse-fly", sets: 3, reps: "12–15", rest: 60, gate: "phase2b" },
        { kind: "lift", key: "shrugs", ex: "shrugs", sets: 3, reps: "12–15", rest: 60, gate: "phase2b" },
        { kind: "lift", key: "hammer-curl", ex: "hammer-curl", side: "الدراعين", sets: 3, reps: "10–12", rest: 60 },
        { kind: "lift", key: "one-arm-pushdown", ex: "one-arm-pushdown", side: "كل دراع لوحده", sets: 2, reps: "12–15", rest: 45 },
        { kind: "lift", key: "reverse-wrist-curl", ex: "reverse-wrist-curl", sets: 2, reps: "15–20", rest: 45 }
      ]},
      { title: "كارديو", items: [
        { kind: "cardio", key: "incline-walk-25", min: 25, text: "مشي incline — 25 دقيقة", steps: ["ميل 8–12%", "سرعة 4.5–5.5", "تقدر تتكلم بس بتنهج شوية"], sub: "متتسندش على الجوانب" }
      ]},
      { title: "استريتش", items: [STRETCH_ARMS] }
    ]
  },
  // ---- المرحلة 3: برنامج جيمياوي Push / Pull / Legs ----
  pushA: {
    phase: 3, title: "Push A", sub: "صدر • كتف • تراي",
    blocks: [
      { title: "تسخين", items: [WARM_WALK, WARM_PHYSIO] },
      { title: "التمرين", items: [
        { kind: "lift", key: "incline-db-press", ex: "incline-db-press", sets: 3, reps: "10–12", rest: 120 },
        { kind: "lift", key: "chest-fly", ex: "chest-fly", sets: 3, reps: "10–12", rest: 90 },
        { kind: "lift", key: "flat-db-press", ex: "flat-db-press", sets: 3, reps: "10–12", rest: 120 },
        { kind: "lift", key: "chest-press", ex: "chest-press", sets: 3, reps: "10–12", rest: 120 },
        { kind: "lift", key: "db-lateral", ex: "db-lateral", sets: 3, reps: "10–12", rest: 90 },
        { kind: "lift", key: "pushdown", ex: "pushdown", sets: 3, reps: "10–12", rest: 90 },
        { kind: "lift", key: "reverse-crunch", ex: "reverse-crunch", sets: 3, reps: "12–15", rest: 60, extra: true }
      ]},
      { title: "كارديو", items: [TREADMILL] },
      { title: "استريتش", items: [STRETCH_ARMS] }
    ]
  },
  pullA: {
    phase: 3, title: "Pull A", sub: "ضهر • كتف خلفي • باي • ساعد",
    blocks: [
      { title: "تسخين", items: [WARM_WALK, WARM_PHYSIO] },
      { title: "التمرين", items: [
        { kind: "lift", key: "close-row", ex: "close-row", sets: 3, reps: "10–12", rest: 120 },
        { kind: "lift", key: "neutral-pulldown", ex: "neutral-pulldown", sets: 3, reps: "10–12", rest: 120 },
        { kind: "lift", key: "one-arm-row", ex: "one-arm-row", side: "كل دراع لوحده", sets: 3, reps: "10–12", rest: 90 },
        { kind: "lift", key: "reverse-fly", ex: "reverse-fly", sets: 3, reps: "10–12", rest: 90 },
        { kind: "lift", key: "db-curl", ex: "db-curl", sets: 3, reps: "10–12", rest: 90 },
        { kind: "lift", key: "preacher-curl", ex: "preacher-curl", sets: 3, reps: "10–12", rest: 90 },
        { kind: "lift", key: "cable-wrist-curl", ex: "cable-wrist-curl", sets: 3, reps: "10–12", rest: 60 },
        { kind: "lift", key: "hammer-curl", ex: "hammer-curl", sets: 2, reps: "10–12", rest: 60, extra: true },
        { kind: "lift", key: "reverse-wrist-curl", ex: "reverse-wrist-curl", sets: 2, reps: "15–20", rest: 45, extra: true },
        { kind: "lift", key: "gripper", ex: "gripper", sets: 2, reps: "لآخر عدة نضيفة", rest: 45, extra: true }
      ]},
      { title: "كارديو", items: [TREADMILL] },
      { title: "استريتش", items: [STRETCH_ARMS] }
    ]
  },
  legsA3: {
    phase: 3, title: "Legs A", sub: "أماميات • خلفيات • سمانة • بطن",
    blocks: [
      { title: "تسخين", items: [WARM_WALK, WARM_KNEE] },
      { title: "التمرين", items: [
        { kind: "lift", key: "leg-extension", ex: "leg-extension", sets: 3, reps: "10–12", rest: 90 },
        { kind: "lift", key: "hack-squat", ex: "hack-squat", sets: 3, reps: "10–12", rest: 150 },
        { kind: "lift", key: "prone-leg-curl", ex: "prone-leg-curl", sets: 3, reps: "10–12", rest: 90 },
        { kind: "lift", key: "abduction", ex: "abduction", sets: 3, reps: "10–12", rest: 90 },
        { kind: "lift", key: "leg-press-q", ex: "leg-press", sets: 3, reps: "12–15", rest: 150 },
        { kind: "lift", key: "hip-thrust", ex: "hip-thrust", sets: 3, reps: "10–12", rest: 120, extra: true },
        { kind: "lift", key: "seated-calf", ex: "seated-calf", sets: 3, reps: "10–12", rest: 60 },
        { kind: "lift", key: "sit-ups", ex: "sit-ups", sets: 2, reps: "12–15", rest: 60 }
      ]},
      { title: "كارديو", items: [TREADMILL] },
      { title: "استريتش", items: [STRETCH_LEGS] }
    ]
  },
  pushB: {
    phase: 3, title: "Push B", sub: "صدر • كتف • تراي",
    blocks: [
      { title: "تسخين", items: [WARM_WALK, WARM_PHYSIO] },
      { title: "التمرين", items: [
        { kind: "lift", key: "incline-machine-press", ex: "incline-machine-press", sets: 3, reps: "10–12", rest: 120 },
        { kind: "lift", key: "chest-fly", ex: "chest-fly", sets: 3, reps: "10–12", rest: 90 },
        { kind: "lift", key: "flat-db-press", ex: "flat-db-press", sets: 3, reps: "10–12", rest: 120 },
        { kind: "lift", key: "pushdown", ex: "pushdown", sets: 3, reps: "10–12", rest: 90 },
        { kind: "lift", key: "cable-lateral", ex: "cable-lateral", side: "كل دراع لوحده", sets: 3, reps: "10–12", rest: 60 },
        { kind: "lift", key: "db-shoulder-press", ex: "db-shoulder-press", sets: 3, reps: "10–12", rest: 120 },
        { kind: "lift", key: "cable-overhead-tri", ex: "cable-overhead-tri", sets: 3, reps: "10–12", rest: 90 },
        { kind: "lift", key: "dead-bug", ex: "dead-bug", sets: 3, reps: "10 لكل رجل", rest: 45, extra: true }
      ]},
      { title: "كارديو", items: [TREADMILL] },
      { title: "استريتش", items: [STRETCH_ARMS] }
    ]
  },
  pullB: {
    phase: 3, title: "Pull B", sub: "ضهر • كتف خلفي • باي • ترابيس",
    blocks: [
      { title: "تسخين", items: [WARM_WALK, WARM_PHYSIO] },
      { title: "التمرين", items: [
        { kind: "lift", key: "close-pulldown", ex: "close-pulldown", sets: 3, reps: "10–12", rest: 120 },
        { kind: "lift", key: "wide-row", ex: "wide-row", sets: 3, reps: "10–12", rest: 120 },
        { kind: "lift", key: "straight-arm-pulldown", ex: "straight-arm-pulldown", sets: 3, reps: "10–12", rest: 90 },
        { kind: "lift", key: "reverse-fly", ex: "reverse-fly", sets: 3, reps: "10–12", rest: 90 },
        { kind: "lift", key: "incline-db-curl", ex: "incline-db-curl", sets: 3, reps: "10–12", rest: 90 },
        { kind: "lift", key: "ez-cable-curl", ex: "ez-cable-curl", sets: 3, reps: "10–12", rest: 90 },
        { kind: "lift", key: "shrugs", ex: "shrugs", sets: 3, reps: "10–12", rest: 90 },
        { kind: "lift", key: "wrist-curl-seated", ex: "wrist-curl-seated", sets: 2, reps: "15–20", rest: 45, extra: true },
        { kind: "lift", key: "pro-supination", ex: "pro-supination", sets: 2, reps: "12–15 لكل ناحية", rest: 45, extra: true },
        { kind: "lift", key: "gripper", ex: "gripper", sets: 2, reps: "لآخر عدة نضيفة", rest: 45, extra: true }
      ]},
      { title: "كارديو", items: [TREADMILL] },
      { title: "استريتش", items: [STRETCH_ARMS] }
    ]
  },
  legsB3: {
    phase: 3, title: "Legs B", sub: "أماميات • خلفيات • ضم • سمانة • بطن",
    blocks: [
      { title: "تسخين", items: [WARM_WALK, WARM_KNEE] },
      { title: "التمرين", items: [
        { kind: "lift", key: "leg-extension", ex: "leg-extension", sets: 3, reps: "10–12", rest: 90 },
        { kind: "lift", key: "rdl", ex: "rdl", sets: 4, reps: "10–12", rest: 120 },
        { kind: "lift", key: "prone-leg-curl", ex: "prone-leg-curl", sets: 4, reps: "10–12", rest: 90 },
        { kind: "lift", key: "leg-press-g", ex: "leg-press", sets: 3, reps: "10–12", rest: 150 },
        { kind: "lift", key: "belt-squat", ex: "belt-squat", sets: 2, reps: "10–12", rest: 120, extra: true },
        { kind: "lift", key: "seated-calf", ex: "seated-calf", sets: 3, reps: "10–12", rest: 60 },
        { kind: "lift", key: "adduction", ex: "adduction", sets: 3, reps: "12–15", rest: 90 },
        { kind: "lift", key: "sit-ups", ex: "sit-ups", sets: 2, reps: "12–15", rest: 60 }
      ]},
      { title: "كارديو", items: [TREADMILL] },
      { title: "استريتش", items: [STRETCH_LEGS] }
    ]
  },
  cardioCore: {
    title: "كارديو وبطن", sub: "كارديو هادي طويل • بطن • استريتش",
    blocks: [
      { title: "كارديو", items: [
        { kind: "cardio", key: "zone2", min: 42, text: "كارديو هادي — 40–45 دقيقة", steps: ["مشي incline أو عجلة", "مجهود متوسط: تقدر تتكلم بجمل كاملة", "ده أكتر حاجة بتحرق دهون من غير ما تتعب العضل"], sub: "ممكن تعمله برا الجيم: مشي سريع في الشارع" }
      ]},
      { title: "بطن", items: [
        { kind: "lift", key: "dead-bug", ex: "dead-bug", sets: 3, reps: "10 لكل رجل", rest: 45 },
        { kind: "lift", key: "reverse-crunch", ex: "reverse-crunch", sets: 3, reps: "12–15", rest: 60 },
        { kind: "lift", key: "sit-ups", ex: "sit-ups", sets: 3, reps: "12–15", rest: 60 }
      ]},
      { title: "استريتش", items: [STRETCH_LEGS] }
    ]
  },
  rest: {
    title: "راحة", sub: "مشي • علاج طبيعي • نوم كويس",
    blocks: [
      { title: "النهارده", items: [
        { kind: "cardio", key: "steps", min: 0, text: "مشي 8–10 آلاف خطوة", steps: ["على مدار اليوم أو مرة واحدة", "الراحة مش معناها قعدة طول اليوم"], sub: "" },
        { kind: "task", text: "نام 7–9 ساعات", sub: "النوم هو اللي بيلم الكتف وبيبني العضل" }
      ]},
      { title: "استريتش خفيف", items: [STRETCH_LEGS] }
    ]
  }
};

// getDay(): 0 الأحد ... 6 السبت
const SCHEDULE = { 6: "legsA", 0: "armsA", 1: "cardioCore", 2: "legsB", 3: "armsB", 4: "cardioCore", 5: "rest" };
// المرحلة التانية: الفيزيو سمح بالجيم، فيومين الساعد بقوا جزء علوي
const PHASE2_START = "2026-11-11";
const SCHEDULE2 = { 6: "legsA", 0: "upperA", 1: "cardioCore", 2: "legsB", 3: "upperB", 4: "cardioCore", 5: "rest" };
const GATES = {};
// المرحلة 3: برنامج جيمياوي، دورة Push • Pull • Legs • راحة بتتكرر (مش مربوطة بأيام الأسبوع)
const PHASE3_START = "2026-11-28";
const CYCLE = ["pushA", "pullA", "legsA3", "rest", "pushB", "pullB", "legsB3", "rest"];
// 5 أيام تمرين في الأسبوع: التمارين الستة بتلف بالترتيب على أيام التمرين، ويومين راحة ثابتين (بيتغيروا من الإعدادات)
const SEQ = ["pushA", "pullA", "legsA3", "pushB", "pullB", "legsB3"];
const DEFAULT_REST_DAYS = [2, 5]; // التلات والجمعة
const DAY_NAMES = ["الأحد", "الاتنين", "التلات", "الأربع", "الخميس", "الجمعة", "السبت"];
const WEEK_ORDER = [6, 0, 1, 2, 3, 4, 5];

function weekNote(week, pweek, p3week) {
  if (p3week >= 1) {
    const w = ((p3week - 1) % 8) + 1;
    if (p3week <= 2) return { t: `برنامج جيمياوي • أسبوع ${p3week}: رجوع`, d: "التمارين اللي عليها «ريسك»: ابدأ بنص الوزن اللي كنت بتلعبه قبل الإصابة، وسيب 3 عدات في الخزان. لو أي وضع وجع الكتف، دوس على علامة الريسك وبدّل للبديل الآمن. الباقي: سيب 2 عدة." };
    if (w === 8) return { t: "أسبوع تخفيف (Deload)", d: "نص عدد المجموعات بنفس الأوزان." };
    return { t: `برنامج جيمياوي • أسبوع ${p3week}: تقدّم`, d: "العب 10–12. لو جبت 12 في كل المجموعات بتكنيك نضيف ← زوّد الوزن المرة الجاية. النزول بطيء 2–3 ثواني. التمارين اللي عليها ريسك تزيد أبطأ." };
  }
  if (pweek >= 1) {
    const w = ((pweek - 1) % 8) + 1;
    if (pweek === 1) return { t: "المرحلة 2 • أسبوع 1: رجوع العلوي", d: "العلوي: وزن تقدر تلعب بيه 20 عدة، وإنت بتلعب 12–15 بس. ألم خفيف (2 من 10) بيروح على طول مقبول، أكتر من كده خفّف. الرجل: أسبوع تخفيف، مجموعة أقل في كل تمرين بنفس الأوزان." };
    if (pweek === 2) return { t: "المرحلة 2 • أسبوع 2: رجوع العلوي", d: "العلوي: لسه خفيف، سيب 4–5 عدات في الخزان. لو الكتف تاني يوم مش أسوأ من العادي يبقى ماشي صح. الرجل: رجعت عادي." };
    if (w === 8) return { t: "أسبوع تخفيف (Deload)", d: "نص عدد المجموعات بنفس الأوزان، للعلوي والرجل." };
    return { t: `المرحلة 2 • أسبوع ${pweek}: تقدّم`, d: "سيب 2 عدة في الخزان. لو جبت أعلى رقم في كل المجموعات من غير ألم ← زوّد أصغر وزن ممكن المرة الجاية. العلوي يزيد أبطأ من الرجل، وده طبيعي." + (pweek >= 5 ? " عدّى 4 أسابيع؟ لو مفيش ألم زيادة والفيزيو موافق، فعّل المرحلة 2B من الإعدادات." : "") };
  }
  const w = ((week - 1) % 9) + 1;
  if (week < 1) return { t: "قبل البداية", d: "البرنامج بيبدأ رسميًا 24/9 — ابدأ براحتك." };
  if (w === 9) return { t: "أسبوع تخفيف (Deload)", d: "نص عدد المجموعات بنفس الأوزان. جسمك ومفاصلك بياخدوا نفسهم، وبعده بترجع أقوى." };
  if (w <= 2) return { t: "أسبوع تعوّد", d: "سيب 3 عدات في الخزان في كل مجموعة. الأوزان أخف من اللي متعود عليها، وده مقصود: عضلاتك وأوتارك راجعة بعد وقفة." };
  return { t: "أسبوع تقدّم", d: "سيب 1–2 عدة في الخزان. لو جبت أعلى رقم في العدات في كل المجموعات بتكنيك نضيف ← زوّد الوزن المرة الجاية." };
}

// ============ قواعد الكتف ============
const SAFETY = {
  stop: [
    "إحساس إن الكتف «بيفلت» أو هيطلع من مكانه",
    "ألم حاد أو مفاجئ في الكتف",
    "تنميل أو كهربا نازلة في الدراع أو الصوابع",
    "تكّة في الكتف ومعاها ألم",
    "ألم بيزيد مع كل مجموعة"
  ],
  rules: [
    "التمارين اللي عليها «ريسك» بتحط كتفك في وضع الرمي أو فوق الراس، وده مكان الليميتيشن ونفس وضع الخلع. لو هتلعبها: وزن خفيف، مدى أقصر، وصفر ألم. لو حسيت بأي حاجة، دوس على العلامة وبدّل للبديل الآمن.",
    "«ريسك بسيط»: آمن لو اتلعب بالشرط المكتوب جنبه.",
    "ألم خفيف (2 من 10) بيروح على طول مقبول. أكتر من كده، أو الكتف تاني يوم أسوأ من العادي ← بدّل للبديل أو خفّف.",
    "الدمبلز في الضغط: في آخر المجموعة نزّلها على صدرك أو فخدك الأول. متسيبهاش تقع على جنبك وإنت نايم، دي من أشهر طرق رجوع الخلع.",
    "لسه ممنوع برا البرنامج: الـDips، والعقلة والتعليق، والسحب من ورا الرقبة، والـUpright row.",
    "متنامش على الكتف اليمين ولا ودراعك فوق راسك.",
    "متعملش استريتش للصدر أو اللاتس أو الكتف لحد ما الفيزيو يقولك."
  ],
  next: "لما وضع الرمي يرجع كامل ومن غير ألم والفيزيو يوافق، معظم علامات الريسك هتتشال. قولّي ساعتها."
};

// ============ الأكل ============
const FOOD = {
  targets: [
    { k: "السعرات", v: "1600", u: "سعر/يوم بالكتير" },
    { k: "البروتين", v: "160–175", u: "جم/يوم" },
    { k: "الدهون", v: "65–80", u: "جم/يوم" },
    { k: "الكارب", v: "30–50", u: "جم/يوم • من الخضار" },
    { k: "المية", v: "3–3.5", u: "لتر/يوم" },
    { k: "الأكل", v: "9", u: "بالليل • وجبة واحدة" }
  ],
  why: "InBody 10/11: من مايو نزلت 6.7 كيلو، منهم 6 كيلو دهون، والرجلين زادوا عضل. الهدف دلوقتي تكمّل حرق دهون (حوالي 7 كيلو كمان) وتحافظ على العضل، ويبقى فيه أكل كفاية عشان الكتف يلم. في التنشيف ده السقف 1600 سعر (من 1450 لـ1600)، يعني عجز حوالي 750–900 سعر (الثبات بتاعك حوالي 2350)، والمفروض تنزل 0.6–0.9 كيلو في الأسبوع. البروتين العالي والتمرين التقيل هما اللي بيحافظوا على العضل في العجز ده، فمتنزلش في البروتين أبدًا. اللي بيتشال هو الدهون.",
  timeline: [
    { t: "أول ما تصحى", d: "500 مل مية + رشة ملح" },
    { t: "لحد 3 العصر", d: "مية (هدفك 1.25 لتر). قهوة أو شاي سادة من غير سكر ولا لبن مسموحين" },
    { t: "3:00 العصر", d: "قهوتك باللبن والسكر الدايت + كرياتين 5 جم + كولاجين 15 جم + فيتامين C" },
    { t: "3 ← 7", d: "مية (توصل 2.25 لتر لحد الساعة 7)" },
    { t: "7:00 – 8:30", d: "الجيم. أحسن توقيت عشان وجبتك تيجي بعد التمرين على طول. اشرب 500–750 مل أثناء التمرين" },
    { t: "9:00 بالليل", d: "الوجبة، كُلها على مهلك في 45–60 دقيقة + فيتامين D3 + أوميجا 3" },
    { t: "قبل النوم بساعة", d: "ماغنسيوم (اختياري) ووقف مية" }
  ],
  proteins: [
    { n: "فرخة كاملة", q: "متوسطة (1.3–1.5 كيلو ني)، مشوية أو في الفرن، ومن غير جلد", p: "≈160", c: "≈950" },
    { n: "لحمة + بيض", q: "700 جم لحمة ني قليلة الدهن (شيل الدهن الظاهر) + 2 بيض", p: "≈160", c: "≈1200", tip: "أعلى يوم في السعرات: نص معلقة دهون بس، ومن غير مكسرات" },
    { n: "سمك أبيض", q: "800 جم فيليه ني أو حوالي 1.5 كيلو سمك كامل مشوي (بلطي، بوري، دنيس، قاروص)", p: "≈160", c: "≈800", tip: "أقل يوم في السعرات، فالنهارده ينفع معلقة ونص دهون أو 20 جم مكسرات" },
    { n: "صدور/أوراك + بيض", q: "700 جم فراخ ني من غير جلد + 2 بيض", p: "≈160", c: "≈1000" }
  ],
  plate: [
    { n: "خضار", d: "طبق سلطة كبير (خيار، طماطم، خس، جرجير، فلفل) + 300 جم خضار مطبوخ (كوسة، بروكلي، فاصوليا، قرنبيط، سبانخ، بامية)" },
    { n: "دهون", d: "معلقة كبيرة واحدة في اليوم كله بالكتير (طبخ + سلطة): زبدة أو سمنة أو زيت زيتون. قيسها بالمعلقة، متصبّش من الإزازة. يوم اللحمة نص معلقة بس" },
    { n: "مكسرات", d: "في يوم السمك بس: 20 جم بالكتير (حوالي 10–12 كاجو أو 7–8 ماكاديميا)" },
    { n: "زيادة بروتين", d: "اختياري: 200 جم زبادي يوناني (≈20 جم بروتين)" },
    { n: "كبدة", d: "مرة في الأسبوع بدل نص البروتين: حديد وفيتامينات بتساعد في الالتئام" }
  ],
  tips: [
    "ابدأ الوجبة بالسلطة والخضار وبعدين البروتين: هتشبع أحسن.",
    "الوجبة الواحدة لازم تبقى كبيرة كفاية. لو البروتين قلّ عن كده هتخسر عضل.",
    "أبحاث 2023 بينت إن وجبة فيها 100 جم بروتين أو أكتر جسمك بيستفيد منها على مدار ساعات طويلة، فالـOMAD مش بيضيّع البروتين طول ما الكمية كفاية.",
    "رشة ملح في المية مهمة مع الصيام واللو-كارب. من غيرها ممكن يجيلك صداع أو دوخة في التمرين.",
    "السمك الدهني (ماكريل، سردين) مرتين في الأسبوع ممكن يغنيك عن الأوميجا 3."
  ],
  supps: [
    { key: "creatine", n: "كرياتين مونوهيدرات", dose: "5 جم", when: "مع قهوة 3", why: "بيحافظ على العضل والقوة، وبيساعد في فترات الإصابة وقلة الحركة. ممكن يزوّد وزنك 1–2 كيلو مية جوه العضل، ودي مش دهون." },
    { key: "collagen", n: "كولاجين أو جيلاتين + فيتامين C", dose: "15 جم + 50–500 مجم", when: "مع قهوة 3 (أو قبل العلاج الطبيعي بساعة)", why: "بيساعد الأوتار والأربطة والغضاريف. مش بديل للبروتين." },
    { key: "vitd", n: "فيتامين D3", dose: "2000 وحدة", when: "مع الوجبة", why: "للعظم والعضل، وعندك ارتشاح بسيط في العظم. يفضل تعمل تحليل Vitamin D لو تقدر." },
    { key: "omega", n: "أوميجا 3", dose: "1–2 جم EPA+DHA", when: "مع الوجبة", why: "بيقلل الالتهاب وبيساعد العضل." },
    { key: "mag", n: "ماغنسيوم جلايسينات", dose: "200–400 مجم", when: "قبل النوم", why: "اختياري: للنوم والشد العضلي، خصوصًا مع اللو-كارب." }
  ],
  suppNote: "لو بتاخد أي أدوية أو عندك مشكلة في الكلى اسأل دكتور الأول قبل الكرياتين والمكملات.",
  rules: [
    "اتوزن 3 مرات في الأسبوع (السبت والتلات والخميس) الصبح بعد الحمام وقبل المية. المهم متوسط الأسبوع مش رقم يوم.",
    "قيس وسطك مرة في الأسبوع (الجمعة الصبح) عند السُرّة.",
    "المعدل الصح في التنشيف ده: من 0.5 لـ0.9 كيلو في الأسبوع.",
    "لو الوزن والوسط وقفوا أسبوعين: شيل المكسرات ونص معلقة دهون. متنزلش تحت 1450 سعر.",
    "لو القوة في التمرين نزلت بوضوح أسبوعين ورا بعض، أو النوم باظ أو بتدوخ: زوّد 100–150 سعر (دهون) لحد ما ترجع.",
    "لو بتنزل أكتر من كيلو في الأسبوع لأسبوعين ورا بعض: اتأكد إنك واصل 1550–1600 فعلًا (زوّد معلقة دهون أو 20 جم مكسرات). النزول الأسرع من كده بياكل عضل وبيبطّأ التئام الكتف."
  ]
};

// ============ حساب الأكل بالـAI ============
const AI = {
  defaultModel: "gpt-6-sol",
  targets: { kcal: 1600, kcalMin: 1450, kcalMax: 1600, protMin: 160, protMax: 175, fatMin: 65, fatMax: 80, carbMin: 30, carbMax: 50 },
  coffee: { name: "قهوة باللبن (مج)", grams: 250, kcal: 125, protein: 7, fat: 6.5, carbs: 10 }
};

const HISTORY = [
  { d: "2024-10-06", w: 92.4, src: "InBody" },
  { d: "2025-06-15", w: 91.9, src: "InBody" },
  { d: "2026-05-10", w: 82.2, src: "InBody" },
  { d: "2026-09-24", w: 77.0, src: "ميزان" },
  { d: "2026-11-10", w: 75.5, src: "InBody" }
];
const INBODY_LAST = { date: "10/11/2026", prevDate: "مايو", items: [
  { k: "الوزن", v: "75.5 كجم", was: "82.2" }, { k: "العضل", v: "31.7 كجم", was: "32.2" }, { k: "الدهون", v: "18.9 كجم (25.1%)", was: "24.9 (30.3%)" },
  { k: "دهون حشوية", v: "7", was: "10" }, { k: "الوسط", v: "87.4 سم", was: "97.1" }, { k: "نسبة وسط/حوض", v: "0.88", was: "0.95" }
], waist: 87.4 };
