# Wage-tax snapshot and relocation assumptions

The game uses 2026 tax parameters throughout the six-year simulation so job offers remain comparable. All base monthly wages and campus-work bonuses are **gross**; every wage paycheck receives estimated deductions, including before graduation. Existing v4 saves retain cash/debt and use the new payroll calculation on future months. Their previous base student earnings are now interpreted as gross, rather than the former take-home assumption. One-time story gifts/awards retain their separately described cash amounts.

## Included

- Single filer, under 65, standard deductions, ordinary W-2 employment; not claimable as a dependent in this model. Student FICA exemptions are not assumed.
- Federal progressive brackets and a $16,100 standard deduction from [IRS Revenue Procedure 2025-32, 2026 adjustments](https://www.irs.gov/irb/2025-45_IRB).
- California Schedule X brackets, $5,900 standard deduction and $158 personal exemption credit from [FTB October 2026 indexing](https://www.ftb.ca.gov/about-ftb/newsroom/tax-news/2026/10.html). The continuous bracket formula is an approximation where the state’s filing instructions call for a tax table. The 1% surcharge above $1 million of taxable income is included; personal-credit phaseouts are not modeled (job offers are far below that range).
- Employee Social Security at 6.2%, capped at $184,500 of calendar-year wages; Medicare at 1.45%; additional Medicare withholding at 0.9% of wages exceeding $200,000, per [IRS Topic 751](https://www.irs.gov/taxtopics/tc751). Actual simulated year-to-date gross wages drive these thresholds and reset in January.
- California SDI at 1.3%, with no wage cap, per [California EDD rates](https://edd.ca.gov/en/payroll_taxes/rates_and_withholding/).
- Traditional 401(k) contributions reduce the modeled federal and state income-tax base, but not Social Security, Medicare or SDI wages. Employer matching remains a fictional game contract.

For income withholding, the game annualizes the current month’s gross minus traditional contributions, applies standard deductions and brackets, then divides by twelve. Net pay and deductions are split across two monthly deposits without losing cents. The pay stub identifies every component. This is a realistic teaching estimate, **not the exact IRS W-4/California DE-4 withholding procedure or an annual tax return**.

Most credits (including refundable earned-income credits), itemized deductions, other filing statuses, dependency adjustments, benefits deductions, state exemption-credit phaseouts, multi-employer payroll reconciliation, refunds and balances due are outside the model. Historical runs without a payroll ledger reconstruct processed wages from saved payday events; older net-only events serve as a conservative gross proxy until the next calendar-year reset.

## Moves and job offers

California is the starting work/residence state. [Nevada](https://tax.nv.gov/about-nevada-department-of-taxation/income-tax-in-nevada/) and [Texas](https://www.texas.gov/business-taxes/taxes) do not levy individual wage income tax. Federal income tax, Social Security and Medicare continue after a move. CA SDI stops only because the game also moves the job out of California; merely changing an address would not establish that result in real life.

Offers first appear during monthly progression two months after the first job (month 26), and recur periodically. Existing advanced saves encounter the offer on their next eligible move. An offer changes the salary, housing/food/transport budget, extra commute hours, and work/residence state. Moving costs are non-refundable game overhead, paid once from checking then savings; cash and savings must cover the cost. The offer warns about a day-1 rent gap after moving. Remaining checking can be insufficient for rent even when the move itself is affordable.

Salaries, rents and moving prices are illustrative scenarios, not labor-market or rental data. Projected monthly margin subtracts rent, food and transport from estimated take-home; other player commitments still apply. Rough payback divides moving cost by a positive margin improvement and ignores uncertainty. Lower state wage tax does not mean no sales/property taxes or a cheaper life. New-state withholding applies to the next payroll processed; part-year/nonresident returns and California-source income after departure are not modeled.

## Account notifications

Actual payday, rent, essential-bill, loan, card, retirement, savings, overdue-bill and moving transactions appear in the choice receipt and a recent-activity panel. Partial payments show the unpaid amount; the game does not label an unpaid rent bill as paid. Large yearly batches are grouped by transaction type. Notifications are in-game and do not require browser/OS notification permission or transmit financial data.
