export type Screen = 'onboarding' | 'products' | 'scanner' | 'notifications' | 'profile';
export type Audience = 'all' | 'kids';
export type Sheet = null | 'recipes' | 'item' | 'barcode-result' | 'produce-result' | 'add-item';
export interface Food { id: string; name: string; expiry: string; used?: boolean; qty?:number; plan?:string; preserved?:boolean; }
export interface Profile { name: string; adults: number; kids: number[]; diet: string[]; allergies: string[]; cookTime: string; shop: string; skill: string; goals: string[]; onboarded: boolean; reminder: boolean; }
export interface Recipe { kind?:"Quick bite"|"Snack"|"Side dish"|"Meal"; source?:string; portion?:number; pantry?:string; optional?:string; cold?:boolean; name: string; time: number; uses: string[]; kcal: number; protein: number; highlight: string; note: string; treat?: boolean; }
export interface ExpiryGroup { key: string; max: number; label: string; emoji: string; }
export const GROUPS: ExpiryGroup[] = [
  { key: 'd1', max: 1, label: 'Check today or tomorrow', emoji: '😱' },
  { key: 'd3', max: 3, label: 'Expires in 2–3 days', emoji: '😰' },
  { key: 'd6', max: 6, label: 'Expires in 4–6 days', emoji: '😬' },
  { key: 'w2', max: 14, label: 'Expires in 1–2 weeks', emoji: '🙂' },
  { key: 'w3', max: Infinity, label: 'More than 2 weeks away', emoji: '🤩' },
];
export const DIETS = ['No restrictions', 'Vegetarian', 'Vegan', 'Pescatarian', 'Flexitarian', 'Halal', 'Kosher', 'Low sugar', 'Low salt'];
export const ALLERGIES = ['None', 'Peanuts', 'Tree nuts', 'Milk / lactose', 'Eggs', 'Gluten', 'Soy', 'Fish', 'Shellfish', 'Sesame'];
export const GOALS = [
  ['Eat healthier', 'More veggies, fewer processed foods'],
  ['Waste less food', 'Use what you buy before it expires'],
  ['Save money', 'Cook with what you have, buy less'],
  ['More protein', 'For training or growing kids'],
  ['Balanced meals for kids', 'Picky-eater friendly, right portions'],
  ['Quick weeknight meals', 'Dinner on the table in under 30 minutes'],
  ['Lose weight', 'Lighter recipes and portion guidance'],
] as const;
export const DEFAULT_PROFILE: Profile = { name:'Lena', adults:2, kids:[4,9], diet:['Vegetarian'], allergies:['Tree nuts'], cookTime:'30 min', shop:'Once a week', skill:'Home cook', goals:['Eat healthier','Waste less food'], onboarded:false, reminder:true };
export const toISO = (dayOffset: number, now = new Date()): string => { const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + dayOffset); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
export function makeDemoFoods(now=new Date()): Food[] { return [
  ['Milk',1],['Spinach',2],['Tomatoes',3],['Chocolate pudding',4],['Greek yogurt',5],['Cheese',8],['Eggs',12],['Potatoes',16],['Frozen pizza',20]
].map(([name,days],i)=>({id:`demo-${i+1}`,name:String(name),expiry:toISO(Number(days),now)})); }
export function daysUntil(iso:string, now=new Date()):number { const [y,m,d]=iso.split('-').map(Number); const target=Date.UTC(y,m-1,d); const today=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()); return Math.round((target-today)/86400000); }
export function groupFor(days:number):ExpiryGroup { return GROUPS.find(g=>days<=g.max) ?? GROUPS[GROUPS.length-1]; }
export function expiryLabel(days:number):string { if(days<0)return 'Past date'; if(days===0)return 'Use today'; if(days===1)return '~1 day left'; if(days<7)return `~${days} days left`; if(days<=10)return '~1 week left'; if(days<=17)return '~2 weeks left'; return days<=24?'~3 weeks left':days+' days left'; }
export const RECIPES:Record<Audience,Recipe[]>={
  all:[
    {name:'Spinach & tomato shakshuka',time:25,uses:['Tomatoes','Spinach','Eggs'],kcal:380,protein:21,highlight:'2 of 5 a day',note:'One pan, uses the softest tomatoes'},
    {name:'Creamy spinach pasta',time:20,uses:['Milk','Spinach','Cheese','Pasta'],kcal:520,protein:22,highlight:'High iron',note:'Milk-based sauce, no cream needed'},
    {name:'Tomato soup & cheese toast',time:30,uses:['Milk','Tomatoes','Cheese','Bread'],kcal:410,protein:17,highlight:'Vitamin C',note:'Freezes well for later'},
    {name:'Yogurt flatbread & tomato salad',time:25,uses:['Greek yogurt','Tomatoes','Spinach','Flour'],kcal:450,protein:16,highlight:'2 of 5 a day',note:'No yeast, ready fast'},
    {name:'Marshmallow hot chocolate ☕',time:10,uses:['Milk','Chocolate pudding','Marshmallows'],kcal:380,protein:9,highlight:'Cosy mode',note:'Extra marshmallows, obviously',treat:true},
    {name:'Movie-night cheesy fries 🍟',time:30,uses:['Potatoes','Cheese'],kcal:610,protein:18,highlight:'Sharing size',note:'Oven-baked, crispy and gooey',treat:true},
    {name:'Veggie-loaded pizza night 🍕',time:15,uses:['Frozen pizza','Spinach','Tomatoes'],kcal:560,protein:20,highlight:'Treat upgrade',note:'Fun food, levelled up with greens',treat:true}
  ],
  kids:[
    {name:'Green pancakes',time:20,uses:['Milk','Spinach','Eggs','Flour'],kcal:290,protein:12,highlight:'Iron + calcium',note:'Soft and mild, spinach blended in'},
    {name:'Hidden-veg tomato pasta',time:20,uses:['Tomatoes','Spinach','Cheese','Pasta'],kcal:340,protein:14,highlight:'1 of 5 a day',note:'Blend the sauce smooth for picky eaters'},
    {name:'Cheesy egg muffins',time:25,uses:['Eggs','Spinach','Cheese','Milk'],kcal:180,protein:11,highlight:'Lunchbox-friendly',note:'Bake until fully cooked'},
    {name:'Potato wedges & yogurt dip',time:35,uses:['Potatoes','Greek yogurt'],kcal:260,protein:8,highlight:'Fibre',note:'Finger food, no spice'},
    {name:'Pudding swirl cups 🍫',cold:true,time:5,uses:['Chocolate pudding','Greek yogurt'],kcal:150,protein:7,highlight:'Dessert with protein',note:'Kids swirl it themselves',treat:true}
  ]
};
export const FUN:Record<string,[string,string]>={
 'Marshmallow hot chocolate ☕':['Blanket + mug = perfect evening ☁️','Use milk in a cosy drink to reduce waste ♻️'],
 'Movie-night cheesy fries 🍟':['Movie night mode: on 🎬 Grab the blanket.','Add carrot sticks to the dip for a power-up 🥕'],
 'Veggie-loaded pizza night 🍕':['Pizza party! 🍕 Everyone picks a topping.','Add spinach and tomatoes for a veggie boost 🥬'],
 'Pudding swirl cups 🍫':['Dessert time! Swirl your own cup 🌀','Top with berries for a bonus point 🍓']
};
export const FOOD_DETAILS:Record<string,{lasting:string;tip:string;nutrition:string}>={
 Milk:{lasting:'5–7 days once opened, in the fridge',tip:'If within recommended storage guidance, use milk in pancakes or sauce, or freeze for baking.',nutrition:'Sample only: 64 kcal · 3.4 g protein per 100 ml'},
 Spinach:{lasting:'3–5 days after opening the bag',tip:'Use spinach in pasta or cooked eggs. Freeze suitable portions promptly.',nutrition:'Sample only: 23 kcal · 2.9 g protein per 100 g'},
 Tomatoes:{lasting:'5–7 days at room temperature',tip:'Use tomatoes in a quick sauce or shakshuka.',nutrition:'Sample only: 18 kcal · vitamin C per 100 g'},
 Cheese:{lasting:'Varies widely with type, packaging and storage',tip:'Grate cheese and freeze in portions when appropriate.',nutrition:'Sample only: 402 kcal · 25 g protein per 100 g'},
 Eggs:{lasting:'Follow the pack date and local storage guidance',tip:'Use eggs in an omelette or baking.',nutrition:'Sample only: 143 kcal · 13 g protein per 100 g'},
 'Greek yogurt':{lasting:'Check package guidance once opened',tip:'Use yogurt for dips or flatbread.',nutrition:'Sample only: 97 kcal · 9 g protein per 100 g'},
 Potatoes:{lasting:'Varies with storage conditions',tip:'Store in a cool, dark place and make wedges or rösti.',nutrition:'Sample only: 77 kcal per 100 g'},
 'Chocolate pudding':{lasting:'Follow the product label',tip:'Layer with yogurt for a playful dessert.',nutrition:'Sample only: 118 kcal per 100 g'},
 'Frozen pizza':{lasting:'Follow the product label',tip:'Add spinach and tomatoes as a topping.',nutrition:'Sample only: 250 kcal per 100 g'}
};
export function matchRecipes(foods:Food[],audience:Audience,forName?:string):Recipe[]{const names=new Set(foods.filter(f=>!f.used).map(f=>f.name.toLowerCase()));return RECIPES[audience].filter(r=>!forName||r.uses.some(u=>u.toLowerCase()===forName.toLowerCase())).map(r=>({recipe:r,count:r.uses.filter(u=>names.has(u.toLowerCase())).length})).sort((a,b)=>b.count-a.count).map(x=>x.recipe);}
export function toggleMulti(current:string[], value:string, emptyLabel:string):string[]{ if(value===emptyLabel)return [emptyLabel];const next=current.includes(value)?current.filter(x=>x!==value):[...current.filter(x=>x!==emptyLabel),value];return next.length?next:[emptyLabel]; }