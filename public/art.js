// Original low-resolution sprites. All paths use a square pixel grid.
function sprite(width,height,body,cls='icon') {
  return `<svg class="${cls}" aria-hidden="true" viewBox="0 0 ${width} ${height}" fill="currentColor" shape-rendering="crispEdges">${body}</svg>`
}
const paths={
  map:'M0 3l5-2 6 2 5-2v12l-5 2-6-2-5 2zM2 5v7l2-1V4zM6 4v7l4 1V5zM12 5v7l2-1V4z',
  home:'M1 7h2V5h2V3h2V1h2v2h2v2h2v2h2v2h-2v6H9v-5H7v5H3V9H1z',
  hall:'M0 5h3V3h3V1h4v2h3v2h3v2H0zM2 8h2v5H2zM7 8h2v5H7zM12 8h2v5h-2zM0 14h16v2H0z',
  bank:'M3 1h10v2h2v10h-2v2H3v-2H1V3h2zM7 2v2H5v5h4v1H5v2h2v2h2v-2h2V7H7V6h4V4H9V2z',
  box:'M1 3h14v11H1zM3 5v7h10V5H9v3H7V5z',
  stall:'M2 1h12v2h1v2h1v3h-2v7H2V8H0V5h1V3h1zM4 8v5h3V9h4v4h1V8h-2V7H9v1H7V7H6v1z',
  arrow:'M2 7h9V5H9V3h3v2h2v2h2v2h-2v2h-2v2H9v-2h2V9H2z',
  back:'M15 7H5V5h2V3H4v2H2v2H0v2h2v2h2v2h3v-2H5V9h10z',
  down:'M1 5h3v2h3v2h2V7h3V5h3v3h-2v2h-2v2H9v2H7v-2H5v-2H3V8H1z',
  chevron:'M5 2h3v2h2v2h2v4h-2v2H8v2H5v-3h2V9h2V7H7V5H5z',
  speaker:'M1 6h3V4h2V2h2v12H6v-2H4v-2H1zM10 5h2v6h-2zM12 2h2v2h-2zM14 4h2v8h-2zM12 12h2v2h-2z',
  mute:'M1 6h3V4h2V2h2v12H6v-2H4v-2H1zM10 5h2v2h-2zM12 7h2v2h-2zM14 5h2v2h-2zM10 9h2v2h-2zM14 9h2v2h-2z',
  settings:'M6 0h4v2h2V1h2v1h1v2h-1v2h2v4h-2v2h1v2h-1v1h-2v-1h-2v2H6v-2H4v1H2v-1H1v-2h1v-2H0V6h2V4H1V2h1V1h2v1h2z M6 5v1H5v4h1v1h4v-1h1V6h-1V5z',
  book:'M0 2h6v1h1v1h2V3h1V2h6v11h-6v1H6v-1H0zM2 4v7h3v1h2V6H6V5H5V4zM14 4h-3v1h-1v1H9v6h2v-1h3z',
  close:'M2 2h3v2h2v2h2V4h2V2h3v3h-2v2h-2v2h2v2h2v3h-3v-2H9v-2H7v2H5v2H2v-3h2V9h2V7H4V5H2z',
  check:'M1 7h2v2h2v2h1V9h2V7h2V5h2V3h3v3h-2v2h-2v2H9v2H7v2H4v-2H3v-1H1z',
  news:'M1 2h12v3h3v8h-1v1H2v-1H1zM3 4v2h8V4zM3 8v4h3V8zM7 8v1h4V8zM7 11v1h4v-1zM13 7v5h1V7z',
  market:'M1 9h3v6H1zM6 6h3v9H6zM11 2h3v13h-3z',
  chart:'M0 12h2v-2h2V8h2V6h2v2h2V6h2V4h-2V2h6v6h-2V7h-1v2h-2v2H8V9H6v2H4v2H2v1H0z',
  lock:'M5 1h6v1h1v1h1v4h1v8H2V7h1V3h1V2h1z M6 3v1H5v3h6V4h-1V3z M7 9v3h2V9z',
  star:'M7 0h2v3h1v2h6v2h-2v2h-2v3h1v3h-3v-2H6v2H3v-3h1V9H2V7H0V5h6V3h1z',
  document:'M2 1h8v1h2v2h2v11H2z M4 3v10h8V6H9V3z M5 7h6v1H5z M5 10h5v1H5z',
  case:'M5 2h6v3h4v9H1V5h4z M7 4v1h2V4z M3 7v1h4v2h2V8h4V7z',
  ship:'M7 1h2v2h3v5h2v1h2v2h-2v2h-2v1H4v-1H2v-2H0V9h2V8h2V3h3z M6 5v2h1V6h2v1h1V5z',
  clock:'M4 0h8v2h2v2h2v8h-2v2h-2v2H4v-2H2v-2H0V4h2V2h2z M5 2v1H3v2H2v6h1v2h2v1h6v-1h2v-2h1V5h-1V3h-2V2z M7 4h2v4h3v2H7z',
  info:'M4 1h8v1h2v2h1v8h-1v2h-2v1H4v-1H2v-2H1V4h1V2h2z M5 2v1H3v2H2v6h1v2h2v1h6v-1h2v-2h1V5h-1V3h-2V2z M7 4h2v2H7z M7 7h2v5H7z'
}
export const icon=(id)=>sprite(16,16,`<path fill-rule="evenodd" d="${paths[id]}"/>`)
export const ship=sprite(39,31,`
<path fill="#091931" d="M26 1h3v4h3v3h3v8h4v4h-2v3h-2v3h-2v2H6v-2H4v-3H2v-4H0v-6h4V9h8V6h10v3h2V5h2z"/>
<path fill="#ffcf43" d="M6 11h7v5H6zM14 8h6v4h-6z"/><path fill="#ef7f22" d="M7 12h1v4H7zM10 12h1v4h-1zM15 9h1v3h-1zM18 9h1v3h-1z"/>
<path fill="#e84728" d="M14 13h8v4h-8z"/><path fill="#fff9e6" d="M26 7h4v3h3v7H24v-7h2zM2 15h8v2h3v2h22v2H12v-2H4v-1H2z"/>
<path fill="#4ccdee" d="M26 12h2v2h-2zM30 12h2v2h-2z"/>
<path fill="#fa5c32" d="M5 20h5v2h23v2H9v-1H6z"/>
<path fill="#091931" d="M1 26h6v-1h4v1h6v-1h5v1h5v-1h5v1h6v4h-5v1h-6v-1h-5v1h-5v-1h-6v1H6v-1H1z"/>
<path fill="#53e6ff" d="M2 27h5v-1h3v1h7v-1h4v1h7v-1h3v1h6v2h-5v-1h-5v1h-5v-1h-6v1h-5v-1H6v1H2z"/>`,'cargo-ship')
export const city=sprite(23,18,`
<path fill="#90d6ff" d="M1 8h6v9H1zM8 3h2V1h2v2h2v14H8zM15 6h5v3h2v8h-7z"/>
<path fill="#4189d2" d="M6 9h1v8H6zM12 4h2v13h-2zM19 9h3v8h-3zM1 15h21v2H1z"/>
<path fill="#254277" d="M3 10h2v1H3zM3 13h2v1H3zM9 6h2v1H9zM9 9h2v1H9zM9 12h2v1H9zM16 8h2v1h-2zM16 11h2v1h-2zM16 14h2v1h-2z"/>
<path fill="#ffe08a" d="M3 10h2v1H3zM9 9h2v1H9zM16 14h2v1h-2z"/><path fill="#b9ecff" d="M0 16h23v1H0z"/>`,'sprite')
export const cash=sprite(26,19,`
<path fill="#113228" d="M0 5h4V3h6V1h9v2h2v2h3v2h2v7h-4v2h-7v2H6v-2H3v-2H0z"/>
<path fill="#26a261" d="M1 7h4V5h6V3h7v1h2v2h3v2h2v5h-4v2h-7v2H7v-2H4v-2H1z"/>
<path fill="#83f8a1" d="M1 7h4V5h6V3h7v1h2v2h3v2h2v1h-4v2h-6v2H8v-2H4V9H1z"/>
<path fill="#177853" d="M5 7h4V6h3V5h5v1h2v2h-2v1h-3v1h-4V9H7V8H5z"/>
<path fill="#f2b543" d="M9 4h4v2h3v2h3v2h-2v5h-3v-4h1V9h-3V7H9z"/><path fill="#ffef9b" d="M8 4h4v2h2v2h3v3h-3V9h-3V7H8z"/>`,'sprite')
export const pin=sprite(15,19,`
<path fill="#ffd059" d="M4 1h7v1h2v2h1v7h-2v2h-1v2H9v2H8v1H7v-1H6v-2H4v-2H3v-2H1V4h1V2h2z"/><path fill="#f59329" d="M12 5h2v6h-2v2h-1v2H9v2H8v1H7v-4h2v-2h1v-2h2z"/><path fill="#172844" d="M6 5h3v1h1v3H9v1H6V9H5V6h1z"/><path fill="#fff8b9" d="M4 2h5v1H4zM3 3h1v2H3z"/>`,'sprite')
const flagPaths={
 US:'<path fill="#ef564e" d="M0 0h30v2H0zM0 4h30v2H0zM0 8h30v2H0zM0 12h30v2H0zM0 16h30v2H0z"/><path fill="#3655a5" d="M0 0h14v10H0z"/><path fill="white" d="M2 1h2v2H2zM6 1h2v2H6zM10 1h2v2h-2zM4 4h2v2H4zM8 4h2v2H8zM2 7h2v2H2zM6 7h2v2H6zM10 7h2v2h-2z"/>',
 IN:'<path fill="#ff9837" d="M0 0h30v6H0z"/><path fill="#2fb45c" d="M0 12h30v6H0z"/><circle cx="15" cy="9" r="2.6" fill="#0941a8"/>',
 CA:'<path fill="#e13639" d="M0 0h7v18H0zM23 0h7v18h-7zM15 2l2 4 2-1-1 4 3-1-2 4h-3v4h-2v-4h-3L9 8l3 1-1-4 2 1z"/>',
 GB:'<path fill="#153479" d="M0 0h30v18H0z"/><path stroke="#fff" stroke-width="4" d="M0 0l30 18M0 18L30 0"/><path stroke="#e83245" stroke-width="2" d="M0 0l30 18M0 18L30 0"/><path stroke="#fff" stroke-width="6" d="M15 0v18M0 9h30"/><path stroke="#e83245" stroke-width="4" d="M15 0v18M0 9h30"/>',
 SG:'<path fill="#ef414e" d="M0 0h30v9H0z"/><circle fill="white" cx="6" cy="4.5" r="3.5"/><circle fill="#ef414e" cx="7.5" cy="4.5" r="3"/><path fill="white" d="M8 2h1v1H8zM7 4h1v1H7zM10 4h1v1h-1zM8 6h1v1H8zM10 6h1v1h-1z"/>'
}
flagPaths.AU='<path fill="#153479" d="M0 0h30v18H0z"/><g transform="scale(.5)">'+flagPaths.GB+'</g><path fill="white" d="M7 11h2v2h2v1H9v2H7v-2H5v-1h2zM21 3h2v2h-2zM18 8h2v2h-2zM25 7h2v2h-2zM22 13h2v2h-2z"/>'
export const flag=key=>sprite(30,18,'<path fill="#fff" d="M0 0h30v18H0z"/>'+flagPaths[key],'flag')
export function person(female=false) {
  const palette={h:'#291d32',b:'#673b32',s:'#ffa969',p:'#ffd292',c:female?'#dc5146':'#2677ab',l:female?'#ff8764':'#49b7e6',w:'#fff5dc',t:'#203052',a:'#122039',o:'#9d6240'}
  const rows=[
    '.......hhhhhh.......','.....hhbbbbbbhh.....','....hboooobbbbbh....','...hboobbbbbbbbbh...',
    female?'...hobbbbbhhhhbbh...':'..hhbbhhhhbbhhhh....',female?'...hbbbhppppsshbh...':'...hbhppppppppsh....',
    '...hbhppppppppsh....','...hbhpphhpphhsh....','...hshppphppphsh....','...hssppphppphsh....',
    female?'...hbsspppppppshh...':'....hsspppppppsh....',female?'..hbbhsspphhpshbh...':'.....hsspphhpsh.....',
    female?'..hbhhhssppsshbbbh..':'......hhssppsh......',female?'..hhhcwwsssshwwhhh..':'.....achwssswha.....',
    '....allcwppwclla....','...alllcwwwwcllla...','..alllclcwwclcllla..','..alclcccwwccclcca..',
    '..accaaccwwccaacca..','..assaaccwwccaassa..','..appaaccccccaappa..','...aaatttaatttaaa...',
    '.....atttaatt ta.....'.replace(' ',''),'.....att a..atta.....'.replace(' ',''),'.....aata..ataa.....','....ahhha..ahhha....','....aaaaa..aaaaa....']
  return sprite(20,27,rows.map((row,y)=>Array.from(row,(p,x)=>palette[p]?`<rect x="${x}" y="${y}" width="1" height="1" fill="${palette[p]}"/>`:'').join('')).join(''),'person')
}
