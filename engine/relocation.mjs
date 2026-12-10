import { paycheck } from './finance.mjs';
import { STATES } from './taxes.mjs';

// Illustrative job offers and living costs, not location-specific wage/rent datasets.
const destinations = {
  CA:{base:420000,raise:1.08,rent:140000,food:35000,transport:20000,cost:280000,hours:8},
  NV:{base:440000,raise:1.12,rent:120000,food:35000,transport:20000,cost:220000,hours:4},
  TX:{base:480000,raise:1.20,rent:150000,food:38000,transport:28000,cost:350000,hours:8},
};
export function relocationState(s,code) {
  const offer=destinations[code];if(!offer)throw new RangeError('Unknown destination.');
  return {...s,location:code,income:{...s.income,gross:Math.max(offer.base,Math.round((s.income.gross??s.income.monthly)*offer.raise))},workBonus:0,extraHours:offer.hours,budget:{...s.budget,rent:offer.rent,food:offer.food,transport:offer.transport},expenses:{monthly:offer.rent+offer.food+offer.transport}};
}
export function relocationOffers(s) {
  if(!s.flags.fullTimeJob)return [];
  const current=paycheck(s),currentEssentials=s.budget.rent+s.budget.food+s.budget.transport;
  return Object.entries(destinations).filter(([code])=>code!==(s.location||'CA')).map(([code,o])=>{
    const next=relocationState(s,code),stub=paycheck(next),essentials=o.rent+o.food+o.transport;
    const surplusGain=(stub.net-essentials)-(current.net-currentEssentials);
    return {id:code,name:STATES[code],gross:next.income.gross,estimatedGross:stub.gross,net:stub.net,stateTax:stub.stateTax,sdi:stub.sdi,rent:o.rent,essentials,cost:o.cost,hours:o.hours,surplusGain,paybackMonths:surplusGain>0?Math.ceil(o.cost/surplusGain):null,checkingAfter:Math.max(0,s.cash-o.cost),rentGap:Math.max(0,o.rent-Math.max(0,s.cash-o.cost)),affordable:s.cash+s.savings>=o.cost};
  });
}
export function acceptRelocation(s,code) {
  const offer=relocationOffers(s).find(o=>o.id===code);
  if(!offer||!offer.affordable)throw new RangeError('Checking and savings cannot cover this move.');
  const checkingUsed=Math.min(s.cash,offer.cost),savingsUsed=offer.cost-checkingUsed;
  return {state:{...relocationState(s,code),cash:s.cash-checkingUsed,savings:s.savings-savingsUsed,flags:{...s.flags,relocationReviewed:true},lastRelocationMonth:s.month},events:[{type:'relocation',amount:offer.cost,checkingUsed,savingsUsed,from:s.location||'CA',to:code,gross:offer.gross,rent:offer.rent}]};
}
