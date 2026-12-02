// The word data for SOUND & SENSE: the five sentence slots and every tile that can fill them.
// A tile carries its phrase text plus the four facts the laws judge: the key word whose first
// letter is the tile's start, the ending sound tag (its rhyme family, e.g. "ished" or "oon"),
// two or three meaning tags (food, water, night, ...), and a mood (cozy, wild or bright).
// Phrases are written so any WHO + ACTION + THING + PLACE + TWIST combination reads as a
// grammatical (if whimsical) sentence: WHO is a subject phrase, ACTION a past-tense transitive
// verb, THING an object phrase, PLACE a locative phrase, TWIST a closing time or scene phrase.

export const SLOTS = [
  { id: 'who', label: 'WHO', hint: 'who did it' },
  { id: 'action', label: 'ACTION', hint: 'what they did' },
  { id: 'thing', label: 'THING', hint: 'what they used' },
  { id: 'place', label: 'PLACE', hint: 'where it happened' },
  { id: 'twist', label: 'TWIST', hint: 'the closing twist' },
];

export const MOODS = ['cozy', 'wild', 'bright'];

// Each row: [phrase text, key word, ending tag, meaning tags, mood]. The key word is the word
// the start letter and the feedback messages name; the start letter is derived from it.
const WHO_ROWS = [
  ['The sleepy sailor', 'sailor', 'er', ['water', 'soft'], 'cozy'],
  ['The brave baker', 'baker', 'er', ['food', 'home'], 'cozy'],
  ['The merry musician', 'musician', 'an', ['music', 'loud'], 'bright'],
  ['The tiny tailor', 'tailor', 'er', ['tiny', 'home'], 'cozy'],
  ['The curious cat', 'cat', 'at', ['animal', 'tiny'], 'wild'],
  ['The gentle gardener', 'gardener', 'er', ['plant', 'soft'], 'cozy'],
  ['The happy harpist', 'harpist', 'ist', ['music', 'shiny'], 'bright'],
  ['The wild witch', 'witch', 'itch', ['night', 'loud'], 'wild'],
  ['The proud painter', 'painter', 'er', ['shiny', 'sky'], 'bright'],
  ['The merry miller', 'miller', 'er', ['food', 'old'], 'cozy'],
  ['The silent shepherd', 'shepherd', 'er', ['animal', 'soft'], 'cozy'],
  ['The daring diver', 'diver', 'er', ['water', 'shiny'], 'wild'],
  ['The clever clockmaker', 'clockmaker', 'er', ['old', 'shiny'], 'bright'],
  ['The noble knight', 'knight', 'ight', ['shiny', 'old'], 'bright'],
  ['The playful pup', 'pup', 'up', ['animal', 'loud'], 'wild'],
  ['The wise owl', 'owl', 'owl', ['animal', 'night'], 'cozy'],
  ['The merry mermaid', 'mermaid', 'aid', ['water', 'music'], 'bright'],
  ['The tiny toad', 'toad', 'oad', ['animal', 'water'], 'wild'],
  ['The gentle giant', 'giant', 'ant', ['soft', 'loud'], 'wild'],
  ['The sunny singer', 'singer', 'er', ['music', 'sky'], 'bright'],
  ['The busy bee', 'bee', 'ee', ['animal', 'sweet'], 'bright'],
  ['The cozy grandmother', 'grandmother', 'er', ['home', 'sweet'], 'cozy'],
  ['The wild wolf', 'wolf', 'olf', ['animal', 'night'], 'wild'],
  ['The patient potter', 'potter', 'er', ['home', 'old'], 'cozy'],
  ['The lively lark', 'lark', 'ark', ['animal', 'music'], 'bright'],
  ['The brave blacksmith', 'blacksmith', 'ith', ['shiny', 'loud'], 'wild'],
  ['The merry mouse', 'mouse', 'ouse', ['animal', 'tiny'], 'cozy'],
  ['The sleepy sloth', 'sloth', 'oth', ['animal', 'soft'], 'cozy'],
];

// ACTION rows: [verb, ending tag, meaning tags, mood]. The verb is its own key word. Ending
// tags are rhyme families; every family here also appears in the TWIST pool so the echo law
// (ACTION and TWIST share an ending) is always satisfiable.
const ACTION_ROWS = [
  ['polished', 'ished', ['shiny', 'soft'], 'cozy'],
  ['cherished', 'ished', ['sweet', 'soft'], 'cozy'],
  ['finished', 'ished', ['home', 'old'], 'cozy'],
  ['carried', 'ied', ['home', 'soft'], 'cozy'],
  ['studied', 'ied', ['old', 'shiny'], 'bright'],
  ['buried', 'ied', ['old', 'night'], 'wild'],
  ['copied', 'ied', ['old', 'shiny'], 'bright'],
  ['tidied', 'ied', ['home', 'soft'], 'cozy'],
  ['hummed', 'ummed', ['music', 'soft'], 'cozy'],
  ['drummed', 'ummed', ['music', 'loud'], 'wild'],
  ['strummed', 'ummed', ['music', 'soft'], 'bright'],
  ['chased', 'ased', ['animal', 'loud'], 'wild'],
  ['tasted', 'ased', ['food', 'sweet'], 'bright'],
  ['placed', 'ased', ['home', 'shiny'], 'cozy'],
  ['erased', 'ased', ['old', 'night'], 'wild'],
  ['embraced', 'ased', ['soft', 'sweet'], 'cozy'],
  ['lifted', 'ifted', ['shiny', 'sky'], 'bright'],
  ['drifted', 'ifted', ['water', 'soft'], 'cozy'],
  ['shifted', 'ifted', ['old', 'home'], 'wild'],
  ['gifted', 'ifted', ['sweet', 'shiny'], 'bright'],
  ['sifted', 'ifted', ['food', 'home'], 'cozy'],
  ['wrapped', 'apped', ['home', 'sweet'], 'cozy'],
  ['tapped', 'apped', ['music', 'loud'], 'bright'],
  ['mapped', 'apped', ['sky', 'old'], 'bright'],
  ['snapped', 'apped', ['loud', 'plant'], 'wild'],
  ['watched', 'atched', ['night', 'soft'], 'cozy'],
  ['patched', 'atched', ['home', 'old'], 'cozy'],
  ['matched', 'atched', ['shiny', 'music'], 'bright'],
  ['hatched', 'atched', ['animal', 'sky'], 'bright'],
  ['scratched', 'atched', ['animal', 'loud'], 'wild'],
  ['folded', 'olded', ['soft', 'home'], 'cozy'],
  ['molded', 'olded', ['home', 'plant'], 'wild'],
  ['scolded', 'olded', ['loud', 'home'], 'wild'],
  ['counted', 'ounted', ['shiny', 'old'], 'bright'],
  ['mounted', 'ounted', ['home', 'shiny'], 'wild'],
  ['recounted', 'ounted', ['old', 'music'], 'cozy'],
  ['guarded', 'arded', ['home', 'night'], 'wild'],
  ['awarded', 'arded', ['shiny', 'loud'], 'bright'],
  ['regarded', 'arded', ['old', 'shiny'], 'bright'],
  ['mended', 'ended', ['home', 'soft'], 'cozy'],
  ['tended', 'ended', ['plant', 'soft'], 'cozy'],
  ['blended', 'ended', ['food', 'sweet'], 'bright'],
  ['defended', 'ended', ['home', 'animal'], 'wild'],
  ['framed', 'amed', ['home', 'shiny'], 'bright'],
  ['tamed', 'amed', ['animal', 'loud'], 'wild'],
  ['named', 'amed', ['animal', 'sweet'], 'cozy'],
  ['claimed', 'amed', ['shiny', 'loud'], 'wild'],
  ['repaired', 'aired', ['home', 'old'], 'cozy'],
  ['shared', 'aired', ['sweet', 'food'], 'cozy'],
  ['prepared', 'aired', ['food', 'home'], 'bright'],
  ['compared', 'aired', ['old', 'shiny'], 'bright'],
  ['kept', 'ept', ['home', 'old'], 'cozy'],
  ['swept', 'ept', ['home', 'soft'], 'cozy'],
  ['leapt', 'ept', ['animal', 'sky'], 'wild'],
  ['hung', 'ung', ['home', 'shiny'], 'bright'],
  ['swung', 'ung', ['loud', 'sky'], 'wild'],
  ['flung', 'ung', ['sky', 'loud'], 'wild'],
  ['stung', 'ung', ['animal', 'loud'], 'wild'],
  ['found', 'ound', ['shiny', 'old'], 'bright'],
  ['wound', 'ound', ['music', 'old'], 'cozy'],
  ['bound', 'ound', ['old', 'home'], 'wild'],
  ['brought', 'ought', ['food', 'home'], 'cozy'],
  ['caught', 'ought', ['animal', 'water'], 'wild'],
  ['taught', 'ought', ['music', 'old'], 'cozy'],
  ['sought', 'ought', ['night', 'shiny'], 'wild'],
  ['watered', 'ered', ['plant', 'water'], 'cozy'],
  ['whispered', 'ered', ['soft', 'night'], 'cozy'],
  ['gathered', 'ered', ['plant', 'food'], 'bright'],
  ['covered', 'ered', ['soft', 'home'], 'cozy'],
  ['offered', 'ered', ['sweet', 'food'], 'bright'],
  ['remembered', 'ered', ['old', 'night'], 'cozy'],
  ['delivered', 'ered', ['food', 'home'], 'bright'],
  ['followed', 'owed', ['animal', 'night'], 'wild'],
  ['rowed', 'owed', ['water', 'soft'], 'cozy'],
  ['showed', 'owed', ['shiny', 'sky'], 'bright'],
  ['sewed', 'owed', ['home', 'soft'], 'cozy'],
  ['borrowed', 'owed', ['home', 'old'], 'cozy'],
  ['mowed', 'owed', ['plant', 'home'], 'cozy'],
  ['drew', 'ew', ['sky', 'shiny'], 'bright'],
  ['brewed', 'ew', ['food', 'night'], 'cozy'],
  ['grew', 'ew', ['plant', 'sky'], 'bright'],
  ['blew', 'ew', ['sky', 'loud'], 'wild'],
  ['threw', 'ew', ['loud', 'sky'], 'wild'],
  ['knew', 'ew', ['old', 'night'], 'cozy'],
  ['chewed', 'ew', ['food', 'loud'], 'wild'],
  ['stewed', 'ew', ['food', 'soft'], 'cozy'],
  ['glued', 'ew', ['home', 'tiny'], 'bright'],
  ['made', 'ade', ['home', 'food'], 'cozy'],
  ['laid', 'ade', ['home', 'soft'], 'cozy'],
  ['paid', 'ade', ['shiny', 'old'], 'bright'],
  ['rang', 'ang', ['music', 'loud'], 'bright'],
  ['sang', 'ang', ['music', 'sky'], 'bright'],
  ['held', 'eld', ['soft', 'sweet'], 'cozy'],
  ['spelled', 'eld', ['old', 'music'], 'bright'],
  ['steamed', 'eamed', ['food', 'soft'], 'cozy'],
  ['dreamed', 'eamed', ['night', 'soft'], 'cozy'],
];

const THING_ROWS = [
  ['the silver spoon', 'spoon', 'oon', ['shiny', 'food'], 'bright'],
  ['the golden key', 'key', 'ee', ['shiny', 'old'], 'bright'],
  ['the wooden boat', 'boat', 'oat', ['water', 'old'], 'cozy'],
  ['the tiny lantern', 'lantern', 'er', ['tiny', 'night'], 'cozy'],
  ['the sweet honey', 'honey', 'ee', ['food', 'sweet'], 'cozy'],
  ['the merry melody', 'melody', 'ee', ['music', 'loud'], 'bright'],
  ['the sleepy kitten', 'kitten', 'en', ['animal', 'soft'], 'cozy'],
  ['the brave banner', 'banner', 'er', ['loud', 'sky'], 'wild'],
  ['the crystal bell', 'bell', 'ell', ['music', 'shiny'], 'bright'],
  ['the soft blanket', 'blanket', 'et', ['soft', 'home'], 'cozy'],
  ['the wild river', 'river', 'er', ['water', 'loud'], 'wild'],
  ['the gentle garden', 'garden', 'en', ['plant', 'soft'], 'cozy'],
  ['the shiny mirror', 'mirror', 'er', ['shiny', 'home'], 'bright'],
  ['the old map', 'map', 'ap', ['old', 'sky'], 'cozy'],
  ['the tiny seed', 'seed', 'eed', ['tiny', 'plant'], 'bright'],
  ['the sweet berry', 'berry', 'ee', ['food', 'sweet'], 'bright'],
  ['the silver trumpet', 'trumpet', 'et', ['music', 'loud'], 'wild'],
  ['the cozy cottage', 'cottage', 'age', ['home', 'soft'], 'cozy'],
  ['the bright star', 'star', 'ar', ['sky', 'shiny'], 'bright'],
  ['the sleepy moon', 'moon', 'oon', ['night', 'sky'], 'cozy'],
  ['the wild wave', 'wave', 'ave', ['water', 'loud'], 'wild'],
  ['the gentle harp', 'harp', 'arp', ['music', 'soft'], 'cozy'],
  ['the tiny teapot', 'teapot', 'ot', ['tiny', 'home'], 'cozy'],
  ['the golden apple', 'apple', 'le', ['food', 'shiny'], 'bright'],
  ['the merry kite', 'kite', 'ite', ['sky', 'loud'], 'wild'],
  ['the soft feather', 'feather', 'er', ['soft', 'sky'], 'bright'],
  ['the old lighthouse', 'lighthouse', 'ouse', ['water', 'night'], 'cozy'],
  ['the brave drum', 'drum', 'um', ['music', 'loud'], 'wild'],
  ['the sweet cake', 'cake', 'ake', ['food', 'sweet'], 'cozy'],
  ['the shiny shell', 'shell', 'ell', ['water', 'shiny'], 'bright'],
  ['the tiny acorn', 'acorn', 'orn', ['tiny', 'plant'], 'cozy'],
  ['the wild storm', 'storm', 'orm', ['sky', 'loud'], 'wild'],
  ['the gentle candle', 'candle', 'le', ['night', 'soft'], 'cozy'],
  ['the merry violin', 'violin', 'in', ['music', 'shiny'], 'bright'],
  ['the old clock', 'clock', 'ock', ['old', 'home'], 'cozy'],
  ['the bright beacon', 'beacon', 'on', ['night', 'shiny'], 'bright'],
];

const PLACE_ROWS = [
  ['beside the harbor', 'harbor', 'er', ['water', 'old'], 'cozy'],
  ['under the moon', 'moon', 'oon', ['night', 'sky'], 'cozy'],
  ['in the garden', 'garden', 'en', ['plant', 'soft'], 'cozy'],
  ['by the river', 'river', 'er', ['water', 'soft'], 'bright'],
  ['inside the cottage', 'cottage', 'age', ['home', 'soft'], 'cozy'],
  ['on the mountain', 'mountain', 'ain', ['sky', 'loud'], 'wild'],
  ['near the market', 'market', 'et', ['food', 'loud'], 'bright'],
  ['beneath the stars', 'stars', 'ar', ['night', 'sky'], 'bright'],
  ['beside the lake', 'lake', 'ake', ['water', 'soft'], 'cozy'],
  ['in the forest', 'forest', 'est', ['plant', 'animal'], 'wild'],
  ['on the beach', 'beach', 'each', ['water', 'sky'], 'bright'],
  ['inside the library', 'library', 'ee', ['old', 'home'], 'cozy'],
  ['by the fountain', 'fountain', 'ain', ['water', 'shiny'], 'bright'],
  ['under the bridge', 'bridge', 'idge', ['water', 'old'], 'wild'],
  ['in the meadow', 'meadow', 'ow', ['plant', 'animal'], 'bright'],
  ['beside the bakery', 'bakery', 'ee', ['food', 'home'], 'cozy'],
  ['on the rooftop', 'rooftop', 'op', ['sky', 'home'], 'wild'],
  ['near the lighthouse', 'lighthouse', 'ouse', ['water', 'night'], 'cozy'],
  ['in the kitchen', 'kitchen', 'en', ['food', 'home'], 'cozy'],
  ['beneath the waterfall', 'waterfall', 'all', ['water', 'loud'], 'wild'],
  ['beside the campfire', 'campfire', 'ire', ['night', 'home'], 'cozy'],
  ['in the orchard', 'orchard', 'ard', ['plant', 'food'], 'bright'],
  ['on the island', 'island', 'and', ['water', 'sky'], 'wild'],
  ['by the beehive', 'beehive', 'ive', ['animal', 'sweet'], 'bright'],
  ['inside the tower', 'tower', 'er', ['old', 'sky'], 'wild'],
  ['near the pond', 'pond', 'ond', ['water', 'animal'], 'cozy'],
  ['under the willow', 'willow', 'ow', ['plant', 'soft'], 'cozy'],
  ['beside the stage', 'stage', 'age', ['music', 'loud'], 'bright'],
  ['in the valley', 'valley', 'ee', ['plant', 'soft'], 'cozy'],
  ['on the pier', 'pier', 'eer', ['water', 'old'], 'cozy'],
  ['beside the mill', 'mill', 'ill', ['food', 'old'], 'cozy'],
  ['in the cave', 'cave', 'ave', ['night', 'old'], 'wild'],
  ['near the nest', 'nest', 'est', ['animal', 'tiny'], 'cozy'],
  ['under the rainbow', 'rainbow', 'ow', ['sky', 'shiny'], 'bright'],
  ['beside the well', 'well', 'ell', ['water', 'home'], 'cozy'],
  ['in the workshop', 'workshop', 'op', ['home', 'shiny'], 'bright'],
];

// TWIST rows: two closing phrases per ACTION ending family (so the echo law can always be met),
// plus scene phrases with classic endings (sunrise, moonlight, noon) for flavour.
const TWIST_ROWS = [
  ['as the last light vanished', 'vanished', 'ished', ['night', 'sky'], 'wild'],
  ['before the day was finished', 'finished', 'ished', ['home', 'old'], 'cozy'],
  ['where the old maps were buried', 'buried', 'ied', ['old', 'night'], 'wild'],
  ['as the ferry hurried', 'hurried', 'ied', ['water', 'loud'], 'wild'],
  ['while the kettle hummed', 'hummed', 'ummed', ['home', 'soft'], 'cozy'],
  ['as the guitar was strummed', 'strummed', 'ummed', ['music', 'soft'], 'bright'],
  ['where the footprints were erased', 'erased', 'ased', ['old', 'night'], 'wild'],
  ['as the shadows were chased', 'chased', 'ased', ['night', 'loud'], 'wild'],
  ['as the fog drifted', 'drifted', 'ifted', ['water', 'soft'], 'cozy'],
  ['when the mist lifted', 'lifted', 'ifted', ['sky', 'soft'], 'bright'],
  ['as the branches snapped', 'snapped', 'apped', ['plant', 'loud'], 'wild'],
  ['where the gift was wrapped', 'wrapped', 'apped', ['home', 'sweet'], 'cozy'],
  ['while the moon watched', 'watched', 'atched', ['night', 'sky'], 'cozy'],
  ['as the sail was patched', 'patched', 'atched', ['water', 'old'], 'cozy'],
  ['as the letter was folded', 'folded', 'olded', ['old', 'soft'], 'cozy'],
  ['where the clay was molded', 'molded', 'olded', ['home', 'plant'], 'wild'],
  ['as the stars were counted', 'counted', 'ounted', ['night', 'sky'], 'bright'],
  ['where the picture was mounted', 'mounted', 'ounted', ['home', 'shiny'], 'cozy'],
  ['where the gate was guarded', 'guarded', 'arded', ['home', 'night'], 'wild'],
  ['as the medal was awarded', 'awarded', 'arded', ['shiny', 'loud'], 'bright'],
  ['as the net was mended', 'mended', 'ended', ['water', 'old'], 'cozy'],
  ['where the garden was tended', 'tended', 'ended', ['plant', 'soft'], 'cozy'],
  ['where the lion was tamed', 'tamed', 'amed', ['animal', 'loud'], 'wild'],
  ['as the picture was framed', 'framed', 'amed', ['home', 'shiny'], 'bright'],
  ['once the sail was repaired', 'repaired', 'aired', ['water', 'old'], 'cozy'],
  ['as the bread was shared', 'shared', 'aired', ['food', 'sweet'], 'cozy'],
  ['while the village slept', 'slept', 'ept', ['night', 'home'], 'cozy'],
  ['as the porch was swept', 'swept', 'ept', ['home', 'soft'], 'cozy'],
  ['where the bell was hung', 'hung', 'ung', ['music', 'home'], 'bright'],
  ['as the lanterns swung', 'swung', 'ung', ['night', 'shiny'], 'wild'],
  ['where the key was found', 'found', 'ound', ['shiny', 'old'], 'bright'],
  ['as the rope was wound', 'wound', 'ound', ['old', 'home'], 'cozy'],
  ['as the fish were caught', 'caught', 'ought', ['animal', 'water'], 'wild'],
  ['as the gifts were brought', 'brought', 'ought', ['sweet', 'home'], 'cozy'],
  ['as the garden was watered', 'watered', 'ered', ['plant', 'water'], 'cozy'],
  ['as the seeds were gathered', 'gathered', 'ered', ['plant', 'food'], 'bright'],
  ['as the river flowed', 'flowed', 'owed', ['water', 'soft'], 'cozy'],
  ['where the stream glowed', 'glowed', 'owed', ['water', 'shiny'], 'bright'],
  ['as the shadows grew', 'grew', 'ew', ['night', 'sky'], 'wild'],
  ['as the soup stewed', 'stewed', 'ew', ['food', 'soft'], 'cozy'],
  ['as the jam was made', 'made', 'ade', ['food', 'sweet'], 'cozy'],
  ['where the blanket was laid', 'laid', 'ade', ['home', 'soft'], 'cozy'],
  ['as the church bell rang', 'rang', 'ang', ['music', 'loud'], 'bright'],
  ['as the lark sang', 'sang', 'ang', ['animal', 'music'], 'bright'],
  ['as the baby was held', 'held', 'eld', ['soft', 'sweet'], 'cozy'],
  ['as the word was spelled', 'spelled', 'eld', ['old', 'music'], 'bright'],
  ['as the harbor gleamed', 'gleamed', 'eamed', ['water', 'shiny'], 'bright'],
  ['while the soup steamed', 'steamed', 'eamed', ['food', 'soft'], 'cozy'],
  ['at sunrise', 'sunrise', 'ise', ['sky', 'shiny'], 'bright'],
  ['under the moonlight', 'moonlight', 'ight', ['night', 'sky'], 'cozy'],
  ['before noon', 'noon', 'oon', ['sky', 'food'], 'bright'],
  ['all day', 'day', 'ay', ['sky', 'loud'], 'wild'],
  ['in the soft glow', 'glow', 'ow', ['night', 'soft'], 'cozy'],
  ['by the sea', 'sea', 'ee', ['water', 'sky'], 'bright'],
  ['in the gentle rain', 'rain', 'ain', ['water', 'soft'], 'cozy'],
  ['without a sound', 'sound', 'ound', ['night', 'soft'], 'cozy'],
  ['before breakfast', 'breakfast', 'ast', ['food', 'home'], 'cozy'],
  ['with a grin', 'grin', 'in', ['sweet', 'loud'], 'wild'],
  ['twice before noon', 'noon', 'oon', ['sky', 'old'], 'wild'],
  ['at first light', 'light', 'ight', ['sky', 'shiny'], 'bright'],
];

function buildPool(slotId, rows, isAction) {
  return rows.map((row, index) => {
    const text = row[0];
    const key = isAction ? row[0] : row[1];
    const ending = isAction ? row[1] : row[2];
    const tags = isAction ? row[2] : row[3];
    const mood = isAction ? row[3] : row[4];
    return {
      id: slotId + '-' + index,
      slot: slotId,
      text,
      key,
      start: key.charAt(0).toUpperCase(),
      ending,
      tags: tags.slice(),
      mood,
    };
  });
}

export const POOLS = {
  who: buildPool('who', WHO_ROWS, false),
  action: buildPool('action', ACTION_ROWS, true),
  thing: buildPool('thing', THING_ROWS, false),
  place: buildPool('place', PLACE_ROWS, false),
  twist: buildPool('twist', TWIST_ROWS, false),
};

export function poolForSlot(slotIndex) {
  return POOLS[SLOTS[slotIndex].id];
}

export function slotLabel(slotIndex) {
  return SLOTS[slotIndex].label;
}

export function findTileByKey(slotId, key) {
  return POOLS[slotId].find((tile) => tile.key === key) || null;
}

// The sentence shown on the start screen: it obeys an alliteration law (sailor / spoon share
// the letter S), so new players see a working example before they play.
export function exampleTiles() {
  return [
    findTileByKey('who', 'sailor'),
    findTileByKey('action', 'polished'),
    findTileByKey('thing', 'spoon'),
    findTileByKey('place', 'harbor'),
    findTileByKey('twist', 'sunrise'),
  ];
}

export function describeSoundLaw(sound) {
  if (sound.kind === 'echo') {
    return 'ACTION and TWIST must share the same ending echo.';
  }
  return slotLabel(sound.slots[0]) + ' and ' + slotLabel(sound.slots[1]) + ' must start with the same letter.';
}

export function describeSenseLaw(sense) {
  return slotLabel(sense.slots[0]) + ' counts as ' + sense.tags[0] + ', ' + slotLabel(sense.slots[1]) + ' counts as ' + sense.tags[1] + '.';
}

export function describeSparkLaw(spark) {
  return 'Spark bonus: 4 or more ' + spark.mood + ' words (+50).';
}
