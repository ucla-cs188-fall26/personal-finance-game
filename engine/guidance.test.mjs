import test from 'node:test';
import assert from 'node:assert/strict';
import { newGame } from './state.mjs';
import { advanceMonth, advanceYear, resolveChoice } from './tick.mjs';
import { monthlyGuidance, careerGuidance } from './guidance.mjs';
const choose = (s,id,data) => resolveChoice(s,s.pending.options.findIndex(o=>o.id===id),data);
const finishMonth = s => {let guard=0;while(s.pending&&guard++<20)s=resolveChoice(s,s.pending.options.findIndex(o=>!o.disabled)).state;assert.ok(guard<20);return s;};

test('month button opens budget inputs before any paycheck, bill, or card charge',()=>{
 const s=newGame(1), next=advanceMonth(s);
 assert.equal(next.state.pending.eventId,'guide_budget');assert.equal(next.state.cash,s.cash);assert.equal(next.state.card.balance,0);assert.equal(next.events.length,0);
 const values={...s.budget,save:2500,discretionary:6000};
 const result=choose(next.state,'edit-budget',values);
 assert.equal(result.state.budget.save,2500);assert.equal(result.state.spending.monthly,6000);
 assert.equal(result.state.lastMonth.saved,2500);assert.equal(result.state.pending.eventId,'laptop');
 assert.equal(result.events.filter(e=>e.type==='payday').length,2);
});
test('the first twelve monthly moves each contain a non-card decision',()=>{
 let s=newGame(42);const topics=[];
 for(let month=0;month<12;month++){
  s=advanceMonth(s).state;assert.equal(s.pending.kind,'planning');topics.push(s.pending.topic);
  s=finishMonth(s);assert.equal(s.month,month+1);
 }
 for(const topic of ['budget','cashflow','insurance','wellbeing','savings','compare','housing','practice','work'])assert.ok(topics.includes(topic),topic);
});
test('cash-flow choice can cover rent from savings before bills run',()=>{
 let s={...newGame(1,'independent'),cash:50000,savings:30000,month:1,flags:{budgetReviewed:true}};
 s=advanceMonth(s).state;assert.equal(s.pending.topic,'cashflow');
 const r=choose(s,'withdraw').state;
 assert.equal(r.lastMonth.calendar[0].paid,65000);assert.equal(r.lastMonth.shortfall,0);assert.equal(r.savings,15000);
});
test('insurance decision changes the current cycle before premium is charged',()=>{
 let s={...newGame(1),month:2,flags:{budgetReviewed:true,cashflowReviewed:true}};
 s=advanceMonth(s).state;assert.equal(s.pending.topic,'insurance');
 const next=choose(s,'insure').state;
 assert.equal(next.budget.insurance,true);assert.equal(next.lastMonth.calendar.find(r=>r.day===14).amount,-33500);
});
test('first job leads directly to retirement and paycheck decisions before payment',()=>{
 let s={...newGame(42,'independent'),month:24,phase:'yearly',flags:{budgetReviewed:true,cashflowReviewed:true}};
 s=finishPlanning(advanceMonth(s).state);
 assert.equal(s.pending.eventId,'graduation');
 s=choose(s,'accept').state;assert.equal(s.pending.topic,'retirement');
 s=choose(s,'retire-4').state;assert.equal(s.budget.contribution,4);assert.equal(s.pending.topic,'paystub');
 s=choose(s,'net').state;assert.equal(s.pending.topic,'loan');
 s=choose(s,'loan-125').state;assert.equal(s.loan.payment,12500);assert.equal(s.pending.kind,'payment');
 s=finishMonth(s);assert.equal(s.month,25);
 s=finishMonth(advanceMonth(s).state);assert.ok(s.retirement.matched>0);assert.equal(s.card.monthsOpen,2);
});
function finishPlanning(s){let guard=0;while(s.pending.kind==='planning'&&guard++<10)s=resolveChoice(s,s.pending.options.findIndex(o=>!o.disabled)).state;return s;}
test('invalid custom budgets cannot advance, mutate input, or partially charge moving costs',()=>{
 const s=advanceMonth(newGame(1)).state, before=structuredClone(s);
 assert.deepEqual(choose(s,'edit-budget',{rent:30000,food:-1}).state,s);assert.deepEqual(s,before);
 assert.deepEqual(choose(s,'edit-budget',null).state,s);
 assert.equal(s.lastMonth,null);
});
test('planning prompts survive JSON reload and do not reapply monthly finances',()=>{
 const s=advanceMonth(newGame(1)).state;
 assert.deepEqual(resolveChoice(s,0),resolveChoice(JSON.parse(JSON.stringify(s)),0));
 const r=resolveChoice(s,0).state, cash=r.cash;
 assert.deepEqual(advanceMonth(r).state,r);assert.equal(r.cash,cash);
});
test('existing saves receive guidance on their next move, and old pending card choices still resume',()=>{
 const old={...newGame(42),month:8};delete old.guidedMonth;
 assert.equal(advanceMonth(old).state.pending.topic,'budget');
 let pending=finishPlanning(advanceMonth(old).state);
 while(pending.pending?.kind==='life')pending=resolveChoice(pending,0).state;
 const loaded=JSON.parse(JSON.stringify(pending));
 assert.equal(finishMonth(loaded).month,9);
});
test('annual moves prompt before money and can complete without duplicating cycles',()=>{
 let s={...newGame(1),month:12,phase:'yearly'};
 s=advanceYear(s).state;assert.equal(s.pending.kind,'planning');assert.equal(s.card.monthsOpen,0);
 s=finishMonth(s);assert.equal(s.month,24);assert.equal(s.card.monthsOpen,12);
});
test('every topic builds a serializable decision with a usable fallback',()=>{
 for(let month=0;month<72;month++){
  const s={...newGame(1,'independent'),month,flags:{budgetReviewed:true,cashflowReviewed:true,fullTimeJob:month>=24,graduated:month>=24,retirementReviewed:true,paystubReviewed:true,loanReviewed:true},income:{monthly:90000,gross:300000}};
  const p=monthlyGuidance(s);assert.deepEqual(JSON.parse(JSON.stringify(p)),p);assert.ok(p.options.some(o=>!o.disabled));
 }
 assert.equal(careerGuidance(newGame(1)),null);
});

test('yearly planning rotates topics instead of always showing the same month-of-year budget',()=>{
 const s={...newGame(1),flags:{budgetReviewed:true,cashflowReviewed:true}};
 const topics=[12,24,36,48,60].map(month=>monthlyGuidance({...s,month,annual:{start:month,target:month+12}}).topic);
 assert.equal(new Set(topics).size,5);
});
