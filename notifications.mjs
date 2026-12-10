import { money, dateOf } from './engine/state.mjs';
const esc = value => String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const types=new Set(['payday','rent_paid','bill_payment','loan_payment','retirement_deposit','payment','savings_transfer','arrears_payment','late_fee','relocation']);
export function accountUpdates(events) {
 const items=events.filter(e=>types.has(e.type));
 const summarize=items.length>10;
 const grouped=new Map();for(const e of items){if(!grouped.has(e.type))grouped.set(e.type,[]);grouped.get(e.type).push(e);}
 const groups=summarize?[...grouped.values()]:items.map(e=>[e]);
 return groups.map(group=>{
  const e=group[0],count=group.length,amount=group.reduce((n,x)=>n+x.amount,0),shortfall=group.reduce((n,x)=>n+(x.shortfall||0),0);
  let title='',detail='',tone=shortfall?'warning':'neutral',icon='🧾';
  switch(e.type){
   case 'payday': title=count>1?`${count} paychecks deposited`:'Payday!';icon='💵';tone='good';detail=`${money(amount)} into checking · ${money(group.reduce((n,x)=>n+(x.taxes||0),0))} taxes withheld${count===1&&e.gross!==undefined?` from ${money(e.gross)} gross`:''}.`;break;
   case 'rent_paid':title=shortfall?'Rent shortfall':'Rent paid';icon='🏠';detail=`${money(amount)} paid${shortfall?`; ${money(shortfall)} still owed`:''}${count>1?` across ${count} months`:''}.`;break;
   case 'bill_payment':title=count>1?'Living costs paid':e.label;detail=`${money(amount)} paid${shortfall?`; ${money(shortfall)} unpaid`:''}.`;break;
   case 'loan_payment':title=shortfall?'Loan payment short':'Student loan paid';icon='🎓';detail=`${money(amount)} paid${shortfall?`; ${money(shortfall)} short`:''}.`;break;
   case 'retirement_deposit':title='Retirement funded';icon='🌱';detail=`${money(amount)} from you + ${money(group.reduce((n,x)=>n+x.match,0))} employer match.`;break;
   case 'payment':title='Card payment sent';icon='💳';detail=`${money(amount)} paid from checking.`;break;
   case 'savings_transfer':title=amount<0?'Savings withdrawn':'Emergency savings funded';icon='🛟';detail=`${money(Math.abs(amount))} ${amount<0?'moved to checking':'set aside'}.`;break;
   case 'arrears_payment':title='Overdue bills repaid';detail=`${money(amount)} paid toward arrears.`;break;
   case 'late_fee':title='Late fee added';tone='warning';detail=`${money(amount)} added to your card debt.`;break;
   case 'relocation':title=`Moved to ${e.to}`;icon='🚚';detail=`${money(amount)} moving overhead paid. Your new state and job determine future wage taxes.`;break;
  }
  const d=dateOf({month:e.month??0});
  return {title,detail,tone,icon,date:count>1?'During this move':`${d.year}-${String(d.monthIndex+1).padStart(2,'0')}${e.day?` · day ${e.day}`:''}`};
 });
}
export function renderAccountUpdates(updates=[]) {
 if(!updates.length)return '';
 return `<section class="account-updates" aria-label="Account notifications"><h3>🔔 Account activity</h3><div role="status" aria-live="polite">${updates.map(n=>`<article class="account-update ${esc(n.tone)}"><span aria-hidden="true">${n.icon}</span><div><strong>${esc(n.title)}</strong><small>${esc(n.date)}</small><p>${esc(n.detail)}</p></div></article>`).join('')}</div></section>`;
}
