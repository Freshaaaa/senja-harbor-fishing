// The twelve fish of Senja Harbor: where they live, what they love, what they pay.
// layer: 0 surface, 1 mid-water, 2 deep. bait: 0 worm, 1 shrimp, 2 glow lure.
export const SPECIES = [
  { id:'sardine',  name:'Silver Sardine',  layer:0, bait:0, rarity:0, kg:[0.1,0.5],  price:6,   strength:0.25, body:'#c7d8e2', fin:'#7fa3b8', pattern:'stripe', spots:[0,1,2] },
  { id:'mackerel', name:'Blue Mackerel',   layer:0, bait:0, rarity:0, kg:[0.4,1.4],  price:11,  strength:0.4,  body:'#4f8fc9', fin:'#2c5d8f', pattern:'bars',   spots:[0,1,2] },
  { id:'puffer',   name:'Lantern Puffer',  layer:0, bait:1, rarity:1, kg:[0.5,1.8],  price:22,  strength:0.35, body:'#e8c95a', fin:'#b8862e', pattern:'dots',   spots:[0,1] },
  { id:'snapper',  name:'Ember Snapper',   layer:1, bait:1, rarity:1, kg:[1.2,4.5],  price:30,  strength:0.65, body:'#d95f43', fin:'#9c3520', pattern:'plain',  spots:[1,2] },
  { id:'grouper',  name:'Moss Grouper',    layer:2, bait:1, rarity:1, kg:[2.5,9],    price:44,  strength:0.9,  body:'#6d7f4e', fin:'#43512c', pattern:'blotch', spots:[1,2] },
  { id:'tuna',     name:'Swiftfin Tuna',   layer:1, bait:0, rarity:2, kg:[6,22],     price:85,  strength:1.25, body:'#33587e', fin:'#1d3550', pattern:'stripe', spots:[2] },
  { id:'eel',      name:'Glass Eel',       layer:2, bait:2, rarity:2, kg:[0.8,3.2],  price:70,  strength:0.8,  body:'#a8d8c8', fin:'#5e9c86', pattern:'plain',  spots:[1,2], long:true },
  { id:'koi',      name:'Golden Koi',      layer:0, bait:0, rarity:3, kg:[1,3.5],    price:180, strength:0.7,  body:'#f2a541', fin:'#c46a1b', pattern:'blotch', spots:[0] },
  { id:'ray',      name:'Moon Ray',        layer:2, bait:1, rarity:2, kg:[8,30],     price:130, strength:1.4,  body:'#7a7fb8', fin:'#4a4e85', pattern:'dots',   spots:[2], flat:true },
  { id:'squid',    name:'Ink Squid',       layer:1, bait:2, rarity:1, kg:[0.6,2.8],  price:38,  strength:0.55, body:'#b86a9c', fin:'#7e3f66', pattern:'dots',   spots:[1,2], squid:true },
  { id:'marlin',   name:'Crown Marlin',    layer:1, bait:1, rarity:3, kg:[25,80],    price:320, strength:1.9,  body:'#274b8f', fin:'#e8b13c', pattern:'bars',   spots:[2], bill:true },
  { id:'levi',     name:'Old Leviathan',   layer:2, bait:2, rarity:4, kg:[60,160],   price:900, strength:2.6,  body:'#2e4a4a', fin:'#d8c95a', pattern:'blotch', spots:[2], long:true },
];
export const RARITY = ['Common','Uncommon','Rare','Epic','Legendary'];
export const RARITY_COLOR = ['#b8c8d4','#7fd08a','#5ab8e8','#c88ae8','#f2c541'];
export const BAITS = [
  { name:'Earthworm', short:'WORM' },
  { name:'River Shrimp', short:'SHRIMP' },
  { name:'Glow Lure', short:'GLOW' },
];
export const SPOTS = [
  { name:'Old Pier', desc:'calm shallows' },
  { name:'Coral Reef', desc:'snapper country' },
  { name:'Deep Channel', desc:'big shadows' },
];
export const WEATHERS = [
  { name:'Clear Dusk', bite:1.0, desc:'fish feed at the surface' },
  { name:'Warm Rain', bite:1.35, desc:'rain wakes the whole harbor' },
  { name:'Sea Wind', bite:0.8, desc:'casts drift, fish sulk deep' },
  { name:'Harbor Fog', bite:1.15, desc:'glow lures shine through fog' },
];
export const UPGRADES = [
  { id:'rod',    name:'Bamboo Rod+',   desc:'+cast power, gentler tension', base:60 },
  { id:'line',   name:'Silk Line+',    desc:'line survives harder runs',    base:55 },
  { id:'reel',   name:'Brass Reel+',   desc:'reel fish in faster',          base:65 },
  { id:'creel',  name:'Big Creel+',    desc:'+4 fish per day',              base:50 },
  { id:'bait',   name:'Bait Box+',     desc:'unlock shrimp, then glow lure',base:45 },
  { id:'lamp',   name:'Harbor Lamp+',  desc:'bites come sooner, all day',   base:70 },
];
export function fishValue(sp, kg) { return Math.round(sp.price * (0.6 + kg / sp.kg[1])); }
