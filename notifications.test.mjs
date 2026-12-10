import test from 'node:test';
import assert from 'node:assert/strict';
import { accountUpdates,renderAccountUpdates } from './notifications.mjs';
import { monthlyFinances } from './engine/finance.mjs';
import { newGame } from './engine/state.mjs';
test('monthly notifications distinguish paid rent, partial rent, paycheck deposits, and tax deductions',()=>{
 const s=newGame(1),normal=accountUpdates(monthlyFinances(s).events);
 assert.equal(normal.filter(n=>n.title==='Payday!').length,2);assert.ok(normal.some(n=>n.title==='Rent paid'));
 assert.ok(normal.some(n=>n.detail.includes('taxes withheld')));
 const short=accountUpdates(monthlyFinances({...s,cash:10000}).events).find(n=>n.title==='Rent shortfall');
 assert.ok(short.detail.includes('$100 paid'));assert.ok(short.detail.includes('$350 still owed'));assert.equal(short.tone,'warning');
});
test('yearly notifications aggregate amounts instead of flooding the dialog',()=>{
 const events=Array.from({length:12},(_,month)=>[{type:'payday',month,amount:10000,taxes:1000},{type:'rent_paid',month,amount:5000,shortfall:0}]).flat();
 const n=accountUpdates(events);assert.equal(n.length,2);assert.equal(n[0].title,'12 paychecks deposited');assert.match(n[0].detail,/\$1,200/);assert.match(n[0].detail,/\$120 taxes withheld/);
});
test('notifications render accessible text and escape event labels',()=>{
 const html=renderAccountUpdates(accountUpdates([{type:'bill_payment',label:'<script>bad</script>',amount:100,shortfall:0}]));
 assert.match(html,/role="status"/);assert.ok(!html.includes('<script>'));assert.ok(html.includes('&lt;script&gt;'));assert.equal(renderAccountUpdates([]),'');
});
