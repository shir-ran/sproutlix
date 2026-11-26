import type { GrowthGameType, GrowthLocale } from '@/lib/growth-session'

export const growthCopy = {
  en: {
    portal: 'Free Play', setupTitle: 'Plant a seed. Play your way.', setupIntro: 'Pick a language and your age to find games. Every game you finish grows your plant.',
    display: 'Display language', target: 'Language to play in', age: 'Your age', pickAge: 'Choose your age',
    start: 'Start my garden', restart: 'Start a new garden', cancel: 'Keep my garden', settings: 'Change setup',
    local: 'Progress stays in this browser tab. No account needed.', title: 'Pick your next game',
    search: 'Search game titles or topics', allTypes: 'All game types', otherAges: 'Include games for other ages',
    empty: 'No games match these choices yet.', noResults: 'No games match your search. Try another word or game type.',
    unavailable: 'Free Play couldn’t load its games. Refresh to try again.',
    play: 'Play', replay: 'Play again', done: 'Completed', count: (n: number) => `${n} games completed`,
    garden: 'Your plant', back: 'Back to the garden', reward: 'Game complete!', grown: 'Your plant grew!',
    ageTag: (age: number) => `Age ${age}`, untagged: 'No age listed',
  },
  he: {
    portal: 'משחק חופשי', setupTitle: 'זורעים זרע ומשחקים בדרך שלכם', setupIntro: 'בחרו שפה וגיל כדי למצוא משחקים. כל משחק שתסיימו יצמיח את הצמח שלכם.',
    display: 'שפת תצוגה', target: 'השפה שבה משחקים', age: 'הגיל שלכם', pickAge: 'בחרו גיל',
    start: 'מתחילים לגדל', restart: 'מתחילים גינה חדשה', cancel: 'חזרה לגינה', settings: 'שינוי בחירות',
    local: 'ההתקדמות נשמרת בלשונית הזו. אין צורך בחשבון.', title: 'מה משחקים עכשיו?',
    search: 'חיפוש לפי שם או נושא', allTypes: 'כל סוגי המשחקים', otherAges: 'להציג גם משחקים לגילים אחרים',
    empty: 'אין עדיין משחקים שמתאימים לבחירות האלה.', noResults: 'אין משחקים שמתאימים לחיפוש. נסו מילה או סוג משחק אחר.',
    unavailable: 'לא הצלחנו לטעון את המשחקים. רעננו את העמוד ונסו שוב.',
    play: 'לשחק', replay: 'לשחק שוב', done: 'הושלם', count: (n: number) => `משחקים שהושלמו: ${n}`,
    garden: 'הצמח שלכם', back: 'חזרה לגינה', reward: 'המשחק הושלם!', grown: 'הצמח שלכם צמח!',
    ageTag: (age: number) => `גיל ${age}`, untagged: 'ללא גיל מומלץ',
  },
  ru: {
    portal: 'Свободная игра', setupTitle: 'Посади семечко и играй', setupIntro: 'Выбери язык и возраст, чтобы найти игры. После каждой пройденной игры твоё растение подрастёт.',
    display: 'Язык интерфейса', target: 'На каком языке играть', age: 'Твой возраст', pickAge: 'Выбери возраст',
    start: 'Создать мой сад', restart: 'Создать новый сад', cancel: 'Оставить мой сад', settings: 'Изменить настройки',
    local: 'Прогресс сохраняется в этой вкладке. Аккаунт не нужен.', title: 'Выбери следующую игру',
    search: 'Поиск по названию или теме', allTypes: 'Все типы игр', otherAges: 'Показать игры для других возрастов',
    empty: 'Для этих настроек пока нет игр.', noResults: 'Ничего не найдено. Попробуй другое слово или другой тип игры.',
    unavailable: 'Не удалось загрузить игры. Обнови страницу и попробуй снова.',
    play: 'Играть', replay: 'Играть снова', done: 'Пройдено', count: (n: number) => `Пройдено игр: ${n}`,
    garden: 'Твоё растение', back: 'Назад в сад', reward: 'Игра пройдена!', grown: 'Твоё растение подросло!',
    ageTag: (age: number) => `Возраст: ${age}`, untagged: 'Возраст не указан',
  },
  ar: {
    portal: 'اللعب الحر', setupTitle: 'ازرع بذرة والعب بطريقتك', setupIntro: 'اختر اللغة وعمرك للعثور على ألعاب. تنمو نبتتك مع كل لعبة تكملها.',
    display: 'لغة العرض', target: 'اللغة التي تريد اللعب بها', age: 'عمرك', pickAge: 'اختر عمرك',
    start: 'ابدأ حديقتي', restart: 'ابدأ حديقة جديدة', cancel: 'احتفظ بحديقتي', settings: 'تغيير الاختيارات',
    local: 'يُحفظ تقدمك في علامة التبويب هذه. لا حاجة إلى حساب.', title: 'اختر لعبتك التالية',
    search: 'ابحث باسم اللعبة أو موضوعها', allTypes: 'كل أنواع الألعاب', otherAges: 'عرض ألعاب لأعمار أخرى أيضًا',
    empty: 'لا توجد ألعاب تناسب هذه الاختيارات بعد.', noResults: 'لا توجد نتائج. جرّب كلمة أخرى أو نوعًا آخر من الألعاب.',
    unavailable: 'تعذّر تحميل الألعاب. حدّث الصفحة للمحاولة مرة أخرى.',
    play: 'العب', replay: 'العب مجددًا', done: 'مكتملة', count: (n: number) => `الألعاب المكتملة: ${n}`,
    garden: 'نبتتك', back: 'العودة إلى الحديقة', reward: 'أكملت اللعبة!', grown: 'نمت نبتتك!',
    ageTag: (age: number) => `العمر: ${age}`, untagged: 'العمر غير محدد',
  },
} satisfies Record<GrowthLocale, object>

export const growthGameLabels: Record<GrowthLocale, Record<GrowthGameType, string>> = {
  en: { word_scramble: 'Word Scramble', matching_cards: 'Match Cards', quiz: 'Quiz', fill_blank: 'Fill the Gap' },
  he: { word_scramble: 'ערבוב אותיות', matching_cards: 'התאמת קלפים', quiz: 'חידון', fill_blank: 'השלמת משפט' },
  ru: { word_scramble: 'Буквы вперемешку', matching_cards: 'Найди пару', quiz: 'Викторина', fill_blank: 'Заполни пропуск' },
  ar: { word_scramble: 'رتّب الحروف', matching_cards: 'طابق البطاقات', quiz: 'اختبار', fill_blank: 'أكمل الفراغ' },
}
