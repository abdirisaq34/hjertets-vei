// English rendering of the Muhāsabah content (translated directly from Norwegian, data/muhasabah.js).
// IDs, keys, links, verse IDs, transliterated names and Arabic text come from the original.
// REVIEW: the rendering of the meaning of Qur'an 59:18 and the new pedagogical texts require
// linguistic and Islamic review (see docs/I18N-KVALITETSSIKRING.md).
export const MUHASABAH_EN = {
  Q59_18: {
    no: "O you who believe! Fear Allah, and let every soul look to what it has sent ahead for tomorrow. Fear Allah! Allah is fully aware of what you do.",
    ref: "The Qur'an, chapter 59 (al-Hashr), verse 18",
  },
  HERO: {
    title: "Muhāsabah – A journey inwards",
    sub: "Pause, reflect on your actions and turn your heart back to Allah.",
  },
  INTRO: [
    { h: "What does Muhāsabah mean?", p: [
      "Muhāsabah (مُحَاسَبَة) comes from the Arabic root ḥ-s-b, which is about counting, settling accounts and taking a position. In the Islamic tradition the word is used for looking within oneself: looking honestly at one's own actions, words and intentions – with the aim of returning to Allah and becoming a better person.",
      "It is not a verdict on oneself, but a conversation with oneself. Muhāsabah is about noticing, understanding and choosing a next step.",
    ] },
    { h: "Why self-reflection matters in Islam", p: [
      "The Qur'an urges the believers to look at what they have sent ahead. Life passes quickly, and without pauses habits and reactions can steer us without our noticing. Self-reflection helps us to pause, give thanks for the good, put right what can be put right, and renew our intention.",
    ] },
    { h: "Muhāsabah and Tazkiyah al-Nafs", p: [
      "Tazkiyah al-Nafs – the purification of the soul – is the common thread of the academy. The teaching gives knowledge about the heart, the nafs and the diseases of the heart. Muhāsabah is where this knowledge becomes practice: Where did I meet this today? What helped me? What do I want to do differently?",
    ], link: { label: "Read the lesson “What is Tazkiyah al-Nafs?”" } },
    { h: "Niyyah – the intention", p: [
      "The intention gives actions their direction. Muhāsabah can help us renew our intention and seek Allah's pleasure in what we do. This does not mean that we should scrutinise every single involuntary thought – it is enough to look at what we actually chose and notice what drove us.",
    ] },
    { h: "Self-reflection, tawbah and improvement", p: [
      "When we see something we regret, the door to tawbah – turning back – is always open. Self-reflection is not meant to create guilt that paralyses, but to be a path to remorse, hope and a concrete better choice next time. Allah's mercy is greater than our mistakes.",
    ] },
    { h: "Healthy self-reflection – not destructive self-criticism", p: [
      "Healthy muhāsabah is honest, calm and merciful. It sees both the good and what can become better, and it ends in a small, achievable step.",
      "Destructive self-criticism is harsh, endless and despairing. It analyses every thought, never finds rest and can lead to waswas or hopelessness. If you notice that reflecting makes you heavy-hearted or anxious, it is entirely right to take a break, do dhikr and talk to someone you trust.",
    ] },
  ],
  HEALTHY: [
    ["Healthy self-reflection", ["Honest and calm", "Sees both the good and what can become better", "Ends in a small, concrete step", "Builds hope and closeness to Allah"]],
    ["Destructive self-criticism", ["Harsh and judgemental", "Analyses every thought without end", "Leads to despair or waswas", "Forgets Allah's mercy"]],
  ],
  SHORT_QUESTIONS: [
    { q: "What am I grateful for today?" },
    { q: "How did I deal with my nafs?" },
    { q: "How did I remember Allah today?" },
    { q: "What did I learn about myself?" },
    { q: "What do I want to improve tomorrow?" },
  ],
  NAFS_STEPS: [
    { label: "Situation", prompt: "What happened?", example: "I received criticism." },
    { label: "Impulse", prompt: "What did I feel? What was I tempted to do?", example: "I wanted to defend myself immediately." },
    { label: "My choice", prompt: "How did I choose to act?", example: "I listened before I answered." },
    { label: "Lesson", prompt: "What did I learn from this?", example: "I do not always need to defend myself." },
    { label: "Next action", prompt: "What will I do next time in a similar situation?", example: "Next time I will try to understand the criticism before I react." },
  ],
  NAFS_CARDS: [
    { d: "The soul that urges towards evil – the impulses that pull us towards what is easy and harmful." },
    { d: "The self-reproaching soul – the conscience that reacts when we have done wrong, and that wants to return." },
    { d: "The calm and contented soul – the heart that finds rest in Allah." },
  ],
  AREAS: [
    { title: "Niyyah", sub: "My intention",
      lead: "The intention is the direction of the heart. Here you look at what drove your actions today, and renew your intention to seek Allah's pleasure. There is no need to analyse every involuntary thought – look at what you actually chose.",
      questions: [
        { q: "What did I want to achieve through my actions today?" },
        { q: "Were there situations in which I sought people's recognition?" },
        { q: "How can I renew my intention?" },
        { q: "Did I do something good without expecting praise?" },
      ] },
    { title: "Allah", sub: "My relationship with Allah",
      lead: "There are no marks here for prayer or faith. The questions help you notice moments of closeness, and what can give more room to the Qur'an, dhikr and duʿā tomorrow.",
      questions: [
        { q: "When did I remember Allah during the day?" },
        { q: "What helped me to be more present in worship?" },
        { q: "What distracted me?" },
        { q: "How can I give more room to the Qur'an, dhikr and duʿā tomorrow?" },
      ] },
    { title: "Nafs", sub: "How did I deal with my nafs today?",
      lead: "Reflect on situations in which you met temptations, impulses or inner struggle. You may use the model Situation → Impulse → My choice → Lesson → Next action. This is not a diagnosis of you – it is a way of learning from everyday life.",
      questions: [
        { q: "Which impulses or temptations did I meet?" },
        { q: "When did I choose what was right over what was easiest?" },
        { q: "How did I deal with anger, pride, laziness or the wish for recognition?" },
        { q: "What triggered my reactions?" },
        { q: "What helped me to show self-control?" },
        { q: "What can I learn from the situation?" },
      ] },
    { title: "Diseases of the heart", sub: "The diseases of the heart",
      lead: "Choose, if you wish, a theme you want to reflect on. No points are calculated, and the reflection is not an assessment of your heart – it is an invitation to connect the teaching to your own daily life.",
      questions: [] },
    { title: "Akhlaq", sub: "My character",
      lead: "Good character shows itself in dealings with other people – especially when it is demanding. Look at the day with kind eyes and find one area in which to grow.",
      questions: [
        { q: "How did I treat other people today?" },
        { q: "How did I react when I became irritated?" },
        { q: "Was I honest in my words and actions?" },
        { q: "How did I handle disagreement?" },
        { q: "What can I do to improve my character?" },
      ] },
    { title: "Habits", sub: "Self-discipline and habits",
      lead: "Small, achievable steps are better than big plans. Look at how the time was used, without demanding perfection.",
      questions: [
        { q: "How did I use my time?" },
        { q: "Which habits helped me?" },
        { q: "What distracted me from important tasks?" },
        { q: "Which concrete habit do I want to improve?" },
      ] },
    { title: "Shukr", sub: "Gratitude",
      lead: "Gratitude opens the heart. Write down what you are grateful for – big and small things.",
      questions: [
        { q: "Which blessings have I received today?" },
        { q: "What do I often take for granted?" },
        { q: "Which people have helped me?" },
        { q: "How can I express gratitude through action?" },
      ] },
    { title: "Tawbah", sub: "Tawbah and improvement",
      lead: "Allah's mercy is greater than our mistakes, and the door to tawbah is always open. You do not need to write down details of sins – it is enough to write in general terms, or simply to think through the questions.",
      questions: [
        { q: "Is there something I want to put right?" },
        { q: "Is there an action or habit I want to leave behind?" },
        { q: "How can I make a better choice next time?" },
        { q: "Is there something I can repair in my relationships with others?" },
      ] },
    { title: "Lesson", sub: "Today's lesson",
      lead: "Gather what was most important from the day – what you want to take with you.",
      questions: [
        { q: "What did I learn about myself?" },
        { q: "What did I learn about the heart or the nafs?" },
        { q: "Which situation gave me an important insight?" },
        { q: "What do I want to take with me?" },
      ] },
    { title: "Intention", sub: "Tomorrow's intention",
      lead: "Set up to three small, concrete and voluntary goals for tomorrow. You will find them again the next day under “My goals”. No points are given and there are no negative markings.",
      examples: ["Listen to the end before I answer criticism.", "Set aside time for the Qur'an.", "Do a good deed without telling others about it.", "Be more patient in a difficult situation."],
      questions: [] },
  ],
  THEMES: [
    { label: "Niyyah" }, { label: "The relationship with Allah" }, { label: "Nafs" }, { label: "Diseases of the heart" }, { label: "Akhlaq" },
    { label: "Habits" }, { label: "Gratitude" }, { label: "Tawbah" }, { label: "Lesson" }, { label: "Intention" },
  ],
  WEEKLY_QUESTIONS: [
    { q: "What did I learn this week?" },
    { q: "Which challenges did I meet several times?" },
    { q: "How did I deal with the nafs?" },
    { q: "Which actions helped me?" },
    { q: "Which areas do I want to keep working on?" },
    { q: "Which teaching module do I want to study in depth?" },
    { q: "What are my most important goals for next week?" },
  ],
  GOAL_CADENCE: { dag: "Daily", uke: "Weekly", ingen: "No fixed deadline" },
  GOAL_STATUS: { aktiv: "Active", fullfort: "Completed", utsatt: "Postponed", avsluttet: "Closed" },
  GOAL_TIPS: ["Small, concrete and realistic goals are easier to achieve.", "Phrase the goal as an action: “Read one page of the Qur'an after fajr”.", "There are no points and no failures – only a next step."],
  REMINDERS: [
    "This is a personal reflection.",
    "You choose how much you want to write.",
    "Focus on learning and improvement.",
    "Be merciful towards yourself.",
  ],
};
