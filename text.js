// All words printed on the two pages. Health advice follows bag.admin.ch/hitze.
// French and Italian were translated with AI and must be checked by a native speaker.
const TEXT = {
  de: {
    title: n => n ? `Hitzeplan für ${n}` : "Mein Hitzeplan", when: "Gilt, wenn es draussen über 30 Grad ist",
    rules: [["Ruhig bleiben", ["Zwischen 11 und 17 Uhr nichts Anstrengendes", "Früh am Morgen einkaufen", "Im Schatten gehen"]], ["Kühl bleiben", ["Am Tag Fenster und Läden zu", "Nachts und früh am Morgen lüften", "Nasses Tuch auf Stirn und Nacken"]], ["Trinken", ["Auch ohne Durst trinken", "@drink", "Leicht essen, kein Alkohol"]]],
    drink: "Mindestens 1,5 Liter am Tag", drinkDoc: "So viel, wie Arzt oder Ärztin sagt: ______ Liter",
    where: "Hier ist es kühler", none: "Kein kühler Ort zu Fuss erreichbar. Abgemacht ist:", home: "Daheim", open: "Offen", walk: m => `${m} Min. zu Fuss`, water: "Trinkbrunnen",
    kinds: { library: "Bibliothek", museum: "Museum, evtl. Eintritt", church: "Kirche", park: "Park mit Schatten" },
    todo: { library: "Zeitung lesen, in Büchern blättern", museum: "Ausstellung anschauen, dazwischen sitzen", church: "Still sitzen, eine Kerze anzünden", park: "Auf einer Bank im Schatten sitzen" },
    alarm: "Schwindlig, verwirrt, Kopfweh, schwach, übel?", act: "Hinlegen. Wasser trinken. Nasses Tuch auf die Haut. Sofort jemanden anrufen.",
    staff: "Personal im Haus", actStaff: "Hinlegen. Wasser trinken. Nasses Tuch auf die Haut. Sofort das Personal rufen.", noStaff: "Nimmt niemand ab: sofort das Personal anrufen.", ac: "Klimaanlage einschalten",
    worse: "Nicht bald besser? 144 anrufen. Bewusstlos? Sofort 144, nichts zu trinken geben.",
    emergency: "Notfall", zh: "Ärztefon, gratis, Tag und Nacht", doctor: "Arztpraxis", daily: t => `ruft an Hitzetagen um ${t} Uhr an`, fam: "Familie",
    src: "Quellen: Bundesamt für Gesundheit (bag.admin.ch/hitze), Stadt Zürich. Medikamente bei Hitze: Arztpraxis oder Apotheke fragen. Orte © OpenStreetMap-Mitwirkende, Karte © swisstopo. Gehzeiten geschätzt, Öffnungszeiten vorher prüfen. Ersetzt keine ärztliche Beratung.",
    call: {
      title: n => `Der tägliche Anruf bei ${n || "____________"}`, when: t => `An jedem Tag über 30 Grad, um ${t || "____"} Uhr`, ask: "Fragen", days: "Tag",
      q: [["Wie viele Gläser hast du heute getrunken?", "Trinkt gleich ein Glas zusammen."], ["Sind Fenster und Läden zu? Wie warm ist es im Schlafzimmer?", "Ist es drinnen kaum auszuhalten: heute an einen kühlen Ort oder zu dir."], ["Ist dir schwindlig oder übel? Hast du Kopfweh, bist du schwach?", "Ja: hinlegen, trinken, kühlen. In einer Stunde wieder anrufen."], ["Was hast du gegessen?", "Kleine Mahlzeiten, Früchte, Bouillon."], ["Wohin gehst du heute, wenn es zu heiss wird?", "Nenne einen Ort vom Plan. Prüfe, ob er offen ist."]],
      listen: "Hör auch auf die Stimme", red: "Verwirrt, lallt oder lässt sich kaum wecken? Sofort 144.", no: p => `Nimmt niemand ab: nach 15 Minuten nochmals anrufen. Dann ${p || "jemanden in der Nähe"} bitten, zu klingeln.`,
      src: "Tägliche Anrufe empfiehlt das Bundesamt für Gesundheit (bag.admin.ch/hitze). Die Fragen und die 15 Minuten sind unser Vorschlag, nicht medizinisch geprüft." } },
  fr: {
    title: n => n ? `Plan canicule pour ${n}` : "Mon plan canicule", when: "Quand il fait plus de 30 degrés dehors",
    rules: [["Rester calme", ["Pas d’effort entre 11 h et 17 h", "Faire les courses tôt le matin", "Marcher à l’ombre"]], ["Rester au frais", ["Fenêtres et stores fermés le jour", "Aérer la nuit et tôt le matin", "Linge humide sur le front et la nuque"]], ["Boire", ["Boire même sans soif", "@drink", "Manger léger, pas d’alcool"]]],
    drink: "Au moins 1,5 litre par jour", drinkDoc: "La quantité fixée par le médecin : ______ litre",
    where: "Ici, il fait plus frais", none: "Aucun lieu frais accessible à pied. Nous avons convenu :", home: "Maison", open: "Ouvert", walk: m => `${m} min à pied`, water: "Fontaine d’eau potable",
    kinds: { library: "Bibliothèque", museum: "Musée, évent. payant", church: "Église", park: "Parc ombragé" },
    todo: { library: "Lire le journal, feuilleter des livres", museum: "Voir l’exposition, s’asseoir entre deux", church: "S’asseoir au calme, allumer une bougie", park: "S’asseoir sur un banc à l’ombre" },
    alarm: "Vertige, confusion, mal de tête, faiblesse, nausée ?", act: "S’allonger. Boire de l’eau. Linge humide sur la peau. Appeler quelqu’un tout de suite.",
    staff: "Personnel de la maison", actStaff: "S’allonger. Boire de l’eau. Linge humide sur la peau. Appeler tout de suite le personnel.", noStaff: "Pas de réponse : appeler tout de suite le personnel.", ac: "Allumer la climatisation",
    worse: "Pas vite mieux ? Appeler le 144. Inconscient ? 144 tout de suite, ne rien donner à boire.",
    emergency: "Urgence", zh: "Ärztefon, gratuit, jour et nuit", doctor: "Médecin", daily: t => `appelle à ${t} les jours de canicule`, fam: "Famille",
    src: "Sources : Office fédéral de la santé publique (bag.admin.ch/hitze). Médicaments et chaleur : demander au médecin ou à la pharmacie. Lieux © contributeurs OpenStreetMap, carte © swisstopo. Temps de marche estimés, vérifier les horaires. Ne remplace pas un avis médical.",
    call: {
      title: n => `L’appel quotidien à ${n || "____________"}`, when: t => `Chaque jour à plus de 30 degrés, à ${t || "____"}`, ask: "Questions", days: "Jour",
      q: [["Combien de verres as-tu bus aujourd’hui ?", "Buvez un verre ensemble maintenant."], ["Fenêtres et stores sont-ils fermés ? Fait-il chaud dans la chambre ?", "Si c’est à peine supportable : aller au frais aujourd’hui, ou chez toi."], ["As-tu des vertiges, la nausée, mal à la tête ? Te sens-tu faible ?", "Oui : s’allonger, boire, se rafraîchir. Rappeler dans une heure."], ["Qu’as-tu mangé ?", "Petits repas, fruits, bouillon."], ["Où vas-tu aujourd’hui s’il fait trop chaud ?", "Nomme un lieu du plan. Vérifie qu’il est ouvert."]],
      listen: "Écoute aussi la voix", red: "Confusion, parole pâteuse ou réveil difficile ? 144 tout de suite.", no: p => `Pas de réponse : rappeler après 15 minutes. Puis demander à ${p || "quelqu’un de proche"} d’aller sonner.`,
      src: "L’Office fédéral de la santé publique recommande un contact quotidien (bag.admin.ch/hitze). Les questions et les 15 minutes sont notre proposition, sans validation médicale." } },
  it: {
    title: n => n ? `Piano caldo per ${n}` : "Il mio piano caldo", when: "Quando fuori ci sono più di 30 gradi",
    rules: [["Stare tranquilli", ["Niente sforzi tra le 11 e le 17", "Fare la spesa al mattino presto", "Camminare all’ombra"]], ["Stare al fresco", ["Di giorno finestre e imposte chiuse", "Arieggiare di notte e al mattino presto", "Panno umido su fronte e nuca"]], ["Bere", ["Bere anche senza sete", "@drink", "Pasti leggeri, niente alcol"]]],
    drink: "Almeno 1,5 litri al giorno", drinkDoc: "La quantità indicata dal medico: ______ litri",
    where: "Qui è più fresco", none: "Nessun luogo fresco raggiungibile a piedi. Abbiamo deciso:", home: "Casa", open: "Aperto", walk: m => `${m} min a piedi`, water: "Fontana di acqua potabile",
    kinds: { library: "Biblioteca", museum: "Museo, evt. a pagamento", church: "Chiesa", park: "Parco ombreggiato" },
    todo: { library: "Leggere il giornale, sfogliare libri", museum: "Visitare la mostra, sedersi ogni tanto", church: "Sedersi in silenzio, accendere una candela", park: "Sedersi su una panchina all’ombra" },
    alarm: "Vertigini, confusione, mal di testa, debolezza, nausea?", act: "Sdraiarsi. Bere acqua. Panno umido sulla pelle. Chiamare subito qualcuno.",
    staff: "Personale della casa", actStaff: "Sdraiarsi. Bere acqua. Panno umido sulla pelle. Chiamare subito il personale.", noStaff: "Non risponde: chiamare subito il personale.", ac: "Accendere il climatizzatore",
    worse: "Non migliora presto? Chiamare il 144. Priva di sensi? Subito 144, non dare da bere.",
    emergency: "Emergenza", zh: "Ärztefon, gratis, giorno e notte", doctor: "Medico", daily: t => `chiama alle ${t} nei giorni di caldo`, fam: "Famiglia",
    src: "Fonti: Ufficio federale della sanità pubblica (bag.admin.ch/hitze). Medicamenti e caldo: chiedere al medico o in farmacia. Luoghi © contributori OpenStreetMap, carta © swisstopo. Tempi stimati, verificare gli orari. Non sostituisce il parere medico.",
    call: {
      title: n => `La chiamata quotidiana a ${n || "____________"}`, when: t => `Ogni giorno sopra i 30 gradi, alle ${t || "____"}`, ask: "Domande", days: "Giorno",
      q: [["Quanti bicchieri hai bevuto oggi?", "Bevete subito un bicchiere insieme."], ["Finestre e imposte sono chiuse? Fa caldo in camera?", "Se è quasi insopportabile: oggi in un luogo fresco o da te."], ["Hai vertigini, nausea, mal di testa? Ti senti debole?", "Sì: sdraiarsi, bere, rinfrescarsi. Richiamare tra un’ora."], ["Che cosa hai mangiato?", "Pasti piccoli, frutta, brodo."], ["Dove vai oggi se fa troppo caldo?", "Indica un luogo del piano. Controlla che sia aperto."]],
      listen: "Ascolta anche la voce", red: "Confusione, parla male o si sveglia a fatica? Subito 144.", no: p => `Non risponde: richiamare dopo 15 minuti. Poi chiedere a ${p || "qualcuno vicino"} di suonare alla porta.`,
      src: "L’Ufficio federale della sanità pubblica raccomanda un contatto quotidiano (bag.admin.ch/hitze). Le domande e i 15 minuti sono una nostra proposta, senza verifica medica." } },
  en: {
    title: n => n ? `Heat plan for ${n}` : "My heat plan", when: "Use when it is over 30 degrees outside",
    rules: [["Take it slow", ["Nothing tiring between 11 am and 5 pm", "Shop early in the morning", "Walk in the shade"]], ["Stay cool", ["Windows and shutters closed by day", "Air the home at night and early morning", "Wet cloth on forehead and neck"]], ["Drink", ["Drink even if you are not thirsty", "@drink", "Eat light meals, no alcohol"]]],
    drink: "At least 1.5 litres a day", drinkDoc: "As much as your doctor says: ______ litres",
    where: "It is cooler here", none: "No cool place within walking distance. We agreed on:", home: "Home", open: "Open", walk: m => `${m} min walk`, water: "Drinking fountain",
    kinds: { library: "Library", museum: "Museum, may charge entry", church: "Church", park: "Park with shade" },
    todo: { library: "Read the paper, browse the books", museum: "See the exhibition, sit down in between", church: "Sit quietly, light a candle", park: "Sit on a bench in the shade" },
    alarm: "Dizzy, confused, headache, weak, sick?", act: "Lie down. Drink water. Put a wet cloth on your skin. Call someone right away.",
    staff: "Staff in the house", actStaff: "Lie down. Drink water. Put a wet cloth on your skin. Call the staff right away.", noStaff: "No answer: call the staff right away.", ac: "Switch on the air conditioning",
    worse: "Not better soon? Call 144. Unconscious? Call 144 at once, give nothing to drink.",
    emergency: "Emergency", zh: "Ärztefon, free, day and night", doctor: "Doctor", daily: t => `calls at ${t} on hot days`, fam: "Family",
    src: "Sources: Federal Office of Public Health (bag.admin.ch/hitze), City of Zurich. Medicines in the heat: ask your doctor or pharmacy. Places © OpenStreetMap contributors, map © swisstopo. Walking times are estimates, check opening hours first. Not a substitute for medical advice.",
    call: {
      title: n => `The daily call to ${n || "____________"}`, when: t => `Every day over 30 degrees, at ${t || "____"}`, ask: "Questions", days: "Day",
      q: [["How many glasses have you had today?", "Drink one together right now."], ["Are the windows and shutters closed? How warm is the bedroom?", "If it is hard to bear indoors: go to a cool place today, or to yours."], ["Do you feel dizzy or sick? A headache? Weak?", "Yes: lie down, drink, cool down. Call again in one hour."], ["What have you eaten?", "Small meals, fruit, broth."], ["Where will you go today if it gets too hot?", "Name a place from the plan. Check that it is open."]],
      listen: "Listen to the voice too", red: "Confused, slurring or hard to wake? Call 144 at once.", no: p => `No answer: call again after 15 minutes. Then ask ${p || "someone nearby"} to ring the doorbell.`,
      src: "The Federal Office of Public Health recommends daily contact (bag.admin.ch/hitze). The questions and the 15 minutes are our suggestion and have not been medically reviewed." } }
};
if (typeof module !== "undefined") module.exports = TEXT;
