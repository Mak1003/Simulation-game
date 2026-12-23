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

## Explore the city

Choose **City map** on the opening screen to preview the seven locations. This tour does not start a career. After character creation, select a building on the map or use the arrow keys and Enter. The gold sign and the next task button point to your next stop. Use **City** or Escape to return. Disable animations in Settings for instant movement.

1. Choose a country and a fictional port, name your character and select Trader or Sales agent. Use invented names.
2. Start at City Hall. Match records, register a business and confirm the local identifier. Open a business account at the Bank. Finish with a trader file at the Port or an agent agreement at the Office. Each step has a simulated review of 4 to 48 hours. Skip to the decision or explore while you wait.
3. In the Market, compare buyers and suppliers for six products. The lower-cost supplier needs five extra days. The premium customer buys on 30-day credit. Negotiate one increase per buyer and product before closing your next shipment. High asks can lead to counteroffers. Demand and reputation affect the response.
4. Choose payment terms, shared space (LCL) or 20- or 40-foot full containers (FCL), and a forwarder. Freight depends on service and capacity. Volume and payload determine the minimum number of full containers. The displayed estimates use conservative planning limits. Sign to lock the quote.
5. At the Warehouse, check the HS reference, packing list, invoice currency, units and total. View the shipment file to download a sample invoice. At the Port, arrange dispatch, track the sailing, check customs and confirm delivery.
6. Reconcile payments at the Bank, then close the file at the Office to unlock new lots. The archive keeps original quotes and document records. The Ledger exports company cash movements as CSV.

## Time and money

- Real time follows the device clock. Practice mode advances a day every five seconds, including time away. The speed can be changed in Settings. Skipping reviews, production, voyages, payment waits or market weeks advances rent and loan interest. Switch to real time before leaving a practice career for a long period.
- Home manages a separate personal wallet. It starts with savings equal to 5% of the initial business capital. Rent and living costs are deducted every 30 game days. Unpaid bills appear as a negative wallet. Transfer an owner draw at the Bank between shipments. Neither personal spending nor loan proceeds count as shipment earnings.
- A 60-day working capital loan accrues simple interest on an actual/365 basis. After day 60, overdue days cost an extra six percentage points. Late repayment reduces reputation by five. Successful settlements improve reputation, increasing access to credit and negotiation leverage.
- Existing careers keep their trade history, documents, clock and active quote. Their first personal billing period starts when the updated game first opens.

## What comes from public feeds

The Python server requests Yahoo Finance chart data for 29 indices and Brent futures, Frankfurter daily USD-based rates, and RSS headlines from gCaptain, The Loadstar, FreightWaves, BBC Business and Supply Chain Dive. It checks about every ten minutes while running. The client polls this server every two minutes. Quotes can lag or reflect a prior close. The market window shows source times, article links and the FX date. Feeds may be unavailable in some regions. Individual failed requests retain their most recent data, starting from the included dated snapshot. Use `python3 server.py --snapshot` to update that file manually.

The ticker is informational. Currency rates at settlement can change profit. The latest qualifying maritime headline from the past week affects new freight offers. Disruption keywords add 10% and easing keywords subtract 6%. The game also applies 0.3 times the percentage change in Brent, limited to four percentage points. Recent tariff headline keywords can add two percentage points to simulated import duty or remove one. A separate seven-day game cycle adjusts supplier costs and buyer demand. These effects are teaching scenarios. A headline match does not establish a real impact on a specific route. Advancing the game clock cannot fetch future data. Check data provider terms and licensing before public distribution.

## Scope of the simulation

- Six profiles cover a domestic US LLC, Indian private company, Great Britain limited company, Singapore local company, Canadian federal corporation and Australian proprietary company. The 18 selectable fictional cities share the same illustrated harbor and playable district.
- Each scenario assumes ordinary commercial goods, an established local presence, a broker and simplified approvals. Rules are curated in `public/rules.js` with official references and do not update automatically. Check current product, origin, licensing, tariff, sanctions, banking, insurance, tax and local requirements for any real transaction.
- Orders, starting balances, freight, taxes, counterparties, transit days and goods prices are exercises. Customs rates are illustrative. The game treats import taxes as costs without later input credit. Most business overhead, bank charges, inspection holds and official filings are outside this exercise.
- Imports have a confirmed local resale and use FCA at the supplier depot. Exports have a domestic source and use CIP at a named foreign terminal. The game uses USD for most international invoices and EUR for US-based players. Cash flows are recorded in the local currency.
- Advance payment discounts the international invoice by 3.5%. A documentary credit charges a modeled 1.2% bank fee and requires full importer collateral. Compliant presentation settles at dispatch. Thirty-day open account adds a 5.5% premium to the international invoice and exposes exporters to partial collection. A premium local buyer can also pay only 80% of a resale on credit. This does not reduce the importer’s debt to the overseas supplier.
- Sales agents do not take title or act as customs brokers. Their example mandate pays a percentage of the amount collected less freight, after collection and delivery. The rate starts at 4% and rises by 0.25 percentage points per tier.
- Only one contract is active at a time. Elapsed wall time continues between visits. User decisions and payment reconciliation wait for the player. This is an educational prototype and cannot reproduce every national regulation or provide execution-grade market data.

## Verification and code

Run `node test.mjs` with Node 22.18+ to exercise 648 original trade combinations and 288 additional contract and default cases, plus country-specific setup, cash reconciliation, market sensitivity, old saves and elapsed time. Node is optional for playing.

The Python server uses the standard library. The frontend uses native JavaScript modules, SVG sprites and canvas animations. City navigation lives in public/city.js and public/district.js. Personal finance and reviews live in public/career.js. Pricing scenarios and cargo capacity live in public/exchange.js. `public/engine.js` contains the trade and clock logic, `public/app.js` controls the interface, and `public/rules.js` holds country profiles. Font license files are included under `public/fonts`.
