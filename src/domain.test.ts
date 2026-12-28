import assert from 'node:assert/strict';
import test from 'node:test';
import { daysUntil, expiryLabel, groupFor, makeDemoFoods, matchRecipes, toggleMulti } from './domain.ts';
test('expiry uses calendar days, not elapsed hours',()=>assert.equal(daysUntil('2027-01-01',new Date('2026-12-31T23:59:00')),1));
test('past date and use today labels',()=>{assert.equal(expiryLabel(-1),'Past date');assert.equal(expiryLabel(0),'Use today');});
test('group boundaries',()=>{assert.equal(groupFor(1).key,'d1');assert.equal(groupFor(2).key,'d3');assert.equal(groupFor(6).key,'d6');assert.equal(groupFor(7).key,'w2');assert.equal(groupFor(15).key,'w3');});
test('demo food dates relative to visit',()=>assert.equal(daysUntil(makeDemoFoods(new Date('2026-12-28'))[0].expiry,new Date('2026-12-28')),1));
test('recipe matches available food and filters by name',()=>{const foods=makeDemoFoods();assert.ok(matchRecipes(foods,'all','Spinach').every(r=>r.uses.includes('Spinach')));});
test('diet None exclusive',()=>assert.deepEqual(toggleMulti(['None'],'Peanuts','None'),['Peanuts']));