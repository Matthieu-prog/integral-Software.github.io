/* Bilan intégral en anglais : les questions. Traduction de textes-1.js, avec les mêmes identifiants (id, clés) et le même ordre.
   Toute phrase changée ici doit l'être aussi en français, et l'inverse. */
'use strict';
window.BILAN = window.BILAN || {};
BILAN.q = {

  accueil: {
    sur: "Free integral assessment",
    titre: "See the whole of you, in ten minutes.",
    texte: "We tend to know only two or three corners of ourselves, always the same ones. This assessment goes all the way around you in five steps, then draws your map: what carries you, what is waiting its turn, and three paths to move forward.",
    bouton: "Start",
    reprendre: "Pick up where I left off",
    recommencer: "Start again from the beginning", recommencerSur: "Yes, erase and start again",
    revoir: "See my map again",
    note: "Your answers stay on your device. This is a tool for reflection, not a psychological test.",
    etapes: "The five steps",
    exemple: "At the end, your map",
    exempleNote: "This one belongs to an invented person.",
  },

  parties: {
    depart: { nom: "Before we start" },
    cotes: { n: 1, nom: "Your four sides", terme: "Quadrants", court: "What you look at, what you forget",
      intro: "Any situation can be looked at from four sides: what I experience, what I do, what connects us, and the setting around it. Almost all of us have a favorite side, and one we forget.",
      consigne: "Four situations. Tap what comes to you first, then what comes to you last.", bouton: "See my four sides" },
    lignes: { n: 2, nom: "Your eleven ways of growing", terme: "Lines of intelligence", court: "What has matured, what is waiting",
      intro: "You can juggle ideas and stumble over an emotion, or the other way round. Each capacity grows at its own pace.",
      consigne: "Eleven little scenes. Choose what happens to you most often, even if it isn’t very glorious.", bouton: "Continue" },
    voir: { n: 3, nom: "Your ways of seeing", terme: "Stages, allergies, attachments", court: "What feels like you, what rubs you the wrong way",
      intro: "As we grow up, we learn several ways of seeing the world. We keep them all, like Russian dolls. Some serve us, others feel tight, and there are some we can’t stand anymore.",
      consigne: "Answer without thinking too much.", bouton: "Continue" },
    ombre: { n: 4, nom: "What you put aside", terme: "The shadow", court: "The parts of you that take detours",
      intro: "To keep other people’s love, or to keep the peace, we have all put pieces of ourselves away: an anger, a wish, a pride. They come back by roundabout routes.",
      consigne: "Nothing to worry about here. We are only looking at the routes they take.", bouton: "Continue" },
    eveil: { n: 5, nom: "Your way of being here", terme: "States of consciousness", court: "From doing to silence",
      intro: "Last step. We no longer look at what you live through, but at how you are there: in action, in your images, or in silence behind it all.",
      consigne: "We start with twenty seconds for you.", bouton: "Continue" },
    envie: { nom: "To finish" },
  },

  ui: {
    etape: "Step {n} of 5", retour: "Back", continuer: "Continue", valider: "That’s it", passer: "Skip",
    premier: "1st", dernier: "Last", enPremier: "What comes first?", enDernier: "And what comes last?",
    nonConcerne: "This doesn’t happen to me", impossible: "Not possible at the moment", aucun: "None come to mind",
    reste: "about {m} min left", resteFin: "almost done",
    choixUn: "One answer only.", choixDeux: "Choose two.", choixDeuxMax: "Two at most.", choixTroisMax: "Three at most.",
  },

  depart: {
    reponse: "Think of the last four weeks, not of the person you would like to be. There is no score and no right answer.",
    sujet: { q: "To begin, what would you like to shed light on?", o: [
      { id: "rel", t: "A relationship that is stuck" },
      { id: "tra", t: "My work, my place" },
      { id: "emo", t: "My emotions" },
      { id: "cho", t: "A choice to make" },
      { id: "con", t: "My self-confidence" },
      { id: "sen", t: "The meaning of it all" },
      { id: "moi", t: "Nothing specific: getting to know myself better" },
    ] },
    question: { q: "And if it were a question, in your own words?", aide: "Optional. It stays on your device, and you will find it again at the end.", ex: "For example: why do I always say yes?", passer: "I don’t have a specific question" },
    energie: { q: "How are you doing at the moment?", o: [
      { v: 3, t: "Rather well, I have energy" },
      { v: 2, t: "Ups and downs" },
      { v: 1, t: "I’m holding on, but I’m running on empty" },
      { v: 0, t: "It’s really hard" },
    ] },
    dur: { titre: "Thank you for saying so.",
      texte: ["This assessment can wait for a calmer day: your answers will be kept here.", "If you go on, we will take it more gently, and a few questions will be skipped.", "And if this has been going on for several weeks, a doctor or a psychologist is the right person to talk to."],
      oui: "Continue gently", non: "Come back another day", garde: "It’s saved. See you soon, whenever you like." },
  },

  /* 1. Quadrants */
  cotes: {
    noms: {
      je: { nom: "What I experience", a: "what you experience inside", terme: "I · interior" },
      ca: { nom: "What I do", a: "what you do", terme: "It · exterior" },
      nous: { nom: "What connects us", a: "what connects you to others", terme: "We · culture" },
      cadre: { nom: "The setting", a: "the setting around you", terme: "Its · systems" },
    },
    scenes: [
      { q: "You are coming out of a bad week. To make sense of it, you look at…", o: {
        je: "what I felt", ca: "what I did: sleep, meals, pace", nous: "what happened with the people close to me", cadre: "the organization, the schedule, the workload" } },
      { q: "You want to build a good habit. What helps you most:", o: {
        je: "knowing why it matters to me", ca: "one precise action that I repeat", nous: "doing it with someone", cadre: "setting everything up so that it’s easy" } },
      { q: "Someone close to you says: “You’ve changed.” You think of…", o: {
        je: "what is shifting inside me", ca: "what I do differently", nous: "what it says about the two of us", cadre: "what has changed around me" } },
      { q: "Things get tense in a group: family, team, friends. You look for…", o: {
        je: "what it stirs up in me", ca: "who did what, exactly", nous: "what nobody dares to say", cadre: "what is wrong with the rules or the organization" } },
    ],
    gestes: { titre: "And in your days?", q: "Over the last four weeks, how often have you…",
      o: { je: ["taken ten minutes to listen to what was going on inside you?", "writing, reflecting, doing nothing"],
           ca: ["done something good for your body?", "moving, sleeping enough, eating well"],
           nous: ["had a real conversation, where things get said?", ""],
           cadre: ["sorted out or tidied something that makes your life simpler?", "some paperwork, a schedule, a corner of the house"] },
      echelle: ["Never", "Once or twice", "Every week", "Almost every day"] },
  },

  /* 2. Lignes */
  lignes: {
    ordre: ["rel", "cor", "cog", "bes", "est", "emo", "ide", "mor", "val", "psy", "spi"],
    noms: {
      cog: { nom: "Thinking", terme: "cognitive", c: "#62bbff" }, bes: { nom: "Needs", terme: "needs", c: "#7fd69a" },
      ide: { nom: "Identity", terme: "identity", c: "#a9a0ff" }, val: { nom: "Values", terme: "values", c: "#f3c65a" },
      emo: { nom: "Emotions", terme: "emotional", c: "#ff8f8f" }, est: { nom: "Beauty", terme: "aesthetic", c: "#ffa873" },
      mor: { nom: "Justice", terme: "moral", c: "#5cd3c8" }, rel: { nom: "Relating", terme: "relational", c: "#f595c6" },
      cor: { nom: "Body", terme: "bodily", c: "#b9db6b" }, spi: { nom: "Meaning", terme: "spiritual", c: "#cdb0ff" },
      psy: { nom: "Desire", terme: "desire", c: "#ff7e9d" },
    },
    scenes: {
      rel: { q: "Someone close to you has hurt your feelings.", court: "When someone close hurts your feelings",
        o: ["I pull away, without saying why.", "It comes out later, as a reproach.", "I tell them, at the right moment.", "I tell them, and I listen to how it was on their side."] },
      cor: { q: "Tight jaw, knotted stomach, stiff back: your body is sending a signal.", court: "When your body sends a signal",
        o: ["I notice it when it really hurts.", "I feel it, and I push through.", "I move, I stretch, I breathe out.", "I stop, and I look for what it is telling me."] },
      cog: { q: "Someone argues the opposite of what you think.", court: "When someone thinks the opposite of you",
        o: ["I switch off quickly: to me, it’s wrong.", "I mostly listen for the flaw.", "I understand their reasoning, and I keep mine.", "I sometimes walk away with a slightly different view."] },
      bes: { q: "Someone asks you a favor. You had planned to rest.", court: "When someone asks you a favor at the wrong time",
        o: ["I say yes, without even thinking about it.", "I say yes, and I’m annoyed with myself afterwards.", "I negotiate: later, or for less time.", "I say what I need, and we work it out together."] },
      est: { q: "The last time something beautiful made you slow down, a light, a piece of music, a face…", court: "The last time beauty made you slow down",
        o: ["I don’t remember.", "It was several weeks ago.", "It was in the last few days.", "It was yesterday or today, and I could describe it."] },
      emo: { q: "A strong emotion comes up.", court: "When a strong emotion comes up",
        o: ["I realize it afterwards.", "It overflows or it freezes before I have the words.", "I can say which one: anger, hurt, fear…", "I can say which one, and what it is asking for."] },
      ide: { q: "Someone you respect criticizes you.", court: "When someone criticizes you",
        o: ["It knocks me down for several days.", "I defend myself, or I apologize, right away.", "It stings, then I sort what is fair from what isn’t.", "I can hear it through to the end without doubting my worth."] },
      mor: { q: "In front of you, someone is treated unfairly.", court: "Faced with an injustice",
        o: ["I tell myself it’s none of my business.", "It bothers me, and I say nothing.", "I talk about it afterwards, with them or with someone else.", "I say something on the spot."] },
      val: { q: "Look back at the past week. What matters most to you had…", court: "What matters to you, over the past week",
        o: ["I can’t really say what matters most.", "No room at all: everything else came first.", "A little room, when there was time left.", "Real room, which I stood up for."] },
      psy: { q: "You feel like having something, just for yourself.", court: "When you want something for yourself",
        o: ["It’s rare: I don’t really know what I want.", "I tell myself it isn’t reasonable.", "I allow myself, when I’ve earned it.", "I allow myself, or I let it go, without making a big deal of it."] },
      spi: { q: "One evening, everything goes quiet. The big questions come back.", court: "When the big questions come back",
        o: ["I turn on a screen, or some noise.", "They weigh on me, and I don’t know what to do with them.", "I let them come, and I think about them for a while.", "They have their place: silence, nature, a prayer, a practice."] },
    },
    merci: { titre: "And what do other people say?", q: "People thank you for…", o: {
      rel: "your listening", cog: "your clear ideas", emo: "your sensitivity", ide: "your steadiness", mor: "your integrity", cor: "your energy",
      psy: "your love of life", est: "your taste, your eye", val: "your loyalty to what matters", spi: "your depth", bes: "the way you state your limits" } },
    souhait: { titre: "And sometimes…", q: "People wish you would…", o: {
      emo: "say what you feel", bes: "stop before you’re worn out", ide: "trust yourself", rel: "listen right to the end", cor: "take care of your body",
      psy: "treat yourself", cog: "change your mind sometimes", val: "know what you want", mor: "dare to say when something isn’t fair", est: "take the time to enjoy things", spi: "look up from the daily grind" } },
  },

  /* 3. Stades */
  stades: {
    ordre: ["beige", "magenta", "rouge", "ambre", "orange", "vert", "jaune", "turquoise"],
    noms: {
      beige: { nom: "Living", terme: "beige", c: "#d6bf92" }, magenta: { nom: "Belonging", terme: "magenta", c: "#b5367a" },
      rouge: { nom: "Asserting yourself", terme: "red", c: "#d8432e" }, ambre: { nom: "Keeping your word", terme: "amber", c: "#e1a31c" },
      orange: { nom: "Achieving", terme: "orange", c: "#ee7a24" }, vert: { nom: "Welcoming", terme: "green", c: "#45a957" },
      jaune: { nom: "Connecting the dots", terme: "yellow", c: "#e6cf37" }, turquoise: { nom: "Being one", terme: "turquoise", c: "#22b3b2" },
    },
    vie: { q: "A good life, for you, is first of all…", o: {
      beige: "health, a roof, enough to get by", magenta: "my people, and our traditions", rouge: "doing what I want, without being walked over", ambre: "doing my duty and keeping my word",
      orange: "succeeding and making progress", vert: "real bonds, where everyone has a place", jaune: "understanding, and being useful in my own way", turquoise: "feeling connected to all living things" } },
    trancher: { q: "When a decision has to be made, you rely on…", o: {
      beige: "what my body tells me", magenta: "my intuition and the signs", rouge: "what I want, and I own it", ambre: "what is right, what is done",
      orange: "the facts, the pros and cons", vert: "what it will do to other people", jaune: "what works here, for whom, and for how long", turquoise: "silence, until it becomes obvious" } },
    avant: { q: "And a few years ago, a good life was first of all…" },
    herisse: { titre: "The people who tire you", q: "Who do you end up rolling your eyes at?", debut: "The person who…", aucun: "Nobody in particular", o: {
      beige: "only thinks about eating, sleeping and being left alone", magenta: "sees signs everywhere and knocks on wood", rouge: "talks loudly and takes up all the space", ambre: "recites the rules and lectures everyone",
      orange: "turns everything into a performance", vert: "wants everyone’s feelings before deciding", jaune: "looks down on everything with grand theories", turquoise: "floats above it all, and repeats that all is one" },
      reste: { q: "Once they have left, they stay on your mind…", o: ["for five minutes", "for an hour or two", "until the next day"] },
      vous: { q: "And you, can you…", e: ["Easily", "It depends", "With difficulty"], o: {
        beige: "eat, sleep and rest when you need to?", magenta: "let yourself go to play, to wonder, to a ritual?", rouge: "say no and take your place?", ambre: "keep a commitment once the urge has passed?",
        orange: "set yourself a goal, and enjoy reaching it?", vert: "listen to an emotion without trying to fix it?", jaune: "step back when everything is complicated?", turquoise: "make room for silence and for what is greater than you?" } } },
    tient: { titre: "What you hold on to", q: "What would you find hardest to do without?", aucun: "None of these", o: {
      beige: "knowing that I won’t run out of anything", magenta: "my little rituals, my lucky charms", rouge: "staying in control", ambre: "things being done properly",
      orange: "moving forward, getting results", vert: "everyone being happy, and in agreement", jaune: "understanding everything before I act", turquoise: "rising above, far from practical worries" },
      manque: { q: "When you don’t have it…", o: ["I adapt", "I tense up, then it passes", "I can’t think of anything else"] },
      prix: { q: "Has it ever cost you something?", aide: "sleep, a relationship, an opportunity", o: ["No", "A little", "Yes, clearly"] } },
  },

  /* 4. Ombre */
  ombre: {
    geste: { q: "Something hits you too hard. Your first move:", o: [
      { id: "exp", t: "I explain, I analyze" }, { id: "aid", t: "I look after others" }, { id: "rir", t: "I make a joke" },
      { id: "act", t: "I throw myself into a task" }, { id: "tai", t: "I go quiet, I shut down" }, { id: "att", t: "I hit back" },
      { id: "min", t: "I tell myself it’s nothing" }, { id: "cul", t: "I tell myself it’s my fault" }, { id: "res", t: "I stay with what I feel" } ] },
    emotion: { q: "Which emotion do you find hardest to show?", o: [
      { id: "colere", t: "Anger" }, { id: "tristesse", t: "Sadness" }, { id: "peur", t: "Fear" }, { id: "honte", t: "Shame" },
      { id: "fierte", t: "Pride" }, { id: "tendresse", t: "Tenderness" }, { id: "envie", t: "Envy" }, { id: "aucune", t: "None in particular" } ] },
    reproche: { q: "Which criticism would hurt you most?", aide: "Coming from someone you respect. Choose without thinking too much.", o: [
      { id: "egoisme", t: "Being selfish" }, { id: "faiblesse", t: "Being weak" }, { id: "paresse", t: "Being lazy" }, { id: "mechancete", t: "Being mean" }, { id: "froideur", t: "Being cold" },
      { id: "pretention", t: "Being full of yourself" }, { id: "incompetence", t: "Being incompetent" }, { id: "lachete", t: "Being a coward" }, { id: "naivete", t: "Being naive" }, { id: "detrop", t: "Being in the way" } ] },
    eblouit: { q: "Think of someone you admire a lot. What dazzles you is…", o: [
      { id: "assurance", t: "Their confidence" }, { id: "liberte", t: "Their freedom" }, { id: "calme", t: "Their calm" }, { id: "douceur", t: "Their gentleness" }, { id: "talent", t: "Their talent" },
      { id: "reussite", t: "Their success" }, { id: "joie", t: "Their joy" }, { id: "profondeur", t: "Their depth" }, { id: "aucun", t: "Nobody comes to mind" } ] },
    apres: { q: "You overreacted. The next day…", o: [
      { id: "rev", t: "I come back to it, to see what it touched in me" }, { id: "par", t: "I talk about it with someone" }, { id: "bou", t: "I go over it again and again" },
      { id: "pas", t: "I move on to something else" }, { id: "ret", t: "It rarely happens: I hold back before that" } ] },
  },

  /* 5. États */
  eveil: {
    pause: { titre: "Twenty seconds for you", texte: "Rest your eyes on the circle. Don’t look for anything. Just notice what happens.", bouton: "I’m ready", passer: "Skip the pause", fin: "Thank you." },
    vu: { q: "During those twenty seconds, mostly…", o: [
      { id: "att", t: "I was waiting for what comes next" }, { id: "pen", t: "I was thinking about something else" }, { id: "cor", t: "I felt my breath or my body" },
      { id: "ima", t: "I saw thoughts, images or an emotion go by" }, { id: "sil", t: "There was a moment of silence" } ] },
    fois: { q: "The last time that…", echelle: ["Never, I think", "A long time ago", "This month", "This week"], o: [
      { id: "gro", t: "you walked, ate or cooked and were really there" },
      { id: "sub", t: "you followed an intuition, a dream or an image, and it changed the way you saw things" },
      { id: "fri", t: "something gave you goosebumps: a piece of music, a place, a prayer" },
      { id: "tem", t: "you saw a thought arrive, and you didn’t follow it" },
      { id: "sil", t: "you tasted a silence where nothing was missing" },
      { id: "uni", t: "you no longer felt any border between you and everything else" } ] },
    journees: { q: "Over the last four weeks, days that went by without a single pause:", o: ["Almost none", "A few", "Most of them", "Almost all of them"] },
    rdv: { q: "Do you have a regular appointment with calm?", aide: "meditation, prayer, breathing, a walk without your phone", o: ["No", "From time to time", "Every week", "Almost every day"] },
  },

  envie: { q: "If only one thing could shift in the next three months, which would do you the most good?", o: [
    { id: "non", t: "Dare to say no, take my place" }, { id: "cal", t: "Slow down, find some calm again" }, { id: "res", t: "Understand what I feel" }, { id: "lie", t: "Get closer to other people" },
    { id: "dir", t: "Know where I’m going" }, { id: "con", t: "Trust myself" }, { id: "paix", t: "Make peace with a part of me" }, { id: "agi", t: "Move into action" } ] },
};
