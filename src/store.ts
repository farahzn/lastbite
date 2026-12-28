import { DEFAULT_PROFILE, makeDemoFoods } from './domain';
import type { Food, Profile } from './domain';
const KEY='lastbite-demo-v1';
export type Persisted={profile:Profile;foods:Food[];saved:number;streak:number};
export function load():Persisted {try{const raw=localStorage.getItem(KEY);if(raw){const state=JSON.parse(raw) as Persisted;if(state.profile&&Array.isArray(state.foods))return state;}}catch{/* browser storage unavailable */}return {profile:{...DEFAULT_PROFILE},foods:makeDemoFoods(),saved:12,streak:5};}
export function save(value:Persisted):void {try{localStorage.setItem(KEY,JSON.stringify(value));}catch{/* demo continues without storage */}}
export function clear():void {try{localStorage.removeItem(KEY);}catch{/* ignore */}}