// Wodoku: Pro Zug ändere ich einen Buchstaben. Die kleine Wortliste gilt pro Sprache.
// Ich lade Wortpaare, prüfe Eingaben und speichere den Weg vom Start- zum Zielwort.
function startWordLadder() {
  // Jedes Rätsel: Startwort, Zielwort und Stufe. Die Stufe hängt davon ab, wie viele Züge der kürzeste Weg braucht:
  // leicht 2, mittel 3 bis 4, schwer 5 bis 8.
  const puzzles = {
    de: [
      ['LEHM', 'LAMM', 'easy'],
      ['POST', 'WEST', 'easy'],
      ['REIM', 'HEIL', 'easy'],
      ['SAGE', 'WARE', 'easy'],
      ['GUSS', 'KURS', 'easy'],
      ['HEIM', 'LEIB', 'easy'],
      ['GARN', 'KERN', 'easy'],
      ['FETT', 'NETZ', 'easy'],
      ['REIM', 'LEID', 'easy'],
      ['TEER', 'GIER', 'easy'],
      ['HIEB', 'LIED', 'easy'],
      ['TEER', 'BIER', 'easy'],
      ['BETT', 'NETZ', 'easy'],
      ['HEIM', 'LEHM', 'easy'],
      ['BANN', 'ZAHN', 'easy'],
      ['POST', 'ROSS', 'easy'],
      ['KERL', 'FERN', 'easy'],
      ['BUCH', 'WACH', 'easy'],
      ['FARN', 'KERN', 'easy'],
      ['KERL', 'SEIL', 'easy'],
      ['FETT', 'WEST', 'easy'],
      ['BANN', 'KAHN', 'easy'],
      ['DIEB', 'LIED', 'easy'],
      ['BUCH', 'DACH', 'easy'],
      ['FEIN', 'WEIT', 'easy'],
      ['TUCH', 'BACH', 'easy'],
      ['GARN', 'FERN', 'easy'],
      ['FEIN', 'GERN', 'easy'],
      ['MALZ', 'HORT', 'medium'],
      ['BIER', 'MEER', 'medium'],
      ['RISS', 'HAST', 'medium'],
      ['SAAL', 'SATZ', 'medium'],
      ['TUCH', 'WACH', 'medium'],
      ['SOLL', 'HOLZ', 'medium'],
      ['HORN', 'HERZ', 'medium'],
      ['REIS', 'TEIL', 'medium'],
      ['STIL', 'WELT', 'medium'],
      ['SAAL', 'SALZ', 'medium'],
      ['WARM', 'LAGE', 'medium'],
      ['MAUT', 'WOHL', 'medium'],
      ['WARE', 'TURM', 'medium'],
      ['WEIL', 'PEST', 'medium'],
      ['SAGE', 'WARM', 'medium'],
      ['MOND', 'BALD', 'medium'],
      ['MAUT', 'FALZ', 'medium'],
      ['STIL', 'LEIM', 'medium'],
      ['BETT', 'HAST', 'medium'],
      ['LACK', 'DANK', 'medium'],
      ['HORN', 'HALB', 'medium'],
      ['LACK', 'TANZ', 'medium'],
      ['REIS', 'LEID', 'medium'],
      ['FARN', 'WEIL', 'medium'],
      ['MALZ', 'HIRT', 'medium'],
      ['GUSS', 'MAIS', 'medium'],
      ['RISS', 'PEST', 'medium'],
      ['MAUL', 'KURZ', 'hard'],
      ['ZAUN', 'MAIS', 'hard'],
      ['NETT', 'FUSS', 'hard'],
      ['ZOPF', 'HIRT', 'hard'],
      ['MAUL', 'REIF', 'hard'],
      ['SEIL', 'VOLL', 'hard'],
      ['ZOPF', 'HORT', 'hard'],
      ['ZAUN', 'SARG', 'hard'],
      ['DAME', 'WAHL', 'hard'],
      ['MOND', 'HEIL', 'hard'],
      ['SOLL', 'WOHL', 'hard'],
      ['WAHN', 'REIF', 'hard'],
      ['KORK', 'WALL', 'hard'],
      ['BOTE', 'HIRN', 'hard'],
      ['KORN', 'RAUM', 'hard'],
      ['KALB', 'JAHR', 'hard'],
      ['KORN', 'GOLD', 'hard'],
      ['DAME', 'FALZ', 'hard'],
      ['KORK', 'FALL', 'hard'],
      ['MAHL', 'LAMM', 'hard'],
      ['BOTE', 'GERN', 'hard'],
      ['WAHN', 'KAMM', 'hard'],
      ['NETT', 'KAUM', 'hard'],
      ['MAHL', 'HARZ', 'hard'],
      ['KALB', 'TEIL', 'hard'],
    ],
    en: [
      ['DESK', 'DUCK', 'easy'],
      ['WEEK', 'SEEM', 'easy'],
      ['HERO', 'HIRE', 'easy'],
      ['HINT', 'HURT', 'easy'],
      ['RUSH', 'DUST', 'easy'],
      ['MALL', 'MOLE', 'easy'],
      ['MILK', 'PILL', 'easy'],
      ['LOOK', 'LUCK', 'easy'],
      ['FELT', 'FEEL', 'easy'],
      ['MEAN', 'LEAF', 'easy'],
      ['READ', 'SEED', 'easy'],
      ['MEAN', 'MELT', 'easy'],
      ['BEAN', 'PEAR', 'easy'],
      ['HINT', 'PINK', 'easy'],
      ['WEEK', 'SEED', 'easy'],
      ['SOUP', 'HOUR', 'easy'],
      ['FELT', 'FEED', 'easy'],
      ['DESK', 'NECK', 'easy'],
      ['MILK', 'MALL', 'easy'],
      ['LIVE', 'MOVE', 'easy'],
      ['WENT', 'WAIT', 'easy'],
      ['BAIT', 'RAIL', 'easy'],
      ['LOOK', 'HOOD', 'easy'],
      ['SOUP', 'TOUR', 'easy'],
      ['READ', 'BEAN', 'easy'],
      ['LIVE', 'DICE', 'easy'],
      ['BAIT', 'WANT', 'easy'],
      ['WENT', 'WAND', 'easy'],
      ['GRIP', 'RAIL', 'medium'],
      ['SPOT', 'GLOW', 'medium'],
      ['PICK', 'PAGE', 'medium'],
      ['HERO', 'LEAD', 'medium'],
      ['WALL', 'LAKE', 'medium'],
      ['SONG', 'WAND', 'medium'],
      ['HAND', 'PART', 'medium'],
      ['PICK', 'WIFE', 'medium'],
      ['BEAM', 'FEET', 'medium'],
      ['DUST', 'BUSH', 'medium'],
      ['FLOW', 'SHOP', 'medium'],
      ['RUSH', 'WEST', 'medium'],
      ['HAND', 'BASE', 'medium'],
      ['BILL', 'BASE', 'medium'],
      ['BEAM', 'TENT', 'medium'],
      ['TIDE', 'PAGE', 'medium'],
      ['BILL', 'LAND', 'medium'],
      ['WANT', 'BACK', 'medium'],
      ['BONE', 'TEND', 'medium'],
      ['GRIP', 'PAID', 'medium'],
      ['WALL', 'HOLE', 'medium'],
      ['FLOW', 'GREY', 'medium'],
      ['SONG', 'PINK', 'medium'],
      ['VOTE', 'RISE', 'medium'],
      ['BONE', 'KIND', 'medium'],
      ['TIDE', 'WISH', 'medium'],
      ['SPOT', 'SLOW', 'medium'],
      ['VOTE', 'WAKE', 'hard'],
      ['LONG', 'LAMB', 'hard'],
      ['BEER', 'LAKE', 'hard'],
      ['MASK', 'DAMP', 'hard'],
      ['STEP', 'YARD', 'hard'],
      ['FADE', 'LEAN', 'hard'],
      ['MASK', 'BIND', 'hard'],
      ['LAMB', 'DECK', 'hard'],
      ['RARE', 'SALT', 'hard'],
      ['HOLE', 'BEAR', 'hard'],
      ['TURN', 'WIRE', 'hard'],
      ['ROSE', 'FEED', 'hard'],
      ['RARE', 'BOOT', 'hard'],
      ['BEER', 'LIFT', 'hard'],
      ['STEP', 'POND', 'hard'],
      ['ROSE', 'TALK', 'hard'],
      ['DOOR', 'BACK', 'hard'],
      ['LACE', 'BAIL', 'hard'],
      ['TURN', 'MOVE', 'hard'],
      ['HAZE', 'YEAR', 'hard'],
      ['DOOR', 'CASE', 'hard'],
      ['FADE', 'TASK', 'hard'],
      ['BEAR', 'WIPE', 'hard'],
      ['LONG', 'ZONE', 'hard'],
      ['HAZE', 'FEET', 'hard'],
    ],
  }
  // Ich halte pro Sprache eine Wortliste bereit. Ein eingegebenes Wort muss in dieser Liste stehen.
  const words = {
    de: new Set('AFFE BACH BAHN BALD BALG BALL BALZ BAND BANK BANN BART BASE BAST BAUM BAUT BEET BEIL BEIN BELL BERG BETT BIER BILD BLEI BOOT BOTE BROT BUCH BUND BUNT BURG DACH DAME DANK DANN DEIN DICK DIEB DING DOOF DORF DORN DOSE DUFT EHRE EILE EINE ENTE ERBE ERDE FALL FALZ FAND FANG FARN FASS FAST FAUL FEIN FELD FELL FELS FERN FEST FETT FILM FINK FLUG FLUR FORT FUND FUSS GABE GANG GANS GARN GAST GAUL GELB GELD GERN GIER GIFT GLAS GOLD GRAB GRAS GRAT GRAU GURT GUSS HAAR HAHN HALB HALL HALM HALS HALT HAND HANG HART HARZ HASE HASS HAST HAUE HAUS HAUT HEER HEFT HEIL HEIM HELD HELL HELM HEMD HERD HERZ HIEB HIRN HIRT HOCH HOHL HOLE HOLM HOLZ HORN HORT HOSE HUHN HUND HUPE IHRE JAHR KAHN KALB KALK KALT KAMM KANN KAUF KAUM KAUT KEIL KERL KERN KILO KIND KINN KITT KLAR KLEE KLUG KNIE KOCH KOHL KOPF KORB KORK KORN KOST KRAN KRUG KURS KURZ KUSS KÜHL LACK LAGE LAHM LAMM LAND LANG LAST LAUB LAUF LAUS LAUT LEER LEHM LEIB LEID LEIM LIEB LIED LIST LOCH LOHN LUFT LUST MAHL MAIS MALT MALZ MANN MARK MARS MASS MAST MATT MAUL MAUS MAUT MEER MEHL MEIN MILD MIST MOHN MOND MOOS MOST MUND MUSS NAHT NAME NARR NASE NEST NETT NETZ NOTE NUSS OBST OFEN OPER ORTS PAAR PARK PASS PECH PEST PFAD PILZ PLAN POST PULT RABE RAND RANG RASE RAST RAUE RAUF RAUM RAUS RAUT REIF REIM REIS REST RIFF RIND RING RISS ROCK ROHR ROSE ROSS ROST RUFE RUHE RUND RUTE SAAL SAAT SACK SAFT SAGE SALZ SAND SANG SANK SARG SATT SATZ SAUM SEHR SEIL SEIN SENF SIEB SILO SINN SOFA SOHN SOLE SOLL SONG SPUR STAB STAR STAU STEG STIL TAKT TALG TANK TANZ TAUB TEER TEIG TEIL TEST TIER TOLL TOPF TORE TORF TOTE TRAM TREU TUCH TURM VASE VOLK VOLL WACH WAGE WAHL WAHN WAHR WALD WALL WAND WARE WARM WEIL WEIN WEIT WELT WERK WERT WEST WILD WIND WIRF WIRR WOHL WOLF WORT WUND WURF WURM ZAHL ZAHN ZANK ZART ZAUN ZEHN ZEIT ZELT ZIEL ZINS ZOLL ZOPF ZORN'.split(' ')),
    en: new Set('BACK BAIL BAIT BAKE BALD BALE BALL BAND BANG BANK BARK BARN BASE BAT BATH BEAD BEAM BEAN BEAR BEAT BEER BELL BELT BEND BENT BEST BIKE BILL BIND BIRD BITE BOAT BOLD BOLT BOND BONE BOOK BOOT BORE BORN BOWL BULK BULL BUMP BURN BUSH CAKE CALL CALM CAME CAMP CANT CAPE CARD CARE CASE CAST CAT CAVE CELL CITY CLAY CLIP CLUB COAL COAT COG COIN COLD COMB COME COOL COPE COPY CORD CORE CORK CORN CORP COST COT CRAB CROP CUBE CURE DAMP DARE DARK DART DATE DAWN DEAL DEAR DECK DEEP DEER DESK DIAL DICE DIET DIME DINE DISH DIVE DOG DOLL DOME DOOR DOT DOVE DOWN DRUM DUCK DUKE DUST EACH EARN EASE EAST EASY EDGE FACE FACT FADE FAIL FAIR FAKE FALL FAME FARE FARM FAST FATE FEAR FEED FEEL FEET FELL FELT FERN FILE FILL FIND FINE FIRE FIRM FISH FIST FLAG FLAT FLIP FLOW FOAM FOLD FOND FOOD FOOL FOOT FORK FORM FORT FROG FUEL FULL FUND FUSE GAIN GALE GAME GATE GAVE GEAR GETS GIFT GIRL GLOW GLUE GOAL GOAT GOLD GONE GOOD GRAB GREW GREY GRIN GRIP GROW GULF HAIL HAIR HALL HAND HANG HARD HARE HARM HAT HATE HAVE HAWK HAZE HEAD HEAL HEAR HEAT HEEL HELL HERB HERD HERE HERO HIDE HIGH HIKE HILL HINT HIRE HOLD HOLE HOME HOOD HOOK HOPE HORN HOSE HOST HOT HOUR HUGE HUNT HURT IDEA IRON JETS JOKE JUMP KEEN KEEP KICK KIND KING KITE KNEE KNOT LACE LACK LADY LAKE LAMB LAME LAMP LAND LANE LAST LATE LAWN LAZY LEAD LEAF LEAN LEFT LEND LENS LESS LIFE LIFT LIKE LIMB LIME LINE LINK LION LIST LIVE LOAD LOAF LOAN LOCK LOFT LOG LONG LOOK LORD LOSE LOST LOT LOUD LOVE LUCK MAIL MAIN MAKE MALE MALL MANY MARK MASK MAST MATE MEAL MEAN MEAT MELT MESS MICE MILD MILK MILL MIND MINE MIST MOLE MOOD MOON MORE MOST MOTH MOVE MUCH MULE NAIL NAME NEAR NEAT NECK NEED NEST NEWS NEXT NICE NINE NOSE NOTE OVEN PACE PACK PAGE PAID PAIL PAIN PAIR PALE PANT PARK PART PAST PATH PAWN PEAK PEAR PEEL PEST PETS PICK PIER PILE PILL PINE PINK PINT PIPE PLAN PLAY PLOT PLUG POEM POLE POLL POND POOL POOR PORE PORK PORT POST POT PULL PUMP PURE RACE RACK RAFT RAGE RAID RAIL RAIN RANK RARE RAT RATE READ REAL REED RENT REST RICE RICH RIDE RING RIPE RISE RISK ROAD ROCK RODE ROLE ROLL ROOF ROOM ROOT ROPE ROSE RULE RUSH RUST SAFE SAIL SALE SALT SAME SAND SANK SAVE SEAL SEAT SEED SEEK SEEM SELL SEND SENT SETS SHIP SHOE SHOP SHOT SHOW SICK SIDE SIGN SILK SING SINK SIRE SIZE SKIN SLOW SNOW SOAP SOCK SOFT SOIL SOLD SONG SOON SORT SOUP SOUR SPOT STAR STAY STEM STEP SUIT SURE SWIM TAIL TAKE TALE TALK TALL TAME TANK TAPE TASK TEAL TEAM TEAR TELL TEND TENT TERM TEST TEXT THAN THEN TIDE TIDY TILE TIME TINY TIRE TOAD TOLD TOLL TONE TOOL TORN TOUR TOWN TRAP TREE TRIP TUBE TUNE TURN TYPE TYRE UNIT VASE VEST VETS VIEW VOTE WADE WAGE WAIT WAKE WALK WALL WAND WANT WARD WARM WARN WASH WAVE WEAK WEAR WEEK WELD WELL WENT WEST WHIP WIDE WIFE WILD WILL WIND WINE WING WIPE WIRE WISE WISH WOLF WOOD WOOL WORD WORK WORM WORN YARD YEAR ZONE'.split(' ')),
  }

  // Ich greife auf das Element ladder-start zu, damit ich es im weiteren Ablauf verwenden kann.
  const start = document.querySelector('#ladder-start')
  // Ich greife auf das Element ladder-target zu, damit ich es im weiteren Ablauf verwenden kann.
  const target = document.querySelector('#ladder-target')
  // Ich greife auf das Element ladder-path zu, damit ich es im weiteren Ablauf verwenden kann.
  const path = document.querySelector('#ladder-path')
  // Ich greife auf das Element ladder-form zu, damit ich es im weiteren Ablauf verwenden kann.
  const form = document.querySelector('#ladder-form')
  // Ich greife auf das Element ladder-input zu, damit ich es im weiteren Ablauf verwenden kann.
  const input = document.querySelector('#ladder-input')
  // Ich greife auf das Element ladder-submit zu, damit ich es im weiteren Ablauf verwenden kann.
  const submit = document.querySelector('#ladder-submit')
  // Ich greife auf das Element ladder-status zu, damit ich es im weiteren Ablauf verwenden kann.
  const status = document.querySelector('#ladder-status')
  // Ich lese die aktuelle Sprache der Seite.
  const language = () => document.documentElement.lang === 'en' ? 'en' : 'de'
  // Ich beginne ein Rätsel immer mit dem Startwort.
  const initial = (lang, puzzle) => ({ puzzle, path: [puzzles[lang][puzzle][0]] })
  // Ich suche ein ungelöstes Rätsel in der gewählten Sprache auf der aktuellen Schwierigkeitsstufe.
  function nextPuzzle(lang, exclude = -1) {
    const level = levelProgress.difficulty('wordle')
    return puzzles[lang].findIndex(([first, last, difficulty], index) =>
      index !== exclude && difficulty === level && !levelProgress.isSolved('wordle', `${lang}:${first}:${last}`))
  }
  // Ich öffne zuerst ein ungelöstes Rätsel. Falls keines übrig ist, nehme ich das erste Rätsel der aktuellen Stufe.
  function startingPuzzle(lang) {
    const next = nextPuzzle(lang)
    return next === -1 ? puzzles[lang].findIndex(([, , level]) => level === levelProgress.difficulty('wordle')) : next
  }
  // Ich merke mir pro Sprache die Nummer des Rätsels und die Wörter, die schon gespielt wurden.
  const progress = { de: initial('de', startingPuzzle('de')), en: initial('en', startingPuzzle('en')) }
  // Ich hole den Stand für die aktuelle Sprache.
  const state = () => progress[language()]
  let error = ''
  // Ich halte den geplanten Wechsel zum nächsten Worträtsel fest.
  let nextPuzzleTimer

  // Ich vergleiche die Buchstaben an jeder Stelle. Tauschen oder Anhängen zählt nicht als ein Zug.
  function validateMove(previous, word, visited, lang) {
    if (word.length !== previous.length) return 'ladderLength'
    if ([...previous].filter((letter, i) => letter !== word[i]).length !== 1) return 'ladderChange'
    if (!words[lang].has(word)) return 'ladderUnknown'
    if (visited.includes(word)) return 'ladderRepeated'
    return ''
  }

  // Ich zeige die Anzahl der Züge oder den Eingabefehler an und kennzeichne ungültige Eingaben fürs Vorlesen.
  function showStatus(solved) {
    status.textContent = solved ? translate('ladderSolved').replace('{count}', state().path.length - 1)
      : error ? translate(error) : ''
    if (error) input.setAttribute('aria-invalid', 'true')
    else input.removeAttribute('aria-invalid')
  }

  // Ich zeige Start, Ziel und Wortweg an. Nach der Lösung sperre ich die Eingabe bis zum nächsten Rätsel.
  function render() {
    const lang = language()
    const { puzzle, path: chain } = state()
    // Ich zeige die Nummer des aktuellen Rätsels und die Gesamtzahl der Rätsel in derselben Sprache an.
    const total = puzzles[lang].length
    document.querySelector('#puzzle-progress').textContent = lang === 'en'
    ? `Puzzle ${puzzle + 1} of ${total}`
    : `Rätsel ${puzzle + 1} von ${total}`
    const [first, last] = puzzles[lang][puzzle]
    start.textContent = first
    target.textContent = last
    path.replaceChildren(...chain.map(word => {
      const item = document.createElement('li')
      item.textContent = word
      return item
    }))
    const solved = chain.at(-1) === last
    input.disabled = submit.disabled = solved
    input.maxLength = first.length
    document.title = `${translate('ladderName')} · mori`
    showStatus(solved)
  }

  // Ich leere die Eingabe und setze die Meldung vom letzten Zug zurück.
  function clearInput() {
    input.value = ''
    error = ''
  }

  // Ich breche den geplanten Rätselwechsel ab, etwa wenn die Sprache oder das Rätsel wechselt.
  function stopNextPuzzle() {
    clearTimeout(nextPuzzleTimer)
    nextPuzzleTimer = undefined
  }

  // Ich öffne nach drei Sekunden das nächste ungelöste Rätsel derselben Stufe und Sprache, sofern eines verfügbar ist.
  function queueNextPuzzle() {
    const lang = language()
    const completed = state()
    const [, targetWord] = puzzles[lang][completed.puzzle]
    if (completed.path.at(-1) !== targetWord) return
    const next = nextPuzzle(lang, completed.puzzle)
    if (next === -1) return
    nextPuzzleTimer = setTimeout(() => {
      nextPuzzleTimer = undefined
      if (language() === lang && state() === completed) openPuzzle(next)
    }, 3000)
  }

  // Ich tausche das Rätsel nur in der gewählten Sprache aus und beginne wieder mit dem Startwort.
  function openPuzzle(index) {
    if (index === state().puzzle) return
    stopNextPuzzle()
    progress[language()] = initial(language(), index)
    clearInput()
    render()
  }

  // Angefangene Rätsel merke ich mir als Entwürfe, einen pro Sprache und Rätsel, z. B. "de:4".
  // So geht der bisherige Wortweg nicht verloren, wenn man über die Übersicht zu einem anderen Rätsel springt.
  const DRAFTS_KEY = 'denkpause-wodoku-drafts-v1'
  function readDrafts() {
    try {
      const drafts = JSON.parse(localStorage.getItem(DRAFTS_KEY))
      return drafts && typeof drafts === 'object' ? drafts : {}
    } catch {
      return {}
    }
  }
  function writeDrafts(drafts) {
    try {
      localStorage.setItem(DRAFTS_KEY, JSON.stringify(drafts))
    } catch {
      // Wenn der Browser den Speicher blockiert, gehen nur die Entwürfe verloren. Das Spiel läuft weiter.
    }
  }

  // Ich lege den Wortweg des offenen Rätsels ab. Einen unberührten oder gelösten Weg muss ich mir nicht merken.
  function keepDraft() {
    const lang = language()
    const { puzzle, path: chain } = state()
    const drafts = readDrafts()
    const key = `${lang}:${puzzle}`
    if (chain.length === 1 || chain.at(-1) === puzzles[lang][puzzle][1]) delete drafts[key]
    else drafts[key] = chain
    writeDrafts(drafts)
  }

  // Ich hole den Wortweg des offenen Rätsels zurück. Jeden Zug prüfe ich noch einmal, wie beim Laden eines Spielstands.
  function restoreDraft() {
    const lang = language()
    const { puzzle } = state()
    const draft = readDrafts()[`${lang}:${puzzle}`]
    const [first, last] = puzzles[lang][puzzle]
    if (!Array.isArray(draft) || draft[0] !== first) return
    for (let i = 1; i < draft.length; i++) {
      if (draft[i - 1] === last || typeof draft[i] !== 'string' ||
        validateMove(draft[i - 1], draft[i], draft.slice(0, i), lang)) return
    }
    state().path = draft
    render()
  }

  // Ich prüfe das Wort beim Haken oder bei Enter. Nur einen gültigen Zug füge ich dem Wortweg hinzu.
  form.addEventListener('submit', event => {
    event.preventDefault()
    if (input.disabled) return
    const chain = state().path
    const word = input.value.trim().toUpperCase()
    error = validateMove(chain.at(-1), word, chain, language())
    if (error) {
      showStatus(false)
      return
    }
    chain.push(word)
    clearInput()
    render()
    if (input.disabled) {
      const lang = language()
      const [first, last] = puzzles[lang][state().puzzle]
      levelProgress.award('wordle', `${lang}:${first}:${last}`)
      queueNextPuzzle()
    } else {
      input.focus()
    }
  })
  // Beim Tippen lösche ich die alte Fehlermeldung.
  input.addEventListener('input', () => {
    error = ''
    showStatus(false)
  })
  // Ich starte dasselbe Rätsel beim Reset-Pfeil wieder mit dem Startwort.
  form.addEventListener('reset', event => {
    event.preventDefault()
    stopNextPuzzle()
    progress[language()] = initial(language(), state().puzzle)
    clearInput()
    render()
    input.focus()
  })
  // Ich zeige beim Sprachwechsel den gespeicherten Wortweg der gewählten Sprache an.
  document.addEventListener('game-language-change', () => {
    stopNextPuzzle()
    const lang = language()
    if (state().path.length === 1 && puzzles[lang][state().puzzle][2] !== levelProgress.difficulty('wordle')) {
      progress[lang] = initial(lang, startingPuzzle(lang))
    }
    clearInput()
    render()
    queueNextPuzzle()
  })
  render()

  // Ich speichere beide Sprachversionen und prüfe beim Wiederherstellen jeden gespeicherten Zug.
  return {
    translate,
    saveKey: 'wordLadderSave',
    captureSave: () => JSON.stringify(progress),
    // Für die Übersicht gebe ich die zwei Rätsel vor und die drei Rätsel nach dem aktuellen in derselben Sprache heraus.
    overview() {
      const lang = language()
      const { puzzle, path: chain } = state()
      const entries = []
      for (let offset = -2; offset <= 3; offset++) {
        const entry = puzzles[lang][puzzle + offset]
        if (!entry) continue
        const [first, last] = entry
        entries.push({
          kind: 'ladder', offset,
          name: `${lang === 'en' ? 'Puzzle' : 'Rätsel'} ${puzzle + offset + 1}`,
          first, last,
          done: offset === 0 ? chain.at(-1) === last : levelProgress.isSolved('wordle', `${lang}:${first}:${last}`),
          started: offset !== 0 && Boolean(readDrafts()[`${lang}:${puzzle + offset}`]),
          // Gesamtzahl der Rätsel in dieser Sprache, für „Rätsel 3 von 80“ unter der Karte.
          total: puzzles[lang].length,
        })
      }
      return entries
    },
    // Ich öffne das Rätsel mit diesem Abstand zum aktuellen.
    // Vorher lege ich den Wortweg des alten Rätsels als Entwurf ab, danach hole ich den Entwurf des neuen zurück.
    open(offset) {
      const index = state().puzzle + offset
      if (offset === 0 || !puzzles[language()][index]) return
      keepDraft()
      openPuzzle(index)
      restoreDraft()
    },
    restoreSave(snapshot) {
      let saved
      try {
        saved = JSON.parse(snapshot)
      } catch {
        return false
      }
      for (const lang of ['de', 'en']) {
        const entry = saved?.[lang]
        if (!entry || !Number.isInteger(entry.puzzle) || !puzzles[lang][entry.puzzle] ||
          !Array.isArray(entry.path) || entry.path.length > words[lang].size) return false
        const [first, last] = puzzles[lang][entry.puzzle]
        if (entry.path[0] !== first) return false
        for (let i = 1; i < entry.path.length; i++) {
          if (entry.path[i - 1] === last || typeof entry.path[i] !== 'string' ||
            validateMove(entry.path[i - 1], entry.path[i], entry.path.slice(0, i), lang)) return false
        }
      }
      stopNextPuzzle()
      progress.de = saved.de
      progress.en = saved.en
      clearInput()
      render()
      queueNextPuzzle()
      return true
    },
  }
}
