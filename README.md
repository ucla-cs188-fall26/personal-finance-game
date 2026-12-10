# Money Run

Money Run is a browser game that helps young adults practice credit card decisions and compare job offers using real-world financial concepts.

## Final system submission

The final game is on the [`real-world-finance` branch](https://github.com/ucla-cs188-fall26/personal-finance-game/tree/real-world-finance).

## Install and run

You need Git, Python 3, and a current browser. The game runs in about two minutes once those are installed. There are no packages to install, accounts to create, or build commands to run.

```sh
git clone --branch real-world-finance https://github.com/ucla-cs188-fall26/personal-finance-game.git
cd personal-finance-game
```

If you already cloned the repository, run `git switch real-world-finance` from the repository folder.

On macOS or Linux, run this from the repository folder:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

On Windows, use this command to serve JavaScript modules with the correct file type:

```powershell
py -3 -c "from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer; SimpleHTTPRequestHandler.extensions_map['.mjs'] = 'text/javascript'; ThreadingHTTPServer(('127.0.0.1', 8000), SimpleHTTPRequestHandler).serve_forever()"
```

Open [http://127.0.0.1:8000](http://127.0.0.1:8000). The Money Run home screen should appear. Keep the terminal open while playing. Press **Ctrl+C** to stop the server.

If port 8000 is busy, use 8001 in both the command and browser URL. If an earlier run opens, use **Start over** to begin a fresh game. If an older build appears, hard-refresh the page. The submission footer reads **Payment calendar preview · v2026.12.08.2**.

## Walk through the two core scenarios

1. **Learn how credit card payments work.** Choose **Student budget → Start my life → Next month**. Keep the budget, choose **Buy new on credit** at the laptop event, and continue to the card statement. Select **Pay in full** and **Pay the minimum** in turn. Compare the rent shortfall, cash after payday, and estimated next-statement interest before confirming a payment.
2. **Evaluate a job that requires moving.** Continue through the first 12 monthly decisions. At age 20, set **Move at your pace** to **One year** and use **Age up**. Keep advancing through age 21 to choose a first job, review take-home pay, and choose a 401(k) contribution. At age 22, use **Age up** again to reach the relocation offer. Compare keeping your job with Nevada and Texas using take-home pay, living costs, and upfront moving costs. After choosing, reopen **Plan & calendar** to review the resulting budget.

## Tests and model notes

Run `node --test` from the repository folder with Node.js 18 or newer. The submission passes 64 tests. Node.js is needed only for tests.

The game uses illustrative credit scores, a simplified card billing cycle, and estimated 2026 payroll deductions. See [the tax and relocation assumptions](TAX_MODEL.md) for details.

## Project website

The project information website is hosted at https://ucla-cs188-fall26.github.io/personal-finance-game/. Project-site source lives in `docs/`. Pushing to `main` publishes only the project documentation, research, prototypes, and demo videos through the GitHub Pages workflow. The game is run locally using the installation instructions above.
