// The team roster: the single source of truth for the select screen.
//
// Adding a team means adding one entry here (and its art, when there is some).
// Members are listed in acronym order; each tile shows its member's letter of
// the acronym in the display font. A member without a cutout is a placeholder:
// leave out `cutout` and it shows as a "?" tile in its accent color.
//
// Team fields
//   id        short lowercase id, used in file names
//   acronym   the four letters shown on the wheel
//   spoken    how the name is said ("Juniper")
//   colors    team palette, used for the wheel card and the default particles
//   music     optional track to play when the team is picked
//   face      [x, y, width] of the face in the 540px-wide cutout, used to
//             center the small player-slot portraits
//   effect    optional particle effect ({ kind, colors }); defaults to
//             motes in the team colors
//   members   four members
//
// Member fields
//   id        short lowercase id, used in file names
//   name      full name
//   color       accent color for the tile background, glow and stripe
//   cutout      optional transparent WebP/PNG of the character (no letter, no
//               background); shown black as a silhouette until selected
//   frame       optional framing for art not made for a tall tile:
//               { x, y } is the focus point in percent (default 50, 0) and
//               scale zooms in around it (default 1)
//   aiGenerated optional; true when the cutout is AI-generated, which labels
//               the tile as such
//   voice       optional voice line played on pick

export const teams = [
  {
    id: 'rwby',
    acronym: 'RWBY',
    spoken: 'Ruby',
    colors: ['#d11a2a', '#f2f2f2', '#2b2b2b', '#f5c518'],
    effect: { kind: 'petals', colors: ['#d11a2a', '#ff6b7a', '#9e0f1c', '#ffd1d6'] },
    members: [
      { id: 'ruby', name: 'Ruby Rose', color: '#ff2a2a', cutout: 'img/cutouts/ruby.webp', face: [275, 265, 120], voice: 'audio/ruby.m4a' },
      { id: 'weiss', name: 'Weiss Schnee', color: '#9fc4ff', cutout: 'img/cutouts/weiss.webp', face: [265, 210, 144], voice: 'audio/weiss.m4a' },
      { id: 'blake', name: 'Blake Belladonna', color: '#8a7aa8', cutout: 'img/cutouts/blake.webp', face: [318, 318, 132], voice: 'audio/blake.m4a' },
      { id: 'yang', name: 'Yang Xiao Long', color: '#ffd500', cutout: 'img/cutouts/yang.webp', face: [260, 235, 144], voice: 'audio/yang.m4a' },
    ],
  },
  {
    id: 'jnpr',
    acronym: 'JNPR',
    spoken: 'Juniper',
    colors: ['#e8c766', '#e8679a', '#c8582a', '#3f9a62'],
    members: [
      { id: 'jaune', name: 'Jaune Arc', color: '#e8c766', cutout: 'img/cutouts/jaune.webp', face: [295, 150, 110], frame: { x: 45, y: 2, scale: 1.35 } },
      { id: 'nora', name: 'Nora Valkyrie', color: '#e8679a', cutout: 'img/cutouts/nora.webp', face: [318, 82, 72], frame: { x: 50, y: 0, scale: 1.6 } },
      { id: 'pyrrha', name: 'Pyrrha Nikos', color: '#d4622c', cutout: 'img/cutouts/pyrrha.webp', face: [318, 115, 100], frame: { x: 55, y: 2, scale: 1.22 } },
      { id: 'ren', name: 'Lie Ren', color: '#3f9a62', cutout: 'img/cutouts/ren.webp', face: [160, 155, 95], frame: { x: 25, y: 2, scale: 1.25 } },
    ],
  },
  {
    id: 'strq',
    acronym: 'STRQ',
    spoken: 'Stark',
    colors: ['#f4f4f4', '#e0a030', '#a0182a', '#7d8590'],
    members: [
      { id: 'summer', name: 'Summer Rose', color: '#f4f4f4', cutout: 'img/cutouts/summer.webp', face: [265, 125, 95], frame: { x: 45, y: 2, scale: 1.25 } },
      { id: 'taiyang', name: 'Taiyang Xiao Long', color: '#e0a030', cutout: 'img/cutouts/taiyang.webp', face: [222, 140, 105], frame: { x: 40, y: 1, scale: 1.7 } },
      { id: 'raven', name: 'Raven Branwen', color: '#c0182f', cutout: 'img/cutouts/raven.webp', face: [150, 112, 100], frame: { x: 40, y: 1, scale: 1.8 } },
      { id: 'qrow', name: 'Qrow Branwen', color: '#9aa3ad', cutout: 'img/cutouts/qrow.webp', face: [245, 115, 108], frame: { x: 48, y: 1, scale: 1.5 } },
    ],
  },
  {
    id: 'cfvy',
    acronym: 'CFVY',
    spoken: 'Coffee',
    colors: ['#7a5340', '#b7482c', '#c9a46a', '#56794f'],
    members: [
      { id: 'coco', name: 'Coco Adel', color: '#9a6a50', cutout: 'img/cutouts/coco.webp', face: [235, 165, 100], frame: { x: 42, y: 2, scale: 1.22 } },
      { id: 'fox', name: 'Fox Alistair', color: '#c4522f', cutout: 'img/cutouts/fox.webp', face: [266, 102, 90], frame: { y: 2, scale: 1.32 } },
      { id: 'velvet', name: 'Velvet Scarlatina', color: '#c9a46a', cutout: 'img/cutouts/velvet.webp', face: [265, 265, 132] },
      { id: 'yatsuhashi', name: 'Yatsuhashi Daichi', color: '#5f8a57', cutout: 'img/cutouts/yatsuhashi.webp', face: [230, 95, 85], frame: { x: 55, y: 2, scale: 1.2 } },
    ],
  },
  {
    id: 'sssn',
    acronym: 'SSSN',
    spoken: 'Sun',
    colors: ['#e5b22c', '#c0303a', '#6b8e3a', '#3a7bd5'],
    members: [
      { id: 'sun', name: 'Sun Wukong', color: '#e5b22c', cutout: 'img/cutouts/sun.webp', face: [240, 175, 120], frame: { x: 50, y: 2, scale: 1.15 } },
      { id: 'scarlet', name: 'Scarlet David', color: '#c8323d', cutout: 'img/cutouts/scarlet.webp', face: [195, 125, 85], frame: { x: 40, y: 2, scale: 1.2 } },
      { id: 'sage', name: 'Sage Ayana', color: '#78a040', cutout: 'img/cutouts/sage.webp', face: [272, 120, 108], frame: { x: 50, y: 2, scale: 1.4 } },
      { id: 'neptune', name: 'Neptune Vasilias', color: '#3a8ae5', cutout: 'img/cutouts/neptune.webp', face: [300, 180, 160], frame: { x: 45, y: 4, scale: 1.02 } },
    ],
  },
  {
    id: 'fnki',
    acronym: 'FNKI',
    spoken: 'Funky',
    colors: ['#4a4a5a', '#ff4fb3', '#3ad6e8', '#f5e14a'],
    members: [
      { id: 'flynt', name: 'Flynt Coal', color: '#8c8ca0', cutout: 'img/cutouts/flynt.webp', face: [225, 190, 110], frame: { x: 40, y: 1, scale: 1.2 } },
      { id: 'neon', name: 'Neon Katt', color: '#ff4fb3', cutout: 'img/cutouts/neon.webp', face: [305, 255, 165], frame: { x: 58, y: 4 } },
      { id: 'kobalt', name: 'Kobalt', color: '#3ad6e8', cutout: 'img/cutouts/kobalt.webp', face: [348, 78, 85], frame: { x: 62, y: 1, scale: 1.7 } },
      { id: 'ivori', name: 'Ivori', color: '#f5e14a', cutout: 'img/cutouts/ivori.webp', face: [230, 175, 120], frame: { x: 50, y: 2 } },
    ],
  },
];


export const hasCutout = (member) => Boolean(member.cutout);

export const effectFor = (team) =>
  team.effect ?? { kind: 'motes', colors: team.colors };
