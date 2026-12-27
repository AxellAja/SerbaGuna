/* Tampilan desktop (>= 900px): jendela-jendela bergaya Windows 95. Memakai ulang elemen dan fungsi dari app.js. */
(function(){
'use strict';
const mq=window.matchMedia&&matchMedia('(min-width:900px)');
if(mq&&mq.addEventListener)mq.addEventListener('change',()=>location.reload());
if(!mq||!mq.matches)return;
const D=document,$=s=>D.querySelector(s),G=c=>(0,eval)(c);
const E=(t,c,h)=>{const e=D.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
D.body.classList.add('dk');
const dsk=E('div');dsk.id='dsk';D.body.prepend(dsk);
const icons=E('div');icons.id='icons';dsk.append(icons);
const PIX=new Map();
function pix(ch,size){
 let u=PIX.get(ch);
 if(u===undefined){u='';try{const c=D.createElement('canvas');c.width=c.height=20;const x=c.getContext('2d');x.font='15px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(ch,10,11);u=c.toDataURL()}catch(e){}PIX.set(ch,u)}
 if(!u){const s=E('span');s.textContent=ch;return s}
 const i=E('img','pix');i.src=u;i.alt='';i.width=i.height=size;return i;
}
const DW=()=>dsk.clientWidth,DH=()=>dsk.clientHeight;
const WS=new Map();let zc=20,act=null,casc=0,dn=0,openDD=null;

/* ---------- taskbar + menu mulai ---------- */
const tk=E('div');tk.id='dtask';
tk.innerHTML='<button type="button" id="dstart"><img src="logo.png" alt="" width="16" height="16"> Mulai</button><div id="dsep"></div><div id="tbtns"></div><div id="tray"></div>';
D.body.append(tk);
const tbtns=$('#tbtns'),dstart=$('#dstart');
$('#tray').append($('#sx'),$('#clk'));
const sm=E('div');sm.id='smenu';sm.hidden=true;sm.innerHTML='<div class="bn"><span>OezyLabs <b>95</b></span></div><ul class="mm" id="mm"></ul>';
D.body.append(sm);
function closeSM(){sm.hidden=true;dstart.classList.remove('op')}
function closeDD(){if(openDD){openDD.dd.remove();openDD.mi.classList.remove('op');openDD=null}}
D.addEventListener('click',()=>{closeDD();closeSM()});
D.addEventListener('keydown',ev=>{if(ev.key==='Escape'){closeDD();closeSM();if(act&&act.o.dlg)close(act)}});

/* ---------- jendela ---------- */
function setTitle(w,t){if(!w)return;w.title=t;w.el.querySelector('.ti').textContent=t;if(w.btn)w.btn.lastElementChild.textContent=t}
function tb(w){if(w.btn)return;const b=E('button','tbtn','<span></span>');b.type='button';b.prepend(pix(w.o.icon||'📄',14),' ');
 b.onclick=ev=>{ev.stopPropagation();if(w.min)restore(w);else if(act===w)minimize(w);else focus(w)};tbtns.append(b);w.btn=b;setTitle(w,w.title||'')}
function paint(){WS.forEach(x=>{x.el.classList.toggle('on',x===act);x.el.querySelector('.title-bar').classList.toggle('inactive',x!==act);if(x.btn)x.btn.classList.toggle('on',x===act)})}
function focus(w){act=w;w.el.style.zIndex=++zc;paint()}
function topmost(){let b=null;WS.forEach(x=>{if(!x.min&&!x.closed&&(!b||+x.el.style.zIndex>+b.el.style.zIndex))b=x});return b}
function minimize(w){w.min=true;w.el.hidden=true;if(act===w){act=null;const t=topmost();if(t)focus(t)}paint()}
function restore(w){w.min=false;w.el.hidden=false;focus(w)}
function close(w){
 if(w.o.onclose)w.o.onclose();
 if(w.o.persist){w.el.hidden=true;w.closed=true}else{w.el.remove();WS.delete(w.id)}
 if(w.btn){w.btn.remove();w.btn=null}
 if(act===w){act=null;const t=topmost();if(t)focus(t)}paint();
}
function reopen(w){if(w.closed){w.closed=false;w.el.hidden=false;tb(w)}else if(w.min){w.min=false;w.el.hidden=false}focus(w)}
function toggleMax(w){
 const el=w.el;
 if(!w.max){w.rect=[el.style.left,el.style.top,el.style.width,el.style.height];Object.assign(el.style,{left:'0',top:'0',width:'100%',height:'100%',maxHeight:'none'});w.max=true;el.classList.add('mx')}
 else{[el.style.left,el.style.top,el.style.width,el.style.height]=w.rect;el.style.maxHeight='';w.max=false;el.classList.remove('mx')}
 el.querySelector('.cb.mx').setAttribute('aria-label',w.max?'Restore':'Maximize');
}
function drag(w,ev){
 if(ev.target.closest('.cb')||w.max)return;focus(w);
 const r=w.el.getBoundingClientRect(),d0=dsk.getBoundingClientRect(),dx=ev.clientX-r.left,dy=ev.clientY-r.top;
 const mv=e=>{w.el.style.left=Math.max(60-w.el.offsetWidth,Math.min(d0.width-60,e.clientX-d0.left-dx))+'px';w.el.style.top=Math.max(0,Math.min(d0.height-22,e.clientY-d0.top-dy))+'px'};
 const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up)};
 addEventListener('pointermove',mv);addEventListener('pointerup',up);ev.preventDefault();
}
function rsz(w,ev){
 if(w.max)return;ev.preventDefault();ev.stopPropagation();
 const r=w.el.getBoundingClientRect(),sx=ev.clientX,sy=ev.clientY;
 const mv=e=>{w.el.style.width=Math.max(230,r.width+e.clientX-sx)+'px';w.el.style.height=Math.max(110,r.height+e.clientY-sy)+'px'};
 const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up)};
 addEventListener('pointermove',mv);addEventListener('pointerup',up);
}
function buildMenu(w,items){
 const mb=w.el.querySelector('.mb');
 items.forEach(it=>{
  const mi=E('span','mi',esc(it.t));
  mi.onclick=ev=>{ev.stopPropagation();
   if(openDD&&openDD.mi===mi){closeDD();return}closeDD();
   const dd=E('div','dd');
   it.m.forEach(x=>{if(!x){dd.append(E('hr'));return}const r=E('div','i2',esc(x[0]));r.onclick=e2=>{e2.stopPropagation();closeDD();x[1]()};dd.append(r)});
   const b=mi.getBoundingClientRect(),d0=dsk.getBoundingClientRect();dd.style.left=(b.left-d0.left)+'px';dd.style.top=(b.bottom-d0.top)+'px';
   dsk.append(dd);mi.classList.add('op');openDD={dd,mi};focus(w);
  };
  mb.append(mi);
 });
}
function mk(id,o){
 let w=WS.get(id);if(w){reopen(w);return w}
 const el=E('div','window dw');el.dataset.id=id;
 el.innerHTML='<div class="title-bar tt"><div class="title-bar-text"><span class="ico"></span><span class="ti"></span></div><div class="title-bar-controls"><button type="button" class="cb mn" aria-label="Minimize"></button><button type="button" class="cb mx" aria-label="Maximize"></button><button type="button" class="cb cl" aria-label="Close"></button></div></div><div class="mb"></div><div class="window-body wb"></div><div class="rz"></div>';
 el.querySelector('.ico').append(pix(o.icon||'📄',14));
 w={id,el,o,body:el.querySelector('.wb'),min:false,max:false,btn:null,title:o.title||''};
 const W0=Math.min(o.w||480,DW()-16),H0=o.h?Math.min(o.h,DH()-12):0;
 const x=o.x!=null?o.x:Math.max(8,Math.round((DW()-W0)/2)+(casc%6)*24-48),y=o.y!=null?o.y:Math.max(6,50+(casc%6)*24);if(o.x==null)casc++;
 el.style.cssText=`left:${x}px;top:${y}px;width:${W0}px;${H0?'height:'+H0+'px;':''}`;
 if(o.menu)buildMenu(w,o.menu);else el.querySelector('.mb').remove();
 if(o.status){const s=E('div','status-bar sbar','<p class="status-bar-field"></p>');w.sb=s.firstChild;el.insertBefore(s,el.querySelector('.rz'))}
 const tt=el.querySelector('.tt');
 tt.addEventListener('pointerdown',ev=>drag(w,ev));tt.addEventListener('dblclick',ev=>{if(!ev.target.closest('.cb'))toggleMax(w)});
 el.querySelector('.mn').onclick=()=>minimize(w);el.querySelector('.mx').onclick=()=>toggleMax(w);el.querySelector('.cl').onclick=()=>close(w);
 el.querySelector('.rz').addEventListener('pointerdown',ev=>rsz(w,ev));
 el.addEventListener('pointerdown',()=>{if(act!==w)focus(w)},true);
 dsk.append(el);WS.set(id,w);tb(w);setTitle(w,w.title);focus(w);return w;
}
const stat=(w,t)=>{if(w&&w.sb)w.sb.textContent=t};

/* ---------- jendela utama ---------- */
function geom(){const kw=Math.min(520,Math.round(DW()*.34)),ex=100+kw+10;return{kat:{x:100,y:10,w:kw,h:DH()-20},ep:{x:ex,y:10,w:Math.min(DW()-ex-10,1040),h:DH()-20}}}
function openKat(){
 const g=geom().kat,first=!WS.has('kat'),w=mk('kat',{title:'Katalog API',icon:'💻',persist:true,x:g.x,y:g.y,w:g.w,h:g.h,status:1,
  menu:[{t:'File',m:[['Pengaturan…',()=>$('#bs').click()],['Tambah endpoint…',()=>$('#ba').click()],['Impor endpoint…',()=>window.importEp()],null,['Tutup',()=>close(WS.get('kat'))]]},
        {t:'View',m:[['Segarkan daftar',()=>window.renderList()],['Susun jendela',tile]]},
        {t:'Help',m:[['Changelog',()=>$('#bc').click()],['Donasi',()=>$('#bd').click()],['Tentang',()=>$('#st').click()]]}]});
 if(first){w.body.append($('.sr'),$('#cnt'),$('#list'));stat(w,'Buka provider lalu kategori, kemudian pilih fitur.')}
 return w;
}
function openEp(){
 const g=geom().ep,first=!WS.has('ep'),w=mk('ep',{title:'Endpoint',icon:'📄',persist:true,x:g.x,y:g.y,w:g.w,h:g.h,status:1,
  menu:[{t:'File',m:[['Jalankan',()=>{const b=$('#go');if(b)b.click()}],['Salin URL',()=>{const b=$('.cu');if(b)b.click()}],null,['Tutup',()=>close(WS.get('ep'))]]},
        {t:'Help',m:[['Changelog',()=>$('#bc').click()],['Tentang',()=>$('#st').click()]]}]});
 if(first){w.body.append($('#det'));stat(w,'Pilih fitur di jendela Katalog API.')}
 return w;
}
function tile(){const g=geom();[['kat',g.kat],['ep',g.ep]].forEach(([id,r])=>{const w=WS.get(id);if(!w)return;if(w.max)toggleMax(w);Object.assign(w.el.style,{left:r.x+'px',top:r.y+'px',width:r.w+'px',height:r.h+'px'})})}
const _show=window.show;
window.show=function(i){
 _show(i);const e=G('cur'),w=openEp();
 setTitle(w,e.n);stat(w,`${window.PROVIDERS[e.p].name} › ${e.c}   ${e.m&&e.m!=='GET'?e.m:'GET'} ${e.path||''}`);focus(w);
};
const freeIdx=()=>G('all()').findIndex(e=>e.p==='free');
const openFree=()=>{openKat();const i=freeIdx();if(i>=0)window.show(i)};
function openRecent(key){const i=G('all()').findIndex(e=>e.p+'|'+e.path===key);if(i>=0){openKat();window.show(i)}}
function filterProv(name){openKat();$('#s').value=name;window.renderList()}

/* ---------- jendela lain ---------- */
function openProv(){
 const P=window.PROVIDERS,all=G('all()'),kl=G('kl'),md={query:'apikey di URL',bearer:'Bearer',xkey:'x-api-key',none:'tanpa key'};
 const rows=Object.keys(P).filter(k=>k!=='free').map(k=>{const n=all.filter(e=>e.p===k).length,ks=kl(k).length,m=G('mode')(k);
  return `<tr class="rw" data-n="${esc(P[k].name)}"><td>📁 ${esc(P[k].name)}</td><td>${n}</td><td>${esc(md[m]||m)}</td><td>${ks?'✔ '+ks+' key':'—'}</td></tr>`}).join('');
 const w=mk('prov',{title:'Provider',icon:'🖧',w:560,h:Math.min(DH()-30,470),status:1,menu:[{t:'File',m:[['Tutup',()=>close(WS.get('prov'))]]},{t:'Help',m:[['Tentang',()=>$('#st').click()]]}]});
 w.body.innerHTML=`<div class="lvw"><table class="lv"><thead><tr><th>Nama</th><th>Endpoint</th><th>Mode key</th><th>Key</th></tr></thead><tbody>${rows}</tbody></table></div>`;
 stat(w,'Ketuk dua kali sebuah provider untuk melihat endpoint-nya.');
 w.body.querySelectorAll('tr.rw').forEach(r=>{r.onclick=()=>{w.body.querySelectorAll('tr.rw').forEach(x=>x.classList.remove('sel'));r.classList.add('sel')};r.ondblclick=()=>filterProv(r.dataset.n)});
}
function openAddr(){
 const CT=G('CT'),ic={'✉':'✉️','📷':'📷','🐙':'🐙','🎵':'🎵','💬':'💬'};
 const w=mk('addr',{title:'Address Book - Kontak Developer',icon:'📇',w:600,h:Math.min(DH()-30,380),menu:[{t:'File',m:[['Tutup',()=>close(WS.get('addr'))]]},{t:'Help',m:[['Tentang',()=>$('#st').click()]]}]});
 const tb2=CT.map(c=>{const m=c[0].match(/^(\S+)\s+(.*)$/);return `<a class="btn" href="${esc(c[1])}"${c[1].startsWith('mailto')?'':' target="_blank" rel="noopener"'}><span class="ic">${ic[m[1]]||m[1]}</span>${esc(m[2])}</a>`}).join('');
 const vals={'Email':'mzuhrulmilal@gmail.com','Instagram':'@oezyabcd','GitHub':'AxellAja','TikTok':'@oezyabcd','WhatsApp':'+62 857-2679-3717'};
 const rows=CT.map(c=>{const n=c[0].replace(/^\S+\s+/,'');return `<tr class="rw"><td>${esc(n)}</td><td>${esc(vals[n]||'')}</td></tr>`}).join('');
 w.body.innerHTML=`<div class="abt">${tb2}</div><div class="lvw"><table class="lv"><thead><tr><th>Layanan</th><th>Kontak</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}
function openBin(){
 window.dlg('🗑️ Tong Sampah','<p>Hapus data lokal di browser ini?</p><label><input type="checkbox" id="b1" checked> Daftar terakhir dipakai</label><label><input type="checkbox" id="b2" checked> Tanda endpoint rusak</label><label><input type="checkbox" id="b3"> Favorit</label>',d=>{
  const SV=G('SV');if(d.querySelector('#b1').checked)SV('recent',[]);if(d.querySelector('#b2').checked)SV('bad',{});if(d.querySelector('#b3').checked)SV('fav',[]);
  window.renderList();G('toast')('Tong sampah dikosongkan');
 },'Kosongkan');
}
function boot(){
 try{if(sessionStorage.getItem('oz_boot'))return;sessionStorage.setItem('oz_boot','1')}catch(e){}
 const s=E('div','boot','<img src="logo.png" alt=""><h1>OezyLabs <b>95</b></h1><div class="progress-indicator segmented"><span class="progress-indicator-bar"></span></div><p>Memulai…</p>');
 D.body.append(s);s.onclick=()=>s.remove();setTimeout(()=>s.remove(),1400);
}
function shutdown(){
 window.dlg('⏻ Shut Down','<p>Matikan OezyLabs 95?</p>',()=>{
  [...WS.values()].forEach(w=>close(w));
  const s=E('div','off','<p>Sekarang aman untuk menutup tab ini.<br><small>Klik untuk menyalakan lagi.</small></p>');D.body.append(s);
  s.onclick=()=>{s.remove();try{sessionStorage.removeItem('oz_boot')}catch(e){}boot();openKat();openEp();focus(WS.get('kat'))};
 },'Ya');
}

/* ---------- dialog menjadi jendela ---------- */
window.dlg=function(t,b,ok,label){
 const raw=String(t),title=raw.replace(/^[^\p{L}\p{N}]+/u,'').trim(),icon=((raw.match(/^[^\p{L}\p{N}]+/u)||['🗔'])[0].trim())||'🗔';
 const set=/data-k=/.test(b),note=/Changelog/i.test(raw),don=/Donasi/i.test(raw),id='dlg'+(++dn);
 const w=mk(id,{title,icon,dlg:true,w:set?600:don?430:note?560:520,h:set||note?Math.min(DH()-24,note?520:600):0,
  menu:note?[{t:'File',m:[['Tutup',()=>close(w)]]},{t:'Edit',m:[['Salin semua',()=>navigator.clipboard&&navigator.clipboard.writeText($('.np').textContent)]]},{t:'Help',m:[['Tentang',()=>$('#st').click()]]}]:null});
 if(note){
  w.body.innerHTML='<pre class="np"></pre><div class="ft"><button type="button" class="x">Tutup</button></div>';
  w.body.querySelector('.np').textContent=window.CHANGELOG.map(c=>`v${c.v}  (${c.d})\n${c.t.map(x=>'  * '+x).join('\n')}`).join('\n\n');
 }else{
  w.body.innerHTML=`<div class="bd">${b}</div><div class="ft">${ok?`<button type="button" class="ok">${esc(label||'Simpan')}</button> `:''}<button type="button" class="x">${ok?'Batal':'Tutup'}</button></div>`;
 }
 w.body.querySelectorAll('.x').forEach(x=>x.onclick=()=>close(w));
 if(ok)w.body.querySelector('.ok').onclick=()=>{if(ok(w.body)!==false)close(w)};
 if(set)tabify(w);
 return w.body;
};
function tabify(w){
 const bd=w.body.querySelector('.bd'),fs=[...bd.children].filter(x=>x.tagName==='FIELDSET'),note=[...bd.children].filter(x=>x.tagName==='P');
 const gr=[['Tema',f=>/Tema/.test(f.querySelector('legend').textContent)],['API Key',f=>!!f.querySelector('[data-k]')],['Lainnya',()=>true]];
 const tabs=E('menu');tabs.setAttribute('role','tablist');
 const ps=gr.map(()=>{const p=E('div','tabp');p.setAttribute('role','tabpanel');p.append(E('div','window-body'));return p});
 fs.forEach(f=>ps[gr.findIndex(g=>g[1](f))].firstChild.append(f));note.forEach(p=>ps[1].firstChild.append(p));
 gr.forEach((g,i)=>{const li=E('li'),a=E('a',null,esc(g[0]));li.setAttribute('role','tab');li.setAttribute('aria-selected',String(!i));a.href='#';li.append(a);
  li.onclick=ev=>{ev.preventDefault();[...tabs.children].forEach((x,k)=>{x.setAttribute('aria-selected',String(k===i));ps[k].hidden=k!==i})};tabs.append(li)});
 ps.forEach((p,i)=>{p.hidden=i>0});
 Object.assign(bd.style,{display:'flex',flexDirection:'column',padding:'6px 6px 0'});bd.append(tabs,...ps);
}

/* ---------- ikon desktop + menu mulai ---------- */
const IC=[['💻','Katalog API',()=>{openKat();openEp()}],['🖧','Provider',openProv],['📥','Favorit',()=>{openKat();$('#s').value='';window.renderList()}],['🌐','Request Bebas',openFree],['🗑️','Tong Sampah',openBin],['☕','Donasi',()=>$('#bd').click()],['📇','Kontak',openAddr],['📜','Changelog',()=>$('#bc').click()],['⚙️','Pengaturan',()=>$('#bs').click()]];
IC.forEach(([ic,lb,fn])=>{
 const b=E('button','di',`<span class="ic"></span><span class="lb">${esc(lb)}</span>`);b.type='button';b.firstChild.append(pix(ic,32));
 b.onclick=ev=>{ev.stopPropagation();icons.querySelectorAll('.di').forEach(x=>x.classList.remove('sel'));b.classList.add('sel')};
 b.ondblclick=fn;b.onkeydown=ev=>{if(ev.key==='Enter')fn()};icons.append(b);
});
dsk.addEventListener('click',()=>icons.querySelectorAll('.di').forEach(x=>x.classList.remove('sel')));
function buildSM(){
 const ul=$('#mm');ul.innerHTML='';const P=window.PROVIDERS,all=G('all()');
 const li=(ic,t,fn,subs)=>{const l=E('li'),ln=E('div','ln',`<span class="ic">${ic}</span><span>${esc(t)}</span>${subs?'<span class="ar">▶</span>':''}`);l.append(ln);
  if(subs){const s=E('ul','sub mm');subs.forEach(x=>{if(!x){s.append(E('hr'));return}const si=E('li'),sl=E('div','ln',`<span class="ic">${x[0]}</span><span>${esc(x[1])}</span>`);si.append(sl);si.onclick=e=>{e.stopPropagation();if(x[2]){closeSM();x[2]()}};s.append(si)});l.append(s);l.onmouseenter=()=>{s.style.top='-3px';const r=s.getBoundingClientRect(),over=r.bottom-(innerHeight-34);if(over>0)s.style.top=Math.max(-(l.getBoundingClientRect().top-6),-3-over)+'px'}}
  else ln.onclick=e=>{e.stopPropagation();closeSM();fn()};ul.append(l)};
 const provs=Object.keys(P).filter(k=>k!=='free').map(k=>['📁',`${P[k].name} (${all.filter(e=>e.p===k).length})`,()=>filterProv(P[k].name)]);
 const rec=(G("lsj('recent',[])")||[]).map(k=>{const e=all.find(x=>x.p+'|'+x.path===k);return e?['📄',e.n,()=>openRecent(k)]:null}).filter(Boolean);
 li('📂','Programs',null,[['💻','Katalog API',()=>{openKat();openEp()}],['🖧','Provider',openProv],null,...provs]);
 li('📄','Documents',null,rec.length?rec:[['','(kosong)',null]]);
 li('⚙️','Settings',null,[['⚙️','Pengaturan…',()=>$('#bs').click()],['🎨','Warna tema…',()=>$('#bs').click()],['➕','Tambah endpoint…',()=>$('#ba').click()]]);
 li('🔍','Find',null,[['🔍','Cari fitur…',()=>{openKat();$('#s').focus()}],['⭐','Favorit',()=>{openKat();$('#s').value='';window.renderList()}]]);
 li('❓','Help',null,[['📜','Changelog',()=>$('#bc').click()],['☕','Donasi',()=>$('#bd').click()],['📇','Kontak developer',openAddr],['ℹ️','Tentang',()=>$('#st').click()]]);
 li('🏃','Run…',openFree);ul.append(E('hr'));li('⏻','Shut Down…',shutdown);
 ul.querySelectorAll('.ic').forEach(s=>{const t=s.textContent;if(t){s.textContent='';s.append(pix(t,s.closest('.sub')?16:22))}});
}
dstart.onclick=ev=>{ev.stopPropagation();if(sm.hidden){closeDD();buildSM();sm.hidden=false;dstart.classList.add('op')}else closeSM()};

boot();openKat();openEp();focus(WS.get('kat'));
})();
