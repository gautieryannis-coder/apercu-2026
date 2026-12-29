const B=new URL('./',self.location).pathname,V=B+'v/';let cle,man,quand=0,memo=new Map;
addEventListener('install',e=>skipWaiting());addEventListener('activate',e=>e.waitUntil(clients.claim()));
addEventListener('message',e=>{if(e.data&&e.data.vider){man=null;cle=null;e.ports[0].postMessage(1)}});
async function ouvre(a){const d=new Uint8Array(a);return crypto.subtle.decrypt({name:'AES-GCM',iv:d.slice(0,12)},cle,d.slice(12))}
async function pret(){if(!cle){const r=await(await caches.open('apercu-site-cle')).match(B+'cle');if(!r)throw 0;cle=await crypto.subtle.importKey('raw',await r.arrayBuffer(),'AES-GCM',false,['decrypt'])}
if(!man||Date.now()-quand>60000){try{man=JSON.parse(new TextDecoder().decode(await ouvre(await(await fetch(B+'m.bin?'+Date.now(),{cache:'no-store'})).arrayBuffer())));quand=Date.now()}catch(e){if(!man)throw e}}}
async function sert(req){try{await pret()}catch(e){return new Response('<meta charset=utf-8><p style="font:18px system-ui;padding:40px">Ouvre le lien complet pour voir le site.',{status:403,headers:{'Content-Type':'text/html;charset=utf-8'}})}
let p=decodeURIComponent(new URL(req.url).pathname.slice(V.length));if(!p||p.endsWith('/'))p+='index.html';if(!man[p]&&man[p+'.html'])p+='.html';if(!man[p]&&man[p+'/index.html'])return Response.redirect(V+p+'/index.html');
if(!man[p])return new Response('Page absente',{status:404,headers:{'Content-Type':'text/plain;charset=utf-8'}});
const[n,t]=man[p],u=B+'f/'+n+'.bin',lire=async()=>{const c=await caches.open('apercu-site-fichiers');let r=await c.match(u);if(!r){r=await fetch(u);if(!r.ok)throw r.status;c.put(u,r.clone()).catch(()=>{})}return ouvre(await r.arrayBuffer())};let q=memo.get(u);if(!q){q=lire();if(/^(video|audio)/.test(t)){memo.set(u,q);if(memo.size>3)memo.delete(memo.keys().next().value);q.catch(()=>memo.delete(u))}}
let o;try{o=await q}catch(e){return new Response('',{status:502})}const h={'Content-Type':/^text|javascript|json/.test(t)?t+';charset=utf-8':t,'Accept-Ranges':'bytes'},g=/bytes=(\d*)-(\d*)/.exec(req.headers.get('range')||'');
if(g){const T=o.byteLength,a=g[1]?+g[1]:T-+g[2],z=g[1]&&g[2]?Math.min(+g[2],T-1):T-1;h['Content-Range']=`bytes ${a}-${z}/${T}`;h['Content-Length']=String(z-a+1);return new Response(o.slice(a,z+1),{status:206,headers:h})}
return new Response(o,{headers:h})}
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(u.origin===location.origin&&u.pathname.startsWith(V))e.respondWith(sert(e.request))});