// Use the existing site property solely on the final host. Never forward search strings or fragments.
(()=>{
 if(location.origin!=='https://yucheng2007.github.io'||/^\/(?:admin|saved|search|jj-blog-v7)(?:\/|$)/.test(location.pathname))return
 if(window.__jjGaInstalled)return
 window.__jjGaInstalled=true
 const id='G-49V7315XN5'
 window.dataLayer=window.dataLayer||[]
 function gtag(){window.dataLayer.push(arguments)}
 gtag('js',new Date())
 gtag('config',id,{page_location:location.origin+location.pathname,page_referrer:document.referrer.split(/[?#]/)[0]})
 const tag=document.createElement('script')
 tag.async=true
 tag.src='https://www.googletagmanager.com/gtag/js?id='+id
 document.head.appendChild(tag)
})()
