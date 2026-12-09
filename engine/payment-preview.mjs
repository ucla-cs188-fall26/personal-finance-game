import { applyPayment, charge, closeStatement, REGULAR_PURCHASE_DAY } from './card.mjs';
import { forecast } from './finance.mjs';

export function previewPayment(state, amount) {
  const payment = applyPayment(state, amount);
  const afterPayment = payment.state;
  const nextMonth = { ...afterPayment, month: state.month + 1 };
  const calendar = forecast(nextMonth);
  const [rent, payday] = calendar;
  const rentDue = -rent.amount;
  const rentPaid = Math.min(afterPayment.cash, rentDue);
  const afterRent = afterPayment.cash - rentPaid;
  const regularPurchase = charge(nextMonth, nextMonth.spending.monthly, 'regular monthly card spending', REGULAR_PURCHASE_DAY);
  const statement = closeStatement(regularPurchase.state).state.card;

  return {
    checking: afterPayment.cash,
    month: nextMonth.month,
    rentDay: rent.day,
    rentDue,
    rentPaid,
    rentShortfall: rentDue - rentPaid,
    afterRent,
    paydayDay: payday.day,
    paycheck: payday.amount,
    afterPayday: afterRent + payday.amount,
    cardBalance: afterPayment.card.balance,
    lateFee: payment.events.find(event => event.type === 'late_fee')?.amount ?? 0,
    interest: statement.statementInterest,
    regularChargeDeclined: regularPurchase.events.some(event => event.type === 'declined'),
  };
}
