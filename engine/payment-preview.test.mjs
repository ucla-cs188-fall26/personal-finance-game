import test from 'node:test';
import assert from 'node:assert/strict';
import { newGame } from './state.mjs';
import { charge, closeStatement } from './card.mjs';
import { monthlyFinances } from './finance.mjs';
import { previewPayment } from './payment-preview.mjs';
import { resolveChoice } from './tick.mjs';

function statement() {
  const state = { ...newGame(1), cash: 70000 };
  state.budget.rent = 65000;
  state.spending.monthly = 0;
  state.lastMonth = { calendar: [], statement: { minimum: 2500 } };
  const closed = closeStatement(charge(state, 60000).state).state;
  closed.pending = { kind: 'payment', options: [{ id: 'custom' }] };
  return closed;
}

test('payment preview shows rent before payday, and matches the actual payment and next rental bill', () => {
  const state = statement();
  const original = structuredClone(state);
  const minimum = previewPayment(state, 2500);
  const full = previewPayment(state, 60000);
  assert.deepEqual(state, original);
  assert.equal(minimum.afterRent, 2500);
  assert.equal(minimum.interest, 1134);
  assert.equal(full.rentShortfall, 55000);
  assert.equal(full.interest, 0);
  assert.ok(full.paydayDay > full.rentDay);

  const paid = resolveChoice(state, 0, 60000).state;
  assert.equal(full.checking, paid.cash);
  const calendar = monthlyFinances(paid).state.lastMonth.calendar;
  assert.equal(full.rentPaid, calendar[0].paid);
  assert.equal(full.afterPayday, calendar[1].cash);
});

test('preview applies the fee for a missed minimum and respects the card limit on scheduled spending', () => {
  const state = statement();
  state.spending.monthly = 40000;
  const skipped = previewPayment(state, 0);
  assert.equal(skipped.lateFee, 2500);
  assert.equal(skipped.cardBalance, 62500);
  assert.equal(skipped.regularChargeDeclined, true);
  assert.equal(skipped.interest, 1233);
  assert.throws(() => previewPayment(state, 60100), RangeError);
});
