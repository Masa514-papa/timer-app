const W=800,H=400,GY=310,S=2.5;
// Enhanced Enemy Definitions with "organic" drawing paths
const ENEMIES=[
 {t:'slime',c:'#22cc55',n:'スライム'},{t:'bat',c:'#7c3aed',n:'コウモリ'},{t:'wolf',c:'#888',n:'ウルフ'},
 {t:'goblin',c:'#4a6741',n:'ゴブリン'},{t:'skeleton',c:'#ddd',n:'ガイコツ'},{t:'ghost',c:'#93c5fd',n:'ゴースト'},
 {t:'orc',c:'#2d5a1e',n:'オーク'},{t:'spider',c:'#333',n:'大グモ'},{t:'golem',c:'#8b4513',n:'ゴーレム'},
 {t:'wraith',c:'#4b0082',n:'レイス'},{t:'troll',c:'#556b2f',n:'トロール'},{t:'ogre',c:'#cd853f',n:'オーガ'},
 {t:'slime',c:'#ffbae0',n:'エンゼルスライム'},{t:'bat',c:'#b22222',n:'バンパイアバット'},{t:'wolf',c:'#c0c0c0',n:'シルバーウルフ'},
 {t:'goblin',c:'#b8860b',n:'ホブゴブリン'},{t:'skeleton',c:'#daa520',n:'ゴールドナイト'},{t:'ghost',c:'#ff00ff',n:'ファントム'},
 {t:'orc',c:'#8b0000',n:'オークキング'},{t:'spider',c:'#4b0082',n:'タランチュラ'},{t:'golem',c:'#708090',n:'アイアンゴーレム'},
 {t:'wraith',c:'#000',n:'死神'},{t:'dragon',c:'#ff4500',n:'レッドドラゴン'},{t:'dragon',c:'#4b0082',n:'魔竜'}
];

class Game{
 constructor(){
  this.cv=document.getElementById('game-canvas');this.c=this.cv.getContext('2d');
  this.els={time:document.getElementById('time-display'),start:document.getElementById('start-btn'),
  pause:document.getElementById('pause-btn'),reset:document.getElementById('reset-btn'),
  set:document.getElementById('set-time-btn'),min:document.getElementById('minutes-input'),
  sec:document.getElementById('seconds-input')};
  this.dur=60;this.rem=60;this.run=false;this.tmr=null;
  this.ph='idle';this.prg=0;this.scr=0;
  this.h={x:100,y:GY,f:0,st:'run',atk:0,aa:0,eq:{sw:0,sh:0,dr:0,cp:0,hr:0}}; 
  this.en=null;this.eI=0;this.ePs=[];
  this.bs={hp:100,x:W-120,y:GY,hit:0,atk:0,aa:0};
  this.bp=0.5;this.bsS=30;
  this.pts=[];this.msg=[];this.shk=0;
  this.vic=0;this.lt=0;this.baT=0;this.chT=0;this.fa=0;this.df=0;this.bAur=0;this.hAur=0;
  this.bg={t:[],m:[],s:[]};
  for(let i=0;i<25;i++)this.bg.t.push({x:Math.random()*3000,h:40+Math.random()*50,w:20+Math.random()*15});
  for(let i=0;i<10;i++)this.bg.m.push({x:i*200+Math.random()*100,h:100+Math.random()*80,w:200+Math.random()*120});
  for(let i=0;i<60;i++)this.bg.s.push({x:Math.random()*W,y:Math.random()*250,s:Math.random()*2+.5,t:Math.random()*6});
  this.els.start.onclick=()=>this.start();this.els.pause.onclick=()=>this.pause();
  this.els.reset.onclick=()=>this.reset();this.els.set.onclick=()=>this.setT();
  this.setT();requestAnimationFrame(t=>this.loop(t));
 }
 setT(){if(this.run)return;const m=parseInt(this.els.min.value)||0,s=parseInt(this.els.sec.value)||0;
  this.dur=Math.max(30,m*60+s);this.rem=this.dur;this.prg=0;this.rstSt();this.updD();}
 start(){if(this.run)return;if(this.ph==='vic')this.reset();if(this.rem<=0)return;
  this.run=true;this.els.start.disabled=true;this.els.pause.disabled=false;
  this.els.min.disabled=true;this.els.sec.disabled=true;this.els.set.disabled=true;
  if(this.ph==='idle'){this.ph='adv';this.h.st='run';
   this.bsS=Math.min(30,this.dur*0.25);this.bp=1-(this.bsS/this.dur);
   // Spawn Rate: 1 enemy every ~2.5 seconds.
   const advDur = this.dur - this.bsS;
   const count = Math.ceil(advDur / 2.5);
   this.ePs=[];for(let i=0;i<count;i++)this.ePs.push(this.bp*(i+1)/(count+1));this.eI=0;}
  const end=Date.now()+this.rem*1000;
  this.tmr=setInterval(()=>{this.rem=Math.max(0,(end-Date.now())/1000);this.prg=1-(this.rem/this.dur);this.updD();if(this.rem<=0)this.onE();},50);}
 pause(){if(!this.run)return;clearInterval(this.tmr);this.run=false;this.els.start.disabled=false;this.els.pause.disabled=true;}
 reset(){this.pause();this.setT();this.els.min.disabled=false;this.els.sec.disabled=false;this.els.set.disabled=false;}
 onE(){clearInterval(this.tmr);this.run=false;this.els.start.disabled=true;this.els.pause.disabled=true;
  this.ph='vic';this.vic=0;this.h.st='idle';this.shk=30;this.fa=1.5;
  for(let i=0;i<80;i++)this.addP(this.bs.x,this.bs.y-60,['#ff0','#f0f','#0ff','#fff'][i%4],Math.random()*12-6,Math.random()*-18,3+Math.random()*4);}
 updD(){const m=Math.floor(this.rem/60),s=Math.floor(this.rem%60);this.els.time.textContent=`${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;}
 rstSt(){this.ph='idle';this.h={x:100,y:GY,f:0,st:'run',atk:0,aa:0,eq:{sw:0,sh:0,dr:0,cp:0,hr:0}};
  this.en=null;this.eI=0;this.bs={hp:100,x:W-120,y:GY,hit:0,atk:0,aa:0};
  this.pts=[];this.msg=[];this.shk=0;this.scr=0;this.vic=0;this.chT=0;this.fa=0;this.df=0;this.baT=0;this.hAur=0;}
 elv(){const e=this.h.eq;return(e.sw?1:0)+(e.sh?1:0)+(e.dr?1:0)+(e.cp?1:0);}
 loop(t){const dt=Math.min((t-this.lt)/1000,0.05);this.lt=t;this.upd(dt);this.rnd();requestAnimationFrame(t2=>this.loop(t2));}
 upd(dt){
  this.pts=this.pts.filter(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=p.g||.15;p.l-=dt;return p.l>0;});
  this.msg=this.msg.filter(m=>{m.y-=25*dt;m.l-=dt;return m.l>0;});
  if(this.shk>0){this.shk*=.9;if(this.shk<.5)this.shk=0;}
  if(this.fa>0)this.fa=Math.max(0,this.fa-dt*2);
  this.df+=dt;this.bAur+=dt;this.hAur+=dt;
  if(!this.run&&this.ph!=='vic')return;
  switch(this.ph){case'adv':this.uAdv(dt);break;case'bar':this.uBar(dt);break;case'bbt':this.uBbt(dt);break;case'bch':this.uBch(dt);break;case'vic':this.uVic(dt);break;}
 }
 ckEq(){const eq=this.h.eq;const ms=[{a:0.25,k:'sw',t:'🗡️ 伝説の剣 (Lv1)',c:'#ffd700'},{a:0.5,k:'sh',t:'🛡️ 勇者の盾 (Lv2)',c:'#87ceeb'},{a:0.7,k:'dr',t:'🐉 守護竜 (Lv3)',c:'#ff6347'}];
  for(const m of ms){if(!eq[m.k]&&this.prg>=m.a){eq[m.k]=1;this.msg.push({t:m.t,x:W/2-100,y:H/2-50,l:3});this.shk=6;this.fa=.4;
  for(let i=0;i<20;i++)this.addP(this.h.x,this.h.y-40,m.c,Math.random()*6-3,Math.random()*-8,2);}}}
 spAtk(ex,ey){const lv=this.elv();
  for(let i=0;i<5+lv*3;i++)this.addP(ex,ey-20,'#ffd700',Math.random()*8-4,Math.random()*-6,0.5,.5);
  if(lv>=1)for(let i=0;i<4;i++)this.addP(ex,ey-20,'#fff',Math.random()*10-5,Math.random()*-8,0.3,1);
  if(lv>=2)for(let i=0;i<12;i++){const a=Math.random()*Math.PI*2;this.addP(ex,ey-25,'#87ceeb',Math.cos(a)*6,Math.sin(a)*6,0.6,0);}
  if(lv>=3){ // Horizontal dragon fire
   for(let i=0;i<20;i++){const a=Math.random()*.5-.25;const s=8+Math.random()*8;
   this.addP(this.h.x+30,this.h.y-70,'#ff4500',Math.cos(a)*s+10,Math.sin(a)*s,0.8+Math.random()*.5,0);
   this.addP(ex+(Math.random()-.5)*40,ey-20-(Math.random()-.5)*40,'#ff0',0,-2,0.5,0);}}
 }
 uAdv(dt){this.scr+=90*dt;this.h.f+=8*dt;this.h.st='run';this.ckEq();if(this.h.aa>0)this.h.aa-=dt;
  if(this.en){this.en.x-=140*dt;if(this.en.x<=this.h.x+90){this.h.aa=0.3;this.h.atk+=dt;
   if(this.h.atk>0.2){this.spAtk(this.en.x,this.en.y);this.msg.push({t:`${this.en.n}撃破!`,x:this.en.x,y:this.en.y-60,l:1});
   this.en=null;this.h.atk=0;this.shk=5;}}}
  if(!this.en&&this.eI<this.ePs.length&&this.prg>=this.ePs[this.eI]){
   const ei=Math.floor(Math.random()*ENEMIES.length);const d=ENEMIES[ei];
   this.en={...d,x:W+50,y:GY};this.eI++;this.h.atk=0;}
  if(this.prg>=this.bp){this.ph='bar';this.baT=0;this.en=null;}}
 uBar(dt){this.baT+=dt;
  if(!this.h.eq.cp){this.h.eq.cp=1;this.h.eq.hr=1;this.msg.push({t:'👑 覇者のマント・軍馬 (LvMAX)',x:W/2-150,y:H/2-50,l:3});this.shk=10;this.fa=.5;}
  if(this.baT>2.5){this.ph='bbt';this.h.st='idle';this.msg.push({t:'暗黒魔王が 現れた！',x:W/2-100,y:H/2-40,l:3});}}
 uBbt(dt){const bp=(this.prg-this.bp)/(1-this.bp);this.bs.hp=Math.max(0,100*(1-bp));
  if(this.rem<=3){this.ph='bch';this.chT=0;this.h.st='atk';this.msg.push({t:'究極奥義 チャージ...',x:W/2-100,y:H/2-60,l:3});return;}
  this.h.atk+=dt;if(this.h.atk>1.5){this.h.st='atk';this.h.aa=.4;this.h.atk=0;this.bs.hit=.3;this.shk=4;this.spAtk(this.bs.x,this.bs.y-50);}
  else if(this.h.atk>.3)this.h.st='idle';
  this.bs.atk+=dt;if(this.bs.atk>2.5){this.bs.atk=0;this.shk=8;this.fa=.2;
   for(let i=0;i<8;i++)this.addP(this.h.x,this.h.y-40,'#a0f',Math.random()*6-3,Math.random()*-6,1);
   this.addP(this.h.x,this.h.y-40,'#000',0,-2,0.5,0);
  }if(this.bs.hit>0)this.bs.hit-=dt;}
 uBch(dt){this.chT+=dt;this.h.st='atk';this.h.atk=this.chT;this.h.aa=1;
  // Charge aura
  if(Math.random()<.8)this.addP(this.h.x-20,this.h.y-30+Math.random()*30,'#ffd700',-8,0,.5);
  // Sword Beam charge
  if(Math.random()<.5)this.addP(this.h.x+30,this.h.y-60,'#fff',Math.random()*4-2,Math.random()*4-2,0.5,0);
  const tx=this.bs.x-50;
  if(this.chT<1.2){if(Math.random()<.4)this.addP(this.h.x+Math.random()*20,this.h.y-Math.random()*50,'#ffd700',Math.random()*2-1,Math.random()*-3,1);}
  else{this.h.x+=(tx-this.h.x)*.2;if(Math.random()<.6)this.addP(this.h.x,this.h.y-30,'#fff',-10,0,.3);}
  if(this.h.x>=tx-10){this.bs.hit=1;this.bs.hp=0;this.shk=40;this.fa=2;
   // Massive Aura Blast on Hit
   for(let i=0;i<100;i++)this.addP(this.bs.x,this.bs.y-60,['#ff0','#f00','#fff','#a0f'][i%4],Math.random()*20-10,Math.random()*-20,2+Math.random()*3);
   for(let i=0;i<40;i++)this.addP(this.bs.x,this.bs.y-60,'#ffd700',Math.cos(i)*15,Math.sin(i)*15,2,0);
   }}
 uVic(dt){this.vic+=dt;if(this.vic<3&&Math.random()<.2)this.addP(Math.random()*W,Math.random()*H*.6,['#ff0','#fda','#0ff'][Math.floor(Math.random()*3)],0,-2,2);}
 addP(x,y,c,vx,vy,l,g){this.pts.push({x,y,c,vx:vx||0,vy:vy||0,l:l||1,sz:2+Math.random()*4,g:g});}

 // ── DRAWING ──
 rnd(){const c=this.c;c.save();if(this.shk>0)c.translate((Math.random()-.5)*this.shk,(Math.random()-.5)*this.shk);
  c.clearRect(-10,-10,W+20,H+20);this.dBG(c);this.dGnd(c);
  const ba=['bar','bbt','bch','vic'].includes(this.ph);
  if(ba){this.dCas(c);this.dBos(c);}
  if(this.en)this.dEn(c,this.en);
  this.dAura(c); // Hero Aura
  this.dHer(c);
  if(this.h.eq.dr)this.dDrg(c);
  this.pts.forEach(p=>{c.globalAlpha=Math.min(1,p.l);c.fillStyle=p.c;c.beginPath();c.arc(p.x,p.y,p.sz,0,Math.PI*2);c.fill();c.globalAlpha=1;});
  this.msg.forEach(m=>{c.globalAlpha=Math.min(1,m.l);c.font='bold 20px "DotGothic16"';c.lineWidth=4;c.strokeStyle='#000';c.strokeText(m.t,m.x,m.y);c.fillStyle='#fff';c.fillText(m.t,m.x,m.y);c.globalAlpha=1;});
  if(this.ph==='bch'&&this.chT>=1.2){c.strokeStyle='rgba(255,255,255,0.5)';c.lineWidth=4;
   for(let i=0;i<10;i++){const y=Math.random()*H;c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke();}}
  this.dUI(c);if(this.ph==='vic')this.dVic(c);
  if(this.fa>0){c.fillStyle=`rgba(255,255,255,${Math.min(1,this.fa)})`;c.fillRect(-10,-10,W+20,H+20);}
  if(this.ph==='bar'&&this.baT<2){c.fillStyle=`rgba(0,0,0,${Math.max(0,.8-this.baT*.4)})`;c.fillRect(0,0,W,H);}
  c.restore();}
 dBG(c){const dk=['bar','bbt','bch','vic'].includes(this.ph);
  const g=c.createLinearGradient(0,0,0,GY);g.addColorStop(0,dk?'#1a0b2e':'#2b3d5b');g.addColorStop(1,dk?'#3d1e46':'#5b7a96');
  c.fillStyle=g;c.fillRect(0,0,W,GY);
  this.bg.s.forEach(s=>{s.t+=.02;c.fillStyle=`rgba(255,255,255,${.4+Math.sin(s.t)*.4})`;c.beginPath();c.arc(s.x,s.y,s.s,0,Math.PI*2);c.fill();});
  const ms=this.scr*.1;this.bg.m.forEach(m=>{const mx=((m.x-ms)%(W+400))-200;
   const mg=c.createLinearGradient(mx,GY-m.h,mx,GY);mg.addColorStop(0,dk?'#2a1a3e':'#3a4a6b');mg.addColorStop(1,dk?'#1a0e2a':'#2a3a5b');
   c.fillStyle=mg;c.beginPath();c.moveTo(mx,GY);c.lineTo(mx+m.w/2,GY-m.h);c.lineTo(mx+m.w,GY);c.fill();});
  if(!dk){const ts=this.scr*.5;this.bg.t.forEach(t=>{const tx=((t.x-ts)%2500)-50;if(tx<-50||tx>W+50)return;
   c.fillStyle='#4a382a';c.fillRect(tx-t.w/4,GY-t.h,t.w/2,t.h);
   c.fillStyle='#2d5a2d';c.beginPath();c.arc(tx,GY-t.h,t.w,0,Math.PI*2);c.fill();
   c.fillStyle='#3d7a3d';c.beginPath();c.arc(tx-5,GY-t.h-5,t.w/2,0,Math.PI*2);c.fill();});}}
 dGnd(c){const dk=['bar','bbt','bch','vic'].includes(this.ph);
  const g=c.createLinearGradient(0,GY,0,H);g.addColorStop(0,dk?'#241530':'#466b46');g.addColorStop(1,dk?'#120818':'#2e472e');
  c.fillStyle=g;c.fillRect(0,GY,W,H-GY);c.strokeStyle=dk?'#583c66':'#6b946b';c.lineWidth=3;c.beginPath();c.moveTo(0,GY);c.lineTo(W,GY);c.stroke();}
 dCas(c){const cx=W-180,cy=GY;c.fillStyle='#1a0b23';
  c.beginPath();c.moveTo(cx-70,cy);c.lineTo(cx-60,cy-140);c.lineTo(cx+60,cy-140);c.lineTo(cx+70,cy);c.fill();
  c.beginPath();c.moveTo(cx-65,cy-140);c.lineTo(cx-65,cy-180);c.lineTo(cx-35,cy-140);c.fill();
  c.beginPath();c.moveTo(cx+65,cy-140);c.lineTo(cx+65,cy-180);c.lineTo(cx+35,cy-140);c.fill();
  c.fillStyle='#9d00ff';c.globalAlpha=.3;c.beginPath();c.arc(cx,cy-100,50,0,Math.PI*2);c.fill();c.globalAlpha=1;
  c.shadowColor='#f0f';c.shadowBlur=20;c.fillStyle='#f0f';c.fillRect(cx-30,cy-80,15,20);c.fillRect(cx+15,cy-80,15,20);c.shadowBlur=0;}
 
 dAura(c){const lv=this.elv();if(lv===0)return;const{x,y,eq}=this.h;const s=S;const hy=eq.hr?y-14*s:y;
  c.save();c.translate(x+5*s,hy-10*s);
  const sz=30+lv*10;
  const g=c.createRadialGradient(0,0,10,0,0,sz);g.addColorStop(0,'rgba(255,215,0,0)');
  g.addColorStop(1,`rgba(255,215,0,${0.1+lv*0.1})`);
  c.fillStyle=g;c.globalCompositeOperation='screen';
  c.beginPath();c.arc(0,0,sz+Math.sin(this.hAur*5)*5,0,Math.PI*2);c.fill();
  c.globalCompositeOperation='source-over';c.restore();
 }

 dHer(c){const{x,y,f,st,aa,eq}=this.h,s=S;const on=eq.hr;const hy=on?y-14*s:y;const rn=st==='run';
  c.save();
  if(on){this.dHrs(c,x-2*s,y);c.translate(0,Math.sin(f*4)*2);}
  if(eq.cp){const cw=Math.sin(f*(rn?1.5:0.5))*6;
   c.fillStyle='#720e1e';c.beginPath();c.moveTo(x+2*s,hy-11*s);
   c.bezierCurveTo(x-8*s+cw,hy-6*s,x-8*s+cw,hy,x+5*s+cw,hy-2*s);c.lineTo(x+5*s,hy-11*s);c.fill();
   c.strokeStyle='#ffcc00';c.lineWidth=2;c.stroke();}
  const ag=c.createLinearGradient(x,hy-10*s,x+8*s,hy);ag.addColorStop(0,'#eee');ag.addColorStop(0.5,'#fff');ag.addColorStop(1,'#ccc');
  c.fillStyle=ag;c.beginPath();c.roundRect(x+1*s,hy-10*s,8*s,7*s,2);c.fill();
  c.fillStyle='#0044aa';c.beginPath();c.moveTo(x+5*s,hy-8*s);c.lineTo(x+2*s,hy-10*s);c.lineTo(x+8*s,hy-10*s);c.fill();
  if(!on){c.fillStyle='#444';const lo=Math.sin(f*2)*3*s;const l1=rn?lo:0;const l2=rn?-lo:0;
   c.fillRect(x+2*s,hy-3*s+Math.max(0,l1),2.5*s,3*s);c.fillRect(x+5.5*s,hy-3*s+Math.max(0,l2),2.5*s,3*s);
   c.fillStyle='#2a1a10';c.fillRect(x+1.5*s,hy+Math.max(0,l1),3.5*s,1*s);c.fillRect(x+5*s,hy+Math.max(0,l2),3.5*s,1*s);}
  c.fillStyle='#f2dcb3';c.beginPath();c.arc(x+5*s,hy-13*s,3.2*s,0,Math.PI*2);c.fill();
  c.fillStyle='#111';c.beginPath();c.arc(x+6*s,hy-13*s,.7,0,Math.PI*2);c.fill();
  c.fillStyle='silver';c.beginPath();c.moveTo(x+1*s,hy-15*s);c.lineTo(x+9*s,hy-15*s);c.lineTo(x+5*s,hy-18*s);c.fill();
  c.fillStyle='#222';c.fillRect(x+4.5*s,hy-17*s,1*s,2*s);
  c.strokeStyle='gold';c.lineWidth=1;c.beginPath();c.moveTo(x+1*s,hy-15*s);c.lineTo(x+9*s,hy-15*s);c.stroke();
  c.save();c.translate(x+9*s,hy-7*s);c.rotate(aa>0?(-1+Math.sin(aa*15)):-0.5);
  // Charged Sword Effect
  if(this.ph==='bch'){c.shadowColor='#0ff';c.shadowBlur=20;}
  if(eq.sw){c.shadowColor='gold';c.shadowBlur=10;c.fillStyle='#fff';c.beginPath();c.moveTo(0,-1*s);c.lineTo(12*s,0);c.lineTo(0,1*s);c.fill();
   c.fillStyle='gold';c.fillRect(0,-2,12*s,4);c.fillStyle='#a00';c.beginPath();c.arc(0,0,3,0,Math.PI*2);c.fill();
  }else{c.fillStyle='#ccc';c.fillRect(0,-2,9*s,4);c.fillStyle='#654';c.fillRect(-2*s,-2,2*s,4);}
  c.restore();
  if(eq.sh){c.fillStyle='#2e5a88';c.beginPath();c.arc(x,hy-6*s,4*s,0,Math.PI*2);c.fill();
   c.strokeStyle='gold';c.lineWidth=2;c.stroke();c.fillStyle='#fff';c.beginPath();c.moveTo(x,hy-8*s);c.lineTo(x-2*s,hy-6*s);c.lineTo(x+2*s,hy-6*s);c.fill();}
  c.restore();}
 dHrs(c,x,y){const s=S;const f=this.h.f;
  c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(x+10*s,y,12*s,3*s,0,0,Math.PI*2);c.fill();
  const bg=c.createLinearGradient(x,y-15*s,x,y);bg.addColorStop(0,'#fff');bg.addColorStop(1,'#ddd');
  c.fillStyle=bg;c.beginPath();c.roundRect(x+2*s,y-12*s,14*s,7*s,4*s);c.fill();
  const lh=Math.sin(f*2)*2*s;
  c.lineWidth=4;c.strokeStyle='#ddd';c.lineCap='round';
  c.beginPath();c.moveTo(x+5*s,y-7*s);c.lineTo(x+4*s,y-2*s+lh);c.stroke();
  c.beginPath();c.moveTo(x+14*s,y-7*s);c.lineTo(x+15*s,y-2*s-lh);c.stroke();
  c.fillStyle=bg;c.beginPath();c.moveTo(x+15*s,y-13*s);c.quadraticCurveTo(x+18*s,y-16*s,x+22*s,y-14*s);
  c.quadraticCurveTo(x+22*s,y-11*s,x+16*s,y-7*s);c.fill();
  c.fillStyle='#333';c.beginPath();c.arc(x+20*s,y-15*s,1,0,Math.PI*2);c.fill();}
 dEn(c,e){const{x,y,t,c:cl}=e;
  c.fillStyle='rgba(0,0,0,0.3)';c.beginPath();c.ellipse(x,y,15,4,0,0,Math.PI*2);c.fill();
  c.save();c.translate(x,y);c.scale(1.2,1.2);
  switch(t){
   case 'slime':
    c.fillStyle=cl;c.beginPath();c.moveTo(-15,0);
    c.bezierCurveTo(-15,-15,-5,-25,0,-28);c.bezierCurveTo(5,-25,15,-15,15,0);c.fill();
    c.fillStyle='#fff';c.beginPath();c.ellipse(-5,-12,3,4,0,0,Math.PI*2);c.ellipse(5,-12,3,4,0,0,Math.PI*2);c.fill();
    c.fillStyle='#000';c.beginPath();c.arc(-4,-12,1.5,0,Math.PI*2);c.arc(6,-12,1.5,0,Math.PI*2);c.fill();break;
   case 'bat':
    c.fillStyle=cl;c.beginPath();c.ellipse(0,-15,6,8,0,0,Math.PI*2);c.fill();
    c.beginPath();c.moveTo(6,-15);c.quadraticCurveTo(25,-30,15,-5);c.quadraticCurveTo(10,-10,6,-15);c.fill();
    c.beginPath();c.moveTo(-6,-15);c.quadraticCurveTo(-25,-30,-15,-5);c.quadraticCurveTo(-10,-10,-6,-15);c.fill();
    c.fillStyle='#ffaa00';c.beginPath();c.arc(-2,-16,2,0,Math.PI*2);c.arc(2,-16,2,0,Math.PI*2);c.fill();break;
   case 'wolf':
    c.fillStyle=cl;c.beginPath();c.ellipse(0,-10,12,6,0,0,Math.PI*2);c.fill();
    c.beginPath();c.moveTo(-8,-10);c.lineTo(-15,-20);c.lineTo(-5,-15);c.fill();
    c.beginPath();c.moveTo(-12,0);c.lineTo(-12,5);c.lineTo(-10,0);c.fill();
    c.beginPath();c.moveTo(8,-10);c.lineTo(8,5);c.lineTo(10,0);c.fill();
    c.fillStyle='#900';c.beginPath();c.arc(-8,-12,2,0,Math.PI*2);c.fill();break;
   default: // Golem/Orc style
    c.fillStyle=cl;c.beginPath();c.roundRect(-12,-35,24,30,5);c.fill();
    c.fillStyle='#222';c.beginPath();c.moveTo(-15,-25);c.lineTo(-20,-10);c.lineTo(-12,-15);c.fill();
    c.beginPath();c.moveTo(15,-25);c.lineTo(20,-10);c.lineTo(12,-15);c.fill();
    c.fillStyle='#fff';c.fillRect(-6,-28,4,4);c.fillRect(4,-28,4,4);
  }
  c.font='12px "DotGothic16"';c.fillStyle='#fff';c.textAlign='center';c.strokeStyle='#000';c.lineWidth=3;
  c.strokeText(e.n,0,-45);c.fillText(e.n,0,-45);c.restore();}
 dBos(c){if(this.ph==='vic'&&this.vic>.8)return;const{x,y,hit}=this.bs;
  if(hit>0)c.globalAlpha=Math.sin(hit*30)>.5?1:.5;
  const s=1.5;c.save();c.translate(x,y);c.scale(s,s);
  c.shadowColor='#8000ff';c.shadowBlur=20+Math.sin(this.bAur*5)*10;
  c.fillStyle='#1a0520';c.beginPath();c.moveTo(-30,0);c.lineTo(-20,-70);
  c.bezierCurveTo(-40,-90,-40,-110,0,-120);c.bezierCurveTo(40,-110,40,-90,20,-70);c.lineTo(30,0);c.fill();
  c.shadowBlur=0;
  c.fillStyle='#400060';c.beginPath();c.moveTo(0,-120);c.lineTo(-10,-90);c.lineTo(0,-80);c.lineTo(10,-90);c.fill();
  c.shadowColor='#f00';c.shadowBlur=15;c.fillStyle='#f00';
  c.beginPath();c.moveTo(-10,-105);c.lineTo(-5,-100);c.lineTo(-12,-98);c.fill();
  c.beginPath();c.moveTo(10,-105);c.lineTo(5,-100);c.lineTo(12,-98);c.fill();
  c.shadowBlur=0;
  c.fillStyle='#111';c.strokeStyle='#a0a';c.lineWidth=2;
  c.beginPath();c.moveTo(25,-60);c.lineTo(40,-100);c.lineTo(45,-60);c.lineTo(30,0);c.fill();c.stroke();
  c.font='bold 14px "DotGothic16"';c.fillStyle='#ff4444';c.textAlign='center';
  c.fillText('暗黒魔王',0,-130);c.restore();c.globalAlpha=1;
  if(['bbt','bch'].includes(this.ph)){const bw=150,bx=W/2-75,by=80;
   c.fillStyle='#333';c.fillRect(bx-2,by-2,bw+4,14);c.fillStyle='#500';c.fillRect(bx,by,bw,10);
   c.fillStyle='#f0f';c.fillRect(bx,by,bw*(this.bs.hp/100),10);c.font='14px "Press Start 2P"';c.textAlign='center';
   c.fillStyle='#fff';c.lineWidth=3;c.strokeText('BOSS',W/2,by-10);c.fillText('BOSS',W/2,by-10);c.textAlign='left';}}
 dDrg(c){const hx=this.h.x,hy=this.h.eq.hr?this.h.y-14*S:this.h.y;
  const dx=hx,dy=hy-40*S+Math.sin(this.df*3)*8;
  c.save();c.translate(dx,dy);
  c.fillStyle='#d32f2f';c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-20,-20+Math.sin(this.df*10)*10,-10,10);c.fill();
  c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(20,-20+Math.sin(this.df*10)*10,10,10);c.fill();
  c.fillStyle='#b71c1c';c.beginPath();c.ellipse(0,5,8,12,0,0,Math.PI*2);c.fill();
  c.fillStyle='#e53935';c.beginPath();c.ellipse(0,-8,10,8,0,0,Math.PI*2);c.fill();
  c.fillStyle='#fff';c.beginPath();c.arc(-4,-10,3,0,Math.PI*2);c.arc(4,-10,3,0,Math.PI*2);c.fill();
  c.fillStyle='#000';c.beginPath();c.arc(-4,-10,1,0,Math.PI*2);c.arc(4,-10,1,0,Math.PI*2);c.fill();
  if(['bbt','bch'].includes(this.ph)&&Math.random()<.6){ // Horizontal Fire
   c.save();c.translate(10,0);
   for(let i=0;i<3;i++){
    c.fillStyle=`rgba(255,${Math.random()*200},0,0.7)`;
    c.beginPath();c.arc(Math.random()*30,Math.random()*10-5,3+Math.random()*5,0,Math.PI*2);c.fill();
   }c.restore();
  }
  c.restore();}
 dUI(c){const bw=W-60,bx=30,by=H-25;c.fillStyle='rgba(0,0,0,.6)';c.fillRect(bx,by,bw,8);
  const g=c.createLinearGradient(bx,0,bx+bw,0);g.addColorStop(0,'#0f0');g.addColorStop(.5,'#ff0');g.addColorStop(1,'#f00');
  c.fillStyle=g;c.fillRect(bx,by,bw*this.prg,8);c.strokeStyle='rgba(255,255,255,.3)';c.strokeRect(bx,by,bw,8);
  [0.25,0.5,0.7].forEach((p,i)=>{c.fillStyle='#fff';c.fillRect(bx+bw*p-1,by-4,2,16);
  c.font='16px serif';c.fillText(['🗡️','🛡️','🐉'][i],bx+bw*p-10,by-8);});}
 dVic(c){if(this.vic<.5)return;const a=Math.min(1,(this.vic-.5)*2);c.save();c.globalAlpha=a;
  if(this.vic>1.5){const px=W/2+80,py=GY;this.dPrn(c,px,py);}
  c.font='bold 60px "Press Start 2P"';c.textAlign='center';c.textBaseline='middle';
  c.fillStyle='#ff0';c.shadowColor='#f00';c.shadowBlur=20;c.fillText('CLEAR!',W/2,H/2-50);c.shadowBlur=0;
  c.strokeStyle='#fff';c.lineWidth=2;c.strokeText('CLEAR!',W/2,H/2-50);
  c.font='24px "DotGothic16"';c.fillStyle='#fff';c.fillText('世界に平和が戻った！',W/2,H/2+10);
  if(this.vic>2){c.font='20px "DotGothic16"';c.fillStyle='#ffa';c.fillText('👸 プリンセス「ありがとう勇者様！」',W/2,H/2+50);}
  c.restore();}
 dPrn(c,x,y){c.save();
  const h=Math.sin(this.df*2)*2;
  c.fillStyle='#f0f';c.beginPath();c.moveTo(x,y-40+h);c.quadraticCurveTo(x-20,y,x-25,y);c.lineTo(x+25,y);c.quadraticCurveTo(x+20,y,x,y-40+h);c.fill();
  c.fillStyle='#fff';c.beginPath();c.moveTo(x,y-50+h);c.lineTo(x-10,y-20+h);c.lineTo(x+10,y-20+h);c.fill();
  c.fillStyle='#f0c8a0';c.beginPath();c.arc(x,y-55+h,8,0,Math.PI*2);c.fill();
  c.fillStyle='#eeb';c.beginPath();c.arc(x,y-56+h,9,Math.PI,0);c.fill();
  c.fillRect(x-9,y-56+h,18,6);c.fillRect(x-9,y-56+h,3,20);c.fillRect(x+6,y-56+h,3,20);
  c.fillStyle='#00f';c.beginPath();c.arc(x-3,y-54+h,1.5,0,Math.PI*2);c.arc(x+3,y-54+h,1.5,0,Math.PI*2);c.fill();
  c.strokeStyle='#f00';c.lineWidth=1;c.beginPath();c.arc(x,y-52+h,1,0,Math.PI);c.stroke();
  c.restore();}
}
new Game();
