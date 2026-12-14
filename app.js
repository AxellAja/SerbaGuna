const $=s=>document.querySelector(s),
esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),
LS=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},
SV=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},
P=window.PROVIDERS;
let keys=Object.assign({},window.DEFAULT_KEYS,LS('keys')||{}),auth=LS('auth')||{},proxy=LS('proxy')||'',custom=LS('custom')||[],cur=null;
const pq=s=>{const o={},v={},z={},q=[];(s?s.split(','):[]).forEach(x=>{const m=x.match(/^([^=:]+)([=:])(.*)$/);let n=m?m[1]:x;const op=n.endsWith('?');if(op)n=n.slice(0,-1);if(m&&m[2]==='=')o[n]=m[3].split('|');else if(m)v[n]=m[3];if(op)z[n]=1;q.push(n)});return{q,o,v,z}};
const all=()=>window.ENDPOINTS.map(a=>({p:a[0],c:a[1],n:a[2],path:a[3],...pq(a[4]),d:a[5]||''})).concat(custom);
const mode=id=>auth[id]||(P[id]||{}).auth||'none';
const media=(u,t)=>{t=t||u;return /image\/|\.(png|jpe?g|gif|webp)(\?|$)/i.test(t)?`<img src="${esc(u)}" alt="hasil">`:/video\/|\.(mp4|webm)(\?|$)/i.test(t)?`<video src="${esc(u)}" controls></video>`:/audio\/|\.(mp3|m4a|ogg|wav)(\?|$)/i.test(t)?`<audio src="${esc(u)}" controls></audio>`:''};

function dlg(t,b,ok){
 const d=document.createElement('div');d.className='ov';
 d.innerHTML=`<div class="win" style="width:min(520px,94vw);max-height:90vh;overflow:auto"><div class="bar"><span>${t}</span><button class="x">✕</button></div><div class="bd">${b}</div><div class="ft"><button class="ok">OK</button> <button class="x">Batal</button></div></div>`;
 document.body.append(d);
 d.querySelectorAll('.x').forEach(x=>x.onclick=()=>d.remove());
 d.querySelector('.ok').onclick=()=>{if(ok(d)!==false)d.remove()};
}

function renderList(){
 const f=($('#s').value||'').toLowerCase(),L=all(),g={};
 L.forEach((e,i)=>{
  if(f&&!(e.n+e.c+e.path+P[e.p].name).toLowerCase().includes(f))return;
  g[e.p]=g[e.p]||{};(g[e.p][e.c]=g[e.p][e.c]||[]).push(i);
 });
 let h='';
 for(const id in P){
  const cs=g[id],n=cs?Object.values(cs).reduce((a,b)=>a+b.length,0):0;
  if(f&&!n)continue;
  h+=`<details ${f||id==='free'?'open':''}><summary>📁 ${esc(P[id].name)} (${n})</summary>`;
  if(!cs)h+='<div class="em">Belum ada endpoint. Pakai ➕ Tambah Endpoint.</div>';
  for(const c in cs)h+=`<details ${f?'open':''}><summary>${esc(c)}</summary>`+cs[c].map(i=>`<div class="it" data-i="${i}">📄 ${esc(L[i].n)}</div>`).join('')+'</details>';
  h+='</details>';
 }
 $('#list').innerHTML=h||'<div class="em">Tidak ada fitur yang cocok.</div>';
}

function show(i){
 cur=all()[i];const e=cur,pr=P[e.p];
 $('#det').innerHTML=`<h3>${esc(e.n)}</h3><p class="m">${esc(pr.name)} › ${esc(e.c)}<br><code>${esc(e.path||'URL lengkap')}</code></p>${e.d?`<p>${esc(e.d)}</p>`:''}`
  +e.q.map(q=>{const op=(e.o||{})[q];return `<label>${esc(q)}${(e.z||{})[q]?' (opsional)':''}${op?`<select data-q="${esc(q)}">${op.map(x=>`<option${x.endsWith('*')?' selected':''}>${esc(x.replace('*',''))}</option>`).join('')}</select>`:`<input data-q="${esc(q)}" placeholder="${esc(q)}" value="${esc((e.v||{})[q]||'')}" autocomplete="off">`}</label>`}).join('')
  +'<p><button id="go">▶ Jalankan</button></p><div id="out"></div>';
 $('#go').onclick=run;
 document.querySelectorAll('[data-q]').forEach(x=>x.onkeydown=ev=>{if(ev.key==='Enter')run()});
 $('#det').scrollTop=0;
 if(innerWidth<=700)$('#det').scrollIntoView({behavior:'smooth'});
}

async function run(){
 const e=cur,out=$('#out'),v={},h={};
 document.querySelectorAll('[data-q]').forEach(x=>v[x.dataset.q]=x.value.trim());
 let U;
 try{U=new URL(e.p==='free'?v.url:P[e.p].base+e.path)}catch(_){out.innerHTML='<p class="er">URL tidak valid. Periksa kolom yang diisi.</p>';return}
 if(e.p!=='free')e.q.forEach(q=>{if(v[q])U.searchParams.set(q,v[q])});
 const id=e.p==='free'?Object.keys(P).find(k=>P[k].base&&U.href.startsWith(P[k].base)):e.p,m=id?mode(id):'none';
 if(m!=='none'&&!keys[id]){
  out.innerHTML=`<p class="er">${esc(P[id].name)} butuh apiKey. Isi dulu di Pengaturan.</p><button id="gs">⚙ Buka Pengaturan</button>`;
  $('#gs').onclick=settings;return;
 }
 if(m==='query'&&!U.searchParams.has('apikey'))U.searchParams.set('apikey',keys[id]);
 if(m==='bearer')h.Authorization='Bearer '+keys[id];
 out.innerHTML='<p>⏳ Memuat…</p>';
 try{
  const r=await fetch(proxy?proxy+encodeURIComponent(U.href):U.href,{headers:h}),t=r.headers.get('content-type')||'',
  st=`<p class="${r.ok?'m':'er'}">HTTP ${r.status}</p>`;
  if(/^(image|audio|video)\//.test(t)){out.innerHTML=st+media(URL.createObjectURL(await r.blob()),t);return}
  const x=await r.text();let j=null;try{j=JSON.parse(x)}catch(_){}
  const s=j?JSON.stringify(j,null,2):x.slice(0,5000),
  urls=[...new Set(s.match(/https?:\/\/[^\s"'\\<>]+/g)||[])].slice(0,6);
  out.innerHTML=st+urls.map(u=>media(u)).join('')
   +(urls.length?'<p>'+urls.map(u=>`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(u.slice(0,70))}</a>`).join('<br>')+'</p>':'')
   +`<pre>${esc(s)}</pre>`;
 }catch(_){
  out.innerHTML='<p class="er">Gagal terhubung. Penyebab umum: situs memblokir akses dari browser (CORS) atau jaringan bermasalah. Coba isi Proxy CORS di Pengaturan.</p>';
 }
}

function settings(){
 const ops=[['query','apikey di URL'],['bearer','Header Bearer'],['none','Tanpa key']];
 dlg('⚙ Pengaturan',
  Object.keys(P).filter(k=>k!=='free').map(k=>`<fieldset><legend>${esc(P[k].name)}</legend><input type="password" data-k="${k}" placeholder="apiKey" value="${esc(keys[k]||'')}" autocomplete="off"><select data-a="${k}">${ops.map(o=>`<option value="${o[0]}" ${mode(k)===o[0]?'selected':''}>${o[1]}</option>`).join('')}</select></fieldset>`).join('')
  +`<fieldset><legend>Proxy CORS (opsional)</legend><input id="px" value="${esc(proxy)}" placeholder="https://proxy-kamu.workers.dev/?url="></fieldset><p class="m">Key hanya disimpan di browser ini.</p>`,
  d=>{
   d.querySelectorAll('[data-k]').forEach(i=>{keys[i.dataset.k]=i.value.trim()});
   d.querySelectorAll('[data-a]').forEach(i=>{auth[i.dataset.a]=i.value});
   proxy=d.querySelector('#px').value.trim();
   SV('keys',keys);SV('auth',auth);SV('proxy',proxy);
  });
}

function addEp(){
 dlg('➕ Tambah Endpoint',
  `<label>Provider<select id="ap">${Object.keys(P).filter(k=>k!=='free').map(k=>`<option value="${k}">${esc(P[k].name)}</option>`).join('')}</select></label><label>Kategori<input id="ac" value="Lainnya"></label><label>Nama<input id="an"></label><label>Path<input id="at" placeholder="/api/contoh"></label><label>Parameter (pisah koma)<input id="aq" placeholder="url,text"></label>`,
  d=>{
   const g=s=>d.querySelector(s).value.trim(),n=g('#an'),p=g('#at');
   if(!n||!p.startsWith('/')){alert('Isi nama dan path (diawali /).');return false}
   custom.push({p:g('#ap'),c:g('#ac')||'Lainnya',n,path:p,q:g('#aq').split(',').map(s=>s.trim()).filter(Boolean),d:''});
   SV('custom',custom);renderList();
  });
}

function about(){dlg('Tentang','<p>API Serba Guna 95: satu tempat untuk mencoba banyak REST API. ApiKey tersimpan hanya di browser kamu. Endpoint baru bisa ditambah lewat ➕ atau file catalog.js.</p>',()=>{})}

$('#bs').onclick=settings;$('#ba').onclick=addEp;$('#st').onclick=about;$('#s').oninput=renderList;
$('#list').onclick=e=>{const t=e.target.closest('.it');if(t)show(+t.dataset.i)};
const tick=()=>{$('#clk').textContent=new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'})};
tick();setInterval(tick,3e4);renderList();

function donate(){dlg('☕ Donasi','<p>Suka aplikasinya? Traktir lewat QRIS ya 🙏</p><a href="qris.jpg" target="_blank" rel="noopener"><img src="qris.jpg" alt="QRIS donasi" style="width:100%"></a><p class="m">Ketuk gambar untuk memperbesar atau menyimpannya. Bisa discan pakai e-wallet atau mobile banking apa pun.</p>',()=>{})}
function boom(){
 try{
  const C=new(window.AudioContext||window.webkitAudioContext)(),t=C.currentTime,out=C.createDynamicsCompressor(),g=C.createGain();
  g.gain.value=.9;out.connect(g);g.connect(C.destination);
  const L=C.sampleRate*2.2,b=C.createBuffer(1,L,C.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<L;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/L,2.2);
  const n=C.createBufferSource(),f=C.createBiquadFilter(),ng=C.createGain();
  n.buffer=b;f.type='lowpass';f.frequency.setValueAtTime(2400,t);f.frequency.exponentialRampToValueAtTime(70,t+1.8);
  ng.gain.setValueAtTime(1.4,t);ng.gain.exponentialRampToValueAtTime(.001,t+2.1);
  n.connect(f);f.connect(ng);ng.connect(out);n.start(t);
  const o=C.createOscillator(),og=C.createGain();
  o.type='sine';o.frequency.setValueAtTime(110,t);o.frequency.exponentialRampToValueAtTime(28,t+.9);
  og.gain.setValueAtTime(1.2,t);og.gain.exponentialRampToValueAtTime(.001,t+1.2);
  o.connect(og);og.connect(out);o.start(t);o.stop(t+1.3);
  setTimeout(()=>C.close(),3000);
 }catch(e){}
}
let scareOK=false;
function scare(){
 const s=$('#scare');s.hidden=true;void s.offsetWidth;s.hidden=false;
 scareOK=false;setTimeout(()=>{scareOK=true},1200);
 boom();if(navigator.vibrate)navigator.vibrate([250,60,350]);
}
$('#bd').onclick=donate;$('#sx').onclick=scare;
$('#scare').onclick=()=>{if(scareOK)$('#scare').hidden=true};
new Image().src='scare.jpg';
