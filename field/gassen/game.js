"use strict";
const $=i=>document.getElementById(i),cv=$('cv'),c=cv.getContext('2d');c.imageSmoothingEnabled=false;
let FAST=false;
const rnd=n=>Math.floor(Math.random()*n),d6=()=>rig.length?rig.shift():1+rnd(6);

/* ---------- 絵 (立体から焼き込んだドット絵シート) ---------- */
const COLS=['crew','tetsubin','tori','ki','kikori','kikikori','chirin','daruma','matryo','ponpon','pi','fueler','akabeko','kokeshi','crew2','crew3','denden','hato','inu','kobosi','tora','mat2','mat3','mat4','goron'];
const IMG={},FILES=['spin','battle','map','title','b0','b1','b2','g0','g1','g2','g3','b3','bomber','terrain'];
const loadArt=()=>Promise.all(FILES.map(f=>new Promise(r=>{const i=new Image();i.onload=i.onerror=r;i.src=f+'.png';IMG[f]=i})));
/* 戦闘絵 200x160px / 盤面絵 48px。x,yは足もとの中心 */
function big(n,a,x,y,flip,z=1){c.save();c.translate(Math.round(x),Math.round(y));c.scale(flip?-z:z,z);c.drawImage(IMG.battle,COLS.indexOf(n)*200,a*160,200,160,-100,-148,200,160);c.restore()}
function small(n,a,x,y,flip){c.save();c.translate(Math.round(x),Math.round(y));if(flip)c.scale(-1,1);c.drawImage(IMG.map,COLS.indexOf(n)*48,a*48,48,48,-24,-42,48,48);c.restore()}
const D35=['111101101101111','010110010010111','111001111100111','111001011001111','101101111001001','111100111001111','111100111101111','111001010010010','111101111101111','111101111001111'];
function num(x,n,X,Y,col){for(const ch of String(n)){const b=D35[ch];x.fillStyle=col;for(let i=0;i<15;i++)if(b[i]==='1')x.fillRect(X+i%3*2,Y+(i/3|0)*2,2,2);X+=8}}
const HUE=['#ffe08a','#ffa8c4'],TINT=['#e8b830','#ee6c94'];

/* ---------- 軍勢 ---------- */
const ARMY=[
{name:'きーの一行',short:'きー',u:[
 {name:'地上ぼぎクルー',sp:'crew',v:['crew','crew2','crew3'],n:5,M:6,T:4,Sv:3,W:2,Ld:6,OC:2,g:{name:'ナット投げ',R:18,A:2,H:3,S:4,AP:1,D:1},m:{name:'スパナ',A:2,H:3,S:4,AP:0,D:1}},
 {name:'鉄瓶',sp:'tetsubin',n:3,M:6,T:5,Sv:2,inv:5,W:3,Ld:6,OC:1,mel:1,g:{name:'湯気',R:12,A:2,H:3,S:4,AP:0,D:1},m:{name:'鉄の体',A:3,H:3,S:7,AP:1,D:2}},
 {name:'とりぼぎかー',sp:'tori',n:1,M:6,T:9,Sv:3,W:10,Ld:7,OC:3,veh:1,g:{name:'子鴨のジェット',R:24,A:4,H:3,S:9,AP:3,D:3,heavy:1},m:{name:'桶ぶつけ',A:3,H:4,S:7,AP:1,D:2}},
 {name:'きー',sp:'ki',n:1,M:6,T:5,Sv:2,inv:4,W:5,Ld:5,OC:1,hero:1,mel:1,g:{name:'てらす',R:12,A:2,H:2,S:5,AP:1,D:2},m:{name:'おす',A:6,H:2,S:6,AP:2,D:2}},
 {name:'きこり',sp:'kikori',n:1,M:10,T:5,Sv:4,W:8,Ld:6,OC:3,g:{name:'マンゴーの種',R:12,A:9,H:3,S:4,AP:1,D:1},m:{name:'とびつき',A:6,H:3,S:5,AP:0,D:1}},
 {name:'ききこり',sp:'kikikori',n:1,M:6,T:4,Sv:4,W:8,Ld:6,OC:3,back:1,g:{name:'望遠レンズ',R:24,A:3,H:2,S:7,AP:2,D:3,heavy:1},m:{name:'三脚',A:3,H:3,S:4,AP:0,D:1}},
 {name:'ちりん',sp:'chirin',n:1,M:6,T:4,Sv:3,inv:5,W:6,Ld:5,OC:1,hero:1,bell:1,g:{name:'ちりん',R:12,A:5,H:3,S:4,AP:1,D:1},m:{name:'短冊',A:5,H:3,S:6,AP:1,D:1}},
 {name:'ごろん',sp:'goron',n:1,M:6,T:5,Sv:3,W:7,Ld:6,OC:2,g:{name:'小銭',R:18,A:4,H:3,S:5,AP:2,D:2,anti:1},m:{name:'車ばらし',A:4,H:3,S:6,AP:2,D:2,anti:1}}]},
{name:'ぴーと呪いの野犬',short:'ぴー',u:[
 {name:'民芸品たち',sp:'daruma',v:['daruma','denden','inu','hato','tora','kobosi'],n:10,M:6,T:3,Sv:5,W:1,Ld:7,OC:2,g:{name:'豆でっぽう',R:18,A:2,H:4,S:4,AP:0,D:1,sus:1},m:{name:'ころがる',A:2,H:4,S:3,AP:0,D:1}},
 {name:'マトリョーシカ',sp:'matryo',v:['matryo','mat2','mat3','mat4','mat2'],n:5,M:7,T:4,Sv:4,inv:5,W:2,Ld:6,OC:1,mel:1,g:{name:'ふた投げ',R:12,A:1,H:3,S:4,AP:0,D:1},m:{name:'中から出る',A:4,H:3,S:5,AP:2,D:1,sus:1}},
 {name:'ぽんぽんカー',sp:'ponpon',n:1,M:6,T:7,Sv:3,W:10,Ld:7,OC:3,veh:1,mel:1,g:{name:'排気管の火',R:18,A:3,H:4,S:8,AP:2,D:2,blast:1},m:{name:'ふみつぶし',A:4,H:3,S:10,AP:2,D:2}},
 {name:'ぴー',sp:'pi',n:1,M:8,T:5,Sv:4,inv:4,W:6,Ld:5,OC:1,hero:1,mel:1,g:{name:'いじわる',R:12,A:4,H:2,S:5,AP:1,D:1},m:{name:'じゃま',A:6,H:2,S:6,AP:2,D:2}},
 {name:'燃料はこび',sp:'fueler',n:8,M:10,T:3,Sv:6,W:1,Ld:8,OC:1,fly:1,g:{name:'木の葉',R:12,A:1,H:4,S:3,AP:0,D:1},m:{name:'かごぶつけ',A:2,H:4,S:3,AP:0,D:1}},
 {name:'赤べこ',sp:'akabeko',n:1,M:8,T:7,Sv:4,W:7,Ld:7,OC:1,veh:1,back:1,g:{name:'ブロワー',R:18,A:6,H:4,S:6,AP:2,D:2,blast:1},m:{name:'首ふり',A:2,H:4,S:5,AP:0,D:1}},
 {name:'こけしレーサー',sp:'kokeshi',n:3,M:8,T:5,Sv:3,W:3,Ld:7,OC:1,mel:1,g:{name:'はね石',R:12,A:1,H:4,S:4,AP:0,D:1},m:{name:'全開',A:3,H:3,S:6,AP:1,D:2,lance:1}}]}];
/* 点数 / 紹介文 */
const COST=[[80,115,145,90,65,75,45,75],[70,115,155,75,45,90,95]];
const LORE=[[
 ['主力兵','古い命令に従い、今も機体を整備している笹野一刀彫。火の番に向く。'],
 ['突撃兵','怒れる南部鉄器。とても硬く、ぶつかると重い。大物の相手もできる。'],
 ['車','親鴨が桶を引く車。前へ進むと、子鴨のくちばしからジェットが出て台が回る。止まってねらうとよく当たる。'],
 ['指揮官','最古のぼぎ。ひとつだけ記憶している言葉を探して、徘徊している。12インチより遠くからはねらわれない。'],
 ['遊撃','最古のぼぎ。リモコンの豚。動きが素早く、気まぐれ。空いた火へ走りこむ。'],
 ['狙撃兵','最古のぼぎ。電動の豚。遠くから大物をねらう。止まってねらうとよく当たる。'],
 ['指揮官','最古のぼぎ。割れた所を漆で金継ぎされた風鈴。6インチ以内の味方は、びっくりテストに+1。'],
 ['車に特効','最古のぼぎ。ピギーバンク。撮影隊のディレクター。車には、ウーンズが2+になり、ダメージが1ふえる。']],[
 ['主力兵','だるま、でんでん太鼓、犬、鳩、虎、起き上がり小法師。1体ずつは弱いが数が多い。6の目は2発になる。'],
 ['突撃兵','交戦的なぼぎだぢ。速くて手数が多い。やわらかい相手に強い。'],
 ['車','呪いの野犬の頭。もやした火から管で熱をもらって走る。数の多い相手には攻撃が増える。'],
 ['指揮官','最古のぼぎ。きーと同じ形の色違い。別名、悪魔。12インチより遠くからはねらわれない。'],
 ['遊撃','ぽんぽんカーに燃料を運ぶぼぎ。壁をこえて動ける。とても弱いので、火の番や任務カードに回すとよい。'],
 ['車','エンジンを積んだ赤べこ。広くまとめてねらう。数の多い相手には攻撃が増える。'],
 ['突撃兵','単車にまたがるこけし。突撃したターンの「全開」は、ウーンズが1よくなる。']]];
const PRE=[[['きーのさんぽ',[0,1,2,3,6]],['南極の撮影',[0,0,1,5,7,6]],['追いかけっこ',[0,0,2,4,5,6]]],[['呪いの野犬',[0,0,1,2,3]],['旧国道',[0,0,1,6,4,3]],['燃料もってきた',[0,0,4,4,2,3]]]];
const LIM=500,MAXU=7,pts=(a,L)=>L.reduce((t,k)=>t+COST[a][k],0),capOf=(a,k)=>{const t=ARMY[a].u[k];return t.n===1?1:k===0?3:2};
const order=(a,L)=>{const f=k=>{const t=ARMY[a].u[k];return t.hero?2:t.veh||t.back?1:0};return [...L].sort((x,y)=>f(x)-f(y)||x-y)};
function legal(a,L){if(pts(a,L)>LIM)return '500点を超えている';if(L.length>MAXU)return '7部隊まで';if(!L.includes(0))return ARMY[a].u[0].name+'が1部隊以上いる';if(!L.some(k=>ARMY[a].u[k].hero))return '指揮官が1人以上いる';return ''}
const MAPS=[['................','.....r....##....','.....r..........','...#......r.....','...#..r#........'],
 ['......#.........','..r.......#r....','.........##.....','....rr..........','....#....r......'],
 ['....r.....r.....','....#...........','......#...##....','...r..#.........','.........r......']];
const MIS=[{name:'三つの火',o:[[7,0,5],[7,4,5],[7,8,5]]},{name:'四つの火',o:[[4,1,5],[10,7,5],[10,1,5],[4,7,5]]},{name:'まんなかの火',o:[[7,4,10],[3,7,5],[11,1,5]]},
 {name:'一本道の火',o:[[2,4,5],[7,4,5],[12,4,5]]},{name:'十字の火',o:[[7,1,5],[3,4,5],[11,4,5],[7,7,5]]},{name:'五つの火',o:[[7,4,5],[3,0,5],[11,8,5],[11,0,5],[3,8,5]]}];
const ST=[{name:'火の番',t:'火は点数どおり。ころばすと2点'},{name:'ころばし',t:'火は6割。ころばすと5点'},{name:'遠あるき',t:'火は自陣2点、中央6点、相手側8点。ころばすと2点'}];
const DEP=[{name:'横列',p:[[2,2],[2,7],[2,5],[1,8],[1,4],[0,1],[0,6]]},{name:'斜陣',p:[[4,1],[1,6],[3,3],[1,1],[1,3],[0,5],[2,0]]},{name:'先鋒',p:[[3,2],[3,7],[3,5],[1,7],[2,4],[0,3],[0,5]]}];
/* 任務カード: ok(p)=自分のターン終了時の条件 */
const quarter=u=>(u.x>7?1:0)+(u.y>4?2:0),home=(p,o)=>p===0?o[0]<7:o[0]>7,mid=q=>q.x>5&&q.x<10&&q.y>2&&q.y<7,deep=(p,q)=>p===0?q.x>11:q.x<4;
const CARD=[
 {name:'相手の奥へ',v:5,t:'相手側の端4列に自分の部隊がいる',ok:p=>alive(p).some(u=>deep(p,u)),at:deep},
 {name:'ひと組ころばす',v:4,t:'このターンに相手の部隊をころばす',ok:()=>G.kt.length>0},
 {name:'大物ころばし',v:7,t:'このターンに相手の指揮官か[車]をころばす',ok:()=>G.kt.some(b=>b)},
 {name:'まんなか',v:4,t:'盤中央4×4に自分の部隊がいて相手がいない',ok:p=>alive(p).some(mid)&&!alive(1-p).some(mid),at:(p,q)=>mid(q)},
 {name:'二つの火',v:4,t:'火を2つ以上支配',ok:p=>G.obj.filter(o=>holder(o)===p).length>1},
 {name:'うちの番',v:3,t:'自分の側の火を支配',ok:p=>G.obj.some(o=>home(p,o)&&holder(o)===p)},
 {name:'ちらばる',v:4,t:'盤の4区画のうち3つに自分の部隊',ok:p=>new Set(alive(p).map(quarter)).size>2},
 {name:'ぶつかる',v:3,t:'このターンに突撃を成功させる',ok:p=>alive(p).some(u=>u.chg)},
 {name:'よこどり',v:6,t:'ターン開始時に相手のものだった火を支配',ok:p=>G.obj.some((o,i)=>G.own[i]===1-p&&holder(o)===p)},
 {name:'いっせい',v:3,t:'このターンに3部隊が射撃',ok:p=>alive(p).filter(u=>u.shot).length>2}];
const shuffle=()=>CARD.map((_,i)=>i).sort(()=>Math.random()-.5);
const objV=(p,o)=>{const s=G.st[p];return s===1?Math.round(o[2]*.6):s===2?(o[0]===7?6:home(p,o)?2:8):o[2]};
const TW=[{name:'のどか',t:'特別な効果なし'},{name:'砂ぼこり',t:'射程は最大12インチ'},{name:'よくはねる日',t:'突撃の距離+1'},{name:'遠い爆発',t:'びっくりテスト-1'},{name:'朝霧',t:'[車]のほかは、どこにいても物かげ'},{name:'宝舟がきた',t:'自分の指揮フェイズにさらに+1CP'},{name:'追い風',t:'全力移動の距離+2'},{name:'輪のある月',t:'白兵のヒット+1'}];
const PHT=['','部隊を動かし、火のそばへ','射程と射線の通る相手を撃つ','2D6で相手に飛び込む','隣り合う相手と斬り結ぶ'],PH=['指揮','移動','射撃','突撃','白兵'];

/* ---------- 盤とルール ---------- */
let G=null;
const T=u=>G.bt&&u.s===0?G.bt[u.k]:ARMY[G.army[u.s]].u[u.k],K=(x,y)=>y*16+x,inB=(x,y)=>x>=0&&y>=0&&x<16&&y<10;
const cell=(x,y)=>G.map[y][x],alive=s=>G.units.filter(u=>u.n>0&&(s==null||u.s===s)),at=(x,y)=>alive().find(u=>u.x===x&&u.y===y);
const dist=(a,b)=>{const x=Math.abs(a.x-b.x),y=Math.abs(a.y-b.y);return 2*Math.max(x,y)+Math.min(x,y)};
const adj=(a,b)=>Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y))===1;
const foes=u=>alive(1-u.s),engaged=u=>foes(u).some(e=>adj(u,e));
const hpAll=u=>(u.n-1)*T(u).W+u.hp;
function los(a,b){const n=24;for(let i=1;i<n;i++){const x=Math.round(a.x+(b.x-a.x)*i/n),y=Math.round(a.y+(b.y-a.y)*i/n);if(cell(x,y)==='#')return false}return true}
const inObj=(o,u)=>u.x>=o[0]&&u.x<o[0]+2&&u.y>=o[1]&&u.y<o[1]+2;
const covered=u=>!T(u).veh&&(cell(u.x,u.y)!=='.'||G.twist===4);
function holder(o){const v=[0,0];for(const u of alive())if(inObj(o,u)&&!u.shock)v[u.s]+=u.n*T(u).OC;return v[0]>v[1]?0:v[1]>v[0]?1:-1}
/* 到達範囲: 縦横2インチ、斜め3インチ */
function reach(u,bud,charge){const D=new Map([[K(u.x,u.y),0]]),P=new Map(),q=[[0,u.x,u.y]],F=foes(u);
 while(q.length){q.sort((a,b)=>a[0]-b[0]);const [d,x,y]=q.shift();if(d>D.get(K(x,y)))continue;
  for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){if(!i&&!j)continue;const X=x+i,Y=y+j;if(!inB(X,Y)||cell(X,Y)==='#'&&!T(u).fly)continue;
   const nd=d+(i&&j?3:2);if(nd>bud||nd>=(D.get(K(X,Y))??99))continue;
   if(F.some(e=>e.x===X&&e.y===Y)||(!charge&&F.some(e=>adj({x:X,y:Y},e))))continue;
   D.set(K(X,Y),nd);P.set(K(X,Y),K(x,y));q.push([nd,X,Y])}}
 for(const k of [...D.keys()]){const o=at(k%16,k>>4);if(o&&o!==u||cell(k%16,k>>4)==='#')D.delete(k)}
 return {D,P}}
const wneed=(S,t)=>S>=2*t?2:S>t?3:S===t?4:S*2<=t?6:5;
function calc(a,d,w,mel,o={}){const A=T(a),B=T(d);let h=w.H;
 if(!mel){if(covered(d)||o.duck)h++;if(w.heavy&&a.still)h--;if(engaged(a))h++}else if(G.twist===7)h--;
 h=Math.max(2,Math.min(6,h));const av=!!(w.anti&&B.veh),wn=av?2:Math.max(2,wneed(w.S,B.T)-(mel&&w.lance&&a.chg?1:0)),sv=Math.max(2,Math.min(B.Sv+w.AP,B.inv||9));
 return{h,wn,sv,av,D:w.D+(av?1:0),at:a.n*w.A+(w.blast?Math.floor(d.n/5)*w.A:0),B}}
function exp(a,d,w,mel,o){const q=calc(a,d,w,mel,o),p=(7-q.h)/6+(w.sus?1/6:0),s=q.sv>6?1:(q.sv-1)/6;
 return Math.min(hpAll(d),q.at*p*(7-q.wn)/6*s*Math.min(q.D,q.B.W))}
const rng=w=>G.twist===1?Math.min(12,w.R):w.R;
function canHit(a,d){const w=T(a).g,r=dist(a,d);if(r>rng(w)||(T(d).hero&&r>12))return false;
 if(engaged(a)&&!T(a).veh)return false;if(engaged(d)&&!adj(a,d))return false;return los(a,d)}
const targets=u=>u.adv||u.fb||u.shot?[]:foes(u).filter(e=>canHit(u,e));
function hurt(u,dmg){let k=0;if(u.n<1)return 0;u.hp-=dmg;if(u.hp<=0){u.n--;k=1;u.hp=u.n>0?T(u).W:0}return k}

/* ---------- 描画 (512x320) ---------- */
/* chosen: いま命令している部隊。命令が終わるまで点滅させる */
let chosen=null,bg=null,hl=null,cur=null,glow=null,scene=null,title=true,fr=0,anim=null,gal=null,par=null,page=null;
function px(x,col,X,Y,w,h){x.fillStyle=col;x.fillRect(X,Y,w,h)}
function makeBg(){bg=document.createElement('canvas');bg.width=512;bg.height=320;const x=bg.getContext('2d');x.imageSmoothingEnabled=false;const gi=G.g||0;x.drawImage(IMG['g'+gi],0,0);x.strokeStyle='rgba(40,30,50,.13)';for(let i=1;i<16;i++){x.beginPath();x.moveTo(i*32+.5,0);x.lineTo(i*32+.5,320);x.stroke();if(i<10){x.beginPath();x.moveTo(0,i*32+.5);x.lineTo(512,i*32+.5);x.stroke()}}
 for(let j=0;j<10;j++)for(let i=0;i<16;i++){const t=cell(i,j),k=t==='#'?(i*5+j*3)%3:t==='r'?3+(i*7+j)%3:-1;if(k<0)continue;
  x.fillStyle='rgba(20,8,34,.25)';x.beginPath();x.ellipse(i*32+20,j*32+21,19,11,0,0,7);x.fill();x.drawImage(IMG.terrain,k*36,gi*60,36,60,i*32-2,j*32-30,36,60)}
 const g=x.createRadialGradient(256,150,150,256,160,330);g.addColorStop(0,'rgba(18,6,34,0)');g.addColorStop(1,'rgba(18,6,34,.22)');x.fillStyle=g;x.fillRect(0,0,512,320)}
function light(x,y,r,col,a=1){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=a;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()}
function ash(n,v){for(let i=0;i<n;i++){const s=1+i%3,x=(i*97+fr*v*(.4+s*.3))%530-9,y=(i*53+fr*.35*s+Math.sin(fr*.03+i)*7)%324;px(c,i%2?'rgba(255,255,255,.75)':'rgba(250,236,210,.6)',x|0,y|0,s>2?2:1,s>2?2:1)}}
function shield(x,y,k=1){c.save();c.translate(Math.round(x),Math.round(y));for(const [q,f] of [[1.5,'#0c1c18'],[0,'#8cf0c0']]){c.fillStyle=f;c.beginPath();c.moveTo(-5*k-q,-6*k-q);c.lineTo(5*k+q,-6*k-q);c.lineTo(5*k+q,1*k);c.lineTo(0,7*k+q*1.3);c.lineTo(-5*k-q,1*k);c.fill()}c.fillStyle='#1c6c54';c.fillRect(-1,-4*k,2,8*k);c.restore()}
/* 物かげのマス: 廃タイヤなどと、火のまわり4マス */
const coverCells=()=>G.map.flatMap((r,y)=>r.flatMap((t,x)=>t==='r'||t==='o'?[[x,y]]:[]));
function drawCover(strong){c.save();c.setLineDash([4,3]);c.lineDashOffset=strong?-(fr>>2):0;for(const [x,y] of coverCells()){const X=x*32,Y=y*32;if(strong){c.fillStyle='rgba(30,170,120,.3)';c.fillRect(X+1,Y+1,30,30)}c.strokeStyle='rgba(8,40,32,.7)';c.lineWidth=4;c.strokeRect(X+3,Y+3,26,26);c.strokeStyle='#7cecb8';c.lineWidth=2;c.strokeRect(X+3,Y+3,26,26)}c.restore()}
function unitDraw(u,m){const sel=glow&&glow.has(K(u.x,u.y)),done=glow&&!sel&&u.s===G.turn&&!hl,X=m.x*32+16,Y=m.y*32+27,a=G.army[u.s],on=u===chosen||sel&&cur&&cur.x===u.x&&cur.y===u.y,bl=fr%16<9;
 if(on){const L=m.x*32,U=m.y*32;c.globalAlpha=bl?.75:.25;px(c,'#fff2a0',L+1,U+1,30,30);c.globalAlpha=1;c.strokeStyle='#140a20';c.lineWidth=5;c.strokeRect(L+1,U+1,30,30);c.strokeStyle=bl?'#fff':'#ff8a20';c.lineWidth=3;c.strokeRect(L+1,U+1,30,30)}
 c.fillStyle='rgba(16,6,28,.5)';c.beginPath();c.ellipse(X,Y,14,6,0,0,7);c.fill();c.strokeStyle=TINT[a];c.lineWidth=2;c.globalAlpha=done?.35:1;c.stroke();c.globalAlpha=1;
 const f=m!==u?(fr>>2)&1:(fr+u.id*7>>4)&1;small((T(u).v||[T(u).sp])[u.id%(T(u).v||[1]).length],done?2:f,X,Y-(m!==u&&f?3:0),u.s===1);
 const v=T(u).n>1?u.n:u.hp,w=String(v).length*8+2;px(c,'#140a20',X+15-w,Y-7,w+2,14);px(c,T(u).n>1?'#40305c':'#6c3020',X+16-w,Y-6,w,12);num(c,v,X+17-w,Y-5,T(u).n>1?'#fff':'#ffd070');
 if(m===u&&covered(u))shield(X+11,Y-27);
 if(u.shock&&fr%30<21){px(c,'#140a20',X-16,Y-34,10,16);px(c,'#e83030',X-15,Y-33,8,14);px(c,'#fff',X-12,Y-31,2,6);px(c,'#fff',X-12,Y-23,2,2)}
 if(on){const b=Math.abs((fr>>1)%8-4),V=Math.max(1,Y-58-b);for(const [q,col] of [[3,'#140a20'],[0,bl?'#fff':'#ff8a20']]){c.fillStyle=col;c.beginPath();c.moveTo(X-11-q,V-q*.6);c.lineTo(X+11+q,V-q*.6);c.lineTo(X,V+15+q);c.fill()}}
 else if(sel){const b=Math.abs((fr>>1)%8-4);c.fillStyle='#140a20';c.beginPath();c.moveTo(X-7,Y-47-b);c.lineTo(X+7,Y-47-b);c.lineTo(X,Y-37-b);c.fill();c.fillStyle='#ffd070';c.beginPath();c.moveTo(X-5,Y-46-b);c.lineTo(X+5,Y-46-b);c.lineTo(X,Y-39-b);c.fill()}}
function die(v,X,Y,z,ok,mv){c.fillStyle='#140a20';c.beginPath();c.roundRect(X,Y,z,z,z*.22);c.fill();const g=c.createLinearGradient(X,Y,X+z*.6,Y+z);g.addColorStop(0,ok?'#fffdf0':'#6c6480');g.addColorStop(1,ok?'#c8b8a8':'#3c3450');c.fillStyle=g;c.beginPath();c.roundRect(X+1,Y+1,z-2,z-2,z*.2);c.fill();
 c.fillStyle=ok?(v===6?'#d02840':'#2a1a3c'):'#1c1428';const r=z*(v===1?.13:.095);for(const i of {1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]}[v]){c.beginPath();c.arc(X+z*(.26+.24*(i%3)),Y+z*(.26+.24*(i/3|0)),r,0,7);c.fill()}}
const FORM=n=>n===1?[[118,194]]:n<=3?[[152,176],[74,180],[112,200]]:n<=6?[[176,172],[116,168],[56,173],[150,199],[90,196],[30,200]]:[[196,168],[152,165],[108,168],[64,165],[20,168],[180,194],[136,199],[92,195],[48,200],[6,196]];
function squad(u,left,n,S){const t=T(u),F=FORM(t.n),A=S.a===u,k=S.fx>0?Math.sin(Math.PI*(1-S.fx/20)):0,hit=!A&&S.hit>0;
 F.map((p,i)=>[p[0],p[1],i]).filter(p=>p[2]<n).sort((a,b)=>a[1]-b[1]).forEach(([x,y,i])=>{if(A&&S.fx>0)x+=S.mel?k*135:-k*7;else if(hit)x-=(fr%4<2?7:2);const X=left?x:512-x;
  c.fillStyle='rgba(12,4,24,.45)';c.beginPath();c.ellipse(X,y,t.veh?70:t.sp==='kokeshi'?60:26,t.veh?9:6,0,0,7);c.fill();
  const f=A&&S.fx>0?2:(fr+i*5>>4)&1,nm=t.v?t.v[i%t.v.length]:t.sp;big(nm,f,X,y,!left);if(hit&&fr%4<2){c.globalCompositeOperation='lighter';big(nm,f,X,y,!left);c.globalCompositeOperation='source-over'}})}
function drawScene(){const S=scene,L=S.a.s===0?S.a:S.d,R=S.a.s===0?S.d:S.a,lf=S.a.s===0,dc=cell(S.d.x,S.d.y),sh=S.hit>8?(fr%2?3:-3):0;
 c.drawImage(IMG[['b3','b2','b1','b0'][G.g||0]],0,sh);ash(26,lf?1.4:-1.4);
 const DR=()=>squad(S.d,S.d.s===0,S.d===S.d?S.dn:0,S),AT=()=>squad(S.a,lf,S.a.n,S);if(S.mel){DR();AT()}else{AT();DR()}
 if(S.fx>0){const p=1-S.fx/20,F=FORM(T(S.a).n).slice(0,Math.min(S.a.n,6)),hue=G.army[S.a.s]?'#ff5a78':'#ffd860';
  F.forEach(([x,y],i)=>{const q=p*1.6-i*.09;if(q<0||q>1)return;const v=T(S.a).veh,gx=x+(v?62:44),gy=y-(v?62:42);
   if(S.mel){if(q<.3)return;const X=lf?300+i*22:212-i*22,Y=118+(i%3)*24,s=(q-.3)*46;c.strokeStyle='#fff';c.lineWidth=5*(1.1-q);c.beginPath();c.arc(X-(lf?26:-26),Y,30+s*.5,lf?-1.1:2.1,lf?1:4.2);c.stroke();light(X,Y,34,hue,1-q)}
   else{const m=n=>lf?n:512-n;if(q<.3){light(m(gx),gy,v?64:34,'#ffd890',1);px(c,'#fff',m(gx)-4,gy-4,8,8)}const X=gx+(400-gx)*q,Y=gy+(140-gy)*q*.4,w=v?34:20;light(m(X),Y,v?30:15,hue,.9);px(c,'#fff',m(X)-(lf?w:0),Y-(v?3:1),w,v?6:3);px(c,hue,m(X)-(lf?w+12:-w),Y-1,12,2)}});S.fx--}
 if(S.hit>0){const p=1-S.hit/14;for(let i=0;i<5;i++){const x=70+(i*67)%150,X=S.d.s===0?x:512-x,Y=104+(i*41)%76,q=p*1.5-i*.12;if(q<0||q>1)continue;light(X,Y,20+q*38,q<.4?'#fff0c0':'#ff7030',1-q);c.strokeStyle='#ffcf80';c.lineWidth=2*(1-q)+.5;for(let k=0;k<7;k++){const A=k*.9+i;c.beginPath();c.moveTo(X+Math.cos(A)*q*28,Y+Math.sin(A)*q*28);c.lineTo(X+Math.cos(A)*(q*28+9),Y+Math.sin(A)*(q*28+9));c.stroke()}}S.hit--}
 if(S.dmg){S.dt=(S.dt||0)+1;const X=S.d.s===0?118:394,Y=70-Math.min(18,S.dt*2);c.font='32px DotGothic16,monospace';c.textAlign='center';c.lineJoin='round';c.lineWidth=7;c.strokeStyle='#180a24';c.strokeText(S.dmg,X,Y);c.fillStyle='#ffe08a';c.fillText(S.dmg,X,Y)}
 [L,R].forEach((u,i)=>{const t=T(u),m=t.n*t.W,h=u.n>0?hpAll(u):0,o=S['h'+i]=(S['h'+i]??h)+(h-(S['h'+i]??h))*.12,W=206,X=i?512-W-10:10,f=h/m*W,e=o/m*W;px(c,'#160822',X-2,8,W+4,16);px(c,'#48305c',X,10,W,12);px(c,'#fff0a0',i?X+W-e:X,10,e,12);px(c,h/m>.5?TINT[G.army[u.s]]:'#ff9030',i?X+W-f:X,10,f,12);px(c,'rgba(255,255,255,.35)',i?X+W-f:X,11,f,3);for(let k=1;k<(t.n>1?t.n:t.W);k++)px(c,'#160822',X+k*W/(t.n>1?t.n:t.W)|0,10,1,12)});
 const g=c.createLinearGradient(0,208,0,320);g.addColorStop(0,'#000');g.addColorStop(1,'#000');c.fillStyle=g;c.fillRect(0,208,512,112);px(c,'#fff',0,208,512,2);
 S.rows.forEach((r,j)=>{const v=r.v.slice(0,30),st=Math.min(31,496/v.length),z=Math.min(28,st-1);v.forEach((d,i)=>die(r.roll>0?1+(d+fr+i)%6:d,8+i*st,216+j*35+(28-z)/2-(r.roll>0?Math.abs((fr+i)%6-3):0),z,r.roll>0||d>=r.need&&d>1));if(r.roll>0)r.roll--})}
function drawTitle(){c.drawImage(IMG.title,0,0);ash(46,.6);const b=i=>(fr+i*6>>4)&1,W=(fr*.9)%1400;
 c.drawImage(IMG.terrain,(fr>>3)%3*72,240,72,84,220,206,72,84);light(256,214,60,'#ff8030',.35+.1*Math.sin(fr*.2));
 [['tori',94,268],['chirin',188,262],['crew',34,306],['ki',118,308,2]].forEach(([n,x,y],i)=>big(n,b(i),x,y,false));[['ponpon',418,262],['matryo',332,268],['inu',480,306],['daruma',446,310],['pi',382,308]].forEach(([n,x,y],i)=>big(n,b(i+2),x,y,true));
 if(W<640){big('kikori',(fr>>3)&1,W-60,316-Math.abs(Math.sin(fr*.3))*7,false)}}
const back=n=>{const m=IMG[n];if(m.height>300)c.drawImage(m,0,0);else{c.drawImage(m,0,0);c.drawImage(m,0,152,512,56,0,208,512,112)}};
function drawGal(){const t=ARMY[gal.a].u[gal.k],D=gal.demo,q=gal.t=(gal.t||0)+1,L=D?ez((q-82)/22):1,x=256-152*L;back(gal.a?'b2':'b1');const g=c.createLinearGradient(150,0,300,0);g.addColorStop(0,`rgba(18,8,34,${.12+.3*(1-L)})`);g.addColorStop(1,`rgba(18,8,34,${.5+.4*L})`);c.fillStyle=g;c.fillRect(0,0,512,320);
 light(x,190,150,gal.a?'#a04060':'#907020',.45);c.fillStyle='rgba(12,4,24,.6)';c.beginPath();c.ellipse(x,292,84,14,0,0,7);c.fill();c.strokeStyle=TINT[gal.a];c.lineWidth=2;c.stroke();
 const Z=t.veh||t.sp==='kokeshi'?1:2,cy=(q-(D?104:20))%150,at=cy>0&&cy<24&&(!D||L>=1),spin=D?q<82:cy>78&&cy<=138;
 if(spin){const f=D?(q/3.4|0)%12:((cy-78)/5|0)%12,y=D?292-(1-ez(q/14))*320:292;c.drawImage(IMG.spin,f*200,(t.sp==='goron'?14:COLS.indexOf(t.sp))*160,200,160,Math.round(x-100*Z),Math.round(y-148*Z),200*Z,160*Z)}
 else{const p=cy/24,k=at?Math.sin(p*Math.PI):0;big(t.sp,at?2:(fr>>4)&1,x+(t.mel?k*26:-k*8),292,false,Z);
  if(at)if(t.mel){const X=x+74,Y=228;c.strokeStyle='#fff';c.lineWidth=11*(1-p)+1;c.beginPath();c.arc(X-40,Y,66,-1.3+p*.7,-1.3+p*2.7);c.stroke();light(X,Y,80,TINT[gal.a],1-p)}else{const X=x+(t.veh?112:86),Y=t.veh?232:Z>1?226:240;if(p<.4){light(X,Y,90,'#ffd890',1-p);px(c,'#fff',X-7,Y-7,14,14)}const B=X+p*330;light(B,Y,34,gal.a?'#ff5a78':'#ffd860',1);px(c,'#fff',B,Y-3,46,6)}}
 ash(16,.6);if(D){if(L<1){const e=ez((q-14)/14);c.globalAlpha=1-L;txt(LORE[gal.a][gal.k][0],256+(1-e)*400,36,20,HUE[gal.a]);txt(t.name,256-(1-e)*500,76,t.name.length>7?38:44,gold(76,44));c.globalAlpha=1}
  const n=Math.max(0,(q-20)*.9|0),[a,b]=gal.say,e=$('d0');if(e){const u=a.slice(0,n),w=b.slice(0,Math.max(0,n-a.length-8));if(e.textContent!==u)e.textContent=u;if($('d1').textContent!==w)$('d1').textContent=w}}}
function drawPar(){const {a,L,plain}=par;back(par.bg||(a?'b2':'b1'));px(c,'rgba(18,8,34,.35)',0,0,512,320);order(a,L).forEach((k,i)=>{const t=ARMY[a].u[k],r=i>3,X=72+(i%4)*122+(r?62:0),Y=r?306:204;
  c.fillStyle='rgba(12,4,24,.4)';c.beginPath();c.ellipse(X,Y,46,8,0,0,7);c.fill();const n=Math.min(3,t.n);for(let j=n-1;j>=0;j--)big(t.v?t.v[j]:t.sp,(fr+j*7+i*3>>4)&1,X+(n>1?[14,-24,-4][j]:0),Y-(n>1?[0,3,10][j]:0),false)});
 if(plain)return;px(c,'#140a20',14,12,484,18);px(c,'#e8b050',15,13,482,16);px(c,'#241638',17,15,478,12);const w=pts(a,L)/LIM*478;const g=c.createLinearGradient(0,15,0,27);g.addColorStop(0,'#fff');g.addColorStop(.35,w>478?'#ff4040':TINT[a]);g.addColorStop(1,'#401838');c.fillStyle=g;c.fillRect(17,15,Math.min(478,w),12)}
function drawPage(){const P=page;if(P.view!=null)return drawCardView();if(P.card){px(c,'#000',0,0,512,320);const q=Math.min(1,++P.p/16);c.globalAlpha=q;big('ki',(fr>>4)&1,256,250,false);txt(P.card[0],256,104,28,'#ffe08a');txt(P.card[1],256,158,44,'#fff');c.globalAlpha=1;return}
 const t=++P.p||(P.p=1),U=P.story?P.u:P.u||[];back(P.b||P.bg);const fire=(x,y,k)=>{light(x+36,y-14,70*k,'#ff7828',.55*k);c.save();c.translate(x,y-78);c.drawImage(IMG.terrain,(fr>>3)%3*72,240,72,84,0,0,72,84);c.restore()};
 if(P.flash&&t>26&&t<60){c.fillStyle=`rgba(255,244,214,${(60-t)/40})`;c.fillRect(0,0,512,320)}
 if(P.night){c.fillStyle='rgba(14,16,58,.6)';c.fillRect(0,0,512,320)}
 if(P.fire){light(256,120,130,'#ff7828',.4);c.drawImage(IMG.terrain,(fr>>3)%3*72,240,72,84,184,60,144,168)}
 if(P.bomber){const x=-330+t*7;c.save();c.globalAlpha=.25;c.filter='none';c.fillStyle='#102';c.beginPath();c.ellipse(x+170,250,120,16,0,0,7);c.fill();c.restore();c.drawImage(IMG.bomber,Math.round(x),-20+Math.round(Math.sin(t*.1)*2),320,256)}
 const fb=P.f&&P.f[1]-4;let fd=!P.f;U.map((u,i)=>[u,i]).sort((a,b)=>a[0][2]-b[0][2]).forEach(([[n,x,y,f,x0],i])=>{if(!fd&&y>=fb&&n!=='tetsubin'){fire(...P.f,1);fd=true}
  let X=x,mv=false;if(P.story&&x0!=null){const d=Math.max(20,Math.abs(x-x0)/5.5),q=Math.min(1,t/d);X=x0+(x-x0)*q;mv=q<1}if(n==='tetsubin'&&y<230&&!fd){fire(...P.f,1);fd=true}
  if(X<-150||X>660)return;c.fillStyle='rgba(12,4,24,.3)';c.beginPath();if(!(n==='tetsubin'&&y<230))c.ellipse(X,y,['tori','ponpon','akabeko','kokeshi'].includes(n)?66:26,6,0,0,7);c.fill();big(n,(fr+i*6>>(mv?2:4))&1,X,y-(mv&&!['tori','ponpon','kokeshi'].includes(n)?Math.abs(Math.sin(t*.35+i))*6:0),f)});
 if(!fd)fire(...P.f,1);
 if(P.dying){const [x,y]=P.dying,k=Math.max(0,1-t/90);light(x+36,y-14,70*k+1,'#ff7828',.55*k);c.drawImage(IMG.terrain,0,240,72,84,x,y-78,72,84);if(k<1){c.globalAlpha=(1-k)*.8;px(c,'#2c2422',x+16,y-68,42,16);c.globalAlpha=1}for(let i=0;i<6;i++){const q=(t*.012+i/6)%1;c.fillStyle=`rgba(170,166,170,${.35*(1-q)*(1-k)})`;c.beginPath();c.arc(x+36+Math.sin(q*6+i)*7,y-66-q*76,4+q*9,0,7);c.fill()}}
 if(P.s)for(let i=0;i<9;i++){const q=(fr*.011+i/9)%1;c.fillStyle=`rgba(255,255,255,${.6*(1-q)})`;const z=3+q*11|0;c.fillRect(P.s[0]+Math.sin(q*5+i)*(4+q*12)-z/2|0,P.s[1]-q*96|0,z,z)}
 ash(P.snow?120:P.bg?34:14,P.snow?.8:.6);if(P.story&&t<12){c.fillStyle=`rgba(0,0,0,${1-t/12})`;c.fillRect(0,0,512,320)}}
function draw(){fr++;c.imageSmoothingEnabled=false;if(gal)return drawGal();if(par)return drawPar();if(page)return drawPage();
 if(title)return drawTitle();if(!G||!bg)return;if(scene)return drawScene();
 c.drawImage(bg,0,0);
 for(const o of G.obj){const h=holder(o),X=o[0]*32,Y=o[1]*32;c.drawImage(IMG.terrain,(fr>>3)%3*72,240,72,84,X-4,Y-34,72,84);light(X+32,Y+14,40,'#ff8030',.35+.1*Math.sin(fr*.2));
  c.strokeStyle='#140a20';c.lineWidth=4;c.strokeRect(X+2,Y+2,60,60);c.strokeStyle=h<0?'#c8b8c8':TINT[G.army[h]];c.lineWidth=2;c.strokeRect(X+2,Y+2,60,60)}
 if(hl)for(const k of hl.set){const X=(k%16)*32,Y=(k>>4)*32;c.fillStyle=hl.col;c.globalAlpha=.3+.1*Math.sin(fr*.15);c.fillRect(X+1,Y+1,30,30);c.globalAlpha=.85;c.strokeStyle=hl.col;c.lineWidth=1;c.strokeRect(X+1.5,Y+1.5,29,29);c.globalAlpha=1}
 drawCover(!!(hl&&hl.cov));if(hl&&hl.cov)for(const [x,y] of coverCells())shield(x*32+8,y*32+10);
 alive().map(u=>[u,anim&&anim.u===u?anim:u]).sort((a,b)=>a[1].y-b[1].y).forEach(a=>unitDraw(...a));
 if(G.twist===4){c.fillStyle='rgba(205,205,225,.2)';c.fillRect(0,0,512,320)}if(G.twist===7){c.fillStyle='rgba(190,10,40,.13)';c.fillRect(0,0,512,320)}ash(G.twist===1?110:34,G.twist===1?4:.7);
 if(cur){const X=cur.x*32,Y=cur.y*32,o=fr%16<9?0:3;c.fillStyle=`rgba(255,242,160,${o?.1:.35})`;c.fillRect(X,Y,32,32);for(const [col,w] of [['#140a20',7],[o?'#ff8a20':'#fff',4]]){c.strokeStyle=col;c.lineWidth=w;for(const [a,b,e,f] of [[0,0,1,1],[32,0,-1,1],[0,32,1,-1],[32,32,-1,-1]]){const A=X+a-o*e,B=Y+b-o*f;c.beginPath();c.moveTo(A+10*e,B);c.lineTo(A,B);c.lineTo(A,B+10*f);c.stroke()}}}if(hl&&hl.sh)for(const u of alive(1-hl.sh.s)){if(!hl.set.has(K(u.x,u.y)))continue;const q=calc(hl.sh,u,T(hl.sh).g,false),X=u.x*32+16,Y=u.y*32-(u.y?12:-34),cv=covered(u);px(c,'#0c0818',X-23,Y-11,46,22);px(c,cv?'#8cf0c0':'#ffe08a',X-22,Y-10,44,20);px(c,'#0c0818',X-20,Y-8,40,16);c.font='16px DotGothic16,monospace';c.textAlign='center';c.fillStyle=cv?'#8cf0c0':'#ffe08a';c.fillText(q.h+'+',X+(cv?7:0),Y+6);if(cv)shield(X-11,Y,.8)}if(fx)drawFx()}
/* ---------- 演出 (カード・見出し・割り込み) ---------- */
let fx=null;
const MIN="{}px DotGothic16,'MS Gothic',monospace",ez=t=>1-(1-Math.min(1,Math.max(0,t)))**3;
function txt(s,x,y,z,col,al='center',f=MIN){c.font=f.replace('{}',z);c.textAlign=al;c.lineJoin='round';c.lineWidth=Math.max(4,z*.17);c.strokeStyle='#160822';c.strokeText(s,x,y);c.fillStyle=col;c.fillText(s,x,y)}
const gold=()=>'#fff';
/* 任務カードの絵柄: 背景, [絵, 動き, x, 反転] */
const CART=[['b2',['kikori',0,60]],['b0',['matryo',2,60]],['b0',['ponpon',2,64]],['b1'],['b1',['ki',0,40],['ki',1,92]],['b1',['crew',2,60]],['b2',['inu',0,34],['tora',0,86]],['b0',['kokeshi',2,60]],['b2',['pi',2,60]],['b1',['tori',2,64]]];
const CW=140,CH=190;
function cardFace(i){const C=CARD[i],[b,...us]=CART[i];c.fillStyle='#160822';c.beginPath();c.roundRect(-CW/2-3,-3,CW+6,CH+6,12);c.fill();const g=c.createLinearGradient(-60,0,60,CH);g.addColorStop(0,'#ffe9b0');g.addColorStop(.5,'#b87434');g.addColorStop(1,'#f4cc78');c.fillStyle=g;c.beginPath();c.roundRect(-CW/2,0,CW,CH,10);c.fill();
 c.fillStyle='#f3e6cc';c.beginPath();c.roundRect(-CW/2+5,5,CW-10,CH-10,6);c.fill();c.save();c.beginPath();c.rect(-CW/2+10,36,CW-20,112);c.clip();c.drawImage(IMG[b],196,b==='b1'?58:70,120,112,-CW/2+10,36,120,112);
 if(!us.length)c.drawImage(IMG.terrain,(fr>>3)%3*72,240,72,84,-62,18,124,145);us.forEach(([n,a,x,f])=>big(n,a,-CW/2+x,142,f));c.restore();c.strokeStyle='#8c4c2c';c.lineWidth=2;c.strokeRect(-CW/2+10,36,CW-20,112);
 c.textAlign='center';c.fillStyle='#4a1c34';c.font=MIN.replace('{}',C.name.length>5?18:21);c.fillText(C.name,0,29);c.font=MIN.replace('{}',28);c.fillStyle='#b02844';c.fillText('+'+C.v+'点',0,177)}
function cardBack(){c.fillStyle='#160822';c.beginPath();c.roundRect(-CW/2-3,-3,CW+6,CH+6,12);c.fill();c.fillStyle='#c88c40';c.beginPath();c.roundRect(-CW/2,0,CW,CH,10);c.fill();c.fillStyle='#38302c';c.beginPath();c.roundRect(-CW/2+5,5,CW-10,CH-10,6);c.fill();big('ki',0,0,118,false);c.strokeStyle='#e8b050';c.lineWidth=2;c.beginPath();c.arc(0,95,46,0,7);c.stroke();for(let i=0;i<16;i++){const A=i*Math.PI/8;c.beginPath();c.moveTo(Math.cos(A)*50,95+Math.sin(A)*50);c.lineTo(Math.cos(A)*(i%2?56:62),95+Math.sin(A)*(i%2?56:62));c.stroke()}}
function band(y,h,a,k){c.save();c.beginPath();c.rect(256-256*k,0,512*k,320);c.clip();const g=c.createLinearGradient(0,0,512,0);g.addColorStop(0,a?'#8c3054':'#7c5c10');g.addColorStop(1,'#14100c');c.fillStyle=g;c.fillRect(0,y,512,h);px(c,'#f0c060',0,y,512,2);px(c,'#f0c060',0,y+h-2,512,2);for(let i=0;i<14;i++)px(c,'rgba(255,255,255,.1)',(i*83+fr*9)%620-90,y+8+(i*29)%(h-14),70,2);c.restore()}
function drawFx(){const F=fx,t=F.t++;if(F.k==='turn'){px(c,'rgba(16,6,28,.55)',0,0,512,320);const k=ez(t/9);band(92,136,F.a,k);const q=ez((t-3)/12),L=ARMY[F.a].u[3];light(108,170,110,TINT[F.a],.5*q);big(L.sp,(t>>3)&1,-90+198*q,218,false,2);txt(F.h,612-272*q,146,34,gold(146,34));txt(F.s,612-272*q,196,28,HUE[F.a])}
 else if(F.k==='phase'){band(128,60,F.a,ez(t/6));const q=ez(t/8);txt(F.h,256+(1-q)*300,172,38,gold(172,38))}
 else if(F.k==='cut'){px(c,'rgba(16,6,28,.5)',0,0,512,320);const q=ez(t/8);c.save();c.translate(256,160);c.rotate(-.09);c.translate(-256,-160);c.fillStyle='#f0c060';c.fillRect(-40,96,600*q,128);const g=c.createLinearGradient(0,0,512,0);g.addColorStop(0,TINT[F.a]);g.addColorStop(1,'#14100c');c.fillStyle=g;c.fillRect(-40,100,600*q,120);for(let i=0;i<18;i++)px(c,'rgba(255,255,255,.22)',560-(i*67+t*24)%680,104+(i*31)%112,60,2);c.beginPath();c.rect(-40,40,600*q,180);c.clip();big(F.n,2,-60+176*q+t*.5,218,false,ARMY.some(a=>a.u.some(u=>u.sp===F.n&&(u.veh||u.sp==='kokeshi')))?1:2);c.restore();txt(F.h,620-268*q,168,F.h.length>5?30:38,gold(168,38));txt('作戦 -1CP',620-268*q,200,20,'#fff')}
 else{px(c,'rgba(16,6,28,.66)',0,0,512,320);const n=F.c.length;F.c.forEach((id,i)=>{const X=256+(i-(n-1)/2)*172;let d=F.nw?.[i]?t-6-F.nw.slice(0,i).filter(Boolean).length*11:99,x=X,y=62,rot=0,sx=1,face=true,al=1;
   if(F.k==='deal'){const q=ez(d/13);x=560+(X-560)*q;y=-210+272*q;rot=(1-q)*1.2;const f=(d-13)/9;face=f>.5;sx=f<0?1:f<1?Math.abs(Math.cos(f*Math.PI)):1;if(d===17&&!FAST)sfx.mv();if(d>18&&d<32)light(x,150,130,'#ffd080',(32-d)/22)}
   if(F.k==='drop'){const q=t/16;y=62+q*q*60;al=Math.max(0,1-q);rot=q*.25}
   if(F.k==='win'){const q=ez((t-8)/6);y=62-6*Math.sin(Math.min(1,t/10)*Math.PI);if(t>12)light(X,150,150,'#ffb040',.35+.15*Math.sin(t*.3))}
   if(d<0&&F.k==='deal')return;c.save();c.globalAlpha=al;c.translate(x,y+95);c.rotate(rot);c.scale(sx,1);c.translate(0,-95);face?cardFace(id):cardBack();c.restore();
   if(F.k==='deal'&&d>24&&F.ok?.[i]){txt('達成中',x,y+214,20,'#8cf0c0')}
   if(F.k==='win'&&t>9){const q=ez((t-9)/6),z=2.4-1.4*q;c.save();c.globalAlpha=q;c.translate(X,158);c.rotate(-.22);c.scale(z,z);c.strokeStyle='#160822';c.lineWidth=9;c.strokeRect(-55,-25,110,50);c.fillStyle='rgba(255,240,214,.92)';c.fillRect(-55,-25,110,50);c.strokeStyle='#d02040';c.lineWidth=4;c.strokeRect(-55,-25,110,50);c.fillStyle='#d02040';c.textAlign='center';c.font=MIN.replace('{}',36);c.fillText('達成',0,13);c.restore();
    if(t>16)for(let j=0;j<10;j++){const A=j*.63,e=(t-16)*3.2;if(e<90)px(c,j%2?'#ffe08a':'#fff',X+Math.cos(A)*e*1.1|0,150+Math.sin(A)*e|0,4,4)}}});
  if(F.k==='drop'&&t>8){const q=ez((t-8)/10);light(256,150,90,'#ffd070',q);c.fillStyle='#160822';c.beginPath();c.arc(256,150,36*q,0,7);c.fill();c.fillStyle='#f0b848';c.beginPath();c.arc(256,150,32*q,0,7);c.fill();if(q>.6)txt('+1CP',256,160,28,'#fff')}
  if(F.k==='win')txt(ARMY[F.a].name,256,42,26,HUE[F.a]);if(F.k==='deal')txt('任務カード',256,42,26,gold(42,26))}}
async function show(f,h,ms){if(FAST)return;fx={t:0,...f};await tell(h,ms);fx=null}
const STRN=['よく見る','ふんばる','もういっぺん','へっちゃら'];
const note=(s,t)=>{(G.log??=[]).unshift([s,`R${G.round} ${t}`]);G.log.length>10&&G.log.pop()};

let last=0;function loop(t){if(t-last>30){last=t;draw()}requestAnimationFrame(loop)}
function fit(){const k=cv.clientWidth*devicePixelRatio/512;cv.style.imageRendering=k>=1.9||Math.abs(k-Math.round(k))<.06?'pixelated':'auto'}new ResizeObserver(fit).observe(cv);

/* ---------- 音 ---------- */
/* 本編「ぼぎだぢ」のゲームセンターの台の中で開いたとき(field/app/arcade.js)。?in=1&vol=本編の音量(0〜5) */
const Q=new URLSearchParams(location.search),IN=Q.has('in')&&parent!==self,tellOut=m=>{if(IN)parent.postMessage({bogiArcade:m},'*')};
let ac=null,on=!(IN&&Q.get('vol')==='0'),nb=null,step=0,nextT=0,tune=0;
function tone(f,d,ty='square',v=.05,t=0,to){if(!ac||!on)return;const o=ac.createOscillator(),g=ac.createGain(),s=Math.max(ac.currentTime,t);o.type=ty;o.frequency.setValueAtTime(f,s);if(to)o.frequency.exponentialRampToValueAtTime(to,s+d);g.gain.setValueAtTime(v,s);g.gain.linearRampToValueAtTime(.0001,s+d);o.connect(g).connect(ac.destination);o.start(s);o.stop(s+d)}
function noise(d,v=.08,t=0){if(!ac||!on)return;if(!nb){nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const a=nb.getChannelData(0);let h=0;for(let i=0;i<a.length;i++){if(i%6===0)h=Math.random()*2-1;a[i]=h}}
 const o=ac.createBufferSource(),g=ac.createGain(),s=Math.max(ac.currentTime,t);o.buffer=nb;g.gain.setValueAtTime(v,s);g.gain.linearRampToValueAtTime(.0001,s+d);o.connect(g).connect(ac.destination);o.start(s);o.stop(s+d)}
const sfx={mv:()=>tone(520,.03),ok:()=>{tone(660,.05);tone(990,.08,'square',.05,ac?ac.currentTime+.05:0)},no:()=>tone(200,.1),dice:()=>{for(let i=0;i<5;i++)noise(.03,.06,ac?ac.currentTime+i*.05:0)},shot:()=>{noise(.18,.12);tone(700,.15,'square',.05,0,90)},hit:()=>{noise(.3,.16);tone(160,.25,'triangle',.18,0,40)},step:()=>tone(130,.04,'triangle',.12)};
/* 声(D1080〜D1084)。軍勢の大将がしゃべる。[ファイル, 字, 秒]。2つある場面は、かわるがわる。前の声が残っていたら、終わりを待つ(長ければ止める)。音がなくても、字は出す */
const VO=[{select:[['select','おまえが。おまえが。おれが。',1.5],['select2','おまえが',1.3]],fire:[['fire','とった。ひ、とった。',1.3],['fire2','ひをとった',1.1]],charge:[['charge','つっこめ。',.7],['charge2','つっこめ',.7]],down:[['down','あー。',.6],['down2','あー',1.1]],
  win:[['win','はー',1.1]],shoot:[['shoot','あたれ',.6]],shock:[['shock','はっ！！',.6]],vict:[['vict','はははは',.8]],lose:[['lose','あ゛あ゛あ゛あ゛あ゛あ゛あ゛あ゛',3.8]]},
 {select:[['select','なんだこれは！',1],['select2','おまえが',1]],win:[['win','とどめだ！！',1.1],['win2','とどめだ！！！',1.1]],charge:[['charge','したがぴりぴりするな！！',1.6],['charge2','みなごろしだ！',1.4]],down:[['down','古タイヤを・・よ・・こせ・・・',2.9],['down2','あ゛あ゛あ゛あ゛あ゛あ゛あ゛あ゛',2.5]],
  fire:[['fire','あ゛ついな！！',1.8]],shoot:[['shoot','ぶちころ！！',1.5]],far:[['far','ひきょうもの！！',1.4]],shock:[['shock','ああああああああ',2.6]],vict:[['vict','ざまあねえな！！',1.6]],lose:[['lose','おぼえていろよ！！',1.8]]}],VB={},VN={};
let vEnd=0,vSrc=null,vT=[],vSaid={};
function loadVo(){VO.forEach((L,a)=>{for(const [k] of Object.values(L).flat()){const n=['ki','pi'][a]+'_'+k;fetch(`v_${n}.mp3`).then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>ac.decodeAudioData(b)).then(b=>{VB[n]=b}).catch(()=>{})}})}
/* s: どちらの番手か / once: 1ターンに1回だけ */
function voice(s,k,once){const a=G.army[s],L=VO[a][k];if(FAST||!L)return;if(once){const q=[G.round,G.turn,s].join();if(vSaid[k]===q)return;vSaid[k]=q}
 const q=a+k,i=VN[q]=((VN[q]??Math.random()*L.length|0)+1)%L.length,v=L[i];
 const now=performance.now()/1000;let w=Math.max(0,vEnd-now);if(w>2){w=0;hush()}vEnd=now+w+v[2]+.1;
 vT.push(setTimeout(()=>{const e=$('koe');e.innerHTML=`<span style="color:${HUE[a]}">${ARMY[a].short}</span>「${v[1]}」`;e.hidden=false;
  const b=VB[(a?'pi_':'ki_')+v[0]];if(ac&&on&&b){const o=ac.createBufferSource(),g=ac.createGain();o.buffer=b;g.gain.value=.6;o.connect(g).connect(ac.destination);o.start();vSrc=o}},w*1000),
  setTimeout(()=>{if(performance.now()/1000>=vEnd-.05)$('koe').hidden=true},(w+v[2]+.9)*1000))}
function hush(){vT.forEach(clearTimeout);vT=[];vEnd=0;if(vSrc)try{vSrc.stop()}catch(e){}vSrc=null;$('koe').hidden=true}
const TUNES=[{b:88,L:[64,0,67,0,69,0,67,64,62,0,64,0,60,0,0,0,57,0,60,0,62,0,64,0,67,0,64,62,60,0,0,0],B:[48,55,52,55,45,52,48,52,41,48,45,48,43,50,48,55]},
 {b:112,L:[69,0,69,67,69,0,64,0,67,0,67,64,62,0,0,0,64,0,64,62,64,0,57,0,60,0,62,64,62,0,0,0],B:[45,52,45,52,43,50,43,50,45,52,40,47,41,48,43,50]},
 {b:58,L:[69,0,0,0,67,0,64,0,62,0,0,0,0,0,0,0,64,0,0,0,62,0,60,0,57,0,0,0,0,0,0,0],B:[45,0,52,0,43,0,50,0,41,0,48,0,45,0,52,0]}];
const mf=m=>440*2**((m-69)/12);
setInterval(()=>{if(!ac||!on||document.hidden){nextT=0;return}const N=TUNES[tune],dt=30/N.b;if(nextT<ac.currentTime)nextT=ac.currentTime+.05;
 while(nextT<ac.currentTime+.25){const i=step%32,l=N.L[i];if(l){tone(mf(l),dt*1.3,'square',.022,nextT);tone(mf(l-(step%64<32?5:12)),dt*.7,'square',.011,nextT)}
  if(i%2===0&&N.B[i>>1])tone(mf(N.B[i>>1]),dt*1.7,'triangle',.07,nextT);if(i%4===2&&tune<2)noise(.04,.025,nextT);step++;nextT+=dt}},80);

if(IN)document.body.classList.add('in');

/* ---------- 入力と窓 ---------- */
let H=null;
function press(k){if(!ac){try{ac=new (self.AudioContext||self.webkitAudioContext)();loadVo()}catch(e){}}if(ac&&ac.state==='suspended')ac.resume();
 /* SELECT(Esc、Shift)でいつでも止まる。A でつづけ、B でやめる(D1111)。左右で音 */
 const M=$('qm'),qs=()=>{$('qs').textContent='→ 音 '+(on?'あり':'なし')};
 if(k==='E'){M.hidden=!M.hidden;qs();return}
 if(!M.hidden){if(k==='A'||k==='S')M.hidden=true;else if(k==='B')IN?tellOut('close'):location.reload();else if(k==='R'||k==='L'){on=!on;if(!on)hush();qs()}return}
 if(!$('stat').hidden){if(k==='U'||k==='D')$('stat').scrollTop+=k==='U'?-70:70;else if(k)$('stat').hidden=true;return}
 if(!$('help').hidden){if(k==='U'||k==='D')$('help').scrollTop+=k==='U'?-60:60;else $('help').hidden=true;return}
 if(H)H(k)}
document.querySelectorAll('[data-k]').forEach(b=>{let iv;const st=()=>{clearInterval(iv);iv=0};
 b.addEventListener('pointerdown',e=>{e.preventDefault();press(b.dataset.k);if('UDLR'.includes(b.dataset.k)){st();let n=0;iv=setInterval(()=>{if(n++>2)press(b.dataset.k)},110)}});
 for(const e of ['pointerup','pointerleave','pointercancel'])b.addEventListener(e,st);
 b.addEventListener('click',e=>{if(e.detail===0)press(b.dataset.k)});b.addEventListener('contextmenu',e=>e.preventDefault())});
addEventListener('keydown',e=>{const k={ArrowUp:'U',ArrowDown:'D',ArrowLeft:'L',ArrowRight:'R',z:'A',Z:'A',x:'B',X:'B',Escape:'E',Enter:'S',Shift:'E'}[e.key];
 if(!k||e.repeat&&!'UDLR'.includes(k))return;if(e.key==='Enter'&&document.activeElement?.tagName==='BUTTON')return;e.preventDefault();press(k)});
$('hx').onclick=()=>$('help').hidden=true;
const say=(h)=>{$('txt').innerHTML=h;$('opts').innerHTML='';$('msg').scrollTop=0};
const wait=ms=>FAST?Promise.resolve():new Promise(r=>{let done=()=>{clearTimeout(t);H=null;r()};const f=()=>{if($('qm').hidden)done();else t=setTimeout(f,200)};let t=setTimeout(f,ms);H=k=>{if(k==='A')done()}});
const tell=(h,ms=1300)=>{say(h);return wait(ms)};
const cards=p=>`<p>任務カード</p><small>${G.hand[p].map(i=>`<em>${CARD[i].name}</em> ${CARD[i].v}点: ${CARD[i].t}`).join('<br>')||'なし'}</small>`;
function menu(h,items,o={}){say(h);const E=$('opts');E.className=o.one?'one':'';let i=o.i||0,idle;
 return new Promise(res=>{const show=()=>[...E.children].forEach((b,j)=>{b.classList.toggle('on',j===i);if(j===i&&E.children.length)b.scrollIntoView({block:'nearest'})});
  const end=v=>{clearTimeout(idle);H=null;E.innerHTML='';res(v)},arm=()=>{clearTimeout(idle);if(o.idle)idle=setTimeout(()=>document.hidden||!$('help').hidden?arm():end(-2),o.idle)};arm();
  items.forEach((t,j)=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>{press('');sfx.ok();end(j)};E.append(b)});show();if(o.top)$('msg').scrollTop=0;
  const st=()=>o.one||getComputedStyle(E).gridTemplateColumns.split(' ').length<2?1:2;
  H=k=>{arm();const n=items.length;if(k==='A'||k==='S'){sfx.ok();end(i)}else if(k==='B'){if(!o.must){sfx.no();end(-1)}}else if(k){let j=i+({U:-st(),D:st(),L:-1,R:1}[k]||0);if(j>=0&&j<n){i=j;sfx.mv();show()}}}})}
/* マスを選ぶ: {x,y} / null=B / 'S'=START / 'X'=btn の文のボタン */
function pick(valid,start,info,btn){cur={...start};let end;const upd=()=>{say(info(cur));if(btn){const b=document.createElement('button');b.textContent=btn;b.onclick=()=>{press('');sfx.ok();end('X')};$('opts').className='one';$('opts').append(b)}};upd();
 return new Promise(res=>{end=v=>{H=null;cv.onclick=null;cur=null;$('opts').innerHTML='';res(v)};
  const go=()=>{if(valid.has(K(cur.x,cur.y))){sfx.ok();end({...cur})}else sfx.no()};
  H=k=>{if(k==='A')go();else if(k==='B'){sfx.no();end(null)}else if(k==='S')end('S');else if(k){const x=cur.x+(k==='R')-(k==='L'),y=cur.y+(k==='D')-(k==='U');if(inB(x,y)){cur={x,y};sfx.mv();upd()}}};
  cv.onclick=e=>{press('');const r=cv.getBoundingClientRect(),x=Math.min(15,(e.clientX-r.left)/r.width*16|0),y=Math.min(9,(e.clientY-r.top)/r.height*10|0);cur={x,y};if(valid.has(K(x,y)))go();else{sfx.mv();upd()}}})}
const col=s=>HUE[G.army[s]];
const nm=u=>`<span style="color:${col(u.s)}">${T(u).name}</span>`;
const TAGS=[['sus','連撃','ヒットの6が、2発になる'],['heavy','重火器','動かずに撃つと、ヒットが1よくなる'],['blast','爆発','相手5体ごとに、攻撃の回数がふえる'],['lance','突進','突撃したターンは、ウーンズが1よくなる'],['anti','車特効','[車]には、ウーンズが2+になり、ダメージが1ふえる']];
const wstat=(w,mel,R)=>`${mel?'':R+'" '}攻${w.A} ${w.H}+ S${w.S} AP-${w.AP} D${w.D}${TAGS.filter(t=>w[t[0]]).map(t=>' '+t[1]).join('')}`;
const wpn=(w,mel)=>`${w.name} ${wstat(w,mel,mel?0:rng(w))}`;
function info(u){const t=T(u);return `<p>${nm(u)} ${t.n>1?u.n+'/'+t.n+'体':'傷 '+u.hp+'/'+t.W}${T(u).veh?' [車]':''}${u.shock?' <em>びっくり中</em>':''}${covered(u)?' <span style="color:#8cf0c0">物かげ</span>':''}</p><small>M${t.M}" T${t.T} Sv${t.Sv}+${t.inv?'/特'+t.inv+'+':''} W${t.W} Ld${t.Ld}+ OC${u.shock?0:t.OC}<br>射 ${wpn(t.g)}<br>白 ${wpn(t.m,1)}</small>`}
function here(p){const u=at(p.x,p.y);if(u)return info(u);const o=G.obj.find(o=>inObj(o,p)),t=cell(p.x,p.y);
 if(o){const h=holder(o);return `<p>ドラム缶の火(${o[2]}点) ${h<0?'支配なし':'支配: '+ARMY[G.army[h]].name}</p><small>火のまわり4マスは物かげ。射撃で、相手のヒットが1悪くなる(車は除く)</small>`}
 return `<p>${t==='#'?'通れない所':t==='r'?'物かげ':'地面'}</p><small>${t==='#'?'通れない。射線も止める':t==='r'?'ここの1マスだけが物かげ。射撃で、相手のヒットが1悪くなる(車は除く)':'遮るものがない'}</small>`}
function hud(ph){if(ph!=null)G.ph=ph;$('t0').textContent=`${ARMY[G.army[0]].short} ${G.vp[0]}点 CP${G.cp[0]}`;$('t1').textContent=`${ARMY[G.army[1]].short} ${G.vp[1]}点 CP${G.cp[1]}`;$('tm').textContent=`R${G.round} ${PH[G.ph]||''}`;$('tm').style.color='#ffe08a';$('phs').style.visibility='visible';[...$('phs').querySelectorAll('span')].forEach((e,i)=>e.className=i===G.ph?'on':i<G.ph?'past':'');$('t0').style.color=col(0);$('t1').style.color=col(1)}

/* ---------- 戦闘 ---------- */
async function attack(a,d,w,mel,o={}){const q=calc(a,d,w,mel,o),n0=d.n,S=scene={a,d,mel,dn:d.n,rows:[],fx:0,hit:0};chosen=null;
 const head=`<p>${nm(a)}の<em>${w.name}</em></p>`;say(head+(q.av?'<p><em>車に特効!</em></p>':'')+(o.duck?'<small>相手はつぶれてふんばっている</small>':''));if(mel)sfx.step();else{sfx.shot();if(Math.random()<.35)voice(a.s,'shoot')}S.fx=20;await wait(650);
 const roll=async(n,need,label)=>{const v=Array.from({length:n},d6);S.rows.push({v,need,roll:FAST?0:12});sfx.dice();say(head+label);await wait(520);return v};
 const f=(l,t,n,k)=>`<p>${l} ${n}+ : ${t}個 → <em>${k}</em></p>`;let log='';
 let h=await roll(q.at,q.h,'<p>ヒットロール…</p>');
 if(o.rr){log+='<small>よく見る!</small>';const R=S.rows[0];R.v=h=h.map(v=>v>=q.h?v:d6());R.roll=12;sfx.dice();say(head+log);await wait(520)}
 let hits=h.filter(v=>v>=q.h).length+(w.sus?h.filter(v=>v===6).length:0);log+=f('ヒット',q.at,q.h,hits+'命中');say(head+log);await wait(450);
 let dead=0,dm=0;
 if(hits){const wv=await roll(hits,q.wn,log+'<p>ウーンズロール…</p>'),wo=wv.filter(v=>v>=q.wn).length;log+=f('ウーンズ',hits,q.wn,wo+'貫通');say(head+log);await wait(450);
  if(wo){const sv=await roll(wo,q.sv,log+'<p>セーブロール…</p>'),fail=sv.filter(v=>v<q.sv).length;log+=q.sv>6?'<p>セーブ不可</p>':f('セーブ',wo,q.sv,fail+'失敗');
   for(let i=0;i<fail&&d.n>0;i++){dm+=Math.min(q.D,d.hp);dead+=hurt(d,q.D)}
   if(fail){sfx.hit();S.hit=14;S.dmg=dm}}}
 S.dn=d.n;const wiped=d.n<1;const kp=G.st[a.s]===1?5:2;if(wiped){voice(a.s,'win');voice(d.s,'down');G.vp[a.s]+=kp;note(a.s,`${T(d).name}をころばせた +${kp}点`);if(a.s===G.turn)G.kt.push(!!(T(d).veh||T(d).hero))}
 say(head+log+`<p>${dm?`${dm}ダメージ${dead&&T(d).n>1?`、${dead}体ころんだ`:''}`:'ダメージなし'}${wiped?` <em>${T(d).name}はみんなころんだ! +${kp}点</em>`:''}</p>`);$('msg').scrollTop=999;
 await wait(wiped?2300:1500);scene=null;hud()}
const strat=(u,ph)=>G.cp[u.s]>0&&!u.shock&&u.st!==G.round+'-'+G.turn+'-'+ph;
const spend=async(u,ph,k)=>{G.cp[u.s]--;u.st=G.round+'-'+G.turn+'-'+ph;hud();cur=null;note(u.s,`${T(u).name}が「${STRN[k]}」`);if(!FAST){sfx.ok();sfx.shot()}await show({k:'cut',a:G.army[u.s],n:T(u).sp,h:STRN[k]},`<p>${nm(u)}に作戦 <em>${STRN[k]}</em></p>`,1300)};
async function engage(a,d,mel){/* 攻撃前の作戦確認 */const w=mel?T(a).m:T(a).g,ph=G.ph,o={};
 if(!G.cpu[a.s]){const q=calc(a,d,w,mel),it=['攻撃する','やめる'];if(strat(a,ph))it.push('よく見る(1CP)');
  cur={x:d.x,y:d.y};const r=await menu(`<p>${nm(a)} → ${nm(d)}</p><small>${w.name}: ${q.at}回 ヒット${q.h}+ ウーンズ${q.wn}+ 相手セーブ${q.sv>6?'なし':q.sv+'+'}${!mel&&covered(d)?'<br><span style="color:#8cf0c0">物かげの相手: 当たりにくい(ヒットが1悪い)</span>':''}${q.av?'<br><em>車に特効!</em>':''}<br>予想ダメージ 約${exp(a,d,w,mel).toFixed(1)} / 残り${hpAll(d)}</small>`,it);cur=null;
  if(r===1||r<0)return false;if(r===2){await spend(a,ph,0);o.rr=1}}
 else{cur={x:d.x,y:d.y};await tell(`<p>${nm(a)}が${nm(d)}をねらう!</p>`,800);cur=null;if(strat(a,ph)&&exp(a,d,w,mel)>=2.5&&Math.random()<.6){await spend(a,ph,0);o.rr=1}}
 if(!mel&&strat(d,ph)&&!covered(d)&&!T(d).veh){const e=exp(a,d,w,mel);
  if(G.cpu[d.s]){if(e>=2.5&&G.cp[d.s]>1){await spend(d,ph,1);o.duck=1}}
  else if(e>=1.8){const r=await menu(`<p>${ARMY[G.army[d.s]].name}へ: ${nm(d)}が撃たれる!</p><small>予想ダメージ 約${e.toFixed(1)}。「ふんばる」で相手のヒットが1悪くなる</small>`,['そのまま','ふんばる(1CP)']);if(r===1){await spend(d,ph,1);o.duck=1}}}
 await attack(a,d,w,mel,o);return true}

/* ---------- 移動 ---------- */
async function walk(u,k,P){const path=[],had=G.obj.map(holder);let q=k;while(q!=null&&q!==K(u.x,u.y)){path.unshift(q);q=P.get(q)}
 if(!FAST){anim={u,x:u.x,y:u.y};for(const s of path){const X=s%16,Y=s>>4,x0=anim.x,y0=anim.y;sfx.step();for(let i=1;i<=4;i++){anim.x=x0+(X-x0)*i/4;anim.y=y0+(Y-y0)*i/4;await new Promise(r=>setTimeout(r,28))}}anim=null}
 u.x=k%16;u.y=k>>4;if(G.obj.some((o,i)=>had[i]!==u.s&&holder(o)===u.s))voice(u.s,'fire',1)}
async function retreatRisk(u){if(!u.shock)return;const v=Array.from({length:u.n},d6),b=v.filter(x=>x<3).length;for(let i=0;i<b;i++)hurt(u,1);
 if(u.n<1){G.vp[1-u.s]+=2;voice(u.s,'down')}hud();await tell(`<p>${nm(u)}はびっくりしたまま離脱。${b?`<em>${b}ダメージ</em>`:'無事だった'}${u.n<1?' みんなころんだ!':''}</p>`)}
async function sysMenu(end){for(;;){const r=await menu(`<p>${PH[G.ph]}フェイズ</p>`,['つづける',end||'フェイズを終える','戦況','あそびかた']);
  if(r===1)return true;if(r===2){openStat();return false}
  else{if(r===3)openHelp();return false}}}
/* o.st: はじめのカーソル / o.done: もう動かした部隊(選べるが、矢印は出さない) / o.end: フェイズを終える文。o.btn ならボタンでも出す */
async function pickUnit(list,hint,must,o={}){chosen=null;if(!list.length)return null;if(must&&list.length===1)return chosen=list[0];const all=[...list,...(o.done||[])],st=all.includes(o.st)?o.st:list[0];
 for(;;){glow=new Set(list.map(u=>K(u.x,u.y)));const r=await pick(new Set(all.map(u=>K(u.x,u.y))),st,p=>{const u=at(p.x,p.y);return u&&list.includes(u)?info(u):u&&all.includes(u)?`<p>${nm(u)}は、もう決めた</p><p><em>選ぶと、移動をやりなおせる</em></p>`:here(p)+`<p><em>${hint}</em></p>`},o.btn&&o.end);glow=null;
  if(r==='X')return null;if(r&&r!=='S'){chosen=at(r.x,r.y);voice(chosen.s,'select',1);return chosen}if(must)continue;if(await sysMenu(o.end))return null}}

/* ---------- 人間のフェイズ ---------- */
/* done: 決めた部隊 → もとの場所(やりなおし用。びっくりしたまま離脱した部隊は、ダイスを振ったので null) */
async function hMove(p){const done=new Map(),run=new Map();let st;for(;;){const rest=alive(p).filter(u=>!done.has(u.id)),redo=alive(p).filter(u=>done.get(u.id));
  if(!rest.length){chosen=null;if(!redo.length||await menu('<p>みんな決めた</p>',['移動を終える','やりなおす'],{one:1})===0)return}
  const u=await pickUnit(rest.length?rest:redo,rest.length?'動かす部隊を選ぶ':'やりなおす部隊を選ぶ',false,{st:rest.includes(st)?st:rest[0],done:rest.length?redo:[]});if(!u){if(rest.length)return;continue}st=u;
  if(done.has(u.id)){const o=done.get(u.id),b=at(o.x,o.y);if(b&&b!==u){await tell(`<p>もとの場所に${nm(b)}がいて、もどせない</p>`);continue}
   if(rest.length&&await menu(`<p>${nm(u)}の移動をやりなおす?</p>`,['やりなおす','このまま'],{one:1})!==0)continue;Object.assign(u,o);done.delete(u.id);hud()}
  const from={x:u.x,y:u.y,adv:0,fb:0,still:0},stay=()=>{u.still=1;done.set(u.id,from)};
  for(;;){const en=engaged(u),t=T(u),dice=run.get(u.id),r=await menu(info(u),en?['とどまる','離脱する']:['移動する',dice?`全力移動(+${dice}")`:'全力移動(+D6)','動かない']);if(r<0)break;
   if(en&&r===0||r===2){stay();break}
   let b=t.M;const adv=!en&&r===1;if(adv){let d=dice;if(!d){d=d6()+(G.twist===6?2:0);run.set(u.id,d);sfx.dice()}b+=d;await tell(`<p>全力移動! ${t.M}" + ${d} = <em>${b}"</em></p><small>このターンは射撃も突撃もできない。Bでもどれる(出目はそのまま)</small>`,1200)}
   const R=reach(u,b),S=new Set(R.D.keys());if(en)S.delete(K(u.x,u.y));if(!S.size){await tell('<p>逃げ道がない!</p>');stay();break}
   let q;for(;;){hl={set:S,col:'#3cbcfc',cov:!t.veh};q=await pick(S,u,p=>here(p)+'<p><em>行き先を選ぶ(Bでもどる)</em></p>'+(t.veh?'<small>車は物かげの得なし</small>':'<small>盾のマス=物かげ。撃たれにくい</small>'));hl=null;
    if(!q||q==='S'||K(q.x,q.y)!==K(u.x,u.y))break;if(await menu('<p>ここは、いまいる場所</p>',['行き先を選びなおす','動かない'],{one:1})===1){q=0;break}}
   if(q===0){stay();break}if(!q||q==='S')continue;
   const risk=en&&u.shock;if(adv)u.adv=1;if(en)u.fb=1;await walk(u,K(q.x,q.y),R.P);u.still=0;done.set(u.id,risk?null:from);if(en)await retreatRisk(u);break}}}
async function hTarget(L,hint,sh){hl={set:new Set(L.map(u=>K(u.x,u.y))),col:'#ff4020',sh};const q=await pick(hl.set,L[0],p=>here(p)+`<p><em>${hint}</em></p>`);hl=null;return q&&q!=='S'?at(q.x,q.y):null}
async function hShoot(p){let st;for(;;){const u=await pickUnit(alive(p).filter(u=>targets(u).length),'撃つ部隊を選ぶ',false,{st});if(!u)return;st=u;const t=await hTarget(targets(u),'標的を選ぶ。数字は、当たる目',u);if(t&&await engage(u,t,false)){u.shot=1;if(over())return}}}
const canCharge=u=>!u.adv&&!u.fb&&!u.tried&&!engaged(u)&&foes(u).some(e=>dist(u,e)<=14);
function chargeOpts(u,n){const R=reach(u,n,true),m=new Map();for(const [k,d] of R.D){if(!d)continue;for(const e of foes(u))if(adj({x:k%16,y:k>>4},e)){const b=m.get(e);if(!b||d<b.d)m.set(e,{k,d})}}return{m,P:R.P}}
const chRoll=()=>{const a=d6(),b=d6();sfx.dice();return{a,b,n:a+b+(G.twist===2?1:0)}};
async function charge(u,pickT){u.tried=1;let r=chRoll();const line=()=>`<p>${nm(u)}の突撃ロール: ${r.a}+${r.b}${G.twist===2?'+1':''} = <em>${r.n}"</em></p>`;await tell(line(),900);
 let o=chargeOpts(u,r.n);
 if(!o.m.size&&strat(u,3)){let y;if(G.cpu[u.s])y=G.cp[u.s]>1;else y=(await menu(line()+'<p>どの相手にも届かない</p>',['あきらめる','もういっぺん(1CP)']))===1;
  if(y){await spend(u,3,2);r=chRoll();await tell(line(),900);o=chargeOpts(u,r.n)}}
 if(!o.m.size){voice(u.s,'far');return tell(line()+'<p>突撃失敗…</p>',900)}
 let t;while(!(t=await pickT([...o.m.keys()]))){if(G.cpu[u.s]||await menu(line(),['相手を選びなおす','突撃しない'],{one:1})===1)return}voice(u.s,'charge');await walk(u,o.m.get(t).k,o.P);u.chg=1;sfx.hit();await tell(`<p>${nm(u)}が${nm(t)}に<em>突撃!</em></p>`,900)}
async function hCharge(p){let st;for(;;){const u=await pickUnit(alive(p).filter(canCharge),'突撃する部隊を選ぶ',false,{st,end:'突撃しないで進む',btn:1});if(!u)return;st=u;
  const r=await menu(info(u),['2D6を振って突撃','突撃しない','もどる']);if(r===1){u.tried=1;continue}if(r!==0)continue;await charge(u,L=>hTarget(L,'突撃の相手を選ぶ(Bでやめる)'))}}

/* ---------- CPU ---------- */
const val=(a,d,mel)=>{const w=mel?T(a).m:T(a).g,e=exp(a,d,w,mel),h=hpAll(d);return e/h*1.4+(e>=h*.9?.7:0)+(e/12)};
function aiScore(u,k,adv){const p={x:k%16,y:k>>4},t=T(u);let s=Math.random()*.25,b=-99;
 for(const o of G.obj){const mine=alive(u.s).some(v=>v!==u&&inObj(o,v)&&!v.shock),w=objV(u.s,o)*(mine?.35:1)*(t.OC>1?1:.55),d=inObj(o,p)?0:dist(p,{x:o[0]+.5,y:o[1]+.5});b=Math.max(b,(d?w*.8:w*1.35)-d*.38)}s+=b;for(const i of G.hand[u.s])if(CARD[i].at?.(u.s,p))s+=1.5;
 const x=u.x,y=u.y,still=u.still;u.x=p.x;u.y=p.y;u.still=x===p.x&&y===p.y;if(!adv){let m=0;for(const e of foes(u))if(canHit(u,e))m=Math.max(m,val(u,e,false));s+=m*(t.mel?1.5:4)}
 const near=Math.min(...foes(u).map(e=>dist(p,e)));if(t.mel)s-=near*.3;else if(near<7)s-=1.2;if(covered(u))s+=.8;u.x=x;u.y=y;u.still=still;return s}
function aiBest(u,b,adv){const R=reach(u,b);let k=K(u.x,u.y),m=-1e9;for(const q of R.D.keys()){const s=aiScore(u,q,adv);if(s>m){m=s;k=q}}return{k,m,P:R.P}}
async function aiMove(p){for(const u of alive(p).sort((a,b)=>T(b).OC*b.n-T(a).OC*a.n)){cur={x:u.x,y:u.y};voice(p,'select',1);
  if(engaged(u)){const e=foes(u).find(e=>adj(u,e));if(T(u).mel||T(u).veh||u.shock||val(e,u,true)<.5){u.still=1;continue}const B=aiBest(u,T(u).M);if(B.k===K(u.x,u.y)){u.still=1;continue}cur=null;u.fb=1;await tell(`<p>${nm(u)}は離脱した</p>`,500);await walk(u,B.k,B.P);continue}
  const B=aiBest(u,T(u).M),A=aiBest(u,T(u).M+3,true);let C=B;
  if(A.m>B.m+1.6){const d=d6()+(G.twist===6?2:0);u.adv=1;C=aiBest(u,T(u).M+d,true);say(`<p>${nm(u)}は全力移動! (+${d}")</p>`)}else say(`<p>${nm(u)}が動く</p>`);
  await wait(320);cur=null;if(C.k===K(u.x,u.y))u.still=u.adv?0:1;else await walk(u,C.k,C.P);await wait(120)}cur=null}
const best=(L,f)=>L.reduce((a,b)=>f(b)>f(a)?b:a);
async function aiShoot(p){for(;;){const L=alive(p).filter(u=>targets(u).length);if(!L.length)return;const u=best(L,u=>Math.max(...targets(u).map(e=>val(u,e,false))));const t=best(targets(u),e=>val(u,e,false));u.shot=1;await engage(u,t,false);if(over())return}}
const chVal=(u,e)=>val(u,e,true)-val(e,u,true)*.55+(G.obj.some(o=>inObj(o,e))?.35:0)-(T(u).mel?0:.5);
async function aiCharge(p){for(const u of alive(p)){if(!canCharge(u))continue;const o=chargeOpts(u,8);if(![...o.m.keys()].some(e=>chVal(u,e)>.1))continue;cur={x:u.x,y:u.y};await wait(300);cur=null;
  await charge(u,async L=>{const t=best(L,e=>chVal(u,e));return chVal(u,t)>-.1?t:null})}}

/* ---------- ターン ---------- */
const over=()=>!alive(0).length||!alive(1).length;
async function fight(p){for(const first of [true,false]){let s=p;for(;;){const L=q=>alive(q).filter(u=>!u.fought&&engaged(u)&&(!first||u.chg));let l=L(s);if(!l.length){s=1-s;l=L(s);if(!l.length)break}
   let u;const near=u=>foes(u).filter(e=>adj(u,e));
   if(G.cpu[s])u=best(l,u=>Math.max(...near(u).map(e=>val(u,e,true))));else{if(l.length>1)await tell(`<p>${ARMY[G.army[s]].name}の白兵。戦う部隊を選ぶ</p>`,800);u=await pickUnit(l,'白兵する部隊を選ぶ',true)}
   const N=near(u);let ok=false;while(!ok){const t=G.cpu[s]?best(N,e=>val(u,e,true)):N.length>1?await hTarget(N,'白兵の相手を選ぶ'):N[0];if(!t)continue;ok=await engage(u,t,true);if(!ok&&N.length<2)ok=true}
   u.fought=1;if(over())return;s=1-s}}}
async function score(p){let v=0;for(const o of G.obj)if(holder(o)===p)v+=objV(p,o);v=Math.min(15,v);G.vp[p]+=v;hud();if(v)note(p,`火の得点 +${v}点`);await tell(`<p>${ARMY[G.army[p]].name}の火の得点: <em>+${v}点</em></p>`,1500)}
async function deal(p){const H=G.hand[p],D=G.deck[p],n0=H.length;while(H.length<2){if(!D.length)D.push(...shuffle().filter(i=>!H.includes(i)));H.push(D.shift())}
 if(FAST)return;const F={k:'deal',a:G.army[p],c:[...H],nw:H.map((_,i)=>i>=n0),ok:H.map(i=>CARD[i].ok(p)),t:0};sfx.dice();
 if(G.cpu[p])await show(F,`<p>${ARMY[G.army[p]].name}の${cards(p).slice(3)}`,2300);else{fx=F;await menu(cards(p),['はじめる'],{one:1,must:1,top:1});fx=null}}
async function cash(p){const H=G.hand[p],got=H.filter(i=>CARD[i].ok(p));if(got.length){const v=got.reduce((a,i)=>a+CARD[i].v,0);G.vp[p]+=v;G.hand[p]=H.filter(i=>!got.includes(i));hud();got.forEach(i=>note(p,`任務「${CARD[i].name}」+${CARD[i].v}点`));if(!FAST){sfx.hit();sfx.ok()}await show({k:'win',a:G.army[p],c:got},`<p>${ARMY[G.army[p]].name} 任務達成!</p><p>${got.map(i=>`<em>${CARD[i].name}</em> +${CARD[i].v}点`).join('<br>')}</p>`,2300)}
 const L=G.hand[p];if(!L.length||over()||G.round===(G.R||5))return;let k;
 if(G.cpu[p])k=Math.random()<.45?rnd(L.length):-1;else k=(await menu('<p>残ったカードを1枚捨てて1CPを得る?</p>',['すべて残す',...L.map(i=>CARD[i].name+'を捨てる')],{one:1}))-1;
 if(k>=0){const id=L.splice(k,1)[0];G.cp[p]++;hud();await show({k:'drop',a:G.army[p],c:[id]},`<p><em>${CARD[id].name}</em>を捨てて1CPを得た</p>`,1000)}}
async function turn(p){G.turn=p;save();G.kt=[];G.own=G.obj.map(holder);for(const u of G.units)Object.assign(u,{adv:0,fb:0,still:0,shot:0,chg:0,tried:0,fought:0});
 const second=G.ti===1,cpu=G.cpu[p];hud(0);const pass=!G.cpu[0]&&!G.cpu[1];
 await show({k:'turn',a:G.army[p],h:`第${G.round}ラウンド`,s:ARMY[G.army[p]].short+'のターン'},`<p>第${G.round}ラウンド</p><p><em>${ARMY[G.army[p]].name}</em>のターン${pass?`<br><small>${p+1}Pに交代</small>`:''}</p>`,1700);
 G.cp[0]++;G.cp[1]++;if(G.twist===5)G.cp[p]++;hud();await deal(p);
 for(const u of alive(p)){const t=T(u),half=t.n>1?u.n*2<t.n:u.hp*2<t.W;if(!half&&!u.shock)continue;cur={x:u.x,y:u.y};
  if(!u.shock&&strat(u,0)){let y;if(cpu)y=G.obj.some(o=>inObj(o,u))&&G.cp[p]>1;else y=(await menu(`<p>${nm(u)}は半数割れ。びっくりテスト(2D6で${t.Ld}以上)</p>`,['ふつうに振る','へっちゃら(1CP)']))===1;
   if(y){await spend(u,0,3);await tell(`<p>${nm(u)}は、へっちゃらだった!</p>`,1000);continue}}
  const bl=alive(p).some(v=>T(v).bell&&dist(u,v)<=6)?1:0,a=d6(),b=d6(),n=a+b-(G.twist===3?1:0)+bl,was=u.shock;u.shock=n>=t.Ld?0:1;sfx.dice();if(u.shock&&!was)voice(p,'shock');await tell(`<p>${nm(u)}のびっくりテスト: ${a}+${b}${G.twist===3?'-1':''}${bl?'+1(鐘)':''} = ${n} (${t.Ld}以上)</p><p><em>${u.shock?(was?'まだびっくりしている':'びっくりした! OCが0に'):(was?'立ち直った!':'成功')}</em></p>`,1700)}
 cur=null;if(G.round>1&&!(G.round===(G.R||5)&&second))await score(p);
 const run=async(i,h,a,has)=>{if(over())return;hud(i);if(has&&!alive(p).some(has))return;await show({k:'phase',a:G.army[p],h:PH[i]+'フェイズ'},`<p><em>${PH[i]}フェイズ</em></p><small>${PHT[i]}</small>`,850);await(cpu?a:h)(p)};
 await run(1,hMove,aiMove);await run(2,hShoot,aiShoot,u=>targets(u).length);await run(3,hCharge,aiCharge,canCharge);
 if(!over()&&alive().some(engaged)){hud(4);await show({k:'phase',a:G.army[p],h:'白兵フェイズ'},`<p><em>白兵フェイズ</em></p><small>${PHT[4]}</small>`,850);await fight(p)}
 await cash(p);if(!over()&&G.round===(G.R||5)&&second)await score(p)}
async function battle(){title=false;hush();vSaid={};$('logo').hidden=true;tune=1;step=0;makeBg();hud();
 while(G.round<=(G.R||5)&&!over()){if(G.ti===0)await midEvent();while(G.ti<2&&!over()){await turn(G.ti?1-G.first:G.first);G.ti++}G.ti=0;G.round++}
 store(null);G.round=Math.min(G.R||5,G.round);hud();const a=[0,1].map(s=>alive(s).length),w=!a[0]?1:!a[1]?0:G.vp[0]>G.vp[1]?0:G.vp[1]>G.vp[0]?1:-1;G.win=w;if(FAST)return w;
 tune=0;hush();if(w>=0){voice(w,'vict');voice(1-w,'lose')}await menu(`<p>おしまい ${G.vp[0]} 対 ${G.vp[1]}</p><p><em>${w<0?'引き分け':ARMY[G.army[w]].name+'の勝ち!'}</em></p><p>${w<0?'火はもえている。もういっぺん、やる。':['勝った。なんの勝ちかは、だれも知らない。','ぴーは、じゃまができて満足した。'][G.army[w]]}</p>`,[G.camp!=null?'つづき':'タイトルへ'],{one:1,must:1});hush();return w}

/* ---------- 図鑑と編成 ---------- */
const wl=(w,m)=>`<em>${w.name}</em><br>${wstat(w,m,w.R)}`;
async function gallery(a,k=0,solo){$('logo').hidden=true;for(let i=0;;){gal={a,k};const t=ARMY[a].u[k],L=LORE[a][k],C=$('card');C.hidden=false;C.scrollTop=0;
  C.innerHTML=`<p style="color:${HUE[a]}">${t.name}</p><p>${L[0]} ${t.n}体 ${COST[a][k]}点</p><table><tr><th>M<th>T<th>Sv<th>W<th>Ld<th>OC<tr><td>${t.M}<td>${t.T}<td>${t.Sv}+<td>${t.W}<td>${t.Ld}+<td>${t.OC}</table><p>${wl(t.g)}</p><p>${wl(t.m,1)}</p>${t.inv?`<p>特殊セーブ ${t.inv}+</p>`:''}`;
  $('t0').style.color=HUE[a];$('t0').textContent=ARMY[a].name;$('t1').textContent='';$('tm').textContent=(k+1)+'/'+ARMY[a].u.length;$('tm').style.color='#fff';
  i=await menu(`<p>${L[1]}</p><p style="color:#ffd98a">${SAY[a][k]}</p>`,solo?['もどる']:['つぎの部隊','まえの部隊','軍勢を替える','じどうで見る','もどる'],{i:Math.max(0,i),one:solo,top:1});
  if(solo||i<0||i===4){gal=null;C.hidden=true;return}if(i===3){C.hidden=true;await demo();$('logo').hidden=true}else if(i===2){a=1-a;k=0}else k=(k+(i?-1:1)+ARMY[a].u.length)%ARMY[a].u.length}}
const RK='bogi-gassen-roster-1';let mine=[null,null];
try{const v=JSON.parse(localStorage.getItem(RK));if(Array.isArray(v))mine=[0,1].map(a=>Array.isArray(v[a])&&v[a].every(k=>ARMY[a].u[k])&&!legal(a,v[a])?v[a]:null)}catch(e){}
async function editRoster(a,from){$('logo').hidden=true;let L=[...(from||mine[a]||PRE[a][0][1])],i=1;const U=ARMY[a].u;
 for(;;){par={a,L};$('t0').style.color=$('t1').style.color=HUE[a];$('t0').textContent=ARMY[a].short;$('tm').textContent=pts(a,L)+'/'+LIM+'点';$('tm').style.color='#fff';$('t1').textContent=L.length+'/'+MAXU+'部隊';
  const cnt=k=>L.filter(x=>x===k).length,q=await menu(`<p>部隊を選んで増減する</p>`,['この編成を保存',...U.map((t,k)=>`${t.name} ${COST[a][k]}点${cnt(k)?' ×'+cnt(k):''}`),'全部外す','保存せずにもどる'],{one:1,i,must:1});i=q;
  if(q===0){const e=legal(a,L);if(e){await tell(`<p>まだはじめられない</p><p><em>${e}</em></p>`,1800);continue}mine[a]=order(a,L);try{localStorage.setItem(RK,JSON.stringify(mine))}catch(e){}par=null;return mine[a]}
  if(q===U.length+1){L=[];i=1;continue}if(q===U.length+2){par=null;return null}
  const k=q-1,w=await menu(`<p><em>${U[k].name}</em> ${LORE[a][k][0]} ${U[k].n}体 ${COST[a][k]}点</p><p>編成中 ${cnt(k)}/${capOf(a,k)}</p>`,['加える','外す','くわしく見る','もどる'],{i:cnt(k)>=capOf(a,k)?1:0});
  if(w===0){const e=cnt(k)>=capOf(a,k)?`この部隊は${capOf(a,k)}つまで`:L.length>=MAXU?'7部隊まで':pts(a,L)+COST[a][k]>LIM?`あと${LIM-pts(a,L)}点しかない`:'';if(e){sfx.no();await tell(`<p><em>${e}</em></p>`,1300)}else L.push(k)}
  else if(w===1){const j=L.indexOf(k);if(j>=0)L.splice(j,1)}else if(w===2){await gallery(a,k,true)}}}
/* ---------- 世界の記録 ---------- */
const WORLD=[
 ['あらすじ','title','偶然と手違いが積み重なり、時空連続体の泡として投下された超現実爆弾は、事象の蓋然性を攪乱する。'],
 ['あらすじ','b2','やがて世界は静まり、人が遠くに去ったあとの時代。自助努力と交雑した民芸品や玩具達が、囁いたり、徘徊したりする物語。',[['daruma',60,240],['denden',128,262],['inu',196,250],['tora',352,268,1],['hato',412,246,1],['kobosi',462,276,1]]],
 ['ぼぎ合戦','b0','ぼぎだぢは、人間たちがやっていたことを、習慣でまねている。はっきりした敵がいるわけではない。',[['ki',150,270],['pi',362,270,1]]],
 ['きーの一行','b1','きーは、ひとつだけ記憶している言葉を探しながら、徘徊している。ついてくるぼぎも、いる。',[['tori',110,232],['crew',210,250],['tetsubin',398,250,1],['ki',262,292],['kikori',330,300],['chirin',446,300]]],
 ['呪いの野犬','b0','フリーウェイにのさばる、荒くれぼぎだぢのチーム名。きーの邪魔をしたいぴーが、まざっている。',[['ponpon',390,222,1],['kokeshi',160,226,1],['akabeko',280,290,1],['pi',430,300,1]]],
 ['ドラム缶の火','b2','木の葉をもやす。火のそばにいた方が、えらい。ころんだぼぎは、あとで起きる。',null,1]];
async function world(){$('logo').hidden=true;for(let i=0;;){const w=WORLD[i],e=i===WORLD.length-1;page={bg:w[1],u:w[3],fire:w[4]};$('tm').textContent=w[0];$('tm').style.color='#ffe08a';$('t0').textContent='';$('t1').textContent=(i+1)+'/'+WORLD.length;$('t1').style.color='#fff';
 const q=await menu(`<p>${w[2]}</p>`,e?['おわる','まえへ']:['つづき','まえへ','とじる'],{top:1});if(q===1)i=Math.max(0,i-1);else if(q!==0||e){page=null;return}else i++}}
/* ---------- 戦況ボード ---------- */
const proj=p=>Math.min(15,G.obj.reduce((t,o)=>t+(holder(o)===p?objV(p,o):0),0));
const icon=(n,z=30)=>`<i class="ic" style="width:${z}px;height:${z}px;background-size:${z*COLS.length}px ${z*3}px;background-position:${-COLS.indexOf(n)*z}px 0"></i>`;
function openStat(){if(!G||title||gal||par||page)return;const me=G.cpu[0]?1:G.cpu[1]?0:G.turn,A=[0,1].map(s=>ARMY[G.army[s]]),v=G.vp,tot=v[0]+v[1],w=tot?Math.max(12,Math.min(88,v[0]/tot*100)):50;
 const side=s=>`<div>${G.units.filter(u=>u.s===s).map(u=>{const t=T(u),m=t.n*t.W,h=u.n>0?hpAll(u):0;return `<div class="un${h?'':' dead'}">${icon(t.sp)}<span><b>${t.name}</b><u><s style="width:${h/m*100}%;background:${h/m>.5?TINT[G.army[s]]:'#ffb040'}"></s></u><small>${h?(t.n>1?`${u.n}/${t.n}体`:`傷${u.hp}/${t.W}`)+(u.shock?' <em>びっくり</em>':'')+(engaged(u)?' 交戦中':''):'みんなころんだ'}</small></span></div>`}).join('')}</div>`;
 const mp=[];G.map.forEach((r,y)=>r.forEach((t,x)=>{if(t==='#')mp.push(`<i style="left:${x*6.25}%;top:${y*10}%;background:#8c84a0"></i>`)}));G.obj.forEach(o=>{const h=holder(o);mp.push(`<i class="fo" style="left:${o[0]*6.25}%;top:${o[1]*10}%;border-color:${h<0?'#e8d8c0':TINT[G.army[h]]}"></i>`)});alive().forEach(u=>mp.push(`<i class="pt" style="left:${u.x*6.25+1}%;top:${u.y*10+1.5}%;background:${HUE[G.army[u.s]]}"></i>`));
 $('stat').innerHTML=`<div class="vs"><b style="color:${col(0)}">${v[0]}</b><span>${A[0].short} 対 ${A[1].short}<br>第${G.round}/${G.R||5}ラウンド</span><b style="color:${col(1)}">${v[1]}</b></div>
 <div class="tug"><s style="width:${w}%;background:${TINT[G.army[0]]}"></s><s style="flex:1;background:${TINT[G.army[1]]}"></s></div>
 <div class="two"><div class="mp">${mp.join('')}</div><div class="fc"><p>いまの支配での火の得点</p>${[0,1].map(s=>`<p style="color:${col(s)}">${A[s].short} <b>+${proj(s)}</b> <small>${ST[G.st[s]].name} / ${G.cp[s]}CP</small></p>`).join('')}<p><small>${MIS[G.mis].name}・${TW[G.twist].name}<br>${TW[G.twist].t}</small></p></div></div>
 <h3>${A[me].short}の任務カード</h3>${G.hand[me].map(i=>{const ok=CARD[i].ok(me);return `<p class="cd${ok?' ok':''}"><b>${CARD[i].name}</b> ${CARD[i].v}点 ${ok?'<em>達成中</em>':''}<br><small>${CARD[i].t}</small></p>`}).join('')||'<p><small>手札なし</small></p>'}
 <h3>部隊</h3><div class="two">${side(0)}${side(1)}</div>
 <h3>できごと</h3>${(G.log||[]).map(([s,t])=>`<p style="color:${col(s)}"><small style="color:inherit">${t}</small></p>`).join('')||'<p><small>まだ何も起きていない</small></p>'}<button id="sl">あそびかたを見る</button> <button id="sx">とじる</button>`;
 $('stat').hidden=false;$('stat').scrollTop=0;$('sx').onclick=()=>$('stat').hidden=true;$('sl').onclick=()=>{$('stat').hidden=true;openHelp()}}
$('sb').onclick=openStat;

/* ---------- 部隊紹介デモ ---------- */
const SAY=[['カン、カン。','しゃべらない。怒ると、湯気がふき出す。','グレートアトラクターに、けん引されている。','「ちゃん…」「ほうとう…」','マンゴーの実を食べに、南極へ行く。','自分の大きさに、執着している。','きこりに、執着している。','押し付けて、指さす。'],
 ['囁いたり、徘徊したりしている。','中にも、いる。','「もってきた　ぽんぽんカー　もってきた」','きーの邪魔をすることに、執着している。','かごの中は、木の葉。','走らずに、いられない。','「11」']];
const refD=(t,w)=>{const q=wneed(w.S,4),sv=Math.min(7,4+w.AP);return t.n*w.A*((7-w.H)/6+(w.sus?1/6:0))*(7-q)/6*(sv-1)/6*Math.min(2,w.D)};
const BAR=[['移動',t=>t.M,t=>t.M+'"'],['装甲',t=>t.T/9+(7-t.Sv)/5,t=>`T${t.T} ${t.Sv}+`],['体力',t=>t.n*t.W,t=>t.n>1?`${t.W}×${t.n}体`:t.W],['射撃',t=>refD(t,t.g),t=>t.g.R+'"'],['白兵',t=>refD(t,t.m),t=>'S'+t.m.S],['支配',t=>t.n*t.OC,t=>t.n*t.OC]];
const BMAX=BAR.map(b=>Math.max(...ARMY.flatMap(a=>a.u.map(b[1]))));
const hold=ms=>new Promise(r=>{const e=v=>{clearTimeout(t);H=null;cv.onclick=null;r(v)},t=setTimeout(()=>e(''),ms);H=k=>{if(k==='A'||k==='R')e('A');else if(k==='B'||k==='S')e('B')};cv.onclick=()=>{press('');e('A')}});
async function demo(){$('logo').hidden=true;const C=$('card'),done=()=>{gal=null;C.hidden=true;$('msg').setAttribute('aria-live','polite')};$('msg').setAttribute('aria-live','off');
 const DL=[...Array(16).keys()].map(i=>[i%2,i>>1]).filter(([a,k])=>ARMY[a].u[k]);for(let i=0;i<DL.length;i++){const [a,k]=DL[i],t=ARMY[a].u[k];C.hidden=true;gal={a,k,demo:1,t:0,say:[LORE[a][k][1],SAY[a][k]]};$('t0').style.color=HUE[a];$('t0').textContent=ARMY[a].name;$('tm').textContent='部隊紹介';$('tm').style.color='#ffe08a';$('t1').textContent=(i+1)+'/'+DL.length;$('t1').style.color='#fff';
  say('<p id="d0"></p><p id="d1" style="color:#ffd98a"></p><small>A つぎへ / B タイトルへ</small>');sfx.ok();let r=await hold(3300);if(r==='B')return done();
  if(!r){C.innerHTML=`<p style="color:${HUE[a]}">${t.name}</p><p>${LORE[a][k][0]} ${COST[a][k]}点</p>${BAR.map((b,j)=>`<div class="st"><span>${b[0]}</span><u><s style="width:${Math.max(6,b[1](t)/BMAX[j]*100)}%;background:${TINT[a]};animation-delay:${j*.12}s"></s></u><span>${b[2](t)}</span></div>`).join('')}<p style="margin-top:5px">射 <em>${t.g.name}</em><br>白 <em>${t.m.name}</em></p>`;C.scrollTop=0;C.hidden=false;r=await hold(8200);if(r==='B')return done()}}
 done()}

async function pickRoster(a,who){for(;;){const it=PRE[a].map(x=>`${x[0]} (${pts(a,x[1])}点)`);it.push(mine[a]?`マイロスター (${pts(a,mine[a])}点)`:'自分で編成する');if(mine[a])it.push('マイロスターを編集');
  const q=await menu(`<p>${who}Pのロスター: ${ARMY[a].name}</p>`,it,{one:1});if(q<0)return null;if(q<3)return PRE[a][q][1];if(q===3&&mine[a])return mine[a];const e=await editRoster(a);title=true;if(e)return e}}

/* ---------- キャンペーン「ものがたり」 ----------
   場面: b=背景 u=[絵,x,y,左向き,どこから(x),絵の大きさ] f=[ドラム缶x,y](火) s=[x,y](湯気) w=話し手 t=文 night/snow/bomber/flash=演出 */
const X1=[232,262],SC=(b,t,u,o)=>({b,t,u,...o});
const OPEN=[
 SC('title','凍った湖。ドラム缶で、木の葉がもえている。',[],{f:X1}),
 SC('title','鉄瓶が、火にあたっている。中の水は、まだ冷たい。',[['tetsubin',310,284,1]],{f:X1}),
 SC('title','きーも、火にあたっている。湯気を、待っている。',[['tetsubin',310,284,1],['ki',160,288,0,-60]],{f:X1}),
 SC('title','「ほうとう……」',[['tetsubin',310,284,1],['ki',160,288]],{f:X1,w:'きー'}),
 SC('title','「もってきた　ぽんぽんカー　もってきた」',[['tetsubin',310,284,1],['ki',160,288],['ponpon',420,246,1,660],['fueler',452,306,1,640]],{f:X1,w:'燃料はこび'}),
 SC('title','ぴーが、来た。',[['ki',140,288],['tetsubin',60,300],['ponpon',420,246,1],['fueler',470,306,1],['pi',310,290,1,600]],{f:X1}),
 SC('title','火が、なくなった。',[['ki',160,288],['tetsubin',80,302],['ponpon',800,246,0,420],['pi',820,290,0,310],['fueler',840,306,0,470]]),
 SC('title','きーは、歩きだした。鉄瓶も、歩きだした。',[['ki',640,288,0,160],['tetsubin',560,302,0,80]])];
const ACTS=[
{t:'第一幕',n:'凍った湖',g:2,mis:3,tw:0,st:[0,0],dep:1,R:3,P:[0,1,3],E:[0,4,3],mid:{2:{v:[
  SC('title','きこりが、走ってきた。理由は、ない。',[['ki',150,288],['kikori',420,300,0,-80]])],join:[0,4]}},
 win:[SC('title','ぴーたちは、ころんで、起きて、行ってしまった。',[['ki',150,288],['pi',700,290,0,330],['daruma',740,306,0,380],['fueler',760,300,0,430]])],
 lose:[SC('title','きーは、ころんだ。それから、起きた。ぴーたちは、もう、いない。',[['ki',170,288],['tetsubin',90,302]])]},
{t:'第二幕',n:'旧国道',g:3,mis:0,tw:0,st:[0,2],dep:0,R:4,P:[0,0,1,3,4],E:[0,4,2],pre:[
  SC('title','火の粉が、ひとつだけ残っていた。鉄瓶をのせるには、小さい。',[['tetsubin',300,290,1],['ki',190,288]]),
  SC('b0','道が、続いている。だれも、通らない。',[['ki',250,270,0,-60],['tetsubin',150,284,0,-160]]),
  SC('b0','きこりは、先に行ってしまった。',[['kikori',680,262,0,-60],['ki',210,284]]),
  SC('b0','風が、ちりん、と鳴った。',[['ki',210,284]])],mid:{2:{v:[
  SC('b0','ちりんが、追いついた。きこりは、逃げた。',[['chirin',250,262,0,-60],['kikori',700,284,0,340]])],join:[0,6]},
  3:{v:[SC('b0','ゴールの方から、歓声が聞こえた気がした。',[['kokeshi',250,258,1,700]]),SC('b0','こけしは、もっと走りたくなった。',[['kokeshi',250,258,1]])],join:[1,6]}},
 win:[SC('b0','ゴールの線を、きーがこえた。だれも、見ていなかった。',[['ki',420,284,0,60]])],
 lose:[SC('b0','ぽんぽんカーは、速かった。きーは、道のはしで見ていた。',[['ki',110,290],['ponpon',900,250,0,-120]])]},
{t:'第三幕',n:'朝の飛行場',g:0,mis:1,tw:0,st:[0,2],dep:0,R:4,P:[0,0,2,3,6],E:[0,0,4,2,6],pre:[
  SC('b0','夜。ぽんぽんカーの火が、小さくなる。',[['ponpon',330,246,1],['kokeshi',140,264]],{night:1}),
  SC('b0','ぴーが、木の葉をくべている。じょうずではない。',[['ponpon',330,246,1],['pi',210,276]],{night:1}),
  SC('b0','遠くで、カン、カン、と音がする。',[['ki',180,284]],{night:1}),
  SC('b3','朝の飛行場。地上ぼぎクルーが、今日も整備している。',[['crew',150,250],['crew2',230,270],['crew3',320,254,1],['tori',420,290,1,700]])],mid:{2:{v:[
  SC('b3','ぼぎボマーが、飛んでいった。',[['crew',110,286],['crew2',170,298]],{bomber:1}),
  SC('b3','遠くで、光った。音は、あとから来た。',[['crew',110,286],['crew2',170,298],['ki',250,296]],{flash:1})],tw:3,note:'全軍、このあとびっくりテスト-1'},
  3:{v:[SC('b3','ききこりが、ぜんぶ撮っていた。',[['kikikori',200,280,0,-80]]),SC('b3','ごろんが、車を指さした。',[['kikikori',150,280],['goron',260,286,0,-60],['ponpon',430,246,1]]),SC('b3','ぴーが、画面に入ってきた。',[['kikikori',150,280],['pi',330,284,1,640]])],join:[0,5],join2:[1,3],join3:[0,7]}},
 win:[SC('b3','「カン、カン。」',[['crew',180,280],['crew2',250,290],['ki',360,292,1]],{w:'地上ぼぎクルー'})],
 lose:[SC('b3','だれが勝ったのか、クルーに聞いた。カン、カン、とだけ言った。',[['crew',180,280],['crew2',250,290],['ki',360,292,1]])]},
{t:'第四幕',n:'夕方の空き地',g:1,mis:4,tw:0,st:[0,1],dep:0,R:5,P:[0,1,3,4,6,7],E:[0,1,5,3,4],pre:[
  SC('b3','木の葉が、足りなくなってきた。',[['fueler',300,276,1],['ponpon',430,244,1]]),
  SC('b2','夕方の空き地に、木の葉がすこし、落ちていた。',[['inu',330,262,1],['tora',390,276,1]]),
  SC('b2','きーは、一枚、ひろった。',[['ki',220,284,0,-60]]),
  SC('b2','「ちゃん……」',[['ki',220,284]],{w:'きー'}),
  SC('b2','マトリョーシカが、こっちを見ている。中のも、見ている。',[['ki',140,284],['matryo',330,262,1],['mat2',390,280,1],['mat4',440,292,1]])],mid:{3:{v:[
  SC('b2','火が、ひとつ消えた。',[['ki',150,284],['pi',380,286,1]],{dying:[232,262]})],out:1,note:'火がひとつ減った'},
  4:{v:[SC('b2','マトリョーシカの中から、また出てきた。',[['matryo',300,270,1],['mat4',250,292,1,300],['mat2',390,282,1,300]])],join:[1,1]}},
 win:[SC('b2','だるまは、ころんでも起きる。虎も、起きた。みんな、起きた。',[['daruma',180,270],['tora',250,284],['kobosi',320,272,1],['matryo',390,284,1]])],
 lose:[SC('b2','きーたちは、ころんでいた。空が、暗くなった。起きた。',[['ki',170,284],['crew',90,290],['chirin',240,270]],{night:1})]},
{t:'終幕',n:'はじめの火',g:2,mis:2,tw:0,st:[0,0],dep:0,R:5,P:[0,1,2,3,4,6,7],E:[0,0,1,2,3,5,4],pre:[
  SC('b2','木の葉は、あと、ひとかご。',[['fueler',256,280,1]],{night:1}),
  SC('b2','「もってきた……」',[['fueler',256,280,1]],{night:1,w:'燃料はこび'}),
  SC('b1','ぴーは、帰っていった。',[['pi',700,262,0,60]],{night:1}),
  SC('title','着いたのは、はじめの、凍った湖だった。',[['pi',340,290,1]],{f:X1,night:1}),
  SC('title','きーも、着いた。',[['pi',340,290,1],['ki',130,288,0,-60],['tetsubin',60,302,0,-140]],{f:X1,night:1})],mid:{3:{v:[
  SC('title','雪が、ふってきた。火が、よく見える。',[['ki',120,290],['pi',370,290,1]],{f:X1,night:1,snow:1})],cp:1,note:'両軍に+1CP'},
  5:{v:[SC('title','鉄瓶が、鳴りはじめた。',[['tetsubin',268,207]],{f:X1,night:1,snow:1,s:[303,158]})]}},
 win:[SC('title','きーの一行が、勝った。',[['ki',130,290],['crew',60,302],['kikori',196,304]],{f:X1,night:1,snow:1})],
 lose:[SC('title','ぴーと呪いの野犬が、勝った。',[['pi',340,290,1],['daruma',400,304,1],['ponpon',430,250,1]],{f:X1,night:1,snow:1})]}];
const FIN=[
 SC('title','だれも、よろこばなかった。湯が、わいたからだ。',[['tetsubin',268,207]],{f:X1,night:1,snow:1,s:[303,158]}),
 SC('title','みんな、火のそばに来た。ころんだぼぎも、起きて来た。',[['tetsubin',268,207],['ki',150,290,0,-60],['crew',88,280,0,-120],['kikori',60,308,0,-160],['chirin',118,252,0,-90],['pi',330,290,1,620],['daruma',400,300,1,680],['matryo',440,276,1,700],['inu',474,306,1,740]],{f:X1,night:1,snow:1,s:[303,158]}),
 SC('title','「ほうとう……」',[['tetsubin',268,207],['ki',150,290],['crew',88,280],['kikori',60,308],['chirin',118,252],['pi',330,290,1],['daruma',400,300,1],['matryo',440,276,1],['inu',474,306,1]],{f:X1,night:1,snow:1,s:[303,158],w:'きー'}),
 SC('title','ぴーは、となりに来て、じゃまをしている。',[['tetsubin',268,207],['ki',120,290],['pi',190,292,1,330],['crew',50,276],['chirin',84,246],['daruma',340,300,1],['matryo',400,276,1],['inu',450,306,1]],{f:X1,night:1,snow:1,s:[303,158]}),
 SC('title','火が消えるまで、みんなで、いた。',[['tetsubin',310,290,1],['ki',120,290],['pi',190,292,1],['crew',50,276],['chirin',84,246],['daruma',370,304,1],['matryo',420,278,1],['inu',464,306,1]],{dying:X1,night:1}),
 SC('title','なんの合戦だったかは、だれも、おぼえていない。',[['ki',150,290],['pi',224,292,1]],{})];
const GIFT=[['木の葉ひとかご','毎回 +1CP ではじまる',()=>{}],['ベアリングの油','全員の移動+2"',b=>b.forEach(t=>t.M+=2)],['漆','きーとちりんの傷+2',b=>b.forEach(t=>{if(t.hero)t.W+=2})],['予備のナット','クルーのナット投げが連撃',b=>b[0].g.sus=1],['あたらしい帽子','クルーが1体ふえる',b=>b[0].n++],['よくみがいた鉄','鉄瓶の体当たり+1回',b=>b[1].m.A++]];
const giftArmy=L=>{const b=JSON.parse(JSON.stringify(ARMY[0].u));L.forEach(i=>GIFT[i][2](b));return b};
const CK='bogi-gassen-camp-1';let camp=null;try{camp=JSON.parse(localStorage.getItem(CK));if(!ACTS[camp?.ch])camp=null}catch(e){}
const saveCamp=()=>{if(FAST)return;try{camp?localStorage.setItem(CK,JSON.stringify(camp)):localStorage.removeItem(CK)}catch(e){}};
/* 話を一枚ずつ。Aで送る(文の途中なら全部出す)、Bで飛ばす */
async function story(L,label){if(FAST||!L?.length)return;$('logo').hidden=true;$('phs').style.visibility='hidden';$('t0').textContent='';$('t1').textContent='';$('tm').textContent=label||'';$('tm').style.color='#fff';$('msg').setAttribute('aria-live','off');
 for(const s of L){page={...s,story:1,p:0};if(s.flash)setTimeout(()=>sfx.hit(),1100);if(s.w==='燃料はこび'||s.w==='きー')sfx.mv();
  say(`${s.w?`<p><small>${s.w}</small></p>`:''}<p id="st"></p><p id="sn" style="text-align:right;color:#ffd98a"></p>`);let n=0;const a=[...s.t];
  const iv=setInterval(()=>{if(n<a.length){n++;$('st').textContent=s.t.slice(0,a.slice(0,n).join('').length)}else if($('sn'))$('sn').textContent='▼'},55);
  let k;for(;;){k=await hold(120000);if(k==='A'&&n<a.length){n=a.length;$('st').textContent=s.t;continue}break}clearInterval(iv);if(k==='B')break}
 page=null;$('msg').setAttribute('aria-live','polite');if(G&&!title)hud()}
const bare=()=>{$('phs').style.visibility='hidden';$('t0').textContent=$('t1').textContent=$('tm').textContent=''};
async function act(S){if(FAST)return;bare();page={card:[S.t,S.n],story:1,p:0};say('');$('tm').textContent='';sfx.ok();await wait(2600);page=null}
/* 途中のできごと */
function join(s,k,quiet){const t=G.bt&&s===0?G.bt[k]:ARMY[G.army[s]].u[k];for(let d=0;d<5;d++)for(const y of [4,5,3,6,2,7,1,8,0,9]){const x=s?15-d:d,q={x,y,s};if(cell(x,y)==='#'||at(x,y)||foes(q).some(e=>adj(q,e)))continue;
  const u={id:s*20+40+G.units.length,s,k,n:t.n,hp:t.W,x,y,shock:0};G.units.push(u);note(s,`${t.name}が来た`);return u}}
async function midEvent(){const S=G.camp!=null&&ACTS[G.camp],m=S&&S.mid[G.round];if(!m||(G.ev??=[]).includes(G.round))return;G.ev.push(G.round);await story(m.v,`${S.t} ${S.n}`);
 const ms=[];for(const j of [m.join,m.join2,m.join3])if(j){const u=join(...j);if(u){ms.push(`${nm(u)}が加わった`);cur={x:u.x,y:u.y}}}
 if(m.tw!=null)G.twist=m.tw;if(m.cp){G.cp[0]++;G.cp[1]++}
 if(m.out&&G.obj.length>2){const i=G.obj.findIndex(o=>o[0]===7&&o[1]<4),o=G.obj.splice(i<0?0:i,1)[0];for(let q=0;q<4;q++)G.map[o[1]+(q>>1)][o[0]+q%2]='.';makeBg()}
 if(m.note)ms.push(m.note);hud();if(ms.length)await tell(ms.map(x=>`<p>${x}</p>`).join(''),2200);cur=null}
function campSetup(c,gifts,cpu=[false,true]){const S=ACTS[c];setup([0,1],cpu,S.mis,S.tw,S.st,S.dep,[S.P,S.E]);G.g=S.g;G.R=S.R;G.camp=c;G.ev=[];G.obj=G.obj.map(o=>[...o]);G.first=c%2;
 if(gifts.length){G.bt=giftArmy(gifts);for(const u of G.units)if(u.s===0){u.n=G.bt[u.k].n;u.hp=G.bt[u.k].W}if(gifts.includes(0))G.cp[0]=1}}
async function faces(S){for(const [a,L,h] of [[0,S.P,'きーの一行'],[1,S.E,'ぴーと呪いの野犬']]){par={a,L,plain:1,bg:['b3','b2','b1','b0'][S.g]};$('t0').textContent='';$('t1').textContent='';$('tm').textContent=h;$('tm').style.color=HUE[a];await menu(a?`<p>相手の顔ぶれ</p><small>${order(a,L).map(k=>ARMY[a].u[k].name).join('、')}</small>`:`<p>${S.t}「${S.n}」 ${S.R}ラウンド</p><small>${order(a,L).map(k=>ARMY[a].u[k].name).join('、')}</small>`,[a?'はじめる':'つぎへ'],{one:1,must:1})}par=null}
async function campaign(resume){for(;camp.ch<ACTS.length;){const S=ACTS[camp.ch];
  if(!camp.st){tune=2;step=0;if(!resume)G=null;title=false;await story(camp.ch?S.pre:OPEN,camp.ch?'幕間':'開幕');camp.st=1;saveCamp()}
  if(camp.st===1){if(!resume){await act(S);await faces(S);campSetup(camp.ch,camp.gifts)}resume=false;camp.res=await battle();camp.st=2;saveCamp()}
  resume=false;tune=2;step=0;title=false;const w=camp.res===0;await story(w?S.win:S.lose,`${S.t} ${S.n}`);page={bg:'title'};$('tm').textContent='幕間';
  if(!w&&await menu(`<p>${camp.res<0?'引き分けだった。':'ころんだ。'}</p><small>負けても、話は続く</small>`,['つぎへ行く','もういっぺん'],{must:1})===1){page=null;camp.st=1;saveCamp();continue}
  if(w)camp.wins++;
  if(w&&camp.ch<ACTS.length-1){const L=GIFT.map((_,i)=>i).filter(i=>!camp.gifts.includes(i)).sort(()=>Math.random()-.5).slice(0,3),i=await menu('<p>道で、ひとつひろった。次の幕から効く。</p>',L.map(i=>`${GIFT[i][0]}: ${GIFT[i][1]}`),{one:1,must:1});camp.gifts.push(L[i])}
  page=null;camp.ch++;camp.st=0;saveCamp()}
 await story(FIN,'終幕');bare();const n=camp.wins;camp=null;saveCamp();page={card:['おわり','ぼぎ合戦'],story:1,p:0};await wait(1200);await menu(`<p>五つの合戦のうち、きーの一行が勝ったのは${n}回。</p><small>だれも、数えていなかった</small>`,['タイトルへ'],{one:1,must:1});page=null}

/* ---------- カード一覧 ---------- */
const HINT=['足の速い、きこりや燃料はこびが向く。','弱った部隊か、数の少ない部隊をねらう。','車には、ごろんがよく効く。','まんなかに火があるミッションなら、火の点も一緒にねらえる。','主力兵を、二手にわける。','一部隊だけ、残せばよい。','ななめにひろがると、早い。','ころばずに残れば、白兵で勝てなくてもよい。','相手が一部隊で守っている火が、ねらい目。','当たらなくてもよい。'];
const STRT=[['攻撃の前に選べる。','外れたヒットのダイスを、ぜんぶ振り直す。ダイスの多い攻撃ほど得。','crew'],['相手に撃たれて、痛手になりそうな時に選べる。','物かげと同じになり、撃つ側のヒットが1悪くなる。もう物かげにいる部隊と、[車]には使えない。','ki'],['突撃で、だれにも届かなかった時に選べる。','2D6を振り直す。','kokeshi'],['半数を割った部隊の、びっくりテストの前に選べる。','振らずに成功する。火の上の部隊に使うと、得点を守れる。','chirin']];
/* 右の図: 条件のマスを盤の縮図で見せる */
function miniMap(i,x,y){const z=12,F=[[3,1],[7,4],[11,7]];px(c,'#0c0818',x-3,y-3,16*z+6,10*z+6);px(c,'#c8d8d4',x,y,16*z,10*z);const on=(a,b)=>i===0?a>11:i===3?mid({x:a,y:b}):i===6?!(a>7&&b>4):false;
 for(let b=0;b<10;b++)for(let a=0;a<16;a++){if(on(a,b))px(c,i===6?['#6cc89c','#58b0c0','#d8b050'][(a>7?1:0)+(b>4?2:0)]:'#3cb884',x+a*z,y+b*z,z,z);px(c,'rgba(30,40,50,.18)',x+a*z,y+b*z,z,1);px(c,'rgba(30,40,50,.18)',x+a*z,y+b*z,1,z)}
 F.forEach(([a,b],k)=>{const hot=i===4?k<2:i===5?k===0:i===8?k===2:false;px(c,hot?'#e8b830':i===8&&k===2?TINT[1]:'#8c8488',x+a*z,y+b*z,z*2,z*2);px(c,'#e06020',x+a*z+7,y+b*z+7,10,10)});
 const dot=(a,b,q=0)=>{c.fillStyle='#140a20';c.beginPath();c.arc(x+a*z+6,y+b*z+6,7,0,7);c.fill();c.fillStyle=TINT[q];c.beginPath();c.arc(x+a*z+6,y+b*z+6,5,0,7);c.fill()};
 ({0:[[13,4]],3:[[6,4]],4:[[3,1],[7,5]],5:[[4,2]],6:[[2,2],[12,2],[3,7]],8:[[11,8]]}[i]||[]).forEach(d=>dot(...d));if(i===8)dot(13,7,1)}
function drawCardView(){const v=page.view;back(v<10?'b1':'b0');px(c,'rgba(16,8,30,.66)',0,0,512,320);c.save();c.translate(128,34+Math.sin(fr*.06)*3);c.scale(1.3,1.3);
 if(v<10)cardFace(v);else{const S=STRT[v-10];c.fillStyle='#160822';c.beginPath();c.roundRect(-73,-3,146,196,12);c.fill();c.fillStyle='#d8b050';c.beginPath();c.roundRect(-70,0,140,190,10);c.fill();c.fillStyle='#38302c';c.beginPath();c.roundRect(-65,5,130,180,6);c.fill();c.textAlign='center';c.fillStyle='#fff';c.font=MIN.replace('{}',20);c.fillText(STRN[v-10],0,30);c.save();c.beginPath();c.rect(-60,40,120,104);c.clip();c.drawImage(IMG.b2,196,70,120,104,-60,40,120,104);big(S[2],2,0,136,false);c.restore();c.fillStyle='#ffe08a';c.font=MIN.replace('{}',22);c.fillText('1CP',0,172)}c.restore();
 if(v<10&&[0,3,4,5,6,8].includes(v))miniMap(v,284,92);else if(v===2){big('ponpon',(fr>>4)&1,386,150,true);big('pi',(fr>>4)&1,386,216,true)}else if(v===7)big('kokeshi',(fr>>3)&1,340+(fr*3)%90,190,false);else if(v===9)['crew','tori','kikikori'].forEach((n,i)=>big(n,(fr>>4)%3===i?2:0,[330,410,350][i],[130,196,262][i],false));else if(v===1){big('daruma',0,350,190,true);big('inu',0,420,196,true)}else if(v>=10)big(STRT[v-10][2],(fr>>4)&1,384,210,false)}
async function cardView(v=0){$('logo').hidden=true;bare();for(let i=0;;){page={view:v};$('tm').textContent=(v<10?'任務カード ':'作戦 ')+(v<10?v+1+'/10':v-9+'/4');$('tm').style.color='#ffe08a';
  const h=v<10?`<p><em>${CARD[v].name}</em> ${CARD[v].v}点</p><p>${CARD[v].t}</p><small>${HINT[v]}</small>`:`<p><em>${STRN[v-10]}</em> 1CP</p><p>${STRT[v-10][0]}</p><small>${STRT[v-10][1]}</small>`;
  i=await menu(h,['つぎ','まえ',v<10?'作戦を見る':'任務を見る','もどる'],{i:Math.max(0,i),top:1});if(i<0||i===3){page=null;return}v=i===2?(v<10?10:0):(v+(i===1?-1:1)+14)%14}}
/* 文字の一覧。戦いの途中でも、START か「戦況」から読める */
function fillLists(){const row=(n,t,x='')=>`<p class="cd"><b>${n}</b> ${x}<br><small>${t}</small></p>`,R=L=>L.map(a=>row(...a)).join('');
 const S=[['勝ちと得点',R([['勝ち','ラウンドが終わった時、点の多い方。相手がみんなころんでも勝ち'],['火の点','2ラウンド目から、自分の指揮フェイズに、支配している火の分だけ入る(1回15点まで)。後攻の最後だけは、ターンの終わりに入る'],['ころばした点','相手の部隊を、最後の1体までころばすと入る'],['任務カードの点','ターンの終わりに、条件を満たしていれば入る']])+'<h3>方針: 火の点と、ころばした点の配分</h3>'+R(ST.map(t=>[t.name,t.t]))],
 ['ターンの流れ',R([['1 指揮','両軍に1CP。手札が2枚になるまで任務カードを引く。半数を割った部隊は、2D6でびっくりテスト(Ld以上で成功)。失敗すると、成功するまでOCが0になり、作戦も使えない'],['2 移動','Mインチまで動く。全力移動は+D6インチだが、そのターンは射撃も突撃もできない。相手と隣り合っていたら、とどまるか離脱。離脱したターンも、射撃と突撃はできない。もう動かした部隊も、フェイズを終えるまでは、選びなおすとやりなおせる(全力移動の出目はそのまま)。びっくり中に離脱すると、1体ごとに1/3で1ダメージ'],['3 射撃','射程の中で、かべに隠れていない相手を撃つ。相手と隣り合う部隊は撃てない([車]は、ヒットが1悪くなるが撃てる)。味方と隣り合う相手も撃てない。指揮官は、12インチより遠くからは撃てない'],['4 突撃','2D6インチ走って、届いた相手にぶつかる。相手は、振ったあとに選ぶ。突撃しなくてもよい'],['5 白兵','隣り合う部隊どうしが戦う。突撃した部隊が先。残りは、手番の側から交互に'],['ターンの終わり','残った任務カードを1枚だけ捨てて、1CPにできる']])],
 ['盤のマス',R([['ふつうの地面','1マス2インチ。ななめは3インチ'],['かべ(木、土管、つんだタイヤ)','通れない。向こうも撃てない。燃料はこびだけは、飛びこえて動ける'],['物かげ(緑の点線)','1マスずつ。いる部隊には盾の印がつき、射撃で、撃つ側のヒットが1悪くなる。[車]には効かない'],['火(4マス)','まわりの部隊のOC(体数×OC)を足して、多い方が支配する。4マスとも物かげ']])],
 ['任務カード',R(CARD.map(k=>[k.name,k.t,k.v+'点']))],
 ['作戦(1CP)','<p><small>同じ部隊には、1フェイズに1回。CPは、指揮フェイズごとに1ふえる。後攻は1CP多くはじまる</small></p>'+R(STRN.map((n,i)=>[n,STRT[i][0]+STRT[i][1]]))],
 ['ダイスと数字',R([['3+','1個のダイスで、3以上が出れば成功'],['1 ヒット','当たるか。武器の目(3+など)以上'],['2 ウーンズ','効くか。攻撃のSが相手のTの2倍で2+、上なら3+、同じで4+、下なら5+、半分以下で6+'],['3 セーブ','相手が防ぐか。Sv以上で防ぐ。APの分だけ悪くなる。「特」は、APで悪くならないセーブ'],['ダメージ','防げなかった1発ごとにD。Wの分だけ受けると、1体ころぶ。あまりは、次の1体に移らない'],['部隊の数字','M移動 T耐久 Svセーブ W1体の傷 Ld落ち着き OC支配力']])+'<h3>武器の特性</h3>'+R(TAGS.map(t=>[t[1],t[2]]))],
 ['対戦の準備','<h3>ロスター</h3>'+R([['点数と数','500点、7部隊まで。主力兵と指揮官は、1部隊以上'],['同じ部隊','名前のあるぼぎと車は1つ、主力兵は3つ、ほかは2つまで'],['保存','軍勢ごとに1つ、この端末に']])+'<h3>戦場: 毎回、どれか一つになる</h3>'+R(TW.map(t=>[t.name,t.t]))],
 ['操作',R([['十字キー、A、B','選ぶ、決める、戻る。画面に直接さわってもよい'],['戦況','いまの得点、火、部隊、手札'],['START','フェイズを終える、あそびかた'],['SELECT','とめる、やめる、音'],['キーボード','矢印、Z(A)、X(B)、Enter(START)、Shift(SELECT)']])]];
 $('lists').innerHTML=S.map(([h,b],i)=>`<h2 id="hs${i}">${h}</h2>${b}`).join('');$('toc').innerHTML=S.map(([h],i)=>`<button data-h="${i}">${h}</button>`).join('');
 $('toc').querySelectorAll('button').forEach(b=>b.onclick=()=>$('hs'+b.dataset.h).scrollIntoView({block:'start'}))}
fillLists();
const openHelp=()=>{$('help').hidden=false;$('help').scrollTop=0};

/* ---------- チュートリアル ---------- */
let rig=[];const TK='bogi-gassen-tutorial-1';let tutDone=false;try{tutDone=!!localStorage.getItem(TK)}catch(e){}
async function tutorial(){const QUIT={};const T1=async(h,o='つぎへ')=>{const r=await menu(h,[o,'やめる'],{one:1,top:1});if(r!==0){const q=await menu('<p>チュートリアルをやめる?</p>',['つづける','やめる'],{one:1});if(q===1)throw QUIT;return T1(h,o)}};
 const F=(x,y,s,k)=>{const t=ARMY[s].u[k],u={id:x*16+y,s,k,n:t.n,hp:t.W,x,y,shock:0};G.units.push(u);return u};
 const at1=(u,h)=>{cur=u?{x:u.x,y:u.y}:null;return T1(h)};
 const choose=async(u,hint)=>{let r;do{r=await pickUnit([u],hint)}while(!r)};
 const aim=async(L,hint,u)=>{let t;do{t=await hTarget(L,hint,u)}while(!t);return t};
 const shoot=async(u,L,hint)=>{let ok=false;while(!ok)ok=await engage(u,await aim(L,hint,u),false);u.shot=1};
 try{setup([0,1],[false,true],0,0,[0,0],0);G.g=2;G.units=[];G.first=0;G.turn=0;G.round=2;G.cp=[1,0];G.kt=[];G.own=[-1];G.obj=[[7,4,5]];G.map=Array.from({length:10},()=>[...'................']);for(const [x,y] of [[7,4],[8,4],[7,5],[8,5]])G.map[y][x]='o';for(const [x,y] of [[11,2],[5,2],[4,8]])G.map[y][x]='r';for(const [x,y] of [[10,7],[11,7],[11,8],[3,1]])G.map[y][x]='#';
  G.hand=[[3],[]];G.deck=[[2,0,1],[0,1]];const crew=F(4,4,0,0),ki=F(7,7,0,3),goron=F(4,6,0,7),toys=F(11,4,1,0),toys2=F(11,2,1,0),mat=F(13,8,1,1),car=F(13,6,1,2);
  title=false;$('logo').hidden=true;tune=1;step=0;makeBg();hud(0);
  await T1('<p><em>チュートリアル</em></p><p>1ターンを、いっしょにやってみる。5分くらい。</p><small>左の黄色い輪がきーの一行、右のピンクの輪が相手</small>','はじめる');
  cur={x:7,y:4};await T1('<p>これが<em>火</em>。そばの4マスに多く集まった方が、支配する。支配した火は、点になる。</p><small>点が多い方が勝ち</small>');cur=null;
  await T1('<p>ターンは5つのフェイズで進む。<em>指揮 → 移動 → 射撃 → 突撃 → 白兵</em></p><small>今どこかは、上の帯に出る</small>');
  await T1('<p>まず<em>指揮</em>。任務カードを、手札が2枚になるまで引く。</p>','引く');await deal(0);
  await T1(`<p>「まんなか」は、盤の中央にいれば4点。「大物ころばし」は、指揮官か車をころばせば7点。</p><small>手札は、右上の「戦況」でいつでも見られる</small>`);
  hud(1);await T1('<p><em>移動</em>フェイズ。地上ぼぎクルーを、火のそばへ動かす。</p><small>マスにさわるか、十字キーで選んでA</small>','やってみる');
  await choose(crew,'地上ぼぎクルーを選ぶ');{const R=reach(crew,6),S=new Set([...R.D.keys()].filter(k=>G.map[k>>4][k%16]==='o'));hl={set:S,col:'#3cbcfc',cov:1};let q;do{q=await pick(S,{x:7,y:4},p=>here(p)+'<p><em>火のそばのマスを選ぶ</em></p>')}while(!q||q==='S');hl=null;await walk(crew,K(q.x,q.y),R.P);chosen=null}
  await at1(crew,'<p>火を支配した。それに、頭の上に<em>盾</em>の印がついた。<span style="color:#8cf0c0">物かげ</span>にいる印。</p>');
  hl={set:new Set(),col:'#fff',cov:1};await at1(null,'<p>物かげは、<em>盾のマス</em>だけ。緑の点線の1マスずつと、火のそばの4マス。</p><small>そこにいると、撃つ側のヒットが1悪くなる。3+が4+に。セーブは変わらない</small>');
  await at1({x:11,y:7},'<p>木は、物かげではなく<em>かべ</em>。通れないし、向こうを撃てない。</p><small>土管や、つんだタイヤも同じ</small>');hl=null;cur=null;
  hud(2);await T1('<p><em>射撃</em>フェイズ。相手の頭の上に、当たる目が出る。</p><p><em>3+</em>は3以上で当たり。盾つきの<span style="color:#8cf0c0">4+</span>は、物かげで当たりにくい。</p>','撃つ');
  await choose(crew,'地上ぼぎクルーを選ぶ');await shoot(crew,[toys,toys2].filter(e=>canHit(crew,e)),'どちらかを撃つ。3+の方が当たりやすい');
  await at1(mat,`<p>奥のマトリョーシカは、ねらえなかった。${canHit(crew,mat)?'':'木が、射線を止めているから。'}</p><small>攻撃は、ヒット → ウーンズ → セーブの順。防げなかった分がダメージ</small>`);
  await at1(car,'<p>これは<em>[車]</em>。硬いけれど、物かげの得はない。</p><p>車には<em>ごろん</em>。「車特効」で、よく効く。</p>');cur=null;
  await choose(goron,'ごろんを選ぶ');await shoot(goron,[car],'ぽんぽんカーを撃つ');
  await T1('<p>攻撃の前に「<em>よく見る</em>」が出ていた。これが<em>作戦</em>。1CPで、外れを振り直す。</p><small>CPは、指揮フェイズごとに1ふえる</small>');
  hud(3);await T1('<p><em>突撃</em>フェイズ。2D6を振って、出た目の分だけ走り、ぶつかる。</p><small>練習なので、ここの出目は4と4に決めてある</small>','突撃する');
  await choose(ki,'きーを選ぶ');rig=[4,4];ki.tried=0;await charge(ki,async L=>L.includes(toys)?aim([toys],'民芸品たちにぶつかる'):L[0]);rig=[];
  hud(4);if(engaged(ki)){await T1('<p><em>白兵</em>フェイズ。隣り合った部隊どうしが戦う。突撃した方が先。</p><small>白兵には、物かげが効かない。相手も、やり返してくる</small>','戦う');await fight(0)}
  await T1('<p>ターンの終わり。条件を満たした任務カードが、点になる。</p><small>残ったカードは、1枚だけ捨てて1CPにできる</small>','点を見る');await cash(0);
  await T1('<p>火の点は、次の自分の<em>指揮</em>フェイズに入る。それまで、火を守る。</p>','次のターンへ');hud(0);await score(0);
  await T1('<p>部隊が半分より減ると、<em>びっくりテスト</em>。失敗すると、火を支配できなくなる。</p><small>作戦「へっちゃら」なら、かならず成功</small>');
  await T1('<p>これで、ひととおり。決まりは<em>START</em>の「あそびかた」、いまの様子は<em>戦況</em>で見られる。</p>','おわる');
  tutDone=true;try{localStorage.setItem(TK,'1')}catch(e){}
 }catch(e){if(e!==QUIT)throw e}finally{rig=[];cur=hl=glow=scene=fx=anim=null;G=null;title=true;tune=0}}

/* ---------- 保存と開始 ---------- */
let saved=null;const KEY='bogi-gassen-save-1';
function store(v){saved=v;if(FAST)return;try{v?localStorage.setItem(KEY,v):localStorage.removeItem(KEY)}catch(e){}}
const save=()=>store(JSON.stringify(G));
function setup(army,cpu,mis,twist,st=[0,0],dep=0,ros=[PRE[army[0]][0][1],PRE[army[1]][0][1]]){const m=MAPS[rnd(3)],full=[...m,...m.slice().reverse().map(r=>[...r].reverse().join(''))].map(r=>[...r]);
 G={army,cpu,mis,twist,g:rnd(4),obj:MIS[mis].o,map:full,round:1,ti:0,turn:0,ph:0,first:rnd(2),cp:[0,0],vp:[0,0],units:[],st,dep,hand:[[],[]],deck:[shuffle(),shuffle()],kt:[],own:[]};
 for(const o of G.obj)for(let i=0;i<4;i++)full[o[1]+(i>>1)][o[0]+i%2]='o';
 G.cp[1-G.first]=1;for(const s of [0,1])order(army[s],ros[s]).map((k,i)=>[k,...DEP[dep].p[i]]).forEach(([k,x,y],i)=>{const t=ARMY[army[s]].u[k];G.units.push({id:s*9+i,s,k,n:t.n,hp:t.W,x:s?15-x:x,y:s?9-y:y,shock:0})});
 for(const u of G.units)full[u.y][u.x]==='#'&&(full[u.y][u.x]='.')}
async function main(){try{saved=saved||localStorage.getItem(KEY)}catch(e){}
 for(;;){title=true;scene=hl=glow=cur=null;tune=0;$('logo').hidden=false;$('t0').textContent='';$('t1').textContent='';$('tm').textContent='';
  gal=par=page=fx=null;$('phs').style.visibility='hidden';$('card').hidden=true;let vs=null;try{const v=JSON.parse(saved);if(v&&v.camp==null)vs=v}catch(e){}const it=['ものがたり','対戦','ロスター編成','しらべる'];if(!tutDone)it.unshift('チュートリアル');
  const q0=await menu('',it,{one:1,must:1,idle:matchMedia('(prefers-reduced-motion:reduce)').matches?0:15000}),r0=it[q0];let r=r0;
  if(r0==='しらべる'){const L=['あそびかた','チュートリアル','カード一覧','部隊図鑑','あらすじ'],q=await menu('',L,{one:1});if(q<0)continue;r=L[q]}
  if(r0==='対戦'){const L=['1人で遊ぶ(CPU戦)','2人で対戦'];if(vs)L.unshift('つづきから');const q=await menu('',L,{one:1});if(q<0)continue;r=L[q]}
  if(q0===-2){await demo();continue}
  if(r==='チュートリアル'){await tutorial();continue}
  if(r==='カード一覧'){await cardView();continue}
  if(r==='あそびかた'){openHelp();continue}
  if(r==='ものがたり'){let q=1;if(camp){q=await menu(`<p>ものがたり: ${ACTS[camp.ch].t}「${ACTS[camp.ch].n}」</p>`,['つづきから','はじめから'],{one:1});if(q<0)continue}else if(await menu('<p>全五幕。きーの一行で遊ぶ</p><small>勝つと、次の幕から効く物をひろう。負けても、話は続く。話は A で送り、B で飛ばす。自動で保存する</small>',['はじめる','もどる'],{one:1})!==0)continue;
   if(q===1)camp={ch:0,st:0,wins:0,gifts:[]};let g=null;if(q===0&&camp.st===1&&saved)try{const v=JSON.parse(saved);if(v.camp===camp.ch)g=v}catch(e){}if(g)G=g;saveCamp();await campaign(!!g);continue}
  if(r==='あらすじ'){await world();continue}
  if(r==='部隊図鑑'){await gallery(0);continue}
  if(r==='ロスター編成'){const a=await menu('<p>どちらの軍勢を編成する?</p>',ARMY.map(x=>x.name),{one:1});if(a>=0&&await editRoster(a))await tell('<p>ロスターを保存した。対戦前に「マイロスター」で選べる</p>',1800);continue}
  if(r==='つづきから'){try{G=JSON.parse(saved);G.st??=[0,0];G.dep??=0;G.log??=[];G.hand??=[[],[]];G.deck??=[shuffle(),shuffle()];G.kt??=[];G.own??=[]}catch(e){store(null);continue}if(G.camp!=null&&camp&&camp.ch===G.camp){camp.st=1;await campaign(true)}else await battle();continue}
  const a=await menu('<p>1Pの軍勢を選ぶ</p><small>きー:数は少ないが硬く、射撃が強い<br>ぴー:数と速さ、白兵で押す</small>',ARMY.map(x=>x.name),{one:1});if(a<0)continue;
  const two=r[0]==='2',ra=await pickRoster(a,1);if(!ra)continue;const r1=two?await pickRoster(1-a,2):PRE[1-a][rnd(3)][1];if(!r1)continue;$('logo').hidden=false;const sp=k=>menu(`<p>${k+1}Pの方針を選ぶ</p>`,ST.map(x=>`${x.name}: ${x.t}`),{one:1}),s0=await sp(0);if(s0<0)continue;const s1=two?await sp(1):rnd(3);if(s1<0)continue;
  const m=await menu('<p>ミッションを選ぶ</p>',['おまかせ',...MIS.map(m=>m.name)]);if(m<0)continue;
  setup([a,1-a],[false,r[0]==='1'],m?m-1:rnd(6),rnd(8),[s0,s1],rnd(3),[ra,r1]);title=false;$('logo').hidden=true;makeBg();hud();
  await menu(`<p>ミッション <em>${MIS[G.mis].name}</em> 配置 <em>${DEP[G.dep].name}</em></p><p>方針 ${[0,1].map(s=>ARMY[G.army[s]].short+'=<em>'+ST[G.st[s]].name+'</em>').join(' ')}</p><p>戦場 <em>${TW[G.twist].name}</em> : ${TW[G.twist].t}</p><p>先攻は <em>${ARMY[G.army[G.first]].name}</em></p>`,['はじめる'],{one:1,must:1});await battle()}}
{const h=null;h?.snapshot?.(()=>({saved}));const go=async d=>{if(d?.saved)saved=d.saved;say('<p>よみこみ中…</p>');await loadArt();requestAnimationFrame(loop);main();tellOut('ready')};h?.ready?h.ready(go):go(h?.data)}
