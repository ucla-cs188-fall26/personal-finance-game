import { relocationOffers, acceptRelocation } from './relocation.mjs';
import { STATES } from './taxes.mjs';
import { setBudget, transferSavings, paycheck, scenarios } from './finance.mjs';
import { comparePlans } from './compare.mjs';
import { money } from './state.mjs';
import { tasks, evaluateTask, getTask } from '../practice.mjs';

const option = (id, label, detail, action = {}, disabled = false) => ({ id, label, detail, action, disabled });
const field = (name,label,value,min=0,max=5000,step=.01) => ({name,label,value,min,max,step});
const fact = (label,value) => ({label,value});
const available = s => ({...s,pending:null,annual:null});
const preview = (s, contribution) => paycheck({...s,budget:{...s.budget,contribution}});
export function careerGuidance(s, resume = 'cycle') {
  if (!s.flags.fullTimeJob) return null;
  if (!s.flags.retirementReviewed) return prompt(s,'retirement',resume);
  if (!s.flags.paystubReviewed) return prompt(s,'paystub',resume);
  if (s.loan.balance && !s.flags.loanReviewed) return prompt(s,'loan',resume);
  if (s.month>=26 && !s.flags.relocationReviewed) return prompt(s,'relocation',resume);
  return null;
}
export function monthlyGuidance(s) {
  // New and existing v4 saves both receive onboarding at their next move.
  if (!s.flags.budgetReviewed) return prompt(s,'budget');
  if (!s.flags.cashflowReviewed) return prompt(s,'cashflow');
  const career = careerGuidance(s);
  if (career) return career;
  const topics = ['budget','cashflow','insurance','housing','savings','compare','wellbeing','practice','budget','work','insurance','practice'];
  if(s.flags.fullTimeJob && s.month>=26 && (s.month%12===6 || (s.annual && s.month-(s.lastRelocationOfferMonth??-12)>=12)))return prompt(s,'relocation');
  const topic = s.flags.graduated && s.loan.balance && s.month%6===0 ? 'loan' : topics[s.annual ? Math.floor(s.month/12)%topics.length : s.month%12];
  return prompt(s,topic);
}
function prompt(s,topic,resume='cycle') {
  const stub = paycheck(s), clean = available(s);
  const keep = option('keep','Keep my current plan','Continue with the amounts and arrangements shown above.');
  let title='',description='',facts=[],options=[],fields=[];
  switch(topic) {
    case 'relocation': {
      title='A better job—but in another state?';
      description='Compare the whole offer. These are fictional jobs and living costs, with 2026 wage-tax estimates. Take-home previews include your current wellbeing pay adjustment. Moving overhead covers movers, travel and lease setup; it is an expense. Accepting uses checking first, then savings, before this month’s bills. You live and work entirely in the new state from the next payroll processed; part-year tax returns are not simulated.';
      const currentCosts=s.budget.rent+s.budget.food+s.budget.transport;
      facts=[fact('Current state',STATES[s.location||'CA']),fact('Current gross / take-home',`${money(stub.gross)} / ${money(stub.net)} per month`),fact('Current essentials',money(currentCosts)),fact('Moving funds',`${money(s.cash)} checking + ${money(s.savings)} savings`)];
      const offers=relocationOffers(s);
      options=[...offers.map(o=>option(`move-${o.id}`,`Take the job in ${o.name}`,`${money(o.gross)} base gross${o.estimatedGross!==o.gross?` (${money(o.estimatedGross)} after wellbeing adjustment)`:``} → ${money(o.net)} estimated take-home/month. State income tax ${money(o.stateTax)}; SDI ${money(o.sdi)}. Essentials ${money(o.essentials)} (rent ${money(o.rent)}). Move ${money(o.cost)} upfront; checking left ${money(o.checkingAfter)}${o.rentGap?` (next rent gap ${money(o.rentGap)})`:``}. Monthly margin change ${money(o.surplusGain)}; ${o.paybackMonths?`rough payback ${o.paybackMonths} months`:'no positive monthly payback'}. ${o.hours} extra commute hours/week.`,{type:'relocate',state:o.id},!o.affordable)),option('stay','Stay with my current job','Keep my location, salary, housing and moving funds.')];
      break;
    }
    case 'budget':
      title = 'Plan this month before spending it.';
      description = `You’re playing ${scenarios[s.scenario].name}. Set the amounts you want to use for this month. Rent changes cost $150 once; cheaper housing can cost wellbeing. Your plan carries forward until you change it.`;
      facts = [fact('Checking',money(s.cash)),fact('Normal take-home',money(stub.net)),fact('Savings',money(s.savings))];
      fields = [['rent','Monthly rent ($)',s.budget.rent,300],['food','Groceries & essentials ($)',s.budget.food,150],['transport','Transportation ($)',s.budget.transport,40],['discretionary','Card spending & recreation ($)',s.budget.discretionary,0],['save','Automatic savings ($)',s.budget.save,0],['arrears','Overdue-bill repayment ($)',s.budget.arrears,0]].map(([id,l,v,min])=>field(id,l,v/100,min));
      options = [option('edit-budget','Use these budget amounts','Apply your entries before this month’s rent, paychecks, and spending.',{type:'budget'}),keep];
      break;
    case 'cashflow': {
      const gap = Math.max(0,s.budget.rent-s.cash), transfer = Math.min(s.savings,gap || 10000);
      title = 'Rent comes before payday. What is your plan?';
      description = 'Rent is due on day 1; your first paycheck arrives on day 7. A later paycheck does not erase an earlier shortfall. Transfers below happen now, before any bills are processed.';
      facts = [fact('Checking now',money(s.cash)),fact('Rent · day 1',money(s.budget.rent)),fact('First paycheck · day 7',money(Math.floor(stub.net/2))),fact('Opening rent gap',money(gap)),fact('Savings available',money(s.savings))];
      options=[option('withdraw',`Move ${money(transfer)} from savings`,'Use your existing buffer before rent is due.',{type:'transfer',amount:transfer ? -transfer : 0},!transfer),option('arrears','Plan $50/month toward overdue bills','Any shortfall still becomes arrears; repayments happen after paychecks.',{type:'budget',values:{arrears:5000}}),keep];
      break;
    }
    case 'insurance':
      title='Would you pay for a repair safety net?';
      description='From month seven, a surprise repair can arrive before your second paycheck. Fictional coverage costs $35/month and reduces each eligible $300 repair to $100. It does not cover story purchases. Compare the guaranteed premium with the possible out-of-pocket cost.';
      facts=[fact('Current cover',s.budget.insurance?'Covered · $35/month':'No coverage'),fact('Checking',money(s.cash)),fact('Emergency savings',money(s.savings))];
      options=[option('insure','Buy the $35/month repair plan','Eligible surprise repairs cost $100; premium starts this month.',{type:'budget',values:{insurance:true}}),option('self-insure','Cover repairs myself','No premium; an eligible surprise repair costs $300.',{type:'budget',values:{insurance:false}})];
      break;
    case 'wellbeing':
    case 'work':
      title=topic==='work'?'How much extra work fits your life?':'Check in: money and time both count.';
      description='Extra hours increase pay but cost wellbeing every month. Below 25 wellbeing, pay falls 10%. Recreation only helps if its card charge succeeds. Changes begin this month.';
      facts=[fact('Wellbeing',`${s.wellbeing}/100`),fact('Extra work / commute',`${s.extraHours} hours/week`),fact('Unresolved inconveniences',String(s.timeCost)),fact('Checking',money(s.cash))];
      options=s.flags.fullTimeJob?[
        option('commute','Buy a less tiring commute','$100 now + $100/month transport; remove extra commute hours.',{type:'commute'},!s.extraHours||s.cash<10000),
        option('fix-time',`Resolve inconveniences · ${money(s.timeCost*5000)}`,'Remove their recurring wellbeing cost.',{type:'fix-time'},!s.timeCost||s.cash<s.timeCost*5000),keep
      ]:[
        option('light-work','Take a light shift schedule','+$50/month; 4 extra hours/week (−2 wellbeing/month).',{type:'work',bonus:5000,hours:4}),
        option('extra-work','Take extra shifts','+$100/month; 8 extra hours/week (−4 wellbeing/month).',{type:'work',bonus:10000,hours:8}),
        option('rest','Protect my free time','Remove extra shifts and their pay bonus.',{type:'work',bonus:0,hours:0})
      ];
      break;
    case 'savings':
      title='What should your next paycheck protect?';
      description='Set an automatic emergency-fund transfer. The game transfers after scheduled living costs and loan payments, before card payment. Only available cash is transferred, so saving too aggressively can leave less for your card.';
      facts=[fact('Savings',money(s.savings)),fact('Current automatic transfer',money(s.budget.save)),fact('Next rent',money(s.budget.rent))];
      options=[option('save-25','Save $25 each month','A small recurring buffer; reduces checking available for card payments.',{type:'budget',values:{save:2500}}),option('save-100','Save $100 each month','Build faster, with less cash left for other payments.',{type:'budget',values:{save:10000}}),option('pause-saving','Keep cash in checking','Pause automatic transfers while you cover immediate commitments.',{type:'budget',values:{save:0}})];
      break;
    case 'housing': {
      const baseline=s.flags.graduated?100000:scenarios[s.scenario].rent;
      title='A cheaper room or more breathing space?';
      description='Housing is a recurring commitment. Changing rent costs $150 to move. Paying below your scenario’s starting rent ($1,000 after graduation) means crowded housing and costs 4 wellbeing each month.';
      facts=[fact('Current rent',money(s.budget.rent)),fact('Checking',money(s.cash)),fact('Wellbeing',`${s.wellbeing}/100`)];
      const cheap=Math.max(30000,baseline-10000), roomy=baseline+20000;
      options=[option('shared','Move to a cheaper shared room',`${money(cheap)}/month; $150 moving cost if rent changes.`,{type:'budget',values:{rent:cheap}},s.cash<15000&&cheap!==s.budget.rent),option('roomy','Choose more personal space',`${money(roomy)}/month; $150 moving cost if rent changes.`,{type:'budget',values:{rent:roomy}},s.cash<15000&&roomy!==s.budget.rent),keep];
      break;
    }
    case 'compare': {
      title='Compare the cost of your payment plan.';
      description='These controlled 12-month projections use the same hours and repair sequence, holding today’s job and budget fixed. They omit story events and future career changes. Choose a standing plan for yearly moves; monthly mode still asks you to confirm each payment.';
      facts=comparePlans(clean).map(r=>fact(r.policy=== 'full'?'Pay in full':r.policy==='minimum'?'Minimum payments':'Skip payments',`${money(r.debt)} total debt · ${money(r.interest)} card interest · ${money(r.fees)} card fees`));
      options=[option('full-plan','Plan to pay in full','Set the standing plan to full payment, capped by available cash.',{type:'policy',value:'full'}),option('minimum-plan','Plan minimum payments','Keep more cash now; carried balances may accrue interest.',{type:'policy',value:'minimum'}),keep];
      break;
    }
    case 'retirement':
      title='Your first job offers a 401(k). Choose your contribution.';
      description='Your fictional employer matches dollar-for-dollar up to 4% of gross pay. Your contribution lowers take-home pay; the match goes to retirement, not checking. These are simplified taxes and a fictional employer contract. New settings apply to the next paycheck processed.';
      facts=[fact('Gross monthly pay',money(stub.gross)),fact('Current contribution',`${s.budget.contribution}%`),fact('Work and residence',STATES[s.location||'CA'])];
      options=[4,6,0].map(rate=>{const p=preview(s,rate);return option(`retire-${rate}`,`Contribute ${rate}%`,`${money(p.net)} take-home/month · ${money(p.retirement)} from you + ${money(p.match)} match.`,{type:'budget',values:{contribution:rate}});});
      break;
    case 'paystub':
      title='Read your paycheck: what can you actually spend?';
      description='This is a preview at normal hours. Gross pay is reduced by your retirement contribution and estimated 2026 federal/state and payroll withholding. Employer matching is retirement money. Which amount should fund your monthly budget?';
      facts=[fact('Gross pay',money(stub.gross)),fact('Your 401(k)',money(stub.retirement)),fact('Federal withholding',money(stub.federal)),fact('Social Security, Medicare, state income tax + SDI',money(stub.payroll+stub.stateTax+stub.sdi)),fact('Employer retirement match',money(stub.match))];
      options=[option('net',`Budget from ${money(stub.net)}`,'Take-home pay after your deductions.',{type:'paystub',correct:true}),option('gross',`Budget from ${money(stub.gross)}`,'Use the salary before deductions.',{type:'paystub',correct:false}),option('plus-match',`Budget from ${money(stub.net+stub.match)}`,'Add the employer’s retirement contribution to take-home.',{type:'paystub',correct:false})];
      break;
    case 'loan':
      title='Your student-loan payment is part of the budget.';
      description='This fictional loan charges 5% APR / 12 after graduation. Interest is added before payment. Higher payments reduce remaining debt but leave less checking for essentials. Payments are capped at the balance and available cash.';
      facts=[fact('Loan balance',money(s.loan.balance)),fact('Next monthly interest',money(Math.round(s.loan.balance*s.loan.apr/12))),fact('Current scheduled payment',money(s.loan.payment)),fact('Normal take-home',money(stub.net))];
      options=[option('loan-75','Schedule $75/month','Keep the standard teaching-model payment.',{type:'loan',amount:7500}),option('loan-125','Schedule $125/month','Pay down more debt when your cash flow supports it.',{type:'loan',amount:12500}),keep];
      break;
    case 'practice': {
      const task=tasks[Math.floor(s.month/6)%tasks.length];
      title=task.title;
      description=`${task.document} ${task.question}`;
      fields=[field('answer','Your answer ($)',0,0,100000,.01)];
      options=[option('answer','Check my answer','Try the situation before seeing the explanation.',{type:'practice',taskId:task.id})];
      break;
    }
  }
  return {kind:'planning',eventId:`guide_${topic}`,topic,resume,tag:'THIS MONTH’S DECISION',title,description,facts,fields,options};
}
export function applyGuidance(s,index,input) {
  const pending=s.pending, selected=pending?.options[index];
  if(pending?.kind!=='planning'||!selected||selected.disabled) return {state:s,events:[]};
  const action=selected.action; let next=available(s), feedback='Your current plan carries forward.';
  try {
    switch(action.type) {
      case 'relocate': {
        const result=acceptRelocation(next,action.state);next=result.state;
        const stub=paycheck(next);feedback=`Moved to ${STATES[next.location]}. You paid ${money(result.events[0].amount)} in overhead. Rent is ${money(next.budget.rent)} and estimated take-home is ${money(stub.net)} per month. Federal and payroll taxes still apply.`;
        return {state:{...next,annual:s.annual||null,pending:null,guidedMonth:s.month,lastRelocationOfferMonth:s.month},events:[{type:'choice_made',kind:'planning',eventId:pending.eventId,choiceId:selected.id,label:selected.label},...result.events,{type:'guide_feedback',eventId:pending.eventId,text:feedback}]};
      }
      case 'budget': {
        let values=action.values;
        if(selected.id==='edit-budget'){
          if(input!==undefined && (!input||typeof input!=='object'||Array.isArray(input)))return {state:s,events:[]};
          values=input===undefined?{}:Object.fromEntries(pending.fields.map(f=>[f.name,input[f.name]]));
        }
        next=setBudget(next,values);
        feedback='Your budget is set. These amounts carry into the next bills and paychecks processed.';
        if(action.values?.contribution!==undefined){const p=paycheck(next);feedback=`Your ${next.budget.contribution}% contribution means ${money(p.net)} normal take-home and ${money(p.match)} employer match per month. The contribution applies to your next processed paycheck.`;}
        break;
      }
      case 'transfer': next=transferSavings(next,action.amount);feedback=`Moved ${money(-action.amount)} from savings to checking before bills. Checking is now ${money(next.cash)}.`;break;
      case 'work': next={...next,workBonus:action.bonus,extraHours:action.hours};feedback=`Extra work is now ${action.hours} hours/week, adding ${money(action.bonus)} to monthly pay and costing ${action.hours/2} wellbeing/month.`;break;
      case 'commute':
        if(next.cash<10000||!next.extraHours)return {state:s,events:[]};
        next=setBudget({...next,cash:next.cash-10000,extraHours:0},{transport:next.budget.transport+10000});feedback='You paid $100 to change your commute. Transport now costs $100 more each month; extra commute hours are removed.';break;
      case 'fix-time':
        if(next.cash<next.timeCost*5000)return {state:s,events:[]};
        next={...next,cash:next.cash-next.timeCost*5000,timeCost:0};feedback='You resolved the inconveniences and removed their recurring wellbeing cost.';break;
      case 'policy': next={...next,paymentPolicy:action.value};feedback=`Your standing plan is ${action.value}. Yearly moves use it automatically; monthly moves still ask you to choose each payment.`;break;
      case 'loan': next={...next,loan:{...next.loan,payment:action.amount}};feedback=`Your scheduled loan payment is now ${money(action.amount)} per month, capped by available cash and remaining debt.`;break;
      case 'paystub': feedback=`${action.correct?'Correct.':'Use take-home pay instead.'} ${money(paycheck(next).net)} is available at normal hours. Employer matching stays in retirement; gross pay includes deductions you cannot spend.`;break;
      case 'practice': {
        const task=getTask(action.taskId), result=evaluateTask(task.id,String(input?.answer??0));
        next={...next,practicalAttempts:[...(next.practicalAttempts||[]),{month:next.month,taskId:task.id,...result}]};feedback=`${result.correct?'Correct.':'Review this idea.'} ${task.explanation}`;break;
      }
    }
  }catch(error){if(error instanceof RangeError)return {state:s,events:[]};throw error;}
  const flags={...next.flags};
  const flag={budget:'budgetReviewed',cashflow:'cashflowReviewed',retirement:'retirementReviewed',paystub:'paystubReviewed',loan:'loanReviewed',relocation:'relocationReviewed'}[pending.topic];
  if(flag)flags[flag]=true;
  return {state:{...next,flags,annual:s.annual||null,pending:null,guidedMonth:s.month,...(pending.topic==='relocation'?{lastRelocationOfferMonth:s.month}:{})},events:[{type:'choice_made',kind:'planning',eventId:pending.eventId,choiceId:selected.id,label:selected.label},{type:'guide_feedback',eventId:pending.eventId,text:feedback}]};
}
