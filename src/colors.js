// Name a dream team after a color, the way the show does it: the team's
// letters, in some order, spell the skeleton of a color word (JNPR is
// Juniper, CRDL is Cardinal). The word must start with the first letter and
// contain the other three in order.
//
// Listed roughly from most to least familiar; earlier words win ties.
export const COLORS = [
  ['Red', '#d42a2a'], ['Blue', '#2f6fe0'], ['Green', '#2f9e44'], ['Yellow', '#f2d01f'],
  ['Black', '#1a1a1a'], ['White', '#f4f4f4'], ['Purple', '#7b3fbf'], ['Orange', '#f2801f'],
  ['Pink', '#f27aa8'], ['Brown', '#7a4a24'], ['Gray', '#8a8a8a'], ['Grey', '#8a8a8a'],
  ['Gold', '#d4a72c'], ['Silver', '#c0c4c8'], ['Ruby', '#c0143c'], ['Rose', '#e8577a'],
  ['Crimson', '#b0102c'], ['Scarlet', '#e0241c'], ['Cardinal', '#c41e3a'], ['Juniper', '#5f8a7a'],
  ['Coffee', '#6f4e37'], ['Bronze', '#b0773a'], ['Copper', '#b8733a'], ['Indigo', '#3f2f9e'],
  ['Violet', '#8a4fd8'], ['Lavender', '#b49ae0'], ['Lilac', '#c8a2c8'], ['Plum', '#8e4585'],
  ['Mauve', '#b784a7'], ['Magenta', '#d81b8a'], ['Fuchsia', '#e0309e'], ['Cerise', '#de3163'],
  ['Maroon', '#7a1e2a'], ['Burgundy', '#800020'], ['Wine', '#722f37'], ['Claret', '#7f1734'],
  ['Cherry', '#d2042d'], ['Raspberry', '#c72c5a'], ['Strawberry', '#fc5a8d'], ['Coral', '#ff7f50'],
  ['Salmon', '#fa8072'], ['Peach', '#ffb38a'], ['Apricot', '#fbb878'], ['Tangerine', '#f28500'],
  ['Amber', '#ffb000'], ['Saffron', '#f4c430'], ['Mustard', '#d4a72c'], ['Lemon', '#f5e14a'],
  ['Canary', '#ffef6b'], ['Butter', '#f5e08a'], ['Cream', '#f6efd6'], ['Ivory', '#f5f0dc'],
  ['Beige', '#d9c8a5'], ['Tan', '#d2b48c'], ['Khaki', '#c3b091'], ['Sand', '#d8c39a'],
  ['Buff', '#dcbf8a'], ['Fawn', '#c8a173'], ['Camel', '#c19a6b'], ['Caramel', '#c6802e'],
  ['Honey', '#e0a030'], ['Bronze', '#b0773a'], ['Ochre', '#c7822a'], ['Sienna', '#a0522d'],
  ['Umber', '#635147'], ['Russet', '#80461b'], ['Rust', '#b7410e'], ['Auburn', '#a52a2a'],
  ['Chestnut', '#954535'], ['Mahogany', '#6b2a1a'], ['Cocoa', '#5c3a21'], ['Chocolate', '#5a3218'],
  ['Mocha', '#7b5a44'], ['Espresso', '#4b3022'], ['Walnut', '#5d432c'], ['Hazel', '#8e7618'],
  ['Cinnamon', '#a85a2a'], ['Ginger', '#c66b1f'], ['Paprika', '#c0391b'], ['Brick', '#a23b2a'],
  ['Terracotta', '#c66b4b'], ['Clay', '#b66a50'], ['Henna', '#a83a20'], ['Vermilion', '#e34234'],
  ['Carmine', '#960018'], ['Garnet', '#8a1c2b'], ['Oxblood', '#4a0000'], ['Blood', '#8a0303'],
  ['Flame', '#e25822'], ['Fire', '#e2421f'], ['Sunset', '#f6894a'], ['Sunflower', '#ffc512'],
  ['Marigold', '#eaa221'], ['Daffodil', '#ffef3a'], ['Dandelion', '#f0d32a'], ['Buttercup', '#f5c71a'],
  ['Banana', '#fbe27a'], ['Citrine', '#e4d00a'], ['Topaz', '#ffc87c'], ['Blond', '#f0dc82'],
  ['Straw', '#e4d96f'], ['Wheat', '#f5deb3'], ['Flax', '#eedc82'], ['Linen', '#faf0e6'],
  ['Pearl', '#eae0c8'], ['Snow', '#fffafa'], ['Frost', '#e1eef4'], ['Ice', '#cfe8f3'],
  ['Chalk', '#ededde'], ['Bone', '#e3dac9'], ['Ash', '#b2beb5'], ['Smoke', '#738276'],
  ['Slate', '#6a7a8a'], ['Steel', '#7b8a99'], ['Iron', '#5a5f66'], ['Pewter', '#8e9294'],
  ['Platinum', '#e5e4e2'], ['Nickel', '#727472'], ['Graphite', '#383838'], ['Charcoal', '#36454f'],
  ['Coal', '#2b2b2b'], ['Onyx', '#1a1a1d'], ['Ebony', '#2b2a24'], ['Jet', '#111111'],
  ['Ink', '#1c2433'], ['Night', '#1a1f3a'], ['Midnight', '#191970'], ['Raven', '#252a33'],
  ['Shadow', '#4a4a52'], ['Storm', '#5a6878'], ['Cloud', '#c7cfd8'], ['Fog', '#d6d9dc'],
  ['Mist', '#c9d3d6'], ['Silver', '#c0c4c8'], ['Gunmetal', '#2a3439'], ['Titanium', '#878681'],
  ['Navy', '#1f2f6e'], ['Cobalt', '#0047ab'], ['Sapphire', '#0f52ba'], ['Azure', '#2a8af0'],
  ['Cerulean', '#2a7ab0'], ['Cyan', '#1fc8e0'], ['Teal', '#138a8a'], ['Turquoise', '#30d5c8'],
  ['Aqua', '#3ad6e8'], ['Aquamarine', '#7fffd4'], ['Sky', '#87ceeb'], ['Ocean', '#1a6a9a'],
  ['Marine', '#1a4a7a'], ['Denim', '#1560bd'], ['Royal', '#4169e1'], ['Periwinkle', '#9fa8ff'],
  ['Cornflower', '#6495ed'], ['Powder', '#b0e0e6'], ['Baby', '#a8d8f0'], ['Ultramarine', '#3f00ff'],
  ['Lapis', '#26619c'], ['Prussian', '#003153'], ['Peacock', '#1a8a8a'], ['Petrol', '#005f6a'],
  ['Spruce', '#2c5a46'], ['Pine', '#2a6a4a'], ['Fir', '#3a5f4a'], ['Cypress', '#4a6a54'],
  ['Cedar', '#7a4a3a'], ['Forest', '#228b22'], ['Hunter', '#355e3b'], ['Jungle', '#29ab87'],
  ['Emerald', '#1f9e5a'], ['Jade', '#00a86b'], ['Malachite', '#0bda51'], ['Viridian', '#40826d'],
  ['Kelly', '#4cbb17'], ['Lime', '#9be33a'], ['Chartreuse', '#b8e01a'], ['Olive', '#808000'],
  ['Moss', '#8a9a5b'], ['Sage', '#9caf88'], ['Mint', '#98e0b0'], ['Pistachio', '#93c572'],
  ['Celadon', '#ace1af'], ['Seafoam', '#93e9be'], ['Fern', '#4f7942'], ['Basil', '#579229'],
  ['Clover', '#3a9a3a'], ['Shamrock', '#009e60'], ['Leaf', '#5a9a3a'], ['Grass', '#5aa02a'],
  ['Apple', '#66b032'], ['Pear', '#d1e231'], ['Avocado', '#568203'], ['Artichoke', '#8f9779'],
  ['Asparagus', '#87a96b'], ['Laurel', '#a9ba9d'], ['Thistle', '#d8bfd8'], ['Orchid', '#da70d6'],
  ['Amethyst', '#9966cc'], ['Heather', '#b7a8c8'], ['Wisteria', '#c9a0dc'], ['Iris', '#5a4fcf'],
  ['Mulberry', '#c54b8c'], ['Grape', '#6f2da8'], ['Eggplant', '#614051'], ['Aubergine', '#3d0734'],
  ['Byzantium', '#702963'], ['Royal', '#4169e1'], ['Regal', '#5a2a8a'], ['Tyrian', '#66023c'],
  ['Puce', '#cc8899'], ['Blush', '#de5d83'], ['Bubblegum', '#ffc1cc'], ['Flamingo', '#fc8eac'],
  ['Carnation', '#ffa6c9'], ['Peony', '#e0699a'], ['Petal', '#f5c2c7'], ['Rouge', '#a94064'],
  ['Berry', '#99154a'], ['Cranberry', '#9f000f'], ['Pomegranate', '#c0392b'], ['Watermelon', '#fc6c85'],
  ['Persimmon', '#ec5800'], ['Pumpkin', '#ff7518'], ['Carrot', '#ed9121'], ['Mango', '#fdbe02'],
  ['Papaya', '#ffefd5'], ['Melon', '#fdbcb4'], ['Cantaloupe', '#ffa62f'], ['Nectarine', '#ff8a4a'],
  ['Tomato', '#ff6347'], ['Pepper', '#d2342a'], ['Chili', '#c21807'], ['Cayenne', '#941100'],
  ['Sangria', '#92000a'], ['Merlot', '#73343a'], ['Bordeaux', '#5c0120'], ['Port', '#6a1a2a'],
  ['Rosewood', '#65000b'], ['Redwood', '#a45a52'], ['Firebrick', '#b22222'], ['Brickred', '#cb4154'],
  ['Cinnabar', '#e44d2e'], ['Lava', '#cf1020'], ['Magma', '#ff4500'], ['Ember', '#d14a1a'],
  ['Phoenix', '#e8622a'], ['Solar', '#f5b12a'], ['Sun', '#ffcc33'], ['Sunny', '#ffd93a'],
  ['Golden', '#ffc300'], ['Brass', '#b5a642'], ['Gilt', '#d4af37'], ['Bronze', '#b0773a'],
  ['Desert', '#c19a6b'], ['Dune', '#c2a878'], ['Taupe', '#8b7d6b'], ['Mushroom', '#bdaca3'],
  ['Putty', '#c8b98a'], ['Oatmeal', '#d9cdb8'], ['Biscuit', '#e5c49a'], ['Toast', '#a0673a'],
  ['Sepia', '#704214'], ['Tawny', '#cd5700'], ['Fallow', '#c19a6b'], ['Bistre', '#3d2b1f'],
  ['Kobicha', '#6b4423'], ['Peru', '#cd853f'], ['Sorrel', '#a5552a'], ['Bay', '#7a3a1a'],
  ['Dun', '#a89070'], ['Palomino', '#e0b874'], ['Grullo', '#a99a86'], ['Roan', '#a0603a'],
  ['Granite', '#676767'], ['Marble', '#e8e6e1'], ['Quartz', '#d9d4d9'], ['Opal', '#a8c3bc'],
  ['Jasper', '#d05340'], ['Agate', '#7a8aa0'], ['Obsidian', '#1b1b22'], ['Tourmaline', '#86a1a9'],
  ['Peridot', '#b4c424'], ['Beryl', '#7fc9b0'], ['Zircon', '#d0e4f0'], ['Diamond', '#b9f2ff'],
  ['Crystal', '#a7d8de'], ['Glacier', '#78b1bf'], ['Arctic', '#d6ecef'], ['Polar', '#e5f2f5'],
  ['Neon', '#ff4fb3'], ['Electric', '#7df9ff'], ['Laser', '#c8f02a'], ['Atomic', '#ff6f1a'],
  ['Cosmic', '#5a3a9a'], ['Nebula', '#7a4ab0'], ['Galaxy', '#2a2a6a'], ['Starlight', '#f0f0d8'],
  ['Moonlight', '#d8dce8'], ['Twilight', '#4e518b'], ['Dusk', '#4e5481'], ['Dawn', '#f3c6a5'],
  ['Aurora', '#6ad9a0'], ['Rainbow', '#e04a8a'], ['Prism', '#9a7aff'], ['Spectrum', '#7a5aff'],
];

const NONE = { name: null };

// Letters that can stand in for each other, the way the show bends spelling
// (CFVY is Coffee: the V is heard as an F, the Y as the final E).
const SOUNDS = {
  C: 'CKS', K: 'KCQ', Q: 'QKC', S: 'SCZ', Z: 'ZS', X: 'XKS',
  F: 'FV', V: 'VFW', W: 'WUV', U: 'UWO',
  Y: 'YIE', I: 'IYE', E: 'EIY', J: 'JG', G: 'GJ',
};
const sounds = (letter) => SOUNDS[letter] ?? letter;

// Score how well `word` spells `letters` in order. Lower is better; null
// means it doesn't fit. The start must match; the rest must appear in order.
// Doubled letters count once.
function fit(word, spelled) {
  const w = word.toUpperCase();
  // A run of the same letter fills one slot (SSSN can be Sun).
  const letters = spelled.filter((l, i) => l !== spelled[i - 1]);
  let cost = (spelled.length - letters.length) * 0.5;
  const match = (letter, at) => {
    const ok = sounds(letter);
    if (!ok.includes(w[at])) return false;
    if (w[at] !== letter) cost += 1.2;
    return true;
  };
  if (!match(letters[0], 0)) return null;
  let pos = 1;
  for (let i = 1; i < letters.length; i++) {
    let at = pos;
    while (at < w.length && !sounds(letters[i]).includes(w[at])) at++;
    if (at >= w.length) return null;
    match(letters[i], at);
    cost += at - pos;
    pos = at + 1;
  }
  // Short words read most like the acronym; trailing letters matter less
  // than letters wedged between the acronym's.
  return cost + (w.length - pos) * 0.6;
}

function permutations(items) {
  if (items.length <= 1) return [items];
  return items.flatMap((item, i) =>
    permutations([...items.slice(0, i), ...items.slice(i + 1)]).map((rest) => [item, ...rest]),
  );
}

// The show's own teams keep their canon names, whatever order they were picked in.
const CANON = {
  RWBY: ['Ruby', '#c0143c'],
  JNPR: ['Juniper', '#5f8a7a'],
  CFVY: ['Coffee', '#6f4e37'],
  SSSN: ['Sun', '#ffcc33'],
};

// letters: one letter per member, in pick order.
// Returns { order, name, hex, partial } where order lists indices into
// letters, or { name: null } when no color comes close.
export function colorFor(letters) {
  const up = letters.map((l) => l.toUpperCase());
  const orders = permutations(up.map((_, i) => i));
  const key = (order) => order.map((i) => up[i]).join('');

  for (const order of orders) {
    const canon = CANON[key(order)];
    if (canon) return { order, name: canon[0], hex: canon[1], partial: false };
  }

  let best = null;
  orders.forEach((order) => {
    const spelled = order.map((i) => up[i]);
    COLORS.forEach(([name, hex], rank) => {
      const score = fit(name, spelled);
      if (score === null) return;
      const total = score + rank * 0.004;
      if (!best || total < best.total) best = { order, name, hex, total, partial: false };
    });
  });
  if (best && best.total <= 7) return best;
  best = null;

  // Nothing uses all four: settle for a color that spells three of them,
  // with the odd letter out at the end.
  orders.forEach((order) => {
    const spelled = order.slice(0, 3).map((i) => up[i]);
    COLORS.forEach(([name, hex], rank) => {
      const score = fit(name, spelled);
      if (score === null) return;
      const total = score + rank * 0.004;
      if (!best || total < best.total) best = { order, name, hex, total, partial: true };
    });
  });
  return best && best.total <= 4 ? best : NONE;
}
