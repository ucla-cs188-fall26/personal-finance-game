const money = cents => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: cents % 100 ? 2 : 0 }).format(cents / 100);
// Wording is selected deterministically without advancing the gameplay RNG.
const variant = (event, state, choices) => choices[((event.month ?? state.month) + (state.rngSeed >>> 0)) % choices.length];
export function narrate(events, state) {
  return events.map(event => {
    const e = event;
    let icon = '•', tone = 'neutral', text = '';
    switch (e.type) {
      case 'rent_paid': icon='🏠';tone=e.shortfall?'bad':'neutral';text=`Day ${e.day}: rent ${e.shortfall?(e.amount?'partly paid':'unpaid'):'paid'} — ${money(e.amount)} from checking${e.shortfall?`; ${money(e.shortfall)} still owed`:''}.`;break;
      case 'bill_payment': icon='🧾';tone=e.shortfall?'bad':'neutral';text=`Day ${e.day}: ${e.label} — paid ${money(e.amount)}${e.shortfall?`; ${money(e.shortfall)} unpaid`:''}.`;break;
      case 'loan_payment': icon='🎓';tone=e.shortfall?'bad':'neutral';text=`Day ${e.day}: student loan received ${money(e.amount)}${e.shortfall?`; ${money(e.shortfall)} short`:''}.`;break;
      case 'retirement_deposit': icon='🌱';text=`Retirement received ${money(e.amount)} from your pay and ${money(e.match)} employer matching.`;break;
      case 'relocation':icon='🚚';text=`You moved from ${e.from} to ${e.to}: ${money(e.amount)} overhead (${money(e.checkingUsed)} checking + ${money(e.savingsUsed)} savings). New gross salary ${money(e.gross)}/month; rent ${money(e.rent)}/month. State wage-tax estimates change with your new home and job.`;break;
      case 'guide_feedback': icon='🧭'; text=e.text; break;
      case 'month_budget': icon='🗓️'; text=`Living costs scheduled: ${money(e.amount)}. Wellbeing: ${e.wellbeing}/100 (${e.change>=0?'+':''}${e.change}). Retirement: ${money(e.retirement)} from you + ${money(e.match)} employer match. Student-loan payment scheduled: ${money(e.loan)}.`; break;
      case 'time_tradeoff': icon='🚶'; text=`This alternative saves cash but adds an ongoing ${e.cost}-point monthly wellbeing cost. Use “Resolve inconveniences” in your plan to fix it later.`; break;
      case 'repair': icon='🔧'; text=`An unexpected repair costs ${money(e.amount)}${e.insured?' after your fictional insurance coverage':' without coverage'}. It falls on day 18; check your cash calendar.`; break;
      case 'loan_shortfall': icon='⚠️'; tone='bad'; text=`Student-loan payment short by ${money(e.amount)}. The unpaid amount remains in the loan balance; this prototype does not add loan late fees or credit marks.`; break;
      case 'arrears_payment': icon='✅'; text=`You repaid ${money(e.amount)} of overdue living costs.`; break;
      case 'hours_changed': icon='💼'; text=`Available work changed this month's pay to ${Math.round(e.multiplier*100)}% of normal.`; break;
      case 'exhaustion': icon='🛌'; tone='bad'; text='Wellbeing below 25 reduced this month’s pay by 10%. Reduce extra work or fund recovery time in your plan.'; break;
      case 'payday': if(e.gross!==undefined){icon='💵';tone='good';text=`Day ${e.day}: payday! ${money(e.amount)} deposited from ${money(e.gross)} gross, after ${money(e.taxes)} tax withholding and ${money(e.retirement)} retirement contributions.`;break;} icon = '💵'; tone = 'good'; text = variant(e, state, [`Your take-home pay arrived: ${money(e.amount)}.`, `${money(e.amount)} landed in checking from work.`, `Payday added ${money(e.amount)} to your cash.`]); break;
      case 'bills': icon = '🏠'; text = variant(e, state, [`You paid ${money(e.amount)} for regular living costs.`, `Rent, food, and phone took ${money(e.amount)} from checking.`]); break;
      case 'bills_shortfall': icon = '⚠️'; tone = 'bad'; text = `${money(e.amount)} of living costs went unpaid and remains in bill arrears.`; break;
      case 'purchase': icon = e.method === 'cash' ? '🛍️' : '💳'; text = `${e.what}: ${money(e.amount)} ${e.method === 'cash' ? 'paid from checking' : 'charged to your card'}.`; break;
      case 'declined': icon = '⛔'; tone = 'bad'; text = `${e.what}: the ${money(e.amount)} purchase was declined. Your available money or credit could not cover it.`; break;
      case 'statement': icon = '📬'; text = `Statement: ${money(e.balance)} balance; ${money(e.minimumDue)} minimum due.`; break;
      case 'payment': icon = '✅'; tone = 'good'; text = `You paid ${money(e.amount)} ${e.kind === 'full' ? 'and cleared the card' : e.kind === 'minimum' ? 'toward the minimum due' : 'toward your card'}.`; break;
      case 'missed_payment': icon = '⌛'; tone = 'bad'; text = `You did not cover the minimum. The game now records ${e.daysPastDue} days past due.`; break;
      case 'interest': icon = '📈'; tone = 'bad'; text = `${money(e.amount)} interest was added at ${(e.rate * 100).toFixed(2)}% APR${e.averageDailyBalance === undefined ? '' : ` on a ${money(e.averageDailyBalance)} average daily balance`}.`; break;
      case 'late_fee': icon = '🧾'; tone = 'bad'; text = `A ${money(e.amount)} late fee was added to your card.`; break;
      case 'late_mark': icon = '🔻'; tone = 'bad'; text = `A ${e.days}-day late mark entered your simulated credit history.`; break;
      case 'penalty_apr_on': icon = '🚨'; tone = 'bad'; text = `Your fictional card's penalty APR activated: ${(e.rate * 100).toFixed(2)}%.`; break;
      case 'penalty_apr_off': icon = '🌤️'; tone = 'good'; text = `Six on-time cycles restored your regular ${(e.rate * 100).toFixed(0)}% APR under the game's rule.`; break;
      case 'grace_lost': icon = '💡'; tone = 'bad'; text = 'You carried a balance. The next cycle loses its purchase grace period in this model.'; break;
      case 'grace_restored': icon = '✨'; tone = 'good'; text = 'Paying in full restored your purchase grace period in this model.'; break;
      case 'score_first': icon = '🌱'; tone = 'good'; text = `Your first simulated credit score: ${e.score}. You now have six cycles of history.`; break;
      case 'score_change': icon = e.to >= e.from ? '📈' : '📉'; tone = e.to >= e.from ? 'good' : 'bad'; text = `Score ${e.to >= e.from ? '▲' : '▼'}${Math.abs(e.to - e.from)} → ${e.to}. ${(e.reasons || []).join('; ')}.`; break;
      case 'choice_made': icon = '🎯'; text = `You chose: ${e.label}.`; break;
      case 'year_summary': icon = '🎂'; text = `Age ${e.age}: your ${e.policy} plan added ${money(e.interest)} interest and ${money(e.fees || 0)} fees this year. Card balance: ${money(e.balanceFrom)} → ${money(e.balanceTo)}. Score: ${e.scoreFrom ?? 'not yet available'} → ${e.scoreTo ?? 'not yet available'}.`; break;
      case 'gift': icon = '🎁'; tone = 'good'; text = `${e.what} added ${money(e.amount)} to checking.`; break;
      case 'income_change': icon = '📚'; tone = 'good'; text = `Your monthly gross pay increased by ${money(e.amount)}.`; break;
      case 'inquiry': icon = '🔎'; text = 'Your application added a hard inquiry to simulated credit history.'; break;
      case 'career': icon = '🎓'; tone = 'good'; text = e.what; break;
      case 'savings_transfer': icon = '🛟'; tone = 'good'; text = e.amount >= 0 ? `You moved ${money(e.amount)} into emergency savings.` : `You moved ${money(-e.amount)} from savings back into checking.`; break;
      default: text = e.type.replaceAll('_', ' ');
    }
    return { ...event, month: event.month ?? state.month, icon, text, tone };
  });
}
