let x=document.getElementById('c').getContext('2d'),go=document.getElementById('go');
let W=640;const Z=.8,half=()=>420;
let RS=1.5,training=false,cine=null,dimT=0,dom=null;const cam={x:320,z:.8};
function fit(){const m=document.querySelector('main'),c=document.getElementById('c'),a=(m&&m.clientWidth/m.clientHeight)||16/9;W=Math.round(360*Math.max(16/9,Math.min(2.3,a)));c.width=W*RS;c.height=360*RS}
addEventListener('resize',fit);fit();
const FLOOR=340,K={},keys={KeyA:'left',KeyD:'right',KeyW:'up',KeyJ:'atk',KeyK:'s1',KeyL:'block',KeyI:'special',KeyP:'s3',ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',KeyS:'down',ArrowDown:'down',KeyU:'s2',KeyO:'dim',KeyH:'domain'};
const MOVES={whirl:{t:34,hit:14,reach:85,dmg:15},grip:{t:30,hit:14,reach:0,dmg:9},leap:{t:48,hit:34,reach:95,dmg:16},punch:{t:18,hit:9,reach:62,dmg:6},kick:{t:30,hit:16,reach:82,dmg:11},upper:{t:34,hit:14,reach:58,dmg:14},sweep:{t:34,hit:17,reach:86,dmg:9},air:{t:24,hit:8,reach:74,dmg:10},throw:{t:32,hit:10,reach:40,dmg:15},dash:{t:28,hit:14,reach:56,dmg:12},tslash:{t:28,hit:12,reach:108,dmg:13},tfreeze:{t:34,hit:16,reach:0,dmg:4},trift:{t:30,hit:14,reach:70,dmg:12},domain:{t:40,hit:20,reach:0,dmg:0},claw:{t:28,hit:12,reach:88,dmg:13},rift:{t:34,hit:16,reach:66,dmg:12},roar:{t:40,hit:18,reach:0,dmg:12},dim:{t:30,hit:15,reach:0,dmg:24},special:{t:40,hit:18,reach:0,dmg:22}};
const CHARS=[{name:'Bara',tm:1,rc:1,col:'#ff8a3d',spd:3.6,pow:1.1,jump:13,sp:'Bola Api',info:'Bola Api (seimbang)'},
{name:'Tirta',tm:1.1,rc:1.15,col:'#2fd4c4',spd:3.4,pow:1,jump:13,sp:'Ombak Pasang',info:'Ombak Pasang (lompati ombaknya)'},
{name:'Bayu',tm:.75,rc:.9,col:'#b98cff',spd:4.6,pow:.85,jump:15,sp:'Pisau Angin',info:'Pisau Angin (gesit, 3 bilah)'},
{name:'Karang',tm:1.3,rc:1.05,col:'#a9c23f',spd:2.7,pow:1.35,jump:11,sp:'Hujan Batu',info:'Hujan Batu (kuat tapi lambat)'},
{name:'Rangga',tm:1,rc:1,col:'#f0a81c',spd:3.3,pow:1.05,jump:13,sp:'Wujud Barong',info:'3 skill, berubah jadi Barong'},
{name:'Void',tm:1,rc:1.1,col:'#9b4dff',spd:3.7,pow:1.1,jump:13,sp:'Naga Kegelapan',info:'Claw, Rift, Roar. Awakening HP 50%, Void Dimension'},
{name:'Ramm',tm:.95,rc:1.05,col:'#5b7cff',spd:3.8,pow:1.05,jump:14,sp:'Time Collapse',info:'Time Fighter: Slash, Freeze, Rift, Domain'}];
let A,B,shots,state='menu',msg='',timer,clock,wins=[0,0],tap={},me=0,foe=1;
const mk=(px,i)=>({...CHARS[i],x:px,y:FLOOR,vx:0,vy:0,hp:100,en:0,face:1,act:null,f:0,stun:0,block:false,low:false,walk:0});
const $=i=>document.getElementById(i),sel=$('sel');
// [gerakan, ikon, nama]
const SK={Bara:[['kick','api','Tendang Api'],['dash','seruduk','Seruduk']],Tirta:[['kick','putar','Tendang Putar'],['throw','banting','Banting']],Bayu:[['dash','terjang','Terjang'],['upper','angin','Naik Angin']],Karang:[['sweep','injak','Injak Bumi'],['throw','banting','Banting']],Rangga:[['whirl','putar','Selendang'],['grip','angin','Cakar Sukma'],['leap','injak','Terkam']]};
SK.Void=[['claw','cakar','Void Claw'],['rift','rift','Shadow Rift'],['roar','raung','Abyssal Roar']];
SK.Ramm=[['tslash','tslash','Time Slash'],['tfreeze','tfreeze','Time Freeze'],['trift','trift','Time Rift']];
const CD=[150,240,330],ULT={Bara:'bola',Tirta:'ombak',Bayu:'pisau',Karang:'batu',Rangga:'barong',Void:'naga',Ramm:'collapse'};
// ikon bergambar: [warna latar, gambar di kotak 48x48]
const F=(d,c='#fff')=>`<path d="${d}" fill="${c}" stroke="#1d1840" stroke-width="2" stroke-linejoin="round"/>`,L=(d,c='#fff',w=4)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const boot=F('M17 9h11v16l12 6q3 7-3 7H17z'),flame=F('M11 40Q2 28 12 17q1 8 5 7Q15 12 25 5q-2 10 7 15q6 9-3 19z','#ffb020');
const IC={atk:['#d9326f',F('M10 17q0-6 6-5q3-4 8-1q5-3 8 2q7-1 7 7v8q-2 11-14 11H18q-8-3-8-10z')+L('M17 14v10M25 13v11M33 15v9M11 28h16','#1d1840',2)],
block:['#2b7fc4',F('M24 6l15 6v12q-2 13-15 19Q11 37 9 24V12z')+F('M24 13l8 4v8q-1 7-8 11z','#8fd8ff')],
up:['#3f9d6a',L('M13 23l11-11 11 11M13 36l11-11 11 11')],
api:['#b8321c',flame+boot],
seruduk:['#c2561a',L('M5 14h13M3 24h11M6 34h13')+F('M22 8l22 16-22 16 5-16z','#ffd34d')],
putar:['#128a8f',L('M38 14A17 17 0 1 0 41 29','#e8ffff')+F('M33 5l12 8-13 6z')+F('M19 16h7v11l8 4q1 5-4 5H19z')],
banting:['#6b4bb8',L('M9 34Q8 6 31 10','#ffd34d')+F('M27 3l13 9-13 7z','#ffd34d')+L('M22 29l10 6 8-6M32 35l-2 8M6 44h36')+'<circle cx="18" cy="26" r="5" fill="#fff"/>'],
terjang:['#5a3fb0',L('M4 17h16M7 25h10M4 33h16','#d9c8ff',3)+F('M20 13l24 11-24 11 7-11z')],
angin:['#7a52c7',L('M10 41q28 2 26-8t-20-6q-6-10 12-11M24 24V7M17 13l7-8 7 8')],
injak:['#6f7f22',F('M16 4h11v15l11 5q3 6-3 6H16z')+L('M5 37h38M24 37l-5 5 4 3M13 37l-6 7M35 37l6 7','#ffd34d',3)],
bola:['#a8281a',F('M4 31Q14 29 16 20Q22 6 35 12Q47 20 40 33Q32 45 17 40Q22 35 4 31z','#ff7a1f')+'<circle cx="29" cy="26" r="9" fill="#ffe27a"/>'],
ombak:['#14608a',F('M4 40Q8 10 29 9q15 2 13 16q-9-9-15-2q-4 10 17 17z','#2fd4c4')+L('M12 30q4-14 18-15','#e8ffff',3)],
pisau:['#4a2f9a',[0,1,2].map(i=>F(`M${8+i*9} ${5+i*5}q22 14 0 30q10-15 0-30z`,i>1?'#fff':'#c9a8ff')).join('')],
barong:['#9c1c1c',F('M8 16l5-11 6 8h10l6-8 5 11v17q-4 10-16 11Q12 43 8 33z','#f0a81c')+F('M13 31h22l-4 9H17z')+'<circle cx="17" cy="22" r="4" fill="#fff"/><circle cx="31" cy="22" r="4" fill="#fff"/>'],
batu:['#5c4a3a',F('M14 22l10-6 12 5 4 12-9 9-15-2-6-9z','#b8a48c')+F('M8 6l8-2 5 7-7 5-7-3z','#8c7a66')+F('M31 4l8 3v8l-9 1z','#8c7a66')]};
Object.assign(IC,{cakar:['#3b0d6e',L('M10 8Q30 20 26 42M22 6Q42 18 38 38M6 18Q18 28 14 40','#d9a8ff',5)],
rift:['#170833','<ellipse cx="24" cy="24" rx="10" ry="20" fill="#000" stroke="#b56cff" stroke-width="4"/>'+L('M4 24h14M30 24h14M38 18l6 6-6 6')],
raung:['#5a0f5c',F('M6 14l14 6v10l-14 6z')+L('M26 17q6 8 0 16M33 11q11 14 0 28M40 6q14 19 0 38','#ff9df2',3)],
naga:['#12031f',F('M6 40Q4 12 26 8l-3 8 15-9-4 13 10 6-13 3 3 7-14-2-4 10z','#7b2cd6')+'<circle cx="27" cy="19" r="3" fill="#ff3df5"/>'],
dim:['#05010f',L('M24 24q6-6 8 2t-10 10-14-10 10-18 22 6','#c77dff',3)+'<circle cx="24" cy="24" r="4" fill="#fff"/>']});
const dial='<circle cx="24" cy="24" r="15" fill="#0b1040" stroke="#8fe6ff" stroke-width="3"/>'+L('M24 14v10l7 5','#fff',3);
Object.assign(IC,{tslash:['#1d2f9e',dial+L('M6 40Q28 30 42 6','#d58cff',6)],
tfreeze:['#0f6e99',dial+L('M24 2v44M5 13l38 22M43 13L5 35','#cdf6ff',2)],
trift:['#3a1a80','<ellipse cx="14" cy="24" rx="8" ry="17" fill="#000" stroke="#8fe6ff" stroke-width="3"/><ellipse cx="35" cy="24" rx="8" ry="17" fill="#000" stroke="#d58cff" stroke-width="3"/>'+L('M15 24h18M28 18l7 6-7 6')],
collapse:['#14063a',dial+L('M2 2l14 14M46 2L32 16M2 46l14-14M46 46L32 32','#ffd34d',5)],
domain:['#050a2e','<circle cx="24" cy="24" r="21" fill="none" stroke="#b07cff" stroke-width="3" stroke-dasharray="6 5"/>'+dial]});
const art=(k,l)=>`<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24" fill="${IC[k][0]}"/><g transform="translate(6 3) scale(.75)">${IC[k][1]}</g></svg><span>${l}</span>`;
$('atk').innerHTML=art('atk','Serang');$('block').innerHTML=art('block','Bertahan');$('up').innerHTML=art('up','Lompat');$('special').innerHTML=art('bola','Ultimate');$('dim').innerHTML=art('dim','Dimensi');$('domain').innerHTML=art('domain','Domain');
const joy=$('joy'),knob=joy.firstElementChild;let jid=null;
function stick(e){const b=joy.getBoundingClientRect();let dx=e.clientX-b.left-b.width/2,dy=e.clientY-b.top-b.height/2;
 if(matchMedia('(orientation:portrait)').matches)[dx,dy]=[dy,-dx];
 const k=Math.min(1,40/(Math.hypot(dx,dy)||1));knob.style.transform=`translate(${dx*k}px,${dy*k}px)`;
 press('left',dx<-16);press('right',dx>16);press('down',dy>24&&dy>Math.abs(dx)*.7);press('up',dy<-32&&-dy>Math.abs(dx))}
function drop(){jid=null;knob.style.transform='';['left','right','down','up'].forEach(k=>press(k,false))}
joy.onpointerdown=e=>{e.preventDefault();jid=e.pointerId;joy.setPointerCapture(jid);stick(e)};
joy.onpointermove=e=>{if(e.pointerId===jid)stick(e)};
joy.onpointerup=joy.onpointercancel=drop;
const O={map:0,foe:0,lv:1,gfx:1,dum:0,win:1,time:1,snd:0,size:1};
const OPT={map:['Map',['Pasar Malam','Pantai Senja','Candi Pagi','Gunung Api']],foe:['Lawan',['Acak','Bara','Tirta','Bayu','Karang','Rangga','Void','Ramm']],lv:['Level',['Mudah','Normal','Sulit']],win:['Menang',['1 ronde','2 ronde','3 ronde']],time:['Waktu',['30 dtk','60 dtk','99 dtk']],snd:['Suara',['Nyala','Mati']],size:['Tombol',['Kecil','Sedang','Besar']],gfx:['Grafis',['Low','Medium','High']],dum:['Latihan lawan',['Diam','Menyerang']]};
const show_=n=>$('menu').setAttribute('data-s',n);
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{if(b.dataset.go==='pick')pick(me);show_(b.dataset.go)});
const LV=[{d:24,b:.12,k:.7},{d:12,b:.35,k:1},{d:5,b:.7,k:1.2}];
for(const k in OPT){const b=document.createElement('button'),[n,v]=OPT[k],show=()=>b.textContent=n+': '+v[O[k]];show();
 b.onclick=()=>{O[k]=(O[k]+1)%v.length;show();mute=O.snd===1;RS=[1,1.5,2][O.gfx];fit();document.documentElement.style.setProperty('--s',[.72,.82,.92][O.size]);if(k==='foe')pick(me)};$(k==='map'||k==='foe'?'match':'opt').appendChild(b)}
let paused=false;
$('pz').onclick=()=>{paused=true;$('pm').hidden=false};
$('res').onclick=()=>{paused=false;$('pm').hidden=true};
$('quit').onclick=()=>{paused=false;$('pm').hidden=true;document.body.className='';go.textContent='Mulai tarung';pick(me);show_('home')};
CHARS.forEach((c,i)=>{const b=document.createElement('button');b.textContent=c.name;b.style.borderColor=c.col;b.onclick=()=>pick(i);sel.appendChild(b)});
function pick(i){me=i;foe=O.foe?O.foe-1:(i+1+Math.floor(Math.random()*6))%7;wins=[0,0];[...sel.children].forEach((b,j)=>b.setAttribute('aria-pressed',j===i));[...sel.children].forEach((b,j)=>b.style.background=j===i?CHARS[j].col:'');reset();state='menu';msg=CHARS[i].name+': '+CHARS[i].info}
function reset(){freeze=0;dom=null;dimT=0;cine=null;if(st)st.forEach(q=>q.ct=0);A=mk(130,me);B=mk(510,foe);shots=[];clock=[30,60,99][O.time]*60;timer=70;state='ready';msg='Siap…'}
go.onclick=()=>{const n=CHARS[me].name;$('s3').hidden=!SK[n][2];$('dim').hidden=n!=='Void';$('domain').hidden=n!=='Ramm';cine=null;dimT=0;SK[n].forEach((q,i)=>{$('s'+(i+1)).innerHTML=art(q[1],q[2])});$('special').innerHTML=art(ULT[n],'Ultimate');drop();st=[newStat(),newStat()];if(!O.foe)foe=(me+1+Math.floor(Math.random()*6))%7;wins=[0,0];reset();document.body.className='play';unlock()};
function press(k,v){if(v&&!K[k])tap[k]=1;K[k]=v}
addEventListener('keydown',e=>{const k=keys[e.code];if(k){e.preventDefault();press(k,true)}});
addEventListener('keyup',e=>{const k=keys[e.code];if(k)press(k,false)});
document.querySelectorAll('[data-k]').forEach(b=>{const k=b.dataset.k;
b.onpointerdown=e=>{e.preventDefault();press(k,true)};
b.onpointerup=b.onpointercancel=b.onpointerleave=()=>press(k,false);
b.oncontextmenu=e=>e.preventDefault()});
let fx=[],shake=0,ac,mute=false,call='',callT=0;
function unlock(){try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')ac.resume()}catch(e){}}
addEventListener('pointerdown',unlock);addEventListener('pointerup',unlock);addEventListener('keydown',unlock);
function tone(type,f1,f2,dur,vol=.2,delay=0){if(!ac||mute)return;const t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(f2,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+dur)}
function noise(freq,dur,vol=.4,delay=0){if(!ac||mute)return;const n=ac.sampleRate*dur|0,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);const src=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();src.buffer=b;f.type='lowpass';f.frequency.value=freq;g.gain.value=vol;src.connect(f).connect(g).connect(ac.destination);src.start(ac.currentTime+delay)}
const SFX={Bara(){noise(900,.6,.6);tone('sawtooth',120,500,.4)},Tirta(){noise(1800,.8,.5);tone('sine',600,150,.7,.25)},Bayu(){[0,.1,.2].forEach(d=>{noise(5000,.12,.35,d);tone('triangle',1500,500,.12,.15,d)})},Karang(){[.2,.45,.7].forEach(d=>{noise(250,.3,.9,d);tone('square',90,40,.25,.2,d)})}};
function special(p,o){const add=q=>shots.push({x:p.x+p.face*30,y:p.y-70,d:p.face,v:0,vy:0,o,col:p.col,kind:p.name,...q,dmg:q.dmg*p.pow});
 (SFX[p.name]||SFX.Bara)();call=p.sp;callT=60;freeze=36;caster=p;st[p===A?0:1].sp++;
 if(p.name==='Ramm'){cine={t:130,p,o,d:32*p.pow*(dom&&dom.p===p?1.3:1),title:'TIME COLLAPSE'};shake=14}
 else if(p.name==='Rangga'||p.name==='Void'){p.beast=480;p.shield=35;shake=14}
 else if(p.name==='Bara')add({v:8,size:22,dmg:22});
 else if(p.name==='Tirta')add({y:FLOOR-20,v:5.5,size:28,dmg:22});
 else if(p.name==='Bayu')[100,72,44].forEach((h,i)=>add({y:p.y-h,x:p.x+p.face*(30-i*45),v:11,size:11,dmg:10}));
 else[-55,0,55].forEach((dx,i)=>add({x:o.x+dx,y:60-i*90,vy:7.5,size:20,dmg:10}))}
let st,freeze=0,caster,stop=0,flash=0;
const newStat=()=>({dmg:0,hit:0,max:0,sp:0,perf:0,cc:0,ct:0});st=[newStat(),newStat()];
function hurt(t,from,d,br){const h0=t.hp,guard=!br&&t.block&&t.face===-(Math.sign(t.x-from)||1);fx.push({x:t.x,y:t.y-(t.low?45:80),t:14,col:t.block?'#8fd8ff':'#ffd34d'});shake=d>9?14:6;stop=guard?2:d>9?8:4;if(!guard){const f=fx[fx.length-1];f.big=d>9;f.word=d>14?'DUARR!':d>9?'BUK!':'';if(d>14)flash=8}
if(t.block&&!br)tone('square',900,600,.08,.15);else{noise(d>9?700:1600,.14,.7);tone('sine',d>9?160:240,50,.15,.4)}const dir=Math.sign(t.x-from)||1;
if(t.beast){const a=Math.min(t.shield,d);t.shield-=a;t.hp-=d-a}else if(!br&&t.block&&t.face===-dir){t.hp-=d*.15;t.vx=dir*3}else{t.hp-=d;t.stun=19;t.act=null;t.vx=dir*6;t.en=Math.min(100,t.en+d)}
t.hp=Math.max(0,t.hp);
const q=st[t===A?1:0];q.dmg+=h0-t.hp;if(!guard){q.hit++;q.cc=q.ct>0?q.cc+1:1;q.ct=65;q.max=Math.max(q.max,q.cc);st[t===A?0:1].ct=0;if(q.cc>1)tone('square',300+q.cc*90,600+q.cc*90,.1,.1)}}
function step(p,o,c){
if(p.domCd>0)p.domCd--;if(p.frz>0){p.frz--;p.block=false;p.moving=0;return}
const boost=dom&&dom.p===p;if(boost)p.cd?.forEach((v,i)=>{if(v>0)p.cd[i]--});
const ground=p.y>=FLOOR,ATK=['domain','dim','special','throw','dash','s1','s2','s3','atk','punch','kick'];
c={...c};const pressed=ATK.find(k=>c[k]);if(pressed)p.buf={k:pressed,t:16};
if(p.wait>0)p.wait--;
if(p.act||p.stun>0||p.wait>0)ATK.forEach(k=>c[k]=0);else if(p.buf&&p.buf.t>0){c[p.buf.k]=1;p.buf=null}
if(p.buf)p.buf.t--;
p.cd=p.cd||[0,0,0];if(p.dimCd>0)p.dimCd--;if(p.slow>0)p.slow--;if(p.beast>0&&--p.beast===0)p.shield=0;p.cd.forEach((v,i)=>{if(v>0)p.cd[i]--});
if(p.stun>0){p.stun--;p.low=false}
else if(p.act){p.f++;const m=p.m,d=m.dmg*p.pow*(p===B?LV[O.lv].k:1)*(boost?1.3:1);
 if(p.act==='dash'&&p.f<=m.hit+4)p.x+=p.face*5.6;
 if(p.f===m.hit){const g=Math.abs(o.x-p.x);
  if(p.act==='rift'){fx.push({x:p.x,y:p.y-60,t:14,col:'#9b4dff',big:1});p.x=o.x+p.face*46;p.face*=-1;fx.push({x:p.x,y:p.y-60,t:14,col:'#9b4dff',big:1})}
  if(p.act==='roar'){shake=18;noise(160,.8,1);fx.push({x:p.x,y:p.y-70,t:14,col:'#ff3df5',big:1});if(g<250){hurt(o,p.x,d);o.vx=p.face*18}}
  if(p.act==='tslash'){fx.push({x:p.x+p.face*70,y:p.y-70,t:14,col:'#8fe6ff',big:1});noise(4000,.2,.5)}
  if(p.act==='trift'){const hole=()=>fx.push({x:p.x,y:p.y-60,t:14,col:'#8fe6ff',big:1});hole();p.x=o.x+p.face*48;p.face*=-1;hole();tone('sine',900,200,.25,.2)}
  if(p.act==='tfreeze'){tone('triangle',1600,200,.6,.3);fx.push({x:o.x,y:o.y-70,t:14,col:'#cdf6ff',big:1});if(g<340&&!o.block){hurt(o,p.x,d);o.frz=boost?170:110;o.vx=o.vy=0}}
  if(p.act==='domain'){dom={t:480,p,o};p.domCd=1800;shake=20;call='Eternal Time';callT=70;tone('sine',80,900,1.2,.35);noise(400,1,.7)}
  if(p.act==='dim'){cine={t:120,p,o,d};dimT=0;tone('sawtooth',60,600,1.6,.3)}
  if(p.act==='special')special(p,o);
  if(p.act==='grip'){shots.push({x:p.x+p.face*30,y:p.y-70,d:p.face,v:7,vy:0,o,col:'#ffcf4a',kind:'Bayu',size:18,dmg:d,slow:120});noise(1200,.4,.5)}
  if(p.act==='leap'){shake=16;noise(200,.45,1);fx.push({x:p.x,y:FLOOR,t:14,col:'#ffcf4a',big:1})}}
 if(p.act==='leap'){if(p.f===1){p.vy=-10.2;p.lv=Math.max(-9,Math.min(9,(o.x-p.x-p.face*30)/40))}if(p.f<m.hit)p.x+=p.lv}
 if(m.reach&&!p.done&&p.f>=m.hit&&p.f<m.hit+5){const dx=p.act==='whirl'||p.act==='leap'?Math.abs(o.x-p.x)+1:(o.x-p.x)*p.face,high=p.act==='punch'||p.act==='throw';
  if(dx>0&&dx<m.reach+18&&Math.abs(o.y-p.y)<(p.act==='air'?90:60)&&!(high&&o.low)){p.done=1;hurt(o,p.x,d,p.act==='throw');p.en=Math.min(100,p.en+d*1.6);
   if(p.act==='leap'&&!o.block&&!o.beast)o.vy=-11;
   if(p.act==='upper'&&!o.block)o.vy=-9.3;if(p.act==='throw'){o.vy=-7.6;o.vx=-p.face*11}}}
 if(p.f>=m.t){p.wait=p.act==='punch'?8:14;p.act=null}}
else{p.face=o.x>p.x?1:-1;p.low=c.down&&ground;p.block=c.block&&ground;
 const go_=a=>{const b=MOVES[a],k=a==='special'?1:p.tm;const hit=Math.round(b.hit*k*1.15);p.m={t:hit+Math.round((b.t-b.hit)*k*1.35),hit,reach:b.reach*p.rc,dmg:b.dmg};p.act=a;p.f=0;p.done=0;if(a!=='special')noise(a==='dash'?1200:3000,.09,.2)};
 if(c.special&&p.en>=100){go_('special');p.en=0}
 else if(0){}
 else if(c.dim&&p.name==='Void'&&p.en>=50&&!p.dimCd){go_('dim');p.en-=50;p.dimCd=900}
 else if(c.domain&&p.name==='Ramm'&&p.en>=50&&!p.domCd&&!dom&&ground){go_('domain');p.en-=50}
 else if(c.throw&&ground)go_('throw');
 else if(c.dash&&ground)go_('dash');
 else if((c.s1||c.s2||c.s3&&SK[p.name][2])&&!p.beast){const i=c.s1?0:c.s2?1:2;if(!p.cd[i]&&(ground||SK[p.name][i][0]==='kick')){let a=SK[p.name][i][0];if(a==='kick'&&!ground)a='air';go_(a);p.cd[i]=CD[i];p.m.dmg*=1.2}}
 else if(p.beast&&(c.atk||c.s1||c.s2||c.s3)){if(ground){go_('dash');p.m.dmg*=1.5}}
 else if(c.atk)go_(!ground?'air':p.low?'sweep':'punch');
 else if(c.punch)go_(p.low?'upper':'punch');
 else if(c.kick)go_(!ground?'air':p.low?'sweep':'kick');
 if(c.up&&ground){tone('sine',220,520,.14,.12);p.vy=-p.jump*.845;p.low=false}
 const mv=p.block||p.low?0:(c.right?1:0)-(c.left?1:0);p.x+=mv*p.spd*.82*(boost?1.35:1)*(p.slow>0?.45:1);p.moving=mv;if(mv)p.walk+=.2*mv*p.face}
if(p.act||p.stun){p.block=false;p.moving=0}
p.x+=p.vx;p.vx*=.8;p.y+=p.vy;p.vy+=.5;if(p.y>=FLOOR){p.y=FLOOR;p.vy=0}
p.x=Math.max(320-half(),Math.min(320+half(),p.x))}
let aiC={},aiT=0;
function ai(){if(--aiT<=0){aiT=(LV[O.lv].d+Math.random()*10)*1.2;aiC={};const d=Math.abs(A.x-B.x),r=Math.random(),to=A.x<B.x?'left':'right',away=to==='left'?'right':'left';
if(B.en>=100&&d>120)aiC.special=1;
else if(d<55&&r<.15)aiC.throw=1;
else if(d<90&&r>.85){aiC.down=1;aiC[r>.92?'kick':'punch']=1}
else if(d>150&&r>.9)aiC.dash=1;
else if(A.act&&d<110&&r<LV[O.lv].b)aiC.block=1;
else if(d>90){aiC[to]=1;if(r<.08)aiC.up=1}
else if(r<.35)aiC.punch=1;else if(r<.55)aiC.kick=1;else if(r<.68)aiC[away]=1}
if(B.name==='Void'&&B.en>=50&&!B.dimCd&&Math.random()<.03)aiC.dim=1;
if(B.name==='Ramm'&&B.en>=50&&!B.domCd&&!dom&&Math.random()<.03)aiC.domain=1;
if((B.name==='Ramm'||B.name==='Rangga'||B.name==='Void')&&!aiC.special&&Math.random()<.05*(1+O.lv)){const g=Math.abs(A.x-B.x);aiC[g<90?'s1':g<220?'s3':'s2']=1}
return aiC}
function update(){
if(state==='ready'){if(--timer<=0){state='fight';msg='';tone('square',660,990,.3,.2)}tap={};return}
if(state==='over'){if(--timer<=0){if(Math.max(...wins)>O.win){showEnd()}else reset()}return}
if(state!=='fight')return;
if(cine){if(--cine.t<=0){const{p,o,d,title}=cine;cine=null;hurt(o,p.x,d,true);if(!title){o.slow=300;dimT=300}tap={}}return}
if(dimT>0)dimT--;
if(dom){dom.o.slow=2;if(--dom.t===40){call='Domain tertutup';callT=40;tone('sine',900,80,.7,.3)}if(dom.t<=0)dom=null}
for(const p of[A,B])if((p.name==='Void'||p.name==='Ramm')&&!p.awk&&p.hp>0&&p.hp<=50){p.awk=true;p.pow*=1.25;p.spd*=1.15;call='Awakening';callT=60;freeze=45;caster=p;shake=16;SFX.Karang()}
st.forEach(q=>q.ct--);
const c={...K};for(const k in tap)c[k]=1;tap={};
step(A,B,c);step(B,A,training&&!O.dum?{}:ai());
if(training){clock=99*60;A.en=100;if(!B.stun)B.hp=Math.min(100,B.hp+1);B.hp=Math.max(1,B.hp);if(A.hp<=15)A.hp=100}
const gap=B.x-A.x;if(Math.abs(gap)<40&&Math.abs(A.y-B.y)<70){const push=(40-Math.abs(gap))/2*(Math.sign(gap)||1);A.x-=push;B.x+=push}
shots=shots.filter(q=>{q.x+=q.d*q.v*.82;q.y+=q.vy*.82;if(Math.abs(q.x-q.o.x)<q.size+6&&q.y>q.o.y-(q.o.low?65:115)&&q.y<q.o.y+4){hurt(q.o,q.x-q.d*20,q.dmg);if(q.slow)q.o.slow=q.slow;return false}return q.x>-320&&q.x<960&&q.y<FLOOR+10});
if(--clock<=0||A.hp<=0||B.hp<=0){state='over';timer=130;[523,415,330,262].forEach((f,i)=>tone('square',f,f*.98,.22,.15,i*.16));
 if(A.hp===B.hp)msg='Seri';else{const w=A.hp>B.hp?0:1;wins[w]++;const perfect=[A,B][w].hp>=100;if(perfect)st[w].perf++;msg=(clock<=0?'Waktu habis, ':'K.O.! ')+[A,B][w].name+' menang'; if(perfect)msg='PERFECT!'}}}
function line(col,w,...p){x.strokeStyle=col;x.lineWidth=w;x.lineCap=x.lineJoin='round';x.beginPath();x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.stroke()}
function dot(px,py,r,col){x.fillStyle=col;x.beginPath();x.arc(px,py,r,0,7);x.fill()}
function box(px,py,w,h,col){x.fillStyle=col;x.fillRect(px,py,w,h)}
function limb(col,w,...p){line('#140f30',w+5,...p);line(col,w,...p);line('#ffffff38',w*.28,...p.map((v,i)=>v+(i%2?-w*.22:w*.26)));line('#0000002e',w*.3,...p.map((v,i)=>v+(i%2?w*.22:-w*.28)))}
// pose: pinggul, dada, tangan depan, tangan belakang, kaki depan, kaki belakang
const P=t=>t.split(' ').map(Number);
const G=P('0 -52 3 -90 28 -96 16 -80 18 0 -18 0');
const BLOCK=P('-4 -50 -2 -88 18 -108 20 -86 16 0 -22 0'),LOW=P('-4 -28 6 -62 30 -70 18 -56 26 0 -26 0'),JUMP=P('0 -58 4 -96 26 -108 -10 -100 18 -24 -12 -12'),HURT=P('-8 -50 -20 -84 -6 -70 -36 -74 14 0 -22 0'),KO=P('-10 -12 -46 -16 -30 -4 -64 -4 30 -4 20 -16');
// tiap jurus: [ancang-ancang, serangan]
const WIN=P('0 -54 2 -94 18 -148 -18 -74 18 0 -18 0');
const COMMON={whirl:[P('-4 -44 -8 -80 -40 -84 30 -70 24 0 -24 0'),P('4 -46 8 -82 56 -76 -48 -84 34 0 -30 0')],grip:[P('-8 -48 -14 -86 -30 -80 -34 -92 22 0 -24 0'),P('8 -48 16 -86 56 -90 46 -76 30 0 -22 0')],leap:[P('0 -56 2 -94 -6 -146 -18 -140 20 -26 -12 -16'),P('6 -26 22 -58 40 -8 30 -12 30 0 -26 0')],sweep:[P('-6 -26 -10 -60 -20 -40 -30 -56 10 -10 -20 0'),P('-12 -22 -22 -52 -40 -20 -6 -40 70 -4 -26 0')],throw:[P('0 -52 10 -88 36 -86 32 -74 22 0 -18 0'),P('-6 -52 -14 -90 -24 -116 -30 -102 20 0 -22 0')],special:[P('-8 -46 -14 -82 -26 -66 -30 -76 22 0 -24 0'),P('8 -48 16 -86 52 -84 46 -74 30 0 -20 0')],air:[P('0 -60 0 -98 20 -96 -16 -96 22 -30 -10 -20'),P('0 -60 -14 -94 8 -100 -34 -84 56 -34 -8 -22')]};
const STYLE={
Bara:{punch:[P('-4 -52 -6 -90 -16 -82 22 -90 18 0 -20 0'),P('10 -50 18 -88 62 -90 4 -76 30 0 -20 0')],kick:[P('-2 -54 -6 -92 14 -92 -20 -80 20 -44 -8 0'),P('0 -56 -18 -90 -2 -86 -38 -68 56 -92 -6 0')],upper:[P('0 -30 12 -60 20 -36 26 -66 24 0 -22 0'),P('6 -60 10 -100 26 -154 -8 -76 20 -4 -16 0')],dash:[P('-8 -46 -10 -82 -28 -78 14 -80 20 0 -28 0'),P('22 -46 46 -74 86 -74 14 -62 44 0 -26 -6')]},
Tirta:{punch:[P('-6 -50 -10 -88 -18 -74 -14 -90 18 0 -24 0'),P('10 -48 14 -86 54 -96 52 -76 34 0 -22 0')],kick:[P('2 -52 14 -88 -10 -80 36 -84 8 0 -30 -30'),P('4 -52 -20 -76 -44 -70 4 -62 62 -54 -2 0')],upper:[P('0 -34 -8 -68 -24 -44 -28 -60 22 0 -22 0'),P('4 -54 0 -94 30 -134 16 -138 24 0 -18 0')],dash:[P('-10 -40 -4 -72 -24 -60 -30 -72 18 0 -30 0'),P('16 -34 30 -64 68 -70 64 -54 56 -4 -18 0')]},
Bayu:{punch:[P('-2 -52 4 -90 36 -92 -12 -86 20 0 -18 0'),P('8 -50 20 -86 4 -88 60 -84 30 0 -20 0')],kick:[P('0 -48 0 -84 24 -84 -16 -84 14 -10 -16 0'),P('8 -68 -2 -104 26 -112 -24 -104 40 -62 -6 -22')],upper:[P('0 -30 14 -58 -4 -34 -14 -50 26 0 -22 0'),P('4 -74 -16 -104 -36 -96 -40 -80 30 -126 -10 -44')],dash:[P('-10 -34 14 -56 -18 -50 -26 -62 22 0 -30 0'),P('24 -34 52 -52 14 -44 -2 -54 70 -20 -8 -6')]},
Karang:{punch:[P('-2 -54 -8 -94 -10 -148 -20 -142 20 0 -22 0'),P('10 -42 26 -74 56 -46 46 -40 32 0 -20 0')],kick:[P('-4 -52 -6 -90 22 -100 -28 -96 24 -52 -10 0'),P('10 -46 14 -84 36 -70 -20 -76 48 0 -22 0')],upper:[P('-4 -32 14 -60 30 -30 22 -26 28 0 -24 0'),P('6 -56 4 -98 34 -138 24 -130 24 0 -20 0')],dash:[P('-12 -46 -16 -82 -34 -70 -38 -84 18 0 -30 0'),P('24 -40 58 -60 34 -40 24 -34 34 0 -20 0')]}};
const mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),ease=k=>k*k*(3-2*k);
function target(p){
 if(p.hp<=0)return KO;
 if(state==='over'&&!p.act&&p.hp>=(p===A?B:A).hp)return WIN;
 if(p.stun>0)return HURT;
 if(p.act){const m=p.m,[w,h]=STYLE[p.name==='Rangga'?'Bara':p.name][p.act]||COMMON[p.act],base=p.act==='air'?JUMP:p.low?LOW:G,half=m.hit*.55;
  if(p.f<half)return mix(base,w,ease(p.f/half));
  if(p.f<m.hit)return mix(w,h,ease((p.f-half)/(m.hit-half)));
  return mix(h,base,ease(Math.max(0,(p.f-m.hit-4)/Math.max(1,m.t-m.hit-4))))}
 if(p.y<FLOOR)return JUMP;
 if(p.block)return BLOCK;
 if(p.low)return LOW;
 const t=G.slice(),br=Math.sin(tick/14+p.x*0)*2;
 [3,5,7].forEach(i=>t[i]+=br);
 if(p.moving){const a=p.walk*.8,sn=Math.sin(a)*20,cs=Math.cos(a);t[8]=sn;t[10]=-sn;t[9]=-Math.max(0,cs)*13;t[11]=-Math.max(0,-cs)*13;t[1]-=Math.abs(cs)*3}
 return t}
function joint(ax,ay,bx,by,len,side){const dx=bx-ax,dy=by-ay,d=Math.hypot(dx,dy)||1,h=Math.sqrt(Math.max(0,len*len-d*d/4))*side;return[(ax+bx)/2-dy/d*h,(ay+by)/2+dx/d*h]}
function face(p,a,b){const k='#140f30',won=state==='over'&&p.hp>0&&p.hp>=(p===A?B:A).hp;
 if(p.hp<=0){for(const e of[2,11]){line(k,2,a+e-3,b-5,a+e+3,b+1);line(k,2,a+e+3,b-5,a+e-3,b+1)}dot(a+8,b+8,3,k);return}
 if(p.stun>0){line(k,3,a+1,b-5,a+6,b-2,a+1,b+1);line(k,3,a+14,b-5,a+9,b-2,a+14,b+1);dot(a+8,b+8,4,k);return}
 const blink=(tick+(p===A?0:70))%170<7;
 if(won||blink)line(k,2.5,a+3,b-1,a+7,b-4,a+11,b-1);else{dot(a+8,b-2,4.5,'#fff');dot(a+9.5,b-2,2.5,k)}
 line(k,3,a+2,b-(p.act?11:9),a+14,b-(p.act?5:8));
 if(p.act){x.fillStyle=k;x.beginPath();x.arc(a+9,b+7,4,0,3.14);x.fill();line('#fff',1.5,a+6,b+8,a+12,b+8)}
 else if(won)line(k,2,a+4,b+6,a+9,b+10,a+14,b+5);else line(k,2,a+6,b+8,a+13,b+7)}
function barong(p){const b=Math.sin(tick/7)*3,k='#140f30';x.save();x.translate(p.x,p.y);x.scale(p.face,1);
 glow(0,-80,130,'#f0a81c66');for(const a of[-55,-25,25,55])limb('#6b1414',20,a*.8,-60,a+(p.moving?Math.sin(p.walk+a)*9:0),-4);
 limb('#b3261e',72,-48,-76+b,30,-82+b);line('#ffd34d',6,-48,-92+b,20,-100+b);limb('#f0a81c',12,-70,-80,-100,-115+b,-86,-145);
 for(let i=0;i<14;i++){const a=i*.449;dot(52+Math.cos(a)*42,-112+b+Math.sin(a)*42,13,i%2?'#f4efff':'#f0a81c')}
 dot(54,-112+b,40,k);dot(54,-112+b,36,'#c92a22');for(const e of[40,70]){dot(e,-122+b,11,'#fff');dot(e+3,-121+b,5,k)}
 box(34,-96+b,48,p.act?28:14,k);for(let i=0;i<5;i++){box(36+i*10,-96+b,6,8,'#fff');box(36+i*10,p.act?-76+b:-90+b,6,8,'#fff')}
 x.fillStyle='#ffd34d';x.beginPath();x.moveTo(30,-142+b);[[36,-176],[46,-154],[56,-184],[66,-154],[78,-176],[80,-142]].forEach(([a,c])=>x.lineTo(a,c+b));x.fill();x.restore()}
function fighter(p){if(p.beast>0)return barong(p);
 const goal=target(p);if(!p.pose){p.pose=G.slice();p.pv=G.map(()=>0)}
 if(!paused&&!stop&&!p.frz){const k=p.act||p.stun?.42:.16,damp=p.act||p.stun?.38:.55;p.pose.forEach((v,i)=>{p.pv[i]=p.pv[i]*damp+(goal[i]-v)*k;p.pose[i]=v+p.pv[i]})}
 const[hx,hy,cx,cy,ax,ay,bx,by,fx1,fy1,gx,gy]=p.pose,n=p.name,big=n==='Karang',c=p.stun>0&&p.stun%4<2?'#fff':p.col,skin=big?'#c98d66':'#f2b889';
 const dark={Bara:'#7a2418',Tirta:'#12566b',Bayu:'#3b2670',Karang:'#4a4038',Rangga:'#6b1414',Void:'#2a0f52',Ramm:'#16205c'}[n],hdx=cx+4,hdy=cy-24,w=big?17:n==='Bayu'?11:13;
 x.save();x.fillStyle='#0006';x.beginPath();x.ellipse(p.x,FLOOR+6,(big?44:34)-(FLOOR-p.y)/8,7,0,0,7);x.fill();
 const side=p.x<320?1:-1;x.fillStyle='#0003';x.beginPath();x.ellipse(p.x-side*34,FLOOR+9,52,6,0,0,7);x.fill();
 if(p.en>=100||p.act==='special')glow(p.x,p.y-70,85+Math.sin(tick/6)*8,p.col+'77');
 x.translate(p.x,p.y);x.scale(p.face,1);
 if(n==='Bayu'&&p.act==='air'){x.translate(0,-70);x.rotate(p.f/p.m.t*6.28);x.translate(0,70)}
 const leg=(fx_,fy_,col)=>{const[kx,ky]=joint(hx,hy,fx_,fy_,29,-1);limb(col,w+2,hx,hy,kx,ky,fx_,fy_);limb('#1d1840',w-4,fx_,fy_,fx_+9,fy_)};
 const arm=(px,py,col,hand)=>{const sx=cx,sy=cy+4,[ex,ey]=joint(sx,sy,px,py,23,1);limb(col,w,sx,sy,ex,ey,px,py);
  dot(px,py,big?13:9,'#140f30');dot(px,py,big?11:7,hand)};
 const glove={Bara:'#e0367a',Tirta:'#e8ffff',Bayu:'#ffd34d',Karang:'#8c7a66',Rangga:'#fff1c4',Void:'#d9a8ff',Ramm:'#8fe6ff'}[n];
 const wave=Math.sin(tick/8)*5;
 if(n==='Bayu')limb('#ff5f8f',7,cx,cy-6,cx-30,cy-10+wave,cx-56,cy-wave);
 if(n==='Tirta')limb('#140f30',11,hdx-8,hdy-8,hdx-28,hdy+6+wave,hdx-34,hdy+34);
 leg(gx,gy,dark);arm(bx,by,dark,glove);
 limb(c,big?36:n==='Bayu'?18:24,hx,hy,cx,cy);
 line('#fff4',4,cx+6,cy+6,hx+6,hy-10);line('#ffd34d',6,hx-9,hy-4,hx+9,hy-4);
 if(n==='Tirta')limb(dark,8,hx,hy,hx-10-wave,hy+24);
 if(big){line(dark,7,cx-12,cy,hx+8,hy-14)}
 leg(fx1,fy1,c);
 dot(hdx,hdy,19,'#140f30');dot(hdx,hdy,16,skin);
 face(p,hdx,hdy);
 if(n==='Bara'){x.fillStyle='#ff4d1f';x.beginPath();x.moveTo(hdx-17,hdy-4);[[-24,-26],[-9,-18],[-4,-34],[5,-19],[16,-28],[16,-9]].forEach(([a,b])=>x.lineTo(hdx+a,hdy+b+(b<-20?wave/2:0)));x.fill();line('#fff',5,hdx-16,hdy-9,hdx+16,hdy-9);line('#fff',4,hdx-16,hdy-9,hdx-30,hdy+wave)}
 else if(n==='Tirta'){x.fillStyle='#140f30';x.beginPath();x.arc(hdx-2,hdy-3,17,2.7,5.9);x.fill();dot(hdx-10,hdy-15,7,'#2fd4c4')}
 else if(n==='Bayu'){x.fillStyle=dark;x.beginPath();x.arc(hdx,hdy,18,2.6,6);x.fill();box(hdx-12,hdy+3,28,11,c)}
 else if(n==='Rangga'){line('#6b1414',9,hdx-15,hdy-11,hdx+15,hdy-11);line('#ffd34d',3,hdx-15,hdy-8,hdx+15,hdy-8);x.fillStyle='#6b1414';x.beginPath();x.moveTo(hdx-6,hdy-14);x.lineTo(hdx+3,hdy-32);x.lineTo(hdx+10,hdy-14);x.fill();limb('#fff1c4',5,cx,cy-4,cx-18,cy+18+wave,cx-34,cy+34)}
 else if(n==='Void'){x.fillStyle='#16062e';x.beginPath();x.arc(hdx-2,hdy-2,19,2.3,6);x.fill();line('#ff3df5',3,hdx+2,hdy-3,hdx+14,hdy-4)}
 else if(n==='Ramm'){x.fillStyle='#e8f4ff';x.beginPath();x.moveTo(hdx-17,hdy);[[-26,-14],[-14,-16],[-16,-30],[0,-19],[10,-28],[17,-9]].forEach(([a,b])=>x.lineTo(hdx+a,hdy+b));x.fill();line('#5b7cff',4,hdx-16,hdy-9,hdx+16,hdy-9)}
 else{x.fillStyle='#2a2018';x.beginPath();x.arc(hdx+3,hdy+5,13,0,3.14);x.fill();line('#8c7a66',7,hdx-13,hdy-11,hdx+13,hdy-11)}
 arm(ax,ay,c,glove);
 if(p.act&&p.f>=p.m.hit-2&&p.f<=p.m.hit+4&&p.act!=='special'){const kick=['kick','sweep','air'].includes(p.act),tx=kick?fx1:ax,ty=kick?fy1:ay;x.strokeStyle=p.col+'cc';x.lineWidth=big?9:6;x.beginPath();x.arc(tx-22,ty,30,-1.1,1.1);x.stroke()}
 x.restore()}
function text(t,px,py,size,al){x.font='800 '+size+'px system-ui';x.textAlign=al||'center';x.fillStyle='#fff';x.strokeStyle='#1d1840';x.lineWidth=5;x.strokeText(t,px,py);x.fillText(t,px,py)}
function grad(y0,y1,a,b){const g=x.createLinearGradient(0,y0,0,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function glow(px,py,r,col){if(!O.gfx)return;const g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');dot(px,py,r,g)}
let tick=0;
function draw(){tick++;
x.setTransform(RS,0,0,RS,0,0);
x.save();if(shake>0){x.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);shake*=.85}
const gap=Math.abs(A.x-B.x),k=state==='menu'?1:.08;
cam.z+=(Math.max(.65,Math.min(1.12,W*.56/(gap+110)))*(stop>3?1.08:1)-cam.z)*k;cam.x+=((A.x+B.x)/2-cam.x)*k;
x.translate(W/2,255);x.scale(cam.z,cam.z);x.translate(-cam.x,-340);
const M=O.map;
if(!M){box(-900,-200,2440,560,grad(0,260,'#120d33','#8a3b7d'));
for(let i=0;i<40;i++)box(i*97%W,i*53%130,2,2,(i+(tick>>5))%7?'#ffffff77':'#fff');
glow(W-120,75,70,'#ffe9a855');dot(W-120,75,26,'#fff1c4');
for(let i=-4;i<16;i++)box(i*62-10,230-((i+11)*37%55),54,120,'#2a1d5c');
for(let i=-2;i<7;i++){const px=i*138-20;
 box(px+12,255,100,85,grad(255,340,'#6b3a6e','#2c1c50'));glow(px+62,285,55,'#ffb34766');
 box(px+28,292,68,48,'#1d1540');box(px+22,292,80,6,'#c98a4b');
 for(let j=0;j<5;j++){const sx=px+j*25;box(sx,232,25,24,j%2?'#f4efff':'#e0367a');dot(sx+12.5,256,12.5,j%2?'#f4efff':'#e0367a')}}
for(let i=-6;i<=22;i++){const px=i*40,py=150+Math.sin(i/16*Math.PI*3)**2*24+Math.sin(tick/30+i)*2,col=i%2?'#ffb347':'#ff5f8f';
 if(i<22)line('#b9a8e0',1,px,py-9,px+40,150+Math.sin((i+1)/16*Math.PI*3)**2*24-9);
 glow(px,py,22,col+'88');x.fillStyle=col;x.beginPath();x.ellipse(px,py,7,9,0,0,7);x.fill();box(px-4,py-11,8,3,'#ffe9a8')}
box(-900,FLOOR,2440,220,grad(FLOOR,440,'#6e4a6c','#1d1232'));box(-900,FLOOR,2440,4,'#ffd34d');
for(let i=-12;i<=12;i++)line('#ffffff18',2,320+i*45,FLOOR+4,320+i*100,450);
}
else{
 const sky=[0,['#3b2a78','#ff9a5a'],['#6fc3ee','#ffe9c2'],['#1a0508','#c2361a']][M];
 box(-900,-200,2440,640,grad(80,330,...sky));
 if(M===1){glow(320,285,120,'#ffd34daa');dot(320,290,48,'#ffe27a');box(-220,290,1080,50,grad(290,340,'#d8697a','#2b4a86'));
  for(let i=0;i<24;i++){const px=(i*83+tick*(.3+i%3*.2))%1100-230;line('#ffffff88',2,px,296+i*17%42,px+18,296+i*17%42)}
  for(const[px,d]of[[55,1],[590,-1]]){line('#2a1430',12,px,345,px+10*d,260,px+28*d,185);for(let i=0;i<6;i++){const t=i*1.05+Math.sin(tick/40)*.08;line('#173b2c',9,px+28*d,185,px+28*d+Math.cos(t)*38,180+Math.sin(t)*18-10,px+28*d+Math.cos(t)*62,190+Math.sin(t)*34)}}}
 if(M===2){for(let i=0;i<5;i++)glow((i*170+tick*.15)%1100-230,130+i%2*40,60,'#ffffffaa');
  x.fillStyle='#7ea58a';x.beginPath();x.moveTo(-20,330);[[90,200],[200,290],[470,215],[660,330]].forEach(q=>x.lineTo(...q));x.fill();
  for(const[px,k]of[[320,1],[95,.6],[545,.6]]){for(let i=0;i<6;i++){const w=(150-i*22)*k,y=340-(i+1)*26*k;box(px-w/2,y,w,26*k,i%2?'#77707a':'#8d858c');box(px-w/2-4,y,w+8,4,'#b9b0b0');for(let q=0;q<w/22-1;q++)box(px-w/2+10+q*22,y+8*k,8,12*k,'#4d4752')}dot(px,340-164*k,11*k,'#8d858c')}}
 if(M===3){x.fillStyle='#2b1418';x.beginPath();x.moveTo(60,340);x.lineTo(260,150);x.lineTo(380,150);x.lineTo(590,340);x.fill();
  glow(320,150,90,'#ff7a1acc');line('#ff8a1f',7,300,152,285,200,300,235,270,290,280,340);line('#ff8a1f',5,355,152,375,215,365,260,400,340);
  for(let i=0;i<30;i++){const k=(tick+i*37)%240;dot((i*71%640)+Math.sin(k/20)*8,340-k,2,k<120?'#ffd34d':'#ff5a1f')}}
}
const FL=[['#6e4a6c','#1d1232','#ffd34d'],['#f0c98a','#8a5a3c','#fff1c4'],['#a59a90','#4b4350','#e8ddcc'],['#3d2226','#120709','#ff6a1a']][M];
box(-900,FLOOR,2440,220,grad(FLOOR,440,FL[0],FL[1]));box(-900,FLOOR,2440,4,FL[2]);
for(let i=-12;i<=12;i++)line('#ffffff18',2,320+i*45,FLOOR+4,320+i*100,450);
for(let i=0;i<50;i++)box(i*137%660-10,FLOOR+8+i*29%80,3+i%4,2,i%2?'#0004':'#fff2');
for(const p of[A,B])if(p.y>=FLOOR&&(p.moving||p.act==='dash'))for(let i=0;i<3;i++){const k=(tick*2+i*9)%27;dot(p.x-p.face*(14+k),FLOOR+2-k/4,5-k/7,'#ffffff44')}
{const lc=['#ffb347','#ffd27a','#fff1c4','#ff5a1f'][O.map];for(const q of[A,B])glow(q.x,FLOOR+4,75,lc+'40')}
if(dimT>0){box(-900,-200,2440,760,'#0b0220ee');for(let i=0;i<60;i++){const a=i*2.4+tick/90,r=40+(i*53+tick*2)%620;dot(cam.x+Math.cos(a)*r,200+Math.sin(a)*r*.5,2+i%3,i%2?'#b56cff':'#ff3df5')}line('#9b4dff',4,-100,FLOOR,740,FLOOR)}
if(dom){const r=1500*Math.max(.001,Math.min(1,(480-dom.t)/40,dom.t/40));x.save();x.beginPath();x.arc(dom.p.x,FLOOR-70,r,0,7);x.clip();
 box(-900,-200,2440,760,'#050821');for(let i=0;i<50;i++)dot(i*197%1500-430,i*71%520-120,1.5,'#cdf6ff');
 clockFace(320,150,170,1);clockFace(20,100,70,-2);clockFace(640,190,90,3);
 for(let i=0;i<7;i++){const a=i*230-420,c=i%2?'#8fe6ff':'#b07cff';line(c,3,a,-60,a+40,40,a+5,100,a+60,210)}
 box(-900,FLOOR,2440,220,'#10123a');line('#8fe6ff',4,-900,FLOOR,1540,FLOOR);for(let i=1;i<4;i++){x.strokeStyle='#b07cff88';x.lineWidth=2;x.beginPath();x.ellipse(320,FLOOR+40,i*150,i*13,0,0,7);x.stroke()}
 x.strokeStyle='#fff';x.lineWidth=8;x.beginPath();x.arc(dom.p.x,FLOOR-70,r,0,7);x.stroke();x.restore()}
if(O.gfx===2){x.save();x.globalAlpha=.16;x.translate(0,FLOOR*2+8);x.scale(1,-1);fighter(A);fighter(B);x.restore()}
fighter(A);fighter(B);
for(const p of[A,B])if(p.frz>0){box(p.x-34,p.y-135,68,138,'#8fe6ff44');clockFace(p.x,p.y-160,18,0)}
shots.forEach(q=>{const{x:a,y:b,size:z,d}=q;
 if(q.kind==='Bara'){glow(a,b,z*2.4,'#ff6a1aaa');for(let i=4;i>0;i--)dot(a-d*i*13,b+Math.sin(tick/2+i)*6,z*(1-i*.18),'#ff5a1f99');dot(a,b,z,'#ff8a3d');dot(a,b,z/2,'#ffe27a')}
 else if(q.kind==='Tirta'){for(let i=2;i>=0;i--){x.fillStyle=['#e8ffff','#2fd4c4','#17809a'][i];x.beginPath();x.moveTo(a+d*z,FLOOR);x.quadraticCurveTo(a+d*z,b-z*1.3+i*9,a-d*z*(.3+i*.6),b-z/2+i*11);x.lineTo(a-d*z*(1.2+i*.5),FLOOR);x.fill()}for(let i=0;i<5;i++)dot(a+d*(z-i*14),b-z-(tick*3+i*9)%20,3,'#e8ffff')}
 else if(q.kind==='Bayu'){x.save();x.translate(a,b);x.scale(d,1);glow(0,0,26,'#b98cff88');for(let i=0;i<3;i++){x.strokeStyle=i?'#b98cff':'#fff';x.lineWidth=4-i;x.beginPath();x.arc(-i*14,0,16,-1.2,1.2);x.stroke()}x.restore()}
 else{x.fillStyle='#ffd34d44';x.beginPath();x.ellipse(a,FLOOR+3,z,5,0,0,7);x.fill();x.save();x.translate(a,b);x.rotate(tick/8);x.fillStyle='#8c7a66';x.strokeStyle='#2a2018';x.lineWidth=3;x.beginPath();for(let i=0;i<7;i++){const t=i*.9,k=z*(i%2?.8:1.1);x.lineTo(Math.cos(t)*k,Math.sin(t)*k)}x.closePath();x.fill();x.stroke();x.restore()}});
fx=fx.filter(f=>{const k=14-f.t;for(let i=0;i<8;i++){const a=i*.785;line(f.col,f.t/3,f.x+Math.cos(a)*k*2,f.y+Math.sin(a)*k*2,f.x+Math.cos(a)*(k*3+10),f.y+Math.sin(a)*(k*3+10))}const big=f.big?1.6:1;x.strokeStyle=f.col;x.lineWidth=f.t/3;x.beginPath();x.arc(f.x,f.y,k*5*big,0,7);x.stroke();if(f.t>8)glow(f.x,f.y,48*big,'#ffffffcc');
 for(let i=0;i<6;i++)dot(f.x+Math.cos(i*2.3)*k*7,f.y+Math.sin(i*2.3)*k*5+k*k/3,f.t/4,i%2?'#fff':f.col);
 if(f.word)text(f.word,f.x,f.y-30-k*2,22*big);return stop?true:--f.t>0});
x.restore();
{const v=x.createRadialGradient(W/2,200,180,W/2,200,W*.65);v.addColorStop(0,'#0000');v.addColorStop(1,'#000a');box(0,0,W,360,v)}
 if(flash>0){box(0,0,W,360,'rgba(255,255,255,'+flash/16+')');flash--}
 const bw=W/2-52,poly=(c,...q)=>{x.fillStyle=c;x.beginPath();q.forEach((v,i)=>i%2||x.lineTo(v,q[i+1]));x.fill()};
 [A,B].forEach((p,i)=>{x.save();if(i){x.translate(W,0);x.scale(-1,1)}
 poly('#d8c27a',8,10,bw+22,10,bw+10,34,8,34);poly('#14090f',11,13,bw+18,13,bw+9,31,11,31);
 const e=bw+9-(bw-2)*p.hp/100;p.lag=Math.max(p.hp,(p.lag??100)-.4);const l=bw+9-(bw-2)*p.lag/100;
 poly('#e8323c',l,13,bw+18,13,bw+9,31,l,31);poly(grad(13,31,'#ffe66b',p.hp<=30?'#ff3b1f':'#f08a12'),e,13,bw+18,13,bw+9,31,e,31);
 if(p.shield>0)box(11,36,p.shield*2,3,'#fff');box(11,41,150,6,'#14090f');box(11,41,1.5*p.en,6,p.en>=100&&tick%20<10?'#fff':'#43c8ff');x.restore();
 text(p.name.toUpperCase()+(p.awk?' \u2726':'')+' '+'\u2605'.repeat(wins[i]),i?W-12:12,63,15,i?'right':'left')});
 poly('#d8c27a',W/2-29,6,W/2+29,6,W/2+20,44,W/2-20,44);poly('#14090f',W/2-26,9,W/2+26,9,W/2+18,41,W/2-18,41);
 text(training?'\u221e':Math.ceil(clock/60),W/2,35,26);
 if(cine){const k=1-cine.t/120;box(0,0,W,360,'#05010ff2');if(cine.title){clockFace(W/2,190,150-k*60,9*k);for(let i=0;i<12;i++){const a=i*.524;line('#8fe6ff',2+k*8,W/2+Math.cos(a)*420*(1-k),190+Math.sin(a)*420*(1-k),W/2,190)}}for(let i=0;i<14;i++){x.strokeStyle=i%2?'#9b4dff':'#ff3df5';x.lineWidth=3;x.beginPath();x.arc(W/2,190,(i*28+(120-cine.t)*4)%390,i+k*9,i+k*9+3.5);x.stroke()}
  x.save();x.translate(W/2,190);x.scale(1+k*.6,1+k*.6);const keep=[cine.p,cine.o];keep.forEach((p,i)=>{x.save();x.translate((i?1:-1)*p.face*0+(i?130*(1-k)+35:-80),45);x.translate(-p.x,-p.y);fighter(p);x.restore()});x.restore();text(cine.title||'VOID DIMENSION',W/2,95,26+k*16)}
 $('info').textContent=state==='menu'?msg:'';[0,1,2].forEach(i=>$('s'+(i+1)).style.setProperty('--cd',((A.cd?.[i]||0)/CD[i]*100)+'%'));
 $('dim').style.setProperty('--cd',((A.dimCd||0)/9)+'%');$('dim').style.opacity=A.en>=50?1:.5;$('domain').style.setProperty('--cd',((A.domCd||0)/18)+'%');$('domain').style.opacity=A.en>=50?1:.5;
 document.querySelector('[data-k=special]')?.classList.toggle('full',A.en>=100);
 if(msg&&state!=='menu')text(msg,W/2,130,30);
 if(callT>0){callT--;text(call+'!',W/2,100,24)}
 st.forEach((q,i)=>{if(q.ct>0&&q.cc>1&&state!=='menu'){const k=Math.max(0,q.ct-45);text(q.cc+' HIT'+(q.cc>=5?'!':''),i?W-80:80,120,26+k)}});
 if(freeze>0){box(0,0,W,360,'#0a0620aa');for(let i=0;i<14;i++)line(caster.col+'99',3,(i*97+tick*40)%(W+160)-80,30+i*23,(i*97+tick*40)%(W+160)+20,30+i*23);
  x.save();x.translate(W/2,300);x.scale(1.5,1.5);x.translate(-caster.x,-FLOOR);fighter(caster);x.restore();text(call+'!',W/2,80,42)}}
function showEnd(){const w=wins[0]>wins[1]?0:1,W=[A,B][w];state='menu';document.body.className='';show_('end');
 $('endT').textContent=(w?'KALAH':'MENANG!')+' '+W.name+' juara';
 const main=x,cv=$('endP');x=cv.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,192,208);x.setTransform(2.2,0,0,2.2,88,104-2.2*(FLOOR-104));const c=mk(0,w?foe:me);fighter(c);x=main;
 $('endS').innerHTML='<tr><th></th><th>'+A.name+' (kamu)</th><th>'+B.name+'</th></tr>'+[['Ronde menang',wins[0],wins[1]],...[['Total damage','dmg'],['Pukulan kena','hit'],['Combo terbaik','max'],['Jurus dipakai','sp'],['Perfect','perf']].map(([n,k])=>[n,Math.round(st[0][k]),Math.round(st[1][k])])].map(v=>'<tr><td>'+v.join('</td><td>')+'</td></tr>').join('')}
$('again').onclick=()=>go.onclick();
pick(0);
// potret tiap petarung digambar dari model di game
[...sel.children].forEach((b,i)=>{const cv=document.createElement('canvas');cv.width=192;cv.height=208;const main=x;x=cv.getContext('2d');x.setTransform(2.2,0,0,2.2,88,104-2.2*(FLOOR-104));fighter(mk(0,i));x=main;b.prepend(cv)});
let last=0,acc=0;
function loop(t){acc+=Math.min(100,t-last);last=t;while(acc>=16.67){if(!paused){if(stop>0)stop--;else if(freeze>0)freeze--;else update()}acc-=16.67}draw();requestAnimationFrame(loop)}
requestAnimationFrame(loop);

// layar penuh + kunci landscape saat mulai (diabaikan kalau browser tidak mendukung)
$('go').addEventListener('click',()=>{try{const f=document.documentElement.requestFullscreen?.();f&&f.then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{})}catch(e){}});
// jeda otomatis kalau aplikasi disembunyikan
document.addEventListener('visibilitychange',()=>{if(document.hidden&&document.body.className==='play'){paused=true;$('pm').hidden=false}});

// VOID: wujud naga dan setengah naga
function wing(px,py,s,c){x.fillStyle=c;x.beginPath();x.moveTo(px,py);[[-50,-55],[-95,-48],[-72,-25],[-88,-5],[-55,-10],[-52,14],[-25,0]].forEach(([a,b])=>x.lineTo(px+a*s,py+b*s+Math.sin(tick/9)*(a<-60?8:2)));x.fill()}
function dragon(p){const b=Math.sin(tick/8)*5;x.save();x.translate(p.x,p.y);x.scale(p.face,1);glow(0,-80,150,'#9b4dff77');
 wing(-10,-110+b,1.5,'#2a0f52');limb('#1b0836',20,-30,-55,-42,0,-24,0);limb('#1b0836',20,20,-55,30,0,48,0);
 limb('#3b1670',18,-45,-60,-95,-30+b,-135,-70);limb('#3b1670',62,-45,-62,20,-82+b);limb('#3b1670',26,20,-90+b,55,-140+b);
 const hx=p.act?92:70;limb('#4d1f8f',34,50,-145+b,hx,-148+b);limb('#2a0f52',14,55,-128+b,hx+8,-118+b+(p.act?12:0));
 line('#d9a8ff',6,52,-162+b,28,-190+b);dot(hx-6,-154+b,6,'#ff3df5');wing(5,-105+b,1.2,'#7b2cd6');
 if(p.act)for(let i=1;i<7;i++)dot(hx+i*18,-135+b+Math.sin(tick+i)*i*3,5+i*2,i%2?'#9b4dffaa':'#ff3df588');x.restore()}
const baseFighter=fighter;
fighter=function(p){if(p.name!=='Void')return baseFighter(p);if(p.beast>0)return dragon(p);
 const side=(fn)=>{const q=p.pose||G;x.save();x.translate(p.x,p.y);x.scale(p.face,1);fn(q);x.restore()};
 if(p.awk)side(q=>{glow(0,-70,100,'#ff3df555');wing(q[2],q[3]+4,1,'#4d1f8f');limb('#4d1f8f',9,q[0],q[1],-40,-30,-66,-50+Math.sin(tick/8)*8)});
 baseFighter(p);
 if(p.awk)side(q=>{const a=q[2]+4,b=q[3]-24;line('#d9a8ff',5,a-6,b-14,a-20,b-34);line('#d9a8ff',5,a+8,b-14,a+6,b-38)})};
Object.assign(COMMON,{claw:COMMON.whirl,rift:COMMON.grip,roar:COMMON.throw,dim:COMMON.special});STYLE.Void=STYLE.Bara;
// mode latihan
const playBtn=document.querySelector('#home [data-go=pick]'),trainBtn=document.createElement('button');
trainBtn.textContent='\ud83c\udfaf Latihan';playBtn.after(trainBtn);
playBtn.addEventListener('click',()=>training=false);trainBtn.onclick=()=>{training=true;pick(me);show_('pick')};
// animasi idle di layar pilih karakter
setInterval(()=>{if($('menu').dataset.s!=='pick'||document.body.className==='play')return;const main=x;[...sel.children].forEach((b,i)=>{x=b.firstChild.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,192,208);x.setTransform(2.2,0,0,2.2,88,104-2.2*(FLOOR-104));const p=mk(0,i);fighter(p)});x=main},90);

function clockFace(px,py,r,sp){x.strokeStyle='#8fe6ff';x.lineWidth=Math.max(2,r/16);for(const k of[1,.82]){x.beginPath();x.arc(px,py,r*k,0,7);x.stroke()}
 for(let i=0;i<12;i++){const a=i*.524;line('#d58cff',Math.max(2,r/22),px+Math.cos(a)*r*.83,py+Math.sin(a)*r*.83,px+Math.cos(a)*r*.98,py+Math.sin(a)*r*.98)}
 for(const[v,l]of[[.04,.7],[.004,.45]]){const a=tick*v*sp-1.57;line('#fff',Math.max(2,r/24),px,py,px+Math.cos(a)*r*l,py+Math.sin(a)*r*l)}}
const preRamm=fighter;
fighter=function(p){if(p.name!=='Ramm')return preRamm(p);
 if(p.awk){glow(p.x,p.y-65,105+Math.sin(tick/5)*10,'#7a5cff88');for(let i=0;i<12;i++){const k=(tick*3+i*29)%120;dot(p.x+Math.sin(i*2.1+tick/12)*36,p.y-k,4-k/40,i%2?'#5b9cff':'#c56cff')}}
 preRamm(p);
 if(p.act==='tslash'&&p.f>=p.m.hit-3&&p.f<p.m.hit+8){x.lineWidth=10;for(const[c,r]of[['#c56cff',86],['#e8ffff',70]]){x.strokeStyle=c;x.beginPath();x.arc(p.x+p.face*25,p.y-70,r,p.face>0?-1.2:1.94,p.face>0?1.2:4.34);x.stroke()}}};
Object.assign(COMMON,{tslash:COMMON.whirl,tfreeze:COMMON.special,trift:COMMON.grip,domain:COMMON.throw});STYLE.Ramm=STYLE.Bayu;
