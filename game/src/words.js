// The pantry's stock: every round is one invented thing, described by a funny
// definition, that is really two ordinary words blended into one.
//
// A tile carries how much of itself it lends to a blend: `front` is the number of
// letters taken from the start of the word when it is picked FIRST, `tail` is the
// number taken from the end when it is picked SECOND. The blend of two picked
// tiles is front(first) + tail(second), so SPOON + FORK serves SPORK. Every
// round's answer below is checked by that rule: blend(a, b) === answer.
//
// `display` is only used where the printed word differs in case from the letters
// it lends (iPod lends "pod", not "iPo").

/** Blend two picked tiles: the front of the first, the tail of the second. */
export function blendWords(first, second) {
  return first.word.slice(0, first.front) + second.word.slice(second.word.length - second.tail);
}

function tile(word, front, tail, display) {
  return { word, front, tail, display: display ?? word };
}

// Each round: the clue the player reads, the blended dish it describes, the two
// words that blend into it (a first, b second), and four decoy ingredients.
export const ROUND_BANK = [
  {
    clue: 'Cutlery for the chronically indecisive.',
    answer: 'spork',
    a: tile('spoon', 3, 2),
    b: tile('fork', 2, 2),
    decoys: [tile('knife', 3, 2), tile('ladle', 3, 2), tile('plate', 3, 2), tile('whisk', 3, 2)],
  },
  {
    clue: 'The meal for people who sleep through breakfast.',
    answer: 'brunch',
    a: tile('breakfast', 2, 4),
    b: tile('lunch', 2, 4),
    decoys: [tile('dinner', 3, 3), tile('supper', 3, 3), tile('snack', 3, 2), tile('feast', 3, 2)],
  },
  {
    clue: 'Fog with an attitude problem.',
    answer: 'smog',
    a: tile('smoke', 2, 3),
    b: tile('fog', 2, 2),
    decoys: [tile('mist', 2, 2), tile('haze', 2, 2), tile('rain', 2, 2), tile('wind', 2, 2)],
  },
  {
    clue: 'Relaxing so hard it becomes a lifestyle.',
    answer: 'chillax',
    a: tile('chill', 5, 2),
    b: tile('relax', 3, 2),
    decoys: [tile('sleep', 3, 2), tile('dream', 3, 2), tile('doze', 2, 2), tile('rest', 2, 2)],
  },
  {
    clue: 'A hotel for drivers who refuse to walk anywhere.',
    answer: 'motel',
    a: tile('motor', 2, 3),
    b: tile('hotel', 2, 3),
    decoys: [tile('inn', 1, 1), tile('lodge', 3, 2), tile('cabin', 3, 2), tile('suite', 3, 2)],
  },
  {
    clue: 'A radio show that lives in your pocket.',
    answer: 'podcast',
    a: tile('pod', 3, 2),
    b: tile('broadcast', 4, 4),
    decoys: [tile('radio', 3, 2), tile('album', 3, 2), tile('song', 2, 2), tile('tuner', 3, 2)],
  },
  {
    clue: 'A bride planning a wedding like a military campaign.',
    answer: 'bridezilla',
    a: tile('bride', 5, 2),
    b: tile('godzilla', 3, 5),
    decoys: [tile('groom', 3, 2), tile('chapel', 3, 3), tile('bouquet', 4, 3), tile('vows', 2, 2)],
  },
  {
    clue: 'Camping for people who bring a chandelier.',
    answer: 'glamping',
    a: tile('glamorous', 4, 5),
    b: tile('camping', 3, 4),
    decoys: [tile('tent', 2, 2), tile('hike', 2, 2), tile('trail', 3, 2), tile('woods', 3, 2)],
  },
  {
    clue: 'Breakfast food, eaten at dinner time, with zero shame.',
    answer: 'brinner',
    a: tile('breakfast', 2, 4),
    b: tile('dinner', 2, 5),
    decoys: [tile('supper', 3, 3), tile('snack', 3, 2), tile('feast', 3, 2), tile('lunch', 2, 4)],
  },
  {
    clue: 'A cocktail that went to finishing school and came back sober.',
    answer: 'mocktail',
    a: tile('mock', 4, 2),
    b: tile('cocktail', 4, 4),
    decoys: [tile('juice', 3, 2), tile('soda', 2, 2), tile('shake', 3, 2), tile('punch', 3, 2)],
  },
  {
    clue: 'A friendship so close it needs its own genre.',
    answer: 'bromance',
    a: tile('bro', 2, 1),
    b: tile('romance', 3, 6),
    decoys: [tile('duo', 1, 2), tile('pair', 2, 2), tile('team', 2, 2), tile('crew', 2, 2)],
  },
  {
    clue: 'A seminar you attend in your pyjamas.',
    answer: 'webinar',
    a: tile('web', 3, 1),
    b: tile('seminar', 3, 4),
    decoys: [tile('class', 3, 2), tile('talk', 2, 2), tile('lecture', 4, 3), tile('lesson', 3, 3)],
  },
  {
    clue: 'A holiday where you bring your laptop and pretend it is a break.',
    answer: 'workation',
    a: tile('work', 4, 2),
    b: tile('vacation', 3, 5),
    decoys: [tile('boss', 2, 2), tile('office', 3, 3), tile('desk', 2, 2), tile('shift', 3, 2)],
  },
  {
    clue: 'Learning disguised as fun.',
    answer: 'edutainment',
    a: tile('education', 3, 5),
    b: tile('entertainment', 4, 8),
    decoys: [tile('lesson', 3, 3), tile('quiz', 2, 2), tile('study', 3, 2), tile('school', 3, 3)],
  },
  {
    clue: 'Bigger than big, but not quite enormous.',
    answer: 'ginormous',
    a: tile('gigantic', 2, 4),
    b: tile('enormous', 3, 7),
    decoys: [tile('huge', 2, 2), tile('vast', 2, 2), tile('large', 3, 2), tile('jumbo', 3, 2)],
  },
  {
    clue: 'A holiday where the furthest you travel is the sofa.',
    answer: 'staycation',
    a: tile('stay', 4, 2),
    b: tile('vacation', 3, 6),
    decoys: [tile('trip', 2, 2), tile('tour', 2, 2), tile('cruise', 3, 3), tile('break', 3, 2)],
  },
  {
    clue: 'A show that is secretly trying to sell you a mop.',
    answer: 'infomercial',
    a: tile('info', 4, 2),
    b: tile('commercial', 4, 7),
    decoys: [tile('advert', 3, 3), tile('promo', 3, 2), tile('banner', 3, 3), tile('jingle', 3, 3)],
  },
  {
    clue: 'A kingdom run by fans.',
    answer: 'fandom',
    a: tile('fan', 3, 1),
    b: tile('kingdom', 3, 3),
    decoys: [tile('crowd', 3, 2), tile('cult', 2, 2), tile('club', 2, 2), tile('tribe', 3, 2)],
  },
  {
    clue: 'A show that makes you laugh, then feel bad about it.',
    answer: 'dramedy',
    a: tile('drama', 4, 2),
    b: tile('comedy', 3, 3),
    decoys: [tile('farce', 3, 2), tile('satire', 3, 3), tile('parody', 3, 3), tile('musical', 4, 3)],
  },
  {
    clue: 'A TV marathon that begs for your money.',
    answer: 'telethon',
    a: tile('television', 4, 5),
    b: tile('marathon', 3, 4),
    decoys: [tile('channel', 4, 3), tile('remote', 3, 3), tile('antenna', 4, 3), tile('screen', 3, 3)],
  },
  {
    clue: 'Manners for the internet.',
    answer: 'netiquette',
    a: tile('net', 3, 1),
    b: tile('etiquette', 3, 7),
    decoys: [tile('email', 3, 2), tile('forum', 3, 2), tile('chat', 2, 2), tile('thread', 3, 3)],
  },
  {
    clue: 'Shopping as a spectator sport.',
    answer: 'shoptainment',
    a: tile('shop', 4, 2),
    b: tile('entertainment', 4, 8),
    decoys: [tile('store', 3, 2), tile('market', 3, 3), tile('mall', 2, 2), tile('sale', 2, 2)],
  },
  {
    clue: 'A diary that films itself.',
    answer: 'vlog',
    a: tile('video', 1, 3),
    b: tile('blog', 2, 3),
    decoys: [tile('diary', 3, 2), tile('photo', 3, 2), tile('post', 2, 2), tile('reel', 2, 2)],
  },
  {
    clue: 'A documentary that acts like a soap opera.',
    answer: 'docudrama',
    a: tile('documentary', 4, 5),
    b: tile('drama', 2, 5),
    decoys: [tile('film', 2, 2), tile('script', 3, 3), tile('stage', 3, 2), tile('scene', 3, 2)],
  },
  {
    clue: 'A phone so big it needs its own postcode.',
    answer: 'phablet',
    a: tile('phone', 2, 3),
    b: tile('tablet', 2, 5),
    decoys: [tile('laptop', 3, 3), tile('screen', 3, 3), tile('gadget', 3, 3), tile('mobile', 3, 3)],
  },
  {
    clue: 'A tunnel under the sea that trains take.',
    answer: 'chunnel',
    a: tile('channel', 2, 5),
    b: tile('tunnel', 2, 5),
    decoys: [tile('bridge', 3, 3), tile('ferry', 3, 2), tile('subway', 3, 3), tile('track', 3, 2)],
  },
  {
    clue: 'A camera that never stops talking.',
    answer: 'camcorder',
    a: tile('camera', 3, 3),
    b: tile('recorder', 3, 6),
    decoys: [tile('lens', 2, 2), tile('tripod', 3, 3), tile('flash', 3, 2), tile('shutter', 4, 3)],
  },
  {
    clue: 'News that wants to be fun more than true.',
    answer: 'infotainment',
    a: tile('information', 4, 5),
    b: tile('entertainment', 4, 8),
    decoys: [tile('report', 3, 3), tile('anchor', 3, 3), tile('studio', 3, 3), tile('bulletin', 4, 3)],
  },
  {
    clue: 'A documentary that is lying to you, on purpose.',
    answer: 'mockumentary',
    a: tile('mock', 4, 2),
    b: tile('documentary', 3, 8),
    decoys: [tile('parody', 3, 3), tile('satire', 3, 3), tile('spoof', 3, 2), tile('farce', 3, 2)],
  },
  {
    clue: 'A love story with dragons in it.',
    answer: 'romantasy',
    a: tile('romantic', 5, 4),
    b: tile('fantasy', 3, 4),
    decoys: [tile('epic', 2, 2), tile('quest', 3, 2), tile('magic', 3, 2), tile('legend', 3, 3)],
  },
];

/** True when every round's two words really blend into its answer. */
export function bankIsSound() {
  return ROUND_BANK.every((round) => blendWords(round.a, round.b) === round.answer);
}
