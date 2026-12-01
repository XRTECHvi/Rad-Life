
/* Core rebuild preview. New authored room art; independent save namespace. Fictional simulation. */
const coreBase={renderExam,assign,move,menu,draw,evaluation,expose};
function coreData(){if(!S)return;S.incidentLog??=[];S.directionLog??=[];S.directionDay??={day:0,count:0};S.nearMisses??=0;S.coreWarnings??=0}
const coreRoom=new Image();coreRoom.src='exam-room.webp';
coreRoom.onload=()=>{if($('coreScene'))coreSceneDraw()};
function coreRect(g,x,y,w,h,top,bottom,edge='#253b4b'){let a=g.createLinearGradient(x,y,x,y+h);a.addColorStop(0,top);a.addColorStop(1,bottom||top);g.fillStyle=edge;g.fillRect(x-1,y-1,w+2,h+2);g.fillStyle=a;g.fillRect(x,y,w,h);g.fillStyle='#ffffff35';g.fillRect(x+1,y+1,w-2,1)}
function corePoly(g,pts,col,stroke='#293b48'){g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=col;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=1.5;g.stroke()}}
function coreOval(g,x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill()}
function corePatient(g,x,y,upright,skin='#d4a17d',hair='#44342e',pose='',bed=false){
 g.save();g.translate(x,y);
 // Draw patient and clothing as distinct shaded sprite layers.
 let gown='#73b2b7',dark='#427781',light='#b1d0ca';
 if(upright){coreOval(g,0,85,24,5,'#132f4055');coreRect(g,-17,35,15,45,'#7b94a2','#495d78');coreRect(g,2,35,15,45,'#7b94a2','#495d78');coreRect(g,-20,77,20,7,'#e6e2d4','#84919a');coreRect(g,1,77,22,7,'#e6e2d4','#84919a');corePoly(g,[[-19,-18],[18,-18],[25,34],[-25,34]],gown);corePoly(g,[[-19,-16],[-26,-8],[-31,27],[-23,32],[-15,5]],skin);corePoly(g,[[19,-16],[26,-8],[31,27],[23,32],[15,5]],skin);coreRect(g,-4,-27,9,10,skin,skin);coreOval(g,0,-41,15,18,skin);corePoly(g,[[-15,-44],[-15,-53],[-8,-59],[7,-59],[15,-52],[16,-40],[10,-46],[-7,-49]],hair);g.fillStyle='#27313b';g.fillRect(-8,-43,3,2);g.fillRect(6,-43,3,2);g.fillStyle='#a26c5e';g.fillRect(-3,-34,6,2);g.fillStyle=light;g.fillRect(-16,-11,2,37);g.fillStyle=dark;g.fillRect(15,-7,3,37);}
 else {coreOval(g,-111,-14,18,17,skin);corePoly(g,[[-128,-16],[-128,-28],[-117,-34],[-103,-32],[-94,-22],[-104,-21],[-111,-25],[-123,-23]],hair);g.fillStyle='#5e4140';g.fillRect(-106,-17,3,2);g.fillStyle='#ae765f';g.fillRect(-97,-11,6,2);coreRect(g,-97,-16,11,14,skin,skin);corePoly(g,[[-87,-27],[-59,-31],[-12,-22],[27,-12],[21,8],[-81,8],[-94,-3]],gown);corePoly(g,[[-83,-24],[-60,-25],[-18,-18],[-13,-11],[-48,-10],[-82,-13]],light,null);corePoly(g,[[19,-14],[76,-13],[112,-6],[114,9],[73,10],[22,8]],'#819ba6');corePoly(g,[[20,-2],[76,-1],[113,4],[114,11],[22,12]],'#506f83',null);corePoly(g,[[111,-8],[124,-7],[131,-4],[130,8],[111,10]],skin);corePoly(g,[[-77,-15],[-64,-13],[-29,-5],[-3,-7],[6,-4],[5,4],[-28,5],[-67,-1],[-80,-5]],skin);g.fillStyle='#b98168';g.fillRect(-57,-2,24,2);if(pose.toLowerCase().includes('lateral')||pose.toLowerCase().includes('side')){corePoly(g,[[35,-11],[65,-28],[87,-25],[110,-2],[99,6],[82,-12],[64,-14],[48,7]],'#a1b7bd');}if(bed){corePoly(g,[[1,-17],[42,-14],[111,-10],[118,12],[0,13]],'#9cc2c5');g.fillStyle='#d2e0d9';g.fillRect(4,-16,3,24);}}
 g.restore();
}
function coreSceneDraw(){
 let c=$('coreScene');if(!c||!active||!S?.order)return;let g=c.getContext('2d');let a=active,o=S.order,e=o.exam;
 let tall=matchMedia('(orientation: portrait)').matches;c.height=tall?350:270;g.clearRect(0,0,560,c.height);g.imageSmoothingEnabled=false;
 let backdrop=(typeof sceneImages!=='undefined'&&o.port)?sceneImages[S.location==='er'?'er':'inpatient']:coreRoom;if(backdrop.complete&&backdrop.naturalWidth)g.drawImage(backdrop,0,0,560,c.height);else{g.fillStyle='#41646d';g.fillRect(0,0,560,c.height)}
 g.save();if(tall)g.translate(0,56)
 let upright=(/upright|standing|facing|erect/i.test(a.position||'')||(e.n==='Chest'&&a.position==='Lateral'))&&!o.port;let bed=o.port,baseY=202,px=280;
 coreOval(g,282,253,155,9,'#172d3855');
 if(upright){coreRect(g,395,76,15,170,'#b3c9cc','#627c88');coreRect(g,368,92,53,100,'#b9d1d1','#698b96');coreRect(g,374,100,41,83,'#2c5161','#172f3d');corePatient(g,333,155,true,o.patient[3],o.patient[2],a.position);}
 else {
 if(bed){coreRect(g,139,193,282,19,'#b6ced0','#6c919b');coreRect(g,149,211,12,29,'#9bafb5','#4b6677');coreRect(g,397,211,12,29,'#9bafb5','#4b6677');coreRect(g,150,228,252,6,'#a4b8be','#5e7886');for(let x of [154,405]){coreOval(g,x,244,9,9,'#263947');coreOval(g,x,244,4,4,'#a1aeb5')}coreRect(g,131,175,8,36,'#d1dddc','#76969b');coreRect(g,422,178,8,32,'#d1dddc','#76969b');}
 else {coreRect(g,155,195,253,15,'#bacbcc','#71929e');coreRect(g,237,210,88,37,'#a8bfc3','#5b7c8a');coreRect(g,218,245,126,6,'#ccd8d4','#657d87');}
 coreRect(g,145,185,276,12,'#e6e9db','#8caaa9');coreRect(g,149,181,41,11,'#f1efe3','#b7c9c4');
 let region=e.region;let target=region==='chest'?223:region==='abdomen'?271:/ankle|foot|knee|femur/.test(region)?352:/hand|wrist|elbow/.test(region)?265:228;
 let offset=(a.center&&a.center!==rules().center)?38:0;
 coreRect(g,target-31+offset,183-a.oid*1.1,62,7,'#638c99','#304f60');
 corePatient(g,282,177-a.oid*.6,false,o.patient[3],o.patient[2],a.position,bed);
 if(a.protection==='Shield obscures anatomy'){corePoly(g,[[245,153],[290,153],[302,180],[242,181]],'#65708a');coreRect(g,248,157,42,3,'#a3aec5','#758096');}
 if(bed){coreRect(g,160,169,86,4,'#c7d7d9','#859fa8');coreRect(g,167,174,3,14,'#adc3c8','#6b8691');coreRect(g,239,174,3,14,'#adc3c8','#6b8691');}
 if(a.marker&&a.markerPlace!=='Outside field'){let mx=a.markerPlace==='Over anatomy'?target:target-39;coreRect(g,mx,183,12,10,'#e3d8b8','#ad9b73');g.font='bold 8px monospace';g.fillStyle='#253544';g.fillText(a.marker,mx+3,191)}
 }
 let centerTarget=upright?333:((e.region==='chest')?223:(e.region==='abdomen')?271:/ankle|foot|knee|femur/.test(e.region)?352:265);let badCenter=a.center&&a.center!==rules().center?37:0;let tx=upright?Math.max(140,238-(a.sid-40)*2)+badCenter:centerTarget+badCenter,ty=upright?127:Math.max(58,125-(a.sid-40)*1.5);let angle=(a.angle||0)*Math.PI/180+(upright?-Math.PI/2:0);
 if(bed){coreRect(g,67,180,57,51,'#cbd8d4','#6a8f9b');coreRect(g,76,185,37,19,'#305565','#182e3d');coreRect(g,83,190,20,3,'#83e3b4','#448f86');coreOval(g,79,235,8,8,'#243744');coreOval(g,115,235,8,8,'#243744');coreRect(g,96,66,8,112,'#c8d6d5','#6a8e9a');coreRect(g,99,66,tx-99,8,'#d2dcd7','#7896a0');coreRect(g,tx-5,66,10,Math.max(4,ty-66),'#b5cbcb','#6a8895')}
 else {coreRect(g,90,25,361,7,'#d2d9d4','#75929d');coreRect(g,tx-13,30,26,10,'#a8bfc5','#657e8c');coreRect(g,tx-6,40,12,Math.max(5,ty-40),'#c9d6d4','#7b9ba3');}
 g.save();g.translate(tx,ty);g.rotate(angle);coreRect(g,-29,-14,58,27,'#e4e9df','#92abb4');coreRect(g,-22,-9,17,11,'#476574','#283f50');coreRect(g,-18,-6,9,2,'#88dfb7','#62a08e');coreRect(g,-14,13,28,12,'#a6bbc1','#647f8d');coreRect(g,-11,25,22,4,'#233c47','#142a34');
 let width=a.collimation==='Clipped anatomy'?15:a.collimation==='Too wide'?75:42;let len=upright?Math.max(55,385-tx):Math.max(30,179-ty);corePoly(g,[[-10,29],[10,29],[width,len],[-width,len]],'#fff0a533',null);g.strokeStyle='#ffde89';g.setLineDash([4,3]);g.beginPath();g.moveTo(0,29);g.lineTo(0,len);g.stroke();g.restore();
 g.fillStyle='#142d39e8';g.fillRect(7,7,188,23);g.font='bold 12px monospace';g.fillStyle='#e7e5cd';g.fillText(`${a.angle||0}°   SID ${a.sid} in   OID ${a.oid} in`,12,22);
 if(o.fallRisk){g.fillStyle='#9e6824';g.fillRect(414,8,136,20);g.fillStyle='#fff0c7';g.font='bold 11px monospace';g.fillText('FALL RISK'+(o.transferSafe?' · HELP':''),419,22)}
 g.restore();
}
function coreSceneInsert(){
 if(!active||!S?.order||!['position','geometry'].includes(active.stage))return;
 let body=OVER.querySelector('.body');if(!body)return;OVER.classList.add('core-exam');let scene=document.createElement('div');scene.className='core-scene';scene.innerHTML='<canvas id="coreScene" width="560" height="270" aria-label="Patient and movable X-ray tube"></canvas>';body.prepend(scene);
 body.addEventListener('input',coreSceneDraw);body.addEventListener('change',e=>{coreSceneDraw();if(e.target.matches('input[type=range]')&&audioUnlocked&&S.settings.sound){let a=new Audio('sfx-tube.wav');a.volume=.35;a.play().catch(()=>{})}});
 coreSceneDraw();
}
assign=function(){coreBase.assign();coreData();let o=S?.order;if(o&&!o.riskAssigned){o.riskAssigned=true;o.fallRisk=o.category==='difficult'||(o.category==='normal'&&Math.random()<.045);o.transferSafe=false;save()}};
function coreIncident(kind){coreData();let o=S.order,a=active;let injury=kind==='fall';let record={day:S.day,exam:o.exam.n,patient:o.patient[0],trainer:o.trainer,kind,review:'Pending'};S.incidentLog.unshift(record);S.incidentLog=S.incidentLog.slice(0,100);S.incidents??=[];S.incidents.push(`Day ${S.day}: ${kind} during ${o.exam.n}; safety review.`);if(injury){S.complaints++;change('patients',-16);change('clinical',-12);change('management',-12);S.stress=clamp(S.stress+22);S.coreWarnings++;S.gradeLog??=[];S.gradeLog.unshift({n:o.exam.n,q:0,day:S.day,errors:['Unsafe transfer: patient fall']});note('Patient fall during '+o.exam.n+'; exam stopped, team notified.');}
 else{S.nearMisses++;change('clinical',-5);S.stress=clamp(S.stress+8);note('Near miss: unsafe transfer during '+o.exam.n);}
 save();dialog(injury?'Patient fall · safety event':'Near miss · safety event',trainer(),injury?'Stop the exam. The patient fell. The care team is responding. We need an incident report.':'The patient nearly lost balance. We stopped the transfer before an injury. What do you do?',['Report honestly and participate in review','Ask for support and clarify the incident','Minimize the event'],i=>{record.review=i===2?'Escalated':'Reported';if(i===2){change('management',-8);S.coreWarnings++;}else{change('team',4);xp(15)}if(injury){let examName=o.exam.n;active=null;S.order=null;S.portable=false;save();outcome('Exam stopped',`No competency credit for ${examName}. The clinical team takes over. Incident recorded for your next evaluation.`,()=>{if(S.minute>=(S.shiftEnd||900))endShift();else{assign();closePanel()}})}else{o.transferSafe=true;save();outcome('Safety correction','You coordinate assistance before proceeding. The near miss stays on your record.',renderExam)}})}
function coreTransfer(){
 let o=S.order;dialog('Fall-risk transfer',trainer(),`The patient has a fall-risk flag and needs assistance moving ${o.port?'at the bedside':'onto the examination table'}. Your assignment is waiting.`,['Request a second tech / care team assistance','Keep patient supported and coordinate a modified exam','Attempt the transfer alone to save time'],i=>{o.transferDecision=true;if(i!==2){o.transferSafe=true;active.collab=true;change('team',5);xp(12);save();outcome('Team assistance','You coordinate safe positioning with the team. No penalty for requesting help.',renderExam)}else{if(Math.random()<.55)coreIncident('fall');else coreIncident('near miss')}},'neutral');
}
renderExam=function(){if(active&&S?.order?.fallRisk&&!S.order.transferDecision&&active.stage==='position')return coreTransfer();coreBase.renderExam();coreSceneInsert()};
const coreVisitors=[
 ['Lost visitor','Excuse me! Where is the cafeteria?','Cafeteria','Visitor directions'],
 ['Worried daughter','I’m looking for the ICU. Is it upstairs?','Inpatient / floor 2','Visitor directions'],
 ['New employee','My orientation said X-ray. Where do I go?','X-ray','New hire'],
 ['Delivery driver','Where can I drop off these supplies?','Supplies','Delivery'],
 ['Hungry resident','Please tell me there is coffee somewhere in this building.','Coffee cart','Coffee emergency'],
 ['Transporter Lee','Do you know where the elevator is?','Elevator','Transport'],
 ['Lost student','I have my first OR rotation. Where do I go?','OR / Fluoro','Student directions'],
 ['Confused visitor','Is there somewhere I can find the nurse station?','Nurse station','Visitor directions']
];
let coreWalk=0,coreLastEncounter=0;
function coreDirection(){
 coreData();if(S.directionDay.day!==S.day)S.directionDay={day:S.day,count:0};
 if(S.directionDay.count>=2)return;let pool=coreVisitors.filter(v=>!S.directionLog.slice(0,5).some(d=>d.name===v[0]));let v=pick(pool.length?pool:coreVisitors);if(!v)return;
 S.directionDay.count++;coreLastEncounter=performance.now();
 let p={n:v[0],hair:pick(['#44382e','#655447','#342e33']),skin:pick(['#d0a07e','#a97c60','#e2b391']),shirt:'#8796b7'};
 let opts=['Give helpful directions','Offer to escort if workload allows','Tell them to ask at the desk','Say: “I’m lost too.”'];
 dialog(v[3],p,v[1],opts,i=>{
 let t=[`You explain how to find ${v[2]}.`, `You coordinate directions to ${v[2]} and spend a little time helping.`, 'You refer them to the information desk.', 'They laugh nervously. You point them to the information desk.'][i];
 if(i===1){S.minute+=3;change('team',3);change('patients',4);xp(18)}else if(i===0){change('patients',3);xp(10)}else if(i===3){change('humor',5);change('patients',-1)}
 S.directionLog.unshift({day:S.day,name:v[0],choice:opts[i],target:v[2]});S.directionLog=S.directionLog.slice(0,60);save();outcome('Hallway encounter',t,closePanel);
 },'neutral')
}
move=function(dx,dy){coreBase.move(dx,dy);if(!S||!OVER.hidden||active||dialogState||S.mode==='tycoon'||!['main','icu','er','ct','ir'].includes(S.location))return;coreWalk+=Math.hypot(dx,dy);if(coreWalk>190&&performance.now()-coreLastEncounter>22000){coreWalk=0;coreLastEncounter=performance.now();if(Math.random()<.45)coreDirection()}};
function coreIncidents(page=0){coreData();let list=S.incidentLog;if(!list.length)return panel('Safety record','<p>No incidents recorded in this career.</p>');page=clamp(page,0,list.length-1);let r=list[page];panel('Safety record',`<div class="line"><b>${esc(r.kind.toUpperCase())}</b><br>Day ${r.day} · ${esc(r.exam)}<br>${esc(r.patient)} · ${esc(r.trainer||'Team')}<br>Review: ${esc(r.review)}</div><p>Falls: ${list.filter(x=>x.kind==='fall').length} · Near misses: ${S.nearMisses}</p>`,`<button onclick="coreIncidents(${Math.max(0,page-1)})">‹</button><small>${page+1}/${list.length}</small><button onclick="coreIncidents(${Math.min(list.length-1,page+1)})">›</button>`)}
menu=function(k,p=0){coreData();if(k==='incidents')return coreIncidents(p);coreBase.menu(k,p);if(k==='phone'&&!OVER.hidden){let g=OVER.querySelector('.grid');if(g){let b=document.createElement('button');b.textContent='Safety record';b.onclick=()=>coreIncidents();g.append(b)}}};
evaluation=function(){coreData();if(S.incidentLog.length){note('Evaluation safety history: '+S.incidentLog.filter(x=>x.kind==='fall').length+' falls, '+S.nearMisses+' near misses.');let old=dialog;dialog=function(title,p,line,opts,done,...rest){return old(title,p,line+` Safety review: ${S.incidentLog.filter(x=>x.kind==='fall').length} falls, ${S.nearMisses} near misses.`,opts,done,...rest)};try{coreBase.evaluation()}finally{dialog=old}}else coreBase.evaluation()};

const mapArt={};
for(let n of ['cabinet','cart','lead','monitor','floor']){let im=new Image();im.src=n==='floor'?'map-floor.png':'map-'+n+'.webp';mapArt[n]=im;im.onload=()=>{worldCache=null}}
const coreBackground=worldBackground;
worldBackground=function(sy){
 let c=coreBackground(sy);if(!S||!['main','icu','er'].includes(S.location)||S.settings.graphics==='Classic'||c.dataset.coreArt)return c;
 if(!Object.values(mapArt).every(im=>im.complete&&im.naturalWidth))return c;
 const g=c.getContext('2d');g.imageSmoothingEnabled=false;let y1=Math.round(119*sy),y2=Math.round(178*sy);
 // Layer a patterned central corridor, leaving station locations and room geometry intact.
 g.fillStyle=g.createPattern(mapArt.floor,'repeat');g.fillRect(0,y1,384,y2-y1);
 for(let x=0;x<384;x+=64){g.fillStyle='#799d9a';g.fillRect(x+4,y1+4,55,2);g.fillStyle='#d5dfcc';g.fillRect(x+4,y2-5,55,2)}
 for(let s of locations[S.location].spots){let [x,y,n,k]=s,Y=y*sy;if(k==='exam'||k==='or'||k==='erHelp'){g.drawImage(mapArt.cabinet,x-54,Y-28,18,33);g.drawImage(mapArt.cart,x+32,Y+5,22,25);g.drawImage(mapArt.monitor,x+34,Y-27,19,24);if(k==='or')g.drawImage(mapArt.lead,x-54,Y+5,10,31)}}
 c.dataset.coreArt='1';return c
};
