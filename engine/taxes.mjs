// 2026 snapshot, single filer, standard deductions, ordinary W-2 wages.
// Income withholding is estimated by annualizing this month's wages, not W-4/DE-4 tables.
// References and exclusions: TAX_MODEL.md. All amounts are integer cents.
export const TAX_YEAR = 2026;
export const FEDERAL_STANDARD = 1610000;
export const CA_STANDARD = 590000;
export const CA_PERSONAL_CREDIT = 15800;
export const SS_WAGE_CAP = 18450000;
export const STATES = { CA:'California', NV:'Nevada', TX:'Texas' };
const federal = [[1240000,.10],[5040000,.12],[10570000,.22],[20177500,.24],[25622500,.32],[64060000,.35],[Infinity,.37]];
const california = [[1145600,.01],[2715700,.02],[4286100,.04],[5949800,.06],[7519700,.08],[38410900,.093],[46092700,.103],[76821300,.113],[Infinity,.123]];
export function progressiveTax(taxable, brackets) {
  if(!Number.isSafeInteger(taxable)||taxable<0)throw new RangeError('Taxable income must be nonnegative integer cents.');
  let lower=0,total=0;
  for(const [upper,rate]of brackets){total+=Math.max(0,Math.min(taxable,upper)-lower)*rate;if(taxable<=upper)break;lower=upper;}
  return Math.round(total);
}
// Receives taxable annual income AFTER the federal standard deduction.
export const annualTax = taxable => progressiveTax(taxable,federal);
export function californiaTax(annualIncome) {
  const taxable=Math.max(0,annualIncome-CA_STANDARD);
  return Math.max(0,progressiveTax(taxable,california)-CA_PERSONAL_CREDIT)+Math.round(Math.max(0,taxable-100000000)*.01);
}
export function payrollEstimate(gross,contribution=0,state='CA',grossYtd=0) {
  if(!STATES[state])throw new RangeError('Unknown work/residence state.');
  if(!Number.isSafeInteger(gross)||gross<0||!Number.isSafeInteger(grossYtd)||grossYtd<0||!Number.isInteger(contribution)||contribution<0||contribution>15)throw new RangeError('Invalid payroll inputs.');
  const retirement=Math.round(gross*contribution/100), annualIncome=(gross-retirement)*12;
  const federalTax=Math.round(annualTax(Math.max(0,annualIncome-FEDERAL_STANDARD))/12);
  const stateTax=state==='CA'?Math.round(californiaTax(annualIncome)/12):0;
  const socialSecurity=Math.round(Math.min(gross,Math.max(0,SS_WAGE_CAP-grossYtd))*.062);
  const medicare=Math.round(gross*.0145);
  const additionalMedicare=Math.round((Math.max(0,grossYtd+gross-20000000)-Math.max(0,grossYtd-20000000))*.009);
  const sdi=state==='CA'?Math.round(gross*.013):0;
  const payroll=socialSecurity+medicare+additionalMedicare;
  return {gross,retirement,federal:federalTax,stateTax,socialSecurity,medicare,additionalMedicare,payroll,sdi,taxes:federalTax+stateTax+payroll+sdi,net:gross-retirement-federalTax-stateTax-payroll-sdi,state,taxYear:TAX_YEAR};
}
export const payrollYear = s => 2026+Math.floor((s.month+8)/12);
export function currentPayroll(s) {
  const year=payrollYear(s);
  if(s.payroll?.year===year)return s.payroll;
  // Compatibility with old v4 runs: reconstruct this calendar year's actual processed wages.
  const months=Math.max(0,(year-2026)*12-8);
  const grossYtd=(s.log||[]).filter(e=>e.type==='payday'&&e.month>=months&&e.month<s.month).reduce((n,e)=>n+(e.gross??e.amount),0);
  return {year,grossYtd};
}
