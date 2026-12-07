// The story of "The Keeper's Cat": items, hotspots, dialogue and every
// puzzle rule. Mara is the relief keeper; the lamp is out, the ferry is
// coming in blind, and Biscuit the cat has stolen the lighthouse key.

export const ITEMS = {
  matches: { name: 'matchbox', look: 'A tin of storm matches. Twelve left. Eleven, if I get dramatic.' },
  notebook: { name: 'notebook', look: '' }, // text depends on progress, see notebookHint
  fish: { name: 'silver fish', look: 'A mackerel, still gleaming. Somebody on this pier would commit crimes for this.' },
  lantern: { name: 'storm lantern', look: 'A brass storm lantern, unlit. It wants a match and a purpose.' },
  litLantern: { name: 'lit lantern', look: 'Warm, steady, and only slightly sooty. Now we are in business.' },
  key: { name: 'brass key', look: 'The lighthouse key, warm from a cat. There are teeth marks. Biscuit sends his regards.' },
  oil: { name: 'oil can', look: 'Lamp oil, three-quarters full. Smells like every lighthouse story ever told.' },
  crank: { name: 'crank handle', look: 'The winding crank for the lamp clockwork. Heavier than it looks, like most responsibilities.' },
};

export function createState() {
  return {
    scene: 'dock',
    inventory: ['matches', 'notebook'],
    catFed: false,
    lanternTaken: false,
    lanternLit: false,
    doorOpen: false,
    drawerOpen: false,
    oilTaken: false,
    crankTaken: false,
    oilPoured: false,
    crankFitted: false,
    won: false,
    talkStep: 0,
    started: false,
  };
}

export const HOTSPOTS = {
  dock: [
    { id: 'ferryman', name: 'Tomas the ferryman', x: 128, y: 352, w: 136, h: 204, standX: 308, standY: 548 },
    { id: 'boat', name: 'rowing boat', x: 2, y: 392, w: 226, h: 96, standX: 150, standY: 540 },
    { id: 'barrel', name: 'fish barrel', x: 346, y: 450, w: 96, h: 100, standX: 392, standY: 556 },
    { id: 'cat', name: 'Biscuit the cat', x: 474, y: 312, w: 96, h: 116, standX: 520, standY: 556 },
    { id: 'crates', name: 'crates', x: 550, y: 484, w: 96, h: 74, standX: 600, standY: 556 },
    { id: 'lanternPost', name: 'storm lantern', x: 712, y: 296, w: 80, h: 92, standX: 724, standY: 552 },
    { id: 'notice', name: 'notice board', x: 814, y: 310, w: 140, h: 140, standX: 866, standY: 552 },
    { id: 'door', name: 'lighthouse door', x: 1032, y: 438, w: 100, h: 140, standX: 1004, standY: 556 },
    { id: 'darkLamp', name: 'dark lamp', x: 1014, y: 6, w: 146, h: 292, standX: 1004, standY: 556 },
  ],
  cottage: [
    { id: 'fireplace', name: 'fireplace', x: 52, y: 158, w: 272, h: 334, standX: 230, standY: 552 },
    { id: 'exitDoor', name: 'door to the pier', x: 344, y: 296, w: 112, h: 204, standX: 402, standY: 556 },
    { id: 'chart', name: 'harbour chart', x: 590, y: 78, w: 162, h: 112, standX: 668, standY: 548 },
    { id: 'logbook', name: "keeper's logbook", x: 538, y: 356, w: 176, h: 76, standX: 618, standY: 552 },
    { id: 'oilShelf', name: 'oil can', x: 948, y: 168, w: 80, h: 88, standX: 990, standY: 552 },
    { id: 'cabinet', name: 'drawer cabinet', x: 872, y: 338, w: 158, h: 182, standX: 930, standY: 556 },
    { id: 'stairs', name: 'stairs to the lamp', x: 1096, y: 246, w: 156, h: 256, standX: 1152, standY: 556 },
  ],
  lamp: [
    { id: 'ship', name: 'incoming ferry', x: 110, y: 286, w: 330, h: 116, standX: 310, standY: 548 },
    { id: 'hatch', name: 'stairs down', x: 88, y: 492, w: 166, h: 78, standX: 300, standY: 556 },
    { id: 'reservoir', name: 'oil reservoir', x: 372, y: 388, w: 112, h: 130, standX: 428, standY: 556 },
    { id: 'lens', name: 'great lens', x: 528, y: 116, w: 224, h: 276, standX: 640, standY: 556 },
    { id: 'gear', name: 'winding gear', x: 838, y: 368, w: 96, h: 150, standX: 884, standY: 556 },
  ],
};

export const WALK_BANDS = {
  dock: { xMin: 84, xMax: 1012, yMin: 508, yMax: 564 },
  cottage: { xMin: 130, xMax: 1180, yMin: 502, yMax: 566 },
  lamp: { xMin: 130, xMax: 1180, yMin: 496, yMax: 564 },
};

export const INTRO = [
  ['Mara', 'First night as relief keeper, and the lamp is already out. Typical.'],
  ['Mara', 'The ferry comes in at full dark. If that light stays dead, she finds the rocks the hard way.'],
  ['Mara', 'Right. Key, oil, crank, flame. And where is Biscuit? He owes me a door key.'],
];

export function notebookHint(state) {
  if (state.won) return 'Lamp lit. Ferry safe. Cat forgiven. Best first night ever.';
  if (state.oilPoured && state.crankFitted) return 'Oil in, crank on. Now wind the gear and light her up.';
  if (state.crankFitted) return 'Crank fitted. The reservoir still wants oil before she will burn.';
  if (state.oilPoured) return 'Oil poured. Now the winding gear wants its crank handle.';
  if (state.scene === 'lamp') return 'The lamp needs two things: oil in the reservoir, and the crank on the winding gear.';
  if (state.doorOpen && !state.lanternLit) return 'Cottage is pitch dark. Light the storm lantern: matchbox, meet lantern.';
  if (state.doorOpen) return 'Find the oil can and the crank handle. The logbook probably knows where both live.';
  if (state.inventory.includes('key')) return 'Key recovered from the cat. Unlock the lighthouse door.';
  if (state.inventory.includes('fish')) return 'Biscuit has the key and no shame. A fish might open negotiations.';
  return 'Biscuit stole the lighthouse key again. He is on the crates, looking pleased with himself.';
}

const has = (state, id) => state.inventory.includes(id);

// One hotspot interaction. verb is 'look' | 'talk' | 'use'; item is the
// selected inventory id or null. api: say, give, remove, sfx, goto, win.
export function handleHotspot(state, scene, id, verb, item, api) {
  const say = api.say;
  if (verb === 'look') return lookAt(state, scene, id, api);
  if (verb === 'talk') return talkTo(state, scene, id, api);

  // Using an inventory item on a hotspot.
  if (item) {
    if (item === 'fish' && id === 'cat') return feedCat(state, api);
    if (item === 'key' && id === 'door') return unlockDoor(state, api);
    if (item === 'oil' && id === 'reservoir') return pourOil(state, api);
    if (item === 'crank' && id === 'gear') return fitCrank(state, api);
    if (item === 'matches' && id === 'lens') {
      return say([['Mara', 'Lighting the great lens with one match? Bold. Also impossible: no oil, no winding, no flame.']]);
    }
    if (item === 'matches' && id === 'fireplace') {
      return say([['Mara', 'Those logs are damp through. And I need light upstairs, not a cosy evening.']]);
    }
    if ((item === 'lantern' || item === 'litLantern') && id === 'lens') {
      return say([['Mara', 'A hand lantern will not guide a ferry. The great lens or nothing.']]);
    }
    return say([['Mara', `The ${ITEMS[item].name} has no business with that.`]]);
  }

  // Bare-handed use: the smart action for each hotspot.
  switch (`${scene}:${id}`) {
    case 'dock:barrel': {
      if (has(state, 'fish')) return say([['Mara', 'One fish is plenty. I am negotiating, not catering.']]);
      if (state.catFed) return say([['Mara', 'The rest is Tomas\u2019s supper. I have taken my diplomatic fish.']]);
      api.give('fish');
      api.sfx('pickup');
      return say([['Mara', 'One silver mackerel, requisitioned for lighthouse business.']]);
    }
    case 'dock:cat': {
      if (state.catFed) {
        api.sfx('purr');
        return say([['Biscuit', 'Prrrp.'], ['Mara', 'Yes, yes. You are a reformed character now.']]);
      }
      api.sfx('meow');
      return say([
        ['Mara', 'Biscuit. That is my key under your paw.'],
        ['Biscuit', 'Mrrrow.'],
        ['Mara', 'He wants a trade. Cats always want a trade.'],
      ]);
    }
    case 'dock:lanternPost': {
      if (state.lanternTaken) return say([['Mara', 'Just the hook and a smug gull now.']]);
      state.lanternTaken = true;
      api.give('lantern');
      api.sfx('pickup');
      return say([['Mara', 'The storm lantern. Unlit, naturally. Nothing on this pier is ready.']]);
    }
    case 'dock:door': {
      if (state.doorOpen) {
        api.sfx('creak');
        return api.goto('cottage', [
          ['Mara', state.lanternLit ? 'In we go. Mind the step, mind the dark, mind the cat hair.' : 'It is pitch dark in here. I need that lantern lit.'],
        ]);
      }
      if (has(state, 'key')) return unlockDoor(state, api);
      api.sfx('denied');
      return say([
        ['Mara', 'Locked. And the key is currently being sat on by a ginger criminal.'],
      ]);
    }
    case 'dock:ferryman': return talkTo(state, scene, id, api);
    case 'dock:boat':
      return say([['Mara', 'Tomas\u2019s boat. He would row me to the ferry, but the ferry needs the light, not a passenger.']]);
    case 'dock:crates':
      return say([['Mara', 'Tea, lamp wicks, and something labelled "DO NOT SHAKE". I will not shake it.']]);
    case 'dock:notice':
      return say([
        ['Mara', '"Ferry due at full dark. Lamp must burn." Signed, the harbourmaster.'],
        ['Mara', '"Biscuit is not to be trusted with keys." Also signed, in bigger letters.'],
      ]);
    case 'dock:darkLamp':
      return say([['Mara', 'Dark as a pocket. Somewhere up there is a lens, a reservoir and a winding gear, all waiting on me.']]);

    case 'cottage:exitDoor':
      api.sfx('creak');
      return api.goto('dock', [['Mara', 'Back to the pier. The gull judges me. The gull always judges me.']]);
    case 'cottage:stairs':
      return api.goto('lamp', [
        ['Mara', state.lanternLit ? 'Up the spiral. Ninety-one steps of pure leg day.' : 'I can feel my way up, but the cottage below stays a mystery without light.'],
      ]);
    case 'cottage:logbook': {
      api.sfx('page');
      if (!state.lanternLit) return say([['Mara', 'Too dark to read. The words are in there, being smug.']]);
      return say([
        ['Mara', '"Lamp out at dusk. Oil can on the shelf, crank in the middle drawer."'],
        ['Mara', '"Wind her well and she will burn till dawn. Mind Biscuit." The old keeper knew.'],
      ]);
    }
    case 'cottage:oilShelf': {
      if (state.oilTaken) return say([['Mara', 'Jars of pickles and mystery. The oil has moved on.']]);
      if (!state.lanternLit) return say([['Mara', 'I can feel jars. Grabbing blindly is how pickles happen. Light first.']]);
      state.oilTaken = true;
      api.give('oil');
      api.sfx('pickup');
      return say([['Mara', 'Lamp oil. Heavy, sloshy, exactly what the reservoir ordered.']]);
    }
    case 'cottage:cabinet': {
      if (!state.lanternLit) return say([['Mara', 'A cabinet, by feel. Three drawers of unknown consequences. Light first.']]);
      if (!state.drawerOpen) {
        state.drawerOpen = true;
        api.sfx('drawer');
        return say([['Mara', 'Middle drawer, just like the logbook said. And there is the crank handle.']]);
      }
      if (!state.crankTaken) {
        state.crankTaken = true;
        api.give('crank');
        api.sfx('pickup');
        return say([['Mara', 'One winding crank. The lamp clockwork is about to have a very good evening.']]);
      }
      return say([['Mara', 'String, corks, and a photograph of Biscuit looking innocent. Evidence.']]);
    }
    case 'cottage:fireplace':
      return say([['Mara', 'Cold ash. The old keeper left in a hurry, or the cat unionised.']]);
    case 'cottage:chart':
      if (!state.lanternLit) return say([['Mara', 'A framed rectangle of darkness. Very modern art.']]);
      return say([['Mara', 'The harbour chart. Red cross on the rocks, ferry route threading past them. No pressure.']]);

    case 'lamp:hatch':
      return api.goto('cottage', [['Mara', 'Down we go. Knees, forgive me.']]);
    case 'lamp:reservoir': {
      if (state.oilPoured) return say([['Mara', 'Full and gleaming in the sight glass. She is ready to burn.']]);
      if (has(state, 'oil')) return pourOil(state, api);
      return say([['Mara', 'The reservoir is dry. It wants lamp oil, and the cottage shelf has some.']]);
    }
    case 'lamp:gear': {
      if (state.won) return say([['Mara', 'Turning sweetly. The clockwork does the rest till dawn.']]);
      if (state.crankFitted && state.oilPoured) return api.win();
      if (state.crankFitted) {
        api.sfx('crank');
        return say([['Mara', 'She winds, but a dry lamp only clicks. Oil first, then glory.']]);
      }
      if (has(state, 'crank')) return fitCrank(state, api);
      return say([['Mara', 'The winding gear, missing its crank handle. The logbook said middle drawer.']]);
    }
    case 'lamp:lens': {
      if (state.won) return say([['Mara', 'Look at her burn. Best seat on the coast.']]);
      if (state.oilPoured && state.crankFitted) return say([['Mara', 'Oil in, crank on. One good wind of the gear and she lights.']]);
      const missing = [];
      if (!state.oilPoured) missing.push('oil in the reservoir');
      if (!state.crankFitted) missing.push('the crank on the winding gear');
      return say([['Mara', `The great lens, cold and patient. She still needs ${missing.join(' and ')}.`]]);
    }
    case 'lamp:ship':
      if (state.won) return say([['Mara', 'There she goes, sliding past the rocks like she never doubted us.']]);
      return say([['Mara', 'The ferry, feeling her way in. Every minute that lamp stays dark, she guesses.']]);
    default:
      return say([['Mara', 'Nothing to do there.']]);
  }
}

function feedCat(state, api) {
  api.remove('fish');
  state.catFed = true;
  api.give('key');
  api.sfx('meow');
  setTimeout(() => api.sfx('purr'), 420);
  return api.say([
    ['Mara', 'One mackerel for one lighthouse key. A fair trade, Biscuit.'],
    ['Biscuit', 'Mrrp!'],
    ['Mara', 'He dropped it. The key is mine, the fish is history, diplomacy wins.'],
  ]);
}

function unlockDoor(state, api) {
  state.doorOpen = true;
  api.sfx('keyTurn');
  setTimeout(() => api.sfx('creak'), 300);
  return api.say([
    ['Mara', 'Key in, turn, and... open. The cottage smells of paraffin and old stories.'],
    ['Mara', 'It is dark in there. I want that storm lantern lit before I go rummaging.'],
  ]);
}

function pourOil(state, api) {
  if (state.oilPoured) return api.say([['Mara', 'Already full. Any more and we are seasoning the lamp.']]);
  state.oilPoured = true;
  api.remove('oil');
  api.sfx('pour');
  return api.say([
    ['Mara', 'In it goes. Sight glass rising... there. She has something to burn now.'],
    ['Mara', state.crankFitted ? 'Now wind the gear and light her up.' : 'Now she just needs winding. Crank handle, where are you?'],
  ]);
}

function fitCrank(state, api) {
  if (state.crankFitted) return api.say([['Mara', 'Already fitted and eager.']]);
  state.crankFitted = true;
  api.remove('crank');
  api.sfx('keyTurn');
  return api.say([
    ['Mara', 'Crank seated with a satisfying clunk.'],
    ['Mara', state.oilPoured ? 'Oil in, crank on. Time to wind her up.' : 'Now the reservoir wants its oil, and then we wind.'],
  ]);
}

// Item used on item: the one true combine, plus honest refusals.
export function handleItemOnItem(state, a, b, api) {
  const pair = [a, b].sort().join('+');
  if (pair === 'lantern+matches') {
    state.lanternLit = true;
    api.remove('lantern');
    api.give('litLantern');
    api.sfx('match');
    return api.say([
      ['Mara', 'Strike, shield, coax... there. One lit storm lantern.'],
      ['Mara', 'Now the cottage has no secrets. Well. Fewer secrets.'],
    ]);
  }
  if (pair === 'litLantern+matches') {
    return api.say([['Mara', 'It is already lit. Even I cannot light it twice.']]);
  }
  if (pair === 'fish+matches') {
    return api.say([['Mara', 'Grilled mackerel is lovely, but Biscuit prefers his diplomacy raw.']]);
  }
  if (pair === 'key+matches') {
    return api.say([['Mara', 'The key is brass, not a candle.']]);
  }
  return api.say([['Mara', 'Those two have nothing to say to each other.']]);
}

export function lookAtItem(state, id, api) {
  if (id === 'notebook') {
    api.sfx('page');
    return api.say([['Notebook', notebookHint(state)]]);
  }
  return api.say([['Mara', ITEMS[id].look]]);
}

function lookAt(state, scene, id, api) {
  const lines = {
    'dock:ferryman': 'Tomas. Forty years ferrying people who wave at lighthouses.',
    'dock:boat': 'A tarred rowing boat, shipped oars, one suspicious bucket.',
    'dock:barrel': state.catFed ? 'The catch of the day, minus one diplomatic mackerel.' : 'Mackerel, silver and gleaming. Biscuit has noticed. Biscuit always notices.',
    'dock:cat': state.catFed ? 'Biscuit, reformed and digesting. A ginger saint.' : 'Biscuit, lighthouse cat, sitting on my key like it is a throne.',
    'dock:crates': 'Crates of tea and lamp wicks. One says DO NOT SHAKE. Noted.',
    'dock:lanternPost': state.lanternTaken ? 'An empty hook and a gull with opinions.' : 'A storm lantern hanging ready. Somebody sensible put that there.',
    'dock:notice': 'Harbour notices. The ferry, the lamp, and a warning about the cat.',
    'dock:door': state.doorOpen ? 'Open, and breathing out paraffin and dust.' : 'The cottage door. Locked, with a keyhole the exact shape of my problem.',
    'dock:darkLamp': 'The lamp room, dark. That is the whole problem in one picture.',
    'cottage:fireplace': 'Cold ash and damp logs. The old keeper left in a hurry.',
    'cottage:exitDoor': 'Back out to the pier, the gull, and the judgement.',
    'cottage:chart': state.lanternLit ? 'The harbour chart. Rocks marked red, ferry route threading past.' : 'A framed rectangle of darkness.',
    'cottage:logbook': state.lanternLit ? 'The keeper\u2019s logbook, open at the last entry.' : 'A book-shaped shadow. Too dark to read.',
    'cottage:oilShelf': state.oilTaken ? 'Pickles, preserves, and one jar best left unopened.' : 'Jars and tins, and one glorious can of lamp oil.',
    'cottage:cabinet': state.drawerOpen ? 'The middle drawer, open. The logbook does not lie.' : 'A drawer cabinet. Middle drawer, if the logbook is to be believed.',
    'cottage:stairs': 'The spiral stair to the lamp room. Ninety-one steps.',
    'lamp:ship': state.won ? 'The ferry, safe past the rocks, lights twinkling thanks.' : 'The ferry, coming in blind and trusting us completely.',
    'lamp:hatch': 'The stair hatch, down to the cottage.',
    'lamp:reservoir': state.oilPoured ? 'The sight glass glows amber. Full and ready.' : 'The oil reservoir, dry as a sermon.',
    'lamp:lens': state.won ? 'The great lens, burning like a small captured sun.' : 'The great Fresnel lens. A hundred prisms waiting for one flame.',
    'lamp:gear': state.crankFitted ? 'Crank fitted, clockwork eager.' : 'The winding gear, missing its crank handle.',
  };
  return api.say([['Mara', lines[`${scene}:${id}`] || 'Nothing special.']]);
}

function talkTo(state, scene, id, api) {
  if (id === 'ferryman') {
    const script = [
      [
        ['Tomas', 'Evening, keeper. Lamp\u2019s out, in case the dark had not told you.'],
        ['Mara', 'I noticed, Tomas. Any advice from forty years of ferrying?'],
        ['Tomas', 'Aye. The cat has your key. He always has the key. Fish talks, with Biscuit.'],
      ],
      [
        ['Tomas', 'Ferry\u2019s due at full dark, and she steers by your light or not at all.'],
        ['Mara', 'No pressure, then.'],
        ['Tomas', 'Oil on the cottage shelf, crank in the middle drawer. Old keeper wrote it all down.'],
      ],
      [
        ['Tomas', 'You will do fine, keeper. Mind the stairs, mind the cat, light the lamp.'],
        ['Mara', 'In that order?'],
        ['Tomas', 'Any order you survive.'],
      ],
    ];
    const lines = script[Math.min(state.talkStep, script.length - 1)];
    state.talkStep += 1;
    return api.say(lines);
  }
  if (id === 'cat') {
    api.sfx(state.catFed ? 'purr' : 'meow');
    return api.say(state.catFed
      ? [['Biscuit', 'Prrrp prrrp.'], ['Mara', 'You are welcome. Guard the pier, hero.']]
      : [['Mara', 'Biscuit, we need to talk about the key.'], ['Biscuit', 'Mrrrow.'], ['Mara', 'He is holding out for fish. I respect it. I resent it, but I respect it.']]);
  }
  return api.say([['Mara', 'It does not answer. Rude, but fair.']]);
}

export const WIN_LINES = [
  ['Mara', 'Wind, wind, wind... and there she goes!'],
  ['Tomas', 'THERE\u2019S THE LIGHT!'],
  ['Mara', 'Beam sweeping, ferry turning for the channel. She will make it.'],
  ['Biscuit', 'Mrrp.'],
  ['Mara', 'Yes, Biscuit. We saved the ferry. You may take some credit. A little.'],
];
