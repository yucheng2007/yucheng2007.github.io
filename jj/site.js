'use strict';
(()=>{
const $=(s,p=document)=>p.querySelector(s),$$=(s,p=document)=>Array.from(p.querySelectorAll(s))
const normalize=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/\s+/g,'')
const pathname=p=>{try{return decodeURIComponent(new URL(p,location.origin).pathname).replace(/\/?$/,'/')}catch{return p}}
const base=new URL('../',document.currentScript.src).pathname
const project=base==='/'?'':base.slice(0,-1)
const storageKey=key=>project?project+':'+key:key
const current=pathname(location.pathname)
const openPage=p=>{if(p&&p.startsWith('/')&&!p.startsWith('//'))location.assign(project+p)}
const old=location.hash.match(/^#\/([^?]*)(.*)$/)
if(old&&current===base){
 const routes={'books':'books','archive':'blog','saved':'saved','about':'about'}
 const k=old[1]
 if(routes[k]){location.replace(base+routes[k]+'/'+old[2]);return}
 if(k.startsWith('read/')){location.replace(base+'blog/'+k.slice(5).replace(/\//g,'')+'/');return}
}
const make=(tag,label,attrs={})=>{const e=document.createElement(tag);e.textContent=label;Object.keys(attrs).forEach(k=>e.setAttribute(k,attrs[k]));return e}
let hideTimer
const announce=s=>{const a=$('#live');a.textContent=s;clearTimeout(hideTimer);hideTimer=setTimeout(()=>a.textContent='',2450)}
function get(key,fallback){try{return localStorage.getItem(storageKey(key))??fallback}catch{return fallback}}
function put(k,v){try{localStorage.setItem(storageKey(k),v);return true}catch{return false}}
let saved=new Set()
try{saved=new Set(JSON.parse(get('jj-local-reads','[]')).map(s=>pathname(s.startsWith('/')?s:base+'blog/'+s+'/')))}catch{}
// Only transfer visible bookmarks on the same browser. Anonymous identifiers remain isolated.
if(!project && !get('jj-import-v7-reads','')){
 try{
  const prefix='/jj-blog-v7', before=localStorage.getItem(prefix+':jj-local-reads')
  if(before){
   const permitted=new Set(["/blog/2026-annual-review/","/blog/2026-reading-review/","/blog/ai-agent-course-reflections/","/blog/b001_為了活下去/","/blog/b002_amazon稱霸全球的戰略/","/blog/b003_讀懂一本書/","/blog/b004_貝佐斯傳/","/blog/b005_金錢的真理/","/blog/b006_45的天堂/","/blog/b007_彼得原理/","/blog/b008_原則/","/blog/b009_器識/","/blog/b010_原來你才是絆腳石/","/blog/b011_peopleware/","/blog/b012_父母的語言/","/blog/b013_原子習慣/","/blog/b014_人生路引/","/blog/b015_鋼鐵人馬斯克/","/blog/b016_子彈思考整理術/","/blog/b017_scrum/","/blog/b018_airbnb-創業生存法則/","/blog/b019_德國幼兒園原來這樣教/","/blog/b020_史丹佛大學的情緒修復運動課/","/blog/b021_窮查理的普通常識/","/blog/b022_斜槓青年/","/blog/b023_40-歲一定要養成的關鍵習慣/","/blog/b024_告別瀑布擁抱-scrum/","/blog/b025_不是孩子愛鬧情緒是他想說卻不會說德國幼兒園的小小孩自我表達課/","/blog/b026_跑出全世界的人/","/blog/b027_矽谷最夯產品專案管理全書/","/blog/b028_可以善良但你要有底線不當好人/","/blog/b029_ogsm-打造高敏捷團隊/","/blog/b030_bcg-問題解決力/","/blog/b031_思考致富/","/blog/b032_最後吃才是真領導/","/blog/b033_給力/","/blog/b034_高產出的本事/","/blog/b035_零規則/","/blog/b036_快速抓重點過目不忘的閱讀術/","/blog/b037_the-great-scrummaster-中文版/","/blog/b038_不敗學習力/","/blog/b039_人生思考題/","/blog/b040_從-0-到-1/","/blog/b041_解決問題最簡單的方法/","/blog/b042_剛剛好的優雅-志玲姊姊修養之道/","/blog/b043_哪有工作不委屈不工作你會更委屈/","/blog/b044_如何閱讀一本書/","/blog/b045_這不是我們做事的方法/","/blog/b046_活出意義來/","/blog/b047_揭開設計模式的秘辛/","/blog/b048_超男進化論/","/blog/b049_上班辭職還是撐下去/","/blog/b050_快速瘦肚間歇性斷食減醣全書/","/blog/b051_偽魚販指南/","/blog/b052_停止抱怨的人生/","/blog/b053_投資最重要的事/","/blog/b054_有錢人才知道的精準閒聊/","/blog/b055_人生的長尾效應/","/blog/b056_穀倉效應/","/blog/b057_蛤蟆先生去看心理師/","/blog/b058_卡片盒筆記/","/blog/b059_最低的水果摘完之後/","/blog/b060_只工作不上班的自主人生/","/blog/b061_垃圾場長大的自學人生/","/blog/b062_讓別人贏/","/blog/b063_康乃爾最經典的思考邏輯課/","/blog/b064_每一天的教養都為了孩子獨立那天做準備/","/blog/b065_外商-ceo-內傷的每一天/","/blog/b066_不便利的便利店/","/blog/b067_起床後的黃金-1-小時/","/blog/b068_我在-100-天內自學英文翻轉人生/","/blog/b069_魅力學/","/blog/b070_怡辰老師的高效時間管理課/","/blog/b071_教養的秘密/","/blog/b072_投資金律/","/blog/b073_深度職場力/","/blog/b074_成功從聚焦一件事開始/","/blog/b075_你的強大就是你的自由/","/blog/b076_烏合之眾/","/blog/b077_逆思維/","/blog/b078_心態致勝/","/blog/b079_養出內心強大的孩子/","/blog/b080_deep-work-深度工作力/","/blog/b081_超速學習/","/blog/b082_不便利的便利店2/","/blog/b083_一週工作4小時/","/blog/b084_我們為什麼要讀書為什麼要工作/","/blog/b085_從-a-到-a+/","/blog/b086_爸媽自在寶寶好帶/","/blog/b087_謝謝你遲到了/","/blog/b088_拖延心理學/","/blog/b089_最有生產力的一年/","/blog/b090_21-世紀的-21-堂課/","/blog/b091_孤獨的價值寂寞是一種必要/","/blog/b092_首先打好關係/","/blog/b093_10-分鐘入禪休息法/","/blog/b094_好懂秒懂的財務思維課/","/blog/b095_okr做最重要的事/","/blog/b096_別等到被欺負了才懂這些事/","/blog/b097_寧與高手爭高下-不與傻瓜論短長/","/blog/b098_一人公司/","/blog/b099_薩提爾的故事溝通/","/blog/b100_創造與漫想/","/blog/b101_思維的良率/","/blog/b102_記得你是誰/","/blog/b103_先問為什麼/","/blog/b104_底層邏輯/","/blog/b105_財務自由的人生/","/blog/b106_僧人心態/","/blog/b107_華頓商學院最受歡迎的談判課/","/blog/b108_打造第二大腦/","/blog/b109_連結/","/blog/b110_習慣致富/","/blog/b111_在不完美的生活裡找到完整的自己/","/blog/b112_平地而起/","/blog/b113_輝達之道/","/blog/b114_全息人生/","/blog/b115_習慣致富-人生實踐版/","/blog/b116_提問力在職場領導與組織協作中的高效應用/","/blog/b116_提問力如何引領自我成長與人生規劃/","/blog/b116_提問力解鎖思考溝通與成長的思維工具/","/blog/b117_ai-科學家李飛飛的視界之旅/","/blog/b118_我決定簡單的生活/","/blog/b119_金錢心理學/","/blog/b120_做自己的生命設計師/","/blog/b121_知識的假象/","/blog/b122_一流的人如何保持顛峰/","/blog/b123_大器可以晚成/","/blog/b124_專業之死/","/blog/b125_大人學選擇/","/blog/b126_無限賽局/","/blog/b127_人生勝利聖經/","/blog/b128_精準決策/","/blog/b129_情緒賽局/","/blog/b130_阿甘投資法/","/blog/b131_知識複利/","/blog/b132_99的人輸在不會表達/","/blog/b133_執行力的修練/","/blog/b134_致富心態/","/blog/b135_錯把工作當人生的人/","/blog/b136_灰階思考/","/blog/b137_你是誰比你做什麼更重要/","/blog/b138_引爆趨勢/","/blog/b139_跨能致勝/","/blog/b140_失控的焦慮世代/","/blog/b141_高效原力/","/blog/b142_底層邏輯2/","/blog/b143_高績效心智/","/blog/b144_阿甘節稅法/","/blog/b145_good-inside教養逆思維/","/blog/b146_把時間買回來/","/blog/b147_也許你該找人聊聊/","/blog/b148_納瓦爾寶典/","/blog/b149_持續買進/","/blog/b150_重啟人生/","/blog/b151_無路之路/","/blog/b152_最強提問力/","/blog/b153_人生4千個禮拜/","/blog/b154_破框能力/","/blog/b155_創新的兩難/","/blog/b156_執行長日記/","/blog/b157_賽道之外/","/blog/b158_贏在邏輯思考力/","/blog/boying-ep255-modern-marriage/","/blog/c001_軟體開發的利器/","/blog/c002_高績效帶人學/","/blog/c003_永續戰略執行力/","/blog/c004_新世代工作者必備/","/blog/c005_運用otpr敏捷工作法/","/blog/c006_化解團隊的焦慮與抗拒/","/blog/c007_ai時代人人必學的chatgpt駕馭術/","/blog/c008_職場人必懂的精準表達溝通術/","/blog/c009_semi_e187_specification/","/blog/c010_卡片筆記術/","/blog/c011_區塊鏈基礎概念/","/blog/c012_個人寫作課/","/blog/c013_okr/","/blog/c014_台大2024生成式ai導論/","/blog/c015_面對轉型變革的中階領導力/","/blog/c016_ai-工作術/","/blog/c017_承上啟下的溝通技巧/","/blog/find-the-solutions-book-review/","/blog/l001_amd執行長蘇媽的職場學/","/blog/l002_婚姻的想像與期待/","/blog/l003_2022_year_in_review/","/blog/l004_2023_year_in_review/","/blog/l005_人生與職場的平衡/","/blog/l006_寫給上班族的一封信/","/blog/l007_2024_year_in_review/","/blog/l008_libra_colour/","/blog/l009_2025年度閱讀回顧/","/blog/l010_2025_year_in_review/","/blog/l011_2026_new_year_trip/","/blog/leetcode_001/","/blog/leetcode_002/","/blog/leetcode_003/","/blog/leetcode_004/","/blog/t001_如何在notepadpp垂直對齊逗號分隔值/","/blog/t002_notion10個我最常用的markdown語法介紹/","/blog/t003_淺談時間複雜度與空間複雜度/","/blog/t004_深入了解半導體設備軟體開發/","/blog/t005_利用chatgpt生成mermaid圖表語法並在notion中使用/","/blog/t006_json_crack/","/blog/t007_deepseek_v3/","/blog/t008_git版本控管工具sourcetree介紹/","/blog/t009_gemini_certification_for_educators/","/blog/t010_21_lessons_from_14_years_at_google/"])
   const previous=JSON.parse(before)
   if(Array.isArray(previous)){
    const union=new Set(saved)
    for(const path of previous){
     if(typeof path!=='string'||!path.startsWith(prefix+'/blog/')) continue
     const canonical=pathname(path.slice(prefix.length))
     if(permitted.has(canonical))union.add(canonical)
    }
    if(put('jj-local-reads',JSON.stringify([...union]))){saved=union;put('jj-import-v7-reads','1')}
   }
  }
 }catch{}
}

function sync(){
 for(const b of $$('button[data-save]')){
 const on=saved.has(pathname(b.dataset.save)),label=on?'取消收藏':'收藏'
 b.title=label;b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',label+' '+(b.dataset.readerTitle||b.closest('.item')?.querySelector('h3')?.innerText||$('h1')?.innerText||'文章'))
 }
 $('.quick i').hidden=!saved.size
}
let index
function catalog(){return index??=fetch(base+'index.json').then(r=>{if(!r.ok)throw Error('index');return r.json()}).then(a=>a.map(x=>({...x,words:normalize([x.title,x.categories,x.tags,x.contents].join(' '))}))).catch(()=>{index=null;return []})}
const titleRank=(title,q)=>{
 const text=normalize(title).replace(/[《》]/g,''),needle=q.join('')
 if(text===needle)return 0
 if(text.startsWith(needle))return 1
 if(q.every(t=>text.includes(t)))return 2
 return 3
}
const order=(array,q,label)=>{
 if(!q.length)return array
 const weight=new Map(array.map(x=>[x,titleRank(label(x),q)]))
 return array.sort((a,b)=>weight.get(a)-weight.get(b))
}
const terms=q=>q.replace(/[《》]/g,'').trim().split(/\s+/).map(normalize).filter(Boolean)
const match=(q,s)=>q.every(t=>s.includes(t))
const finder=$('#finder'),hits=$('#hits'),field=$('#find'),zoom=$('#zoom')
let searchNo=0
async function search(){
 const id=++searchNo,q=terms(field.value)
 const rows=await catalog()
 if(id!==searchNo)return
 const arr=order(rows.filter(r=>match(q,r.words)),q,r=>r.title)
 hits.replaceChildren(make('p',!rows.length?'搜尋索引暫時無法讀取，請稍後再試。':q.length?'找到 '+arr.length+' 篇文章':'最近文章'))
 for(const r of arr.slice(0,8)){const a=make('a',r.title,{href:r.path});a.append(make('time',r.date));hits.append(a)}
 if(arr.length>8)hits.append(make('a','查看全部結果 ›',{href:base+'search/?q='+encodeURIComponent(field.value)}))
}
function find(){if(zoom.open||finder.open)return;finder.showModal();field.focus();field.select();search()}
field.addEventListener('input',search)
window.addEventListener('keydown',e=>{if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.matches?.('input,textarea,select')){e.preventDefault();find()}})
let refresh=()=>{}
const panel=$('[data-collection]')
if(panel){
 const kind=panel.dataset.collection,books=kind==='books',stash=kind==='saved'
 const holder=$('#matching'),tail=$('#remaining'),nav=$('.dynamic'),q=$('#filter'),year=$('#year')
 const rows=[...$$('.item',holder),...$$('.item',tail.content)]
 const args=new URLSearchParams(location.search)
 const fkey=books?'tag':'c'
 let cat=args.get(fkey)||'',list=args.get('v')==='list',page=Math.max(1,parseInt(args.get('p'),10)||1),words=new Map(),ticket=0
 if(!$$('[data-filter]').some(b=>b.dataset.filter===cat))cat=''
 q.value=args.get('q')||args.get('s')||'';year.value=args.get('year')||'';if(year.selectedIndex<0)year.selectedIndex=0
 const setArgs=()=>{
 const v=new URLSearchParams()
 for(const [k,s] of Object.entries({[fkey]:cat,year:year.value,q:q.value.trim(),v:list?'list':'',p:page>1?page:''}))if(s)v.set(k,s)
 history.replaceState(null,'',location.pathname+(v.size?'?'+v:''))
 }
 function pager(title,n,active=false){
 const b=make('button',title);if(active)b.setAttribute('aria-current','page')
 b.onclick=()=>{page=n;refresh();panel.scrollIntoView({block:'start'})};nav.append(b)
 }
 refresh=async function(reset=false){
 const now=++ticket
 if(reset)page=1
 const parts=terms(q.value)
 let limited=false
 if(parts.length&&!words.size){
 const idx=await catalog();if(ticket!==now)return
 words=new Map(idx.map(r=>[pathname(r.path),r.words]));limited=!idx.length
 }
 const out=rows.filter(el=>{
 const {path,tags,category,year:y}=el.dataset
 const key=pathname(path)
 if(stash&&!saved.has(key))return false
 if(year.value&&year.value!==y)return false
 if(cat){const choices=(books?tags:category).split('|').filter(Boolean)
 if(!(cat==='未分類'&&!choices.length)&&!choices.map(normalize).includes(normalize(cat)))return false}
 return !parts.length||match(parts,words.get(key)||normalize(el.textContent))
 })
 order(out,parts,el=>el.querySelector('h3')?.textContent||'')
 const size=books&&!list?15:10,pages=Math.ceil(out.length/size)
 page=Math.min(page,Math.max(1,pages));setArgs()
 for(const b of $$('[data-filter]'))b.setAttribute('aria-pressed',b.dataset.filter===cat)
 for(const b of $$('[data-view]'))b.setAttribute('aria-pressed',b.dataset.view===(list?'list':'grid'))
 $('.count',panel).textContent=out.length+' 篇'
 $('.number',panel).textContent=limited?'目前只比對標題和摘要。':''
 holder.classList.toggle('gridBooks',books&&!list)
 holder.replaceChildren(...out.slice((page-1)*size,page*size))
 if(!out.length){const p=make('div','',{class:'empty'});p.append(make('h2',stash&&!saved.size?'還沒有收藏':'找不到符合的文章'))
 if(stash&&!saved.size)p.append(make('a','前往閱讀書櫃',{href:base+'books/'}))
 else{const clear=make('button','清除篩選',{class:'secondary'});clear.onclick=()=>{year.value='';q.value='';cat='';refresh(true)};p.append(clear)}
 holder.append(p)}
 nav.replaceChildren();if(pages>1){
 if(page>1)pager('上一頁',page-1)
 for(let n=1;n<=pages;n++)if(n===1||n===pages||Math.abs(page-n)<2)pager(''+n,n,n===page)
 if(page<pages)pager('下一頁',page+1)}
 sync()
 }
 q.addEventListener('input',()=>refresh(true));year.onchange=()=>refresh(true)
 for(const b of $$('[data-view]'))b.onclick=()=>{list=b.dataset.view==='list';refresh(true)}
 for(const b of $$('[data-filter]'))b.onclick=()=>{cat=b.dataset.filter;refresh(true)}
 refresh()
}
const prose=$('.prose')
let size=Math.min(23,Math.max(16,parseInt(get('jj-font','18'),10)||18)),sections=[]
if(prose){
 prose.style.setProperty('--reading',size+'px')
 sections=$$('h2,h3,h4',prose).filter(h=>h.textContent.trim())
 const toc=$('.toc nav'),mobile=$('.mobileToc'),seen=new Set()
 sections.forEach((h,i)=>{
 if(!h.id||seen.has(h.id))h.id='section-'+(i+1);seen.add(h.id)
 const a=make('a',h.textContent.replace(/^[▌▍▎▏■◼\s]+/,'').trim(),{href:'#'+encodeURIComponent(h.id)})
 toc.append(a);$('nav',mobile).append(a.cloneNode(true))
 })
 mobile.hidden=!sections.length
 $('.toc').hidden=!sections.length
 $('summary',mobile).textContent='本文目錄 · '+sections.length+' 節'
 for(const a of $$('a',mobile))a.addEventListener('click',()=>{mobile.open=false})
 for(const a of $$('a',prose)){
 try{const u=new URL(a.href);if(u.origin===location.origin&&u.hash&&!u.pathname)a.href=u.hash}catch{}
 }
 for(const e of $$('img',prose)){
 e.loading='lazy';e.decoding='async';if(!e.alt)e.alt=$('h1').textContent+' 內文圖'
 if(!e.closest('a')){e.setAttribute('role','button');e.tabIndex=0;e.setAttribute('aria-label','放大圖片 '+e.alt);e.dataset.picture='';e.onkeydown=ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();e.click()}}}
 }
 for(const el of $$('table',prose)){const wrap=make('div','',{class:'tableWrap',tabindex:'0'});el.replaceWith(wrap);wrap.append(el)}
 try{let ref=new URL(document.referrer);if(ref.origin===location.origin&&ref.pathname.startsWith(base)&&/^(books|saved|search|blog)\/$/.test(ref.pathname.slice(base.length)))for(const a of $$('[data-return]')){a.href=ref.pathname+ref.search;a.textContent=ref.pathname===base+'books/'?'返回書櫃':'返回列表'}}catch{}
}
function showImage(btn){
 const img=btn.matches('img')?btn:$('img',btn),pic=new Image()
 pic.alt=img.alt;pic.src=img.currentSrc||img.src
 $('.canvas').classList.remove('big');$('.canvas').replaceChildren(pic);$('[data-size]').textContent='放大圖片';zoom.showModal()
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('button,[data-picture],[data-search]')
 if(!b)return
 if(b.hasAttribute('data-search')){e.preventDefault();find()}
 if(b.hasAttribute('data-close'))b.closest('dialog').close()
 if(b.hasAttribute('data-save')){
 const path=pathname(b.dataset.save),on=!saved.has(path)
 if(on)saved.add(path);else saved.delete(path)
 announce(put('jj-local-reads',JSON.stringify([...saved]))?(on?'已加入我的收藏':'已取消收藏'):'已更新本次瀏覽的收藏')
 sync();if(panel?.dataset.collection==='saved')refresh()
 }
 if(b.hasAttribute('data-picture'))showImage(b)
 if(b.hasAttribute('data-size')){const big=$('.canvas').classList.toggle('big');b.textContent=big?'符合螢幕':'放大圖片'}
 if(b.hasAttribute('data-font')){size=Math.min(23,Math.max(16,size+Number(b.dataset.font)));prose.style.setProperty('--reading',size+'px');put('jj-font',size+'');announce('內文字級 '+size+' px')}
 if(b.hasAttribute('data-copy')){try{await navigator.clipboard.writeText(location.href.split('#')[0]);announce('已複製文章網址')}catch{announce('請從瀏覽器網址列複製連結')}}
 if(b.id==='up')scrollTo(0,0)
})
for(const dialog of [zoom,finder])dialog.addEventListener('click',e=>{if(e.target===dialog||e.target.matches('.canvas'))dialog.close();else if(dialog===zoom&&e.target.matches('img'))$('[data-size]').click()})
function progress(){
 $('#up').hidden=scrollY<540
 if(!prose)return
 $('#progress').style.transform='scaleX('+Math.max(0,Math.min(1,(scrollY+innerHeight-prose.offsetTop)/Math.max(1,prose.offsetHeight)))+')'
 let pos=0;sections.forEach((el,i)=>{if(el.getBoundingClientRect().top<180)pos=i})
 $$('.toc nav a').forEach((a,i)=>a.classList.toggle('current',pos===i))
}
let pending=false
addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(()=>{progress();pending=false})}},{passive:true})
addEventListener('pageshow',e=>{if(e.persisted){try{saved=new Set(JSON.parse(get('jj-local-reads','[]')))}catch{}sync();if(panel)refresh()}})
sync();progress()
// Enhance the server-rendered fallback only on articles and the first homepage.
const lead=$('.home .feature')
if((prose && $('.story .related')) || lead){
 const assets=new URL('./',document.currentScript.src)
 const css=make('link','',{rel:'stylesheet',href:new URL('reader-1.css',assets).href})
 document.head.append(css)
 import(new URL('reader-1.js',assets).href).then(({start})=>{
   // The reader calls sync after each render, just before attaching the home shelf.
   let photos
   async function syncCards(){
     sync()
     const posts=await catalog()
     photos??=new Map(posts.filter(p=>!p.book && p.thumbnail).map(p=>[p.path,p.thumbnail]))
     for(const a of $$('.jr-pick > a')){
       const art=$('.jr-art:not(.jr-book):not(.jr-photo)',a)
       const src=photos.get(a.getAttribute('href'))
       if(!art || !src || !(src.startsWith(base+'jj/images/') || src.startsWith(base+'images/')))continue
       const icon=art.firstElementChild,original=art.className
       const img=make('img','',{alt:'',loading:'lazy',decoding:'async'})
       img.addEventListener('error',()=>{
         art.className=original
         art.replaceChildren(icon)
       },{once:true})
       art.className='jr-art jr-photo'
       art.replaceChildren(img)
       img.src=src
     }
   }
   start({catalog,pathname,base,current,get,put,announce,sync:syncCards,lead,prose,make,$})
 }).catch(()=>{/* Preserve the standard Hugo article navigation and related links. */})
}
})()
