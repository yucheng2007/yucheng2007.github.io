const SERVICE = {"url":"https://jfenrkhchpqhqigxozez.supabase.co","key":"sb_publishable_htUq7DHW-obZ71DfI2PjhA_VK6TM1HZ"}
// Article discovery runs in the visitor's browser against Hugo's existing search index.
const stop = new Set(['可以','沒有','自己','我們','他們','怎麼','這個','一個','一種','就是','不是','什麼','如何','因為','但是','如果','所以','人生','事情','the','this','and','for','with','from','your'])
const themes = [
  ['教養',/教養|親子|爸媽|孩子|兒童|父母|小孩|父親|媽媽/],
  ['時間管理',/時間管理|生產力|效率|拖延|番茄鐘|專注|時間買|時間的|禮拜|高效/],
  ['理財投資',/理財|投資|致富|金錢|財富|財務|股票|股市|基金|被動收入|資產/],
  ['職場領導',/職場|主管|領導|組織|管理者|經理人|團隊|執行長/],
  ['思考決策',/邏輯|思考|決策|思維|判斷|提問|認知/],
  ['溝通',/溝通|人際|說服|表達|談判|說話|對話/],
  ['心理成長',/心理|情緒|焦慮|療癒|內心|自信|內耗/],
  ['家庭關係',/伴侶|夫妻|兩性|結婚|婚姻|戀愛|親密關係/],
  ['生活紀錄',/旅行|獨旅|單車|登山|跑步|馬拉松|騎車|旅遊/],
  ['AI 應用',/\bai\b|chatgpt|gemini|deepseek|人工智慧|生成式/i],
  ['軟體開發',/軟體|程式|工程師|演算法|資料結構|devops|開發|leetcode/i],
  ['閱讀寫作',/閱讀|筆記術|寫作|學習法|電子書/],
  ['習慣養成',/習慣|自律|堅持|練習|刻意/],
  ['年度回顧',/year in review|年度回顧|閱讀回顧/i]
]
function features(post) {
  const split = s => String(s || '').normalize('NFKC').toLowerCase().match(/[\p{Script=Han}]+|[a-z][a-z0-9+#.]{1,}/gu) || []
  const words = new Map(), tags = new Set((post.tags || []).map(t=>t.trim()).filter(Boolean))
  function scan(s, weight) {
    const found = new Set()
    for (const w of split(s)) {
      if (/^[a-z]/.test(w)) found.add(w)
      else for (let i=1;i<w.length;i++) found.add(w.slice(i-1,i+1))
    }
    for (const w of found) if (!stop.has(w)) words.set(w, (words.get(w)||0)+weight)
  }
  scan(post.title,5)
  scan(post.description,2.4)
  scan((post.contents || '').slice(0,720),0.55)
  const topics = new Map()
  for (const [label, test] of themes) {
    const power = test.test(post.title) ? 1 : test.test(post.description) ? .52 : 0
    if (power) topics.set(label,power)
  }
  return {post,words,tags,topics}
}
export function rank(posts, active) {
  const focus = features(active), freq = new Map()
  const others = posts.filter(p=>p.path!==active.path).map(features)
  for (const doc of others) for (const term of focus.words.keys()) {
    if (doc.words.has(term)) freq.set(term,(freq.get(term)||0)+1)
  }
  const editorial = {
    '2026-annual-review': ['2026-reading-review','l010_', 'l011_'],
    '2026-reading-review':['2026-annual-review','B141','B145'],
    'ai-agent-course-reflections':['c016_', 'c014_', 't009_']
  }[active.path.split('/blog/')[1]?.split('/')[0]] || []
  return others.map(({post,words,tags,topics})=>{
    const same = (post.categories||[]).some(c=>active.categories?.includes(c))
    const tag = [...tags].find(t=>focus.tags.has(t))
    let strongest=0, why=tag || '', score=(same?12:0)+(tag?50:0)
    if (same && active.categories.includes('LeetCode')) score+=180
    for (const [label,power] of topics) {
      const strength=(focus.topics.get(label)||0)*power
      score+=strength*32
      if (strength>strongest && !tag) { strongest=strength; why=label }
    }
    let wordsScore=0
    for (const [term,power] of focus.words) {
      if (words.has(term)) wordsScore+=Math.sqrt(words.get(term)*power)*Math.log(1+posts.length/(2+freq.get(term)))
    }
    score+=Math.min(48,wordsScore*.41)
    const review=active.title.match(/\d{4}/)?.[0]
    if (tag==='個人回顧' && review && post.title.includes(review)) score+=80
    if (tag==='個人回顧' && post.title.includes('閱讀')===active.title.includes('閱讀')) score+=12
    if (active.title.includes('閱讀回顧') && post.book && active.contents?.includes(post.title.split(/[：｜]/)[0].trim())) score+=36
    const match=editorial.findIndex(id=>post.book===id || post.path.includes('/blog/'+id))
    if (match>=0) score+=600-150*match
    return {post,score,why}
  }).sort((a,b)=>b.score-a.score || b.post.date.localeCompare(a.post.date))
}

const selection = [
  ['B148','t010_','l011_'],
  ['B145','ai-agent-course-reflections','l010_'],
  ['B013','leetcode_004','l008_'],
  ['B150','t005_','2026-reading-review']
]
export function picks(posts) {
  const used=new Set([posts[0]?.path])
  const byId=id=>posts.find(p=>p.book===id || p.path.includes('/blog/'+id))
  return selection.map(group=>group.map(id=>{
    const preferred=byId(id)
    const p=preferred && !used.has(preferred.path) ? preferred : posts.find(x=>!used.has(x.path))
    if (p) used.add(p.path)
    return p
  }).filter(Boolean)).filter(group=>group.length===3)
}

const marks = {
  heart:'M20.5 5.5a5.3 5.3 0 0 0-7.5 0l-1 1-1-1a5.3 5.3 0 0 0-7.5 7.5L12 21l8.5-8a5.3 5.3 0 0 0 0-7.5Z',
  share:'M12 15V3m-4 4 4-4 4 4M5 11H3v9h18v-9h-2',
  chat:'M21 11c0 4.8-4 8-9 8-1.2 0-2.3-.1-3.4-.5L3 21l1.5-5.4A7.9 7.9 0 0 1 3 11C3 6.5 7.1 3 12 3s9 3.5 9 8ZM8 10h8m-8 4h4',
  next:'M5 12h14m-6-6 6 6-6 6',
  refresh:'M20 11a8 8 0 1 0-2 6M20 5v6h-6',
  close:'m6 6 12 12m0-12L6 18',
  copy:'M8 8h13v13H8zM16 5V3H3v13h2',
  save:'M6 3h12v18l-6-4-6 4z',
  code:'m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
  life:'M3 17 9 8l4 6 3-4 5 7M4 20h16M17 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  study:'M2 9 12 4l10 5-10 5L2 9Zm4 2v6l6 3 6-3v-6M22 10v7'
}
function mark(name){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('viewBox','0 0 24 24')
  svg.setAttribute('aria-hidden','true')
  const path=document.createElementNS(svg.namespaceURI,'path')
  path.setAttribute('d',marks[name]);svg.append(path)
  return svg
}
const shortCategory=post=>({'Course':'課程筆記','軟體開發筆記':'軟體開發'}[post.categories?.[0]] || post.categories?.[0] || '文章')
const categoryMark=post=>({'Course':'study','軟體開發筆記':'code',LeetCode:'code'}[post.categories?.[0]]||'life')
const prefixKey='jj-reader-v1'
const listKey=prefixKey+'-picks'
function connectedID(get,put){
  const key=prefixKey+'-id'
  const saved=get(key,'')
  if (/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(saved))return {id:saved,stored:true}
  const id=crypto.randomUUID()
  return {id,stored:put(key,id)}
}
export function start(ctx) {
 const {catalog,base,pathname,make,$,get,put,lead,prose,sync,announce}=ctx
 const button=(text,icon,classes='')=>{
   const b=make('button','',{type:'button',class:'jr-btn '+classes})
   if(icon)b.append(mark(icon))
   b.append(make('span',text));return b
 }
 function list(){
   try{const data=JSON.parse(get(listKey,'[]'));if(Array.isArray(data))return new Set(data.filter(s=>typeof s==='string'))}catch{}
   return new Set()
 }
 const group=(title,kind)=>{
   const section=make('section','',{class:'jr-group jr '+kind,'aria-label':title})
   const head=make('div','',{class:'jr-head'})
   const heading=make('h2',title)
   const controls=make('div','',{class:'jr-tools'})
   const swap=button('換一組','refresh','jr-quiet')
   const cards=make('div','',{class:'jr-grid','aria-live':'polite','aria-atomic':'true'})
   controls.append(swap);head.append(heading,controls);section.append(head,cards)
   const render=entries=>{
     cards.replaceChildren()
     for(const {post,why} of entries){
       const card=make('div','',{class:'jr-pick'})
       const a=make('a','',{href:post.path,title:post.title})
       const art=make('span','',{class:'jr-art jr-'+(post.book?'book':categoryMark(post)),'aria-hidden':'true'})
       if (post.book) art.append(make('img','',{alt:'',src:base+'jj/books/'+encodeURIComponent(post.book)+'.svg',loading:'lazy',decoding:'async'}))
       else art.append(mark(categoryMark(post)))
       const details=make('span','',{class:'jr-pick-body'})
       const cat=shortCategory(post)
       const meta=make('span',cat,{class:'jr-kicker'})
       if(!lead)meta.append(make('span',why && why!==cat ? why : post.date.replaceAll('-','.')))
       details.append(meta,make('strong',post.title.trim()))
       a.append(art,details)
       card.append(a)
       if(!lead){
         const save=button('','save','save')
         save.dataset.save=post.path
         save.dataset.readerTitle=post.title
         card.append(save)
       }else card.append(mark('next'))
       cards.append(card)
     }
     sync()
   }
   return {section,controls,swap,heading,cards,render}
 }
 if(lead){
   const shelf=group('精選推薦','jr-home')
   let groupNo=0,personal=false,page=0
   const mine=button('我的推薦','heart','jr-quiet')
   mine.setAttribute('aria-pressed','false')
   shelf.controls.prepend(mine)
   const draw=async()=>{
     const rows=await catalog()
     if(rows.length<4)return
     const collections=picks(rows)
     const chosen=list()
     const items=rows.filter(p=>chosen.has(pathname(p.path))).sort((a,b)=>[...chosen].indexOf(pathname(b.path))-[...chosen].indexOf(pathname(a.path)))
     if(!items.length)personal=false
     mine.hidden=!items.length
     mine.setAttribute('aria-pressed',String(personal))
     $('span',mine).textContent=personal?'看精選':'我的推薦 '+items.length
     shelf.heading.textContent=personal?'我的推薦':'精選推薦'
     shelf.swap.hidden=personal?items.length<=3:collections.length<=1
     $('span',shelf.swap).textContent=personal?'下一組':'換一組'
     page%=Math.max(1,Math.ceil(items.length/3))
     shelf.render((personal?items.slice(3*page,3*page+3):collections[groupNo%collections.length]).map(post=>({post})))
     if(!shelf.section.isConnected)lead.after(shelf.section)
   }
   mine.onclick=()=>{personal=!personal;page=0;draw()}
   shelf.swap.onclick=()=>{if(personal)page++;else groupNo++;draw()}
   addEventListener('pageshow',e=>{if(e.persisted)draw()})
   addEventListener('storage',e=>{if(e.key?.endsWith(listKey))draw()})
   draw()
   return
 }
 if(!prose)return
 const address=new URL(location.pathname.replace(/\/index\.html$/i,'/'),location.origin)
 const current=pathname(address.pathname)
 const url=address.href
 const title=$('.story h1').textContent.trim()
 const key=current.slice(base.length-1)
 const bar=make('div','',{class:'jr-bar jr','aria-label':'文章互動',role:'group'})
 const like=button('推薦這篇','heart','jr-like')
 const count=make('span','',{class:'jr-num'})
 count.hidden=true;like.append(count)
 const share=button('分享文章','share','jr-send')
 bar.append(like,share);prose.after(bar)
 function reflect(on,total){
   like.setAttribute('aria-pressed',String(on))
   $('span',like).textContent=on?'已推薦':'推薦這篇'
   like.title=on?'取消推薦':'推薦這篇文章'
   if(Number.isSafeInteger(total)){
     count.hidden=false;count.textContent=String(total)
   }
 }
 const choose=on=>{
   const picked=list()
   if(on)picked.add(current);else picked.delete(current)
   return put(listKey,JSON.stringify([...picked]))
 }
 reflect(list().has(current))
 like.onclick=()=>{
   const on=like.getAttribute('aria-pressed')!=='true'
   if(!choose(on))return announce('瀏覽器無法儲存推薦，請檢查隱私設定。')
   reflect(on)
   announce(on?'已加入首頁「我的推薦」':'已取消推薦')
 }
 addEventListener('storage',e=>{if(e.key?.endsWith(listKey))reflect(list().has(current))})
 share.onclick=()=>{
   const dialog=make('dialog','',{class:'jr jr-dialog','aria-labelledby':'jr-share-title'})
   const heading=make('div','',{class:'jr-head'})
   const close=button('','close','jr-close')
   close.setAttribute('aria-label','關閉分享')
   close.onclick=()=>dialog.close()
   heading.append(make('h2','分享文章',{id:'jr-share-title'}),close)
   const field=make('input','',{type:'text',readonly:'','aria-label':'文章連結',value:url})
   field.onclick=()=>field.select()
   const actions=make('div','',{class:'jr-sharing'})
   const message=make('p','',{class:'jr-status',role:'status'})
   const copy=button('複製連結','copy','jr-strong')
   copy.onclick=async()=>{
     try {await navigator.clipboard.writeText(url);$('span',copy).textContent='已複製';message.textContent='連結已複製，可以貼給朋友了。'}
     catch {field.focus();field.select();message.textContent='請複製已選取的網址。'}
   }
   actions.append(copy)
   if(navigator.share){
     const more=button('其他 App','share')
     more.onclick=async()=>{
       try{await navigator.share({title,url});dialog.close()}
       catch(e){if(e.name!=='AbortError')message.textContent='暫時無法分享，請改用複製連結。'}
     }
     actions.append(more)
   }
   for(const [name,root] of [['LINE','https://social-plugins.line.me/lineit/share?url='],['Facebook','https://www.facebook.com/sharer/sharer.php?u=']]){
     actions.append(make('a',name,{href:root+encodeURIComponent(url),target:'_blank',rel:'noopener noreferrer',class:'jr-btn'}))
   }
   dialog.append(heading,make('p',title,{class:'jr-share-caption'}),field,actions,message)
   document.body.append(dialog);dialog.addEventListener('close',()=>{dialog.remove();share.focus()},{once:true})
   dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
   dialog.showModal();copy.focus()
 }
 // A local Hugo preview must never read or write the public discussion.
 if(SERVICE && base==='/' && location.origin==='https://yucheng2007.github.io'){
   discussion({...ctx,key,bar,button,like,choose,reflect})
 }
 const original=$('.story .related')
 async function suggest(){
   const posts=await catalog(),active=posts.find(p=>pathname(p.path)===current)
   if(!active||posts.length<4)return
   const related=group('推薦文章','jr-related')
   const options=rank(posts,active)
   const limit=active.categories?.includes('LeetCode')?Math.max(3,options.filter(x=>x.post.categories?.includes('LeetCode')).length):9
   const n=Math.max(1,Math.floor(Math.min(options.length,limit)/3))
   let pos=0
   related.swap.hidden=n===1
   related.swap.onclick=()=>{pos=(pos+1)%n;related.render(options.slice(pos*3,pos*3+3))}
   original.replaceWith(related.section)
   related.render(options.slice(0,3))
 }
 if('IntersectionObserver' in window){
   const io=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){io.disconnect();suggest()}},{rootMargin:'1200px 0px'})
   io.observe(bar)
 }else suggest()
}

// Only the project URL and its browser-safe publishable key are used here.
function discussion({get,put,button,bar,key,like,choose,reflect,make,$,announce}){
  const {id,stored}=connectedID(get,put)
  const anchor=make('a','留言',{href:'#comments',class:'jr-jump jr'})
  anchor.prepend(mark('chat'));$('.story .bread').append(anchor)
  const jump=button('留言','chat','jr-chat')
  bar.append(jump)
  const panel=make('section','',{id:'comments',class:'jr jr-comments','aria-labelledby':'jr-discuss'})
  const head=make('div','',{class:'jr-head'})
  const title=make('h2','訪客留言',{id:'jr-discuss'})
  const total=make('span','',{class:'jr-num'})
  title.append(total)
  const reload=button('重新整理','refresh','jr-quiet')
  head.append(title,reload)
  const info=make('p','免登入，留言會公開顯示，請勿留下個人資料。'+(stored?'你可以用原瀏覽器刪除自己的留言。':'瀏覽器未允許儲存，離開本頁後就無法自行刪除留言。'),{class:'jr-info'})
  const form=make('form','',{class:'jr-form'})
  const name=make('input','',{type:'text',placeholder:'暱稱（選填）',maxlength:'24','aria-label':'暱稱（選填）',autocomplete:'nickname'})
  const trap=make('input','',{type:'text',name:'website',autocomplete:'off',tabindex:'-1','aria-hidden':'true',class:'jr-trap'})
  const body=make('textarea','',{maxlength:'800',required:'',rows:'3',placeholder:'讀完這篇文章，你想到什麼？','aria-label':'留言內容'})
  const foot=make('div','',{class:'jr-head'})
  const counter=make('span','0 / 800',{id:'jr-counter',class:'jr-counter'})
  body.setAttribute('aria-describedby','jr-counter')
  const send=button('送出留言','next','jr-strong')
  send.type='submit'
  foot.append(counter,send)
  const status=make('p','',{class:'jr-status',role:'status'})
  form.append(name,trap,body,foot)
  const results=make('ol','',{class:'jr-comments-list'})
  const older=button('載入更多留言',null,'jr-more')
  older.hidden=true
  panel.append(head,info,form,status,results,older)
  $('.story .storyFoot').after(panel)
  let busy=false,cursor=null,loaded=false
  const dateFmt=new Intl.DateTimeFormat('zh-TW',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'Asia/Taipei'})
  function note(s,bad=false){
    status.textContent=s;status.classList.toggle('jr-warning',bad)
  }
  const resize=()=>{counter.textContent=body.value.length+' / 800'; send.disabled=busy||!body.value.trim()}
  body.oninput=resize
  function draw(row){
    const item=make('li','')
    const meta=make('div','',{class:'jr-author'})
    meta.append(make('span',Array.from(row.name)[0]||'訪',{'aria-hidden':'true',class:'jr-avatar'}),make('strong',row.name),make('time',dateFmt.format(new Date(row.date)),{datetime:row.date}))
    if(row.mine){
      const remove=button('刪除',null,'jr-quiet jr-remove')
      remove.onclick=()=>{if(!busy && confirm('確定要刪除這則留言嗎？'))request('remove',{p_id:row.id})}
      meta.append(remove)
    }
    item.append(meta,make('p',row.body))
    // Only the database can supply a verified author reply. Names are guest text.
    item.id='guest-'+row.id
    if(row.reply && row.repliedAt){
      const reply=make('div','',{class:'jr-owner-reply','aria-label':'站長回覆'})
      reply.style.cssText='margin:14px 0 4px clamp(0px,3vw,44px);padding:14px 18px;background:var(--sheet);border-left:3px solid var(--accent);border-radius:0 10px 10px 0'
      const label=make('div','',{class:'jr-author'})
      const author=make('strong','JJ・站長')
      author.style.color='var(--accent)'
      const icon=mark('study')
      icon.style.color='var(--accent)'
      const copy=make('p',row.reply)
      copy.style.margin='7px 0 0'
      label.append(icon,author,make('time',dateFmt.format(new Date(row.repliedAt)),{datetime:row.repliedAt}))
      reply.append(label,copy)
      item.append(reply)
    }
    results.append(item)
    cursor=row.id
  }
  async function request(action='list',extra={}){
    if(busy)return
    const append=!!extra.p_before
    busy=true
    send.disabled=like.disabled=older.disabled=reload.disabled=true
    if(action==='comment'){name.readOnly=true;body.readOnly=true}
    panel.setAttribute('aria-busy','true')
    const messages={
      slow:action==='comment'?'請間隔 10 秒再留言，每 10 分鐘最多 6 則。':'操作太頻繁，請稍後再試。',
      duplicate:'剛剛已收到相同的留言，請按「重新整理」查看。',
      content:'請檢查暱稱、留言長度或連結數量。',
      gone:'這則留言已經不存在，請重新整理。',
      invalid:'這篇文章目前無法使用留言或推薦功能。'
    }
    note(action==='comment'?'正在送出…':action==='list'?'正在讀取留言…':'')
    const control=new AbortController()
    const timer=setTimeout(()=>control.abort(),14000)
    try{
      const res=await fetch(SERVICE.url+'/rest/v1/rpc/jj_v7_reader',{
        method:'POST',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:control.signal,
        headers:{apikey:SERVICE.key,'Content-Type':'application/json'},
        body:JSON.stringify({p_path:key,p_client:id,p_action:action,...extra})
      })
      if(!res.ok)throw Error()
      const data=await res.json()
      if(data.error && messages[data.error]){note(messages[data.error],true);if(action==='recommend')announce(messages[data.error]);return}
      if(!Array.isArray(data.rows)||!Number.isSafeInteger(data.total)||!Number.isSafeInteger(data.count)||typeof data.liked!=='boolean')throw Error()
      reflect(data.liked,data.total);choose(data.liked)
      total.textContent=String(data.count)
      $('span',jump).textContent=data.count?'留言 '+data.count:'留言'
      if(action==='recommend'){
        announce(data.liked?(stored?'已推薦，也已加入首頁「我的推薦」':'已推薦'):'已取消推薦')
        if(loaded && data.count===results.childElementCount)return
      }
      if(!append){results.replaceChildren();cursor=null}
      for(const row of data.rows)draw(row)
      loaded=true
      older.hidden=results.childElementCount>=data.count||!data.rows.length
      if(action==='comment'){
        body.value=''; note('留言已送出。')
      }else if(action==='remove')note('已刪除你的留言。')
      else note(data.count?'':'還沒有留言，歡迎分享你的想法。')
    }catch{
      note(action==='comment'?'暫時無法確認是否送出，內容已保留，請先重新整理留言。':'暫時無法連線，請按「重新整理」再試。',true)
      if(action==='recommend')announce('無法確認推薦狀態，請稍後再試。')
    }finally{
      clearTimeout(timer);busy=false;panel.removeAttribute('aria-busy')
      like.disabled=older.disabled=reload.disabled=false
      body.readOnly=name.readOnly=false;resize()
    }
  }
  resize()
  form.onsubmit=e=>{e.preventDefault();if(!busy&&body.value.trim())request('comment',{p_name:name.value.trim(),p_body:body.value.trim(),p_trap:trap.value})}
  older.onclick=()=>request('list',{p_before:cursor})
  reload.onclick=()=>request()
  like.onclick=()=>request('recommend',{p_on:like.getAttribute('aria-pressed')!=='true'})
  const show=()=>{panel.scrollIntoView({block:'start'});if(!loaded)request()}
  const focus=()=>{show();body.focus({preventScroll:true})}
  jump.onclick=focus
  anchor.onclick=focus
  if(location.hash==='#comments')show()
  addEventListener('pageshow',e=>{if(e.persisted && loaded)request()})
  if('IntersectionObserver' in window){
    const io=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){io.disconnect();if(!loaded)request()}},{rootMargin:'850px 0px'})
    io.observe(bar)
  }else if(!loaded)request()
}
