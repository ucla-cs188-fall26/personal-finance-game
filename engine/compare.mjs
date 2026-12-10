import { closeStatement, policyPayment, charge, REGULAR_PURCHASE_DAY } from './card.mjs';
import { monthlyFinances, scenarios } from './finance.mjs';
import { rng } from './rng.mjs';
import { totalDebt, netWorth } from './state.mjs';
// Controlled comparison: same work/repair sequence; current job/budget held fixed, no story choices.
export function comparePlans(state) {
  if (state.pending || state.annual) return [];
  return ['full','minimum','none'].map(policy => {
    let s = structuredClone(state);
    for (let i=0;i<12;i++) {
      const hours=rng(s); s=hours.state;
      const repair=rng(s); s=repair.state;
      const factor=1+(hours.value*2-1)*scenarios[s.scenario].volatility;
      s=monthlyFinances(s,factor,repair.value<.15?(s.budget.insurance?10000:30000):0).state;
      s=charge(s,s.spending.monthly,'regular monthly card spending',REGULAR_PURCHASE_DAY).state;
      s=closeStatement(s).state;
      s=policyPayment({...s,paymentPolicy:policy}).state;
      s={...s,month:s.month+1};
    }
    return {policy,debt:totalDebt(s),cash:s.cash,savings:s.savings,netWorth:netWorth(s),interest:s.card.interestPaid-state.card.interestPaid,fees:s.card.feesPaid-state.card.feesPaid};
  });
}
