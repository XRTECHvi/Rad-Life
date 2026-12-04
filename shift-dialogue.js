/* Torso-up hospital conversations, with optional authored encounters in both careers. */
(() => {
  'use strict';
  const scenes = [
    {
      id:'phone',title:'Phone at the station',kind:'Coworker',actor:{n:'Imani Brooks',skin:'#a86d50',hair:'#362933',shirt:'#51877d'},
      opening:'Imani is on their phone beside an untouched transport list. They lower their voice when you walk up. You can’t hear whether the conversation is personal or work-related.',
      options:[
        ['Ask what’s going on','Check whether they need help and what’s still open.','It’s a message from Transport about a schedule change. Imani shares the update and agrees on who will cover the room.',6,'team','coverage'],
        ['Ask the lead to confirm coverage','Ask the charge team to confirm coverage before switching rooms.','The lead confirms the room still needs coverage. Imani was waiting on that same answer.',4,'team','coverage'],
        ['Accuse them of avoiding work','Tell them the rest of the team is carrying the load.','Imani puts the phone away but stops sharing updates with you. You still don’t know what the call was about.',-4,'team']
      ]
    },
    {
      id:'sleep',title:'Eyes closed in the lounge',kind:'Coworker',actor:{n:'Mateo Cruz',skin:'#b57b58',hair:'#392c30',shirt:'#576d91'},
      opening:'Mateo is slumped in a lounge chair with his eyes closed. A partner says he is usually quick to help. The evening schedule doesn’t say whether he’s still on his break.',
      options:[
        ['Quietly check in and ask the lead','Check how he’s doing, then confirm the break and coverage with your preceptor.','Mateo had just finished an overnight callback and is on an approved break. The lead confirms coverage.',6,'team','coverage'],
        ['Find backup without assuming','Cover the work you can safely do and coordinate backup for the rest.','The work is covered without interrupting an approved break. Mateo thanks you later for checking the schedule first.',4,'team','coverage'],
        ['Tell the room he’s sleeping on the job','Call him out before checking his status.','Mateo hears the accusation and pulls back. The supervisor clarifies that his break was approved.',-5,'team']
      ]
    },
    {
      id:'waiting',title:'The long wait',kind:'Patient',actor:{n:'Jo Hart',skin:'#d39a7c',hair:'#73625c',shirt:'#8497ae'},
      opening:'Jo has been waiting long enough that the waiting-room TV has replayed the weather twice. When you say hello, they ask if the team forgot them.',
      options:[
        ['Acknowledge the wait and ask what would help','Acknowledge the wait and check what update you can give.','Jo relaxes a little after hearing what you can verify. They ask for a quieter place to wait.',6,'patients'],
        ['Ask your preceptor for an update','Check the queue and have the team follow up.','The team finds the status and returns with a clear update. Jo appreciates not having to ask again.',4,'patients'],
        ['Promise something you can’t confirm','Say it’ll be another two minutes without checking.','Two minutes pass and Jo feels brushed off. They would rather have heard an honest estimate.',-4,'patients']
      ]
    },
    {
      id:'equipment',title:'One cart, two rooms',kind:'Coworker',actor:{n:'Parker Chen',skin:'#c79069',hair:'#293437',shirt:'#426f88'},
      opening:'Parker looks rushed. Another room is waiting for the same cart, and a coworker suggests rolling it in before anyone checks who has it booked.',
      options:[
        ['Check priorities with your preceptor','Confirm priorities with both rooms and arrange backup.','The rooms work out who needs the cart first. The second team finds another one instead of waiting.',6,'team','coverage'],
        ['Offer concrete help with the handoff','Help a coworker check and hand over the equipment.','Parker walks you through the setup and labels what the second room still needs.',4,'team','mentoring'],
        ['Grab it and leave the other room to figure it out','Take the cart without telling the other room.','The second team loses time looking for the cart. Parker asks you to coordinate before moving shared equipment.',-4,'team']
      ]
    },
    {
      id:'teach',title:'A quiet moment to teach',kind:'Preceptor',actor:{n:'Rita Vale',skin:'#d4a584',hair:'#a29b93',shirt:'#527f70'},
      opening:'Rita notices someone hovering by the door trying to ask a question. She closes her worklist for a moment. “We’ve got time for one good explanation.”',
      options:[
        ['Ask for a demo, then explain it back','Demonstrate, then ask the learner to explain it back.','The learner explains the setup in their own words. Rita recognizes a real teaching moment instead of a memorized answer.',7,'team','mentoring'],
        ['Ask what part is confusing','Ask what part is confusing and walk them through it.','A quick conversation finds the one confusing step. The learner goes from guessing to asking a better question.',5,'team','mentoring'],
        ['Say they should already know','Tell them to figure it out on their own.','The learner stops asking. Rita reminds you that uncertainty is safer to surface than hide.',-5,'team']
      ]
    },
    {
      id:'feedback',title:'A second look',kind:'Preceptor',actor:{n:'Avery Reed',skin:'#8f5c48',hair:'#2c2633',shirt:'#755b82'},
      opening:'Avery points to a training image on a monitor. “Before we rush to repeat this, tell me what you see.” A classmate is watching, unsure whether to speak.',
      options:[
        ['Compare notes and ask for feedback','Invite the learner to compare notes and explain their reasoning.','The team names the actual issue and agrees on what to check next. Avery remembers that you made room for the learner.',7,'clinical','mentoring'],
        ['Name what you’re unsure about','Explain what you know and get a second opinion on the rest.','Avery appreciates the honest uncertainty and walks everyone through what to review.',4,'clinical'],
        ['Claim it’s fine without looking again','Dismiss the question and move on.','Avery stops the handoff and asks you to come back when you can explain your review.',-4,'clinical']
      ]
    }
    ,{
      id:'dinosaur',title:'A dinosaur in the waiting room',kind:'Patient',actor:{n:'Sam Park',skin:'#ce9972',hair:'#4e3734',shirt:'#708ba6'},
      opening:'Sam, age 8, is clutching a toy dinosaur and says it’s nervous about the camera. Then Sam whispers, “It keeps asking whether the pictures come with snacks.”',
      options:[
        ['Ask if the dinosaur has a favorite pose','Let Sam pick the dinosaur’s silly picture pose.','Sam holds up the dinosaur. “This is my professional face,” they say, making it look extremely serious. The room feels less tense.',6,'patients'],
        ['Explain the visit one step at a time','Explain what will happen and offer time for a question.','Sam asks to keep the dinosaur nearby. You make room for both the toy and a real question.',5,'patients'],
        ['Ignore the question and hurry','Brush off the worry without explaining what comes next.','Sam quiets down but grips the dinosaur tighter. The preceptor pauses and gives them a chance to ask.',-3,'patients']
      ]
    }
  ];
  const discovered = {
    phone:{
      opening:'Imani is back on their phone. The transport list shows two open pickups, and the lead confirms Imani received both requests after their break. This time Imani says they saw the messages and decided to keep scrolling.',
      options:[
        ['Check the missed pickups and tell your preceptor','Confirm the missed pickups, then coordinate coverage with the lead.','The lead confirms the repeated misses, reassigns the pickups and follows up privately. Nobody has to guess why the work was left open.',7,'team','coverage'],
        ['Ask what changed and cover the immediate gap','Agree who covers the urgent pickup, then follow up on the missed work.','The urgent pickup is covered. Imani admits they ignored the alerts and agrees to check back with the lead.',5,'team','coverage'],
        ['Publicly label them lazy','Put them on blast instead of coordinating the pickups.','Imani did miss the work, but the confrontation slows the handoff. The lead asks for the specific missed requests instead of labels.',-4,'team']
      ]
    },
    sleep:{
      opening:'The lead confirms Mateo’s break ended twenty minutes ago. He is asleep in the lounge, and the same handoff is still waiting after two unanswered check-ins. You check that he’s okay before dealing with the missed coverage.',
      options:[
        ['Get your preceptor and share the missed check-ins','Arrange coverage and give the lead the missed check-in times.','Mateo is okay. The lead covers the handoff and follows up privately about the missed return and why it happened.',7,'team','coverage'],
        ['Check on him and ask who covers the handoff','Make sure he’s okay, get help and arrange interim coverage.','Mateo says he meant to close his eyes for a minute but missed both calls. The team gets the handoff covered.',5,'team','coverage'],
        ['Post about him instead of checking in','Complain to the whole team instead of getting coverage.','The missed return is real, but the handoff keeps waiting and rumors get ahead of the facts. The lead asks for a private account.',-5,'team']
      ]
    }
  };
  const gapKey = inStory => inStory ? (st.hospital?'tech':'term'+st.term)+':'+st.day : String(S.day);
  const playable = inStory => inStory ? !!st && Number(storySlot)>0 : !!S && S.mode==='career' && !storySession;
  const progress = state => state.shiftDialogue ??= {cursor:0,shift:'',memory:{}};
  const actorArt = {Coworker:'scene-station.webp',Patient:'scene-inpatient.webp',Preceptor:'exam-room.webp'};
  const artStyle = path => 'linear-gradient(90deg,#132a397f,#132a393f),url("'+path+'")';
  function face(actor,mood='neutral') {
    const cv=document.createElement('canvas');
    cv.width=144;cv.height=128;
    const c=cv.getContext('2d');
    const valid=(x,f)=>/^#[0-9a-f]{6}$/i.test(x||'')?x:f;
    const change=(x,k)=>{
      const a=parseInt(x.slice(1),16);const v=s=>Math.max(0,Math.min(255,((a>>s)&255)+k));
      return '#'+[16,8,0].map(s=>v(s).toString(16).padStart(2,'0')).join('');
    };
    const skin=valid(actor.skin,'#c18465'),hair=valid(actor.hairColor||actor.hair,'#38303b'),scrubs=valid(actor.scrub||actor.shirt,'#527c86');
    const r=(x,y,w,h,v)=>{c.fillStyle=v;c.fillRect(x,y,w,h)};
    const poly=(v,points)=>{c.fillStyle=v;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()};
    const dark=change(skin,-28),light=change(skin,21),seam=change(scrubs,-26);
    poly('#102533d9',[[11,128],[15,105],[36,89],[49,85],[46,68],[43,45],[47,26],[60,16],[89,16],[102,28],[106,49],[102,69],[95,86],[111,92],[133,105],[138,128]]);
    poly(scrubs,[[17,128],[22,108],[40,94],[61,88],[81,88],[106,93],[125,107],[132,128]]);
    poly(seam,[[20,128],[24,108],[43,97],[35,128]]);
    poly(change(scrubs,-12),[[109,98],[125,109],[132,128],[114,128]]);
    r(96,110,15,13,seam);r(98,111,11,3,change(scrubs,15));
    r(60,74,24,22,dark);r(61,77,15,17,skin);
    poly(change(scrubs,22),[[49,95],[61,89],[72,96],[84,90],[96,96],[73,113]]);
    poly('#22394b',[[50,95],[72,107],[96,96],[87,105],[74,116],[66,115]]);
    r(65,96,15,5,skin);
    poly(hair,[[47,58],[47,35],[51,25],[61,20],[84,18],[96,25],[103,36],[104,55],[93,61],[52,61]]);
    poly(skin,[[52,45],[59,42],[62,33],[85,32],[92,38],[96,45],[97,65],[91,77],[80,84],[64,84],[55,76],[51,65]]);
    r(47,53,7,12,skin);r(95,53,6,12,dark);r(49,56,3,5,dark);r(96,56,3,4,skin);
    poly(light,[[53,50],[64,47],[68,52],[69,67],[65,75],[58,72],[54,66]]);
    poly(dark,[[93,47],[97,55],[96,68],[90,77],[82,82],[76,82],[85,75],[88,63]]);
    poly(hair,[[48,45],[50,34],[60,24],[78,21],[87,23],[96,29],[101,42],[94,47],[88,39],[85,35],[68,35],[58,40],[54,48]]);
    r(61,29,23,3,change(hair,19));r(56,32,10,3,change(hair,11));
    if(mood==='angry'){poly(hair,[[57,51],[66,53],[65,55],[57,54]]);poly(hair,[[81,53],[89,51],[89,54],[81,55]])}
    else {r(57,51,9,2,hair);r(81,51,9,2,hair)}
    r(57,56,11,4,'#f4e9da');r(80,56,11,4,'#f4e9da');r(63,56,3,4,'#233642');r(82,56,3,4,'#233642');
    r(70,60,4,9,light);r(73,66,5,3,dark);
    r(66,73,15,mood==='angry'?3:2,'#794d49');
    if(mood==='happy'){r(65,71,3,3,'#794d49');r(79,71,3,3,'#794d49');r(69,74,9,2,change(skin,-36))}
    r(67,78,12,1,light);
    if(actor.beard&&actor.beard!=='None'){r(58,72,5,5,hair);r(84,72,5,5,hair);r(63,78,21,3,hair)}
    const img=document.createElement('img');
    img.alt='';img.src=cv.toDataURL('image/png');img.className='rad-shift-portrait';
    return img;
  }
  function portraitFrame(actor,mood,art,label) {
    const frame=document.createElement('div');
    frame.className='rad-shift-frame';frame.style.backgroundImage=artStyle(art);
    frame.append(face(actor,mood));
    if(label){
      const name=document.createElement('span');name.className='rad-shift-speaker';name.textContent=label;
      frame.append(name);
    }
    return frame;
  }
  const baseDialog=dialog;
  dialog=function(title,actor,line,opts,done,mood='neutral',...rest){
    const decorate=()=>{
      const body=OVER.querySelector('.body'),image=body?.querySelector('img.portrait');
      if(OVER.hidden||!OVER.classList.contains('dialog')||!image||image.alt!==String(actor.n)) return;
      const art=sceneAssets[OVER.dataset.room]||sceneAssets[sceneContext]||'scene-station.webp';
      const content=document.createElement('div');
      content.className='rad-shift-transcript';
      for(const child of [...body.children])if(child!==image&&child.className!=='room-caption') content.append(child);
      body.replaceChildren(portraitFrame(actor,mood,art,actor.n),content);
      OVER.classList.add('rad-shift-full');
    };
    const out=baseDialog.call(this,title,actor,line,opts,done,mood,...rest);
    if(out?.then)out.then(decorate,()=>{});else decorate();
    return out;
  };

  let storyVisual=null;
  const baseStoryView=storyView;
  storyView=function(title,body,foot,art,sub){
    const result=baseStoryView.apply(this,arguments);
    let actor=storyVisual?.actor,mood=storyVisual?.mood||'neutral';
    if(!actor&&String(body).includes('class="story-dialog"'))actor=storyCast.slice(3).find(p=>p.n===title);
    const patient=storyPending?.profile;
    if(!actor&&patient&&(title==='Pick a joke'||(title===storyPending.n&&String(body).includes('Verify and assess')))){
      const colors=['#996443','#c98659','#d79770','#b78069'];
      actor={n:patient.name,skin:colors[patient.name.length%colors.length],hair:patient.age>65?'#898185':'#4b3735',shirt:'#718aa4'};
      mood=patient.reaction?.includes('laugh')?'happy':'neutral';
    }
    if(!actor)return result;
    decorateStory(actor,{mood,art});
    return result;
  };
  function decorateStory(actor,{mood='neutral',art}={}) {
    if(!actor)return;
    const shell=$('cover').querySelector('.story-shell'),area=shell?.querySelector('.story-art');
    if(area){
      shell.classList.add('rad-shift-story');
      area.querySelector('div')?.classList.add('rad-shift-art-label');
      for(const existing of [...area.querySelectorAll('.rad-shift-frame')])existing.remove();
      area.prepend(portraitFrame(actor,mood,art||'scene-station.webp',actor.n));
      for(const img of shell.querySelectorAll('.story-dialog img'))img.closest('.story-dialog')?.classList.add('rad-shift-duplicate');
    }
  }

  function marks(state,scene,index,inStory) {
    const item=scene.options[index];
    if(!item)return;
    const memo=progress(state);
    const record=memo.memory[scene.id]??={count:0,last:0};
    record.count++;record.last=item[3]; // score is independent of chosen job role.
    if(scene.kind!=='Patient'){
      memo.nextShift={day:Number(state.day)+1,phase:inStory?(state.hospital?'staff':'term'+state.term):'career',
        actor:scene.actor.n,score:item[3],support:item[5]||null};
    }
    if(inStory){
      st.relations??={};
      st.relations[scene.actor.n]=clamp((st.relations[scene.actor.n]||0)+item[3],-100,100);
      st.stress=clamp((st.stress||0)+(item[3]<0?4:-3),0,100);
      if(item[3]>0)st.xp=(st.xp||0)+5;
      storySave();
    }else{
      relation(scene.actor.n,item[3]);change(item[4],item[3]);
      if(item[3]>0)xp(6);
      note(scene.title+': '+item[2]);
    }
    if(item[5])window.RadQuests?.record?.(item[5]);
  }
  function openEncounter(inStory) {
    if(!playable(inStory)||(inStory?storySession:active||dialogState))return false;
    const state=inStory?st:S, ledger=progress(state),shift=gapKey(inStory);
    if(ledger.shift===shift){
      if(!inStory)toast('You already checked in with a coworker this shift.');
      return false;
    }
    const seed=scenes[Math.max(0,Number(ledger.cursor)||0)%scenes.length];
    const prior=ledger.memory[seed.id];
    // Same ambiguous setup can have a legitimate or genuinely missed-work explanation.
    // Consistent per clinic visit; never decide wrongdoing from a phone or resting posture alone.
    const scene=prior?.count%2===1&&discovered[seed.id]?{...seed,...discovered[seed.id]}:seed;
    const role=inStory?(state.hospital?'employee':'student'):(state.employed?'employee':'student');
    const context=(prior?.count?prior.last>0?'“I remember how you helped last time.” ':'“Can we talk this through before deciding this time?” ':'')+scene.opening;
    const labels=scene.options.map(item=>item[role==='student'?0:1]);
    let resolved=false;
    const apply=index=>{
      if(resolved||(inStory?st:S)!==state||!scene.options[index])return false;
      resolved=true;
      ledger.shift=shift;ledger.cursor=(Number(ledger.cursor)||0)+1;
      marks(state,scene,index,inStory);
      return true;
    };
    if(inStory){
      const render=(heading,body,foot,mood)=>{
        storyVisual={actor:scene.actor,mood};
        try{storyView(heading,body,foot,actorArt[scene.kind],scene.kind.toUpperCase()+' CONVERSATION')}
        finally{storyVisual=null}
      };
      const foot=storyButton('Back to worklist','storyWorklist()');
      render(scene.title,`<p class="rad-shift-role">${esc(scene.kind)} · ${role==='student'?'Student rotation':'Staff shift'}</p><p>${esc(context)}</p>`+storyGrid(labels.map((label,i)=>[label,`RadShiftDialogue.choose(${i})`])),foot,'neutral');
      pendingStoryChoice=i=>{
        if(!apply(i))return;
        pendingStoryChoice=null;
        render(scene.title,`<p role="status">${esc(scene.options[i][2])}</p>`,foot,scene.options[i][3]>0?'happy':'neutral');
      };
    }else{
      dialog(scene.title,scene.actor,context,labels,i=>{
        if(!apply(i))return;
        dialog(scene.title,scene.actor,scene.options[i][2],['Back to the floor'],()=>closePanel(),scene.options[i][3]>0?'happy':'neutral');
      });
    }
    return true;
  }
  let pendingStoryChoice=null;
  const api=Object.freeze({open:openEncounter,decorateStory,choose:index=>pendingStoryChoice?.(index), sceneCount:scenes.length});
  window.RadShiftDialogue=api;
  function nextShiftCallback(container,inStory){
    if(!container||container.querySelector('.rad-shift-callback'))return;
    const state=inStory?st:S, next=state?.shiftDialogue?.nextShift;
    const phase=inStory?(state.hospital?'staff':'term'+state.term):'career';
    if(!next||next.day!==state.day||next.phase!==phase)return;
    const note=document.createElement('p');note.className='rad-shift-callback';
    const line=next.score<0?'“Before we start, can we talk about what happened yesterday?”':
      next.support==='coverage'?'“Thanks for sorting out coverage yesterday. Ask me if you need someone for your first break.”':
      next.support==='mentoring'?'“Yesterday’s explanation helped. I passed it along at the board this morning.”':
      '“I appreciated you checking in yesterday. Good to see you again.”';
    note.textContent=next.actor+' · '+line;container.prepend(note);
  }
  function addEntry(container,inStory) {
    if(!container||container.querySelector('.rad-shift-encounter-entry'))return;
    const state=inStory?st:S;
    if(!state||state.shiftDialogue?.shift===gapKey(inStory))return;
    const control=document.createElement('button');
    control.type='button';control.className='rad-shift-encounter-entry';
    control.textContent=inStory?'Talk on the hospital floor':'Talk with hospital staff';
    control.onclick=()=>openEncounter(inStory);
    container.append(control);
  }
  const baseStaff=staff;
  staff=function(...args){if(openEncounter(false))return;return baseStaff.apply(this,args)};
  const baseMenu=menu;
  menu=function(which,...args){
    const result=baseMenu.call(this,which,...args);
    if(playable(false)&&!OVER.hidden&&!active&&!dialogState){
      if(which==='phone')addEntry(OVER.querySelector('.body'),false);
      if(which==='worklist')nextShiftCallback(OVER.querySelector('.body'),false);
    }
    return result;
  };
  const baseWorklist=storyWorklist;
  storyWorklist=function(...args){
    const result=baseWorklist.apply(this,args);
    if(playable(true)){
      const area=$('cover').querySelector('.story-content');
      nextShiftCallback(area,true);addEntry(area,true);
    }
    return result;
  };
})();
