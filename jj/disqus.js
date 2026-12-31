// Historical threads use the original article URL. Load only at the reader's request.
(()=>{
 const button=document.getElementById('jj-old-comments')
 if(!button || location.origin!=='https://yucheng2007.github.io')return
 const url=document.querySelector('link[rel="canonical"]')?.href
 if(!url || !url.startsWith(location.origin+'/blog/'))return
 // This discussion predates the book slug. Leave article navigation canonical.
 const threadURL=decodeURI(url)===location.origin+'/blog/b032_最後吃才是真領導/'
   ? location.origin+'/blog/readingnotes_032/' : url
 button.onclick=()=>{
   button.disabled=true
   button.textContent='載入舊版留言中…'
   window.disqus_config=function(){this.page.url=threadURL}
   const script=document.createElement('script')
   script.src='https://https-yucheng2007-github-io.disqus.com/embed.js'
   script.async=true
   script.dataset.timestamp=String(Date.now())
   script.onerror=()=>{
     script.remove()
     button.disabled=false
     button.textContent='無法載入 Disqus，點此重試'
   }
   script.onload=()=>{button.hidden=true}
   document.head.append(script)
 }
 if(location.hash==='#disqus_thread')button.click()
})()
