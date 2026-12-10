import { scenarios, defaultBudget } from './finance.mjs';
export const newGame = (seed = Date.now(), scenario = 'student') => {
 if (!scenarios[scenario]) throw new RangeError('Unknown scenario.');
 const setup = scenarios[scenario];
 return ({
  month: 0, startAge: 19, rngSeed: seed >>> 0, flags: {}, seenEvents: [],
  initialSeed: seed >>> 0, scenario, location: 'CA', payroll:{year:2026,grossYtd:0}, cash: setup.cash, savings: 0, billsArrears: 0,
  budget: defaultBudget(setup.rent), wellbeing: 70, extraHours: 0, workBonus: 0, timeCost: 0,
  retirement: { balance: 0, contributed: 0, matched: 0 },
  loan: { balance: setup.loan, apr: .05, payment: 7500, interest: 0 }, lastMonth: null,
  income: { monthly: setup.income }, expenses: { monthly: setup.rent + 30000 }, spending: { monthly: 8000 },
  card: {
    balance: 0, limit: 100000, apr: 0.24, penaltyApr: 0.2999,
    penaltyActive: false, graceActive: true, statementBalance: 0,
    minimumDue: 0, daysPastDue: 0, lateFeesLast6: 0, monthsOpen: 0,
    onTimeStreak: 0, lateMarks: [], inquiries: [0], interestPaid: 0, feesPaid: 0,
  },
  credit: { score: null, history: [] }, paymentPolicy: 'full', fixedPayment: 5000,
  log: [], pending: null, phase: 'monthly',
});
};
export const ageOf = s => s.startAge + Math.floor(s.month / 12);
export const dateOf = s => ({ year: 2026 + Math.floor((s.month + 8) / 12), monthIndex: (s.month + 8) % 12 });
export const utilization = s => s.card.limit ? s.card.balance / s.card.limit : 0;
export const totalDebt = s => s.card.balance + (s.billsArrears || 0) + (s.loan?.balance || 0);
export const netWorth = s => s.cash + s.savings + (s.retirement?.balance || 0) - totalDebt(s);
export const money = cents => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: cents % 100 ? 2 : 0 }).format((Object.is(cents,-0)?0:cents) / 100);
