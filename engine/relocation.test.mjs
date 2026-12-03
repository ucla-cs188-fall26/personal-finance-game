import test from 'node:test';
import assert from 'node:assert/strict';
import { newGame } from './state.mjs';
import { monthlyFinances, paycheck } from './finance.mjs';
import { relocationOffers, acceptRelocation } from './relocation.mjs';
import { advanceMonth, advanceYear, resolveChoice } from './tick.mjs';
const employee=()=>({...newGame(1),month:26,phase:'yearly',cash:100000,savings:400000,income:{monthly:300000,gross:360000},flags:{fullTimeJob:true,graduated:true,budgetReviewed:true,cashflowReviewed:true,retirementReviewed:true,paystubReviewed:true}});

test('relocation offers disclose costs, taxes, rent, and realistic opportunity tradeoffs',()=>{
 const s=employee(),before=structuredClone(s),offers=relocationOffers(s);
 assert.deepEqual(offers.map(o=>o.id),['NV','TX']);
 assert.ok(offers.every(o=>o.gross>s.income.gross&&o.cost>0&&o.stateTax===0&&o.sdi===0));
 assert.ok(offers.every(o=>o.rentGap>0));assert.deepEqual(s,before);
});
test('accepting a move debits overhead once, updates location/job/budget, then taxes next payroll',()=>{
 const s=employee(),before=structuredClone(s),r=acceptRelocation(s,'NV');
 assert.equal(r.state.location,'NV');assert.equal(r.state.cash,0);assert.equal(r.state.savings,280000);
 assert.equal(r.state.income.gross,440000);assert.equal(r.state.budget.rent,120000);
 assert.equal(r.state.expenses.monthly,r.state.budget.rent+r.state.budget.food+r.state.budget.transport);
 assert.equal(s.cash+s.savings-r.state.cash-r.state.savings,220000);
 const next=monthlyFinances(r.state).state;assert.equal(next.lastMonth.stub.stateTax,0);assert.ok(next.lastMonth.stub.federal>0);
 assert.deepEqual(s,before);
});
test('unaffordable offers are disabled and staying does not change cash, job, or state',()=>{
 let s={...employee(),cash:100,savings:0};
 assert.ok(relocationOffers(s).every(o=>!o.affordable));assert.throws(()=>acceptRelocation(s,'TX'));
 s=advanceMonth(s).state;assert.equal(s.pending.topic,'relocation');
 const disabled=s.pending.options.findIndex(o=>o.disabled);assert.equal(resolveChoice(s,disabled).state,s);
 // Check the choice event and that a stay retains California for the processed payroll.
 const r=resolveChoice(s,s.pending.options.findIndex(o=>o.id==='stay'));
 assert.equal(r.state.location,'CA');assert.equal(r.state.income.gross,360000);assert.equal(r.state.lastMonth.stub.state,'CA');
});
test('relocation integrates into monthly progression before bills and survives reload',()=>{
 const s=advanceMonth(employee()).state;assert.equal(s.pending.topic,'relocation');
 const i=s.pending.options.findIndex(o=>o.id==='move-TX');
 assert.deepEqual(resolveChoice(s,i),resolveChoice(JSON.parse(JSON.stringify(s)),i));
 const r=resolveChoice(s,i);assert.equal(r.state.location,'TX');assert.equal(r.events.filter(e=>e.type==='relocation').length,1);
 assert.equal(r.state.lastMonth.stub.state,'TX');assert.equal(r.state.lastMonth.stub.stateTax,0);
 assert.ok(r.events.some(e=>e.type==='rent_paid'));
});
test('returning to California restores California deductions',()=>{
 const nv=acceptRelocation(employee(),'NV').state;
 const ca=acceptRelocation({...nv,cash:500000},'CA').state;
 assert.equal(ca.location,'CA');assert.ok(paycheck(ca).sdi>0);assert.ok(paycheck(ca).stateTax>0);
});

test('annual mode can revisit offers after a previous stay',()=>{
 let s={...employee(),month:48,flags:{...employee().flags,relocationReviewed:true},lastRelocationOfferMonth:36};
 const {state:next}=advanceYear(s);
 assert.equal(next.pending.topic,'relocation');
});
