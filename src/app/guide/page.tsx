import type { Metadata } from 'next'
import Link from 'next/link'
import LanguageSwitcher from '@/components/LanguageSwitcher'
import WhatsAppSupportLink from '@/components/WhatsAppSupportLink'
import { getWhatsAppSupportHref } from '@/lib/whatsapp-support'
import { getAppLocale, getDirection, getLocale, type Locale } from '@/lib/site-language'

export const metadata: Metadata = { title: 'Parent guide', description: 'Learn how to create and share English, French, Spanish and Korean practice games with built-in pronunciation.' }

type Copy = { title: string; intro: string; stepsTitle: string; steps: Array<[string, string]>; tipsTitle: string; tips: string[]; ctaTitle: string; ctaText: string; cta: string; help: string }

const content: Record<Locale, Copy> = {
  en: {
    title: 'A quick guide for parents', intro: 'Create a personal English, French, Spanish or Korean vocabulary game, share it, and help your child practise independently.', stepsTitle: 'How to get started',
    steps: [['Sign in', 'Create or sign in to your Sproutlix account. The account is for the parent creating games — children do not need an account to play.'], ['Create a new game', 'From the dashboard, choose “New Game”, select English, French, Spanish or Korean, name the game, choose a game type, and paste your word list — one word or phrase per line.'], ['Choose the practice type', 'Make a word scramble, matching cards, quiz, or fill-in-the-blank game. Sproutlix uses AI to build the activity, and vocabulary games read learning words aloud during play.'], ['Review and share', 'Use Play to check the game. From the dashboard, copy the link and send it to your child by WhatsApp, email, or any way that works for your family.']],
    tipsTitle: 'Helpful tips', tips: ['Start with a short list of 6–10 words to explore the game types.', 'Use the speaker control to turn pronunciation on or off at any time.', 'Try the game yourself with Play before sharing it.', 'You can edit, share, or delete games any time from the dashboard.'], ctaTitle: 'Ready to make your first game?', ctaText: 'All you need is a word list — we will help with the rest.', cta: 'Sign in or create an account', help: 'Need help? Write to',
  },
  he: {
    title: 'מדריך קצר להורים', intro: 'יוצרים משחק אישי לתרגול אוצר מילים באנגלית, בצרפתית, בספרדית או בקוריאנית, משתפים אותו, ונותנים לילדים ללמוד באופן עצמאי.', stepsTitle: 'איך מתחילים?',
    steps: [['נכנסים לחשבון', 'נרשמים או מתחברים לחשבון Sproutlix. החשבון מיועד להורה שיוצר את המשחקים — הילד או הילדה לא צריכים חשבון כדי לשחק.'], ['יוצרים משחק חדש', 'בדשבורד בוחרים “New Game”, בוחרים אנגלית, צרפתית, ספרדית או קוריאנית, נותנים למשחק שם, בוחרים סוג משחק ומדביקים רשימת מילים — מילה או ביטוי בכל שורה.'], ['בוחרים את סוג התרגול', 'אפשר ליצור משחק של ערבוב אותיות, קלפים תואמים, חידון או השלמת מילה. Sproutlix משתמש ב-AI כדי לבנות את הפעילות, ובמשחקי אוצר מילים מקריא את מילות הלימוד במהלך המשחק.'], ['בודקים ומשתפים', 'לאחר היצירה לוחצים על Play כדי לבדוק את המשחק. מהדשבורד אפשר להעתיק את הקישור ולשלוח אותו לילד או לילדה ב-WhatsApp, במייל או בכל דרך שנוחה לכם.']],
    tipsTitle: 'טיפים קטנים שיעזרו', tips: ['התחילו ברשימה קצרה של 6–10 מילים כדי להכיר את סוגי המשחקים.', 'אפשר להפעיל או להשתיק את ההגייה בכל עת באמצעות כפתור הרמקול.', 'לפני ששולחים, נסו את המשחק בעצמכם דרך כפתור Play.', 'אפשר לערוך, לשתף או למחוק משחקים בכל עת מהדשבורד.'], ctaTitle: 'מוכנים ליצור משחק ראשון?', ctaText: 'כל מה שצריך הוא רשימת מילים — ומשם נתקדם יחד.', cta: 'להתחברות או הרשמה', help: 'צריכים עזרה? כתבו ל־',
  },
  ru: {
    title: 'Краткое руководство для родителей', intro: 'Создайте персональную игру для изучения английских, французских или корейских слов, поделитесь ею и помогите ребёнку заниматься самостоятельно.', stepsTitle: 'С чего начать',
    steps: [['Войдите в аккаунт', 'Зарегистрируйтесь или войдите в Sproutlix. Аккаунт нужен родителю, который создаёт игры — ребёнку аккаунт для игры не нужен.'], ['Создайте новую игру', 'На панели управления выберите “New Game”, укажите английский, французский или корейский язык, назовите игру, выберите тип и вставьте список слов — одно слово или выражение в строке.'], ['Выберите формат тренировки', 'Можно создать игру с перемешанными буквами, карточками на соответствие, викторину или заполнение пропусков. Sproutlix создаёт упражнение с помощью ИИ, а в словарных играх произносит изучаемые слова вслух.'], ['Проверьте и поделитесь', 'Нажмите Play, чтобы проверить игру. На панели управления скопируйте ссылку и отправьте её ребёнку через WhatsApp, email или любым удобным способом.']],
    tipsTitle: 'Полезные советы', tips: ['Начните с короткого списка из 6–10 слов, чтобы попробовать разные игры.', 'Произношение можно включить или выключить в любой момент кнопкой динамика.', 'Перед отправкой попробуйте игру сами через Play.', 'Игры можно редактировать, отправлять и удалять в любое время на панели управления.'], ctaTitle: 'Готовы создать первую игру?', ctaText: 'Нужен только список слов — остальное мы поможем сделать.', cta: 'Войти или создать аккаунт', help: 'Нужна помощь? Напишите',
  },
  fr: {
    title: 'Un guide rapide pour les parents', intro: 'Créez un jeu personnalisé de vocabulaire anglais, français ou coréen, partagez-le et aidez votre enfant à s’exercer de façon autonome.', stepsTitle: 'Comment commencer',
    steps: [['Connectez-vous', 'Créez un compte Sproutlix ou connectez-vous. Le compte est destiné au parent qui crée les jeux — les enfants n’ont pas besoin de compte pour jouer.'], ['Créez un nouveau jeu', 'Depuis le tableau de bord, choisissez “New Game”, sélectionnez l’anglais, le français ou le coréen, donnez un nom au jeu, choisissez son type et collez votre liste — un mot ou une expression par ligne.'], ['Choisissez le type d’exercice', 'Créez un jeu de lettres mélangées, des cartes à associer, un quiz ou un texte à trous. Sproutlix construit l’activité avec l’IA et prononce les mots étudiés dans les jeux de vocabulaire.'], ['Vérifiez et partagez', 'Utilisez Play pour vérifier le jeu. Depuis le tableau de bord, copiez le lien et envoyez-le à votre enfant par WhatsApp, e-mail ou tout autre moyen.']],
    tipsTitle: 'Conseils utiles', tips: ['Commencez avec une liste courte de 6 à 10 mots pour découvrir les types de jeux.', 'Activez ou coupez la prononciation à tout moment avec le bouton du haut-parleur.', 'Testez le jeu vous-même avec Play avant de le partager.', 'Vous pouvez modifier, partager ou supprimer les jeux à tout moment depuis le tableau de bord.'], ctaTitle: 'Prêt à créer votre premier jeu ?', ctaText: 'Vous avez seulement besoin d’une liste de mots — nous vous aidons pour le reste.', cta: 'Se connecter ou créer un compte', help: 'Besoin d’aide ? Écrivez à',
  },
  ar: {
    title: 'دليل سريع للأهل', intro: 'أنشئوا لعبة شخصية للتدرّب على مفردات الإنجليزية أو الفرنسية أو الكورية، شاركوها، وساعدوا أطفالكم على التعلّم باستقلالية.', stepsTitle: 'كيف نبدأ؟',
    steps: [['تسجيل الدخول', 'أنشئوا حسابًا في Sproutlix أو سجّلوا الدخول. الحساب مخصّص للوالد أو الوالدة الذين ينشئون الألعاب، ولا يحتاج الطفل إلى حساب للعب.'], ['إنشاء لعبة جديدة', 'من لوحة التحكم اختاروا “New Game”، وحددوا الإنجليزية أو الفرنسية أو الكورية، ثم سمّوا اللعبة واختاروا نوعها والصقوا قائمة الكلمات — كلمة أو عبارة واحدة في كل سطر.'], ['اختيار نوع التدريب', 'يمكنكم إنشاء لعبة ترتيب حروف، بطاقات مطابقة، اختبارًا أو لعبة إكمال الكلمات. يبني Sproutlix النشاط بالذكاء الاصطناعي وينطق كلمات التعلّم في ألعاب المفردات.'], ['المراجعة والمشاركة', 'استخدموا Play لمراجعة اللعبة. من لوحة التحكم انسخوا الرابط وأرسلوه للطفل عبر WhatsApp أو البريد الإلكتروني أو بالطريقة المناسبة لكم.']],
    tipsTitle: 'نصائح مفيدة', tips: ['ابدؤوا بقائمة قصيرة من 6 إلى 10 كلمات لتجربة أنواع الألعاب.', 'يمكنكم تشغيل النطق أو كتمه في أي وقت باستخدام زر مكبر الصوت.', 'جرّبوا اللعبة بأنفسكم عبر Play قبل مشاركتها.', 'يمكنكم تعديل الألعاب أو مشاركتها أو حذفها في أي وقت من لوحة التحكم.'], ctaTitle: 'هل أنتم مستعدون لإنشاء لعبتكم الأولى؟', ctaText: 'كل ما تحتاجونه هو قائمة كلمات — وسنساعدكم في الباقي.', cta: 'تسجيل الدخول أو إنشاء حساب', help: 'هل تحتاجون إلى مساعدة؟ راسلونا على',
  },
}

export default async function GuidePage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const locale = getLocale((await searchParams).lang)
  const appLocale = getAppLocale(locale)
  const copy = content[locale]
  return (
    <main lang={locale} dir={getDirection(locale)} className="min-h-screen bg-gradient-to-b from-green-50 to-white px-4 py-8 sm:py-12">
      <div className="mx-auto max-w-3xl space-y-8">
        <header className="text-center">
          <Link href={`/?lang=${appLocale}`} className="inline-block text-lg font-bold text-green-700 hover:underline">🌱 Sproutlix</Link>
          <h1 className="mt-5 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">{copy.title}</h1>
          <p className="mx-auto mt-3 max-w-2xl text-lg leading-8 text-gray-600">{copy.intro}</p>
          <WhatsAppSupportLink href={getWhatsAppSupportHref()} locale={locale}
            className="mt-4 inline-block rounded-xl border border-green-600 bg-white px-4 py-2 text-sm font-semibold text-green-700 transition hover:bg-green-50" />
          <div className="mt-5"><LanguageSwitcher path="/guide" locale={locale} /></div>
        </header>
        <section aria-labelledby="steps-heading" className="rounded-3xl border border-green-100 bg-white p-5 shadow-sm sm:p-8"><h2 id="steps-heading" className="text-xl font-bold text-gray-900">{copy.stepsTitle}</h2><ol className="mt-6 space-y-6">{copy.steps.map(([title, text], index) => <li key={title} className="flex gap-4"><span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green-600 font-bold text-white">{index + 1}</span><div><h3 className="font-semibold text-gray-900">{title}</h3><p className="mt-1 leading-7 text-gray-600">{text}</p></div></li>)}</ol></section>
        <section aria-labelledby="tips-heading" className="rounded-3xl border border-blue-100 bg-blue-50 p-5 sm:p-8"><h2 id="tips-heading" className="text-xl font-bold text-gray-900">{copy.tipsTitle}</h2><ul className="mt-4 list-disc space-y-2 px-5 leading-7 text-gray-700">{copy.tips.map((tip) => <li key={tip}>{tip}</li>)}</ul></section>
        <section className="rounded-3xl bg-green-700 p-6 text-center text-white sm:p-8"><h2 className="text-2xl font-bold">{copy.ctaTitle}</h2><p className="mt-2 text-green-50">{copy.ctaText}</p><Link href={`/login?mode=signup&lang=${appLocale}`} className="mt-5 inline-block rounded-xl bg-white px-5 py-3 font-semibold text-green-700 transition hover:bg-green-50">{copy.cta}</Link></section>
        <p className="text-center text-sm text-gray-500">{copy.help} <a className="font-medium text-green-700 hover:underline" href="mailto:shir.ran.s@gmail.com">shir.ran.s@gmail.com</a></p>
      </div>
    </main>
  )
}
