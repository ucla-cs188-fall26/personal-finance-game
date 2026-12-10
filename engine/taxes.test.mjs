import test from 'node:test';
import assert from 'node:assert/strict';
import { payrollEstimate, annualTax, californiaTax, currentPayroll, SS_WAGE_CAP } from './taxes.mjs';
import { monthlyFinances, paycheck } from './finance.mjs';
import { newGame } from './state.mjs';

test('2026 single federal brackets and California deduction/credit match hand calculations',()=>{
 assert.equal(annualTax(1240000),124000);
 assert.equal(annualTax(5040000),580000);
 assert.equal(annualTax(2000000),215200);
 assert.equal(californiaTax(6000000),157308);
 assert.equal(californiaTax(1080000),0);
 const p=payrollEstimate(500000);
 assert.deepEqual([p.federal,p.stateTax,p.socialSecurity,p.medicare,p.sdi,p.net],[41833,13109,31000,7250,6500,400308]);
});
test('campus wages have payroll deductions even when income-tax estimate is zero',()=>{
 const p=paycheck(newGame(1));assert.equal(p.gross,90000);assert.equal(p.federal,0);assert.equal(p.stateTax,0);
 assert.equal(p.sdi,1170);assert.equal(p.payroll,6885);assert.equal(p.net,81945);
 const r=monthlyFinances(newGame(1));
 assert.equal(r.events.filter(e=>e.type==='payday').reduce((n,e)=>n+e.amount,0),81945);
 assert.equal(r.events.filter(e=>e.type==='payday').reduce((n,e)=>n+e.taxes,0),8055);
 for(const e of r.events.filter(e=>e.type==='payday'))assert.equal(e.gross,e.amount+e.taxes+e.retirement);
});
test('traditional 401k reduces income taxes while FICA and California SDI stay based on gross',()=>{
 const plain=payrollEstimate(500000,0),saving=payrollEstimate(500000,6);
 assert.equal(saving.retirement,30000);assert.ok(saving.federal<plain.federal);assert.ok(saving.stateTax<plain.stateTax);
 assert.equal(saving.payroll,plain.payroll);assert.equal(saving.sdi,plain.sdi);
 assert.equal(saving.net,375708);
});
test('Nevada and Texas remove state income/SDI without removing federal or FICA',()=>{
 const ca=payrollEstimate(500000,4,'CA');
 for(const code of ['NV','TX']){
  const p=payrollEstimate(500000,4,code);assert.equal(p.stateTax,0);assert.equal(p.sdi,0);
  assert.equal(p.federal,ca.federal);assert.equal(p.payroll,ca.payroll);assert.equal(p.net-ca.net,ca.stateTax+ca.sdi);
 }
});
test('Social Security cap, additional Medicare, and January reset use calendar-year wages',()=>{
 const p=payrollEstimate(100000,0,'CA',SS_WAGE_CAP-50000);assert.equal(p.socialSecurity,3100);
 assert.equal(payrollEstimate(100000,0,'CA',SS_WAGE_CAP).socialSecurity,0);
 assert.equal(payrollEstimate(100000,0,'NV',19950000).additionalMedicare,450);
 const s={...newGame(1),month:3,payroll:{year:2026,grossYtd:1000000}};
 const r=monthlyFinances(s).state;assert.equal(r.payroll.grossYtd,1090000);
 const jan=monthlyFinances({...r,month:4}).state;assert.equal(jan.payroll.year,2027);assert.equal(jan.payroll.grossYtd,90000);
});
test('legacy v4 payroll can rebuild calendar wages without resetting a save',()=>{
 const s={...newGame(1),month:6,log:[{type:'payday',month:3,amount:10000},{type:'payday',month:4,amount:20000},{type:'payday',month:5,amount:30000}]};
 delete s.payroll;delete s.location;
 assert.equal(currentPayroll(s).grossYtd,50000);assert.equal(paycheck(s).state,'CA');
});
test('payroll inputs reject invalid amounts and unsupported locations',()=>{
 assert.throws(()=>payrollEstimate(NaN));assert.throws(()=>payrollEstimate(-1));assert.throws(()=>payrollEstimate(1000,4,'XX'));
});

test('a pending legacy fictional tax exercise keeps its old answer; new exercises use 2026 rules',async()=>{
 const {evaluateTask}=await import('../practice.mjs');
 assert.equal(evaluateTask('tax','500').correct,true);
 assert.equal(evaluateTask('tax2026','1240').correct,true);
});
