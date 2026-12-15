// The twelve sunlit places Biscuit the cat keeps muddling. Every scene is a
// palette, a backdrop style and a pool of props; the pair generator in pair.js
// deals the props onto shelves, stalls and rows, then lets Biscuit change a
// handful of them in the right-hand picture. 12 scenes x 30 seeds = 360 pairs.

export const SCENES = [
  { id: 'bakery', name: 'Sunbeam Bakery', backdrop: 'shelves',
    sky: ['#ffe9b8', '#ffd08a'], wall: '#f7c873', ground: '#b96a32', trim: '#8a3b12',
    props: ['cake', 'cupcake', 'jar', 'bread', 'teapot', 'cup', 'clock', 'plant', 'cat', 'lantern', 'candy', 'star'] },
  { id: 'harbor', name: 'Pebble Harbor', backdrop: 'waves',
    sky: ['#bfeaff', '#7fd4f2'], wall: '#3fa7c4', ground: '#1d6f8e', trim: '#0d4a63',
    props: ['boat', 'fish', 'shell', 'lantern', 'star', 'cup', 'hat', 'bird', 'jar', 'flag', 'cat', 'flower'] },
  { id: 'garden', name: 'Marigold Garden', backdrop: 'hills',
    sky: ['#d8f7c0', '#9fe870'], wall: '#5dbb4a', ground: '#2e7d32', trim: '#1b4d1e',
    props: ['flower', 'mushroom', 'bird', 'bee', 'plant', 'hat', 'jar', 'cat', 'star', 'lantern', 'cup', 'balloon'] },
  { id: 'toyshop', name: 'Tumble Toy Shop', backdrop: 'shelves',
    sky: ['#ffe3f1', '#ffb3d9'], wall: '#f28bb4', ground: '#a63d6e', trim: '#6e2147',
    props: ['balloon', 'star', 'rocket', 'hat', 'candy', 'clock', 'cat', 'fish', 'flower', 'jar', 'cupcake', 'flag'] },
  { id: 'market', name: 'Lantern Night Market', backdrop: 'awnings',
    sky: ['#5b3a8e', '#2e1a5e'], wall: '#7a4fa3', ground: '#3c2566', trim: '#ffd166',
    props: ['lantern', 'jar', 'candy', 'star', 'teapot', 'cup', 'flag', 'cat', 'flower', 'cake', 'hat', 'fish'] },
  { id: 'library', name: 'Owl Library', backdrop: 'shelves',
    sky: ['#f3e2c7', '#e0bd8f'], wall: '#b98a56', ground: '#6e4520', trim: '#452a10',
    props: ['book', 'clock', 'lantern', 'jar', 'plant', 'cat', 'star', 'cup', 'key', 'hat', 'candle', 'bird'] },
  { id: 'farm', name: 'Clover Farm', backdrop: 'hills',
    sky: ['#fff3b0', '#ffd93d'], wall: '#8ac926', ground: '#4c956c', trim: '#2c6e49',
    props: ['flower', 'mushroom', 'bird', 'bee', 'bread', 'jar', 'cat', 'hat', 'plant', 'star', 'balloon', 'cup'] },
  { id: 'beach', name: 'Shell Beach', backdrop: 'waves',
    sky: ['#caf0f8', '#90e0ef'], wall: '#48cae4', ground: '#f4d58d', trim: '#0077b6',
    props: ['shell', 'fish', 'boat', 'star', 'hat', 'balloon', 'cat', 'flower', 'cup', 'flag', 'bird', 'candy'] },
  { id: 'station', name: 'Clockwork Station', backdrop: 'arches',
    sky: ['#e8e3d9', '#c9bda6'], wall: '#8d99ae', ground: '#4a4e69', trim: '#22223b',
    props: ['clock', 'key', 'jar', 'hat', 'lantern', 'flag', 'cat', 'book', 'cup', 'star', 'rocket', 'plant'] },
  { id: 'candylab', name: 'Candy Laboratory', backdrop: 'shelves',
    sky: ['#e0fbfc', '#a8dadc'], wall: '#7fc8bc', ground: '#2a7f76', trim: '#14524c',
    props: ['candy', 'jar', 'cupcake', 'star', 'rocket', 'clock', 'cat', 'fish', 'flower', 'teapot', 'balloon', 'key'] },
  { id: 'aquarium', name: 'Bubble Aquarium', backdrop: 'waves',
    sky: ['#a9d6e5', '#468faf'], wall: '#2a6f97', ground: '#123c5c', trim: '#d9f4ff',
    props: ['fish', 'shell', 'star', 'boat', 'flower', 'cat', 'jar', 'lantern', 'bird', 'hat', 'candy', 'cup'] },
  { id: 'winter', name: 'Winter Fair', backdrop: 'awnings',
    sky: ['#eaf6ff', '#b8dcff'], wall: '#7fb2e0', ground: '#eef7ff', trim: '#c0392b',
    props: ['snowman', 'lantern', 'star', 'candy', 'hat', 'cup', 'cat', 'tree', 'candle', 'jar', 'flag', 'cake'] },
];

export const SEEDS_PER_SCENE = 30;
export const TOTAL_PAIRS = SCENES.length * SEEDS_PER_SCENE; // 360 seeded twin pairs
export const LEVELS = 36; // 12 scenes, three rounds of rising difficulty

export function sceneForLevel(level) {
  return SCENES[(level - 1) % SCENES.length];
}
export function roundForLevel(level) {
  return Math.floor((level - 1) / SCENES.length) + 1; // 1, 2 or 3
}
