# Money Run

A BitLife-inspired personal finance game for UCLA CS 188. Play from age 19 to 25: move one month at a time for your first year with a credit card, then choose individual months or yearly age-ups. Paychecks, bills, interest, choices and credit history carry forward.

## Run locally

You need Git, Python 3 and a browser. Node 18+ runs the tests; no packages or build step are required.

```sh
git clone --branch codex/real-world-finance https://github.com/ucla-cs188-fall26/personal-finance-game.git
cd personal-finance-game
python3 -m http.server 8000 --bind 127.0.0.1
```

Open http://localhost:8000. Stop the server with Ctrl+C. On Windows, explicitly set the JavaScript MIME type for `.mjs`:

```sh
python -c "import http.server as s; s.SimpleHTTPRequestHandler.extensions_map['.mjs']='text/javascript'; s.test(s.SimpleHTTPRequestHandler, port=8000, bind='127.0.0.1')"
```

Run tests with `node --test`. Changes in this checkout must be committed and pushed before a fresh clone receives them.

## Playing

Choose Family support, Student budget, or On your own, then start a normal life or choose Playtest mode for a baseline and ending quiz. On your own starts with a $6,000 student loan and work hours that vary up to 20% either way after month six. Advance months, resolve life events and choose how to pay each statement. Every Next month opens an in-story financial decision before bills are processed: editable budgets, cash-flow timing, insurance, housing, savings, work, controlled payment comparisons, and practical exercises rotate through the year. Open Plan & calendar any time between moves to make additional changes. Savings can be transferred both ways between moves. Changing rent costs $150 once. At age 20, choose monthly moves or set a standing payment plan in Stats for yearly moves; each Age up processes twelve monthly cycles, pausing for up to two life events. Stats explains the simulated credit factors, spending, debt, and payment history. The run ends at age 25. Start over resets the current life.

The game uses a new browser save key, `money-run-v4`; v3 runs are left untouched and are not loaded. The badge collection is shared with v3. Saves stay on the device. Random events are seeded so identical initial state and choices reproduce the same run.

## Simulation assumptions

All money uses integer cents. The default Student budget starts with $720 checking, $900 monthly gross pay, $750 cash bills, and $80 regular card spending. Other scenarios change these starting conditions. Story choices can change income and costs. Purchase attempts above the $1,000 card limit are declined; interest and fees can increase debt beyond the limit.

The fictional card uses 24% APR, rising to 29.99% after two consecutive missed monthly minimums. The minimum is capped at the balance and otherwise the greater of $25 or 1% of principal plus current interest and applicable fees. The first late fee is $30 and a repeat fee within six cycles is $41, each capped by the required minimum payment. These are fixed game contract terms, not a statement of current legal fee limits or a universal issuer policy.

Each game turn compresses a 30-day card cycle plus the later due date into one decision. Without grace, statement interest equals the average daily balance times APR divided by 365 times 30 days, rounded once. Regular card spending posts on day 14 and story purchases on day 21 of the modeled cycle. The opening balance counts for all 30 days. Full payment restores grace for the next cycle under this game contract. Six on-time payments remove the modeled penalty APR. Daily compounding, trailing interest, actual due-date gaps, and penalty notices remain outside the simulation. See the [CFPB’s daily-interest explanation](https://www.consumerfinance.gov/ask-cfpb/how-does-my-credit-card-company-calculate-the-amount-of-interest-i-owe-en-51/) and [minimum-payment cap on late fees](https://www.consumerfinance.gov/rules-policy/regulations/1026/52/).

The counters named `interestPaid` and `feesPaid` in state track **charges**, not cash actually repaid. UI totals label them accordingly.

## Budget and life-stage rules

Rent is due on day 1, half of take-home pay arrives on day 7, food/transport/insurance are paid on day 14, eligible surprise repairs on day 18, the remaining paycheck on day 21, and student loans on day 24. Unpaid bills stay in arrears even if a later paycheck arrives. Set a monthly arrears repayment to cure them. Automatic savings and arrears repayments occur after these scheduled items and before story choices/card payments. The calendar distinguishes expected flows from the last processed month’s actual payments; it is not a daily banking engine.

After six months, a seeded 15% monthly surprise-repair chance costs $300. Fictional repair insurance costs $35/month and reduces each covered repair to $100. Story purchases are excluded. On your own’s student loan accrues 5% APR / 12 after graduation, with a $75 payment capped by balance and cash; unpaid amounts remain in the loan. Loan fees, credit reporting, and repayment programs are not modeled.

Work and commute hours cost wellbeing. Leaving campus shifts removes the extra pay and hours. Replacing a job commute costs $100 upfront plus $100/month in transport, removing its extra time cost. Delayed repairs/free alternatives add persistent inconvenience costs, removable for $50 each in Plan & calendar. Housing below the scenario’s initial rent (or $1,000 after graduation) costs four wellbeing points/month. Transport below $80 costs two. Regular recovery adds two points plus up to five for successfully charged recreation spending. Below 25 wellbeing, earnings fall 10%. These are gameplay tradeoffs, not psychological or economic estimates.

At age 21, the job choice queues a 401(k) decision, paycheck-reading exercise, and applicable student-loan decision before the card payment. Salary offers are gross wages. All wages, including part-time work, now use estimated **2026 single-filer federal and California income taxes**, Social Security, Medicare, and California SDI. Income withholding annualizes the current month and applies standard deductions and progressive brackets; calendar-year wages drive Social Security and additional Medicare thresholds. A frozen 2026 snapshot is used for the entire simulation. This is not exact W-4/DE-4 withholding or tax filing. See [TAX_MODEL.md](TAX_MODEL.md) for parameters, primary sources, and exclusions.

After starting a full-time job, monthly progression offers a move to Nevada or Texas for higher-paying fictional jobs. Offer cards disclose take-home pay, rent/essentials, moving overhead, remaining checking and possible rent gap, commute hours, monthly margin change, and rough moving-cost payback. Moves use checking then savings, require enough money for overhead, and change future payroll taxes along with salary and expenses. Federal/payroll taxes remain. Periodic offers also appear in yearly mode. Salaries, living costs, and moving overhead are illustrative; part-year tax filing is not modeled.

Payday, rent, living bills, card/loan payments, retirement deposits, savings, late fees, and moving costs now produce visible **Account activity** notifications inside choice receipts, plus a recent-activity panel in the life view. Rent/loan shortfalls show the paid and unpaid amounts. Large yearly batches are grouped so they do not flood the screen. These are in-game notifications; no OS permission is needed.

Plan & calendar compares full, minimum, and skipped payments over twelve months with identical seeded hours/repairs. It holds the current job and budget fixed and omits story events and credit-score forecasts. Replay resets the same initial seed/scenario; choices can change later event eligibility. Ending metrics include liquidity, arrears, loan debt, retirement, and wellbeing alongside credit. Practice tasks cover bill timing, statement reading, progressive tax, and employer matching. First attempts are saved locally; the ending’s Download playtest results button exports them with quizzes and outcomes as JSON.

Reference: [CFPB budgeting tools](https://www.consumerfinance.gov/consumer-tools/educator-tools/your-money-your-goals/toolkit/), [IRS employer matching overview](https://www.irs.gov/retirement-plans/matching-contributions-help-you-save-more-for-retirement).

## Credit scores are illustrative

The score is a transparent educational approximation, not FICO's proprietary formula or a prediction of a player's real score. It uses five factors with illustrative weights: payment 35%, amounts owed 30%, history length 15%, new credit 10%, mix 10%. The score first appears after six completed statements. Simulated late marks occur at 30/60/90 days; their model penalties fade over 84 months. Score recovery is gradual. Utilization is measured at statement close, so paying in full does not erase the reported statement usage.

Paying the minimum **on time is not a missed payment**. Its risks are continued interest and a potentially high balance. The plan's illustrative target scores and payoff duration are not hard-coded: results follow the formula and choices.

Reference reading: [myFICO score factors](https://www.myfico.com/credit-education/whats-in-your-credit-score), [myFICO starting credit history](https://www.myfico.com/credit-education/faq/improving-a-score/building-credit-history), [CFPB grace periods](https://www.consumerfinance.gov/ask-cfpb/what-is-a-grace-period-for-a-credit-card-en-47/), [CFPB interest calculations](https://www.consumerfinance.gov/ask-cfpb/how-does-my-credit-card-company-calculate-the-amount-of-interest-i-owe-en-51/).

## Architecture and testing

`engine/guidance.mjs` builds serializable monthly decisions and applies them before cash flow; annual moves receive a planning decision at the start of each age-up. First-job benefit decisions are queued immediately after the job choice. `engine/state.mjs` owns the shared state. `engine/finance.mjs` handles budgets, chronological cash flow, paychecks, wellbeing, retirement, and loan payments; `engine/compare.mjs` runs controlled projections. `planning.mjs` renders the plan/documents and `practice.mjs` owns transfer exercises. Card and credit modules return immutable `{ state, events }` results. The tick module controls pauses and monthly/yearly progression; the event deck uses IDs, and pending choices are serializable. Narration converts typed events to the life feed. `engine/legacy.mjs` preserves the original semester prototype for reference.

## Playtest guide

Recruit 3–5 people aged 18–25. Ask each to play without coaching in Playtest mode, recording their baseline and final answers with permission. Ask them to explain the difference between paying the minimum, paying in full and missing a payment; why a score changed; and what habit they would use in real life. Repeat a transfer question later to check retention. Compare full-payment, minimum-payment and missed-payment runs. Log confusing wording and unexpected outcomes.

The software checks cannot establish that real players learn. Participant recruitment, teammate review and actual playtests remain team activities.

### Calibration and verification

A controlled 12-cycle test with a $600 initial laptop and $80 recurring monthly charges (without later story events) leaves full-payment debt at $0 with $0 interest and score 746. Minimum payments leave $948.30 debt (95% utilization), $195.96 interest and score 614. Skipping leaves $1,632.20 debt, $476 fees and score 422. Story income and purchases change actual playthrough results. Ongoing severe delinquency refreshes its current 90-day mark instead of incorrectly recovering as the original mark ages.

Browser verification covered a complete standard run to age 25, the ending, Stats, reload, restart, and resuming a pending choice after reload. This describes the earlier v3 smoke check. For this branch, run `node --test` for the financial and progression regression suite. Browser verification and remaining limitations are recorded below.

### This branch’s verification

`node --test`: 62 passing tests, covering chronological cash shortages, budget validation, savings conservation, toy progressive tax, retirement deductions and matching, insurance costs, loan amortization, wellbeing effects, controlled comparisons, JSON reloads, monthly/yearly pacing, and completion across three scenarios and four payment policies. Existing card, credit, event, lesson, and legacy tests also pass.

A temporary Playwright/Chrome smoke check verified budget edits and reload persistence, practical-task feedback, a complete life through age 25, post-graduation 401(k)/insurance/arrears edits, results download, replay, restart, desktop rendering, and a 390px mobile viewport without page overflow. No page JavaScript errors occurred. Playwright is not a project dependency. These checks establish functionality; participant testing is still needed to validate learning and difficulty.

Monthly decision-flow verification also covers an editable budget appearing on the first move, a non-card decision on every one of the first twelve monthly moves, immediate retirement/paycheck/loan follow-ups, pre-bill savings transfers, current-cycle insurance premiums, invalid-input protection, pending-decision reloads, compatibility with existing v4 saves, and annual continuation without duplicate bills or paychecks. Existing saves receive guidance on their next move after any pending choices finish; no reset is required.

A browser smoke check advanced 26 individual months and then yearly moves through the ending, observing 71 decision dialogs. It verified the budget form inside the first monthly dialog, edits applying to gameplay, restored pending prompts, insurance/housing/savings/work/comparison decisions, first-job retirement/paycheck/loan follow-ups, practical exercises, annual continuation, and mobile layout without page overflow. No JavaScript page errors occurred.

If the browser still shows the old payment-only flow, open http://localhost:8000 and hard-refresh (Cmd+Shift+R on macOS). The footer should read “Paydays, taxes & relocation · v2026.12.08.1”. HTML now pins all browser modules and CSS to a build version through an import map, so refreshing also replaces cached dependency modules. Existing saves are preserved; complete any pending choices, then use Next month.

Payroll/relocation tests additionally verify sourced 2026 bracket examples, campus-pay deductions, gross/net reconciliation, retirement tax treatment, state changes, calendar-year payroll caps, old-save reconstruction, moving affordability, overhead conservation, state return moves, and notification aggregation/shortfalls.

An in-app-browser smoke run verified first-month rent and payday notifications with gross/net/tax amounts, twelve monthly cycles, yearly batching, first-job deductions, accepting and funding a Nevada offer, a full year after moving, and the new-state pay stub. No JavaScript errors were reported.
