# Tilt Otter

**An International Trade Simulator**

*Learn the trade. Build your empire.*

Tilt Otter is a single-player browser simulation of founding a trading company or sales agency and completing a sea shipment. It uses fictional accounts and companies. No money changes hands, no registrations are sent and no orders reach real suppliers.

## Run locally

With Python 3.10 or newer, open a terminal in this folder and run

```sh
python3 server.py
```

On Windows, use `py server.py`. Open [Tilt Otter](http://localhost:3000/) in your browser. The server listens on all interfaces on port 3000, or the port given in the `PORT` environment variable. Use a trusted network. This is a personal game server with no account system. No package installation or API key is required.

The game saves one career to local storage on the current browser and origin. It does not sync saves between devices. Clearing site data removes the save. Use fictional names. Settings includes a reset confirmation.

## First voyage

1. Choose a country and fictional home port. Choose a character, a name and either Trader or Sales agent.
2. Use Real time for a voyage measured in actual days, or Practice for five seconds per game day. You can change modes during the game. The Skip button advances the game to the next due date without changing real market data.
3. Complete the company checklist. The agency path covers a sales mandate. The trader path includes a local customs or broker setup. Open Files to revisit the documents and official references.
4. Compare an import and an export. Choose a lot size, payment term and shipping service. Inspect costs and the freight adjustment before signing.
5. Check the product file, HS reference and signed order. Review or prepare the training invoice. Use the total unit count across all lots and the foreign contract amount, including cents.
6. Allocate freight and risk, verify the customs step and dispatch. Each shipment has a downloadable example invoice under View file.
7. After arrival, confirm destination clearance, delivery and payment. Check Ledger for cash movements and a CSV export. Close the shipment to save it in the archive. Finishing one, three, five and seven contracts unlocks higher tiers.

## What comes from public feeds

The Python server requests Yahoo Finance chart data for 29 indices and Brent futures, Frankfurter daily USD-based rates, and RSS headlines from gCaptain, The Loadstar, FreightWaves, BBC Business and Supply Chain Dive. It checks about every ten minutes while running. The client polls this server every two minutes. Quotes can lag or reflect a prior close. The market window shows source times, article links and the FX date. Feeds may be unavailable in some regions. Individual failed requests retain their most recent data, starting from the included dated snapshot. Use `python3 server.py --snapshot` to update that file manually.

The ticker is informational. Currency rates at settlement can change profit. The latest qualifying maritime headline from the past week affects new freight offers. Disruption keywords add 10% and easing keywords subtract 6%. The game also applies 0.3 times the percentage change in Brent, limited to four percentage points. These are transparent game rules. A headline match does not establish a real impact on a specific route. Advancing the game clock cannot fetch future data. Check data provider terms and licensing before public distribution.

## Scope of the simulation

- Six profiles cover a domestic US LLC, Indian private company, Great Britain limited company, Singapore local company, Canadian federal corporation and Australian proprietary company. The 18 selectable fictional cities share one illustrated harbor.
- Each scenario assumes ordinary commercial goods, an established local presence, a broker and simplified approvals. Rules are curated in `public/rules.js` with official references and do not update automatically. Check current product, origin, licensing, tariff, sanctions, banking, insurance, tax and local requirements for any real transaction.
- Orders, starting balances, freight, taxes, counterparties, transit days and goods prices are exercises. Customs rates are illustrative. The game treats import taxes as costs without later input credit. It omits overhead, many bank fees, inspection holds and real filings.
- Imports have a confirmed local resale and use FCA at the supplier depot. Exports have a domestic source and use CIP at a named foreign terminal. The game uses USD for most international invoices and EUR for US-based players. Cash flows are recorded in the local currency.
- Advance payment discounts the international invoice by 3.5%. A documentary credit charges a modeled 1.2% bank fee and requires full importer collateral. Compliant presentation settles at dispatch. Thirty-day open account adds a 5.5% premium and exposes exporters to a modeled risk of partial collection.
- Sales agents do not take title or act as customs brokers. Their example mandate pays a percentage of the amount collected less freight, after collection and delivery. The rate starts at 4% and rises by 0.25 percentage points per tier.
- Only one contract is active at a time. Elapsed wall time continues between visits. User decisions and payment reconciliation wait for the player. This is an educational prototype and cannot reproduce every national regulation or provide execution-grade market data.

## Verification and code

Run `node test.mjs` with Node 22.18+ to exercise 648 country, role, product, payment and shipping combinations, cash reconciliation, market sensitivity and save-clock behavior. Node is optional for playing.

The Python server uses the standard library. The frontend uses native JavaScript modules, SVG sprites and a canvas animation over an original pixel-art harbor. `public/engine.js` contains the trade and clock logic, `public/app.js` controls the interface, and `public/rules.js` holds country profiles. Font license files are included under `public/fonts`.
