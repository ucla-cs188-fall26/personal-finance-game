// Fictional teaching contracts, all money in cents. No live rates or tax tables.
export const scenarios = {
  supported: { name: 'Family support', description: 'A larger buffer and dependable income; practice building a plan.', cash: 120000, income: 100000, rent: 35000, loan: 0, volatility: 0 },
  student: { name: 'Student budget', description: 'Limited cash, classes, and a first card. Balance time and money.', cash: 72000, income: 90000, rent: 45000, loan: 0, volatility: 0 },
  independent: { name: 'On your own', description: 'Less cash, variable hours, higher rent, and a student loan due after graduation.', cash: 50000, income: 105000, rent: 65000, loan: 600000, volatility: .2 },
};
export const defaultBudget = rent => ({ rent, food: 20000, transport: 10000, discretionary: 8000, save: 0, arrears: 0, insurance: false, contribution: 0 });
const cashFields = ['rent','food','transport','discretionary','save','arrears'];
export function setBudget(state, values) {
  if (state.pending || state.annual || state.phase === 'ended') throw new Error('Finish the current move before changing your plan.');
  const b = { ...state.budget, ...values };
  if (cashFields.some(k => !Number.isSafeInteger(b[k]) || b[k] < 0 || b[k] > 500000) || b.food < 15000 || b.transport < 4000 || b.rent < 30000 || typeof b.insurance !== 'boolean' || !Number.isInteger(b.contribution) || b.contribution < 0 || b.contribution > 15 || (!state.flags.fullTimeJob && b.contribution !== 0)) throw new RangeError('Use valid amounts, at least $300 rent, $150 food, $40 transport, and 0–15% retirement contributions after your first job.');
  const movingCost = b.rent !== state.budget.rent ? 15000 : 0;
  if (state.cash < movingCost) throw new RangeError('Changing housing needs $150 in checking for moving costs.');
  return { ...state, cash: state.cash - movingCost, budget: b, expenses: { monthly: b.rent + b.food + b.transport }, spending: { monthly: b.discretionary } };
}
// Annual progressive teaching brackets: $15k untaxed, next $35k at 10%, next $50k at 20%, rest at 25%.
export function annualTax(taxable) {
  return Math.round(Math.min(Math.max(0,taxable-1500000),3500000)*.1 + Math.min(Math.max(0,taxable-5000000),5000000)*.2 + Math.max(0,taxable-10000000)*.25);
}
export function paycheck(state, multiplier = 1) {
  const bonus = state.workBonus || 0;
  const factor = multiplier * (state.wellbeing < 25 ? .9 : 1);
  if (!state.flags.fullTimeJob) {
    const net = Math.round((state.income.monthly + bonus)*factor);
    return { gross: net, retirement: 0, match: 0, federal: 0, payroll: 0, stateTax: 0, net, student: true };
  }
  const gross = Math.round((state.income.gross + bonus)*factor);
  const retirement = Math.round(gross * state.budget.contribution / 100);
  const match = Math.round(gross * Math.min(state.budget.contribution, 4) / 100);
  const federal = Math.round(annualTax((gross-retirement)*12)/12);
  const payroll = Math.round(gross*.08), stateTax = Math.round((gross-retirement)*.03);
  return { gross, retirement, match, federal, payroll, stateTax, net: gross-retirement-federal-payroll-stateTax, student: false };
}
export function transferSavings(s, amount) {
  if (s.pending || s.annual || s.phase === 'ended') throw new Error('Finish the current move first.');
  if (!Number.isSafeInteger(amount) || !amount || amount > s.cash || -amount > s.savings) throw new RangeError('Transfer must fit your checking or savings balance.');
  return { ...s, cash: s.cash-amount, savings: s.savings+amount };
}
export function forecast(s, multiplier = 1, shock = 0) {
  const stub = paycheck(s, multiplier), b = s.budget;
  const loanInterest = s.flags.graduated ? Math.round(s.loan.balance*s.loan.apr/12) : 0;
  const loanDue = s.flags.graduated ? Math.min(s.loan.balance+loanInterest, s.loan.payment) : 0;
  return [
    { day: 1, label: 'Rent', amount: -b.rent, kind: 'bill' },
    { day: 7, label: 'First paycheck', amount: Math.floor(stub.net/2), kind: 'pay' },
    { day: 14, label: 'Food, transport & insurance', amount: -(b.food+b.transport+(b.insurance?3500:0)), kind: 'bill' },
    ...(shock ? [{ day: 18, label: 'Unexpected repair', amount: -shock, kind: 'bill' }] : []),
    { day: 21, label: 'Second paycheck', amount: stub.net-Math.floor(stub.net/2), kind: 'pay' },
    { day: 24, label: 'Student loan payment', amount: loanDue ? -loanDue : 0, kind: 'loan' },
  ];
}
export function monthlyFinances(s, multiplier = 1, shock = 0) {
  const stub = paycheck(s, multiplier), calendar = forecast(s,multiplier,shock), events = [];
  let cash = s.cash, arrears = s.billsArrears, missed = 0;
  const interest = s.flags.graduated ? Math.round(s.loan.balance*s.loan.apr/12) : 0;
  let loanBalance = s.loan.balance + interest;
  const settled = calendar.map(item => {
    if (item.kind === 'pay') { cash += item.amount; events.push({ type:'payday', amount:item.amount, day:item.day }); return {...item, paid:item.amount, cash}; }
    const due = Math.abs(item.amount), paid = Math.min(cash,due); cash -= paid;
    if (item.kind === 'loan') { loanBalance -= paid; if (paid < due) events.push({type:'loan_shortfall',amount:due-paid}); }
    else { arrears += due-paid; missed += due-paid; }
    return {...item, paid, cash};
  });
  if (missed) events.push({type:'bills_shortfall',amount:missed});
  const arrearsPaid = Math.min(cash,arrears,s.budget.arrears); cash -= arrearsPaid; arrears -= arrearsPaid;
  if (arrearsPaid) events.push({type:'arrears_payment',amount:arrearsPaid});
  const saved = Math.min(cash,s.budget.save); cash -= saved;
  if (saved) events.push({type:'savings_transfer',amount:saved});
  const workCost = Math.round((s.extraHours || 0)/2);
  const commuteCost = s.budget.transport < 8000 ? 2 : 0;
  const housingCost = s.budget.rent < (s.flags.graduated ? 100000 : scenarios[s.scenario].rent) ? 4 : 0;
  const fundedRecreation = s.card.balance + s.budget.discretionary <= s.card.limit ? s.budget.discretionary : 0;
  const change = 2 + Math.min(5,Math.floor(fundedRecreation/3000)) - workCost - housingCost - commuteCost - (s.timeCost || 0) - (missed ? 4 : 0);
  const wellbeing = Math.max(0,Math.min(100,s.wellbeing+change));
  events.push({type:'month_budget',amount:calendar.filter(x=>x.kind==='bill').reduce((n,x)=>n-x.amount,0),shortfall:missed,wellbeing,change,retirement:stub.retirement,match:stub.match,loan:calendar.find(x=>x.kind==='loan')?.amount * -1 || 0});
  if (multiplier !== 1) events.push({type:'hours_changed',multiplier});
  if (s.wellbeing < 25) events.push({type:'exhaustion'});
  return { state: {...s,cash,savings:s.savings+saved,billsArrears:arrears,wellbeing,retirement:{balance:s.retirement.balance+stub.retirement+stub.match,contributed:s.retirement.contributed+stub.retirement,matched:s.retirement.matched+stub.match},loan:{...s.loan,balance:loanBalance,interest:s.loan.interest+interest},lastMonth:{month:s.month,stub,calendar:settled,shock,shortfall:missed,saved,arrearsPaid}}, events };
}
export const health = s => ({ buffer: s.budget.rent+s.budget.food+s.budget.transport ? s.savings/(s.budget.rent+s.budget.food+s.budget.transport) : 0, wellbeing:s.wellbeing, arrears:s.billsArrears, retirement:s.retirement.balance });
