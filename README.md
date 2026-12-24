# Tilt Otter

**An International Trade Simulator**

*Learn the trade. Build your empire.*

Tilt Otter is a single-player browser simulation of founding a trading company or sales agency and completing a sea shipment. It uses fictional accounts and companies. No money changes hands, no registrations are sent and no orders reach real suppliers.

## [Play the free browser beta](https://tilt-otter.tinypath256.chatgpt.site)

Start with **Continue**, name a fictional character and choose Trader or Sales agent. The otter shows the route to your first shipment. Open **How to play** to revisit the route, review the rules or report a problem.

The public beta uses the same career and shipment engine as the local game. It runs entirely in the browser without an always-on server, billing account, tracking SDK or third-party login. One browser profile holds one career per site address. To move progress between browsers or before changing addresses, use **Settings → Download save** and **Settings → Restore save**. Keep this JSON file private. The restore screen previews the career and asks before replacing progress. Backups include the original timestamps, so rent, interest and the trade windows still advance. No competitive score or real value is associated with a save.

### Deploy the static release

Run with Node 22.18+ from the repository root, with no installation step.

```sh
node build.mjs
node test-beta.mjs
node test.mjs
```

Publish the contents of **dist/** at a static web root. On Cloudflare Pages, use the build command `node build.mjs`, the output directory `dist`, and no framework preset. For an existing build, deploy the contents of the ZIP with `index.html` at the top level. Use a clean output directory. The source directory `public/` is for local Python mode and includes the research snapshot. Keep it out of the public release.

The release uses [Frankfurter v2](https://frankfurter.dev/) blended USD rates for all six countries and EUR settlement. A browser checks at startup and after six hours when visible, with a dated built-in reference table and last successful cache for outages. Requests omit credentials and carry no player fields. The provider still receives normal network metadata. The six port indices, fuel and news are **simulated**. They change with the UTC trade window. The marine fuel index affects freight, a shipping disruption adds 10% or easing reduces it by 6%, and a tariff change moves model duty by +2 or −1 percentage points. Existing signed terms remain in force. The beta does not serve third-party headline or stock index data. No ad network is connected.

The browser clock and storage are controlled by the player. This is a single-player learning game. A future shared economy will need server-side validation.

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
3. Walk to one of six stalls in the Market. The top row offers stationery, travel goods and glassware for export. The bottom row offers imported textiles, ceramics and hardware for local resale. Each vendor has two products. Compare all twelve on the Trade board. Ask for a discount, accept a counteroffer or try a lower request. The slower supplier needs five days to prepare stock and offers 4% off before negotiation. Reputation and supply costs affect the offer. Negotiated percentages stay with that listing until it expires or is signed.
4. Select **Find buyers**, introduce your business, review the buyer’s trade reference and verify the supplier. Try one price increase per buyer and product. The premium buyer pays on 30-day credit. Choose payment terms, shared space (LCL) or 20- or 40-foot full containers (FCL), and a forwarder. Freight depends on service and capacity. Volume and payload determine how many containers you need. Traders can take the proposed order to the bank for financing. Returning before the refresh restores your choices at current prices. Send the final quotation and get acceptance before signing.
5. At the Warehouse, check the HS reference, packing list, invoice currency, units and total. View the shipment file to download a sample invoice. At the Port, arrange dispatch, track the sailing, check customs and confirm delivery.
6. Reconcile payments at the Bank, then close the file at the Office to unlock new lots. The archive keeps original quotes and document records. The Ledger exports company cash movements as CSV.

## Buyer discovery and supplier checks

- Choose a product, then use **Find buyers** to search the B2B directory or meet a distributor at the Harbor trade fair. Imports need a local customer. Exports need an overseas buyer. An introduction specifies the product, volume and destination. Sending a general catalogue prompts a request for more information.
- Read the enquiry and check a trade reference before selecting the buyer. Compare the payment terms and previous transactions. The game adjusts the likelihood of partial collection on exposed credit sales using the simulated reference and past payment record.
- Check the invoice name against the registry, confirm the beneficiary through an independent callback and submit a sample when requested. Mismatches block that supplier for the listing. Compare the other supplier, repeat the checks and review any cost or timing change.
- Send a simulated sales quotation. The buyer accepts a complete quote at the negotiated terms. Changing the order requires fresh acceptance before you can sign a contract or agency mandate.
- **Office** and **Files → Contacts** show your business relationships, completed transactions, payment shortfalls and matching live opportunities. Contact history survives the 12-hour refresh. New orders require fresh checks. Older shipments with recorded counterparties populate the book on upgrade.

All enquiries, references, messages, registry checks, callbacks and samples are fictional and resolve immediately in the browser. No external parties receive anything. The scenarios teach initial screening and simplify the evidence, costs and legal requirements of a real transaction.

## Trade refreshes

- The Trade board opens 12 orders every 12 real hours at **00:00 and 12:00 UTC**. The countdown uses the device clock and keeps its schedule across reloads and time away. Practice mode and time skips cannot speed it up.
- Six import and six export offers appear each time. Four consecutive boards cover 48 different products. When a product returns, the port, counterparties, quantity and price change.
- Signing an offer removes it from the board, the vendor’s stall and the bank’s list of available quotes. Closing the shipment cannot reopen the same offer. If you take every offer, wait until the next refresh.
- At refresh, unsigned offers, enquiries, supplier checks, negotiations and their saved bank quotes expire. Active shipments, accepted loans and past records keep their terms. Older saves keep signed contracts and clear unsigned quotes from the previous market.

## Time and money

- Tap the time in the city or market, or open **Settings → City clock & seasons**. Wait for dawn, noon, dusk, night or the next season. Each country's ports use a representative time zone. Sunrise and sunset hours are approximate. Seasonal lighting, flowers, leaves, snow and monsoon rain follow the game calendar. Australia uses Southern Hemisphere seasons. India and Singapore have separate monsoon calendars. Turn animations off for still scenes.
- Real time follows the device clock. Practice mode advances one game hour per real minute, so a full day lasts 24 minutes. Choose either pace in Settings. Both clocks keep running while you’re away. Skipping reviews, production, voyages, payment waits or seasons advances rent and loan interest. Switch to real time before leaving a practice career for a long period.
- Home manages a separate personal wallet. It starts with savings equal to 5% of the initial business capital. Rent and living costs are deducted every 30 game days. Unpaid bills appear as a negative wallet. Transfer an owner draw at the Bank between shipments. Neither personal spending nor loan proceeds count as shipment earnings.
- Existing careers keep trade history, documents, clock and active quotes. Existing loans keep their original rates and dates. Overdue stages are applied on opening the save.

## Business credit

The simulated bank uses only the character's records. India shows a CIBIL-style score. All countries use the same fictional 300–900 scale and game rules. No personal financial details are requested and no credit bureau is contacted.

- Apply after opening the business account. Choose working capital, a supplier purchase or freight and customs. Cargo costs need a quote or an unpaid contractual expense. Agents can request working capital. Personal spending is ineligible.
- The bank reviews the founder's score, household bills, registration, business age, reputation, cash, recent results and purpose. Unpaid household bills add two percentage points to the annual rate. Review the decision and borrowing cost before accepting.
- Repay manually within 60 days. Interest accrues on outstanding principal using actual days over 365. Partial payments cover the fee first, then interest, then principal. Shipment costs are reserved for payment. Owner withdrawals exclude outstanding principal.

| Time overdue | Credit change | Reputation change | Additional consequence |
| --- | ---: | ---: | --- |
| Just past due | −25 | −5 | Owner withdrawals freeze. The annual rate rises by six percentage points. |
| 30 days | −35 | −5 | A one-time fee of 1% of remaining principal is added. |
| 60 days | −45 | −8 | Recovery begins. New loans stay frozen for 30 days after repayment. |
| 90 days | −65 | −12 | Default triggers collection of up to 30% of each positive shipment result. The freeze extends to 90 days after payoff. |

Penalties accumulate once per stage, even across time jumps and offline periods. Repaying on time after at least seven days adds 15 points. Once debt is cleared, a profitable shipment with full collection adds four points while the score is below 750. A new loan requires at least 600 points and an expired freeze.

## Optional market feeds in local Python mode

The Python server requests Yahoo Finance chart data for 29 indices and Brent futures, Frankfurter daily USD-based rates, and RSS headlines from gCaptain, The Loadstar, FreightWaves, BBC Business and Supply Chain Dive. It checks about every ten minutes while running. The client polls this server every two minutes. Quotes can lag or reflect a prior close. The market window shows source times, article links and the FX date. Feeds may be unavailable in some regions. Individual failed requests retain their most recent data, starting from the included dated snapshot. Use `python3 server.py --snapshot` to update that file manually.

The ticker is informational. Currency rates at settlement can change profit. The latest qualifying maritime headline from the past week affects new freight offers. Disruption keywords add 10% and easing keywords subtract 6%. The game also applies 0.3 times the percentage change in Brent, limited to four percentage points. Recent tariff headline keywords can add two percentage points to simulated import duty or remove one. The twice-daily trade refresh adjusts supplier costs and buyer demand. These effects are teaching scenarios. A headline match does not establish a real impact on a specific route. Advancing the game clock cannot fetch future data. Check data provider terms and licensing before public distribution.

## Scope of the simulation

- Six profiles cover a domestic US LLC, Indian private company, Great Britain limited company, Singapore local company, Canadian federal corporation and Australian proprietary company. The 18 selectable fictional cities share the same illustrated harbor and playable district.
- Each scenario assumes ordinary commercial goods, an established local presence, a broker and simplified approvals. Rules are curated in `public/rules.js` with official references and do not update automatically. Check current product, origin, licensing, tariff, sanctions, banking, insurance, tax and local requirements for any real transaction.
- Orders, starting balances, freight, taxes, counterparties, transit days and goods prices are exercises. Customs rates are illustrative. The game treats import taxes as costs without later input credit. Most business overhead, bank charges, inspection holds and official filings are outside this exercise.
- Signed imports have a confirmed local resale and use FCA at the supplier depot. Exports have a domestic source and use CIP at a named foreign terminal. The game uses USD for most international invoices and EUR for US-based players. Cash flows are recorded in the local currency.
- Advance payment discounts the international invoice by 3.5%. A documentary credit charges a modeled 1.2% bank fee and requires full importer collateral. Compliant presentation settles at dispatch. Thirty-day open account adds a 5.5% premium to the international invoice and exposes exporters to partial collection. A premium local buyer can also pay only 80% of a resale on credit. This does not reduce the importer’s debt to the overseas supplier.
- Sales agents do not take title or act as customs brokers. Their example mandate pays a percentage of the amount collected less freight, after collection and delivery. The rate starts at 4% and rises by 0.25 percentage points per tier.
- Only one contract is active at a time. Elapsed wall time continues between visits. User decisions and payment reconciliation wait for the player. This is an educational prototype and cannot reproduce every national regulation or provide execution-grade market data.

## Verification and code

Run `node test.mjs` with Node 22.18+ to exercise 5,184 trade combinations and 288 additional contract and default cases, plus real-time trade rotation, duplicate prevention, country-specific setup, vendor discounts, cash reconciliation, loan decisions, default and recovery, old saves, time zones and seasons. Node is optional for playing.

The Python server uses the standard library. The frontend uses native JavaScript modules, SVG sprites and canvas animations. City and stall navigation live in `public/city.js`, `public/district.js` and `public/market.js`. Personal finance and filings live in `public/career.js`. Business loans use `public/credit.js` and `public/bank.js`. The trade schedule and product catalogue live in `public/listings.js`. Buyer outreach, verification and the contact book use `public/partners.js` and `public/prospect-ui.js`. Pricing and cargo capacity live in `public/exchange.js`. Trade settlement is in `public/engine.js`. The calendar and lighting use `public/clock.js` and `public/weather.js`. The interface is in `public/app.js` and country profiles are in `public/rules.js`. Font licenses are included under `public/fonts`.
