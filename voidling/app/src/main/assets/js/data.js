// Inhalte für lange Freude: Funde, Deko, Besuch, Fragen, Erfolge, Kalender. Reine Daten.
const Data = (() => {
  // Orte der Sonde. Fund: [Name, Form, Farbe 1, Farbe 2, Text]. Reihenfolge = Seltenheit (4 häufig, 2 selten, 1 rar, 1 legendär)
  const PLACES = [
    { id: 'truemmer', name: 'Trümmerring', level: 2, prize: 'funkturm', finds: [
      ['Verbeultes Zahnrad', 'gear', '#c9d2e8', '#6f7ba6', 'Passt nirgends, dreht sich trotzdem gern.'],
      ['Leere Funkdose', 'flask', '#8ff6ff', '#3a6df0', 'Hält man sie ans Ohr, rauscht es freundlich.'],
      ['Schraube mit Charakter', 'key', '#ffd98a', '#b0702a', 'Hat drei Raumschiffe überlebt.'],
      ['Glimmkabel', 'feather', '#ff8ad4', '#8a2f8f', 'Leuchtet nur, wenn niemand hinsieht.'],
      ['Alte Platine', 'chip', '#6bf5c0', '#116a68', 'Jemand hat ein Herz hineingelötet.'],
      ['Bordkassette', 'disc', '#ffb36b', '#96206f', 'Seite A: Sterne. Seite B: noch mehr Sterne.'],
      ['Kompass ohne Norden', 'coin', '#e6d4ff', '#4a23b8', 'Zeigt immer auf den, der dich mag.'],
      ['Erstes Signal', 'orb', '#ffffff', '#5ef2ff', 'Die allererste Nachricht: "Ist da wer?"'] ] },
    { id: 'garten', name: 'Leuchtgarten', level: 4, prize: 'kristallbaum', finds: [
      ['Singender Samen', 'orb', '#ffe08a', '#d9924a', 'Summt im Schlaf eine Terz zu tief.'],
      ['Mondfarn', 'feather', '#dcffee', '#35b98a', 'Wächst nur nachts und nur ein bisschen.'],
      ['Tau in der Flasche', 'flask', '#dcfcff', '#45cdea', 'Ein Morgen zum Mitnehmen.'],
      ['Glitzermoos', 'leaf', '#6bf5c0', '#1f7a5c', 'Fühlt sich an wie ein Kompliment.'],
      ['Nachtrose', 'flower', '#ff8ad4', '#6a1f8f', 'Öffnet sich, wenn man ihr zuhört.'],
      ['Honigstern', 'star', '#ffe9a8', '#ffab3d', 'Klebt. Lohnt sich.'],
      ['Schlüssel zum Tor', 'key', '#6bf5c0', '#116a68', 'Zu welchem Tor? Gute Frage.'],
      ['Blüte der Geduld', 'flower', '#ffffff', '#ffd98a', 'Brauchte hundert Jahre. War nie in Eile.'] ] },
    { id: 'riff', name: 'Sternenriff', level: 7, prize: 'muschelthron', finds: [
      ['Kringelmuschel', 'shell', '#ffdcf1', '#ff6cba', 'Drinnen wohnt eine sehr kleine Welle.'],
      ['Seeglas', 'crystal', '#7ff0e4', '#1b8fbe', 'War mal scharfkantig. Ist es nicht mehr.'],
      ['Blubberperle', 'orb', '#ffffff', '#ffb3e3', 'Kichert, wenn man sie rollt.'],
      ['Korallenkamm', 'leaf', '#ffb27a', '#e2408c', 'Für besonders wichtige Frisuren.'],
      ['Flaschenpost', 'flask', '#fff3cf', '#5b4fd0', 'Darauf steht nur: "Halte durch."'],
      ['Ankerchen', 'key', '#8ff6ff', '#125a9c', 'Klein, aber es hält.'],
      ['Schuppe des Leuchtwals', 'crystal', '#e6d4ff', '#5ef2ff', 'Er hat sie dir gern überlassen.'],
      ['Lied der Tiefe', 'disc', '#5ef2ff', '#062a50', 'Man hört es mit dem Bauch.'] ] },
    { id: 'archiv', name: 'Stilles Archiv', level: 11, prize: 'himmelsglobus', finds: [
      ['Eselsohr', 'chip', '#fff3cf', '#d9924a', 'Hier war es spannend.'],
      ['Tintenstern', 'star', '#9b6bff', '#130c2c', 'Schreibt Wünsche von allein auf.'],
      ['Siegel der Eule', 'coin', '#ff9fb8', '#96206f', 'Öffnet nur Briefe, die guttun.'],
      ['Lesezeichenfeder', 'feather', '#8ff6ff', '#5b4fd0', 'Merkt sich, wo du aufgehört hast.'],
      ['Karte ohne Rand', 'chip', '#ffd98a', '#7a5cb8', 'Geht hinter dem Papier noch weiter.'],
      ['Stundenglas', 'flask', '#ffe9a8', '#b04a1e', 'Läuft langsamer, wenn es schön ist.'],
      ['Buch der Neuanfänge', 'coin', '#6bf5c0', '#3a2f6b', 'Jede Seite ist die erste.'],
      ['Der fehlende Satz', 'orb', '#ffe08a', '#ff5fc4', '"… und es wurde gut."'] ] },
    { id: 'rand', name: 'Rand des Void', level: 15, prize: 'polarlicht', finds: [
      ['Splitter der Stille', 'crystal', '#bfb2e6', '#241849', 'Knackt leise, wenn man lacht.'],
      ['Schattenmünze', 'coin', '#8f86c9', '#130c2c', 'Kopf: Nacht. Zahl: auch Nacht.'],
      ['Verirrter Komet', 'star', '#dcfcff', '#4b2492', 'Wollte nur kurz abbiegen.'],
      ['Warmer Stein', 'orb', '#ffb36b', '#5b1f3a', 'Jemand hat ihn lange gehalten.'],
      ['Echo-Kristall', 'crystal', '#ff8ad4', '#4a23b8', 'Sagt alles zweimal, aber netter.'],
      ['Feder des Morgens', 'feather', '#fff0b8', '#ff6a90', 'Lag genau dort, wo es hell wurde.'],
      ['Herz einer Sonne', 'gem', '#fff3cf', '#ff6a4d', 'Schlägt noch. Ganz ruhig.'],
      ['Das Licht dahinter', 'star', '#ffffff', '#ffd98a', 'Es war die ganze Zeit da.'] ] },
  ];
  const TRIPS = [{ min: 30, finds: 1, luck: 0, name: 'Kurz' }, { min: 120, finds: 2, luck: 1, name: 'Mittel' }, { min: 480, finds: 4, luck: 2, name: 'Weit' }];

  // Deko. hang = hängt oben. Preis null = nur als Belohnung
  const DECOS = [
    { id: 'pilz', name: 'Leuchtpilz', price: 60, say: 'Der Pilz und ich verstehen uns ohne Worte.' },
    { id: 'lampe', name: 'Lavalampe', price: 90, say: 'Blubb … blubb … ich könnte ewig zusehen.' },
    { id: 'pflanze', name: 'Void-Monstera', price: 110, say: 'Sie hat ein neues Blatt! Fast.' },
    { id: 'kissen', name: 'Kissenberg', price: 130, say: 'Test: weich. Ergebnis: sehr weich.' },
    { id: 'buecher', name: 'Bücherstapel', price: 150, say: 'Ich lese gerade. Also, ich schau die Bilder an.' },
    { id: 'radio', name: 'Funkradio', price: 190, say: 'Hörst du das? Da ist ein Signal im Rauschen.' },
    { id: 'girlande', name: 'Lichterkette', price: 210, hang: 1, say: 'Jeden Abend ein kleines Fest.' },
    { id: 'zelt', name: 'Sternenzelt', price: 260, say: 'Mein Hauptquartier. Passwort: Donut.' },
    { id: 'teleskop', name: 'Teleskop', price: 320, say: 'Ich hab dich da oben gesucht. Dabei bist du hier.' },
    { id: 'mobile', name: 'Planetenmobile', price: 340, hang: 1, say: 'Sie drehen sich um uns. Logisch.' },
    { id: 'synth', name: 'Synthesizer', price: 420, say: 'Mein Hit heißt: Plim plim. Remix folgt.' },
    { id: 'brunnen', name: 'Wunschbrunnen', price: 520, say: 'Mein Wunsch sitzt gerade vor mir.' },
    { id: 'funkturm', name: 'Funkturm', price: null, from: 'Trümmerring', say: 'Damit hört man uns im ganzen Void.' },
    { id: 'kristallbaum', name: 'Kristallbaum', price: null, from: 'Leuchtgarten', say: 'Er klingelt, wenn der Wind lacht.' },
    { id: 'muschelthron', name: 'Muschelthron', price: null, from: 'Sternenriff', say: 'Verbeugt euch. Oder kuschelt. Beides gut.' },
    { id: 'himmelsglobus', name: 'Himmelsglobus', price: null, from: 'Stilles Archiv', say: 'Hier sind wir. Und hier war mal ein Keks.' },
    { id: 'polarlicht', name: 'Polarlicht', price: null, hang: 1, from: 'Rand des Void', say: 'So sieht Hoffnung von innen aus.' },
  ];
  const DECO_MAX = { boden: 3, oben: 1 };

  // Muster vererben sich. w = Gewicht bei Zufall
  const PATTERNS = [
    { id: 'ohne', name: 'Klar', w: 0 }, { id: 'punkte', name: 'Getupft', w: 24 }, { id: 'streifen', name: 'Gestreift', w: 22 }, { id: 'wellen', name: 'Wellen', w: 18 },
    { id: 'sterne', name: 'Sternenhaut', w: 14 }, { id: 'herzen', name: 'Herzchen', w: 11 }, { id: 'blitz', name: 'Blitz', w: 7 }, { id: 'galaxie', name: 'Galaxie', w: 4 },
  ];
  const EYES = ['', '#ffd98a', '#ff8ad4', '#6bf5c0', '#ff7c5c', '#ffffff'];
  const TRAITS = {
    frech: { name: 'frech', lines: ['Ich war das nicht. Was auch immer es war.', 'Wetten, ich kann länger nicht blinzeln als du?', 'Regeln? Ich dachte, das sind Vorschläge.', 'Psst. Ich hab den Mondkeks schon probiert.'] },
    vertraeumt: { name: 'verträumt', lines: ['Ich hab geträumt, ich wäre eine Wolke mit Terminen.', 'Glaubst du, Sterne kennen ihre Namen?', 'Manchmal vergesse ich, dass ich gerade nichts tue.', 'Der Himmel sieht heute aus wie ein Gedanke.'] },
    neugierig: { name: 'neugierig', lines: ['Was ist eigentlich hinter dem Rand vom Bildschirm?', 'Warum heißt es Handy, wenn es keine Hände hat?', 'Ich habe heute siebzehn Fragen. Das war die erste.', 'Was macht der Boden, wenn keiner drauf steht?'] },
    gemuetlich: { name: 'gemütlich', lines: ['Eile ist auch nur eine Meinung.', 'Ich habe heute schon sehr gut gesessen.', 'Fünf Minuten Pause? Ich mach zehn, für dich mit.', 'Decke wäre jetzt schön. Oder du.'] },
    mutig: { name: 'mutig', lines: ['Ich hab keine Angst im Dunkeln. Ich bin die Lampe.', 'Wenn was Großes kommt, stell ich mich davor.', 'Hinfallen ist nur Fliegen mit Bodenkontakt.', 'Heute machen wir das, wovor wir uns drücken. Deal?'] },
  };

  // Besuch. deco lockt ihn an. Fünf Begegnungen erzählen eine kleine Geschichte
  const GUESTS = [
    { id: 'pixo', name: 'Pixo', look: { stage: 2, skin: 'mint', acc: 'cap' }, deco: 'radio', story: ['Oh. Hi. Ich wollte nur dein Radio hören. Und nicht reden. Okay, ein bisschen reden.', 'Ich sammle Geräusche. Deins heute: leises Tippen. Sehr gut.', 'Früher war ich in einer Band. Wir hatten nur einen Ton, aber der saß.', 'Der Rest der Band ist weggezogen. Bei dir ist es nicht so still.', 'Ich hab wieder einen Ton gefunden. Er klingt nach hier. Danke.'] },
    { id: 'oma', name: 'Oma Quasar', look: { stage: 4, form: 'flora', skin: 'pink', acc: 'schal' }, deco: 'kissen', story: ['Kindchen, hast du heute schon was Warmes gegessen?', 'Ich bin 4 Milliarden Jahre alt. Man fühlt sich wie 3.', 'Weißt du, was gegen fast alles hilft? Ein Nickerchen und jemand, der wartet.', 'Mein Enkel fliegt Kometen. Ich mache mir Sorgen und Suppe.', 'Du gehörst jetzt zur Familie. Das war keine Frage.'] },
    { id: 'zett', name: 'Zett', look: { stage: 3, skin: 'nacht', acc: 'brille' }, deco: 'teleskop', story: ['Ich beobachte den Himmel. Und du stehst drin. Bitte bleib so.', 'Meine Theorie: Alles hängt zusammen. Beweis: diese Wollmaus.', 'Ich suche einen Stern, den mein Vater mir gezeigt hat.', 'Vielleicht habe ich zu weit oben gesucht.', 'Gefunden. Er stand die ganze Zeit über deinem Haus.'] },
    { id: 'momo', name: 'Momo', look: { stage: 1, skin: 'gold', acc: 'schleife' }, deco: 'zelt', story: ['Bist du groß? Ich bin fast groß. Darf ich ins Zelt?', 'Ich hab dir einen Stein mitgebracht. Er heißt Stein.', 'Gestern hatte ich Angst im Dunkeln. Dann hab ich an euch gedacht.', 'Stein hat jetzt einen Freund. Er heißt auch Stein.', 'Wenn ich groß bin, werde ich wie ihr. Also morgen.'] },
    { id: 'kapitaen', name: 'Kapitän Flunk', look: { stage: 4, form: 'nova', skin: 'cyan', acc: 'cap' }, deco: 'buecher', story: ['Ahoi! Ich habe sieben Meere besiegt. Eins davon war eine Pfütze.', 'Schreib das auf: Kapitän Flunk rettete einst einen Wal. Oder andersrum.', 'Na gut. Es war andersrum.', 'Ehrlich gesagt war ich nie Kapitän. Ich hatte nur den Hut.', 'Du bist geblieben, obwohl ich geflunkert habe. Das ist mehr wert als sieben Meere.'] },
    { id: 'luma', name: 'Luma', look: { stage: 4, form: 'luna', skin: 'violett', acc: 'blume' }, deco: 'pflanze', story: ['Deine Pflanze hat mich gerufen. Ganz leise.', 'Ich fliege nur nachts. Tags glaube ich nicht so recht an mich.', 'Einmal bin ich gegen eine Lampe geflogen. Es war Liebe.', 'Heute bin ich bei Tag gekommen. Merkst du was?', 'Mut ist, wenn die Flügel zittern und man trotzdem fliegt.'] },
    { id: 'bass', name: 'DJ Bassalt', look: { stage: 3, skin: 'pink', acc: 'kopfhoerer' }, deco: 'synth', story: ['Yo. Wer hat hier den Beat bestellt?', 'Regel eins: Der Takt ist immer da. Du musst nur einsteigen.', 'Ich hab mal ein Jahr lang keine Musik gemacht. Kein gutes Jahr.', 'Dann hat jemand im Rauschen einen Rhythmus gehört. Das war ich.', 'Der neue Track heißt wie du. Er wird nie fertig, er wird nur besser.'] },
    { id: 'niemand', name: 'Niemand', look: { stage: 2, skin: 'nacht', acc: '' }, deco: 'brunnen', story: ['… Du kannst mich sehen? Die meisten schauen durch mich durch.', 'Ich habe keinen Namen. Es hat nie jemand gefragt.', 'Du hast gewinkt. Ich habe den ganzen Tag daran gedacht.', 'Am Brunnen habe ich mir was gewünscht. Rate nicht.', 'Es ist wahr geworden: Jemand wartet auf mich. Niemand zu sein war gestern.'] },
  ];

  // Eine Frage am Tag. Später erinnert sich das Voidling ({a} = Antwort)
  const ASKS = [
    ['Was hilft dir, wenn der Tag schwer war?', ['Musik', 'Ruhe', 'Reden'], 'Du hast mal gesagt, an schweren Tagen hilft dir: {a}. Brauchst du das heute?'],
    ['Was bist du eher?', ['Morgenmensch', 'Nachteule', 'Kommt drauf an'], '{a} … das merk ich mir, wenn ich dich wecke.'],
    ['Wo wärst du gerade am liebsten?', ['Meer', 'Berge', 'Sofa'], 'Ich hab von deinem Lieblingsort geträumt: {a}.'],
    ['Was schmeckt nach Kindheit?', ['Pfannkuchen', 'Nudeln', 'Eis'], 'Heute riecht es nach {a}. Oder ich hab Hunger.'],
    ['Worauf bist du heute stolz?', ['Was geschafft', 'Durchgehalten', 'Noch nichts'], 'Weißt du noch, unser Stolz-Gespräch? "{a}". Gilt immer noch.'],
    ['Welche Jahreszeit bist du?', ['Frühling', 'Sommer', 'Herbst oder Winter'], 'Du bist {a}, hast du gesagt. Passt.'],
    ['Was machst du zuerst, wenn du frei hast?', ['Schlafen', 'Rausgehen', 'Zocken'], 'Freie Zeit heißt bei dir: {a}. Wann ist die nächste?'],
    ['Wovon möchtest du mehr?', ['Zeit', 'Mut', 'Ruhe'], 'Ich hab dir ein bisschen {a} aufgehoben.'],
    ['Wie redest du mit dir selbst?', ['Nett', 'Streng', 'Gar nicht'], 'Sei heute gut zu dir, ja?'],
    ['Lieber laut oder leise?', ['Laut', 'Leise', 'Erst leise, dann laut'], '{a}, genau mein Humor.'],
    ['Was gibt dir Halt?', ['Menschen', 'Glaube', 'Ich selbst'], 'Du hast gesagt, dir gibt Halt: {a}. Das ist stark.'],
    ['Superkraft?', ['Fliegen', 'Zeit anhalten', 'Unsichtbar sein'], 'Übst du noch? {a} dauert halt.'],
    ['Welche Farbe hat dein Tag?', ['Hell', 'Bunt', 'Grau'], 'Neulich war dein Tag "{a}". Und heute?'],
    ['Was willst du dieses Jahr lernen?', ['Was Praktisches', 'Was Kreatives', 'Pausen machen'], 'Wie läuft es mit: {a}?'],
    ['Regen ist …', ['gemütlich', 'nervig', 'Musik'], 'Falls es regnet: {a}, stimmt\'s?'],
    ['Wen rufst du viel zu selten an?', ['Familie', 'Einen alten Freund', 'Fällt mir gleich ein'], 'Hast du dich eigentlich mal gemeldet? Stichwort: {a}.'],
    ['Was machst du, wenn du nicht weiterweißt?', ['Einfach anfangen', 'Fragen', 'Drüber schlafen'], 'Dein Rezept fürs Feststecken: {a}. Hab ich übernommen.'],
    ['Süß oder salzig?', ['Süß', 'Salzig', 'Beides zusammen'], '{a}. Ich respektiere das.'],
    ['Welches Geräusch magst du?', ['Meer', 'Bass', 'Stille'], 'Ich übe gerade dein Geräusch: {a}. Klingt noch nach mir.'],
    ['Was soll ich über dich wissen?', ['Ich gebe nicht auf', 'Ich brauche Zeit', 'Ich bin lustig'], '"{a}" hast du gesagt. Das hab ich mir gemerkt.'],
  ];

  // Erfolge mit vier Stufen, val(s) liefert den Zähler
  const c = k => s => s.count[k] || 0;
  const AWARDS = [
    ['Herzenssache', 'Streicheleinheiten', [25, 150, 600, 2000], c('pet')], ['Sterneküche', 'Mahlzeiten', [10, 60, 250, 800], c('feed')],
    ['Spielkind', 'Spielrunden', [10, 50, 200, 700], c('game')], ['Staubsauger', 'Staubfunken', [25, 150, 500, 1500], c('mote')],
    ['Ruhepol', 'Mal geatmet oder fokussiert', [3, 15, 60, 200], s => c('breathe')(s) + c('focus')(s)], ['Entdecker', 'verschiedene Funde', [5, 15, 28, 40], s => Object.keys(s.finds).length],
    ['Gastgeber', 'Begegnungen mit Besuch', [3, 12, 30, 80], c('guest')], ['Pfadfinder', 'gelöste Lichtwege', [5, 25, 100, 300], s => s.path],
    ['Ahnenforscher', 'Gestalten im Album', [1, 4, 12, 32], s => s.album.length], ['Weggefährten', 'gemeinsame Tage', [3, 14, 60, 365], s => s.days],
    ['Pflichtbewusst', 'Tagesaufgaben', [6, 40, 150, 500], c('mission')], ['Einrichter', 'Dekostücke', [2, 6, 11, 17], s => s.owned.deco.length],
  ].map(([name, unit, steps, val]) => ({ name, unit, steps, val }));
  const AWARD_DUST = [20, 50, 120, 300];

  // Jede Woche ein anderes Phänomen, reihum. fx wirkt in core.js
  const WEEKS = [
    { name: 'Sternschnuppenwoche', text: 'Staubfunken bringen doppelt.', fx: 'mote' }, { name: 'Woche der Gäste', text: 'Besuch kommt viel öfter vorbei.', fx: 'guest' },
    { name: 'Rückenwind', text: 'Die Sonde ist in der halben Zeit zurück.', fx: 'trip' }, { name: 'Spielrausch', text: 'Minispiele bringen 50 % mehr Staub.', fx: 'game' },
    { name: 'Stille Woche', text: 'Atmen und Fokus bringen doppelt.', fx: 'calm' }, { name: 'Klare Sicht', text: 'Die Sonde findet öfter Seltenes.', fx: 'luck' },
  ];
  const FEASTS = {
    '12-24': ['Frohe Weihnachten!', 'Unterm Kristallbaum lag was für dich.', 'muetze'], '12-25': ['Frohe Weihnachten!', 'Schön, dass du da bist.', 'muetze'], '12-26': ['Frohe Weihnachten!', 'Heute wird nur gekuschelt.', 'muetze'],
    '12-31': ['Guten Rutsch!', 'Ich hab schon mal ein Feuerwerk geübt.'], '1-1': ['Frohes neues Jahr!', 'Alles auf Anfang. Wir zwei zusammen.'], '10-31': ['Buh!', 'Hab ich dich erschreckt? Hier, Süßes.'], '2-14': ['Für dich', 'Ich hab dir ein Herz gemalt. Es ist ein bisschen schief.'],
  };
  // Sternbilder: Großprojekt für gesammelten Staub. Punkte 0..1, verbunden in Reihenfolge
  const SKY = [
    ['Der Funke', 100, [[.5, .1], [.6, .42], [.92, .5], [.6, .6], [.5, .92], [.4, .6], [.08, .5], [.4, .42], [.5, .1]], 'Alles fängt klein an.'],
    ['Die Brücke', 200, [[.05, .75], [.2, .45], [.5, .28], [.8, .45], [.95, .75]], 'Sie trägt, auch wenn man zittert.'],
    ['Der Anker', 350, [[.5, .08], [.5, .9], [.15, .6], [.5, .9], [.85, .6]], 'Für stürmische Tage.'],
    ['Das Mikrofon', 550, [[.35, .1], [.65, .1], [.65, .45], [.35, .45], [.35, .1], [.5, .45], [.5, .9], [.3, .9], [.7, .9]], 'Sag es laut. Jemand hört zu.'],
    ['Die Welle', 800, [[.03, .6], [.2, .3], [.38, .62], [.56, .3], [.75, .62], [.96, .35]], 'Runter gehört dazu. Hoch auch.'],
    ['Der Schlüssel', 1100, [[.2, .25], [.42, .25], [.42, .5], [.2, .5], [.2, .25], [.42, .38], [.92, .38], [.92, .58], [.76, .38], [.76, .54]], 'Passt öfter, als man denkt.'],
    ['Der Vogel', 1500, [[.03, .3], [.35, .45], [.5, .7], [.65, .45], [.97, .3], [.65, .45], [.5, .35], [.35, .45]], 'Fliegen lernt man im Fallen.'],
    ['Das Haus', 2000, [[.15, .5], [.5, .1], [.85, .5], [.85, .92], [.15, .92], [.15, .5], [.85, .5]], 'Zuhause ist, wer wartet.'],
    ['Das Herz', 2600, [[.5, .92], [.08, .45], [.12, .18], [.34, .1], [.5, .32], [.66, .1], [.88, .18], [.92, .45], [.5, .92]], 'Schlägt weiter. Für dich.'],
    ['Der Leuchtturm', 3300, [[.3, .95], [.4, .3], [.6, .3], [.7, .95], [.3, .95], [.4, .3], [.5, .08], [.6, .3], [.98, .16]], 'Er sucht niemanden. Er wird gefunden.'],
    ['Die Krone', 4100, [[.1, .85], [.05, .3], [.3, .55], [.5, .12], [.7, .55], [.95, .3], [.9, .85], [.1, .85]], 'Du trägst sie schon länger, als du weißt.'],
    ['Das Voidling', 5000, [[.5, .05], [.5, .25], [.15, .45], [.12, .75], [.35, .93], [.65, .93], [.88, .75], [.85, .45], [.5, .25]], 'Jetzt stehen wir zusammen am Himmel.'],
  ].map(([name, price, pts, text]) => ({ name, price, pts, text }));
  const DAYS_GIFT = { 3: 30, 7: 60, 14: 90, 30: 150, 50: 200, 100: 365, 200: 500, 365: 1000 };
  return { PLACES, TRIPS, DECOS, DECO_MAX, PATTERNS, EYES, TRAITS, GUESTS, ASKS, AWARDS, AWARD_DUST, WEEKS, FEASTS, SKY, DAYS_GIFT };
})();
if (typeof module !== 'undefined') module.exports = Data;
