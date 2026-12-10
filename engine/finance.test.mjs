import test from 'node:test';
import assert from 'node:assert/strict';
import { newGame, netWorth } from './state.mjs';
import { setBudget, transferSavings, annualTax, paycheck, monthlyFinances } from './finance.mjs';
import { advanceMonth, advanceYear, resolveChoice } from './tick.mjs';
import { comparePlans } from './compare.mjs';
import { evaluateTask } from '../practice.mjs';

test('rent before payday creates a timing gap even with enough monthly income',()=>{
 const s={...newGame(1),cash:20000}; const before=structuredClone(s);
 const r=monthlyFinances(s).state;
 assert.equal(r.billsArrears,25000);assert.equal(r.lastMonth.calendar[0].paid,20000);
 assert.equal(r.cash,51945);assert.deepEqual(s,before);
});
test('budget, savings, and arrears obey cash constraints and preserve total assets',()=>{
 let s=newGame(1);const worth=netWorth(s);
 s=transferSavings(s,10000);assert.equal(netWorth(s),worth);
 s=transferSavings(s,-5000);assert.equal(netWorth(s),worth);
 assert.throws(()=>transferSavings(s,-6000));assert.throws(()=>transferSavings(s,NaN));
 assert.throws(()=>setBudget(s,{food:14999}));assert.throws(()=>setBudget(s,{contribution:4}));
 assert.throws(()=>setBudget({...s,pending:{}},{save:1000}));
 s=setBudget({...s,billsArrears:10000},{arrears:5000,save:10000});
 const r=monthlyFinances(s).state;assert.equal(r.billsArrears,5000);assert.equal(r.savings,15000);
});
test('traditional contribution lowers income withholding but not payroll, match caps at four percent',()=>{
 const s={...newGame(1),flags:{fullTimeJob:true},income:{gross:300000},budget:{...newGame(1).budget,contribution:6}};
 const stub=paycheck(s), zero=paycheck({...s,budget:{...s.budget,contribution:0}});
 assert.equal(stub.retirement,18000);assert.equal(stub.match,12000);assert.equal(stub.payroll,zero.payroll);
 assert.ok(stub.federal<zero.federal);assert.equal(stub.gross,stub.net+stub.retirement+stub.federal+stub.payroll+stub.stateTax+stub.sdi);
 assert.equal(annualTax(2000000),215200);
 const r=monthlyFinances(s).state;assert.equal(r.retirement.balance,30000);
});
test('insurance premium and repair deductible change cash costs; student loan payment pays interest first',()=>{
 const base={...newGame(1,'independent'),cash:1000000,flags:{graduated:true}};
 const insured=monthlyFinances(setBudget(base,{insurance:true}),1,10000).state;
 const uninsured=monthlyFinances(base,1,30000).state;
 assert.equal(insured.cash-uninsured.cash,16500);
 assert.equal(uninsured.loan.interest,2500);assert.equal(uninsured.loan.balance,595000);
 const short=monthlyFinances({...base,cash:0,income:{monthly:0}}).state;
 assert.equal(short.loan.balance,602500);assert.ok(short.cash>=0);
});
test('low wellbeing and lost hours reduce pay and retirement without negative money',()=>{
 const s={...newGame(1),wellbeing:20,extraHours:8,timeCost:2};
 assert.equal(paycheck(s,.8).net,59000);
 const r=monthlyFinances(s,.8).state;assert.ok(r.wellbeing<s.wellbeing);assert.ok(r.cash>=0);
});
test('controlled comparisons are deterministic, immutable, and show the cost of missed payments',()=>{
 const s={...newGame(42),cash:1000000};s.card.balance=60000;
 const snapshot=structuredClone(s), results=comparePlans(s);
 assert.deepEqual(comparePlans(s),results);assert.deepEqual(s,snapshot);
 assert.equal(results[0].fees,0);assert.ok(results[2].fees>0);
 assert.ok(results[2].interest>results[0].interest);
});
test('all scenarios and payment policies can finish, including after JSON reload',()=>{
 for(const scenario of ['supported','student','independent'])for(const policy of ['full','minimum','none','fixed']){
  let s={...newGame(42,scenario),paymentPolicy:policy};let guard=0;
  while(s.phase!=='ended'&&guard++<300){
   if(s.pending){const i=s.pending.options.findIndex(o=>!o.disabled&&(s.pending.kind!=='payment'||o.id===policy));s=resolveChoice(s,i>=0?i:s.pending.options.findIndex(o=>o.id==='none')).state;}
   else s=(s.phase==='yearly'?advanceYear(s):advanceMonth(s)).state;
   s=JSON.parse(JSON.stringify(s));assert.ok(Number.isSafeInteger(s.cash)&&s.cash>=0);assert.ok(s.wellbeing>=0&&s.wellbeing<=100);
  }
  assert.equal(s.month,72);assert.ok(s.flags.fullTimeJob);assert.ok(s.loan.balance>=0);
 }
});
test('monthly pace after age20 allows individual payments and can resume annual mode',()=>{
 let s={...newGame(1),month:12,phase:'yearly'};
 s=advanceMonth(s).state;
 while(s.pending)s=resolveChoice(s,s.pending.options.findIndex(o=>!o.disabled)).state;
 assert.equal(s.month,13);assert.equal(s.manualMonth,false);
 s=advanceYear(s).state;while(s.pending)s=resolveChoice(s,s.pending.options.findIndex(o=>!o.disabled)).state;
 assert.equal(s.month,25);
});
test('practical tasks check unfamiliar statements, timing, progressive tax, and matches',()=>{
 for(const [id,value]of [['timing','150'],['statement','460'],['match','120'],['tax2026','1240']])assert.equal(evaluateTask(id,value).correct,true);
 assert.equal(evaluateTask('statement','550').correct,false);assert.throws(()=>evaluateTask('timing',''));
});

test('cheap housing has moving costs and persistent wellbeing tradeoffs; declined recreation gives no recovery boost',()=>{
 const s=newGame(1), cheap=setBudget(s,{rent:30000});
 assert.equal(cheap.cash,s.cash-15000);
 assert.equal(monthlyFinances(cheap).state.wellbeing,monthlyFinances(s).state.wellbeing-4);
 const maxed={...s,card:{...s.card,balance:s.card.limit}};
 assert.equal(monthlyFinances(maxed).state.wellbeing,s.wellbeing+2);
 assert.throws(()=>setBudget({...s,cash:1000},{rent:30000}));
});
