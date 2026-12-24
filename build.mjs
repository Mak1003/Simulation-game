// Build with Node 22. The standalone deploy contains no local research snapshot.
import {cpSync,readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs'
import {basename,resolve,join} from 'node:path'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('.',import.meta.url))
const target=resolve(process.argv[2]||'dist')
if(existsSync(join(target,'snapshot.json')))throw Error('Use a clean output directory without a research snapshot.')
mkdirSync(target,{recursive:true})
cpSync(join(root,'public'),target,{recursive:true,filter:path=>basename(path)!=='snapshot.json'})
const html=join(target,'index.html')
const page=readFileSync(html,'utf8')
if(!page.includes('data-market="local"'))throw Error('Missing local market marker')
writeFileSync(html,page.replace('data-market="local"','data-market="beta"'))
console.log('Static beta ready in',target)
