const $=s=>document.querySelector(s),
esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),
LS=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},
SV=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},
P=window.PROVIDERS;
if(LS('kv')!==2){SV('keys',{});SV('kv',2)}
let uk=LS('keys')||{},keys=Object.assign({},window.DEFAULT_KEYS,uk),auth=LS('auth')||{},proxy=LS('proxy')||'',custom=LS('custom')||[],cur=null;
const pq=s=>{const o={},v={},z={},f={},q=[];(s?s.split(','):[]).forEach(x=>{const m=x.match(/^([^=:]+)([=:])(.*)$/);let n=m?m[1]:x;const op=n.endsWith('?');if(op)n=n.slice(0,-1);const fl=n.endsWith('@');if(fl)n=n.slice(0,-1);if(m&&m[2]==='=')o[n]=m[3].split('|');else if(m)v[n]=m[3];if(op)z[n]=1;if(fl)f[n]=1;q.push(n)});return{q,o,v,z,f}};
const ACR={ai:'AI',tts:'TTS',ocr:'OCR',qr:'QR',url:'URL',ig:'IG',tt:'TikTok',yt:'YouTube',pdf:'PDF',mp3:'MP3',mp4:'MP4',gif:'GIF',png:'PNG',jpg:'JPG',api:'API',id:'ID',hd:'HD',ip:'IP',wa:'WA'};
const pretty=s=>String(s).replace(/([a-z])([A-Z])/g,'$1 $2').replace(/[-_.]+/g,' ').trim().split(/\s+/).map(w=>ACR[w.toLowerCase()]||w[0].toUpperCase()+w.slice(1).toLowerCase()).join(' ');
const G=(l,s)=>s.split(',').forEach(k=>CM[k]=l);const CM={};
G('AI & Chat','ai,chat,chatgpt');G('Downloader','downloader,download,dl,capcut,drive,pixivdl,pptiktok,soundcloud,spotify,twitter,igstory,joox');
G('Maker & Canvas','maker,canvas,ephoto1,ephoto2,ephoto3,ephoto360,photooxy1,photooxy2,photooxy3,photofunia,textprome,textprome2,creator,creator1,creator2,meme,quotes');
G('Edit Foto','filter,editor');G('Pencarian','search,pencarian');G('Stalker','stalk,stalkig,stalktiktok,stalker');
G('Game','akinator,bgmi,coc,codm,cr,freefire,genshin,heroml,higghdomino,minecraft,mobilelegend,osuname,pubg,sausageman,game,games,tebak');
G('Berita','cnnindonesia,news,berita,kumparan,liputan6');G('Islami','quran,islami,hadits,kisahnabi,niatsholat,sholat');
G('Primbon','primbon,weton,zodiak,jodoh,jadian');G('Konversi & File','convert,converter,gtts');
G('Info & Utilitas','bank,bps,callingcode,corona,countdown,cuaca,getcontact,github,ipaddress,jadwaltv,kamus,kbbi,sms,spam,tagihanlistrik,translate,visitor,im3,morse,base,tools,tool');
G('Random','random,random2');G('Anime & Manga','anime,manga');G('Sticker','sticker');G('Musik','music,audio');G('Hiburan & Teks','entertainment');
const KR=[['Downloader',/tiktok|youtube|ytmp|ytplay|ytaudio|ytvideo|instagram|^ig-|facebook|twitter|spotify|pinterest|mediafire|drive|mega|soundcloud|capcut|likee|snack|threads|telegram|terabox|download|savefrom|igdl|fbdl|ttdl|apkdl|jooxplay|smule|moddroid|mirrorcreator|pixiv|playstore/i],['Sticker',/stickerwa|telestick|linestick|sticker/i],['AI & Chat',/gpt|chat|gemini|llama|bard|copilot|blackbox|deepseek|openai|claude|mistral|qwen|luminai|simi|bing|prompt|diffusion|dall|flux|^ai/i],['Berita',/cnnindonesia|detik|kumparan|liputan6|republika|newsinfo|turnbackhoax|indbeasiswa|onecak|jalantikus/i],['Anime & Manga',/drakor|filmapik|lk21|kusonime|manga|mangatoon|neonime|otakudesu|storynime|webtoon|konachan|yugioh|superhero|wattpad|character/i],['Edit Foto',/remini|upscale|removebg|nobg|blur|enhance|colorize|ghibli|toanime|wasted|jail|triggered|affect|beautiful|filter|deepfry|zombie|facedetect|genderdetect|agedetect|imagecolor|wmit|nsfwcheck|reverseyandex/i],['Maker & Canvas',/ktpmaker|hartacustom|hartatahta|^ttp|nulis|carbon|emojimix|smoji|phcomment|tweettrump|pacarserti|welcomeimage|goodbye|welcome|brat/i],['Islami',/quran|surah|doa|hadis|sholat|asmaul|tafsir|kisah|nabi|ramadhan|idulfitri/i],['Primbon',/primbon|zodiak|artinama|artimimpi|jodoh|nomorhoki|ramal|shio|weton/i],['Game',/tebak|asahotak|siapakah|susunkata|sambungkata|caklontong|family100|akinator|bgmi|codm|growtopia|growstocks|gtapassed/i],['Konversi & File',/convert|^to[a-z]+|base64|tourl|ocr|qr|speech|urltoimg/i],['Tools',/shortlink|ouo|ssweb|domaincheck|proxysite|vccgenerator|checkapikey|rank|gsuggest|travelroute|jaraktempuh|upperlower|^wait$/i],['Info & Utilitas',/cuaca|weather|gempa|jadwal|kurs|bmkg|harga|resi|kodepos|callingcode|whois|countdown|^ip/i],['Hiburan & Teks',/alay|bucin|cerpen|cerita|quote|pantun|puisi|gombal|fakta|bijak|truth|dare|joke|meme|roast|badboy|badgirl|goodboy|goodgirl|fuckboy|fuckgirl|hilih|bahasa/i],['Pencarian',/search|cari|google|gimage|gsmarena|brainly|wiki|lirik|lyric|chord|kbbi|urdict|roboguru|resoomer|unsplash|wallpaper|shopee|groupwhatsapp|ighashtag|^yt/i]];
const isVal=s=>/^\d+$/.test(s)||/^[a-f0-9]{12,}$/.test(s)||/^(nama|name|user|id|text)\d$/i.test(s)||(s.length>=8&&/[A-Z]/.test(s)&&(s.match(/\d/g)||[]).length>=3);
const normE=a=>{
 const[p,c,n,path,q,d]=a;
 if(/\/(statistic|tos)$/.test(path))return null;
 const b=path.split('/').filter(Boolean);let pv=0;
 while(b.length>1&&isVal(b[b.length-1])){b.pop();pv=1}
 const last=b[b.length-1]||'';
 let cat=CM[String(c).toLowerCase()]||(c==='Lainnya'?null:pretty(c));
 if(!cat){cat='Lainnya';for(const[k,r]of KR)if(r.test(last)){cat=k;break}}
 return[p,cat,pretty(last),path,q,pv?'Path memuat contoh nilai. Ganti lewat Lanjutan › Path.':(d||''),pv];
};
const seenP=new Set(window.ENDPOINTS.map(a=>a[0]+a[3].split('?')[0].toLowerCase())),GEN=(window.GENERATED||[]).map(normE).filter(a=>{if(!a)return false;const k=a[0]+a[3].toLowerCase();if(seenP.has(k))return false;seenP.add(k);return true});
GEN.sort((a,b)=>a[1].localeCompare(b[1])||a[2].localeCompare(b[2]));
const dup={};GEN.forEach(a=>{const k=a[0]+'|'+a[1]+'|'+a[2];dup[k]=(dup[k]||0)+1});
GEN.forEach(a=>{if(dup[a[0]+'|'+a[1]+'|'+a[2]]>1){const s=a[3].split('/').filter(Boolean);if(s.length>1)a[2]+=' ('+pretty(s[s.length-2])+')'}});
const ALL0=window.ENDPOINTS.concat(GEN).map(a=>({p:a[0],c:a[1],n:a[2],path:a[3],...pq(a[4]),d:a[5]||'',pv:a[6],m:a[7],ph:a[8]||{},k:a[9]}));
const all=()=>ALL0.concat(custom);
const mode=id=>auth[id]||(P[id]||{}).auth||'none';
const media=(u,t)=>{t=t||u;return /image\/|\.(png|jpe?g|gif|webp)(\?|$)/i.test(t)?`<img src="${esc(u)}" alt="hasil">`:/video\/|\.(mp4|webm)(\?|$)/i.test(t)?`<video src="${esc(u)}" controls></video>`:/audio\/|\.(mp3|m4a|ogg|wav)(\?|$)/i.test(t)?`<audio src="${esc(u)}" controls></audio>`:''};

function dlg(t,b,ok,label){
 const d=document.createElement('div');d.className='ov';
 d.innerHTML=`<div class="win" role="dialog" aria-modal="true" style="width:min(520px,94vw);max-height:90vh;overflow:auto"><div class="bar"><span>${t}</span><button class="x" aria-label="Tutup">✕</button></div><div class="bd">${b}</div><div class="ft">${ok?`<button class="ok">${label||'Simpan'}</button> `:''}<button class="x">${ok?'Batal':'Tutup'}</button></div></div>`;
 document.body.append(d);
 const prev=document.activeElement,esc=ev=>{if(ev.key==='Escape'&&[...document.querySelectorAll('.ov')].pop()===d)close()},
 close=()=>{d.remove();document.removeEventListener('keydown',esc);if(prev&&prev.focus)prev.focus()};
 document.addEventListener('keydown',esc);
 d.querySelectorAll('.x').forEach(x=>x.onclick=close);
 d.onclick=ev=>{if(ev.target===d)close()};
 if(ok)d.querySelector('.ok').onclick=()=>{if(ok(d)!==false)close()};
 return d;
}

let th=Object.assign({d:'#008080',a:'#000080',b:'#1084d0'},LS('theme')||{});
function applyTheme(d,a,b,save){th={d,a,b};const s=document.documentElement.style;s.setProperty('--desk',d);s.setProperty('--t1',a);s.setProperty('--t2',b);if(save)SV('theme',th)}
const mix=h=>'#'+[1,3,5].map(i=>{const c=parseInt(h.substr(i,2),16);return Math.round(c+(255-c)*.4).toString(16).padStart(2,'0')}).join('');
const TH=[['Klasik','#008080','#000080','#1084d0'],['Biru Laut','#1d4e89','#0b2a52','#3b7fd4'],['Hutan','#2e6b3a','#1b4d2a','#4a9a5c'],['Ungu','#6a2c91','#4b0a78','#b24bd1'],['Marun','#7a2230','#5a0f1c','#c0485a'],['Oranye','#b8601e','#8a3b0c','#e89a4b'],['Gelap','#1b1b1b','#222222','#666666']];
const CT=[['✉ Email','mailto:mzuhrulmilal@gmail.com'],['📷 Instagram','https://instagram.com/oezyabcd'],['🐙 GitHub','https://github.com/AxellAja'],['🎵 TikTok','https://www.tiktok.com/@oezyabcd'],['💬 WhatsApp','https://wa.me/6285726793717']];
applyTheme(th.d,th.a,th.b);

function renderList(){
 const f=($('#s').value||'').toLowerCase().trim(),ws=f.split(/\s+/).filter(Boolean),L=all(),g={};let n=0;
 L.forEach((e,i)=>{
  if(ws.length){const hy=(e.n+' '+e.c+' '+e.path+' '+e.d+' '+P[e.p].name).toLowerCase();if(!ws.every(w=>hy.includes(w)))return}
  g[e.p]=g[e.p]||{};(g[e.p][e.c]=g[e.p][e.c]||[]).push(i);n++;
 });
 let h='';
 const fav=lsj('fav',[]),rec=lsj('recent',[]),bad=lsj('bad',{}),idx={};L.forEach((e,i)=>{idx[ek(e)]=i});
 const virt=(ti,ks)=>{const is=ks.map(k=>idx[k]).filter(i=>i!==undefined);return is.length?`<details><summary>${ti} (${is.length})</summary>`+is.map(i=>`<div class="it" data-i="${i}">📄 ${esc(L[i].n)}</div>`).join('')+'</details>':''};
 if(!f)h+=virt('⭐ Favorit',fav)+virt('🕘 Terakhir dipakai',rec);
 for(const id in P){
  const cs=g[id],c=cs?Object.values(cs).reduce((a,b)=>a+b.length,0):0;
  if(f&&!c)continue;
  h+=`<details ${f||id==='free'?'open':''}><summary>📁 ${esc(P[id].name)} (${c})</summary>`;
  if(!cs)h+='<div class="em">Belum ada endpoint. Pakai ➕ Tambah Endpoint.</div>';
  for(const k in cs)h+=`<details ${f?'open':''}><summary>${esc(k)}</summary>`+cs[k].map(i=>`<div class="it${bad[ek(L[i])]?' bd':''}" data-i="${i}">${bad[ek(L[i])]?'⚠':'📄'} ${esc(L[i].n)}</div>`).join('')+'</details>';
  h+='</details>';
 }
 $('#list').innerHTML=h||'<div class="em">Tidak ada fitur yang cocok. <button type="button" id="ce">Bersihkan pencarian</button></div>';
 $('#cnt').textContent=f?n+' fitur ditemukan':L.length+' fitur';
}

const KP=['url','text','query','q','prompt','link','image','imageUrl','id','name','number','lang','username','message','title','content','nama','kota','tanggal'];
const GUESS=e=>e.c==='Downloader'?'url':/Pencarian|Stalker/.test(e.c)?'query':'text';
function addRow(n,v){const r=document.createElement('div');r.className='row';r.innerHTML=`<input class="pn" list="pl" placeholder="nama parameter" value="${esc(n||'')}" autocomplete="off"><input class="pv" placeholder="nilai" value="${esc(v||'')}" autocomplete="off">`;r.querySelector('.pv').onkeydown=ev=>{if(ev.key==='Enter')run()};$('#pb').append(r);return r}
function hintH(msg,e){
 const s=String(msg||''),have=new Set([...document.querySelectorAll('[data-q]')].map(x=>x.dataset.q).concat([...document.querySelectorAll('#pb .pn')].map(x=>x.value.trim()))),c=new Set();
 KP.forEach(k=>{if(new RegExp('(^|[^a-zA-Z])'+k+'([^a-zA-Z]|$)','i').test(s))c.add(k)});
 (s.match(/['"`]([A-Za-z_]{2,20})['"`]/g)||[]).forEach(t=>c.add(t.slice(1,-1)));
 const l=[...c].filter(k=>!have.has(k)&&!/^(status|message|error|apikey|true|false|success|result)$/i.test(k));
 return l.length&&document.querySelector('#pb')?`<p>💡 Server menyebut parameter:</p><p>${l.slice(0,6).map(k=>`<button type="button" data-addp="${esc(k)}">➕ ${esc(k)}</button>`).join(' ')}</p>`:'';
}
function show(i){
 cur=all()[i];const e=cur,pr=P[e.p],free=e.q.includes('__q');
 $('#det').innerHTML=`<p class="bkp"><button class="back" id="bk">◀ Kembali ke daftar</button></p><h3>${esc(e.n)} ${e.p==='free'?'':`<button type="button" class="star" id="sf" aria-label="Favorit">${lsj('fav',[]).includes(ek(e))?'★':'☆'}</button>`}</h3><p class="m">${esc(pr.name)} › ${esc(e.c)}<br><code>${esc(e.path||'URL lengkap')}</code></p>${e.d?`<p>${esc(e.d)}</p>`:''}`
  +e.q.filter(q=>q!=='__q').map(q=>{const op=(e.o||{})[q];return `<label>${esc(q)}${(e.z||{})[q]?' (opsional)':''}${op?`<select data-q="${esc(q)}">${op.map(x=>`<option${x.endsWith('*')?' selected':''}>${esc(x.replace('*',''))}</option>`).join('')}</select>`:`<input data-q="${esc(q)}" placeholder="${esc((e.ph||{})[q]||q)}" value="${esc((e.v||{})[q]||'')}" autocomplete="off">${isF(q,e)?`<input type="file" data-f="${esc(q)}" accept="image/*,video/*,audio/*">`:''}`}</label>`}).join('')
  +(free?`<fieldset><legend>Parameter</legend><div id="pb"></div><button type="button" id="pa">➕ Tambah parameter</button><datalist id="pl">${KP.map(k=>`<option value="${k}">`).join('')}</datalist><p class="m">Nama parameter endpoint ini belum diketahui. Isi nama dan nilainya. Kalau gagal, hasilnya akan menyarankan parameter yang diminta server.</p></fieldset>`:'')
  +(e.p!=='free'?`<details ${e.pv||(e.m&&e.m!=='GET')?'open':''}><summary>Lanjutan</summary><label>Path (boleh diedit, mis. untuk ID di URL)<input id="pe" value="${esc(e.path)}"></label><label>Metode<select id="mt">${['GET','POST JSON','POST form'].map(o=>`<option${(e.m||'GET')===o?' selected':''}>${o}</option>`).join('')}</select></label></details>`:'')
  +'<p><button id="go">▶ Jalankan</button></p><div id="out"></div>';
 $('#go').onclick=run;$('#bk').onclick=()=>{$('#app').classList.remove('vd');renderList()};
 if($('#sf'))$('#sf').onclick=()=>{const k=ek(e),f=lsj('fav',[]),i=f.indexOf(k);if(i>=0)f.splice(i,1);else f.unshift(k);SV('fav',f);$('#sf').textContent=i>=0?'☆':'★';toast(i>=0?'Dihapus dari favorit':'Ditambah ke favorit')};
 if(free){$('#pa').onclick=()=>addRow('','').querySelector('.pn').focus();addRow(GUESS(e),'')}
 document.querySelectorAll('[data-q]').forEach(x=>x.onkeydown=ev=>{if(ev.key==='Enter')run()});
 $('#app').classList.add('vd');$('#det').scrollTop=0;
}

const kind=(u,k)=>{const x=u.split(/[?#]/)[0].toLowerCase();
 if(/\.(png|jpe?g|gif|webp|avif|bmp)$/.test(x))return'img';
 if(/\.(mp4|webm|mov|m4v)$/.test(x))return'vid';
 if(/\.(mp3|m4a|ogg|wav|opus|aac|flac)$/.test(x))return'aud';
 if(/thumb|cover|image|photo|poster|avatar|pic|img/i.test(k))return'img';
 if(/video|mp4|nowm|watermark/i.test(k))return'vid';
 if(/audio|mp3|music|sound/i.test(k))return'aud';
 return'file'};
const LBL={img:'Unduh Gambar',vid:'Unduh Video',aud:'Unduh Audio',file:'Unduh File'},
ERR=` onerror="this.outerHTML='<small>Preview tidak bisa dimuat. Tombol unduh tetap bisa dipakai.</small>'"`;
function cards(j){
 const seen=new Set(),out=[];let n=0;
 const walk=(o,k)=>{
  const c={info:[],media:[]},sub=[];
  const add=(v,key)=>{
   if(typeof v==='string'&&/^https?:\/\/\S+$/i.test(v)){if(!seen.has(v)&&n<30){seen.add(v);n++;c.media.push({u:v,k:key,t:kind(v,key)})}}
   else if(v&&typeof v==='object')sub.push([v,key]);
   else if(v!==null&&v!==undefined&&v!==''&&!/^(status|success|code|creator|ok|developer)$/i.test(key)&&c.info.length<10)c.info.push([key,String(v)]);
  };
  if(Array.isArray(o))o.forEach(v=>add(v,k));else for(const key in o)add(o[key],key);
  if(c.info.length||c.media.length)out.push(c);
  sub.forEach(s=>{if(out.length<14)walk(s[0],s[1])});
 };
 walk(j,'');return out;
}
function card(c){
 const ti=c.info.find(i=>/^(title|name|judul|caption)$/i.test(i[0])),
 rows=c.info.filter(i=>i!==ti).map(i=>`<tr><td class="m">${esc(i[0])}</td><td>${esc(i[1].slice(0,140))}</td></tr>`).join(''),
 po=(c.media.find(m=>m.t==='img')||{}).u,
 pv=c.media.map(m=>m.t==='img'?`<img src="${esc(m.u)}" loading="lazy" alt="preview"${ERR}>`:m.t==='vid'?`<video src="${esc(m.u)}" controls playsinline preload="metadata"${po?` poster="${esc(po)}"`:''}${ERR}></video>`:m.t==='aud'?`<audio src="${esc(m.u)}" controls preload="none"${ERR}></audio>`:'').join(''),
 bt=c.media.map(m=>`<a class="btn" href="${esc(m.u)}" data-dl="${esc(m.u)}" data-n="${esc(m.n||'')}" target="_blank" rel="noopener" download="${esc(m.n||'')}">⬇ ${LBL[m.t]}${m.k?' · '+esc(m.k):''}</a>`).join('');
 return `<fieldset>${ti?`<legend>${esc(ti[1].slice(0,60))}</legend>`:''}${pv}${rows?`<table>${rows}</table>`:''}<div class="bts">${bt}</div></fieldset>`;
}
const HM={404:'Endpoint tidak ditemukan. Coba edit Path di Lanjutan.',405:'Endpoint ini mungkin butuh metode POST. Coba ganti Metode di Lanjutan.',400:'Parameter kurang atau salah.',422:'Parameter kurang atau salah.',500:'Error di server API.',502:'Server API sedang bermasalah.',503:'Server API sedang bermasalah.'};
const stat=r=>r.ok?`<p class="m">✔ Berhasil (${r.status}) ${CU}</p>`:`<p class="er">✖ Gagal (HTTP ${r.status})</p>`+(HM[r.status]?`<p class="m">${HM[r.status]}</p>`:'');
const FP=/^(img|image|imageurl|photo|foto|gambar|avatar|pp|file)$/i,isF=(q,e)=>(e.f&&e.f[q])||FP.test(q);
const kl=id=>String(keys[id]||'').split('|').map(s=>s.trim()).filter(Boolean),kix={};
const LW=/limit|quota|kuota|exceed|habis|expired|api ?key|unauthori[sz]ed|forbidden|credit|saldo/i,limited=(r,j)=>[429,402,401].includes(r.status)||(r.status===403&&!!j&&LW.test(JSON.stringify(j).slice(0,600)))||!!(j&&typeof j==='object'&&(j.status===false||j.success===false)&&LW.test(JSON.stringify(j).slice(0,600)));
const firstUrl=o=>{let r=null;const w=v=>{if(r)return;if(typeof v==='string'){if(/^https?:\/\/\S+$/i.test(v))r=v}else if(v&&typeof v==='object')for(const x in v)w(v[x])};w(o);return r};
async function up(file){
 const jobs=[];
 if(/^image\//.test(file.type))jobs.push(['gen',async k=>{const fd=new FormData();fd.append('image',file);return(await fetch('https://gateway.gencipta.com/v1/drive/images',{method:'POST',headers:{Accept:'application/json',Authorization:'Bearer '+k},body:fd})).json()}]);
 jobs.push(['lol',async k=>{const fd=new FormData();fd.append('file',file);return(await fetch('https://api.lolhuman.xyz/api/filetourl?apikey='+encodeURIComponent(k),{method:'POST',body:fd})).json()}]);
 for(const[id,fn]of jobs)for(const k of kl(id)){try{const u=firstUrl(await fn(k));if(u)return u}catch(_){}}
 throw new Error('upload');
}
document.addEventListener('click',async ev=>{
 const a=ev.target.closest&&ev.target.closest('a[data-dl]');if(!a)return;
 ev.preventDefault();const u=a.dataset.dl,t0=a.textContent;a.textContent='⏳ Mengunduh…';
 const get=async x=>{const r=await fetch(x,{referrerPolicy:'no-referrer'});if(!r.ok||+(r.headers.get('content-length')||0)>3e8)throw 0;return r.blob()};
 try{
  let b;try{b=await get(u)}catch(_){if(!proxy)throw 0;b=await get(proxy+encodeURIComponent(u))}
  const l=document.createElement('a'),ext=(b.type.split('/')[1]||'bin').split(/[;+]/)[0],nm=a.dataset.n||((u.split(/[?#]/)[0].split('/').pop()||'').replace(/[^\w.\-]/g,'_')||'unduhan');
  l.href=URL.createObjectURL(b);l.download=/\.\w{2,5}$/.test(nm)?nm:nm+'.'+ext;document.body.append(l);l.click();l.remove();
  a.textContent='✔ Selesai';
 }catch(_){a.textContent='↗ Ketuk lagi untuk membuka';delete a.dataset.dl}
 setTimeout(()=>{a.textContent=t0},3500);
});
const lsj=(k,d)=>LS(k)||d,ek=e=>e.p+'|'+e.path;
let lastUrl='';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const toast=m=>{let t=$('#toast');if(!t){t=document.createElement('div');t.id='toast';t.setAttribute('role','status');document.body.append(t)}t.textContent=m;t.className='on';clearTimeout(t._t);t._t=setTimeout(()=>{t.className=''},2500)};
async function copy(s,msg){try{await navigator.clipboard.writeText(s);toast(msg||'Disalin')}catch(_){toast('Browser menolak menyalin')}}
function mark(e,st,same){
 if(e.p==='free')return;
 const rc=lsj('recent',[]).filter(k=>k!==ek(e));rc.unshift(ek(e));SV('recent',rc.slice(0,8));
 const bd=lsj('bad',{});if(st===404&&same)bd[ek(e)]=1;else if(st<400)delete bd[ek(e)];SV('bad',bd);
}
async function fetchT(u,init,ms){
 ms=ms||25000;const n=(init&&init.method==='POST')?1:3;let last;
 for(let i=0;i<n;i++){
  const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);
  try{
   const r=await fetch(u,Object.assign({},init,{signal:c.signal}));clearTimeout(t);
   if(i===n-1||![500,502,503,504,529].includes(r.status))return r;
   const ra=+(r.headers.get('retry-after')||0);await sleep(Math.min(ra?ra*1000:600*2**i+Math.random()*300,8000));
  }catch(e){clearTimeout(t);last=e;if(i===n-1)throw e;await sleep(600*2**i+Math.random()*300)}
 }
 throw last;
}
const CU='<button type="button" class="cu">📋 Salin URL</button>';
let running=false;
async function run(){if(running)return;running=true;const g=$('#go');if(g)g.setAttribute('aria-busy','true');try{await run0()}finally{running=false;if(g)g.removeAttribute('aria-busy')}}
async function run0(){
 const e=cur,out=$('#out'),v={};
 document.querySelectorAll('[data-q]').forEach(x=>v[x.dataset.q]=x.value.trim());
 for(const f of document.querySelectorAll('[data-f]')){
  const file=f.files&&f.files[0];if(!file)continue;
  out.innerHTML='<p>⏳ Mengunggah file…</p><div class="prog"><i></i></div>';
  try{const u=await up(file);v[f.dataset.f]=u;const t=document.querySelector(`[data-q="${f.dataset.f}"]`);if(t)t.value=u;f.value=''}
  catch(_){out.innerHTML='<p class="er">Upload gagal. Server mungkin memblokir upload dari browser (CORS) atau semua key kena limit. Tempel URL file langsung sebagai gantinya.</p>';return}
 }
 let U;
 const pe=document.querySelector('#pe'),pth0=(pe&&pe.value.trim())||e.path,pth=pth0.replace(/\{(\w+)\}/g,(x,k)=>encodeURIComponent(v[k]||'')),mt=(document.querySelector('#mt')||{}).value||'GET';
 try{U=new URL(e.p==='free'?v.url:P[e.p].base+(pth.startsWith('/')?pth:'/'+pth))}catch(_){out.innerHTML='<p class="er">URL tidak valid. Periksa kolom yang diisi.</p>';return}
 if(e.p!=='free')e.q.forEach(q=>{if(q!=='__q'&&v[q]&&!pth0.includes('{'+q+'}'))U.searchParams.set(q,v[q])});
 document.querySelectorAll('#pb .row').forEach(r=>{const n=r.querySelector('.pn').value.trim(),val=r.querySelector('.pv').value.trim();if(n&&val)U.searchParams.set(n,val)});
 const id=e.p==='free'?Object.keys(P).find(k=>P[k].base&&U.href.startsWith(P[k].base)):e.p,m=id&&e.k!==0?mode(id):'none',own=U.searchParams.has('apikey'),
 ks=m==='none'||own?[null]:kl(id);
 if(!ks.length){out.innerHTML=`<p class="er">${esc(P[id].name)} butuh apiKey. Isi dulu di Pengaturan.</p><button id="gs">⚙ Buka Pengaturan</button>`;$('#gs').onclick=settings;return}
 out.innerHTML='<p>⏳ Memuat…</p><div class="prog"><i></i></div>';{const cu=new URL(U.href);cu.searchParams.delete('apikey');lastUrl=cu.href}
 const s0=kix[id]||0;let res,used=0;
 try{
  for(;used<ks.length;used++){
   const k=ks[(s0+used)%ks.length],V=new URL(U.href),h={};
   if(k){if(m==='query')V.searchParams.set('apikey',k);if(m==='bearer')h.Authorization='Bearer '+k;if(m==='xkey')h['x-api-key']=k}
   const init={headers:h};
   if(mt!=='GET'){const bo={};[...V.searchParams].forEach(([x,y])=>{if(x!=='apikey'){bo[x]=y;V.searchParams.delete(x)}});init.method='POST';if(mt==='POST JSON'){h['Content-Type']='application/json';init.body=JSON.stringify(bo)}else init.body=new URLSearchParams(bo)}
   const r=await fetchT(proxy?proxy+encodeURIComponent(V.href):V.href,init,25000),t=r.headers.get('content-type')||'';
   res={r,t};
   if(/^(image|audio|video)\//.test(t)){res.b=await r.blob();res.lim=[429,402,401].includes(r.status)}
   else{res.x=await r.text();try{res.j=JSON.parse(res.x)}catch(_){}res.lim=limited(r,res.j)}
   if(!res.lim||!k)break;
  }
  if(used>=ks.length)used=ks.length-1;
  if(ks[0])kix[id]=(s0+used)%ks.length;
  const{r,t,b,x,j}=res,note=(used>0?`<p class="m">🔁 Key dialihkan ke cadangan #${(s0+used)%ks.length+1}</p>`:'')+(res.lim&&ks[0]?'<p class="er">Semua key kena limit atau ditolak.</p>':'');
  mark(e,r.status,pth0===e.path);
  if(b){
   const ty=t.startsWith('image')?'img':t.startsWith('audio')?'aud':'vid';
   out.innerHTML=note+stat(r)+card({info:[],media:[{u:URL.createObjectURL(b),k:'',t:ty,n:'hasil.'+(t.split('/')[1]||'bin').split(/[;+]/)[0]}]});return;
  }
  if(!j||typeof j!=='object'){out.innerHTML=note+stat(r)+(r.ok?'':hintH(x,e))+`<pre>${esc(x.slice(0,5000))}</pre>`;return}
  const cs=cards(j),msg=j.message||j.msg||j.error,bad=!r.ok||j.status===false||j.success===false;
  out.innerHTML=note+(bad?`<p class="er">✖ Gagal${r.ok?'':' (HTTP '+r.status+')'}${typeof msg==='string'?': '+esc(msg.slice(0,200)):''}</p>`:`<p class="m">✔ Berhasil (${r.status}) ${CU}</p>`)
   +(!r.ok&&HM[r.status]?`<p class="m">${HM[r.status]}</p>`:'')+(bad?hintH(typeof msg==='string'?msg:x,e):'')+cs.map(c=>card(c)).join('')
   +`<details ${cs.length?'':'open'}><summary>Lihat data mentah</summary><pre>${esc(JSON.stringify(j,null,2).slice(0,20000))}</pre></details>`;
 }catch(err){
  out.innerHTML=err&&err.name==='AbortError'?'<p class="er">Waktu habis. Server API lambat atau tidak merespons. Coba lagi sebentar.</p>':'<p class="er">Gagal terhubung. Penyebab umum: situs memblokir akses dari browser (CORS) atau jaringan bermasalah. Coba isi Proxy CORS di Pengaturan.</p>';
 }
}

function settings(){
 const ops=[['query','apikey di URL'],['bearer','Header Bearer'],['xkey','Header x-api-key'],['none','Tanpa key']];
 const d=dlg('⚙ Pengaturan',
  `<fieldset><legend>Warna Tema</legend><div>${TH.map((t,i)=>`<button type="button" class="sw" data-th="${i}"><i style="background:${t[1]}"></i><i style="background:${t[2]}"></i>${t[0]}</button>`).join('')}</div><label>Warna latar<input type="color" id="c1" value="${th.d}"></label><label>Warna judul jendela<input type="color" id="c2" value="${th.a}"></label></fieldset>`
  +Object.keys(P).filter(k=>k!=='free').map(k=>`<fieldset><legend>${esc(P[k].name)}</legend><input type="password" data-k="${k}" placeholder="apiKey" value="${esc(keys[k]||'')}" autocomplete="off"><select data-a="${k}">${ops.map(o=>`<option value="${o[0]}" ${mode(k)===o[0]?'selected':''}>${o[1]}</option>`).join('')}</select></fieldset>`).join('')
  +`<fieldset><legend>Proxy CORS (opsional)</legend><input id="px" value="${esc(proxy)}" placeholder="https://proxy-kamu.workers.dev/?url="></fieldset>`
  +`<fieldset><legend>Alat</legend><button type="button" id="ck">🔎 Cek kuota Lolhuman</button> <button type="button" id="ex">📤 Salin endpoint buatanku</button> <button type="button" id="im">📥 Impor endpoint</button><pre id="ckr" hidden></pre></fieldset><fieldset><legend>Kontak Developer</legend>${CT.map(c=>`<a class="btn" href="${c[1]}"${c[1].startsWith('mailto')?'':' target="_blank" rel="noopener"'}>${c[0]}</a>`).join('')}</fieldset><p class="m">Beberapa key cadangan: pisahkan dengan tanda |. Otomatis pindah ke key berikutnya jika kena limit. Perubahan hanya disimpan di browser ini.</p>`,
  d=>{
   d.querySelectorAll('[data-k]').forEach(i=>{const k=i.dataset.k,val=i.value.trim();if(val===(window.DEFAULT_KEYS||{})[k])delete uk[k];else uk[k]=val});
   d.querySelectorAll('[data-a]').forEach(i=>{auth[i.dataset.a]=i.value});
   proxy=d.querySelector('#px').value.trim();
   keys=Object.assign({},window.DEFAULT_KEYS,uk);SV('keys',uk);SV('auth',auth);SV('proxy',proxy);toast('Pengaturan disimpan');
  });
 d.querySelectorAll('[data-th]').forEach(b=>b.onclick=()=>{const t=TH[b.dataset.th];applyTheme(t[1],t[2],t[3],true);d.querySelector('#c1').value=t[1];d.querySelector('#c2').value=t[2]});
 d.querySelector('#c1').oninput=e=>applyTheme(e.target.value,th.a,th.b,true);
 d.querySelector('#c2').oninput=e=>applyTheme(th.d,e.target.value,mix(e.target.value),true);
 d.querySelector('#ex').onclick=()=>{const s=custom.map(c=>JSON.stringify([c.p,c.c,c.n,c.path,c.q.join(','),c.d||''])+',').join('\n');if(!s)return toast('Belum ada endpoint buatanmu');copy(s,'Baris endpoint disalin ('+custom.length+')')};
 d.querySelector('#im').onclick=importEp;
 d.querySelector('#ck').onclick=async()=>{const o=d.querySelector('#ckr');o.hidden=false;o.textContent='⏳ Memeriksa…';const L=[];let n=0;for(const k of kl('lol')){n++;try{const r=await fetchT(P.lol.base+'/api/checkapikey?apikey='+encodeURIComponent(k),{},15000),x=await r.text();let j=null;try{j=JSON.parse(x)}catch(_){}L.push('#'+n+' '+k.slice(0,4)+'… HTTP '+r.status+' '+(j?JSON.stringify(j.result||j.message||j):x).slice(0,90))}catch(_){L.push('#'+n+' '+k.slice(0,4)+'… gagal terhubung')}}o.textContent=L.join('\n')};
}
function importEp(){
 dlg('📥 Impor endpoint','<label>Tempel baris endpoint (satu per baris)<textarea id="imt" rows="8" style="width:100%" placeholder="Format sama dengan baris di catalog.js"></textarea></label>',d=>{
  let n=0;d.querySelector('#imt').value.split('\n').forEach(l=>{l=l.trim().replace(/,$/,'');if(!l)return;try{const x=JSON.parse(l);if(Array.isArray(x)&&x.length>=4&&P[x[0]]&&String(x[3]).startsWith('/')){custom.push({p:x[0],c:x[1]||'Lainnya',n:x[2],path:x[3],...pq(x[4]||''),d:x[5]||''});n++}}catch(_){}});
  if(!n){toast('Tidak ada baris yang valid');return false}
  SV('custom',custom);renderList();toast(n+' endpoint diimpor');
 },'Impor');
}

function addEp(){
 dlg('➕ Tambah Endpoint',
  `<label>Provider<select id="ap">${Object.keys(P).filter(k=>k!=='free').map(k=>`<option value="${k}">${esc(P[k].name)}</option>`).join('')}</select></label><label>Kategori<input id="ac" value="Lainnya"></label><label>Nama<input id="an"></label><label>Path<input id="at" placeholder="/api/contoh"></label><label>Parameter (pisah koma)<input id="aq" placeholder="url,text"></label>`,
  d=>{
   const g=s=>d.querySelector(s).value.trim(),n=g('#an'),p=g('#at');
   if(!n||!p.startsWith('/')){alert('Isi nama dan path (diawali /).');return false}
   custom.push({p:g('#ap'),c:g('#ac')||'Lainnya',n,path:p,q:g('#aq').split(',').map(s=>s.trim()).filter(Boolean),d:''});
   SV('custom',custom);renderList();toast('Endpoint ditambahkan');
  },'Tambah');
}

function about(){dlg('Tentang','<p>API Serba Guna 95: satu tempat untuk mencoba banyak REST API. ApiKey tersimpan hanya di browser kamu. Endpoint baru bisa ditambah lewat ➕ atau file catalog.js.</p>',null)}

$('#bs').onclick=settings;$('#ba').onclick=addEp;$('#st').onclick=about;let st;$('#s').oninput=()=>{clearTimeout(st);st=setTimeout(renderList,120)};
$('#list').onclick=e=>{const t=e.target.closest('.it');if(t)show(+t.dataset.i)};
const tick=()=>{$('#clk').textContent=new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'})};
tick();setInterval(tick,3e4);renderList();

function donate(){dlg('☕ Donasi','<p>Suka aplikasinya? Traktir lewat QRIS ya 🙏</p><a href="qris.jpg" target="_blank" rel="noopener"><img src="qris.jpg" alt="QRIS donasi" style="width:100%"></a><p class="m">Ketuk gambar untuk memperbesar atau menyimpannya. Bisa discan pakai e-wallet atau mobile banking apa pun.</p>',null)}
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

function changelog(){dlg('📜 Changelog',window.CHANGELOG.map(c=>`<fieldset><legend>v${esc(c.v)} · ${esc(c.d)}</legend><ul>${c.t.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></fieldset>`).join(''),null)}
$('#bc').onclick=changelog;
$('#sc').onclick=()=>{$('#s').value='';renderList();$('#s').focus()};
$('#ver').textContent='v'+window.CHANGELOG[0].v;

document.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('[data-addp]');if(!b||!$('#pb'))return;const r=addRow(b.dataset.addp,'');b.remove();r.querySelector('.pv').focus()});

document.addEventListener('click',ev=>{const t=ev.target;if(t.classList&&t.classList.contains('cu'))copy(lastUrl,'URL disalin (tanpa apiKey)');if(t.id==='ce'){$('#s').value='';renderList()}});
