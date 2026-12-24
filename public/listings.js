// Trade windows are shared across ports. Nothing here reads the career clock.
import {day} from './clock.js'

export const windowMs=day/2
export const periodAt=(time=Date.now())=>Math.floor(time/windowMs)
export const endsAt=period=>(period+1)*windowMs

// Each stall has eight stock lines in two groups of four.
// Product, illustrative HS heading, cartons, units/carton, USD/unit,
// base freight, volume (m³), gross weight (kg), specification.
const goods=[
 [
  ['Cotton towels','6302.60',120,20,3.2,840,12,1650,'Cotton terry bath linen, 500 gsm.'],
  ['Linen tablecloths','6302.59',100,12,8.8,880,10,1020,'Woven flax table linen, 140 × 220 cm.'],
  ['Cotton sheets','6302.31',140,10,7.9,900,13,1510,'Plain cotton fitted sheets, unprinted.'],
  ['Wool throws','6301.20',80,10,16.4,1160,14,1300,'Non-electric wool blankets with fringed edges.'],
  ['Cotton blankets','6301.30',90,10,10.2,975,11,1480,'Woven cotton blankets, non-electric.'],
  ['Kitchen towels','6302.91',160,50,1.12,820,10,1250,'Flat-weave cotton tea towels, non-terry.'],
  ['Cotton curtains','6303.91',120,8,12.5,1130,14,1350,'Woven cotton window drapes, sold in pairs.'],
  ['Cushion covers','6304.92',150,25,2.8,940,10,1140,'Woven cotton covers without filling.']
 ],[
  ['Ballpoint pens','9608.10',60,500,.26,610,4,580,'Retractable ballpoint pens, blue ink.'],
  ['Graphite pencils','9609.10',130,600,.12,660,5,720,'Wood-cased HB pencils, unsharpened.'],
  ['Letter envelopes','4817.10',120,1000,.065,630,6,910,'Plain self-sealing paper envelopes.'],
  ['Pocket diaries','4820.10',100,60,1.65,740,6,1310,'Casebound diaries with ruled pages.'],
  ['Notebooks','4820.10',180,50,1.15,785,7,2450,'Casebound ruled notebooks, 120 pages.'],
  ['Felt markers','9608.20',90,300,.38,675,6,680,'Fibre-tip markers with water-based ink.'],
  ['Paper folders','4820.30',160,200,.27,780,9,1450,'Manila document folders, A4.'],
  ['Pencil sharpeners','8214.10',80,400,.31,685,5,760,'Single-hole manual sharpeners with metal blades.']
 ],[
  ['Ceramic mugs','6912.00',160,20,3.6,1350,10,1600,'Glazed stoneware mugs, 350 ml.'],
  ['Porcelain bowls','6911.10',120,24,4.6,1450,13,1810,'Stackable porcelain serving bowls.'],
  ['Stoneware plates','6912.00',160,18,4.3,1360,12,1990,'Glazed non-porcelain dinner plates.'],
  ['Terracotta planters','6914.90',180,12,5.7,1580,20,3130,'Unglazed clay plant pots with drainage holes.'],
  ['Porcelain plates','6911.10',180,20,3.35,1290,16,2520,'Porcelain dinner plates in padded sleeves.'],
  ['Stoneware jugs','6912.00',150,10,8.2,1410,15,1990,'One-litre glazed ceramic pitchers.'],
  ['Porcelain teapots','6911.10',120,10,10.5,1490,17,1610,'Porcelain teapots with fitted lids.'],
  ['Earthenware dishes','6912.00',160,15,4.95,1440,14,2450,'Non-porcelain serving dishes, glazed finish.']
 ],[
  ['Telescopic umbrellas','6601.91',100,20,6.5,1060,9,1200,'Folding umbrellas with telescopic shafts.'],
  ['Daypacks','4202.92',110,10,11.7,1100,16,1120,'Lightweight woven polyester backpacks.'],
  ['Cabin cases','4202.12',130,4,25.5,1580,23,1760,'Rigid ABS suitcases, nested for transport.'],
  ['Rain umbrellas','6601.99',120,20,5.15,950,11,1520,'Full-length umbrellas with fixed shafts.'],
  ['Canvas duffels','4202.92',130,10,8.8,980,13,1160,'Travel bags with cotton canvas outer surfaces.'],
  ['Toiletry bags','4202.92',110,40,2.6,840,8,950,'Travel kits with woven nylon exteriors.'],
  ['Leather luggage tags','4205.00',95,100,1.23,760,5,560,'Finished leather tags with buckle straps.'],
  ['Passport wallets','4202.31',100,25,5.4,860,6,670,'Pocket cases with leather outer surfaces.']
 ],[
  ['Steel fasteners','7318.15',250,200,.34,1640,8,5200,'Threaded machine bolts.'],
  ['Flat washers','7318.22',180,1000,.062,1190,6,3900,'Non-locking steel washers, zinc plated.'],
  ['Steel rivets','7318.23',170,600,.13,1240,6,4460,'Solid steel rivets with round heads.'],
  ['Wood screws','7318.12',200,600,.095,1170,7,3800,'Countersunk steel screws for joinery.'],
  ['Steel nuts','7318.16',130,500,.18,1090,6,4100,'Threaded hexagonal steel nuts.'],
  ['Spring washers','7318.21',160,700,.11,1150,6,4010,'Split-ring locking washers, spring steel.'],
  ['Cotter pins','7318.24',160,500,.15,1080,5,3240,'Zinc-coated split pins for machinery.'],
  ['Door hinges','8302.10',180,100,.85,1320,8,4640,'Steel butt hinges, satin finish.']
 ],[
  ['Glass tumblers','7013.37',400,20,2.8,1730,21,3100,'Non-stem drinking glasses, ordinary soda-lime glass.'],
  ['Glass jars','7010.90',230,24,1.85,1390,17,2520,'Wide-mouth glass packing jars without lids.'],
  ['Stemmed glasses','7013.28',200,18,3.45,1530,19,1750,'Clear stemware, non-crystal glass.'],
  ['Glass carafes','7013.49',180,12,6.6,1640,20,2670,'Table carafes made of ordinary glass.'],
  ['Glass bottles','7010.90',250,50,.94,1270,25,3800,'Empty non-sterile glass packing bottles.'],
  ['Glass vases','7013.99',160,12,6.7,1480,19,2440,'Decorative soda-lime glass vases.'],
  ['Glass serving bowls','7013.49',180,16,4.65,1550,18,2930,'Pressed glass bowls, non-crystal.'],
  ['Glass stoppers','7010.20',140,200,.42,950,7,1330,'Ground-glass closures for bottles.']
 ]
]

// Foreign port, base voyage days, standard and alternate counterparties.
const routes=[
 [
  ['Izmir, Türkiye',18,'Ege Home Textiles','Ada Linen'],
  ['Chattogram, Bangladesh',24,'Surma Weaves','Delta Looms'],
  ['Alexandria, Egypt',20,'Nile Linens','Lotus Cotton'],
  ['Karachi, Pakistan',22,'Indus Looms','Harbor Weaving']
 ],[
  ['Rotterdam, Netherlands',15,'North Quay Stationery','Rhine Supplies'],
  ['Antwerp, Belgium',17,'Linden Office','Scheldt Paper'],
  ['Osaka, Japan',23,'Aki Stationery','Nori Books'],
  ['Valencia, Spain',19,'Sol Office','Luna Supplies']
 ],[
  ['Porto, Portugal',20,'Lume Ceramics','Maré Stoneware'],
  ['Genoa, Italy',19,'Riva Clay','Alta Ceramica'],
  ['Laem Chabang, Thailand',24,'Siam Kilns','Lotus Pottery'],
  ['Valencia, Spain',18,'Terra Kilns','Costa Ceramics']
 ],[
  ['Yokohama, Japan',24,'Hoshi Retail','Kumo Stores'],
  ['Dubai, UAE',20,'Dune Travel','Palm Outfitters'],
  ['Auckland, New Zealand',26,'Kauri Retail','Fern Travel'],
  ['Busan, South Korea',21,'Hilltop Stores','Dara Travel']
 ],[
  ['Busan, South Korea',21,'Haedo Industrial','Han River Tools'],
  ['Kaohsiung, Taiwan',23,'Pine Works','Pacific Steel'],
  ['Bremen, Germany',18,'Weser Parts','North Forge'],
  ['Hai Phong, Vietnam',25,'Red River Metals','Bay Tools']
 ],[
  ['Hamburg, Germany',19,'Nordlicht Kitchens','Hafen Hospitality'],
  ['Le Havre, France',17,'Bleu Table','Seine Kitchens'],
  ['Barcelona, Spain',18,'Cobalt Dining','Ramblas Hotels'],
  ['Oslo, Norway',21,'Fjord Kitchens','Spruce Living']
 ]
]
const checks=['Check fibre labelling.','Check packaging and labelling.','Check glaze and intended use.','Verify materials and origin.','Check grades and trade remedies.','Allow for breakage and check intended use.']

function listing(id,period){
 const group=id%6,second=id>=6
 // Each of the eight lines appears once over four consecutive windows.
 const index=(second?4:0)+(period*(second?3:1)+group)%4
 const [product,code,baseCartons,pack,basePrice,freight,cube,kg,description]=goods[group][index]
 const visit=Math.floor(period/4)
 const [port,days,partner,alternate]=routes[group][(visit+period+group+(second?2:0))%4]
 // On return, change the route, carton count and price independently.
 const cartons=baseCartons+(visit*13+id*7)%41-20
 const scale=cartons/baseCartons
 const unit=basePrice*(9500+(visit*157+id*83)%1001)/10000
 return {id,key:period+'-'+id,product,code,way:group%2?'Export':'Import',port,partner,alternate,
   spec:description+' '+cartons+' cartons per lot. '+checks[group],qty:pack*cartons,unit,
   shipping:Math.round(freight*scale*days/routes[group][0][1]),days,
   duty:[.07,.05,.09,.06,.065,.045][group],cube:Math.ceil(cube*scale),kg:Math.ceil(kg*scale)}
}

let cachedPeriod,board
export function listings(period=periodAt()){
 if(period!==cachedPeriod){
  board=Array.from({length:12},(_,i)=>listing(i,period))
  cachedPeriod=period
 }
 return board
}

export function available(s,item){
 return !!item&&item.key!==s.deal?.market?.key&&!s.history.some(d=>d.market?.key===item.key)
}
export const openListings=s=>listings().filter(item=>available(s,item))

export function syncMarket(s){
 const period=periodAt()
 if(s.marketPeriod===period)return false
 s.marketPeriod=period
 s.bids={}
 s.haggles={}
 s.research={}
 delete s.financeQuote
 return true
}
