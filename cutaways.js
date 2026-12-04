/* Original RAD LIFE cutaways. Canvas art only: no requests, audio or game-state writes. */
(() => {
  'use strict';
  const W=320,H=176;
  const scenes={
    'er-rush':{title:'STAT • ER',badge:'01 / CUTAWAY',caption:'Portable on the move. ER doors ahead.',ms:3000,still:.84},
    'clock-in':{title:'CLOCK-IN SPRINT',badge:'02 / CUTAWAY',caption:'Coffee in hand. Made it with one second to spare.',ms:3150,still:.9},
    'elevator':{title:'ELEVATOR STANDOFF',badge:'03 / CUTAWAY',caption:'Two techs, two carts. Both wave the other through.',ms:3350,still:.83},
    'quiet-icu':{title:'QUIET ICU RUN',badge:'04 / CUTAWAY',caption:'A quiet stretch. Just the cart wheels down the ICU corridor.',ms:2900,still:.86},
    'heading-home':{title:'HEADING HOME',badge:'05 / CUTAWAY',caption:'One last look at the hospital before heading home.',ms:2900,still:.83}
  };
  const clamp=(n,lo=0,hi=1)=>Math.max(lo,Math.min(hi,n));
  const ease=(a,b,n)=>{const t=clamp((n-a)/(b-a));return t*t*(3-2*t)};
  const mix=(a,b,p)=>a+(b-a)*p;
  const f=Math.round;
  const color=(x,fallback)=>typeof x==='string'&&/^#[0-9a-f]{3,8}$/i.test(x)?x:fallback;
  function paint(ctx,kind,t,profile,variant){
    const r=(c,x,y,w,h)=>{ctx.fillStyle=c;ctx.fillRect(f(x),f(y),f(w),f(h))};
    const poly=(c,ps)=>{ctx.fillStyle=c;ctx.beginPath();ps.forEach(([x,y],i)=>i?ctx.lineTo(f(x),f(y)):ctx.moveTo(f(x),f(y)));ctx.closePath();ctx.fill()};
    const txt=(s,x,y,c='#e7f1ea',font=8)=>{ctx.fillStyle=c;ctx.font='bold '+font+'px monospace';ctx.textBaseline='top';ctx.fillText(s,f(x),f(y))};
    const wheel=(x,y,spin)=>{r('#101d28',x-5,y-3,10,7);r('#253c49',x-3,y-4,6,9);r('#667f89',x-2,y-2,4,5);r('#a6bbba',x+(spin?1:-1),y-1,1,3);};
    const palette=kind==='er-rush'?['#233645','#3e5965','#536a72','#835454','#ffb386']:
      kind==='clock-in'?['#203b42','#425e63','#6a8380','#4a766d','#a9d79b']:
      kind==='quiet-icu'?['#162a3c','#344a5e','#456578','#334e6d','#90b3d4']:
      kind==='heading-home'?['#273354','#514b66','#7b6876','#855c64','#f7c58e']:['#253846','#405a6a','#647d92','#4b6492','#abbffc'];
    const [ceiling,wall,top,accent,lit]=palette;
    const skin=color(profile?.skin,'#bf815e'), hair=color(profile?.hairColor||profile?.hair,'#41312e');
    const scrub=color(profile?.scrub||profile?.shirt,kind==='er-rush'?'#4caea3':'#659aad');
    const scroll=kind==='elevator'?0:f(mix(0,kind==='quiet-icu'?170:kind==='heading-home'?112:342,ease(0,.78,t)));
    // Corridor tilework and suspended lighting, each drifting at a different depth.
    r(ceiling,0,0,W,H);r(top,0,27,W,8);r(wall,0,35,W,82);
    r('#354b53',0,79,W,2);r(accent,0,82,W,7);r('#263d48',0,89,W,2);
    r('#1d3647',0,116,W,4);r('#3b5b67',0,120,W,56);
    r('#527581',0,121,W,18);r('#486876',0,140,W,17);r('#3e5b68',0,159,W,17);
    for(let i=-1;i<10;i++){
      const x=i*51-scroll%51;
      poly('#284652',[[x,120],[x+1,120],[x-12,176],[x-15,176]]);
      r('#547684',x-5,151,12,1);
      r('#647d81',x,37,1,79);
      r('#182f3d',x-11,6,39,12);r('#75969a',x-9,8,35,6);
      r('#d7e1c8',x-7,8,30,3);r('#a6ccba',x-4,11,24,1);
    }
    r('#3a5261',0,138,W,2);r('#314e5d',0,157,W,2);
    function door(x,y=37){
      r('#223646',x,y,38,79);r('#72888d',x+1,y,37,3);
      r('#536c73',x+4,y+4,30,74);r('#243e4e',x+10,y+12,19,23);
      r('#648a8e',x+12,y+14,15,18);r('#a2b4aa',x+13,y+15,12,1);
      r('#a4b4aa',x+4,y+50,9,2);r('#2c4552',x+34,y+4,2,71);
    }
    if(kind!=='elevator')for(let i=-1;i<6;i++){
      const x=i*104-scroll%104;
      door(x+15);
      r('#223747',x+58,47,30,16);r('#496672',x+59,48,28,14);
      r('#bfd0bd',x+64,51,12,2);r('#769798',x+64,55,17,1);r('#78969a',x+64,58,10,1);
      r('#3c5460',x+88,96,13,20);r('#7e9292',x+90,98,9,3);r('#4d686b',x+91,100,7,13);
    }
    let beat=0;
    function tech(x,y,flip,opts={}){
      const running=opts.running,phase=opts.phase??0,step=running?[0,5,8,4,0,-4,-8,-5][phase%8]:0;
      const bob=running&&phase%4===2?2:0, shift=opts.push?3:running?2:0;
      const cloth=opts.scrub||scrub,outline='#142837',shade='#284b56',highlight='#a3cfcd';
      const face=opts.skin||skin,cap=opts.hair||hair;
      ctx.save();ctx.translate(f(x),f(y-bob));ctx.scale(flip,1);
      // Ground shadow and differently posed stance on alternate gait frames.
      r('#2b4654',-12,3,26,4);r('#263d4b',-9,4,19,3);
      poly(outline,[[-7,-25],[8,-25],[8+step,-5],[11+step,-3],[10+step,1],[4+step,1],[-2+step,-12],[-5-step,-2],[-2-step,0],[-3-step,3],[-11-step,3],[-11-step,-1],[-8,-18]]);
      poly(cloth,[[-6,-25],[6,-24],[5+step,-10],[7+step,-3],[4+step,-3],[-1+step,-12],[-5-step,-3],[-8-step,-3]]);
      r('#d9d9c8',6+step,-4,7,3);r('#a7b8b3',5+step,-1,8,1);r('#c4d2ce',-11-step,-1,8,3);
      poly(outline,[[-9,-40],[-4+shift,-45],[7+shift,-43],[11+shift,-37],[9,-21],[-8,-20],[-11,-24]]);
      poly(cloth,[[-8,-39],[-3+shift,-43],[7+shift,-42],[9+shift,-37],[7,-24],[-7,-23],[-9,-27]]);
      poly(shade,[[-7,-38],[-5,-40],[-2,-26],[-6,-24],[-8,-27]]);
      r(highlight,-5,-37,2,9);r('#172d38',2,-35,4,5);r('#f3edcc',3,-34,3,4);
      const skinShade='#805445';
      if(opts.push){
        poly(outline,[[7,-40],[12,-40],[19,-32],[28,-32],[30,-28],[27,-25],[17,-27],[10,-31]]);
        poly(face,[[9,-37],[12,-38],[19,-31],[28,-31],[28,-27],[18,-28],[11,-31]]);
      }else if(opts.gesture){
        poly(outline,[[8,-40],[13,-42],[18,-53],[23,-55],[26,-52],[23,-48],[20,-38],[10,-33]]);
        poly(face,[[10,-40],[14,-41],[19,-52],[23,-53],[24,-51],[21,-47],[18,-39],[11,-35]]);
      }else{
        const elbow=running?13+(step>0?2:-2):12;
        poly(outline,[[9,-40],[13,-40],[elbow,-32],[20,-34],[22,-31],[21,-27],[elbow,-27],[9,-32]]);
        poly(face,[[10,-39],[12,-38],[elbow,-31],[20,-32],[20,-28],[elbow,-28],[10,-32]]);
      }
      r(outline,shift-4,-57,17,13);r(face,shift-3,-55,14,11);r(face,shift+1,-46,7,4);
      r(skinShade,shift+9,-51,4,4);r(face,shift+10,-51,4,2);r('#19303d',shift+9,-52,2,1);
      r(cap,shift-5,-58,17,5);r(cap,shift-5,-54,5,6);r('#81685a',shift-4,-57,11,1);
      if(opts.coffee){const y=-38; r(outline,16,y-2,12,12);r('#eed9ac',17,y,9,8);r('#a06b51',18,y+3,7,3);r('#f7f1d5',16,y-2,11,3);r('#faf1da',20,y+1,2,2);}
      ctx.restore();
    }
    function portable(x,y,flip,frame=0){
      ctx.save();ctx.translate(f(x),f(y));ctx.scale(flip,1);
      r('#233f4f',-6,-19,20,19);r('#243847',-4,-19,26,17);r('#c6d3c9',-2,-18,23,13);
      r('#8da6a8',-1,-13,19,6);r('#6e9096',-4,-8,26,5);r('#d6e6d9',-3,-17,22,2);
      r('#35555f',3,-14,7,5);r('#8de1b4',4,-13,5,2);r('#f3ca75',12,-12,2,2);
      r('#425967',-10,-24,7,4);r('#adbfbc',-9,-23,7,2);
      r('#273b49',14,-44,5,27);r('#b4c3c1',15,-44,3,25);
      r('#354a53',14,-48,16,5);r('#bccbca',16,-47,13,3);
      r('#263d4c',26,-46,12,9);r('#a9bec1',27,-45,10,6);r('#dbc987',29,-39,7,2);
      wheel(1,-1,frame%2);wheel(18,-1,frame%2);
      ctx.restore();
    }
    if(kind==='er-rush'){
      const gate=f(mix(398,225,ease(.38,.9,t))),open=f(17*ease(.74,.96,t));
      r('#222f39',gate-8,35,91,82);r('#8e6668',gate-6,36,87,80);
      r('#182632',gate,42,74,75);r('#a6726c',gate,39,74,3);
      r('#bbd3b7',gate+2,48,70,22);r('#536c6d',gate+2,70,70,47);
      for(const [x,w] of [[gate-open,36],[gate+38+open,36]]){
        r('#834752',x,45,w,73);r('#ba6d66',x+2,45,w-4,64);r('#633d4e',x+2,108,w-4,7);
        r('#432e40',x+8,54,21,23);r('#819c9d',x+10,56,17,19);r('#a9bab1',x+11,57,14,2);
        r('#e0d1ae',x+4,88,w-8,3);
      }
      r('#3f303b',gate-3,17,80,19);r('#f48265',gate-1,18,76,15);txt('EMERGENCY',gate+11,22,'#321e25',10);
      r('#ffcf90',gate-10,39,3,3);r('#ffcf90',gate+81,39,3,3);
      const x=f(mix(47,219,ease(0,1,t))), run=t<.93;
      beat=Math.floor(t*37);
      tech(x,140,1,{push:true,running:run,phase:beat});
      portable(x+35,141,1,beat);
      if(t<.83)for(let i=0;i<4;i++){const d=(beat*3+i*11)%38;r(i%2?'#729c98':'#9bb4ab',x-15-d,117+i*7,8+i*2,1)}
    }else if(kind==='clock-in'){
      const x=f(mix(43,239,ease(0,.92,t))), dest=f(mix(405,258,ease(.22,.79,t))),success=t>.78;
      r('#203943',dest-9,34,55,75);r('#77948e',dest-7,36,51,72);
      for(let y=44;y<103;y+=8)r('#577b7a',dest-6,y,49,1);
      r('#172e36',dest,56,29,37);r(success?'#9bd791':'#aac4ae',dest+3,59,23,10);
      r('#609482',dest+4,60,4,2);r('#637c76',dest+4,73,21,12);
      for(let i=0;i<3;i++)for(let j=0;j<3;j++)r('#c1cdac',dest+5+i*6,74+j*4,4,2);
      r(success?'#79e48c':'#b79465',dest+24,88,2,2);
      r('#263f45',dest-30,11,75,21);r('#102832',dest-28,13,71,16);
      txt(success?'07:59:59':'07:59:'+String(56+Math.floor(t*4)),dest-23,16,lit,13);
      txt('TIME CLOCK',dest-5,100,'#19343b',7);
      beat=Math.floor(t*41);tech(x,143,1,{running:t<.78,phase:beat,coffee:true,gesture:success});
      if(!success)for(let i=0;i<3;i++){const d=(beat*5+i*12)%38;r('#a0bca4',x-15-d,124+i*7,5+i*4,1)}
      if(success){r('#254c45',209,44,40,13);txt('ON TIME',213,47,'#a6e1a7',8);}
    }else if(kind==='quiet-icu'){
      const x=f(mix(55,208,ease(0,1,t))),gate=244;
      r('#213348',gate,32,63,89);r('#536981',gate+4,36,54,80);
      r('#1d3047',gate+12,42,37,47);r('#527687',gate+14,45,33,40);
      r('#88b9b5',gate+15,51,31,1);r('#afdbcb',gate+14,93,7,3);
      r('#233b53',gate+7,18,47,15);txt('ICU',gate+22,21,'#addef6',10);
      const frame=Math.floor(t*18);
      tech(x,143,1,{push:true,running:t<.98,phase:frame});
      portable(x+34,143,1,frame);
      r('#344f71',0,4,W,11);
      for(let i=15;i<W;i+=80)r('#8299a88b',i,7,22,2);
    }else if(kind==='heading-home'){
      r('#1e2342',0,0,W,112);
      r('#4c4260',0,53,W,48);r('#985d64',0,77,W,24);
      r('#c28c7f',0,89,W,10);
      poly('#e6b38b',[[258,59],[268,62],[274,72],[271,82],[261,86],[251,82],[246,73],[250,64]]);
      r('#252b46',0,105,W,71);
      r('#363b54',0,119,W,25);r('#42455a',0,144,W,16);
      for(let x=12;x<W;x+=36)r('#777181',x,150,17,2);
      r('#313758',0,33,151,85);r('#534a65',3,37,141,79);r('#2a3450',0,94,151,24);
      r('#293250',17,45,113,13);txt('RAD LIFE HOSPITAL',28,48,'#e3c5ae',8);
      for(let x=10;x<139;x+=22){r('#29344c',x,64,14,18);r('#9b7b7a',x+2,66,10,14);r('#ead3ae',x+3,67,8,4);}
      r('#26364d',72,89,33,29);r('#648796',76,92,25,26);r('#344c5f',88,92,2,26);
      const x=f(mix(98,246,ease(0,1,t))),frame=Math.floor(t*21);
      tech(x,143,1,{running:t<.96,phase:frame,gesture:variant==='good'&&t>.65});
      if(t>.66&&variant==='good'){r('#4d435d',187,50,70,13);txt('SEE YOU TOMORROW',190,53,'#f6d7b0',7);}
      if(t>.66&&variant==='tough'){r('#4d435d',184,50,74,13);txt('THAT WAS A SHIFT',189,53,'#f6d7b0',7);}
    }else{
      const open=f(44*ease(.13,.49,t)),cool='#82a4ba';
      r('#182a3c',108,25,104,103);r('#8698af',111,28,98,98);r('#213349',116,33,88,93);
      r('#314657',119,36,83,87);r('#597b8d',121,44,79,65);
      r('#90aeb2',124,46,73,2);r('#3d5e73',124,82,73,3);r('#395568',122,105,77,18);
      for(let i=0;i<5;i++)r('#678d9c',126,111+i*2,68,1);
      ctx.save();ctx.beginPath();ctx.rect(116,33,88,94);ctx.clip();
      for(const dx of [116-open,160+open]){
        r('#5c748e',dx,33,44,91);r('#8796ac',dx+2,36,41,85);r('#a1afc0',dx+5,36,3,85);
        r('#7488a3',dx+12,37,3,84);r('#3c5269',dx+42,33,2,91);
      }
      ctx.restore();
      r('#91aab6',116,124,88,3);r('#566e82',113,128,94,3);
      r('#172e45',139,11,42,13);txt('▲  2',148,13,lit,10);
      r('#1d364b',215,61,10,24);r(cool,217,64,6,6);r('#6fb79a',219,66,2,2);r(cool,217,74,6,6);
      const enter=ease(.06,.5,t),wait=t>.48, step=Math.floor(t*37);
      const turn=variant==='right-first';
      const lx=f(mix(21,78,enter)),rx=f(mix(302,244,enter));
      portable(lx+34,146,1,step);portable(rx-33,146,-1,step);
      tech(lx,145,1,{running:!wait,gesture:wait&&t>(turn?.71:.54),phase:step});
      tech(rx,145,-1,{running:!wait,gesture:wait&&t>(turn?.54:.71),phase:step+3,scrub:'#b484b7',skin:'#93634f',hair:'#252a35'});
      if(t>.55){r('#1b3042',53,59,47,14);txt('AFTER YOU',56,63,'#d9ece7',8);r('#1b3042',224,59,43,14);txt('YOU GO!',228,63,'#e8dcf6',8);}
    }
    // Foreground edge and film-like borders, drawn as original pixel shapes.
    r('#0e202e',0,171,W,5);r('#4c6975',0,170,W,1);r('#111e2a',0,0,W,3);
    r('#75818b',0,4,12,1);r('#75818b',308,4,12,1);
  }

  let active;
  function node(tag,cls,content){
    const out=document.createElement(tag);if(cls)out.className=cls;if(content)out.textContent=content;return out;
  }
  function play(kind,options={}){
    const config=Object.hasOwn(scenes,kind)&&scenes[kind];
    if(!config||!document.body)return Promise.resolve('unavailable');
    if(active)return Promise.resolve('busy');
    if(document.hidden)return Promise.resolve('hidden');
    return new Promise(resolve=>{
      const focus=document.activeElement;
      const dialog=node('dialog','rad-cutaway'), layout=node('div','rad-cutaway__layout');
      const card=node('section','rad-cutaway__card'),bar=node('header','rad-cutaway__bar');
      const title=node('h2','rad-cutaway__title',config.title),badge=node('span','rad-cutaway__badge',config.badge);
      const canvas=node('canvas','rad-cutaway__canvas'),foot=node('footer','rad-cutaway__foot');
      const caption=node('p','rad-cutaway__caption',config.caption),skip=node('button','rad-cutaway__skip','Skip');
      const progress=node('div','rad-cutaway__progress'),fill=node('span');
      title.id='rad-cutaway-title';caption.id='rad-cutaway-caption';skip.type='button';
      dialog.dataset.kind=kind;dialog.setAttribute('aria-labelledby',title.id);dialog.setAttribute('aria-describedby',caption.id);
      dialog.setAttribute('aria-modal','true');dialog.setAttribute('role','dialog');
      canvas.setAttribute('aria-hidden','true');canvas.width=W;canvas.height=H;
      progress.setAttribute('aria-hidden','true');progress.append(fill);
      bar.append(title,badge);foot.append(caption,skip);card.append(bar,canvas,foot,progress);layout.append(card);dialog.append(layout);
      const ctx=canvas.getContext('2d');if(!ctx){resolve('unavailable');return}
      ctx.imageSmoothingEnabled=false;
      const motion=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
      const duration=motion?1250:config.ms;
      const started=performance.now();let frame=0,timeout=0,finished=false;
      const onKey=e=>{
        if(!['Escape','Enter',' ','Spacebar'].includes(e.key))return;
        e.preventDefault();e.stopImmediatePropagation();finish('skipped');
      };
      const onVisibility=()=>{if(document.hidden)finish('hidden')};
      function finish(reason){
        if(finished)return;finished=true;cancelAnimationFrame(frame);clearTimeout(timeout);
        window.removeEventListener('keydown',onKey,true);document.removeEventListener('visibilitychange',onVisibility);
        if(typeof dialog.close==='function'&&dialog.open)dialog.close();
        dialog.remove();active=null;
        if(focus?.isConnected)try{focus.focus({preventScroll:true})}catch{}
        resolve(reason);
      }
      function tick(now){
        if(finished)return;
        const t=clamp((now-started)/duration);
        paint(ctx,kind,t,options?.profile,options?.variant);fill.style.transform='scaleX('+t+')';
        if(t>=1)finish('completed');else frame=requestAnimationFrame(tick);
      }
      active={finish};
      dialog.addEventListener('cancel',e=>{e.preventDefault();finish('skipped')});
      dialog.addEventListener('click',e=>{e.stopPropagation();finish('skipped')});
      window.addEventListener('keydown',onKey,true);document.addEventListener('visibilitychange',onVisibility);
      document.body.append(dialog);
      try{dialog.showModal()}catch{dialog.setAttribute('open','')}
      skip.focus({preventScroll:true});
      paint(ctx,kind,motion?config.still:0,options?.profile,options?.variant);
      if(!motion)frame=requestAnimationFrame(tick);
      timeout=setTimeout(()=>finish('completed'),duration+100);
    });
  }
  window.RadCutaways=Object.freeze({play,cancel:()=>active?.finish('cancelled')});
})();
