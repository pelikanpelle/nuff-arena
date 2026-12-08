'use strict';
/* Nuff Arena – Språk / Languages. All text in the game lives here.
   Add a new language by copying the `en` block and translating it. */

const LANG={
sv:{
  code:'sv',
  title:'NUFF ARENA',
  tagline:'Knuffa dina fiender ner i den glödande lavan, du ädle trollkarl! Den som står kvar sist tar hem rundan och äran.',
  name:'Ditt namn', defName:'Namnlös Trollkarl', language:'Språk',
  bots:'Motståndare', diff:'Svårighet', diffs:['Mjuk som en gröt','Lagom farlig','Djävulskt svår'],
  rounds:'Antal rundor', quick:'Snabbkast', quickTxt:'kasta direkt mot muspekaren (för proffs)', proto3d:'3D-gubbar', proto3dTxt:'prototyp: Trollkarl, Dvärg och Jätte i 3D',
  start:'Till strid!',
  help:'<b>Högerklick</b> gå &nbsp;·&nbsp; <b>Q</b> <b>W</b> <b>E</b> <b>R</b> <b>A</b> <b>S</b> <b>D</b> <b>F</b> trollformler &nbsp;·&nbsp; <b>Esc</b> ångra sikte &nbsp;·&nbsp; <b>P</b> paus<br>'+
       'Sikta: tryck tangenten, sikta och vänsterklicka där trollformeln ska landa. <b>Alt</b> visar namn. Mushjulet zoomar. <b>X</b> = Knuffen, knuffar bort alla som står nära.<br>'+
       'Ju mer stryk du fått, desto längre flyger du. Lavan bränner, och arenan krymper. Ve den som snubblar!',
  menu:'Meny (F10)', sound:'Ljud', on:'På', off:'Av',
  board:'Ställningen', thPlayer:'Trollkarl', thP:'P', thW:'V', thK:'K', thHP:'Liv',
  shopTitle:'Gudruns Trolldomsbod', gold:'guld', roundOf:(r,m)=>`Runda ${r} av ${m}`,
  shopStarts:'Striden börjar om', ready:'Jag är redo!',
  learn:p=>`Lär dig (${p} guld)`, upgrade:p=>`Vässa (${p} guld)`, maxed:'Fullärd', next:'Nästa nivå: ',
  pauseTitle:'Spelet vilar', pauseTxt:'Tryck P eller Fortsätt för att kämpa vidare.', resume:'Fortsätt', quit:'Fly till huvudmenyn',
  overWin:'Seger! Du är arenans härskare', overOther:n=>`${n} är arenans härskare`, again:'En gång till!',
  thPoints:'Poäng', thWins:'Vinster', thKills:'Knuffat', thDeaths:'Brunnit', you:'(du)',
  roundAnn:n=>`Runda ${n}`, go:'TILL STRID!', youWin:'Du vann rundan!', otherWin:n=>`${n} vinner rundan!`,
  draw:'Oavgjort! Alla brann upp.', fallen:'Du har brunnit upp…',
  sudden:'Plötslig död! Arenan krymper!', timeUp:'Tiden är ute!', drawTime:'Oavgjort.', ff:'⏩ Spola fram', ffOff:'▶ Vanlig fart', ffTip:'Mellanslag',
  logKill:(a,b,h)=>`${a} knuffade ${b} rakt ner i ${h}`, logLava:(a,h)=>`${a} trillade ner i ${h} alldeles själv`,
  logWin:(a,r)=>`${a} vann runda ${r}`, pts:'(+2 poäng)',
  notLearned:'Den trollformeln kan du inte än, din stackars novis.', notReady:'Trollformeln är inte redo än!',
  notLearnedTip:'Inte inlärd. Köp den i boden mellan rundorna.', level:'nivå',
  rank:['ynkligaste','ringa','modesta','hyggliga','ansenliga','fruktade','ärkemäktiga'], cls:(c,r)=>`${c} av ${r} rang`,
  knock:'Knuffkänslighet', kd:'Knuffat / Brunnit', wins:'Rundvinster', points:'Poäng',
  dead:'Du är död. Beskåda eländet.', burning:h=>`Du tar skada! Ut ur ${h}!`, portraitDead:'Död',
  st:{cd:'Nedkylning',dmg:'Skada',knock:'Knuff',range:'Räckvidd',radius:'Radie',dur:'Varar',pull:'Dragkraft',pecks:'Hack',s:'s'},
  tabSolo:'Mot datorn', tabHost:'Skapa onlinespel', tabJoin:'Gå med i spel',
  hostNote:'Skapa ett rum och ge koden till dina vänner. Ni spelar direkt mellan era webbläsare, helt gratis. Lediga platser fylls med datorspelare.',
  createRoom:'Skapa rum', roomCode:'Rumskod', copyLink:'Kopiera inbjudningslänk', copied:'Länken är kopierad! Skicka den till dina vänner.',
  startOnline:'Starta striden!', leave:'Lämna', host:'värd',
  joinNote:'Skriv in rumskoden från den som skapade spelet.', join:'Gå med',
  waitHost:'Väntar på att värden startar striden…', connecting:'Ansluter till trollkarlsnätet…',
  noRoom:'Hittade inget rum med den koden.', netErr:e=>`Strul i trollkarlsnätet: ${e}`,
  libErr:'Kunde inte ladda nätverksdelen. Är du ansluten till internet?',
  full:'Rummet är fullt.', started:'Striden har redan börjat.', badCode:'Rumskoden ska vara 5 tecken.',
  needTwo:'Du behöver minst en fiende: en vän eller en datorspelare.', hostLeft:'Värden har lämnat spelet.',
  logLeft:a=>`${a} lämnade spelet. En gast tar över trollkarlen.`,
  waitOthers:'Väntar på de andra…', readyCount:(a,b)=>`${a} av ${b} trollkarlar är redo`,
  pauseOnline:'Striden pågår fortfarande för de andra!',
  pickChar:'Välj din kämpe',
  meleeName:'Knuffen', passive:'automatisk', meleeDesc:'Alla kämpar har den från start. Tryck X: din kämpe står fastfrusen och laddar en kort stund (en ring syns), knuffar sedan iväg alla fiender som står nära och står still en liten stund till. Missar du alla kostar det dig lite liv. Tajma den rätt!',
  themes:{lava:['Lavagropen','lavan'],ice:['Frusna sjön','isvattnet'],swamp:['Giftträsket','träsket'],void:['Avgrunden','avgrunden'],desert:['Kvicksandstemplet','kvicksanden']},
  randomName:'Slumpa', randomDesc:'Låt ödet välja! Du får en slumpad kämpe varje gång ett spel börjar. Spänning och fasa.', fateGave:c=>`Ödet gav dig: ${c}!`, stHp:'Liv', stSpeed:'Fart', stWeight:'Tyngd', stSize:'Storlek',
  uniqTag:'Unik', uniqOnce:'En gång per runda', uniqReady:'Redo att användas', uniqSpent:'Förbrukad',
  uniqUsed:'Du har redan använt din unika trollformel den här rundan!', isSheep:'Du är ett får. Får kan inte trolla.',
  chars:{
    wizard:['Trollkarl','Lagom på allt. Alla trollformler laddas om 10 % snabbare. Luktar svagt av svavel.'],
    swordsman:['Svärdsman','Stormbuffen slår 35 % hårdare och laddas om fortare. Har aldrig läst en bok.'],
    dwarf:['Dvärg','Liten, tjock och mycket svår att knuffa. Lite långsam på sina korta ben.'],
    giant:['Jätte','Enorm, tålig och nästan omöjlig att rubba. Men långsam och lätt att träffa.'],
    gryphon:['Grip','Snabbast av alla och svävar, så lavan bränner bara hälften. Flyger långt när den träffas.'],
    angel:['Ängel','Läker sakta sina sår när den står på sten. Glorian putsas varje morgon.'],
    jester:['Gycklare','Kvick och hoppig: Tomrumskliv laddas om nästan dubbelt så fort. Bjällrorna skvallrar.'],
    peasant:['Bonde','Seg och envis, med lite extra liv. Har med sig en höna. Hönan är arg.'],
    witch:['Häxa','Kacklar mycket. Vålnadsjägaren laddas om 30 % snabbare. Kvasten är mest för syns skull.'],
    monk:['Munk','Lugn och stadig: den tjocka kåpan tar 12 % mindre skada och han är svår att knuffa. Ringer i klockan vid gryningen.']
  },
  results:'Resultat', roundWinner:'vinner rundan!', stDmgDealt:'Skada gjord', stDmgTaken:'Skada tagen', stPts:'Poäng', thDmg:'Skada',
  ptKills:'knuff', ptWin:'vinst', ptDmg:'skada',
  rsOut:'Knuffade ut', rsOutT:'Fiender du knuffade ut i faran denna runda', rsDmgT:'Hur mycket skada du gjorde på andra', rsTakenT:'Hur mycket skada fienderna gjorde på dig (lavan räknas inte)',
  rsPts:'Poäng denna runda', rsTotal:'Totalt', rsTotalT:'Alla poäng hittills i spelet',
  whyKills:n=>`+${n} för ${n} utknuffad${n>1?'e':''}`, whyWin:'+2 sist kvar', whyDmg:(p,d)=>`+${p} för ${d} skada`, whyNone:'inga poäng',
  rsHow:d=>`<b>Så får du poäng:</b> +1 per fiende du knuffar ut · +2 om du står kvar sist · +1 per ${d} skada du gör`,
  awDmgD:'mest skada gjord', awKillsD:'flest fiender utknuffade', awHitD:'största enskilda träffen', awHazD:h=>`mest skada av ${h}`, awTakenD:'tog mest stryk',
  uDmg:'skada', uKills:'utknuffade',
  awDmg:'Blodbadet', awKills:'Knuffkungen', awHit:'Hårdaste smällen', awHaz:h=>`Badade i ${h}`, awTaken:'Mänsklig boxsäck',
  quality:'Grafik', qualities:['Auto (anpassar sig)','Hög','Normal','Lätt (för långsamma datorer)'],
  touchHelp:'<b>På mobilen:</b> tryck på marken för att gå (dra med fingret för att styra). Tryck på en spell och sedan där den ska landa – håll kvar fingret för att sikta, släpp för att kasta. Tryck på spellen igen för att ångra. Nyp med två fingrar för att zooma. Bäst med telefonen på bredden.',
  rotate:'Vänd telefonen på bredden för att spela.',
  goldMode:'Guldregler', goldModes:['Utjämnande (den som ligger efter får mer, ledaren har pris på huvudet)','Klassisk (bara vinnaren belönas)'],
  rsGold:'Guld', gWhyRound:'+8 runda', gWhyWin:'+6 vinst', gWhyKills:n=>`+${n*4} utknuffade`, gWhyBounty:n=>`+${n} ledarens huvud`, gWhyBehind:n=>`+${n} ligger efter`,
  allRandom:'Alla slumpas', allRandomTxt:'alla får en slumpad kämpe (aldrig två likadana)',
  spellsTitle:'Trollformler', itemsTitle:'Föremål', sellHint:'klicka på ett föremål du har för att sälja det för halva priset', buy:p=>`Köp (${p} guld)`,
  items:{vamp:['Vampyrtand','Du läker 20 % av all skada du gör (högst 50 % med flera tänder). Lite äckligt, väldigt effektivt.'],boots:['Sjumilastövlar','Du går 15 % snabbare. Luktar fötter.'],
    apron:['Blyförkläde','Du knuffas 15 % kortare. Tungt, men det är ju poängen.'],scale:['Drakfjällsrock','35 % mindre skada från lava, isvatten, träsk och allt annat otäckt.'],
    hat:['Brådskans hatt','Alla trollformler laddas om 12 % snabbare. Tickar lite.'],gloves:['Bärsärkarhandskar','Dina trollformler knuffar 15 % hårdare.'],
    heart:['Trollhjärta','+20 liv och sakta läkning när du står på sten. Det slår fortfarande.']},
  spells:{
    fireball:['Glödklump','Slungar en fräsande eldklump som smäller och skickar fienden på en lång flygtur.'],
    lightning:['Åskans Smisk','Ett blixtsnabbt åsksmisk i rak linje. Träffar den förste stackare som står i vägen.'],
    homing:['Vålnadsjägaren','En sur liten vålnad som jagar den fiende som står närmast din muspekare.'],
    meteor:['Himlastenen','Kallar ner en glödande sten från skyn. Den landar efter en sekund och smäller rejält.'],
    teleport:['Tomrumskliv','Du kliver genom tomrummet och dyker upp en bit bort. Räddar dig ur lavan.'],
    shield:['Spegelbrynjan','En kort sköld som studsar tillbaka projektiler mot den som var dum nog att kasta dem.'],
    thrust:['Stormbuffen','Du rusar fram som en arg tjur och buffar undan alla du krockar med.'],
    gravity:['Svartvirveln','En svart virvel som suger in fiender. Följ upp med en Glödklump för att vara elak.'],
    sheep:['Fårförvandling','Skjuter en ullig förbannelse. Den som träffas blir ett får en stund: kan inte trolla, går långsamt och flyger extra långt.'],
    whirl:['Snurrsvärdet','Svärdsmannen snurrar som en galen väderkvarn och slänger iväg alla runt omkring sig.'],
    barrel:['Ölfatet','Ett fullt ölfat rullas iväg och mejar ner varenda stackare i sin väg. Skål!'],
    flop:['Magplasket','Jätten hoppar högt (och kan inte träffas i luften) och landar med magen först. Allt runt om flyger.'],
    gust:['Vingfläkten','Ett mäktigt vingslag blåser bort alla framför gripen, och blåser ner deras trollformler också.'],
    swap:['Himmelska Bytet','En helig blixt. Den som träffas byter plats med ängeln. Stå i lavan och sikta!'],
    cushion:['Pruttkudden','Lägg ut en pruttkudde. Den som trampar på den skjuts iväg med ett förfärligt ljud.'],
    chicken:['Arga Hönan','Släpper lös bondens höna. Den jagar närmaste fiende och hackar honom åt fel håll.'],
    hex:['Kärringens Förbannelse','En grön dödskalle som förbannar den den träffar: i 4,5 sekunder flyger offret 60 % längre av varje knuff.'],
    bell:['Kyrkklockan','En väldig klocka faller ner där du siktar. Alla under den blir yra och kan varken gå eller trolla en stund.']
  },
  botNames:['Gamle Gnistskägg','Fru Sotkjol','Baron von Brasa','Mäster Mögelhatt','Sune den Svedde','Hulda Häxkvast','Lord Lavaklump','Bengt Brännbyxa','Lille Knorr den Ringe']
},
en:{
  code:'en',
  title:'NUFF ARENA',
  tagline:'Shove thine foes into the bubbling lava, noble wizard! The last one standing taketh the round and all the glory.',
  name:'Thy name', defName:'Nameless Wizard', language:'Language',
  bots:'Opponents', diff:'Difficulty', diffs:['Soft as porridge','Moderately perilous','Devilishly hard'],
  rounds:'Rounds', quick:'Quick cast', quickTxt:'cast straight at the cursor (for veterans)', proto3d:'3D champions', proto3dTxt:'prototype: Wizard, Dwarf and Giant in 3D',
  start:'To battle!',
  help:'<b>Right-click</b> move &nbsp;·&nbsp; <b>Q</b> <b>W</b> <b>E</b> <b>R</b> <b>A</b> <b>S</b> <b>D</b> <b>F</b> spells &nbsp;·&nbsp; <b>Esc</b> cancel aim &nbsp;·&nbsp; <b>P</b> pause<br>'+
       'Aiming: press the key, aim, then left-click where the spell shall land. <b>Alt</b> shows names. Mouse wheel zooms. <b>X</b> = The Shove, pushes away everyone nearby.<br>'+
       'The more beaten thou art, the farther thou flyest. The lava burns and the arena shrinks. Woe to the clumsy!',
  menu:'Menu (F10)', sound:'Sound', on:'On', off:'Off',
  board:'The Standings', thPlayer:'Wizard', thP:'P', thW:'W', thK:'K', thHP:'HP',
  shopTitle:'Gudrun\'s Sorcery Shack', gold:'gold', roundOf:(r,m)=>`Round ${r} of ${m}`,
  shopStarts:'Battle begins in', ready:'I am ready!',
  learn:p=>`Learn (${p} gold)`, upgrade:p=>`Sharpen (${p} gold)`, maxed:'Mastered', next:'Next level: ',
  pauseTitle:'The game resteth', pauseTxt:'Press P or Continue to fight on.', resume:'Continue', quit:'Flee to the main menu',
  overWin:'Victory! Thou art lord of the arena', overOther:n=>`${n} is lord of the arena`, again:'Once more!',
  thPoints:'Points', thWins:'Wins', thKills:'Shoved', thDeaths:'Burned', you:'(thee)',
  roundAnn:n=>`Round ${n}`, go:'TO BATTLE!', youWin:'Thou hast won the round!', otherWin:n=>`${n} wins the round!`,
  draw:'A draw! Everyone burned.', fallen:'Thou hast been roasted…',
  sudden:'Sudden death! The arena shrinketh!', timeUp:'Time is up!', drawTime:'A draw.', ff:'⏩ Fast forward', ffOff:'▶ Normal speed', ffTip:'Space',
  logKill:(a,b,h)=>`${a} shoved ${b} straight into ${h}`, logLava:(a,h)=>`${a} tumbled into ${h} all by themself`,
  logWin:(a,r)=>`${a} won round ${r}`, pts:'(+2 points)',
  notLearned:'Thou knowest not that spell yet, poor novice.', notReady:'That spell is not ready yet!',
  notLearnedTip:'Not learned. Buy it in the shack between rounds.', level:'level',
  rank:['most pitiful','lowly','modest','decent','considerable','dreaded','archmighty'], cls:(c,r)=>`${c} of ${r} rank`,
  knock:'Shove-ability', kd:'Shoved / Burned', wins:'Rounds won', points:'Points',
  dead:'Thou art dead. Behold the misery.', burning:h=>`Thou art hurting! Out of ${h}!`, portraitDead:'Dead',
  st:{cd:'Cooldown',dmg:'Damage',knock:'Shove',range:'Range',radius:'Radius',dur:'Lasts',pull:'Pull',pecks:'Pecks',s:'s'},
  tabSolo:'Versus the computer', tabHost:'Host online game', tabJoin:'Join a game',
  hostNote:'Create a room and give the code to thy friends. Ye play directly between your browsers, entirely free. Empty seats are filled with computer players.',
  createRoom:'Create room', roomCode:'Room code', copyLink:'Copy invite link', copied:'Link copied! Send it to thy friends.',
  startOnline:'Start the battle!', leave:'Leave', host:'host',
  joinNote:'Enter the room code from whoever created the game.', join:'Join',
  waitHost:'Waiting for the host to start the battle…', connecting:'Connecting to the wizard network…',
  noRoom:'No room found with that code.', netErr:e=>`Trouble in the wizard network: ${e}`,
  libErr:'Could not load the network part. Art thou connected to the internet?',
  full:'The room is full.', started:'The battle has already begun.', badCode:'The room code should be 5 characters.',
  needTwo:'Thou needest at least one foe: a friend or a computer player.', hostLeft:'The host has left the game.',
  logLeft:a=>`${a} left the game. A ghost takes over their wizard.`,
  waitOthers:'Waiting for the others…', readyCount:(a,b)=>`${a} of ${b} wizards are ready`,
  pauseOnline:'The battle still rageth on for the others!',
  pickChar:'Choose thy champion',
  meleeName:'The Shove', passive:'automatic', meleeDesc:'Every champion has it from the start. Press X: thy champion stands frozen and charges for a moment (a ring shows), shoves away every foe nearby, then stays still a little longer. Miss everyone and it costs thee a little health. Time it well!',
  themes:{lava:['The Lava Pit','the lava'],ice:['The Frozen Lake','the icy water'],swamp:['The Poison Bog','the bog'],void:['The Abyss','the abyss'],desert:['The Quicksand Temple','the quicksand']},
  randomName:'Random', randomDesc:'Let fate decide! Thou gettest a random champion every time a game begins. Thrills and dread.', fateGave:c=>`Fate hath given thee: ${c}!`, stHp:'Health', stSpeed:'Speed', stWeight:'Weight', stSize:'Size',
  uniqTag:'Unique', uniqOnce:'Once per round', uniqReady:'Ready to use', uniqSpent:'Spent',
  uniqUsed:'Thou hast already used thy unique spell this round!', isSheep:'Thou art a sheep. Sheep cannot cast.',
  chars:{
    wizard:['Wizard','Good at everything. All spells recharge 10% faster. Smells faintly of sulphur.'],
    swordsman:['Swordsman','Gale Shove hits 35% harder and recharges faster. Has never read a book.'],
    dwarf:['Dwarf','Small, stout and very hard to shove. A bit slow on those short legs.'],
    giant:['Giant','Enormous, tough and nearly impossible to budge. But slow and easy to hit.'],
    gryphon:['Gryphon','Fastest of all and hovers, so lava burns only half as much. Flies far when hit.'],
    angel:['Angel','Slowly heals while standing on stone. The halo is polished every morning.'],
    jester:['Jester','Quick and hoppy: Void Hop recharges almost twice as fast. The bells give him away.'],
    peasant:['Peasant','Stubborn and tough, with a bit of extra health. Brought a hen. The hen is angry.'],
    witch:['Witch','Cackles a lot. Wraith Seeker recharges 30% faster. Her broom is mostly for show.'],
    monk:['Monk','Calm and steady: his thick robe takes 12% less damage and he is hard to shove. Rings his bell at dawn.']
  },
  results:'Results', roundWinner:'wins the round!', stDmgDealt:'Damage dealt', stDmgTaken:'Damage taken', stPts:'Points', thDmg:'Dmg',
  ptKills:'shove', ptWin:'win', ptDmg:'damage',
  rsOut:'Shoved out', rsOutT:'Foes thou shoved into the hazard this round', rsDmgT:'How much damage thou dealt to others', rsTakenT:'How much damage foes dealt to thee (the lava counts not)',
  rsPts:'Points this round', rsTotal:'Total', rsTotalT:'All points so far this game',
  whyKills:n=>`+${n} for ${n} shoved out`, whyWin:'+2 last one standing', whyDmg:(p,d)=>`+${p} for ${d} damage`, whyNone:'no points',
  rsHow:d=>`<b>How to score:</b> +1 per foe thou shovest out · +2 for being the last one standing · +1 per ${d} damage thou dealest`,
  awDmgD:'most damage dealt', awKillsD:'most foes shoved out', awHitD:'biggest single hit', awHazD:h=>`most damage from ${h}`, awTakenD:'took the most beating',
  uDmg:'damage', uKills:'shoved out',
  awDmg:'The Bloodbath', awKills:'King of Shoves', awHit:'Hardest Hit', awHaz:h=>`Bathed in ${h}`, awTaken:'Living Punching Bag',
  quality:'Graphics', qualities:['Auto (adapts itself)','High','Normal','Light (for slow computers)'],
  touchHelp:'<b>On a phone:</b> tap the ground to walk (drag thy finger to steer). Tap a spell, then where it shall land: keep thy finger down to aim, lift it to cast. Tap the spell again to cancel. Pinch with two fingers to zoom. Best with the phone sideways.',
  rotate:'Turn thy phone sideways to play.',
  goldMode:'Gold rules', goldModes:['Catch-up (whoever is behind gets more, a bounty on the leader)','Classic (only the winner is rewarded)'],
  rsGold:'Gold', gWhyRound:'+8 round', gWhyWin:'+6 win', gWhyKills:n=>`+${n*4} shoved out`, gWhyBounty:n=>`+${n} leader\'s head`, gWhyBehind:n=>`+${n} catching up`,
  allRandom:'All random', allRandomTxt:'everyone gets a random champion (never two alike)',
  spellsTitle:'Spells', itemsTitle:'Items', sellHint:'click an item thou ownest to sell it for half its price', buy:p=>`Buy (${p} gold)`,
  items:{vamp:['Vampire Fang','Heal 20% of all damage thou dealest (at most 50% with several fangs). A bit gross, very effective.'],boots:['Seven-League Boots','Walk 15% faster. Smells of feet.'],
    apron:['Lead Apron','Thou art shoved 15% shorter. Heavy, but that is the point.'],scale:['Dragonscale Coat','35% less damage from lava, icy water, bogs and all things nasty.'],
    hat:['Hat of Haste','All spells recharge 12% faster. Ticks a little.'],gloves:['Berserker Gloves','Thy spells shove 15% harder.'],
    heart:['Troll Heart','+20 health and slow healing while on stone. It still beats.']},
  spells:{
    fireball:['Blazing Nuffball','Hurls a sizzling lump of fire that goes bang and sends thy foe on a long flight.'],
    lightning:['Thunder Slap','A lightning-quick slap of thunder in a straight line. Hits the first poor soul in the way.'],
    homing:['Wraith Seeker','A grumpy little wraith that hunts the foe standing nearest thy cursor.'],
    meteor:['Doomrock','Calls a glowing rock down from the heavens. It lands after a second and hits mighty hard.'],
    teleport:['Void Hop','Thou steppest through the void and poppest up a bit away. Saves thee from the lava.'],
    shield:['Mirror Mail','A brief ward that bounces missiles back at whoever was foolish enough to throw them.'],
    thrust:['Gale Shove','Thou chargest forth like an angry bull and shovest aside all thou crashest into.'],
    gravity:['Abyss Swirl','A black swirl that sucks foes in. Follow up with a Nuffball to be truly wicked.'],
    sheep:['Sheepify','Fires a woolly curse. Whoever is hit becomes a sheep for a while: cannot cast, walks slowly and flies extra far.'],
    whirl:['Whirling Blade','The swordsman spins like a mad windmill and flings away everyone around him.'],
    barrel:['Ale Barrel','A full barrel of ale rolls off and bowls over every poor soul in its path. Cheers!'],
    flop:['Belly Flop','The giant leaps high (and cannot be hit mid-air), then lands belly first. Everything nearby goes flying.'],
    gust:['Wing Gust','A mighty flap blows away everyone in front of the gryphon, and blows their spells away too.'],
    swap:['Divine Switcheroo','A holy bolt. Whoever is hit swaps places with the angel. Stand in the lava and aim!'],
    cushion:['Whoopee Cushion','Lay down a whoopee cushion. Whoever steps on it is launched with a dreadful noise.'],
    chicken:['Angry Chicken','Unleashes the peasant\'s hen. It hunts the nearest foe and pecks them the wrong way.'],
    hex:['Hag\'s Hex','A green skull that curses whoever it hits: for 4.5 seconds every shove sends them 60% further.'],
    bell:['The Great Bell','A mighty bell drops where thou aimest. Everyone beneath it is dazed and can neither walk nor cast for a moment.']
  },
  botNames:['Old Sparkbeard','Dame Sootskirt','Baron von Blaze','Master Mouldhat','Sune the Singed','Hilda Hagbroom','Lord Lavalump','Bengt Burnbritches','Wee Knorr the Lesser']
}
};

let CUR=(()=>{try{const s=localStorage.getItem('nuff_lang');if(s&&LANG[s])return s}catch(e){}
  return /^sv|^nb|^nn|^da/i.test(navigator.language||'')?'sv':'en'})();
function t(k,...a){const v=LANG[CUR][k]!==undefined?LANG[CUR][k]:LANG.sv[k];return typeof v==='function'?v(...a):v}
const spellName=id=>LANG[CUR].spells[id][0];
const spellDesc=id=>LANG[CUR].spells[id][1];
const themeName=th=>(LANG[CUR].themes[th]||LANG[CUR].themes.lava)[0];
const hazName=()=>(LANG[CUR].themes[(typeof G!=='undefined'&&G.map&&G.map.theme)||'lava']||LANG[CUR].themes.lava)[1];
const itemName=id=>LANG[CUR].items[id][0];
const itemDesc=id=>LANG[CUR].items[id][1];
const charName=ch=>(LANG[CUR].chars[ch]||LANG[CUR].chars.wizard)[0];
const charDesc=ch=>(LANG[CUR].chars[ch]||LANG[CUR].chars.wizard)[1];

/* Fill every element marked with data-i18n (text may contain markup we wrote ourselves). */
function applyLang(){
  document.documentElement.lang=CUR;
  document.querySelectorAll('[data-i18n]').forEach(el=>{el.innerHTML=t(el.dataset.i18n)});
  const ql=document.getElementById('inQual');if(ql)[...ql.options].forEach((o,i)=>o.textContent=t('qualities')[i]);
  const diff=document.getElementById('inDiff');
  if(diff)[...diff.options].forEach((o,i)=>o.textContent=t('diffs')[i]);
  const gm=document.getElementById('inGold');if(gm)[...gm.options].forEach((o,i)=>o.textContent=t('goldModes')[i]);
  const nm=document.getElementById('inName');
  if(nm&&(!nm.value||Object.values(LANG).some(L=>L.defName===nm.value)))nm.value=t('defName');
  if(typeof refreshLangUI==='function')refreshLangUI();
}
function setLang(code){if(!LANG[code])return;CUR=code;try{localStorage.setItem('nuff_lang',code)}catch(e){}applyLang()}
