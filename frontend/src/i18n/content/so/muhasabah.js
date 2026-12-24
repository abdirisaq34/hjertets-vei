// Nuxurka Muhāsabah oo af Soomaali ah (si toos ah looga turjumay af Noorweejiga, data/muhasabah.js).
// Aqoonsiyada, furayaasha, xiriiriyeyaasha, aqoonsiga aayadaha, magacyada la turjumay iyo qoraalka
// Carabiga waxaa laga soo qaadaa asalka.
// DIB-U-EEGIS: macnaha Qur'aanka 59:18 iyo qoraallada cusub ee waxbarashadu waxay u baahan yihiin
// dib-u-eegis luqadeed iyo mid diineed (eeg docs/I18N-KVALITETSSIKRING.md).
export const MUHASABAH_SO = {
  Q59_18: {
    no: "Kuwa rumeeyow! Ka cabsada Allah, oo naf kastaa ha eegto waxa ay u hormarisay berrito. Ka cabsada Allah! Allah si buuxda ayuu u og yahay waxa aad samaynaysaan.",
    ref: "Qur'aanka, cutubka 59 (al-Xashr), aayadda 18",
  },
  HERO: {
    title: "Muhāsabah – Safar gudaha ah",
    sub: "Joogso, ka fikir ficilladaada oo qalbigaaga dib ugu soo jeedi Allah.",
  },
  INTRO: [
    { h: "Maxay ka dhigan tahay Muhāsabah?", p: [
      "Muhāsabah (مُحَاسَبَة) waxay ka timid xididka Carabiga ḥ-s-b, oo ku saabsan tirinta, xisaab dhammaynta iyo mowqif qaadashada. Dhaqanka Islaamka erayga waxaa loo isticmaalaa is-dhex galidda: in si daacad ah loo eego ficilladaada, hadalkaaga iyo niyaddaada – iyadoo ujeeddadu tahay in Allah loo noqdo oo qofku noqdo qof ka wanaagsan.",
      "Ma aha xukun qofku naftiisa ku xukumo, laakiin waa wadahadal uu naftiisa la yeesho. Muhāsabah waxay ku saabsan tahay dareemid, fahmid iyo doorashada tallaabada xigta.",
    ] },
    { h: "Sababta is-milicsigu muhiim ugu yahay Islaamka", p: [
      "Qur'aanku wuxuu mu'miniinta ku boorrinayaa inay eegaan waxa ay hormarsadeen. Noloshu si degdeg ah ayay u socotaa, haddii aan la joogsanna caadooyinka iyo falcelintu way na hagi karaan annagoon dareemin. Is-milicsigu wuxuu naga caawiyaa inaan joogsanno, ugu mahadnaqno wanaagga, hagaajinno waxa la hagaajin karo, oo cusboonaysiinno niyadda.",
    ] },
    { h: "Muhāsabah iyo Tazkiyah al-Nafs", p: [
      "Tazkiyah al-Nafs – nadiifinta nafta – waa dunta guud ee akadeemiyada. Waxbarashadu waxay bixisaa aqoon ku saabsan qalbiga, nafta iyo cudurrada qalbiga. Muhāsabah waa meesha aqoontani ku noqoto ficil: Halkee maanta kula kulmay tan? Maxaa i caawiyey? Maxaan rabaa inaan si kale u sameeyo?",
    ], link: { label: "Akhri casharka «Waa maxay Tazkiyah al-Nafs?»" } },
    { h: "Niyyah – niyadda", p: [
      "Niyaddu waxay ficillada siisaa jiho. Muhāsabah waxay naga caawin kartaa inaan cusboonaysiinno niyadda oo aan ku raadinno raalli ahaanshaha Allah waxa aan samaynayno. Taasi macnaheedu ma aha inaan baarno fikir kasta oo aan ula kac ahayn – waa ku filan tahay inaan eegno waxa aan run ahaantii dooranay oo aan dareemno waxa na wadey.",
    ] },
    { h: "Is-milicsi, tawbah iyo horumar", p: [
      "Marka aan aragno wax aan ka qoomamaynayno, albaabka tawbada – dib u noqoshada – had iyo jeer waa furan yahay. Is-milicsiga looguma talagalin inuu abuuro dareen dambi oo curyaamiya, laakiin waa waddo loo maro qoomamo, rajo iyo doorasho ka wanaagsan oo la taaban karo marka xigta. Naxariista Allah way ka weyn tahay khaladaadkeenna.",
    ] },
    { h: "Is-milicsi caafimaad leh – ma aha is-naqdin burbur leh", p: [
      "Muhāsabah caafimaad leh waa mid daacad ah, deggan oo naxariis leh. Waxay aragtaa wanaagga iyo waxa ka wanaagsanaan kara labadaba, waxayna ku dhammaataa tallaabo yar oo la qaadi karo.",
      "Is-naqdinta burburka lihi waa mid adag, aan dhammaad lahayn oo quus leh. Waxay falanqaysaa fikir kasta, weligeed ma hesho nasasho, waxayna keeni kartaa waswaas ama rajo la'aan. Haddii aad dareento in milicsigu kaa dhigayo qof culus ama walaacsan, waa wax sax ah inaad nasato, dikri samayso oo la hadasho qof aad aaminsan tahay.",
    ] },
  ],
  HEALTHY: [
    ["Is-milicsi caafimaad leh", ["Daacad oo deggan", "Wuxuu arkaa wanaagga iyo waxa ka wanaagsanaan kara labadaba", "Wuxuu ku dhammaadaa tallaabo yar oo la taaban karo", "Wuxuu dhisaa rajo iyo u dhawaansho Allah"]],
    ["Is-naqdin burbur leh", ["Adag oo xukun badan", "Wuxuu falanqeeyaa fikir kasta dhammaad la'aan", "Wuxuu keenaa quus ama waswaas", "Wuxuu illaawaa naxariista Allah"]],
  ],
  SHORT_QUESTIONS: [
    { q: "Maxaan maanta ku mahadnaqayaa?" },
    { q: "Sideen ula tacaalay naftayda?" },
    { q: "Sideen maanta u xusuustay Allah?" },
    { q: "Maxaan naftayda ka bartay?" },
    { q: "Maxaan rabaa inaan berri hagaajiyo?" },
  ],
  NAFS_STEPS: [
    { label: "Xaalad", prompt: "Maxaa dhacay?", example: "Waxaa la ii soo jeediyey naqdin." },
    { label: "Dareen degdeg ah", prompt: "Maxaan dareemay? Maxaa igu dhiirrigeliyey inaan sameeyo?", example: "Waxaan rabay inaan isla markiiba is difaaco." },
    { label: "Doorashadayda", prompt: "Sideen u doortay inaan u dhaqmo?", example: "Waan dhegaystay intaanan jawaabin." },
    { label: "Cashar", prompt: "Maxaan ka bartay tan?", example: "Uma baahni inaan had iyo jeer is difaaco." },
    { label: "Ficilka xiga", prompt: "Maxaan samayn doonaa marka xigta xaalad la mid ah?", example: "Marka xigta waxaan isku dayi doonaa inaan fahmo naqdinta intaanan falcelin." },
  ],
  NAFS_CARDS: [
    { d: "Nafta xumaanta ku amarta – dareennada degdegga ah ee nagu jiidaya waxa fudud oo waxyeellada leh." },
    { d: "Nafta is-canaanata – damiirka falceliya marka aan khaldanno, oo doonaya inuu dib u noqdo." },
    { d: "Nafta deggan oo qanacsan – qalbiga degganaanshaha ka hela Allah." },
  ],
  AREAS: [
    { title: "Niyyah", sub: "Niyaddayda",
      lead: "Niyaddu waa jihada qalbiga. Halkan waxaad ku eegaysaa waxa wadey ficilladaada maanta, oo waxaad cusboonaysiinaysaa niyadda ah inaad raadiso raalli ahaanshaha Allah. Looma baahna in la falanqeeyo fikir kasta oo aan ula kac ahayn – eeg waxa aad run ahaantii dooratay.",
      questions: [
        { q: "Maxaan rabay inaan ku gaaro ficilladayda maanta?" },
        { q: "Ma jireen xaalado aan ku raadiyey ammaanta dadka?" },
        { q: "Sideen u cusboonaysiin karaa niyaddayda?" },
        { q: "Ma sameeyey wax wanaagsan anigoon filanayn ammaan?" },
      ] },
    { title: "Allah", sub: "Xiriirkayga Allah",
      lead: "Halkan darajooyin looma bixiyo salaadda ama iimaanka. Su'aaluhu waxay kaa caawinayaan inaad dareento daqiiqadaha u dhawaanshaha, iyo waxa siin kara meel dheeraad ah Qur'aanka, dikriga iyo ducada berri.",
      questions: [
        { q: "Goormaan xusuustay Allah maalinta dhexdeeda?" },
        { q: "Maxaa iga caawiyey inaan cibaadada ku joogo qalbi ahaan?" },
        { q: "Maxaa i mashquuliyey?" },
        { q: "Sideen berri u siin karaa meel dheeraad ah Qur'aanka, dikriga iyo ducada?" },
      ] },
    { title: "Nafs", sub: "Sideen maanta ula tacaalay naftayda?",
      lead: "Ka fikir xaaladaha aad kula kulantay fitno, dareenno degdeg ah ama halgan gudaha ah. Haddii aad rabto isticmaal qaabka Xaalad → Dareen degdeg ah → Doorashadayda → Cashar → Ficilka xiga. Tani ma aha baaritaan lagugu sameeyey – waa hab looga barto nolosha maalinlaha ah.",
      questions: [
        { q: "Dareennadee degdeg ah ama fitnooyinkee ayaan la kulmay?" },
        { q: "Goormaan doortay waxa saxda ah halkii aan dooran lahaa waxa ugu fudud?" },
        { q: "Sideen ula tacaalay xanaaqa, kibirka, caajisnimada ama rabitaanka ammaanta?" },
        { q: "Maxaa kiciyey falcelintayda?" },
        { q: "Maxaa iga caawiyey inaan muujiyo is-xakameyn?" },
        { q: "Maxaan ka baran karaa xaaladda?" },
      ] },
    { title: "Cudurrada qalbiga", sub: "Cudurrada qalbiga",
      lead: "Haddii aad rabto dooro mawduuc aad rabto inaad ka fikirto. Dhibco lama xisaabiyo, milicsiguna ma aha qiimayn qalbigaaga – waa casuumad aad waxbarashada ugu xirto noloshaada maalinlaha ah.",
      questions: [] },
    { title: "Akhlaaq", sub: "Dabeecaddayda",
      lead: "Dabeecadda wanaagsan waxay ka muuqataa la dhaqanka dadka kale – gaar ahaan marka ay adag tahay. Maalinta ku eeg indho naxariis leh oo hel hal qayb oo aad ku korto.",
      questions: [
        { q: "Sideen maanta ula dhaqmay dadka kale?" },
        { q: "Sideen u falceliyey markii aan cadhooday?" },
        { q: "Ma ahaa qof daacad ah hadalkayga iyo ficilladayda?" },
        { q: "Sideen ula tacaalay khilaafka?" },
        { q: "Maxaan samayn karaa si aan u hagaajiyo dabeecaddayda?" },
      ] },
    { title: "Caadooyin", sub: "Is-xakameyn iyo caadooyin",
      lead: "Tallaabooyin yaryar oo la qaadi karo ayaa ka fiican qorshayaal waaweyn. Eeg sida waqtiga loo isticmaalay, adigoon dalbanayn kaamilnimo.",
      questions: [
        { q: "Sideen u isticmaalay waqtigayga?" },
        { q: "Caadooyinkee ayaa i caawiyey?" },
        { q: "Maxaa iga mashquuliyey hawlaha muhiimka ah?" },
        { q: "Caadadee la taaban karo ayaan rabaa inaan hagaajiyo?" },
      ] },
    { title: "Shukr", sub: "Mahadnaq",
      lead: "Mahadnaqu wuxuu furaa qalbiga. Qor waxa aad ku mahadnaqayso – waxyaabo waaweyn iyo kuwo yaryar.",
      questions: [
        { q: "Nicmooyinkee ayaan maanta helay?" },
        { q: "Maxaan inta badan u qaataa wax caadi ah?" },
        { q: "Dadkee ayaa i caawiyey?" },
        { q: "Sideen mahadnaq ugu muujin karaa ficil?" },
      ] },
    { title: "Tawbah", sub: "Tawbah iyo horumar",
      lead: "Naxariista Allah way ka weyn tahay khaladaadkeenna, albaabka tawbaduna had iyo jeer waa furan yahay. Uma baahnid inaad qorto faahfaahinta dambiyada – waa ku filan tahay inaad si guud u qorto, ama aad keliya ka fikirto su'aalaha.",
      questions: [
        { q: "Ma jiraa wax aan rabo inaan hagaajiyo?" },
        { q: "Ma jiraa ficil ama caado aan rabo inaan ka tago?" },
        { q: "Sideen marka xigta u samayn karaa doorasho ka wanaagsan?" },
        { q: "Ma jiraa wax aan ka hagaajin karo xiriirka dadka kale?" },
      ] },
    { title: "Cashar", sub: "Casharka maanta",
      lead: "Isku soo ururi waxa ugu muhiimsan maalinta – waxa aad rabto inaad sii qaadato.",
      questions: [
        { q: "Maxaan naftayda ka bartay?" },
        { q: "Maxaan ka bartay qalbiga ama nafta?" },
        { q: "Xaaladdee ayaa i siisay faham muhiim ah?" },
        { q: "Maxaan rabaa inaan sii qaato?" },
      ] },
    { title: "Niyad", sub: "Niyadda berri",
      lead: "Dhig ilaa saddex yool oo yaryar, la taaban karo oo ikhtiyaari ah berri. Waxaad ka heli doontaa maalinta xigta qaybta «Yoolalkayga». Dhibco lama bixiyo, calaamado taban ma jiraan.",
      examples: ["Dhegayso ilaa dhammaadka intaanan ka jawaabin naqdin.", "Waqti u qoondee Qur'aanka.", "Samee camal wanaagsan adigoon dadka kale u sheegin.", "Ka samir badnow xaalad adag."],
      questions: [] },
  ],
  THEMES: [
    { label: "Niyyah" }, { label: "Xiriirka Allah" }, { label: "Nafs" }, { label: "Cudurrada qalbiga" }, { label: "Akhlaaq" },
    { label: "Caadooyin" }, { label: "Mahadnaq" }, { label: "Tawbah" }, { label: "Cashar" }, { label: "Niyad" },
  ],
  WEEKLY_QUESTIONS: [
    { q: "Maxaan bartay toddobaadkan?" },
    { q: "Caqabadahee ayaan dhowr jeer la kulmay?" },
    { q: "Sideen ula tacaalay nafta?" },
    { q: "Ficilladee ayaa i caawiyey?" },
    { q: "Qaybahee ayaan rabaa inaan sii wado ka shaqayntooda?" },
    { q: "Cutubkee waxbarasho ayaan rabaa inaan si qoto dheer u barto?" },
    { q: "Waa maxay yoolalkayga ugu muhiimsan toddobaadka soo socda?" },
  ],
  GOAL_CADENCE: { dag: "Maalin kasta", uke: "Toddobaad kasta", ingen: "Waqti go'an la'aan" },
  GOAL_STATUS: { aktiv: "Firfircoon", fullfort: "La dhammeeyey", utsatt: "Dib loo dhigay", avsluttet: "La xiray" },
  GOAL_TIPS: ["Yoolal yaryar, la taaban karo oo macquul ah ayaa fudud in la gaaro.", "Yoolka u qor sidii ficil: «Akhri hal bog oo Qur'aan ah salaadda subax kadib».", "Dhibco iyo guuldarro midna ma jiraan – kaliya tallaabada xigta."],
  REMINDERS: [
    "Tani waa milicsi shakhsi ah.",
    "Adigu ayaa dooranaya inta aad rabto inaad qorto.",
    "Diiradda saar waxbarasho iyo horumar.",
    "U naxariiso naftaada.",
  ],
};
