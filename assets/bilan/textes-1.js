/* Bilan intégral : les questions.
   Tout ce que la personne lit pendant le bilan est ici. Le calcul est dans moteur.js, l'affichage dans ecrans.js.
   Pour une autre langue : traduire textes-1.js et textes-2.js, sans toucher aux identifiants (id, clés). */
'use strict';
window.BILAN = window.BILAN || {};
BILAN.q = {

  accueil: {
    sur: "Bilan intégral gratuit",
    titre: "Se regarder en entier, en dix minutes.",
    texte: "On se connaît par deux ou trois bouts, toujours les mêmes. Ce bilan fait le tour de vous en cinq étapes, puis dessine votre carte : ce qui vous porte, ce qui attend son tour, et trois pistes pour avancer.",
    bouton: "Commencer",
    reprendre: "Reprendre où j’en étais",
    recommencer: "Recommencer depuis le début", recommencerSur: "Oui, effacer et recommencer",
    revoir: "Revoir ma carte",
    note: "Vos réponses restent sur votre appareil. C’est un outil pour réfléchir, pas un test psychologique.",
    etapes: "Les cinq étapes",
    exemple: "À la fin, votre carte",
    exempleNote: "Ici, celle d’une personne inventée.",
  },

  /* Les cinq étapes, et leurs deux bords : le départ et la dernière question */
  parties: {
    depart: { nom: "Avant de commencer" },
    cotes: { n: 1, nom: "Vos quatre côtés", terme: "Les quadrants", court: "Ce que vous regardez, ce que vous oubliez",
      intro: "Une même situation se regarde de quatre côtés : ce que je vis, ce que je fais, ce qui nous relie, et le cadre autour. On a presque tous un côté préféré, et un côté que l’on oublie.",
      consigne: "Quatre situations. Touchez ce qui vous vient en premier, puis ce qui vous vient en dernier.", bouton: "Voir mes quatre côtés" },
    lignes: { n: 2, nom: "Vos onze façons de grandir", terme: "Les lignes d’intelligence", court: "Ce qui a mûri, ce qui attend",
      intro: "On peut jongler avec les idées et buter sur une émotion, ou l’inverse. Chaque capacité grandit à son rythme.",
      consigne: "Onze petites scènes. Choisissez ce qui vous arrive le plus souvent, même si ce n’est pas très glorieux.", bouton: "Continuer" },
    voir: { n: 3, nom: "Vos façons de voir", terme: "Les stades, les allergies, les attachements", court: "Ce qui vous ressemble, ce qui vous hérisse",
      intro: "En grandissant, on apprend plusieurs façons de voir le monde. On les garde toutes, comme des poupées russes. Certaines nous servent, d’autres nous serrent, et il y en a que l’on ne supporte plus.",
      consigne: "Répondez sans trop réfléchir.", bouton: "Continuer" },
    ombre: { n: 4, nom: "Ce que vous mettez de côté", terme: "L’ombre", court: "Les parts de vous qui passent par des détours",
      intro: "Pour garder l’amour des autres, ou la paix, on a tous rangé des morceaux de soi : une colère, une envie, une fierté. Ils reviennent par des détours.",
      consigne: "Rien d’inquiétant ici. On regarde seulement par où ils passent.", bouton: "Continuer" },
    eveil: { n: 5, nom: "Votre façon d’être là", terme: "Les états de conscience", court: "Du faire au silence",
      intro: "Dernière étape. On ne regarde plus ce que vous vivez, mais comment vous y êtes : dans l’action, dans vos images, ou en silence derrière tout cela.",
      consigne: "On commence par vingt secondes pour vous.", bouton: "Continuer" },
    envie: { nom: "Pour finir" },
  },

  ui: {
    etape: "Étape {n} sur 5", retour: "Retour", continuer: "Continuer", valider: "C’est bon", passer: "Passer",
    premier: "1er", dernier: "Dernier", enPremier: "En premier ?", enDernier: "Et en dernier ?",
    nonConcerne: "Ça ne m’arrive pas", impossible: "Impossible en ce moment", aucun: "Aucune ne me vient",
    reste: "encore {m} min environ", resteFin: "presque fini",
    choixUn: "Une seule réponse.", choixDeux: "Choisissez-en deux.", choixDeuxMax: "Deux au plus.", choixTroisMax: "Trois au plus.",
  },

  depart: {
    reponse: "Pensez à ces quatre dernières semaines, pas à la personne que vous aimeriez être. Il n’y a ni note, ni bonne réponse.",
    sujet: { q: "Pour commencer, qu’aimeriez-vous éclairer ?", o: [
      { id: "rel", t: "Une relation qui coince" },
      { id: "tra", t: "Mon travail, ma place" },
      { id: "emo", t: "Mes émotions" },
      { id: "cho", t: "Un choix à faire" },
      { id: "con", t: "Ma confiance en moi" },
      { id: "sen", t: "Le sens de tout ça" },
      { id: "moi", t: "Rien de précis : mieux me connaître" },
    ] },
    question: { q: "Et si c’était une question, avec vos mots ?", aide: "Facultatif. Elle reste sur votre appareil, et vous la retrouverez à la fin.", ex: "Par exemple : pourquoi est-ce que je dis toujours oui ?", passer: "Je n’ai pas de question précise" },
    energie: { q: "En ce moment, comment ça va ?", o: [
      { v: 3, t: "Plutôt bien, j’ai de l’élan" },
      { v: 2, t: "Des hauts et des bas" },
      { v: 1, t: "Je tiens, mais je tire sur la corde" },
      { v: 0, t: "C’est vraiment dur" },
    ] },
    dur: { titre: "Merci de le dire.",
      texte: ["Ce bilan peut attendre un jour plus calme : vos réponses seront gardées ici.", "Si vous continuez, on ira plus doucement, et quelques questions seront passées.", "Et si cela dure depuis plusieurs semaines, un médecin ou un psychologue est la bonne personne à qui en parler."],
      oui: "Continuer doucement", non: "Revenir un autre jour", garde: "C’est gardé. À bientôt, quand vous voudrez." },
  },

  /* 1. Quadrants. L'ordre des quatre réponses tourne d'une scène à l'autre (moteur.js). */
  cotes: {
    noms: {
      je: { nom: "Ce que je vis", a: "ce que vous vivez", terme: "Je · intérieur" },
      ca: { nom: "Ce que je fais", a: "ce que vous faites", terme: "Ça · extérieur" },
      nous: { nom: "Ce qui nous relie", a: "ce qui vous relie aux autres", terme: "Nous · culture" },
      cadre: { nom: "Le cadre autour", a: "le cadre autour de vous", terme: "Cela · systèmes" },
    },
    scenes: [
      { q: "Vous sortez d’une mauvaise semaine. Pour comprendre, vous regardez…", o: {
        je: "ce que j’ai ressenti", ca: "ce que j’ai fait : sommeil, repas, rythme", nous: "ce qui s’est passé avec mes proches", cadre: "l’organisation, les horaires, la charge" } },
      { q: "Vous voulez prendre une bonne habitude. Ce qui vous aide le plus :", o: {
        je: "savoir pourquoi j’y tiens", ca: "un geste précis, que je répète", nous: "le faire avec quelqu’un", cadre: "tout préparer pour que ce soit facile" } },
      { q: "Un proche vous dit : « Tu as changé. » Vous pensez à…", o: {
        je: "ce qui bouge en moi", ca: "ce que je fais autrement", nous: "ce que cela dit de nous deux", cadre: "ce qui a changé autour de moi" } },
      { q: "Ça se tend dans un groupe : famille, équipe, amis. Vous cherchez…", o: {
        je: "ce que cela réveille chez moi", ca: "qui a fait quoi, exactement", nous: "ce que personne n’ose dire", cadre: "ce qui cloche dans les règles ou l’organisation" } },
    ],
    gestes: { titre: "Et dans vos journées ?", q: "Ces quatre dernières semaines, combien de fois avez-vous…",
      o: { je: ["pris dix minutes pour écouter ce que vous viviez ?", "écrire, réfléchir, ne rien faire"],
           ca: ["fait du bien à votre corps ?", "bouger, dormir assez, bien manger"],
           nous: ["eu une vraie conversation, où l’on se dit les choses ?", ""],
           cadre: ["réglé ou rangé quelque chose qui vous simplifie la vie ?", "un papier, un horaire, un coin de la maison"] },
      echelle: ["Jamais", "Une ou deux fois", "Chaque semaine", "Presque chaque jour"] },
  },

  /* 2. Lignes : une scène par capacité, puis le regard des autres. s = niveau de la réponse (0 à 3), jamais montré. */
  lignes: {
    ordre: ["rel", "cor", "cog", "bes", "est", "emo", "ide", "mor", "val", "psy", "spi"],
    noms: {
      cog: { nom: "Penser", terme: "cognitive", c: "#62bbff" }, bes: { nom: "Besoins", terme: "des besoins", c: "#7fd69a" },
      ide: { nom: "Identité", terme: "de l’identité", c: "#a9a0ff" }, val: { nom: "Valeurs", terme: "des valeurs", c: "#f3c65a" },
      emo: { nom: "Émotions", terme: "émotionnelle", c: "#ff8f8f" }, est: { nom: "Beauté", terme: "esthétique", c: "#ffa873" },
      mor: { nom: "Justice", terme: "morale", c: "#5cd3c8" }, rel: { nom: "Liens", terme: "relationnelle", c: "#f595c6" },
      cor: { nom: "Corps", terme: "corporelle", c: "#b9db6b" }, spi: { nom: "Sens", terme: "spirituelle", c: "#cdb0ff" },
      psy: { nom: "Désir", terme: "du désir", c: "#ff7e9d" },
    },
    scenes: {
      rel: { q: "Un proche vous a fait de la peine.", court: "Quand un proche vous fait de la peine",
        o: ["Je m’éloigne, sans dire pourquoi.", "Ça ressort plus tard, en reproche.", "Je lui en parle, au bon moment.", "Je lui en parle, et j’écoute comment c’était de son côté."] },
      cor: { q: "Mâchoire serrée, ventre noué, dos raide : votre corps envoie un signal.", court: "Quand votre corps envoie un signal",
        o: ["Je le remarque quand ça fait vraiment mal.", "Je le sens, et je passe outre.", "Je bouge, je m’étire, je souffle.", "Je m’arrête, et je cherche ce qu’il me dit."] },
      cog: { q: "Quelqu’un défend l’inverse de ce que vous pensez.", court: "Quand on pense l’inverse de vous",
        o: ["Je décroche vite : pour moi, c’est faux.", "J’écoute surtout pour trouver la faille.", "Je comprends son raisonnement, et je garde le mien.", "Il m’arrive de repartir avec un avis un peu différent."] },
      bes: { q: "On vous demande un service. Vous aviez prévu de souffler.", court: "Quand on vous demande un service au mauvais moment",
        o: ["Je dis oui, sans même y penser.", "Je dis oui, et je m’en veux après.", "Je négocie : plus tard, ou moins longtemps.", "Je dis ce qu’il me faut, et on voit ensemble."] },
      est: { q: "La dernière fois que quelque chose de beau vous a fait ralentir, une lumière, une musique, un visage…", court: "La dernière fois que le beau vous a fait ralentir",
        o: ["Je ne m’en souviens pas.", "C’était il y a plusieurs semaines.", "C’était ces derniers jours.", "C’était hier ou aujourd’hui, et je pourrais le décrire."] },
      emo: { q: "Une émotion forte arrive.", court: "Quand une émotion forte arrive",
        o: ["Je m’en rends compte après coup.", "Ça déborde ou ça se bloque avant que j’aie les mots.", "Je peux dire laquelle : colère, peine, peur…", "Je peux dire laquelle, et ce qu’elle réclame."] },
      ide: { q: "Quelqu’un que vous respectez vous critique.", court: "Quand on vous critique",
        o: ["Ça me démolit pour plusieurs jours.", "Je me défends, ou je m’excuse, tout de suite.", "Ça pique, puis je trie le juste et le faux.", "Je peux l’entendre jusqu’au bout sans douter de ma valeur."] },
      mor: { q: "Devant vous, quelqu’un est traité injustement.", court: "Devant une injustice",
        o: ["Je me dis que cela ne me regarde pas.", "Ça me gêne, et je ne dis rien.", "J’en parle après, à la personne ou à quelqu’un.", "Je dis quelque chose sur le moment."] },
      val: { q: "Regardez la semaine passée. Ce qui compte le plus pour vous y a eu…", court: "Ce qui compte pour vous, la semaine passée",
        o: ["Je ne sais pas bien dire ce qui compte le plus.", "Aucune place : tout est passé avant.", "Une petite place, quand il restait du temps.", "Une vraie place, que j’ai défendue."] },
      psy: { q: "Vous avez envie de quelque chose, rien que pour vous.", court: "Quand vous avez envie de quelque chose",
        o: ["C’est rare : je ne sais pas bien ce dont j’ai envie.", "Je me dis que ce n’est pas raisonnable.", "Je me l’accorde, quand je l’ai mérité.", "Je me l’accorde, ou j’y renonce, sans en faire une histoire."] },
      spi: { q: "Un soir, tout se tait. Les grandes questions reviennent.", court: "Quand les grandes questions reviennent",
        o: ["Je mets un écran, ou du bruit.", "Elles me pèsent, et je ne sais pas quoi en faire.", "Je les laisse venir, et j’y pense un moment.", "Elles ont leur place : le silence, la nature, une prière, une pratique."] },
    },
    merci: { titre: "Et les autres, qu’en disent-ils ?", q: "On vous dit merci pour…", o: {
      rel: "votre écoute", cog: "vos idées claires", emo: "votre sensibilité", ide: "votre solidité", mor: "votre droiture", cor: "votre énergie",
      psy: "votre joie de vivre", est: "votre goût, votre œil", val: "votre fidélité à ce qui compte", spi: "votre profondeur", bes: "votre façon de dire vos limites" } },
    souhait: { titre: "Et parfois…", q: "On aimerait que vous…", o: {
      emo: "disiez ce que vous ressentez", bes: "vous arrêtiez avant d’être à bout", ide: "ayez confiance en vous", rel: "écoutiez jusqu’au bout", cor: "preniez soin de votre corps",
      psy: "vous fassiez plaisir", cog: "changiez parfois d’avis", val: "sachiez ce que vous voulez", mor: "osiez dire quand ce n’est pas juste", est: "preniez le temps de profiter", spi: "leviez le nez du quotidien" } },
  },

  /* 3. Stades : ce qui est familier, ce qui hérisse (allergie), ce qui tient (attachement) */
  stades: {
    ordre: ["beige", "magenta", "rouge", "ambre", "orange", "vert", "jaune", "turquoise"],
    noms: {
      beige: { nom: "Vivre", terme: "beige", c: "#d6bf92" }, magenta: { nom: "Appartenir", terme: "magenta", c: "#b5367a" },
      rouge: { nom: "S’affirmer", terme: "rouge", c: "#d8432e" }, ambre: { nom: "Tenir parole", terme: "ambre", c: "#e1a31c" },
      orange: { nom: "Réussir", terme: "orange", c: "#ee7a24" }, vert: { nom: "Accueillir", terme: "vert", c: "#45a957" },
      jaune: { nom: "Relier", terme: "jaune", c: "#e6cf37" }, turquoise: { nom: "Faire corps", terme: "turquoise", c: "#22b3b2" },
    },
    vie: { q: "Une bonne vie, pour vous, c’est d’abord…", o: {
      beige: "la santé, un toit, de quoi tenir", magenta: "les miens, et nos traditions", rouge: "faire ce que je veux, sans que l’on me marche dessus", ambre: "faire mon devoir et tenir parole",
      orange: "réussir et progresser", vert: "des liens vrais, où chacun a sa place", jaune: "comprendre, et être utile à ma façon", turquoise: "me sentir en lien avec tout le vivant" } },
    trancher: { q: "Quand il faut trancher, vous vous fiez à…", o: {
      beige: "ce que mon corps me dit", magenta: "mon intuition et les signes", rouge: "mon envie, et j’assume", ambre: "ce qui est bien, ce qui se fait",
      orange: "les faits, les pour et les contre", vert: "ce que cela fera aux autres", jaune: "ce qui marche ici, pour qui, et jusqu’à quand", turquoise: "le silence, jusqu’à ce que ce soit évident" } },
    avant: { q: "Et il y a quelques années, une bonne vie, c’était d’abord…" },
    herisse: { titre: "Les gens qui vous fatiguent", q: "Avec qui finissez-vous par lever les yeux au ciel ?", debut: "La personne qui…", aucun: "Personne en particulier", o: {
      beige: "ne pense qu’à manger, dormir et rester tranquille", magenta: "voit des signes partout et touche du bois", rouge: "parle fort et prend toute la place", ambre: "récite le règlement et fait la morale",
      orange: "transforme tout en performance", vert: "veut le ressenti de tout le monde avant de décider", jaune: "regarde tout de haut, avec ses grandes théories", turquoise: "plane, et répète que tout est un" },
      reste: { q: "Une fois partie, elle vous reste en tête…", o: ["cinq minutes", "une heure ou deux", "jusqu’au lendemain"] },
      vous: { q: "Et vous, arrivez-vous à…", e: ["Facilement", "Ça dépend", "Difficilement"], o: {
        beige: "manger, dormir et vous reposer quand il le faut ?", magenta: "vous laisser aller au jeu, au merveilleux, à un rituel ?", rouge: "dire non et prendre votre place ?", ambre: "tenir un engagement quand l’envie est passée ?",
        orange: "vous fixer un but, et aimer l’atteindre ?", vert: "écouter une émotion sans chercher à la régler ?", jaune: "prendre du recul quand tout est compliqué ?", turquoise: "faire une place au silence et à ce qui vous dépasse ?" } } },
    tient: { titre: "Ce à quoi vous tenez", q: "De quoi auriez-vous le plus de mal à vous passer ?", aucun: "De rien de tout cela", o: {
      beige: "savoir que je ne manquerai de rien", magenta: "mes petits rituels, mes porte-bonheur", rouge: "garder la main", ambre: "que les choses soient faites comme il faut",
      orange: "avancer, avoir des résultats", vert: "que tout le monde soit bien, et d’accord", jaune: "tout comprendre avant d’agir", turquoise: "prendre de la hauteur, loin des soucis pratiques" },
      manque: { q: "Quand cela vous manque…", o: ["je m’adapte", "je me crispe, puis ça passe", "je ne pense plus qu’à ça"] },
      prix: { q: "Est-ce que cela vous a déjà coûté quelque chose ?", aide: "du sommeil, une relation, une occasion", o: ["Non", "Un peu", "Oui, clairement"] } },
  },

  /* 4. Ombre */
  ombre: {
    geste: { q: "Quelque chose vous touche trop fort. Votre premier mouvement :", o: [
      { id: "exp", t: "J’explique, j’analyse" }, { id: "aid", t: "Je m’occupe des autres" }, { id: "rir", t: "Je plaisante" },
      { id: "act", t: "Je me jette dans une tâche" }, { id: "tai", t: "Je me tais, je me coupe" }, { id: "att", t: "Je contre-attaque" },
      { id: "min", t: "Je me dis que ce n’est rien" }, { id: "cul", t: "Je me dis que c’est ma faute" }, { id: "res", t: "Je reste avec ce que je ressens" } ] },
    emotion: { q: "Quelle émotion montrez-vous le plus difficilement ?", o: [
      { id: "colere", t: "La colère" }, { id: "tristesse", t: "La tristesse" }, { id: "peur", t: "La peur" }, { id: "honte", t: "La honte" },
      { id: "fierte", t: "La fierté" }, { id: "tendresse", t: "La tendresse" }, { id: "envie", t: "L’envie" }, { id: "aucune", t: "Aucune en particulier" } ] },
    reproche: { q: "Quel reproche vous ferait le plus mal ?", aide: "Dit par quelqu’un que vous respectez. Choisissez sans trop réfléchir.", o: [
      { id: "egoisme", t: "L’égoïsme" }, { id: "faiblesse", t: "La faiblesse" }, { id: "paresse", t: "La paresse" }, { id: "mechancete", t: "La méchanceté" }, { id: "froideur", t: "La froideur" },
      { id: "pretention", t: "La prétention" }, { id: "incompetence", t: "L’incompétence" }, { id: "lachete", t: "La lâcheté" }, { id: "naivete", t: "La naïveté" }, { id: "detrop", t: "Être de trop" } ] },
    eblouit: { q: "Pensez à quelqu’un que vous admirez beaucoup. Ce qui vous éblouit, c’est…", o: [
      { id: "assurance", t: "Son assurance" }, { id: "liberte", t: "Sa liberté" }, { id: "calme", t: "Son calme" }, { id: "douceur", t: "Sa douceur" }, { id: "talent", t: "Son talent" },
      { id: "reussite", t: "Sa réussite" }, { id: "joie", t: "Sa joie" }, { id: "profondeur", t: "Sa profondeur" }, { id: "aucun", t: "Personne ne me vient" } ] },
    apres: { q: "Vous avez réagi trop fort. Le lendemain…", o: [
      { id: "rev", t: "J’y reviens, pour voir ce que ça touchait chez moi" }, { id: "par", t: "J’en parle à quelqu’un" }, { id: "bou", t: "J’y repense en boucle" },
      { id: "pas", t: "Je passe à autre chose" }, { id: "ret", t: "Ça m’arrive peu : je me retiens avant" } ] },
  },

  /* 5. États */
  eveil: {
    pause: { titre: "Vingt secondes pour vous", texte: "Posez le regard sur le cercle. Ne cherchez rien. Remarquez seulement ce qui se passe.", bouton: "Je commence", passer: "Passer la pause", fin: "Merci." },
    vu: { q: "Pendant ces vingt secondes, surtout…", o: [
      { id: "att", t: "J’attendais la suite" }, { id: "pen", t: "Je pensais à autre chose" }, { id: "cor", t: "Je sentais mon souffle ou mon corps" },
      { id: "ima", t: "Je voyais passer des pensées, des images, une émotion" }, { id: "sil", t: "Il y a eu un instant de silence" } ] },
    fois: { q: "La dernière fois que…", echelle: ["Jamais, je crois", "Il y a longtemps", "Ce mois-ci", "Cette semaine"], o: [
      { id: "gro", t: "vous avez marché, mangé ou cuisiné en y étant vraiment" },
      { id: "sub", t: "vous avez suivi une intuition, un rêve ou une image, et cela a changé votre façon de voir" },
      { id: "fri", t: "vous avez eu des frissons : une musique, un lieu, une prière" },
      { id: "tem", t: "vous avez vu une pensée arriver, et vous ne l’avez pas suivie" },
      { id: "sil", t: "vous avez goûté un silence où rien ne manquait" },
      { id: "uni", t: "vous ne sentiez plus de frontière entre vous et le reste" } ] },
    journees: { q: "Ces quatre dernières semaines, les journées passées sans vous arrêter une seule fois :", o: ["Presque aucune", "Quelques-unes", "La plupart", "Presque toutes"] },
    rdv: { q: "Avez-vous un rendez-vous régulier avec le calme ?", aide: "méditation, prière, respiration, marche sans téléphone", o: ["Non", "De temps en temps", "Chaque semaine", "Presque chaque jour"] },
  },

  envie: { q: "Si une seule chose pouvait bouger d’ici trois mois, laquelle vous ferait le plus de bien ?", o: [
    { id: "non", t: "Oser dire non, prendre ma place" }, { id: "cal", t: "Ralentir, retrouver du calme" }, { id: "res", t: "Comprendre ce que je ressens" }, { id: "lie", t: "Me rapprocher des autres" },
    { id: "dir", t: "Savoir où je vais" }, { id: "con", t: "Me faire confiance" }, { id: "paix", t: "Faire la paix avec une part de moi" }, { id: "agi", t: "Passer à l’action" } ] },
};
