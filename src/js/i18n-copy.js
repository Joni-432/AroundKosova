import { getLang } from "./i18n.js";

const DEST = {
  prizren: {
    summary: "Ura osmane, një kala në kodër dhe një qytet i vjetër i gjallë mbi lumë.",
    detail: "Ec nëpër pazar, ngjitu në kala në perëndim dhe qëndro në kafenetë buzë lumit.",
  },
  prishtina: {
    summary: "Rrugë kafesh, arkitekturë e guximshme dhe një kryeqytet plot energji.",
    detail: "Fillo nga qendra, pastaj endu nëpër kafenetë e lagjeve dhe tregjet e mbrëmjes.",
  },
  peja: {
    summary: "Një qytet hyrës për rrugët malore, manastiret dhe ditët në natyrë.",
    detail: "Përdore Pejën si bazë për Kanionin e Rugovës dhe vendet e trashëgimisë aty pranë.",
  },
  gjakova: {
    summary: "Një pazar i gjatë osman dhe një urë elegante prej guri.",
    detail: "Shfleto punishtet, pastaj ec në rrugën e tregut të vjetër drejt lumit.",
  },
  rugova: {
    summary: "Një grykë dramatike me mure gëlqerore, via ferrata dhe një zip line të gjatë.",
    detail: "Ec në buzë të kanionit, provo via ferrata-n dhe fli në një fshat malor.",
  },
  brezovica: {
    summary: "Pista dimërore dhe livadhe verore në vargun e Sharrit.",
    detail: "Bëj ski në dimër, ec në kreshta në verë dhe shiko motin që ndryshon shpejt.",
  },
  mirusha: {
    summary: "Një varg liqenesh dhe ujëvarash nëpër një kanion gëlqeror.",
    detail: "Ndiq shtegun e kanionit, noto ku është e sigurt dhe merr këpucë uji.",
  },
  gadime: {
    summary: "Salla mermeri, kalime nëntokësore dhe formacione që shkëlqejnë.",
    detail: "Bashkohu me një vizitë të udhëhequr dhe merr një shtresë të lehtë — shpella mbetet e freskët.",
  },
  prevalla: {
    summary: "Livadhe alpine, pyll pishe dhe një qafë e lartë mali.",
    detail: "Bëj piknik mbi Prizren, pastaj vazhdo drejt kreshtave të Sharrit.",
  },
  "novo-brdo": {
    summary: "Rrënoja të një kalaje mesjetare mbi një kreshtë të vendit të vjetër minerar.",
    detail: "Ec muret për pamje të gjera dhe lexoje vendin si një udhëtim të shkurtër gjysmëditor.",
  },
  gjeravica: {
    summary: "Maja më e lartë e Kosovës, me një liqen akullnajor poshtë majës.",
    detail: "Nisu herët, kontrollo parashikimin dhe shko me një udhërrëfyes lokal nëse je i ri në këtë varg.",
  },
  decani: {
    summary: "Një manastir i listuar nga UNESCO me afreske dhe një oborr të qetë.",
    detail: "Vishu modestisht, mbaj zërin ulët dhe lër kohë për brendësinë e kishës.",
  },
  gracanica: {
    summary: "Një kishë e shekullit XIV e njohur për afresket, afër kryeqytetit.",
    detail: "Kombinoje vizitën me një pasdite të qetë në Prishtinë.",
  },
  batllava: {
    summary: "Një rezervuar më pak se një orë nga kryeqyteti, i mirë për një pasdite të qetë.",
    detail: "Ec bregun, noto në sezon dhe merr një piknik.",
  },
  brod: {
    summary: "Një fshat malor me pista skish afër dhe rrugica të qeta prej guri.",
    detail: "Kombinoje me Prevallën ose një ecje të shkurtër në kreshtë.",
  },
  germia: {
    summary: "Shtigje pyjore në skaj të kryeqytetit.",
    detail: "Një ecje e lehtë në mëngjes para kafeneve në qytet.",
  },
  kacanik: {
    summary: "Një grykë lumi me një kala dhe shtigje ecjeje.",
    detail: "Ndiq shtegun buzë lumit dhe ndalu te pikat e pamjes.",
  },
  dranoc: {
    summary: "Një kullë e fortifikuar prej guri që tregon si jetonin familjet malësore.",
    detail: "Vizitoje me një mikpritës lokal nëse ofrohet një tur.",
  },
  leqinat: {
    summary: "Një liqen akullnajor që arrihet me një shteg malor.",
    detail: "Nisu herët dhe merr shtresa — moti ndryshon shpejt.",
  },
  "bridge-tailors": {
    summary: "Një urë elegante prej guri e shekullit XVIII mbi lumin Erenik.",
    detail: "Ece në orën e artë dhe vazhdo në qytetin e vjetër.",
  },
  patriarchate: {
    summary: "Një kompleks kishtar mesjetar në grykën e Kanionit të Rugovës.",
    detail: "Kombinoje me një udhëtim në kanion të njëjtën ditë.",
  },
};

const THEMES = {
  cities: { title: "Qytete dhe qyteza", text: "Pazare osmane, bulevarde të gjalla dhe qytete të vjetra buzë lumit." },
  mountains: { title: "Malet", text: "Maja, kanione dhe livadhe alpine të Bjeshkëve të Nemuna dhe Sharrit." },
  lakes: { title: "Liqene dhe ujëvara", text: "Pishina smerald, liqene akullnajore dhe burime lumenjsh që gjëmojnë." },
  monuments: { title: "Monumente historike", text: "Manastire të UNESCO-s, kala mesjetare dhe ura prej guri." },
  heritage: { title: "Trashëgimia kulturore", text: "Tradita, zanate, muzikë dhe festivale që e përcaktojnë Kosovën." },
  gems: { title: "Thesare të fshehura", text: "Qoshe më pak të njohura për udhëtarët që enden pak më larg." },
};

const GEMS = {
  "bridge-tailors": { text: "Një urë osmane elegante prej guri me 11 harqe mbi lumin Erenik, e rrethuar nga Bjeshkët e Nemuna." },
  dranoc: { text: "Kulla të fortifikuara prej guri që tregojnë si jetonin familjet malësore shqiptare për shekuj." },
  kacanik: { text: "Një grykë e ashpër lumi me një kala osmane dhe shtigje ecjeje drejt ujëvarave të fshehura." },
};

const FOODS = {
  flija: { kicker: "Pjata kombëtare", text: "Shtresa të holla brumi dhe ajke të pjekura ngadalë nën saç." },
  pite: { kicker: "Byrek i kripur", text: "Petë të hapura me dorë me djathë, spinaq ose mish të grirë." },
  tave: { kicker: "Tavë balte", text: "Mish ose perime të pjekura ngadalë me kos." },
  burek: { kicker: "Thelb i furrës", text: "Petë e fryrë që shitet e nxehtë nga furrat e lagjes." },
  qebapa: { kicker: "Shtëpi skare", text: "Mish i grirë i pjekur në qymyr me bukë dhe qepë." },
  ajvar: { kicker: "Traditë vjeshte", text: "Salcë specash të pjekur që shërbehet me bukë si meze." },
  macchiato: { kicker: "Kultura e kafenesë", text: "Kafeja e përditshme që zgjat gjatë bisedave të gjata." },
};

const LANDMARKS = {
  "Prizren Fortress": { text: "Rrënoja në kodër me pamje mbi qytetin e vjetër." },
  "Sinan Pasha Mosque": { text: "Një xhami osmane me një minare të hollë." },
  "Visoki Dečani Monastery": { text: "Një manastir i shekullit XIV i famshëm për afresket." },
  "Patriarchate of Peć": { text: "Një kompleks kishtar në grykën e kanionit." },
  "Gračanica Monastery": { text: "Një kishë e listuar nga UNESCO pranë kryeqytetit." },
  "National Library": { text: "Një pikë referimi e arkitekturës së guximshme të vonë moderne." },
  "NEWBORN Monument": { text: "Një skulpturë qytetare me ngjyra në qendër." },
  "Bridge of the Tailors": { text: "Një urë e gjatë prej guri mbi Erenikun." },
};

const FESTIVALS = {
  Dokufest: { when: "Prizren · Gusht", text: "Një festival filmi dokumentar dhe të shkurtër në qytetin e vjetër." },
  "Sunny Hill Festival": { when: "Prishtinë · Verë", text: "Një festival i madh muzikor veror në kryeqytet." },
  "Prishtina Jazz Festival": { when: "Prishtinë · Vjeshtë", text: "Koncerte intime me muzikantë rajonalë dhe ndërkombëtarë." },
  "Independence Day": { when: "Në mbarë vendin · 17 shkurt", text: "Koncerte, flamuj dhe tubime në sheshet e qyteteve." },
  "Albanian Flag Day": { when: "Në mbarë vendin · 28 nëntor", text: "Një ditë krenarie kombëtare me muzikë dhe tubime." },
};

const CRAFTS = {
  "Silver Filigree": { place: "Prizren", text: "Stoli delikate të endura nga fije të holla argjendi." },
  "Plis Making": { place: "Gjakovë dhe Prizren", text: "Mjeshtrit ende formojnë me dorë plisat e bardhë prej shajaku." },
  "Carpets & Weaving": { place: "Fshatra malore", text: "Qilima, çorape dhe kostume të qëndisura, të endura me dorë." },
};

const TRADITIONS = {
  "Besa & Hospitality": { kicker: "Një premtim i shenjtë", title: "Besa dhe mikpritja", text: "Mysafirët priten si familje. Prit kafe, ushqim dhe bisedë kudo që të shkosh." },
  "The Plis": { kicker: "Simbol i mirëseardhjes", title: "Plisi", text: "Kapela e bardhë prej shajaku e njohur si plis është veshur prej shekujsh." },
  "Music & Dance": { kicker: "Rreth, lahutë dhe valle", title: "Muzika dhe vallja", text: "Çiftelia me dy tela dhe këngët epike të përcjella brez pas brezi." },
};

const ADVENTURES = {
  "Hiking & Trekking": { title: "Ecje dhe trekking", text: "Bjeshkët e Nemuna, kreshtat e Sharrit dhe shtigje të shënuara." },
  "Via Ferrata": { title: "Via Ferrata", text: "Rrugë të mbrojtura ngjitjeje në muret e kanionit." },
  Skiing: { title: "Ski", text: "Pista dimërore në Brezovicë dhe resortet aty pranë." },
  Caving: { title: "Shpella", text: "Salla mermeri në Gadime dhe shpella të tjera." },
  "Swimming & Kayaking": { title: "Not dhe kajak", text: "Pishinat e Mirushës dhe ujërat e qeta të Liqenit të Batllavës." },
  "Paragliding & Zipline": { title: "Paragliding dhe zip line", text: "Fluturo mbi lugina dhe përshko grykën e Rugovës." },
};

const NATURE = {
  rugova: {
    kicker: "Bjeshkët e Nemuna · 600–2,500 m",
    text: "Lumi Lumbardhi gdhendi një grykë 25 km. Ec, ngjitu ose merr zip line-in mes mureve.",
    tags: ["Via ferrata", "Zip line", "Shtigje ecjeje"],
  },
  brezovica: {
    kicker: "Malet e Sharrit · 1,700–2,520 m",
    text: "Pista të gjata e të qeta në dimër dhe livadhe me lule të egra në verë.",
    tags: ["Ski (dhjetor–mars)", "Ecje verore", "Parku Kombëtar Malet e Sharrit"],
  },
  mirusha: {
    kicker: "Malisheva",
    text: "16 liqene dhe 13 ujëvara që bien nëpër një kanion gëlqeror.",
    tags: ["16 liqene", "Not në verë", "Shtigje në buzë të kanionit"],
  },
  gjeravica: {
    kicker: "Bjeshkët e Nemuna · 2,656 m",
    text: "Ngjitja klasike kalon një liqen akullnajor para shtytjes së fundit shkëmbore.",
    tags: ["Maja në 2,656 m", "Liqen akullnajor", "Pamje drejt tre vendeve"],
  },
};

const GALLERY = {
  "Road to the peaks": "Rruga drejt majave",
  "Old bridge": "Ura e vjetër",
  "Canyon falls": "Ujëvarat e kanionit",
  "Bazaar street": "Rruga e pazarit",
  "Ski day": "Ditë skish",
  "Highland village": "Fshat malor",
  "Monastery courtyard": "Oborri i manastirit",
  "Lake shore": "Bregu i liqenit",
};

function sq() {
  return getLang() === "sq";
}

export function destCopy(d, field) {
  if (!sq()) return d[field];
  return DEST[d.id]?.[field] ?? d[field];
}

export function themeCopy(item, field) {
  if (!sq()) return item[field];
  return THEMES[item.id]?.[field] ?? item[field];
}

export function gemCopy(item, field) {
  if (!sq()) return item[field];
  return GEMS[item.id]?.[field] ?? item[field];
}

export function foodCopy(item, field) {
  if (!sq()) return item[field];
  return FOODS[item.id]?.[field] ?? item[field];
}

export function landmarkCopy(item, field) {
  if (!sq()) return item[field];
  return LANDMARKS[item.name]?.[field] ?? item[field];
}

export function festivalCopy(item, field) {
  if (!sq()) return item[field];
  return FESTIVALS[item.name]?.[field] ?? item[field];
}

export function craftCopy(item, field) {
  if (!sq()) return item[field];
  return CRAFTS[item.name]?.[field] ?? item[field];
}

export function traditionCopy(item, field) {
  if (!sq()) return item[field];
  return TRADITIONS[item.title]?.[field] ?? item[field];
}

export function adventureCopy(item, field) {
  if (!sq()) return item[field];
  return ADVENTURES[item.title]?.[field] ?? item[field];
}

export function natureCopy(item, field) {
  if (!sq()) return item[field];
  return NATURE[item.dest]?.[field] ?? item[field];
}

export function galleryLabel(label) {
  if (!sq()) return label;
  return GALLERY[label] ?? label;
}
