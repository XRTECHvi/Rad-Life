'use strict';
// Original dependency-free 3D geometry and educational synthetic projection engine.
const $=id=>document.getElementById(id), C=$('room'), G=C.getContext('2d'), F=$('film'), R=F.getContext('2d');
const V=(x=0,y=0,z=0)=>[x,y,z], add=(a,b)=>a.map((x,i)=>x+b[i]), sub=(a,b)=>a.map((x,i)=>x-b[i]), mul=(a,k)=>a.map(x=>x*k), dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0), cross=(a,b)=>V(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]), len=a=>Math.hypot(...a), unit=a=>mul(a,1/(len(a)||1)), rad=d=>d*Math.PI/180, clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), mix=(a,b,t)=>add(a,mul(sub(b,a),t));
const rx=(p,d)=>{let c=Math.cos(rad(d)),s=Math.sin(rad(d));return V(p[0],p[1]*c-p[2]*s,p[1]*s+p[2]*c)}, ry=(p,d)=>{let c=Math.cos(rad(d)),s=Math.sin(rad(d));return V(p[0]*c+p[2]*s,p[1],-p[0]*s+p[2]*c)}, rz=(p,d)=>{let c=Math.cos(rad(d)),s=Math.sin(rad(d));return V(p[0]*c-p[1]*s,p[0]*s+p[1]*c,p[2])};
const protocols={'Chest PA':{posture:'Upright',ori:'PA',arms:'Around Bucky',sid:72,fw:35,fh:43,center:1.33,kv:115,mas:3},'Chest lateral':{posture:'Upright',ori:'Left lateral',arms:'Above head',sid:72,fw:35,fh:43,center:1.33,kv:115,mas:6},'Hand PA':{posture:'Tabletop',ori:'PA',arms:'Table hand',sid:40,fw:18,fh:24,center:1.12,kv:55,mas:2},'Hand oblique':{posture:'Tabletop',ori:'RAO',arms:'Table hand',sid:40,fw:18,fh:24,center:1.12,kv:55,mas:2},'Wrist PA':{posture:'Tabletop',ori:'PA',arms:'Table hand',sid:40,fw:15,fh:18,center:1.12,kv:55,mas:2},'Wrist lateral':{posture:'Tabletop',ori:'Left lateral',arms:'Table hand',sid:40,fw:15,fh:18,center:1.12,kv:55,mas:2}};
// Game-only protocol targets; not a clinical technique chart.
Object.assign(protocols,{
 'Chest AP wheelchair':{posture:'Seated',ori:'AP',arms:'At sides',sid:48,fw:35,fh:43,center:1.33,kv:95,mas:6},
 'Mobile chest AP at bedside':{posture:'Supine',ori:'AP',arms:'At sides',sid:44,fw:35,fh:43,center:1.33,kv:95,mas:5},
 'Skull PA':{posture:'Upright',ori:'PA',arms:'At sides',sid:40,fw:24,fh:30,center:1.69,kv:75,mas:12,headPitch:0},
 'Skull Waters':{posture:'Upright',ori:'PA',arms:'At sides',sid:40,fw:24,fh:30,center:1.66,kv:75,mas:12,headPitch:-35},
 'Skull lateral':{posture:'Upright',ori:'Left lateral',arms:'At sides',sid:40,fw:24,fh:30,center:1.69,kv:75,mas:12,headPitch:0},
 'Abdomen AP supine':{posture:'Supine',ori:'AP',arms:'At sides',sid:40,fw:35,fh:43,center:1.04,kv:80,mas:15},
 'Abdomen AP upright':{posture:'Upright',ori:'AP',arms:'At sides',sid:40,fw:35,fh:43,center:1.13,kv:80,mas:15},
 'Hand lateral':{posture:'Tabletop',ori:'Left lateral',arms:'Table hand',sid:40,fw:18,fh:24,center:1.12,kv:55,mas:2},
 'Wrist oblique':{posture:'Tabletop',ori:'RAO',arms:'Table hand',sid:40,fw:15,fh:18,center:1.12,kv:55,mas:2}
});
const groups={Skull:['Skull PA','Skull Waters','Skull lateral'],Chest:['Chest PA','Chest lateral','Chest AP wheelchair'],Abdomen:['Abdomen AP supine','Abdomen AP upright'],Mobile:['Mobile chest AP at bedside'],Extremities:['Hand PA','Hand oblique','Hand lateral','Wrist PA','Wrist oblique','Wrist lateral']};
const mobileExam=()=>s.exam==='Mobile chest AP at bedside';
const handExam=()=>/^(Hand|Wrist)/.test(s.exam),tableHand=()=>s.posture==='Tabletop'||(s.posture==='Seated'&&handExam());
const defaults=()=>({exam:'Chest PA',...protocols['Chest PA'],rot:0,head:0,headPitch:0,viewOverride:null,detailCam:55,detailPitch:66,detailZoom:1,wrist:0,hand:0,foot:0,elbow:0,shoulder:0,knee:0,angle:0,lateral:0,dx:0,dy:0,dz:0,detX:0,detY:0,detZ:0,detRot:0,marker:'L',shield:'None',light:true,mode:'Practice',motion:0,habitus:1,condition:'Routine',identified:false,mobileOrder:false,mobileLine:false,mobileClear:false,zoom:1.12,cam:35,pitch:15,sound:localStorage.getItem('rad3d.sound')!=='off'});let s=defaults(), tab='Exam', faces=[], anatomy=[], overlays=[], parts=[], lastReport=null, pending=false, audio, detailAnchor=null;
const color=(hex,f)=>{let n=parseInt(hex.slice(1),16);return `rgb(${[n>>16,(n>>8)&255,n&255].map(x=>Math.round(clamp(x*f,0,255))).join(',')})`};
function poly(p,c){faces.push({p,c})}function box(c,sz,col,T=p=>p){parts.push({type:'box',c,size:sz,col,T});let [a,b,d]=sz.map(x=>x/2), pts=[[-a,-b,-d],[a,-b,-d],[a,b,-d],[-a,b,-d],[-a,-b,d],[a,-b,d],[a,b,d],[-a,b,d]].map(p=>T(add(c,p)));for(let f of [[0,3,2,1],[4,5,6,7],[0,4,7,3],[1,2,6,5],[3,7,6,2],[0,1,5,4]])poly(f.map(i=>pts[i]),col)}
function ell(c,r,col,T=p=>p,N=14,M=8){parts.push({type:'ell',c,size:r,col,T});let pts=[];for(let j=0;j<=M;j++){let a=Math.PI*j/M;pts.push([]);for(let i=0;i<N;i++){let b=2*Math.PI*i/N;pts[j].push(T(add(c,V(r[0]*Math.sin(a)*Math.cos(b),r[1]*Math.cos(a),r[2]*Math.sin(a)*Math.sin(b)))))}}for(let j=0;j<M;j++)for(let i=0;i<N;i++)poly([pts[j][i],pts[j][(i+1)%N],pts[j+1][(i+1)%N],pts[j+1][i]],col)}
function basis(a,b){let y=unit(sub(b,a)), x=unit(cross(Math.abs(y[2])>.9?V(1,0,0):V(0,0,1),y)),z=unit(cross(x,y));return [x,y,z]}
function rod(a,b,r1,r2,col,T=p=>p,N=12){let [x,y,z]=basis(a,b);parts.push({type:'rod',a,b,r1,r2,col,T,frame:[x,y,z]});let rings=[a,b].map((p,j)=>Array.from({length:N},(_,i)=>T(add(p,add(mul(x,Math.cos(i*2*Math.PI/N)*(j?r2:r1)),mul(z,Math.sin(i*2*Math.PI/N)*(j?r2:r1)))))));for(let i=0;i<N;i++)poly([rings[0][i],rings[0][(i+1)%N],rings[1][(i+1)%N],rings[1][i]],col);poly(rings[0].slice().reverse(),col);poly(rings[1],col)}
function atom(c,r,k,T=p=>p){let p=T(c), a=[0,1,2].map(i=>sub(T(add(c,V(...r.map((v,j)=>i===j?v:0)))),p));anatomy.push({p,a,k})}function bone(a,b,r,k,T){let [x,y,z]=basis(a,b),p=mix(a,b,.5),l=len(sub(a,b))/2;atom(V(),V(r,l+r*.5,r),k,q=>T(add(p,add(mul(x,q[0]),add(mul(y,q[1]),mul(z,q[2]))))))}
function bodyTransform(){let map={'PA':0,'AP':180,'Left lateral':90,'Right lateral':-90,'RAO':-45,'LAO':45,'RPO':-135,'LPO':135}, d=(tableHand()?0:(map[s.ori]||0))+s.rot;return p=>{let q=ry(V(p[0]*s.habitus,p[1],p[2]*s.habitus),d);if(s.posture==='Supine'||s.posture==='Prone'){return V(q[0],.99-q[2],.8-q[1])}if(tableHand())return add(q,s.posture==='Seated'?V(-.72,-.27,-.42):V(-.52,0,-.42));if(s.posture==='Seated')return add(q,V(0,-.27,-.15));return add(q,V(0,0,-.15))}}
function handPose(base,side,T){let H=q=>T(add(base,ry(rx(q,s.wrist),side*s.hand)));let skin='#c18f75';ell(V(0,-.033,0),V(.043,.062,.023),skin,H,12,7);atom(V(0,-.038,0),V(.046,.067,.025),.32,H);for(let i=0;i<4;i++){let x=(i-1.5)*.020, end=-.115-(i===1?.018:i===2?.011:0), p=V(x,-.065,0),q=V(x,end,0);bone(V(x,-.009,0),p,.0058,.67,H);let prev=p;for(let j=1;j<=3;j++){let next=mix(p,q,j/3);rod(prev,next,.008,.006,skin,H,8);bone(mix(prev,next,.10),mix(prev,next,.9),.0045,.86,H);bone(prev,next,.008,.13,H);ell(next,V(.007,.009,.007),skin,H,8,5);prev=next}}let p=V(side*.032,-.018,0),q=V(side*.066,-.057,.004);rod(p,q,.012,.008,skin,H,9);bone(p,q,.008,.75,H);let tip=V(side*.075,-.080,.005);rod(q,tip,.008,.006,skin,H,9);bone(q,tip,.006,.75,H);bone(p,q,.013,.12,H);for(let i=0;i<8;i++)atom(V((i%4-1.5)*.013,-.006-Math.floor(i/4)*.013,.002),V(.007,.008,.008),.62,H)}
function lerpDetail(wrist, fingers){return mix(wrist,fingers,s.exam.startsWith('Wrist')?.28:.64)}
function patient(){let T=bodyTransform(), skin='#c79a83',gown='#77aeb4',dark='#50828d',hair='#453e3b';let tabletop=tableHand(), seated=s.posture==='Seated';
// torso and garments, articulated head/neck, arms and legs
ell(V(0,1.32,0),V(.195,.30,.112),gown,T,20,12);ell(V(0,1.04,0),V(.167,.225,.105),dark,T,18,10);ell(V(0,1.52,0),V(.09,.10,.084),skin,T);rod(V(0,1.47,0),V(0,1.61,0),.061,.055,skin,T);let H=q=>T(add(V(0,1.66,0),ry(rx(q,s.headPitch),s.head)));ell(V(0,.035,0),V(.080,.116,.080),skin,H,20,12);ell(V(0,.096,-.012),V(.084,.067,.083),hair,H,18,8);ell(V(0,.027,.078),V(.014,.022,.019),skin,H);for(let k of [-1,1]){ell(V(k*.078,.034,0),V(.014,.024,.011),skin,H);ell(V(k*.028,.053,.073),V(.010,.004,.005),'#38434a',H,8,4)}
// Coarse cranial attenuation shell, jaw, nasal bridge and orbital rims.
atom(V(0,.035,0),V(.079,.110,.077),1.25,H);atom(V(0,.041,0),V(.067,.092,.065),-.88,H);atom(V(0,-.032,.035),V(.056,.034,.048),.63,H);for(let k of [-1,1]){atom(V(k*.033,.035,.053),V(.026,.025,.023),-.30,H);bone(V(k*.053,.012,.044),V(k*.038,-.038,.060),.009,.55,H);bone(V(k*.037,-.038,.060),V(0,-.047,.066),.009,.55,H)}atom(V(0,.025,.073),V(.012,.031,.012),.40,H);
for(let k of [-1,1]){let a=V(k*.167,1.46,0),b=V(k*.22,1.19,.015),c=V(k*.20,.96,.04);if(s.arms==='Around Bucky'){b=V(k*.27,1.20,.17);c=V(k*.245,1.12,.33)}else if(s.arms==='Hands on hips'){b=V(k*.27,1.23,-.018);c=V(k*.15,1.10,.07)}else if(s.arms==='Above head'){b=V(k*.19,1.71,.015);c=V(k*.12,1.91,.035)}else if(s.arms==='Table hand'&&k===1){b=V(seated?.71:.51,seated?1.285:1.015,.70);c=V(seated?.71:.51,seated?1.285:1.015,.42)}
b=add(a,rz(sub(b,a),k*s.shoulder));c=add(b,rx(sub(c,b),s.elbow));ell(a,V(.085,.10,.085),gown,T);rod(a,b,.061,.040,skin,T);ell(b,V(.043,.047,.043),skin,T);rod(b,c,.039,.025,skin,T);bone(a,b,.016,.72,T);let ax=unit(cross(unit(sub(c,b)),V(0,0,1)));bone(add(b,mul(ax,.013)),add(c,mul(ax,.013)),.009,.7,T);bone(sub(b,mul(ax,.013)),sub(c,mul(ax,.013)),.009,.7,T);
if(tabletop&&k===1){let w=T(c); // hand rests on tabletop, separate articulated forearm segment at detector
let handT=q=>{let angle=s.ori.includes('lateral')?90:s.ori==='RAO'||s.ori==='LAO'?45:s.ori==='AP'?180:0;let r=ry(q,angle);return V(w[0]+r[0],1.015+r[2],w[2]+r[1])};detailAnchor=lerpDetail(w,handT(V(0,-.1,0)));handPose(V(),k,handT)}else handPose(c,k,T);
let hip=V(k*.085,.93,0),kn=seated?V(k*.095,.88,-.40):V(k*.095,.51,.015),ank=add(kn,rx(V(0,seated?-.48:-.44,0),s.knee));rod(hip,kn,.087,.053,dark,T);ell(kn,V(.054,.058,.054),dark,T);rod(kn,ank,.050,.032,'#668c9b',T);let footT=q=>T(add(ank,ry(q,k*s.foot)));ell(V(0,-.025,.041),V(.045,.045,.095),'#d6d9cf',footT);bone(hip,kn,.022,.70,T);bone(kn,ank,.016,.70,T)}
// Anatomical attenuation structures: thoracic soft tissue, lung volumes, heart, vertebrae, curved ribs, clavicles and scapulae.
atom(V(0,1.33,0),V(.186,.248,.109),.98,T);atom(V(0,1.055,0),V(.153,.165,.10),.60,T);for(let k of [-1,1]){atom(V(k*.089,1.355,.011),V(.081,.182,.088),-.49,T);atom(V(k*.076,1.45,.014),V(.057,.112,.075),-.11,T);for(let j=0;j<10;j++){let y=1.535-j*.032,w=.09+.068*Math.sin((j+1)/12*Math.PI),dep=.066+.027*Math.sin((j+1)/12*Math.PI);for(let front of [false,true]){let pts=[];for(let i=0;i<=20;i++){let a=(i/20)*Math.PI/2;pts.push(V(k*(.022+w*Math.sin(a)),y-(front?.052:.013)*Math.sin(a)**1.5,-(front?-1:1)*dep*Math.cos(a)))}for(let i=1;i<pts.length;i++){let a=pts[i-1],b=pts[i],v=sub(b,a);bone(sub(a,mul(v,.65)),add(b,mul(v,.65)),front?.0034:.0044,front?.065:.10,T)}}}for(let j=0;j<5;j++){let root=V(k*.047,1.37,.016),end=V(k*(.11+j*.007),1.48-j*.052,.012);bone(root,end,.0027,.065,T);bone(mix(root,end,.62),add(end,V(k*.014,.018,0)),.0018,.05,T)}let cl=[V(k*.022,1.515,.084),V(k*.078,1.543,.083),V(k*.145,1.535,.058),V(k*.188,1.50,.012)];for(let i=1;i<cl.length;i++)bone(cl[i-1],cl[i],.007,.75,T);let scap=s.arms==='Around Bucky'||s.arms==='Hands on hips'? .165:.125;atom(V(k*scap,1.405,-.077),V(.037,.105,.009),.30,T)}
for(let j=0;j<16;j++)atom(V(0,1.55-j*.030,-.074),V(.020,.014,.022),.24,T);atom(V(-.035,1.251,.05),V(.079,.095,.057),.60,T);atom(V(.025,1.31,.03),V(.041,.14,.045),.32,T);bone(V(0,1.51,.098),V(0,1.31,.105),.010,.28,T);atom(V(0,1.05,.018),V(.143,.078,.097),.34,T);for(let k of [-1,1]){for(let i=0;i<14;i++){let a=i/14*Math.PI,b=(i+1)/14*Math.PI;bone(V(k*(.09+.068*Math.cos(a)),1.17+.028*Math.sin(a),.01),V(k*(.09+.068*Math.cos(b)),1.17+.028*Math.sin(b),.01),.003,.12,T)}}if(s.shield!=='None'){let y=s.shield==='Thyroid'?1.53:s.shield==='Abdomen'?1.13:.91;box(V(0,y,.114),V(.25,.15,.025),'#536c80',T);atom(V(0,y,.114),V(.125,.075,.014),4,T)}
}
function nominalDetector(){return tableHand()||['Supine','Prone'].includes(s.posture)?V(0,.965,handExam()?0:.8-s.center):V(0,s.center-(s.posture==='Seated'?.27:0),.035)}
function geometry(){let isTable=tableHand()||['Supine','Prone'].includes(s.posture), hand=handExam();let nominalBase=nominalDetector(), D=add(nominalBase,V(s.detX,s.detY,s.detZ)),n=isTable?V(0,-1,0):V(0,0,1),u=V(1,0,0),v=isTable?V(0,0,-1):V(0,1,0);let dist=s.sid*.0254, nominal=add(nominalBase,V(0,0,isTable&&hand&&s.exam.startsWith('Hand')?-.07:0)), src=add(sub(nominal,mul(n,dist)),V(s.dx,s.dy,s.dz)), dir=unit(add(n,add(mul(v,Math.tan(rad(s.angle))),mul(u,Math.tan(rad(s.lateral))))));let du=rz(u,s.detRot),dv=v;if(isTable){du=V(Math.cos(rad(s.detRot)),0,-Math.sin(rad(s.detRot)));dv=V(-Math.sin(rad(s.detRot)),0,-Math.cos(rad(s.detRot)))}else dv=rz(v,s.detRot);return {isTable,hand,D,n,u:du,v:dv,bu:u,bv:v,src,dir,dist}}
function bedsideEquipment(g){
  const white='#e0e7e7',grey='#8198a8',blue='#466d80',rubber='#253748',mint='#c4ddd5';
  // Wheeled hospital bed, side rails, mattress and pillow.
  box(V(0,.83,-.34),V(.94,.10,2.15),blue);
  box(V(0,.89,-.34),V(.86,.12,2.07),mint);
  box(V(0,.955,-.8),V(.40,.06,.28),white);
  for(const x of [-.47,.47]){
    for(const z of [-1.17,.53]){
      rod(V(x,.82,z),V(x,.19,z),.028,.028,grey);
      ell(V(x,.13,z),V(.055,.11,.11),rubber);
    }
    box(V(x,1.14,-.03),V(.035,.055,1.2),white);
    for(const z of [-.61,-.22,.19,.53])rod(V(x,.84,z),V(x,1.13,z),.016,.016,grey);
  }
  // Mobile generator cart and articulated column instead of a ceiling suspension.
  const cart=V(1.22,.29,g.src[2]+.14), mast=V(cart[0],1.91,cart[2]);
  box(cart,V(.59,.46,.76),white);
  box(V(cart[0]-.30,.39,cart[2]),V(.02,.14,.37),blue);
  for(const x of [-.21,.21])for(const z of [-.28,.28])ell(V(cart[0]+x,.10,cart[2]+z),V(.065,.079,.079),rubber);
  rod(V(cart[0],.50,cart[2]),mast,.067,.058,grey);
  const elbow=V(.57,Math.max(1.75,g.src[1]+.08),g.src[2]);
  rod(mast,elbow,.053,.043,white);
  rod(elbow,add(g.src,V(0,.11,0)),.047,.034,white);
  // Fictional line and stand. The player confirms coordination rather than manipulating real tubing.
  const pole=V(-.78,1.65,-.68);
  rod(V(pole[0],.10,pole[2]),pole,.024,.024,grey);
  box(V(pole[0],.12,pole[2]),V(.37,.05,.36),blue);
  box(V(pole[0]+.11,1.56,pole[2]),V(.09,.16,.04),'#b9e2cc');
  let line=[V(-.67,1.48,-.68),V(-.69,1.26,-.66),V(-.57,1.10,-.61),V(-.31,1.07,-.32)];
  for(let j=1;j<line.length;j++)rod(line[j-1],line[j],.005,.005,'#36a4a6');
}
function equipment(g){let {isTable,D,src,dir,n,u,v}=g, metal='#c5d2d6', grey='#798e9a', blue='#405d70',white='#e5e5df'; // tabletop, wall receptor, suspension rails and tube assembly
if(mobileExam())bedsideEquipment(g);else if(isTable){box(V(0,.76,-.35),V(.78,.20,1.90),grey);box(V(0,.91,-.35),V(.88,.09,2.05),white);box(V(0,.48,-.35),V(.52,.45,.82),metal);box(V(0,.19,-.35),V(.77,.14,1.15),blue);for(let k of [-1,1])box(V(k*.40,.85,-.35),V(.045,.08,1.8),blue)}else{box(V(0,.92,.20),V(.17,1.85,.16),metal);box(V(0,.07,.19),V(.63,.12,.49),blue);box(V(0,1.52,.25),V(.21,.12,.12),grey)}
if(s.posture==='Seated'){let x=g.hand?-.72:0,z=g.hand?-.42:-.15;box(V(x,.60,z),V(.38,.07,.38),'#526b78');box(V(x,.83,z+.20),V(.38,.42,.055),'#526b78');for(let k of [-1,1])for(let j of [-1,1])rod(V(x+k*.15,.56,z+j*.15),V(x+k*.15,.04,z+j*.15),.018,.018,metal);if(s.exam==='Chest AP wheelchair'){for(const xw of [-.235,.235]){ell(V(xw,.33,z),V(.045,.32,.32),'#263b4b');ell(V(xw,.33,z),V(.051,.24,.24),'#5d7180');ell(V(xw,.33,z),V(.057,.18,.18),'#344d5d');ell(V(xw,.12,z-.26),V(.04,.09,.09),'#344454')}}}
let DT=q=>add(D,add(mul(u,q[0]),add(mul(v,q[1]),mul(n,q[2]))));let rw=g.hand?.29:.43,rh=g.hand?.36:.46;box(V(0,0,.035),V(rw+.05,rh+.05,.07),blue,DT);box(V(0,0,-.011),V(rw,rh,.04),metal,DT);box(V(0,0,-.035),V(rw-.018,rh-.018,.008),'#9bafb7',DT);for(let k of [-1,1])box(V(k*(rw/2+.009),0,.01),V(.028,.17,.046),grey,DT);
if(!mobileExam()){let railY=2.55;for(let k of [-1,1])box(V(k*.64,railY,-.6),V(.09,.08,3.3),grey);box(V(src[0],railY-.09,src[2]),V(1.48,.11,.20),metal);box(V(src[0],railY-.18,src[2]),V(.24,.12,.25),grey);let top=V(src[0],railY-.24,src[2]),end=add(src,V(0,.17,0));if(top[1]>end[1]){rod(top,end,.085,.063,metal);rod(mix(top,end,.48),end,.068,.068,grey)}}
let side=unit(cross(Math.abs(dir[1])>.92?V(0,0,1):V(0,1,0),dir)),up=unit(cross(dir,side)),TT=q=>add(src,add(mul(side,q[0]),add(mul(up,q[1]),mul(dir,q[2]))));box(V(0,0,-.07),V(.30,.23,.24),metal,TT);ell(V(0,0,-.11),V(.164,.12,.13),metal,TT,14,8);box(V(0,0,.09),V(.205,.15,.12),white,TT);box(V(0,0,.157),V(.17,.12,.035),grey,TT);box(V(0,0,.18),V(.12,.085,.012),'#343b3d',TT);box(V(0,.118,-.025),V(.15,.014,.14),blue,TT);for(let k of [-1,1]){rod(V(k*.18,-.07,-.11),V(k*.18,.07,-.11),.014,.014,grey,TT);rod(V(k*.18,-.07,-.11),V(k*.12,-.07,-.11),.012,.012,grey,TT);rod(V(k*.18,.07,-.11),V(k*.12,.07,-.11),.012,.012,grey,TT)}
if(s.light){let origin=add(src,mul(dir,.19)),center=hit(g,dir),a=s.fw*.005,b=s.fh*.005;if(center){let corners=[[-a,-b],[a,-b],[a,b],[-a,b]].map(([x,y])=>hit(g,unit(add(dir,add(mul(g.bu,x/g.dist),mul(g.bv,y/g.dist))))));if(corners.every(Boolean))overlays.push({p:[origin,...corners],center})}}}
function hit(g,d){let z=dot(d,g.n);if(z<=.001)return null;let t=dot(sub(g.D,g.src),g.n)/z;return t>0?add(g.src,mul(d,t)):null}
function scene(){faces=[];anatomy=[];overlays=[];parts=[];detailAnchor=null;let g=geometry(); // room furnishings in real 3D
for(let i=-3;i<=3;i++)for(let j=-4;j<=3;j++){box(V(i*.58,-.025,j*.58),V(.573,.025,.573),(i+j)%2?'#789699':'#83a1a0')}
// compact side cabinet, medical workstation, cart; no enclosing wall that blocks orbit
box(V(-1.40,.51,.65),V(.74,1,.45),'#8199a8');box(V(-1.40,1.025,.65),V(.80,.065,.51),'#d2dcd5');for(let i=0;i<3;i++){box(V(-1.4,.28+i*.25,.407),V(.67,.20,.035),'#658296');box(V(-1.4,.28+i*.25,.378),V(.18,.026,.027),'#c8d3d4')}box(V(-1.40,1.26,.72),V(.39,.27,.06),'#344c5c');box(V(-1.40,1.26,.682),V(.34,.22,.02),'#5a8e99');box(V(-1.40,1.10,.72),V(.08,.16,.10),'#627780');box(V(1.45,.57,.71),V(.48,.87,.43),'#496d80');box(V(1.45,1.03,.71),V(.54,.065,.48),'#d1d8d1');for(let k of [-1,1])for(let j of [-1,1])ell(V(1.45+k*.18,.09,.71+j*.16),V(.055,.055,.035),'#293f4c',p=>p,8,5);let wall='#d0d7ce',trim='#659497';if(Math.cos(rad(s.cam))>0){box(V(0,1.42,1.88),V(4.3,2.85,.08),wall);box(V(0,.64,1.82),V(4.3,1.28,.05),trim);for(let i=-2;i<=2;i++)box(V(i*.8,2.50,1.80),V(.72,.045,.055),'#a4b6bc');box(V(-.9,1.75,1.81),V(.86,.47,.04),'#536d7f');box(V(-.9,1.75,1.78),V(.77,.38,.025),'#9cb3ba')}else{box(V(0,1.42,-2.50),V(4.3,2.85,.08),wall);box(V(0,.64,-2.44),V(4.3,1.28,.05),trim)}equipment(g);patient();return g}
let roomMode='Three.js';
window.radRoomReady=()=>{redraw();renderRoomToggle()};
window.radRoomFallback=()=>{roomMode='Legacy';window.radThreeRoom?.hide();redraw();renderRoomToggle()};
function renderRoomToggle(){let b=$('room-engine');if(b)b.textContent=roomMode==='Three.js'?(window.radThreeRoom?'3D: Three.js':'3D: loading / legacy'):'3D: Legacy';}
function detailAvailable(){return !!sessionExam&&handExam()&&tableHand()}
function detailSelected(){return detailAvailable()&&(s.viewOverride?s.viewOverride==='detail':['Position','Detector'].includes(tab))}
function roomFrame(){
  const detail=detailSelected()&&!!detailAnchor;
  return detail?{target:detailAnchor,cam:s.detailCam,pitch:s.detailPitch,dist:.90/s.detailZoom,detail:true}
    :{target:V(0,1.06,-.15),cam:s.cam,pitch:s.pitch,dist:4.6/s.zoom,detail:false};
}
function refreshRoomControls(frame){
  const b=$('table-view');
  if(!b)return;
  b.hidden=!detailAvailable();
  b.textContent=frame.detail?'Room view':(s.exam.startsWith('Wrist')?'Wrist close-up':'Hand close-up');
  b.setAttribute('aria-pressed',String(frame.detail));
  C.dataset.framing=frame.detail?(s.exam.startsWith('Wrist')?'wrist':'hand'):'room';
  C.setAttribute('aria-label',frame.detail?'Tabletop '+C.dataset.framing+' positioning close-up':'Interactive 3D radiography room');
}
function draw(){let rect=C.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,1.5),W=Math.max(1,Math.floor(rect.width*dpr)),H=Math.max(1,Math.floor(rect.height*dpr));if(C.width!==W||C.height!==H){C.width=W;C.height=H}let g=scene(),frame=roomFrame();refreshRoomControls(frame);if(roomMode==='Three.js'&&window.radThreeRoom){try{if(window.radThreeRoom.draw(parts,overlays,frame)){updateRoomHUD(g);return}}catch(e){console.warn('Three.js renderer unavailable',e);window.radRoomFallback()}}window.radThreeRoom?.hide();let {target,dist}=frame,yaw=rad(frame.cam),pitch=rad(frame.pitch),eye=add(target,V(Math.sin(yaw)*Math.cos(pitch)*dist,Math.sin(pitch)*dist,-Math.cos(yaw)*Math.cos(pitch)*dist)), forward=unit(sub(target,eye)),right=unit(cross(forward,V(0,1,0))),up=unit(cross(right,forward)),scale=Math.min(W/4.1,H/2.75)*4.6;let proj=p=>{let v=sub(p,eye),z=dot(v,forward);return [W/2+dot(v,right)*scale/Math.max(.1,z),H/2-dot(v,up)*scale/Math.max(.1,z),z]};let grad=G.createLinearGradient(0,0,0,H);grad.addColorStop(0,'#263e50');grad.addColorStop(.6,'#91a9a6');grad.addColorStop(1,'#304b56');G.fillStyle=grad;G.fillRect(0,0,W,H);
let light=unit(V(-.45,1,-.65));let polys=faces.map(f=>{let p=f.p.map(proj),n=unit(cross(sub(f.p[1],f.p[0]),sub(f.p[2],f.p[0])));return {p,c:color(f.c,.66+.34*Math.abs(dot(n,light))),z:p.reduce((a,x)=>a+x[2],0)/p.length}}).sort((a,b)=>b.z-a.z);for(let f of polys){if(f.p.some(p=>p[2]<.12))continue;G.beginPath();f.p.forEach((p,i)=>i?G.lineTo(p[0],p[1]):G.moveTo(p[0],p[1]));G.closePath();G.fillStyle=f.c;G.fill();G.strokeStyle=f.c;G.lineWidth=.65;G.stroke()}
for(let o of overlays){let p=o.p.map(proj),q=proj(o.center);if(frame.detail){if(p.slice(1).every(v=>v[2]>.12)){G.strokeStyle='#ffe295';G.lineWidth=1.6*dpr;G.beginPath();p.slice(1).forEach((v,i)=>i?G.lineTo(v[0],v[1]):G.moveTo(v[0],v[1]));G.closePath();G.stroke()}continue}G.strokeStyle='#ffe295';G.lineWidth=1.4*dpr;G.fillStyle='#ffe48922';for(let i=1;i<5;i++){G.beginPath();G.moveTo(p[0][0],p[0][1]);G.lineTo(p[i][0],p[i][1]);G.lineTo(p[i===4?1:i+1][0],p[i===4?1:i+1][1]);G.closePath();G.fill();G.stroke()}G.setLineDash([5*dpr,4*dpr]);G.beginPath();G.moveTo(p[0][0],p[0][1]);G.lineTo(q[0],q[1]);G.stroke();G.setLineDash([]);G.beginPath();G.arc(q[0],q[1],4*dpr,0,Math.PI*2);G.stroke()}
updateRoomHUD(g)}
function updateRoomHUD(g){$('hud').innerHTML=`${s.exam} · ${s.ori}<br>SID ${(len(sub(g.D,g.src))/.0254).toFixed(1)} in · ${Math.abs(s.angle)}° ${s.angle>0?'cranial':s.angle<0?'caudal':'neutral'}<br>${s.posture} · ${s.condition}`;$('beam').classList.toggle('active',s.light)}
function redraw(){if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;draw()})}}
let projectionEngine='Ray path';
const tabs=['Exam','Position','Geometry','Detector','Technique','Checklist'];
const opts=(k,vs)=>`<div class="options">${vs.map(v=>`<button data-key="${k}" data-val="${v}" class="${s[k]===v?'active':''}">${v}</button>`).join('')}</div>`, lab=t=>`<div class="label">${t}</div>`, sl=(k,l,a,b,step=1,u='°')=>lab(l)+`<div class="slider"><input aria-label="${l}" type="range" data-range="${k}" data-unit="${u}" min="${a}" max="${b}" step="${step}" value="${s[k]}"><span class="value" id="val-${k}">${s[k]}${u}</span></div>`;
let selectedGroup='Chest', sessionMode=null, deadline=0, sessionOpen=false, sessionDone=false, sessionExam=null;
const progressKey='rad3d.academy.v41';let progress={};try{progress=JSON.parse(localStorage.getItem(progressKey)||'{}')||{}}catch{}
function recordAttempt(r){let key=r.exam,old=progress[key]||{};let type=sessionMode==='Simulation'?'simulation':'practice';progress[key]={...old,[type]:{passed:r.passed,grade:r.grade,date:r.date,reason:r.notes.join(' '),seconds:r.seconds},attempts:(old.attempts||0)+1};try{localStorage.setItem(progressKey,JSON.stringify(progress))}catch{}}
function countdown(){return Math.max(0,Math.ceil((deadline-Date.now())/1000))}
function timerLabel(){let b=$('session-clock');if(!b)return;b.textContent=sessionMode==='Simulation'?(sessionOpen?`${Math.floor(countdown()/60)}:${String(countdown()%60).padStart(2,'0')}`:sessionDone?'Finished':'3:00 ready'):'Untimed';}
function modeMenu(){if(sessionOpen){if(!confirm('End the current simulation? It will be recorded as a failed attempt.'))return;timeoutAttempt('Simulation ended before acquisition.');$('result').classList.remove('open')}sessionMode=null;sessionExam=null;sessionDone=false;tab='Exam';render()}
const projectionFamily=Object.fromEntries([
  ['Chest PA','Chest lateral'],['Skull PA','Skull Waters','Skull lateral'],
  groups.Abdomen,['Hand PA','Hand oblique','Hand lateral'],['Wrist PA','Wrist oblique','Wrist lateral']
].flatMap((views,i)=>views.map(v=>[v,i])));
let labReturnToTrainer=null, labAuxPanel=false;
let carriedProjectionSetup=false;
function canCarryPracticeProjection(n){
  return sessionMode==='Practice'&&sessionExam!==n&&projectionFamily[n]!==undefined&&projectionFamily[n]===projectionFamily[sessionExam];
}
function chooseProjection(n){
  labReturnToTrainer=null;
  beginExam(n,{carrySetup:canCarryPracticeProjection(n)});
}
function beginExam(n,{carrySetup=false}={}){if(sessionOpen||!protocols[n])return;sessionDone=false;lastReport=null;deadline=0;sessionExam=n;setExam(n,{carrySetup});labEffect('door');if(sessionMode==='Simulation'){deadline=Date.now()+180000;sessionOpen=true;}timerLabel();render()}
function timeoutAttempt(reason='Three-minute simulation expired before acquisition.'){if(!sessionOpen)return;sessionOpen=false;sessionDone=true;lastReport={exam:sessionExam,grade:0,passed:false,notes:[reason],date:new Date().toISOString().slice(0,10),seconds:180};recordAttempt(lastReport);R.fillStyle='#101d25';R.fillRect(0,0,F.width,F.height);$('filmTitle').textContent=sessionExam+' · no acquisition';$('report').innerHTML='<h3 style="color:#ffb1a0">FAIL · No acquisition</h3><p>'+reason+'</p><p>Return to Practice to train and retry.</p>';$('save').textContent='Save record';$('save').disabled=false;$('result').classList.add('open');timerLabel();render()}
setInterval(()=>{if(sessionOpen&&Date.now()>=deadline)timeoutAttempt();timerLabel()},200);
function statusList(){let rows=Object.values(groups).flat().map(n=>{let v=progress[n]?.simulation,pr=progress[n]?.practice;return `<p><b>${n}</b> · ${v?v.passed?'PASS':'FAIL — train & retry':'NEEDS PASS'}${v?' ('+v.grade+'%)':''}${pr?' · Practice '+(pr.passed?'pass':'fail'):''} <button data-review="${n}">Train</button></p>`});return `<h3>Simulation checklist</h3><p>${Object.values(groups).flat().filter(n=>progress[n]?.simulation?.passed).length} of ${Object.values(groups).flat().length} passed</p>${rows.join('')}`}
function helpText(){let p=protocols[s.exam];if(mobileExam())return 'In this fictional case, check the order and identity, coordinate around the IV line, and confirm the area is clear. Use the bedside detector and review the synthetic image before accepting it.';return `Practice target: ${s.exam}. ${p.posture==='Tabletop'?'Seat the patient at the table or stand at the tabletop':p.posture}. Orientation: ${p.ori}; arms: ${p.arms}. ${p.headPitch?'Extend head in the game to '+p.headPitch+'°. ':''}SID ${p.sid} in; field ${p.fw} × ${p.fh} cm; neutral tube. Verify identity, align receptor, add marker and avoid motion. Technique values are illustrative game targets, not a clinical chart.`}
function setExam(n,{carrySetup=false}={}){
  carriedProjectionSetup=carrySetup;
  if(carrySetup){
    // Same patient and equipment: only the target changes. All live controls stay in place.
    s.exam=n;
  }else{
    const {sound,mode}=s;
    s={...defaults(),...protocols[n],exam:n,sound,mode};
    if(n.includes('Hand'))s.detZ=-.07;
    if(n.includes('Hand')||n.includes('Wrist')){s.marker='R';s.cam=50;s.pitch=40}
    if(sessionMode){
      s.ori=protocols[n].ori==='AP'?'PA':'AP';
      s.arms=handExam()?(sessionMode==='Practice'?'Table hand':'At sides'):'Hands on hips';
      s.angle=10;s.sid=48;s.headPitch=0;s.marker='None';
      if(handExam())s.posture='Seated';
    }
    if(mobileExam()){s.condition='Limited mobility';s.cam=64;s.pitch=24;}
  }
  tab=mobileExam()?'Exam':'Position';
  render();redraw()
}
const bedsideChecks=[
  ['mobileOrder','Match order to patient'],
  ['mobileLine','Coordinate around the IV line'],
  ['mobileClear','Confirm bedside area clear']
];
function bedsideReady(){return s.identified&&bedsideChecks.every(([key])=>s[key])}
function bedsideControls(){
  return '<section class="bedside-task"><h3>Bedside case</h3><p>Fictional chart: Jordan West • SIM-072 • mobile AP chest. The patient cannot stand and has an IV line.</p>'
    +bedsideChecks.map(([key,label])=>`<button data-bedside-check="${key}" aria-pressed="${s[key]}">${label}${s[key]?' ✓':''}</button>`).join('')
    +'<p class="info">Confirm identity and complete the game checks before acquiring. Then review the image.</p></section>';
}
function render(){ labAuxPanel=false; $('tabs').innerHTML=tabs.map(t=>`<button data-tab="${t}" class="${tab===t?'active':''}">${t}</button>`).join('');let h='';$('expose').disabled=!sessionMode||!sessionExam||sessionMode==='Simulation'&&!sessionOpen;$('reset').disabled=!sessionMode;if(!sessionMode){$('panel').innerHTML='<h2>Superstar 3D</h2><p>Choose your training mode.</p><div class="options"><button id="practice-mode">Practice mode</button><button id="simulation-mode">Simulation · 3 minutes</button></div><p class="info">Practice: choose a projection, request help and review results. Simulation: pass each projection without hints.</p><button id="progress">Exam checklist</button>';timerLabel();return}if(tab==='Exam')h=(mobileExam()&&sessionExam?bedsideControls():'')+lab(sessionMode+' · '+(sessionOpen?'Attempt in progress':'Choose section'))+(!sessionOpen?`<div id="quick-exam-menu"><div class="options">${Object.keys(groups).map(k=>`<button data-group="${k}" class="${selectedGroup===k?'active':''}">${k}</button>`).join('')}</div>`+lab(selectedGroup==='Extremities'?'Hand / wrist projections':selectedGroup+' projections')+`<div class="options">${groups[selectedGroup].map(n=>`<button data-start="${n}">${n.replace(selectedGroup==='Extremities'?'__':selectedGroup+' ','')==='Waters'?'Waters view':n}</button>`).join('')}</div></div>`:`<p>${sessionExam} · no hints during simulation.</p>`)+`<p><button id="mode-menu">Change mode</button> <button id="progress" ${sessionOpen?'disabled':''}>Exam checklist</button></p>`+(sessionMode==='Practice'?'<button id="help">Ask trainer for help</button>':'')+lab('Patient scenario')+opts('condition',['Routine','Limited mobility','Painful wrist','Shoulder injury'])+lab('Patient identity')+`<button data-key="identified" data-val="true" class="${s.identified?'active':''}">${s.identified?'Identity verified':'Verify identity'}</button><p class="info">Fictional training lab. Select a projection, verify identity, configure the setup, and acquire.</p><button id="records">Practice records</button><div class="label">Image engine</div><div class="options"><button id="engine-ray" class="${projectionEngine==='Ray path'?'active':''}">Ray path</button><button id="engine-legacy" class="${projectionEngine==='Legacy'?'active':''}">Legacy</button></div><p class="info">Ray path is the new experimental engine. Legacy remains available for comparison.</p>`;
else if(tab==='Position')h=lab('Posture')+opts('posture',['Upright','Seated','Tabletop','Supine','Prone'])+lab('Patient orientation')+opts('ori',['PA','AP','Left lateral','Right lateral','RAO','LAO','RPO','LPO'])+lab('Arms')+opts('arms',['Around Bucky','Hands on hips','Above head','At sides','Table hand'])+sl('rot','Body rotation',-45,45)+sl('head','Head rotation',-75,75)+sl('headPitch','Head flexion / extension',-45,45)+sl('shoulder','Shoulder angle',-45,45)+sl('elbow','Elbow flexion',-90,90)+sl('wrist','Wrist flexion',-60,60)+sl('hand','Hand rotation',-90,90)+sl('knee','Knee flexion',-75,75)+sl('foot','Foot rotation',-60,60)+sl('habitus','Body habitus',.85,1.25,.05,'×');
else if(tab==='Geometry')h=lab('Standard SID presets (inches)')+opts('sid',[40,44,48,72])+sl('sid','SID',36,80,1,' in')+lab('Cranial (+) / caudal (−)')+opts('angle',[-30,-15,0,15,30])+sl('angle','Tube angle',-45,45)+sl('lateral','Lateral tube angle',-35,35)+sl('dx','Tube horizontal X',-.5,.5,.01,' m')+sl('dy','Tube vertical Y',-.5,.5,.01,' m')+sl('dz','Tube longitudinal Z',-.5,.5,.01,' m')+`<button id="recenter">Reset tube offsets</button><p class="info">Manual offsets change the actual source-to-detector distance.</p>`;
else if(tab==='Detector')h=sl('detX','Detector left / right',-.35,.35,.01,' m')+sl('detY','Detector height',-.35,.35,.01,' m')+sl('detZ','Detector longitudinal',-.35,.35,.01,' m')+sl('detRot','Detector rotation',-45,45)+sl('fw','Collimation width',5,43,1,' cm')+sl('fh','Collimation height',5,43,1,' cm')+lab('Marker')+opts('marker',['L','R','None'])+lab('Shield placement')+opts('shield',['None','Thyroid','Abdomen','Pelvis'])+`<p class="info">Routine patient contact shielding is not required here. If used, avoid obscuring anatomy and follow local policy.</p>`;
else if(tab==='Technique')h=sl('kv','Tube potential',40,150,1,' kVp')+sl('mas','Exposure',.5,30,.5,' mAs')+sl('motion','Simulated motion',0,8,1,' px')+`<p class="info">Your full setup carries between views of the same exam. Adjust it for the new projection. Game values only.</p>`;
else {let g=geometry(),actual=len(sub(g.D,g.src))/.0254;let list=[['Identity',s.identified?'Verified':'Not verified','Exam'],['Position',s.posture,'Position'],['Orientation',s.ori+' / '+s.rot+'°','Position'],['Arms',s.arms,'Position'],['Head / hand',s.head+'° / '+s.hand+'°','Position'],['Tube angle',s.angle+'° / '+s.lateral+'°','Geometry'],['SID',actual.toFixed(1)+' in actual','Geometry'],['Detector',`${s.detX}, ${s.detY}, ${s.detZ} m`,'Detector'],['Collimation',s.fw+' × '+s.fh+' cm','Detector'],['Marker',s.marker,'Detector'],['Shield',s.shield,'Detector'],['Technique',s.kv+' kVp / '+s.mas+' mAs','Technique']];h='<div class="check">'+list.map(a=>`<button data-tab="${a[2]}">${a[0]}<b>${a[1]}</b></button>`).join('')+'</div><p class="info">Current settings, not correct answers.</p>'}
$('panel').innerHTML=(carriedProjectionSetup&&sessionExam?'<p class="info" role="status">Your previous setup is unchanged. Adjust what this projection needs before exposing.</p>':'')+h+(sessionMode==='Practice'&&tab!=='Exam'?'<p><button id="help">Ask trainer for help</button></p>':'');$('sound').textContent=s.sound?'Sound on':'Sound off';timerLabel()}
$('tabs').onclick=$('panel').onclick=e=>{let b=e.target.closest('button');if(!b)return;const bedsideKey=b.dataset.bedsideCheck;if(bedsideChecks.some(([key])=>key===bedsideKey)){s[bedsideKey]=!s[bedsideKey];render();return}if(b.id==='practice-mode'||b.id==='simulation-mode'){sessionMode=b.id==='practice-mode'?'Practice':'Simulation';s.mode=sessionMode;tab='Exam';render();return}if(b.id==='mode-menu'){modeMenu();return}if(b.dataset.group){selectedGroup=b.dataset.group;render();return}if(b.dataset.start){chooseProjection(b.dataset.start);return}if(b.id==='help'&&sessionMode==='Practice'){$('panel').insertAdjacentHTML('beforeend','<p class="trainer">'+helpText()+'</p>');$('panel').lastElementChild.scrollIntoView({block:'nearest'});return}if(b.id==='progress'&&!sessionOpen){labAuxPanel=true;$('panel').innerHTML=statusList()+'<button id="progress-back">Back</button>';return}if(b.id==='progress-back'){render();return}if(b.dataset.review&&!sessionOpen){sessionMode='Practice';s.mode='Practice';beginExam(b.dataset.review);return}if(b.dataset.tab){tab=b.dataset.tab;render();redraw();return}if(b.dataset.key){let k=b.dataset.key,v=b.dataset.val;if(k==='exam'){setExam(v);return}s[k]=typeof s[k]==='number'?Number(v):k==='identified'?true:v;if(k==='sid'){let g=geometry();let nominal=add(nominalDetector(),V(0,0,g.isTable&&g.hand&&s.exam.startsWith('Hand')?-.07:0));[s.dx,s.dy,s.dz]=sub(g.D,nominal)}render();redraw();tone('click');return}if(b.id==='engine-ray'||b.id==='engine-legacy'){projectionEngine=b.id==='engine-ray'?'Ray path':'Legacy';render();return}if(b.id==='recenter'){s.dx=s.dy=s.dz=0;render();redraw()}if(b.id==='records'){let a=JSON.parse(localStorage.getItem('rad3d.records')||'[]');$('filmTitle').textContent='Practice records';R.fillStyle='#101d25';R.fillRect(0,0,F.width,F.height);$('report').innerHTML=`<h3>${a.length} saved exams</h3>`+a.slice(-12).reverse().map(r=>`<p>${r.exam} · ${r.grade}% · ${r.date}</p>`).join('');lastReport=null;$('save').disabled=true;$('result').classList.add('open')}};
$('panel').oninput=e=>{let k=e.target.dataset.range;if(!k)return;s[k]=Number(e.target.value);$('val-'+k).textContent=s[k]+e.target.dataset.unit;redraw()};
function tone(kind){if(!s.sound)return;labEffect(kind==='expose'?'exposure':'click');try{audio??=new(window.AudioContext||window.webkitAudioContext)();audio.resume();let t=audio.currentTime;for(let [freq,dt,dur,amp] of kind==='expose'?[[120,0,.26,.055],[540,.22,.12,.045],[740,.37,.14,.035]]:[[580,0,.055,.025]]){let o=audio.createOscillator(),g=audio.createGain();o.type='sine';o.frequency.value=freq;g.gain.setValueAtTime(.0001,t+dt);g.gain.linearRampToValueAtTime(Math.max(.0001,amp*labVolume/100),t+dt+.013);g.gain.exponentialRampToValueAtTime(.0001,t+dt+dur);o.connect(g);g.connect(audio.destination);o.start(t+dt);o.stop(t+dt+dur+.01)}}catch{}}
let ambienceOn=localStorage.getItem('rad3d.ambience')!=='off',labVolume=Number(localStorage.getItem('rad3d.volume')??65),audioReady=false;
labVolume=Number.isFinite(labVolume)?clamp(labVolume,0,100):65;
const labAmbient=new Audio('./sfx-scanner.mp3');labAmbient.loop=true;labAmbient.preload='auto';
const labSounds={click:'./audio/kenney-click.mp3',pass:'./audio/kenney-pass.mp3',fail:'./audio/kenney-fail.mp3',exposure:'./sfx-exposure.mp3',door:'./audio/kenney-door.mp3'};
function labEffect(k){if(!s.sound||document.hidden)return;let a=new Audio(labSounds[k]||labSounds.click);a.volume=labVolume/100*.85;a.play().catch(()=>{})}
function audioStatus(msg){$('audio-status').textContent=msg}
function syncLabAudio(){labAmbient.volume=labVolume/100*.85;$('ambience').textContent=ambienceOn?'Ambient on':'Ambient off';if(!audioReady||!ambienceOn||document.hidden){labAmbient.pause();return}labAmbient.play().then(()=>audioStatus('Ambient playing')).catch(()=>audioStatus('Tap Test audio to enable sound'));}
function unlockLab(){if(!audioReady){audioReady=true;syncLabAudio()}}
document.addEventListener('click',unlockLab,{capture:true});document.addEventListener('visibilitychange',syncLabAudio);window.addEventListener('pagehide',()=>labAmbient.pause());
$('ambience').onclick=()=>{ambienceOn=!ambienceOn;localStorage.setItem('rad3d.ambience',ambienceOn?'on':'off');syncLabAudio();if(!ambienceOn)audioStatus('Ambient off')};
$('audio-test').onclick=()=>{audioReady=true;s.sound=true;localStorage.setItem('rad3d.sound','on');let a=new Audio('./title-theme.mp3');a.volume=labVolume/100;a.play().then(()=>audioStatus('Theme test playing')).catch(()=>audioStatus('Playback blocked — tap again'));setTimeout(()=>{a.pause();syncLabAudio()},3500);labEffect('click');render()};
$('lab-volume').value=labVolume;$('lab-volume').oninput=e=>{labVolume=Number(e.target.value);localStorage.setItem('rad3d.volume',String(labVolume));syncLabAudio()};syncLabAudio();
let drag=null;
C.addEventListener('pointerdown',e=>{C.setPointerCapture(e.pointerId);const detail=detailSelected();drag={x:e.clientX,y:e.clientY,cam:detail?s.detailCam:s.cam,pitch:detail?s.detailPitch:s.pitch,detail}});
C.addEventListener('pointermove',e=>{if(!drag)return;const yaw=(drag.cam+(e.clientX-drag.x)*.5+3600)%360;const pitch=clamp(drag.pitch+(e.clientY-drag.y)*.35,drag.detail?28:-5,82);if(drag.detail){s.detailCam=yaw;s.detailPitch=pitch}else{s.cam=yaw;s.pitch=pitch}redraw()});
C.addEventListener('pointerup',()=>drag=null);
C.addEventListener('pointercancel',()=>drag=null);
C.addEventListener('wheel',e=>{e.preventDefault();if(detailSelected())s.detailZoom=clamp(s.detailZoom-e.deltaY*.001,.78,1.5);else s.zoom=clamp(s.zoom-e.deltaY*.001,.75,2.6);redraw()},{passive:false});
document.querySelectorAll('[data-cam]').forEach(b=>b.onclick=()=>{if(detailSelected()){s.detailCam=Number(b.dataset.cam);s.detailPitch=66}else{s.cam=Number(b.dataset.cam);s.pitch=12}redraw()});
$('table-view').onclick=()=>{if(!detailAvailable())return;s.viewOverride=detailSelected()?'room':'detail';redraw()};
$('room-engine').onclick=()=>{roomMode=roomMode==='Three.js'?'Legacy':'Three.js';renderRoomToggle();redraw()};renderRoomToggle();$('beam').onclick=()=>{s.light=!s.light;redraw()};$('zoom').onclick=()=>{if(detailSelected())s.detailZoom=s.detailZoom>=1.45?.85:s.detailZoom+.15;else s.zoom=s.zoom>=2.2?1:s.zoom+.4;redraw()};$('sound').onclick=()=>{s.sound=!s.sound;localStorage.setItem('rad3d.sound',s.sound?'on':'off');render();tone('click')};$('reset').onclick=()=>{if(!sessionMode||!sessionExam)return;setExam(s.exam);s.cam=35;s.pitch=15;redraw()};
// Approximate path-length projection of three-dimensional anatomy onto a physical receptor.
function legacyRadiograph(g){let W=F.width,H=F.height,A=new Float32Array(W*H),sizeX=g.hand?.29:.43,sizeY=g.hand?.36:.46;let pp=p=>{let ray=sub(p,g.src),den=dot(ray,g.n),t=dot(sub(g.D,g.src),g.n)/den;if(den<=.0001||t<=0)return null;let q=sub(add(g.src,mul(ray,t)),g.D);return [W/2+dot(q,g.u)/sizeX*W,H/2-dot(q,g.v)/sizeY*H]};
for(let a of anatomy){let c=pp(a.p);if(!c)continue;let axes=a.a.map(v=>{let p=pp(add(a.p,v)),q=pp(sub(a.p,v));return p&&q?[(p[0]-q[0])/2,(p[1]-q[1])/2]:[0,0]});let xx=axes.reduce((t,v)=>t+v[0]*v[0],.40),yy=axes.reduce((t,v)=>t+v[1]*v[1],.40),xy=axes.reduce((t,v)=>t+v[0]*v[1],0),det=xx*yy-xy*xy;if(det<=0)continue;let invx=yy/det,invy=xx/det,invxy=-2*xy/det;let loX=clamp(Math.floor(c[0]-Math.sqrt(xx)),0,W-1),hiX=clamp(Math.ceil(c[0]+Math.sqrt(xx)),0,W-1),loY=clamp(Math.floor(c[1]-Math.sqrt(yy)),0,H-1),hiY=clamp(Math.ceil(c[1]+Math.sqrt(yy)),0,H-1);let ray=unit(sub(a.p,g.src)),path=Math.sqrt(a.a.reduce((t,v)=>t+dot(v,ray)**2,0)),mean=Math.cbrt(a.a.reduce((t,v)=>t*len(v),1));let k=a.k*clamp(path/(mean||.01),.55,2.1);for(let y=loY;y<=hiY;y++){let dy=y-c[1];for(let x=loX;x<=hiX;x++){let dx=x-c[0],r=invx*dx*dx+invxy*dx*dy+invy*dy*dy;if(r<1)A[y*W+x]+=k*Math.sqrt(1-r)}}}
let img=R.createImageData(W,H),noise=clamp(7/Math.sqrt(s.mas),1,12),contrast=clamp(1.2-(s.kv-(g.hand?55:115))*.008,.6,1.65),angX=Math.tan(rad(s.lateral)),angY=Math.tan(rad(s.angle)),seed=23478;const rng=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};for(let y=0;y<H;y++)for(let x=0;x<W;x++){let point=add(g.D,add(mul(g.u,(x/W-.5)*sizeX),mul(g.v,(.5-y/H)*sizeY))),ray=unit(sub(point,g.src)),axial=dot(ray,g.n),inside=Math.abs(dot(ray,g.bu)/axial-angX)<=s.fw*.005/g.dist&&Math.abs(dot(ray,g.bv)/axial-angY)<=s.fh*.005/g.dist;let t=A[y*W+x];if(s.motion>0)t=(t+A[y*W+clamp(x-s.motion,0,W-1)])*.5;let v=inside?clamp(18+222*(1-Math.exp(-Math.max(0,t)*contrast*.76))+(rng()-.5)*noise*2,0,255):0,i=(y*W+x)*4;img.data[i]=img.data[i+1]=img.data[i+2]=v;img.data[i+3]=255}R.putImageData(img,0,0);if(s.marker!=='None'){R.fillStyle='#dfe0dc';R.font='bold 22px monospace';R.fillText(s.marker,19,32)}R.fillStyle='#88969a';R.font='10px monospace';R.fillText('SYNTHETIC / RAD LIFE',12,H-10)}
function radiograph(g){
  if(projectionEngine==='Ray path'&&typeof RadLifeProjection!=='undefined'){
    try{const f=RadLifeProjection.render(g,s,anatomy,F.width,F.height),img=R.createImageData(f.width,f.height);img.data.set(f.pixels);R.putImageData(img,0,0);
      if(s.marker!=='None'){R.fillStyle='#dfe0dc';R.font='bold 22px monospace';R.fillText(s.marker,19,32)}
      R.fillStyle='#88969a';R.font='10px monospace';R.fillText('SYNTHETIC / RAD LIFE',12,F.height-10);return 'Ray path';
    }catch(e){console.warn('Ray path unavailable; using legacy projection',e);}
  }
  legacyRadiograph(g);return projectionEngine==='Legacy'?'Legacy':'Legacy (fallback)';
}
function assess(g){let p=protocols[s.exam],notes=[],grade=100,check=(ok,msg,pts)=>{if(!ok){notes.push(msg);grade-=pts}};
check(s.posture===p.posture||p.posture==='Tabletop'&&s.posture==='Seated','Review patient posture; tabletop extremity views may be seated.',12);
check(s.ori===p.ori,'Orientation differs from the requested projection.',15);check(Math.abs(s.rot)<=5,'Additional rotation may distort the view.',8);
check(Math.abs(s.headPitch-(p.headPitch||0))<=5&&(!s.exam.startsWith('Skull')||Math.abs(s.head)<=5),'Review head flexion / extension and rotation.',12);
check(Math.abs(len(sub(g.D,g.src))/.0254-p.sid)<=4,'Review actual SID.',8);check(Math.abs(s.angle)<=5&&Math.abs(s.lateral)<=5,'Review tube angulation.',8);
check(s.arms===p.arms||s.exam==='Chest PA'&&s.arms==='Hands on hips','Review arm position.',8);check(s.marker!=='None','Marker missing.',5);
check(s.fw>=p.fw*.8&&s.fh>=p.fh*.8,'Field may clip anatomy.',8);let center=hit(g,g.dir);check(center&&len(sub(center,g.D))<.065,'Central ray misses detector center.',6);
// The detector and tube can move together; staying aligned to each other is not enough.
// These are reference points for the game's procedural models, not clinical landmarks.
const target=g.isTable?V(0,1.02,g.hand?(s.exam.startsWith('Hand')?-.07:0):.8-p.center):V(0,p.center-(p.posture==='Seated'?.27:0),0);
const aim=sub(target,g.src), along=dot(aim,g.dir);
check(along>0&&len(sub(aim,mul(g.dir,along)))<(g.hand?.035:.065),'Central ray misses the anatomy target. Recenter on the patient, not just the detector.',15);
check(s.motion<=1,'Motion degrades sharpness.',7);check(Math.abs(s.kv-p.kv)<=15&&s.mas>=p.mas*.5&&s.mas<=p.mas*2.5,'Review the simulated exposure factors.',8);
if(handExam())check(Math.abs(s.wrist)<=15&&Math.abs(s.hand)<=15,'Review hand / wrist articulation.',8);
check(s.shield==='None','Review shield placement and possible obstruction.',5);check(s.condition!=='Limited mobility'||s.arms!=='Above head','Consider adapting positioning with your supervisor.',5);
return {exam:s.exam,grade:Math.max(0,grade),passed:notes.length===0,notes,date:new Date().toISOString().slice(0,10),seconds:sessionMode==='Simulation'?180-countdown():null}}
function finishExposure(g,imageEngine,reviewMessage=''){
  for(const id of ['close','repeat','save'])$(id).hidden=false;
  $('leave-review').hidden=true;
  recordAttempt(lastReport);render();timerLabel();labEffect(lastReport.passed?'pass':'fail');$('filmTitle').textContent=s.exam+' · synthetic image';$('report').innerHTML=`<h3 style="color:${lastReport.passed?'#9fe2bd':'#ffb1a0'}">${lastReport.passed?'PASS':'FAIL'} · ${lastReport.grade}%</h3><p>SID setting ${s.sid} in · actual ${(len(sub(g.D,g.src))/.0254).toFixed(1)} in<br>${s.kv} kVp · ${s.mas} mAs · ${s.angle}° tube<br>Image engine: ${imageEngine}</p>`+(lastReport.notes.length?'<ul>'+lastReport.notes.map(n=>`<li>${n}</li>`).join('')+'</ul>':'<p>Matches the simplified training setup.</p>')+'<p class="small">Synthetic projected anatomy from procedural geometry; not clinically validated. No patient data used. Not for diagnosis.</p>';$('save').textContent='Save record';$('save').disabled=false;$('result').classList.add('open')
  if(reviewMessage){const p=document.createElement('p');p.className='bedside-review-message';p.textContent=reviewMessage;$('report').append(p)}
}
function bedsideReview(g,imageEngine){
  $('filmTitle').textContent='Bedside mobile chest · Image review';
  for(const id of ['close','repeat','save'])$(id).hidden=true;
  $('leave-review').hidden=false;
  const body=$('report');
  body.innerHTML='<h3>Would you accept or repeat?</h3><p>Inspect coverage, alignment and sharpness on the synthetic image before deciding.</p>';
  const options=document.createElement('div');options.className='bedside-task';
  for(const [repeat,label] of [[false,'Accept image'],[true,'Repeat image']]){
    const b=document.createElement('button');b.textContent=label;b.id=repeat?'bedside-repeat':'bedside-accept';
    b.onclick=()=>{
      const usable=lastReport.passed;
      const goodDecision=repeat!==usable;
      const explanation=goodDecision
        ?(usable?'Good image-review decision: accepted the game image.':'Good image-review decision: this image needs correction. This acquisition did not pass.')
        :(usable?'An unnecessary repeat is not the best choice for this game image.':'This game image should be repeated rather than accepted.');
      lastReport.imageReview={choice:repeat?'Repeat':'Accept',correct:goodDecision};
      if(!goodDecision){lastReport.passed=false;lastReport.grade=Math.max(0,lastReport.grade-15);}
      finishExposure(g,imageEngine,explanation);
    };options.append(b);
  }
  body.append(options);$('result').classList.add('open');
}
$('expose').onclick=()=>{if(!sessionMode||!sessionExam||sessionMode==='Simulation'&&!sessionOpen){tab='Exam';render();return}if(sessionOpen&&Date.now()>=deadline){timeoutAttempt();return}if(!s.identified){tab='Exam';render();$('panel').insertAdjacentHTML('afterbegin','<p style="color:#ffb5a2">Verify identity before acquisition.</p>');return}if(mobileExam()&&!bedsideReady()){tab='Exam';render();$('panel').insertAdjacentHTML('afterbegin','<p role="alert" class="bedside-review-message">Safety stop: finish the bedside checks before acquisition.</p>');return}tone('expose');let g=scene();const imageEngine=radiograph(g);lastReport=assess(g);if(sessionMode==='Simulation'){sessionOpen=false;sessionDone=true;}if(mobileExam())bedsideReview(g,imageEngine);else finishExposure(g,imageEngine);};$('close').onclick=()=>{$('result').classList.remove('open');if(sessionDone){tab='Exam';render()}};$('repeat').onclick=()=>{$('result').classList.remove('open');if(sessionDone){tab='Exam';render()}};$('save').onclick=()=>{if(!lastReport)return;let a=JSON.parse(localStorage.getItem('rad3d.records')||'[]');a.push(lastReport);localStorage.setItem('rad3d.records',JSON.stringify(a.slice(-200)));$('save').disabled=true;$('save').textContent='Saved';setTimeout(()=>$('save').textContent='Save record',800)};window.addEventListener('resize',redraw);new ResizeObserver(redraw).observe(C.parentElement);render();redraw();


function closeLabCase(){
  const returnToTrainer=labReturnToTrainer, mode=sessionMode;
  modeMenu();
  if(sessionMode)return false; // The player chose to stay in an active exam or series.
  labReturnToTrainer=null;
  if(returnToTrainer)returnToTrainer();
  else{sessionMode=mode;render();redraw();}
  return true;
}
function leaveImageReview(goHome=false){
  if(!confirm('Leave without completing image review? This image will not pass.'))return;
  if(sessionMode==='Simulation'&&lastReport){
    lastReport={...lastReport,passed:false,grade:0,notes:['Image review was not completed.']};
    recordAttempt(lastReport);
  }
  for(const id of ['close','repeat','save'])$(id).hidden=false;
  $('leave-review').hidden=true;
  $('result').classList.remove('open');
  if(goHome)location.assign('index.html');else closeLabCase();
}
function labBack(){
  const trainer=$('student-trainer');
  if(trainer?.open){trainer.close();return}
  if($('result').classList.contains('open')){
    if(!$('leave-review').hidden)leaveImageReview();else $('close').click();
    return;
  }
  if(labAuxPanel){render();return}
  if(sessionExam){closeLabCase();return}
  if(sessionMode){modeMenu();return}
  location.assign('index.html');
}
$('leave-review').onclick=()=>leaveImageReview();
$('lab-back').onclick=labBack;
$('lab-home').onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  if($('result').classList.contains('open')&&!$('leave-review').hidden){e.preventDefault();leaveImageReview(true);return}
  if(!sessionMode)return;
  e.preventDefault();
  modeMenu();
  if(!sessionMode)location.assign('index.html');
};
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||e.repeat||e.defaultPrevented||$('student-trainer')?.open)return;
  e.preventDefault();labBack();
});
