/**
 * ==========================================================================
 *  FICHIER UNIQUE DE CONTENU — ANNIVERSAIRE SIBABI AKPO FARIDA
 *  Modifiez ICI tous les textes, la date, le bénéficiaire et les médias,
 *  sans toucher à aucun composant.
 *
 *  • Les messages doux, la lettre, les vœux et les 20 qualités sont déjà remplis :
 *    personnalisez-les librement à votre goût.
 *  • Pour ajouter une note vocale dans « voeux.messages » : déposez un fichier
 *    MP3 dans public/audio/ puis renseignez par ex. audio: "/audio/voeu-1.mp3".
 * ==========================================================================
 */

export const personne = {
  prenom: "Farida",
  nomComplet: "SIBABI AKPO FARIDA",
  dateNaissanceLabel: "31 décembre 2006",
  dateAnniversaireLabel: "31 décembre 2026",
  // Cible du compte à rebours : 31/12/2026 à 00:00 heure de Lomé (UTC+0, sans heure d'été au Togo).
  dateCibleISO: "2026-12-31T00:00:00+00:00",
  age: 20,
};

export const beneficiaireInfo = {
  modalTitre: "Dépôt Mixx by Yas",
  numero: "+228 71 71 32 65",
  // Numéro copié dans le presse-papiers (format international sans espaces).
  numeroCopie: "+22871713265",
  // Le nom exact du titulaire s'affiche toujours dans l'application Mixx by Yas avant validation.
  beneficiaire: "Vérifie le nom exact affiché sur ton écran Mixx",
  titreFenetre: "Dépôt Mixx by Yas : +228 71 71 32 65",
  instructions:
    "Lorsque tu saisis ce numéro dans Mixx by Yas, l'opérateur affiche le nom du bénéficiaire sur ton écran. C'est ce nom officiel qu'il faut vérifier avant de valider.",
  etapes: [
    "Ouvre ton application Mixx by Yas (ou le menu habituel de ton opérateur).",
    "Choisis l'option de dépôt / transfert et saisis le numéro +228 71 71 32 65.",
    "Avant de valider, lis attentivement le nom du bénéficiaire affiché par Mixx by Yas.",
    "Confirme uniquement si ce nom correspond bien à la personne à qui tu veux offrir ton cadeau.",
  ],
  rappelVerification: "Vérifie toujours le nom du bénéficiaire affiché sur ton téléphone avant l'envoi.",
  aucunPaiement:
    "Aucun paiement n'est traité par ce site. Aucune information bancaire ou personnelle n'est demandée ni enregistrée. Tout dépôt s'effectue uniquement dans ton application Mixx by Yas.",
};

export const texts = {
  entree: {
    eyebrow: "31 · 12 · 2026 · Lomé",
    titreAvant: "Un cadeau pour toi,",
    titreNom: "Farida",
    sousTitre: "Un écrin de douceur, de lumière et d'amour, rien que pour tes 20 ans.",
    bouton: "Ouvrir",
    boutonOuvert: "Cadeau ouvert ✨",
    noteMusique: "La musique t'accompagne en douceur… touche « Ouvrir » pour découvrir ton écrin ♪",
    fallbackAlt: "Boîte cadeau rose et or",
  },
  hero: {
    titreLigne1: "Joyeux anniversaire",
    titreNom: "Farida",
    sousTitre: "SIBABI AKPO FARIDA · Née le 31 décembre 2006",
    ageSuffixe: " ans",
    agePhrase: "Aujourd'hui, le monde brille un peu plus fort pour toi.",
    citation: "Que chaque seconde de ce jour te rappelle combien tu es aimée, précieuse et unique.",
    badgeHaut: "Vingt ans de lumière",
    indiceDefilement: "Découvrir la suite",
  },
  countdown: {
    titre: "Compte à rebours",
    labelAvant: "Avant ton grand jour",
    sousLabelAvant: "Le rendez-vous est fixé au 31 décembre 2026 à minuit, à Lomé.",
    fuseau: "Heure de Lomé (UTC+0)",
    labelApres: "C'est ton jour",
    sousLabelApres: "Joyeux 20 ans, Farida ✨ Que ce jour te soit aussi doux que ton cœur.",
    unites: { jours: "Jours", heures: "Heures", minutes: "Minutes", secondes: "Secondes" },
  },
  histoire: {
    eyebrow: "Mémoires & lumière",
    titre: "Ton histoire, au fil du temps",
    sousTitre: "Cinq chapitres pour raconter ce que ton existence met de plus beau dans les cœurs.",
    consigne: "De tes premiers battements de vie à tous tes rêves, tu es une si belle histoire.",
    chapitres: [
      {
        id: "naissance",
        numero: "I",
        labelNumero: "Chapitre I",
        titre: "La naissance",
        date: "31 décembre 2006",
        texte: "Le 31 décembre 2006, alors que le monde s'apprêtait à tourner une page, tu es arrivée comme la plus tendre des promesses. La toute dernière date de l'année est devenue une date sacrée : celle où une petite lumière est née pour éclairer de si nombreux cœurs.",
        image: "/photos/01-portrait.jpeg",
        imageAlt: "Portrait lumineux de Farida — La naissance",
        cutout: "/cutouts/rose-rose.png",
      },
      {
        id: "enfance",
        numero: "II",
        labelNumero: "Chapitre II",
        titre: "L'enfance",
        date: "Les années de douceur",
        texte: "Il y a dans les premières années une magie qui ne s'efface jamais : un rire clair, des yeux curieux du monde, une confiance infinie dans le lendemain. En grandissant, tu as gardé ce précieux éclat, cette gentillesse instinctive qui met immédiatement les gens en confiance.",
        image: "/photos/02-souvenir.jpeg",
        imageAlt: "Souvenir de douceur de Farida — L'enfance",
        cutout: "/cutouts/pivoine.png",
      },
      {
        id: "moments-forts",
        numero: "III",
        labelNumero: "Chapitre III",
        titre: "Les moments forts",
        date: "Les étapes qui te font grandir",
        texte: "Chaque étape franchie, chaque effort fourni loin des regards, chaque petite victoire a dessiné la femme courageuse que tu deviens. Ces moments-là ne brillent pas seulement par la réussite : ils brillent par la force, la persévérance et ce sourire discret qui dit « j'y suis arrivée ».",
        image: "/photos/03-souvenir.jpeg",
        imageAlt: "Farida rayonnante — Les moments forts",
        cutout: "/cutouts/rose-peche.png",
      },
      {
        id: "aujourdhui",
        numero: "IV",
        labelNumero: "Chapitre IV",
        titre: "Aujourd'hui",
        date: "À tes 20 ans",
        texte: "Aujourd'hui, Farida, tu as vingt ans. Une douceur qui apaise, une présence qui rassure, une grâce naturelle qui ne demande aucun effort : tu es cette jeune femme lumineuse que l'on aime profondément pour ce qu'elle est, tout simplement, sans rien vouloir y changer.",
        image: "/photos/04-souvenir.jpeg",
        imageAlt: "Farida à ses 20 ans — Aujourd'hui",
        cutout: "/cutouts/rose-blanche.png",
      },
      {
        id: "reves",
        numero: "V",
        labelNumero: "Chapitre V",
        titre: "Les rêves",
        date: "Demain et tous les jours après",
        texte: "Que tes vingt ans ouvrent de grandes portes vers tout ce que ton cœur appelle à voix basse. Suis tes rêves même quand ils te semblent immenses, avance à ton rythme et garde la foi en toi : ceux qui t'aiment seront toujours là, juste à côté, pour t'encourager et te porter.",
        image: "/photos/01-portrait.jpeg",
        imageAlt: "Farida tournée vers ses rêves — Les rêves",
        cutout: "/cutouts/rose-rose.png",
      },
    ],
  },
  bouquet: {
    eyebrow: "Fleurs éternelles",
    titre: "Un bouquet qui éclot pour toi",
    sousTitre: "Continue à faire glisser la page : les roses et les pivoines s'ouvrent sous tes yeux, comme tes plus beaux rêves.",
    legendeRoses: "Roses d'amour",
    legendePivoines: "Pivoines de douceur",
    phases: ["Tout juste éclos", "Les pétales s'entrouvrent", "En pleine floraison"],
  },
  qualites: {
    eyebrow: "Petites merveilles",
    titre: "20 choses qu'on aime chez toi",
    sousTitre: "Vingt petits éclats de toi… Touche chaque carte pour la retourner et découvrir la douceur qu'elle cache.",
    cartes: [
      { numero: 1, etiquette: "01", qualite: "Ta douceur", texte: "Une douceur qui apaise tout, même les jours les plus agités." },
      { numero: 2, etiquette: "02", qualite: "Ton sourire", texte: "Ce sourire franc qui illumine une pièce entière en une seconde." },
      { numero: 3, etiquette: "03", qualite: "Ton cœur d'or", texte: "Tu donnes sans compter et tu aimes avec une générosité rare." },
      { numero: 4, etiquette: "04", qualite: "Ton courage", texte: "Même quand tu doutes, tu avances : et c'est cela ta force." },
      { numero: 5, etiquette: "05", qualite: "Ta tendresse", texte: "Dans tes gestes comme dans tes mots, on sent tant d'affection." },
      { numero: 6, etiquette: "06", qualite: "Ton rire", texte: "Ton rire est une petite musique que l'on n'oublie jamais." },
      { numero: 7, etiquette: "07", qualite: "Ton écoute", texte: "Tu sais entendre les mots comme les silences, sans juger." },
      { numero: 8, etiquette: "08", qualite: "Ta lumière", texte: "Chez toi brille une lueur chaude qui attire les beaux cœurs." },
      { numero: 9, etiquette: "09", qualite: "Ta sincérité", texte: "Ton cœur parle vrai, et c'est une richesse si précieuse." },
      { numero: 10, etiquette: "10", qualite: "Ta grâce", texte: "Une élégance naturelle dans ta façon d'être et d'aimer." },
      { numero: 11, etiquette: "11", qualite: "Ta détermination", texte: "Quand tu veux quelque chose, tu mets tout ton cœur à y arriver." },
      { numero: 12, etiquette: "12", qualite: "Ta gentillesse", texte: "Tes petites attentions changent la journée de ceux qui t'aiment." },
      { numero: 13, etiquette: "13", qualite: "Ton charme", texte: "Ce petit je-ne-sais-quoi qui rend ta présence si attachante." },
      { numero: 14, etiquette: "14", qualite: "Ton optimisme", texte: "Tu trouves toujours un rayon de soleil même sous les nuages." },
      { numero: 15, etiquette: "15", qualite: "Ta sensibilité", texte: "Ton cœur sensible fait de toi quelqu'un de profondément humain." },
      { numero: 16, etiquette: "16", qualite: "Ta fidélité", texte: "Sur les gens que tu aimes, on peut toujours compter en retour." },
      { numero: 17, etiquette: "17", qualite: "Ton énergie", texte: "Ta vitalité donne envie de croire en demain et de fêter la vie." },
      { numero: 18, etiquette: "18", qualite: "Ton imagination", texte: "Ton esprit rêveur imagine toujours des horizons pleins de couleurs." },
      { numero: 19, etiquette: "19", qualite: "Ta sagesse", texte: "À vingt ans, tu as déjà une douceur d'esprit et un recul rares." },
      { numero: 20, etiquette: "20", qualite: "Ton authenticité", texte: "Tu es toi, simplement et fièrement… et c'est ce qu'on aime le plus." },
    ],
  },
  galerie: {
    eyebrow: "Galerie",
    titre: "Souvenirs en images",
    sousTitreCircular: "Fais glisser le carrousel ou touche une photo pour l'ouvrir en grand.",
    sousTitreMasonry: "Touche une photo pour l'afficher en plein écran.",
  },
  videos: {
    eyebrow: "Cinéma intime",
    titre: "En mouvement",
    sousTitre: "Laisse-toi porter par l'image : la musique de fond s'arrête le temps du film, puis revient en douceur.",
    boutonLecture: "Lire la vidéo",
    messageMusique: "♪ Musique en pause pendant le lecteur",
    musiqueActive: "♪ Musique de fond en lecture",
    chargement: "Chargement de la vidéo…",
    relire: "Revoir la vidéo",
    labels: {
      lire: "Lire la vidéo",
      pause: "Mettre la vidéo en pause",
      relire: "Revoir la vidéo",
      sonCouper: "Couper le son de la vidéo",
      sonActiver: "Activer le son de la vidéo",
      pleinEcran: "Afficher la vidéo en plein écran",
      quitterPleinEcran: "Quitter le plein écran",
      progression: "Progression de la vidéo",
      quitterLectureAuto: "Réactiver le son",
    },
    erreurTitre: "Cette vidéo ne peut pas être lue pour le moment",
    erreurTexte: "Vérifie ta connexion puis réessaie, ou ouvre directement le fichier.",
    erreurReessayer: "Réessayer",
    ouvrirFichier: "Ouvrir le fichier vidéo",
  },
  voeux: {
    eyebrow: "Paroles du cœur",
    titre: "Les vœux de tes proches",
    sousTitre: "Des mots tendres, des bénédictions et tellement d'amour pour tes vingt ans.",
    labelAudio: "Message vocal · la musique de fond se met en pause pendant l'écoute",
    boutonEcouter: "Écouter le message vocal",
    boutonPause: "Mettre en pause",
    audioManquant: "Ce message vocal n'a pas pu être chargé. Vérifie ta connexion ou le chemin du fichier.",
    // Laissé volontairement vide : aucune instruction technique ne s'affiche aux visiteurs.
    consigneAudio: "",
    emplacementAudio: "",
    messages: [
      {
        id: "voeu-1",
        auteur: "Ta famille",
        relation: "Pour notre tendre Farida",
        texte: "Farida, te voilà à l'aube de tes vingt ans, et notre cœur déborde de fierté. Merci d'être cette lumière douce dans notre quotidien. Nous te souhaitons une vie remplie de paix, de santé, de rires et d'amour.",
        // Exemple pour ajouter une voix : déposez le fichier dans public/audio/ puis :
        // audio: "/audio/voeu-1.mp3",
        audio: "",
      },
      {
        id: "voeu-2",
        auteur: "Tes proches",
        relation: "Avec toute notre tendresse",
        texte: "Pour tes 20 ans, nous te souhaitons des matins doux, des rires qui reviennent toujours, des rêves qui se réalisent un à un et des mains chaudes pour te tenir quand le vent souffle. Tu mérites tellement de bonheur.",
        audio: "",
      },
      {
        id: "voeu-3",
        auteur: "Tes amis",
        relation: "Du plus profond du cœur",
        texte: "Joyeux 20 ans ma belle Farida ! Que cette nouvelle année de ta vie te ressemble : lumineuse, douce et pleine de belles surprises. Merci pour ta gentillesse et pour toutes ces petites attentions qui nous touchent tant.",
        audio: "",
      },
      {
        id: "voeu-4",
        auteur: "Un cœur qui t'aime",
        relation: "Aujourd'hui et pour longtemps",
        texte: "Que l'année de tes vingt ans soit le début d'une très belle aventure. Garde confiance en toi, crois en tes rêves et n'oublie jamais combien tu es précieuse. Nous t'aimons fort et nous serons toujours là pour toi.",
        audio: "",
      },
    ],
  },
  lettre: {
    eyebrow: "Correspondance du cœur",
    titre: "Une lettre pour toi",
    sousTitre: "Touche le sceau de cire pour décacheter l'enveloppe.",
    boutonOuvrir: "Ouvrir la lettre",
    boutonFermer: "Refermer la lettre",
    sceauLettres: "Pour Farida",
    // Premier élément = formule d'appel, dernier = signature, entre les deux = paragraphes animés.
    contenu: [
      "Ma chère Farida,",
      "Le dernier jour de l'année a une saveur toute particulière depuis que tu es née. À chaque fin décembre, le monde entier s'apprête à fêter un nouveau départ, mais pour ceux qui t'aiment, la plus belle des fêtes s'appelle Farida : le 31 décembre 2006, une lumière est arrivée et a changé le goût des jours.",
      "Vingt ans : ce chiffre sonne comme une promesse. C'est l'âge où l'on est encore assez libre pour rêver très grand, et déjà assez forte pour commencer à construire. Garde cette part d'enfant qui fait briller tes yeux, et laisse ta détermination tracer le chemin.",
      "Je te souhaite des journées douces comme du velours, des rires qui te viennent du fond du cœur, des personnes qui te respectent autant qu'elles t'aiment, et la certitude de ne jamais t'oublier pour faire plaisir. Tu mérites d'être choyée, écoutée et heureuse, simplement.",
      "Quand la vie ira vite, souviens-toi qu'autour de toi veillent des cœurs qui te veulent du bien. Joyeux 20ᵉ anniversaire, ma belle Farida. Que ce 31 décembre 2026 reste gravé comme l'un des plus doux matins de ta vie.",
      "Avec tout mon amour, aujourd'hui et toujours.",
    ],
  },
  gateau: {
    eyebrow: "Le moment magique",
    titre: "20 bougies, un seul vœu",
    sousTitre: "Touche les flammes pour les éteindre une à une, ou souffle tout d'un coup en pensant très fort à ton rêve.",
    boutonSouffler: "Souffler les 20 bougies",
    restant: (n) => (n > 0 ? `Encore ${n} bougie${n > 1 ? "s" : ""} allumée${n > 1 ? "s" : ""}` : "Toutes les bougies sont éteintes"),
    souhait: "Fais un vœu",
    sousSouhait: "Ferme les yeux, pense à ce que ton cœur désire le plus… et laisse la magie opérer.",
    boutonRejouer: "Rallumer les bougies",
  },
  cadeau: {
    eyebrow: "Attention particulière",
    titre: "Lui offrir un cadeau",
    sousTitre: "Un petit geste tendre pour combler Farida et l'accompagner vers ses plus beaux rêves.",
    bouton: "Offrir un cadeau",
    boutonCopier: "Copier le numéro",
    boutonCopieOk: "Numéro copié ✓",
    boutonCopieErreur: "Sélectionnez le numéro pour le copier",
    boutonFermer: "Fermer",
    labelBeneficiaire: "Bénéficiaire à vérifier",
  },
  musique: {
    labelJouer: "Lecture de la musique",
    labelPause: "Mettre la musique en pause",
    labelIndisponible: "Fichier musical à ajouter",
    sousLabelActif: "Musique",
    sousLabelPause: "En pause",
    sousLabelVideo: "Pause vidéo",
    sousLabelAbsent: "MP3 absent",
  },
  coeurs: {
    indice: "Touche la page : de petits cœurs s'envolent ♥",
  },
  placeholders: {
    photoTitre: "Un souvenir en chemin",
    photoTexte: "Cette photo apparaîtra ici dès qu'elle sera disponible.",
    videoTitre: "Cette vidéo est momentanément indisponible",
    videoTexte: "Vérifie ta connexion puis recharge la page pour revoir ce joli moment.",
  },
};

export const medias = {
  musique: {
    src: "/music/anniversaire.mp3",
    volume: 0.65,
  },
  // CircularGallery attend : { image, text, description }
  photos: [
    { image: "/photos/01-portrait.jpeg", text: "Farida", description: "Ton sourire, ta lumière" },
    { image: "/photos/02-souvenir.jpeg", text: "Douceur", description: "Un instant de grâce" },
    { image: "/photos/03-souvenir.jpeg", text: "Rayonnante", description: "La lumière en toi" },
    { image: "/photos/04-souvenir.jpeg", text: "Éclat", description: "Vingt ans de beauté" },
    { image: "/photos/05-souvenir.jpeg", text: "Tendresse", description: "Un éclat de douceur" },
    { image: "/photos/06-souvenir.jpeg", text: "Naturelle", description: "Belle, tout simplement" },
    { image: "/photos/07-souvenir.jpeg", text: "Lumineuse", description: "Ton aura qui fait du bien" },
  ],
  // Masonry attend : { id, img, width, height, title, description, alt }
  masonryPhotos: [
    { id: "p1", img: "/photos/01-portrait.jpeg", width: 900, height: 1600, title: "Farida", description: "Portrait en lumière" },
    { id: "p2", img: "/photos/02-souvenir.jpeg", width: 1086, height: 1448, title: "Douceur", description: "Souvenir précieux" },
    { id: "p3", img: "/photos/03-souvenir.jpeg", width: 1200, height: 1600, title: "Rayonnante", description: "Un éclat de vie" },
    { id: "p4", img: "/photos/04-souvenir.jpeg", width: 1200, height: 1600, title: "Inoubliable", description: "Joyeux 20 ans" },
    { id: "p5", img: "/photos/05-souvenir.jpeg", width: 540, height: 960, title: "Tendresse", description: "Un éclat de douceur" },
    { id: "p6", img: "/photos/06-souvenir.jpeg", width: 540, height: 960, title: "Naturelle", description: "Belle, tout simplement" },
    { id: "p7", img: "/photos/07-souvenir.jpeg", width: 960, height: 1280, title: "Lumineuse", description: "Ton aura qui fait du bien" },
  ],
  videos: [
    {
      src: "/videos/01-moment.mp4",
      poster: "/photos/02-souvenir.jpeg",
      titre: "Un moment à revivre",
      legende: "Un instant suspendu, juste pour te voir briller. Touche l'image pour lire ou mettre en pause.",
    },
  ],
  modeles: {
    boite: { glb: "/models/boite-cadeau.glb", png: "/cutouts/boite-cadeau.png" },
    gateau: { glb: "/models/gateau.glb", png: "/cutouts/gateau.png" },
    roses: { glb: "/models/roses.glb", png: "/cutouts/roses.png" },
    pivoines: { glb: "/models/pivoines.glb", png: "/cutouts/pivoines.png" },
  },
};
