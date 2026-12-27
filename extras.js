/* OezyLabs: pengaman ringan dari inspect, bunyi error saat klik kanan, dan kejutan. */
(function(){
'use strict';
const D=document,ss=(k,v)=>{try{if(v===undefined)return sessionStorage.getItem(k);sessionStorage.setItem(k,v)}catch(e){return null}};
if(new URLSearchParams(location.search).has('oezy-dev'))ss('oz_dev','1');
const dev=ss('oz_dev')==='1';
const snd=new Audio('sounds/xp-error.mp3');snd.preload='auto';
let lastBeep=0;
const bunyi=()=>{const n=Date.now();if(n-lastBeep<400)return;lastBeep=n;try{snd.currentTime=0;const p=snd.play();if(p&&p.catch)p.catch(()=>{})}catch(e){}};
const tolak=pesan=>{bunyi();if(D.getElementById('oz-deny')||!window.dlg)return;window.dlg('⛔ OezyLabs',`<p id="oz-deny">${pesan}</p>`,null)};
const editable=t=>!!(t&&t.closest&&t.closest('input,textarea,[contenteditable="true"]'));
D.addEventListener('contextmenu',e=>{if(editable(e.target))return;e.preventDefault();tolak('Klik kanan dinonaktifkan di halaman ini.')},true);
if(!dev){
 D.addEventListener('keydown',e=>{const k=String(e.key||'').toLowerCase(),c=e.ctrlKey||e.metaKey,one=k.length===1;
  if(k==='f12'||(c&&e.shiftKey&&one&&'ijck'.includes(k))||(e.metaKey&&e.altKey&&one&&'ijcu'.includes(k))||(c&&(k==='u'||k==='s'))){e.preventDefault();e.stopPropagation();tolak('Inspect elemen dinonaktifkan di halaman ini.')}},true);
 let ketahuan=false;
 setInterval(()=>{const t=performance.now();debugger;const d=performance.now()-t;if(d>150&&!ketahuan){ketahuan=true;tolak('DevTools terdeteksi.')}else if(d<5)ketahuan=false},2000);
}
const st=D.createElement('style');
st.textContent='.oz-bsod{position:fixed;inset:0;z-index:100002;background:#00a;color:#fff;display:flex;align-items:center;justify-content:center;font:15px/1.6 "Courier New",monospace;padding:20px}.oz-bsod div{max-width:640px}.oz-bsod span{display:block;width:max-content;margin:0 auto 14px;background:#aaa;color:#00a;padding:0 10px;font-weight:700}.oz-bsod .c{text-align:center}.oz-saver{position:fixed;inset:0;z-index:100000;background:#000}.oz-saver img{position:absolute;left:0;top:0;width:110px;height:110px;border:0;margin:0}.oz-saver em{position:absolute;left:0;right:0;bottom:18%;text-align:center;color:#fff;font:normal 700 22px "Courier New",monospace}';
D.head.append(st);
function bsod(){
 if(D.querySelector('.oz-bsod'))return;bunyi();
 const b=D.createElement('div');b.className='oz-bsod';
 b.innerHTML='<div><span>OezyLabs</span><p>Terjadi kesalahan fatal 0E di 0028:C0FFEE.<br>Aplikasi ini terlalu keren untuk komputer Anda.</p><p>* Berpura-puralah tidak terjadi apa-apa.<br>* Menekan CTRL+ALT+DEL lagi tidak akan membantu.</p><p class="c">Tekan tombol apa saja untuk melanjutkan _</p></div>';
 D.body.append(b);
 setTimeout(()=>{const off=()=>{b.remove();removeEventListener('keydown',off);removeEventListener('pointerdown',off)};addEventListener('keydown',off);addEventListener('pointerdown',off)},700);
}
const kon=['arrowup','arrowup','arrowdown','arrowdown','arrowleft','arrowright','arrowleft','arrowright','b','a'];let pos=0;
D.addEventListener('keydown',e=>{const k=String(e.key).toLowerCase();pos=k===kon[pos]?pos+1:(k===kon[0]?1:0);if(pos===kon.length){pos=0;bsod()}});
let tap=0,tm;D.addEventListener('click',e=>{if(!e.target.closest||!e.target.closest('#clk'))return;tap++;clearTimeout(tm);tm=setTimeout(()=>{tap=0},1500);if(tap>=7){tap=0;bsod()}});
const IDLE=window.OZ_IDLE||90000,ACT=['pointermove','pointerdown','keydown','touchstart','wheel'];
const calm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
let idle,raf;
function arm(){clearTimeout(idle);if(!calm)idle=setTimeout(saver,IDLE)}
function saver(){
 if(D.querySelector('.oz-saver,.oz-bsod')||D.hidden)return arm();
 const s=D.createElement('div');s.className='oz-saver';s.innerHTML='<img src="logo.png" alt=""><em></em>';D.body.append(s);
 const im=s.firstChild,note=s.lastChild;let x=40,y=60,vx=2.2,vy=1.7,h=0;
 const step=()=>{const W=innerWidth-im.offsetWidth,H=innerHeight-im.offsetHeight;x+=vx;y+=vy;let bx=false,by=false;
  if(x<=0||x>=W){vx=-vx;x=Math.max(0,Math.min(W,x));bx=true}if(y<=0||y>=H){vy=-vy;y=Math.max(0,Math.min(H,y));by=true}
  if(bx||by){h=(h+67)%360;im.style.filter=`hue-rotate(${h}deg)`}if(bx&&by){note.textContent='✨ Pas di pojok! ✨';setTimeout(()=>{note.textContent=''},1500)}
  im.style.transform=`translate(${x}px,${y}px)`;raf=requestAnimationFrame(step)};
 step();
 const wake=()=>{cancelAnimationFrame(raf);s.remove();ACT.forEach(ev=>removeEventListener(ev,wake));arm()};
 setTimeout(()=>ACT.forEach(ev=>addEventListener(ev,wake,{passive:true})),300);
}
ACT.forEach(ev=>addEventListener(ev,()=>{if(!D.querySelector('.oz-saver'))arm()},{passive:true,capture:true}));arm();
})();
