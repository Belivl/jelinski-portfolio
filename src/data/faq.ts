export interface FAQItem {
  id: string;
  category: "booking" | "preparation" | "locations" | "delivery" | "rights";
  questionEn: string;
  answerEn: string;
  questionPl: string;
  answerPl: string;
}

export const FAQ_ITEMS: FAQItem[] = [
  {
    id: "booking-deposit",
    category: "booking",
    questionEn: "How do I book a session and is a deposit required?",
    answerEn: "You can book directly via the Cal.com scheduler on this page by choosing your preferred date and session package. A 20% retainer is required to lock in your date on my calendar, with the remaining balance due on the day of the shoot.",
    questionPl: "Jak zarezerwować sesję i czy wymagany jest zadatek?",
    answerPl: "Sesję możesz zarezerwować bezpośrednio przez kalendarz Cal.com na tej stronie, wybierając dogodny termin i pakiet. Wymagany jest zadatek w wysokości 20% do potwierdzenia terminu w kalendarzu. Pozostała kwota jest płatna w dniu sesji.",
  },
  {
    id: "reschedule-weather",
    category: "booking",
    questionEn: "What if it rains or the weather is bad on our outdoor shoot day?",
    answerEn: "Tricity coastal weather can change quickly! If heavy rain, extreme wind, or storm conditions occur, we can reschedule to the next available date with zero rescheduling fees, or move the shoot to an indoor studio location.",
    questionPl: "Co w przypadku deszczu lub złej pogody w dniu sesji plenerowej?",
    answerPl: "Pogoda w Trójmieście bywa dynamiczna! W przypadku ulewnego deszczu lub wichury możemy bezpłatnie przełożyć sesję na najbliższy wolny termin lub przenieść ją do wnętrz studia fotograficznego.",
  },
  {
    id: "wardrobe-prep",
    category: "preparation",
    questionEn: "I don't know what to wear or how to pose. Will you help me?",
    answerEn: "Absolutely! Most of my clients are not professional models. Before our session, I will send you a curated styling & wardrobe guide. During the shoot, I will guide you step-by-step through natural movements and posing to keep things comfortable and authentic.",
    questionPl: "Nie wiem, w co się ubrać ani jak pozować. Czy mi pomożesz?",
    answerPl: "Oczywiście! Większość moich klientów nie ma doświadczenia w modelingu. Przed sesją otrzymasz ode mnie przewodnik po stylizacjach i kolorystyce, a podczas zdjęć prowadzę Cię krok po kroku przez naturalne pozy i swobodną atmosferę.",
  },
  {
    id: "locations-tricity",
    category: "locations",
    questionEn: "Where do we shoot in Tricity (Gdańsk, Sopot, Gdynia)?",
    answerEn: "We can shoot in iconic Tricity locations (historic Old Town Gdańsk, Orłowo Cliffs, Sopot beaches, industrial shipyard vibes, or lush Oliwa forest), in a booked photo studio, or at your office/home. I provide personalized location recommendations tailored to your moodboard.",
    questionPl: "Gdzie realizujemy sesje w Trójmieście (Gdańsk, Sopot, Gdynia)?",
    answerPl: "Zdjęcia realizujemy w klimatycznych zakątkach Trójmiasta (Gdańska Starówka, Klif Orłowski, plaże Sopotu, tereny Stoczni Cesarskiej czy Park Oliwski), w profesjonalnym studiu lub w Twoim lokalu/biurze. Dobieram idealne miejsca pod Twój pomysł.",
  },
  {
    id: "delivery-turnaround",
    category: "delivery",
    questionEn: "When and how will I receive my photos?",
    answerEn: "You will receive a 3–5 photo sneak peek within 48 hours for immediate social sharing. The full curated gallery with high-resolution retouched files will be delivered within 5–10 business days via a secure, private online gallery with full-resolution downloads.",
    questionPl: "Kiedy i w jaki sposób otrzymam gotowe zdjęcia?",
    answerPl: "Pierwsze 3–5 ujęć (sneak peek) otrzymasz w ciągu 48 godzin do publikacji w social mediach. Cała obrobiona galeria w pełnej rozdzielczości jest dostarczana w ciągu 5–10 dni roboczych przez prywatną galerię online z nielimitowanym pobieraniem.",
  },
  {
    id: "raw-files",
    category: "rights",
    questionEn: "Do you provide unedited RAW files?",
    answerEn: "I deliver only carefully color-graded and professionally retouched high-resolution JPGs. The editing and color science are an essential 50% of the final artistic vision. RAW files are generally not provided, but extra retouched photos can always be added.",
    questionPl: "Czy przekazujesz surowe pliki RAW?",
    answerPl: "Dostarczam wyłącznie starannie wyselekcjonowane, poddane profesjonalnemu gradingowi barwnemu i retuszowi pliki JPG wysokiej jakości. Obróbka to integralna część mojego stylu. Pliki RAW nie są standardowo wydawane, ale zawsze można dobrać dodatkowe ujęcia.",
  },
  {
    id: "commercial-rights",
    category: "rights",
    questionEn: "What rights are included for commercial & brand shoots?",
    answerEn: "Brand and commercial packages include full non-exclusive commercial licensing for websites, social media, advertising campaigns, and press releases. Private portrait sessions include unrestricted personal digital and printing rights.",
    questionPl: "Jakie prawa autorskie obejmują sesje wizerunkowe i komercyjne?",
    answerPl: "Pakiety wizerunkowe i komercyjne zawierają pełną licencję komercyjną na stronę www, social media, kampanie reklamowe i materiały PR. Sesje prywatne obejmują nielimitowane prawa do użytku prywatnego i wydruków.",
  },
  {
    id: "mobile-studio-setup",
    category: "locations",
    questionEn: "How does the Mobile Studio Backdrop System work at my home or office?",
    answerEn: "I bring a complete portable studio setup — including professional backdrop stands, backdrop rolls, Octa softboxes, and continuous LED/strobe lights — straight to your living room, office, or event venue. All we need is a clear ~3x3m floor space and an electrical outlet.",
    questionPl: "Jak działa Mobilne Studio z tłem fotograficznym w moim domu lub biurze?",
    answerPl: "Przywożę kompletne mobilne studio — profesjonalny statyw z tłami, softbox oktagonalny i oświetlenie studyjne/błyskowe — bezpośrednio do Twojego mieszkania, biura lub lokalu. Wystarczy około 3x3m wolnej przestrzeni i gniazdko elektryczne.",
  },
  {
    id: "instant-printing-service",
    category: "delivery",
    questionEn: "How does on-site instant printing (Canon Selphy & Fujifilm Instax) work?",
    answerEn: "With the Canon Selphy CP1500, we print archival, smudge-proof 10x15cm lab photos during your event or immediately after your portrait session. With the Fujifilm Instax Evo, we take and print instant retro-style mini Polaroids that guests can take home on the spot.",
    questionPl: "Jak działa usługa natychmiastowego druku na miejscu (Canon Selphy i Fujifilm Instax)?",
    answerPl: "Dzięki drukarce termosublimacyjnej Canon Selphy CP1500 drukujemy laboratoryjnej jakości zdjęcia 10x15cm w trakcie imprezy lub od razu po sesji. Z kolei hybrydowy aparat Fujifilm Instax Evo pozwala na natychmiastowe wręczanie gościom pamiątkowych mini-polaroidów w stylu retro.",
  },
];
