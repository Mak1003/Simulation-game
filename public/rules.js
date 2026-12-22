// This is a teaching model for ordinary, non-controlled goods by sea.
// Each profile uses one legal form, not every possible registration route.
export const sources={
 docs:'https://www.trade.gov/common-export-documents',
 terms:'https://www.trade.gov/know-your-incoterms',
 pay:'https://www.trade.gov/methods-payment',
 hs:'https://www.trade.gov/harmonized-system-hs-codes',
}
export const countries={
 US:{
   label:'United States', money:'USD', initial:50000, locale:'en-US', suffix:'LLC',
   cities:['Port Azure','Seabrook Point','Copperhaven'],
   auth:'U.S. Small Business Administration', base:'https://www.sba.gov/business-guide/launch-your-business/register-your-business',
   entity:'State LLC registration', setup:'File articles of organization with the state, name a registered agent and check state and local licences. This scenario uses a domestic LLC.',
   id:'Employer Identification Number', code:'EIN', idInfo:'Apply to the IRS after forming the LLC. An EIN is free. Our company uses this federal tax ID for banking and customs.',
   idLink:'https://www.irs.gov/businesses/small-businesses-self-employed/get-an-employer-identification-number',
   trade:'Importer record & customs bond', authority:'U.S. Customs and Border Protection',
   info:'For our formal ocean entries, arrange an importer record with CBP (Form 5106 as needed), a broker and a single-entry or continuous bond. Also screen exports for controls.',
   correct:'Set up the importer record and arrange a customs bond', wrong:'Buy a universal federal import licence',
   link:'https://www.ecfr.gov/current/title-19/chapter-I/part-142/subpart-A/section-142.4',
   inLink:'https://www.ecfr.gov/current/title-19/chapter-I/part-149/section-149.2',
   inDoc:'Importer Security Filing (ISF)', inText:'For this ocean load, the broker files the required advance ISF data before loading. Most elements are due at least 24 hours before lading. Entry and entry summary follow separately.',
   outDoc:'Electronic Export Information (EEI)', outText:'Our single Schedule B line is over US$2,500 and goes outside Canada. File through AES and obtain the Internal Transaction Number before loading. Licences and exemptions can change the rule.',
   outLink:'https://www.trade.gov/filing-your-export-shipments-through-automated-export-system-aes',
   release:'CBP entry and entry summary', tax:0
 },
 IN:{
   label:'India', money:'INR', initial:4000000, locale:'en-IN', suffix:'Pvt Ltd',
   cities:['Navira Bay','Port Sagarika','Varuna Quay'],
   auth:'National Single Window System',base:'https://www.nsws.gov.in/',
   entity:'Private company incorporation', setup:'Use SPICe+ to incorporate with the Registrar of Companies. This scenario assumes a second shareholder and director. Prepare the registered address and constitutional documents.',
   id:'Permanent Account Number', code:'PAN',idInfo:'Obtain the company PAN through the incorporation process. Register for GST where required. Our goods trader uses regular GST registration and works with an authorised dealer bank.',
   trade:'Importer Exporter Code (IEC)',authority:'Directorate General of Foreign Trade',
   info:'An IEC is generally required for commercial goods unless exempt. DGFT issues it separately using the firm’s PAN. Keep the firm’s bank details and address ready. Confirm or update the IEC every April–June.',
   correct:'Use the company PAN, bank details and address',wrong:'Use only the director’s personal ID',
   link:'https://www.dgft.gov.in/CP/?opt=iec-profile-management',
   inDoc:'Bill of Entry', inText:'Your broker prepares a Bill of Entry on ICEGATE with the invoice, packing list and transport details. Verify ITC(HS) policy, valuation, origin and applicable import conditions.',
   outDoc:'Shipping Bill', outText:'Check ITC(HS) export policy, bank AD code registration at the port and GST treatment. Your broker files the Shipping Bill through ICEGATE to obtain the Let Export Order. Reconcile proceeds with your bank afterwards.',
   inLink:'https://www.dgft.gov.in/CP/?opt=ft-policy',outLink:'https://www.dgft.gov.in/CP/?opt=ft-policy',
   release:'Bill of Entry and Out of Charge', tax:.12
 },
 GB:{
   label:'United Kingdom',money:'GBP',initial:40000,locale:'en-GB',suffix:'Ltd',
   cities:['Alderhaven','Kingswell Docks','Northmere Bay'],
   auth:'Companies House', base:'https://www.gov.uk/set-up-limited-company',
   entity:'Limited company incorporation',setup:'For our Great Britain company, verify director identity, identify directors, shareholders and people with significant control, prepare articles and register with Companies House.',
   id:'Unique Taxpayer Reference',code:'UTR',idInfo:'HMRC issues a company UTR after registration. Set up Corporation Tax when the company starts trading and check whether VAT registration applies.',
   trade:'GB EORI number',authority:'HM Revenue & Customs',
   info:'Our company is established in Great Britain and moves commercial goods outside the UK. Obtain an Economic Operators Registration and Identification number beginning with GB. Northern Ireland has separate rules.',
   correct:'Apply for a GB EORI with HMRC',wrong:'Use a Companies House number alone',link:'https://www.gov.uk/eori',
   inDoc:'UK import declaration',inText:'Give your agent a GB EORI, the commodity code, customs value, procedure and origin to prepare a Customs Declaration Service import entry. The carrier handles the entry summary declaration.',
   outDoc:'UK export declaration',outText:'Provide commodity code, procedure, value and GB EORI for the Customs Declaration Service. Obtain permission to progress before departure and retain proof of export.',
   inLink:'https://www.gov.uk/import-goods-into-uk',outLink:'https://www.gov.uk/export-goods',
   release:'CDS import entry and release',tax:.20
 },
 SG:{
   label:'Singapore',money:'SGD',initial:65000,locale:'en-SG',suffix:'Pte Ltd',
   cities:['Straits End','Port Meridia','Sunleaf Quay'],
   auth:'Accounting and Corporate Regulatory Authority',base:'https://www.acra.gov.sg/',
   entity:'Local company registration',setup:'Register a local company on Bizfile with ACRA. Provide a Singapore registered address, a constitution, shareholders and at least one ordinarily resident director.',
   id:'Unique Entity Number', code:'UEN', idInfo:'ACRA issues the entity a UEN on registration. Use it for dealings with government agencies. Check GST obligations with IRAS.',
   trade:'Customs Account activation',authority:'Singapore Customs',
   info:'A key person in the company must activate the entity’s Customs Account using its UEN. Appoint a Declaring Agent to apply for TradeNet permits in this scenario. Activation is free.',
   correct:'Activate the Customs Account using the UEN',wrong:'Ask the buyer for a personal permit',
   link:'https://www.customs.gov.sg/doing-business/getting-started/new-trader-registration/activate-update-terminate-customs-account/',
   inDoc:'TradeNet import permit',inText:'Check for controlled goods, appoint a Declaring Agent and obtain an In-Payment permit through TradeNet for this local consumption shipment. Account for GST before release.',
   outDoc:'TradeNet export permit',outText:'Check for controlled or strategic goods and have your Declaring Agent obtain the appropriate export permit through TradeNet before export.',
   inLink:'https://www.customs.gov.sg/doing-business/import-operations/import-operations-overview/',outLink:'https://www.customs.gov.sg/doing-business/export-operations/export-operations-overview/',
   release:'TradeNet permit and clearance',tax:.09
 },
 CA:{
   label:'Canada', money:'CAD', initial:70000,locale:'en-CA',suffix:'Inc.',
   cities:['Port Maple','Cedar Reach','Bluepine Bay'],
   auth:'Corporations Canada',base:'https://ised-isde.canada.ca/site/corporations-canada/en',
   entity:'Federal incorporation',setup:'File articles, identify directors, report individuals with significant control and register a Canadian office. Check extra-provincial registration where you operate.',
   id:'Business Number',code:'BN',idInfo:'Confirm the nine-digit federal Business Number for this corporation before opening program accounts. Check GST/HST registration.',
   trade:'CARM & RM program account',authority:'Canada Border Services Agency',
   info:'Register the business in the CARM Client Portal and enrol in the import-export program using the BN. Link the broker and arrange security if using release prior to payment.',
   correct:'Enrol in the RM program through CARM',wrong:'Use a GST/HST number as the entire import record',
   link:'https://www.canada.ca/en/border-services-agency/services/carm.html',
   inDoc:'Commercial Accounting Declaration',inText:'The broker prepares the release request and accounting details for CARM. The Commercial Accounting Declaration accounts for goods and is separate from the release request.',
   outDoc:'Canadian export declaration',outText:'This non-restricted shipment is over CAD 2,000 and destined outside the US. Obtain proof of report using CERS or another approved method before the marine reporting deadline.',
   inLink:'https://www.cbsa-asfc.gc.ca/import/guide-eng.html',outLink:'https://www.cbsa-asfc.gc.ca/services/export/guide-eng.html',
   release:'CBSA release and CARM accounting',tax:.05
 },
 AU:{
   label:'Australia', money:'AUD', initial:75000,locale:'en-AU',suffix:'Pty Ltd',
   cities:['Port Wattle','Coralhaven','Kestrel Sound'],
   auth:'Australian Securities and Investments Commission',base:'https://asic.gov.au/for-business/registering-a-company/',
   entity:'Proprietary company registration',setup:'Set up a proprietary company with ASIC. Confirm director IDs, at least one Australian resident director and a registered office. ASIC issues the ACN.',
   id:'Australian Business Number',code:'ABN',idInfo:'Apply to the Australian Business Register for an ABN for this Australian enterprise. Check the GST registration threshold and confirm company tax registration.',
   trade:'Broker authority & import file',authority:'Australian Border Force',
   info:'Australia has no general importer licence. Our trader authorises a licensed customs broker, checks import restrictions and biosecurity conditions, and prepares commercial declarations using its ABN.',
   correct:'Check restrictions and authorise a licensed broker',wrong:'Pay for a universal import licence',
   idLink:'https://business.gov.au/registrations/register-for-an-australian-business-number-abn',
   link:'https://www.abf.gov.au/importing-exporting-and-manufacturing/importing/how-to-import/import-declaration',
   inDoc:'Import Declaration (N10)',inText:'Our consignments exceed AUD 1,000 and enter home consumption. The broker prepares an N10 import declaration and checks BICON biosecurity conditions before dispatch.',
   outDoc:'Export Declaration',outText:'Our goods exceed AUD 2,000. Lodge an Export Declaration in the Integrated Cargo System and obtain an Export Declaration Number. Check permit requirements even below this threshold.',
   outLink:'https://www.abf.gov.au/importing-exporting-and-manufacturing/exporting/how-to-export/export-requirements',
   release:'ABF and biosecurity clearance',tax:.10
 }
}
export function steps(profile){
 const c=countries[profile.country]
 return [
  {name:'Founder documents',body:'Gather proof of identity and a registered office address. Use a fictional identity here. The registrar and bank may need evidence of who ultimately owns or controls the business.',ask:'Which records belong in the founder file?',good:'Identity, address and ownership records',bad:'Only a packing list',link:c.base,source:c.auth},
  {name:c.entity,body:c.setup,company:true,link:c.base,source:c.auth},
  {name:c.code+' confirmation',body:c.idInfo,ask:'Which identifier goes into the company file?',good:c.id+' ('+c.code+')',bad:'A shipment tracking number',link:c.idLink||c.base,source:c.idLink?'Tax registration guidance':c.auth},
  {name:'Business bank account',body:'Give the bank your company record, tax details and beneficial ownership evidence. Review foreign currency fees and verify any change in payment instructions by calling a known contact.',ask:'A supplier emails new account details. What do you do?',good:'Verify independently before paying',bad:'Reply to the email and transfer immediately',link:sources.pay,source:'International Trade Administration'},
  profile.role==='trader'?{name:c.trade,body:c.info,ask:'How should this company prepare to trade goods?',good:c.correct,bad:c.wrong,link:c.link,source:c.authority}:
  {name:'Sales agency agreement',body:'You introduce buyers for a principal. Agree on territory, fee basis, payment trigger and authority in writing. You do not take title or act as a customs broker. Your principal handles local requirements including '+c.trade+'. '+c.info,ask:'Who is responsible for customs in this agreement?',good:'The principal, with its appointed broker',bad:'The sales agent personally',link:c.link,source:c.authority}
 ]
}
