/* Shift choices shared by Career and Story Campaign. All times and policy are fictional. */
(() => {
  'use strict';
  const fixedLocations=new Set(['home','road','cafe','town','parking','basement']);
  const isCareer=()=>!!S&&S.mode==='career'&&!storySession&&!S.retired;
  const isStory=()=>!!st&&Number(storySlot)>0&&st.stage!=='intro'&&(!st.final||!!st.hospital);
  const keyForStory=()=> (st.hospital?'tech':'term'+st.term)+':'+st.day;
  const schedule=()=>[Number(S.shiftStart)||420,Number(S.shiftEnd)||900];
  const clip=(v)=>Math.max(0,Math.min(100,v));
  const safe=(type)=>window.RadQuests?.record?.(type);
  const person=()=>people.find(p=>p.n===S.manager)||people[5]||trainers[0];
  const adjective={break:'break',lunch:'lunch'};
  const isUrgent=(o)=>!!o&&(o.urgent||o.stat||o.port);
  const onTime=[
    'Morning. Your first patient is ready when you are.',
    'Early enough to check the room before the worklist gets busy.',
    'Good morning. Grab your marker and meet me at the board.',
    'You’re on time. The portable is charged and the unit is quiet. For now.'
  ];
  const closeLines=[
    'Just under the wire. You’re on time; let’s get the first room ready.',
    'That clock-in was close. On time is on time. Take a breath.',
    'Wow, just like Indiana Jones. You made it. Almost lost your hat.',
    'Made it with moments to spare. Take a breath, then check the worklist.'
  ];
  const get=(owner,key)=>{
    if(owner.shiftRhythm?.key!==key)owner.shiftRhythm={key,elapsed:0,breaks:0,meal:false,covered:0,notices:{},busyUntil:0,closing:false,closed:false};
    return owner.shiftRhythm;
  };
  const career=()=>get(S,'career:'+S.day), story=()=>get(st,keyForStory());
  const ageCareer=()=>Math.max(0,S.minute-schedule()[0]);
  const canCareer=()=>isCareer()&&$('cover').hidden&&!active&&!dialogState&&!fixedLocations.has(S.location)&&S.paidDay!==S.day;
  const urgency=mode=>mode==='story'?st.queue.some(o=>o.urgent):isUrgent(S.order);
  const clock=mode=> mode==='story'?story().elapsed:ageCareer();
  const status=mode=>mode==='story'?story():career();
  const at=(mode)=>mode==='story'?st.day+(st.term||0):S.day;
  const persist=mode=>mode==='story'?storySave():save();
  function windowKey(mode,kind){
    const n=mode==='story'?story().breaks:S.breaks;
    return kind==='break'?'break'+n:'lunch';
  }
  function available(mode,kind){
    const r=status(mode),time=clock(mode);
    if(r.busyUntil>time)return false;
    const state=mode==='story'?st:S, callback=state.shiftDialogue?.nextShift;
    const phase=mode==='story'?(st.hospital?'staff':'term'+st.term):'career';
    if(kind==='break'&&!urgency(mode)&&callback?.day===state.day&&callback.phase===phase&&callback.score>0&&callback.support==='coverage')return true;
    // A stable roster, not a reroll each time the player reopens the panel.
    return (at(mode)*13+Math.floor(time/20)*7+(kind==='lunch'?3:0))%5!==0;
  }
  function choices(mode){
    if(mode==='story'){
      const r=story();
      return [(r.breaks<2?['break','Take break']:null),(!r.meal?['lunch','Take lunch']:null)].filter(Boolean);
    }
    return [(S.breaks<2?['break','Take break']:null),(!S.meal?['lunch','Take lunch']:null)].filter(Boolean);
  }
  function relief(mode,kind){
    const r=status(mode);
    return r.coveredWindow===windowKey(mode,kind)&&Number.isFinite(r.coverUntil)&&clock(mode)<r.coverUntil;
  }
  function needText(mode){
    const r=status(mode),isS=mode==='story';
    return 'Breaks: '+(isS?r.breaks:S.breaks)+'/2 · Lunch: '+((isS?r.meal:S.meal)?'recorded':'not recorded')+
      (r.covered?' · Coverage arranged '+r.covered+'×':'')+(isS&&r.arrival?' · '+r.elapsed+' game min into shift':'');
  }
  function noticeText(mode){
    const r=status(mode),mins=clock(mode),breaks=mode==='story'?r.breaks:S.breaks,meal=mode==='story'?r.meal:S.meal;
    if(mins>=180&&!meal)return 'Lunch window is open. Check coverage before stepping away.';
    if((mins>=80&&breaks<1)||(mins>=300&&breaks<2))return 'Break window is open. Check which tech can cover.';
    return '';
  }
  function careerAttendance(record,fallback){
    if(!isCareer()||!record||!S.morning)return fallback?.();
    const state=S,p=person(), r=career(),margin=record.scheduled-record.arrival,late=record.late>0;
    const closish=!late&&margin<=2, idx=(S.day+(record.coffee?1:0))%onTime.length;
    record.status=late?'late':closish?'close':'on-time';
    r.arrival=record.status;
    // Do not inflate formal coaching counts already managed by morning.js.
    if(late&&!r.warned){r.warned=true;note('Late arrival · verbal reminder · '+record.late+' minutes after shift start.');}
    const options=late?['Acknowledge it and check the worklist','Explain the delay','Make a joke about the clock']:
      ['Ready to work','Check whether anyone needs a hand','I’ll take a breath first'];
    let line=late?('You clocked in '+record.late+' minute'+(record.late===1?'':'s')+' late. Consider this a warning for today. '+(S.attendanceWarnings?'Review the attendance coaching in your timecard.':'The arrival is in your timecard.')):(closish?closeLines[idx]:onTime[idx]);
    if(!late&&!S.morning.done?.teeth)line+=' There are mints at the desk if you need one.';
    save();
    dialog(late?'Late arrival warning':'Morning check-in',p,line,options,i=>{
      if(S!==state)return;
      if(late){
        if(i===0){relation(p.n,3);change('management',1);}
        else if(i===1)relation(p.n,1);
        else{change('humor',4);change('management',-2);}
      } else if(i===1){change('team',2);relation(p.n,1);}
      else if(i===2)S.stress=clip(S.stress-2);
      save();outcome('Shift starts now','Your first assignment is ready. Check the worklist before stepping away.',()=>{if(S!==state)return;closePanel();assign()});
    },late?'angry':'neutral');
  }
  const originalClockIn=clockIn;
  clockIn=function(){
    if(!isCareer()||morningActive()||S.order||S.specialOrder)return originalClockIn.apply(this,arguments);
    const start=schedule()[0],arrival=S.minute,wasLate=S.late,result=originalClockIn.apply(this,arguments);
    // A restored legacy save may reach the time clock without a morning sequence.
    if(S&&(S.order||S.specialOrder)&&S.location==='main'){
      const r=career(),late=S.late>wasLate?Math.max(1,arrival-start):0,margin=start-arrival;
      r.arrival=late?'late':margin<=2?'close':'on-time';
      if(late&&!r.warned){r.warned=true;note('Late arrival · verbal reminder · '+late+' minutes after shift start.');}
      save();
      const line=late?'You clocked in '+late+' minute'+(late===1?'':'s')+' late. This is today’s warning. Check the worklist.':(margin<=2?closeLines:onTime)[S.day%onTime.length];
      dialog(late?'Late arrival warning':'Morning check-in',person(),line,['Ready to work'],closePanel,late?'angry':'neutral');
    }
    return result;
  };

  function campaignPage(title,body,buttons,art='scene-station.webp'){
    storyView(title,body,storyGrid(buttons),art);
    const actor=storyCast[0];
    window.RadShiftDialogue?.decorateStory?.(actor,{mood:/warning|unavailable/.test(title)?'angry':'neutral',art});
  }
  function storyArrival(){
    campaignPage('Before clock-in','<p>Your shift starts in six game minutes. What do you do before signing in?</p>',
      [['Clock in now · 0 min',"RadShift.arrive('now')",true],['Fill your water bottle · 5 min',"RadShift.arrive('water')"],['Wait for coffee · 8 min',"RadShift.arrive('coffee')"],['Back','storyHome()']]);
  }
  function arrive(choice){
    if(!isStory()||story().arrival||!['now','water','coffee'].includes(choice))return;
    const r=story(),minutes={now:-6,water:-1,coffee:2}[choice],late=minutes>0;
    r.arrival=late?'late':minutes>=-2?'close':'on-time';r.arrivalMinutes=minutes;
    r.elapsed=Math.max(0,minutes);
    if(late){r.warned=true;st.stress=clip(st.stress+6);st.relations['Repeat Rita']=(st.relations['Repeat Rita']||0)-1;}
    else if(r.arrival==='on-time')st.xp+=5;
    st.cutawayClockShift=keyForStory();
    storySave();
    const idx=(st.day+st.term)%onTime.length;
    const line=late?'Repeat Rita: You clocked in two minutes late. That’s a warning today. Let’s get the worklist sorted.':(r.arrival==='close'?closeLines[idx]:onTime[idx]);
    const state=st,show=()=>{
      if(st!==state)return;
      campaignPage(late?'Late arrival warning':r.arrival==='close'?'Just made it':'Morning check-in','<p>'+esc(line)+'</p>',
        [['Open worklist','storyWorklist()',true],['Return to campaign','storyHome()']]);
    };
    if(r.arrival==='close'&&window.RadCutaways?.play)return window.RadCutaways.play('clock-in',{profile:st.profile,variant:'close'}).then(show,show);
    show();
  }
  function advanceTime(mode,n){
    if(mode==='story')story().elapsed+=n;else S.minute+=n;
  }
  function openWork(mode){if(mode==='story')storyWorklist();else if(S.order||S.specialOrder)menu('worklist');else{closePanel();assign();menu('worklist')}}
  function returnView(mode){if(mode==='story')storyHome();else closePanel()}
  function take(mode,kind){
    if(!choices(mode).some(([code])=>code===kind))return;
    const r=status(mode);
    r.coveredWindow=null;r.coverUntil=0;
    if(mode==='story'){
      if(kind==='lunch'){r.meal=true;st.stress=clip(st.stress-12);}
      else{r.breaks++;st.stress=clip(st.stress-6);}
      advanceTime(mode,kind==='lunch'?30:15);storySave();
      campaignPage(kind==='lunch'?'Back from lunch':'Back from break','<p>Your time away is logged. Check back in with the worklist.</p>',[['Worklist','storyWorklist()',true],['Campaign','storyHome()']]);
    }else{
      const before=S.stress;
      oldBreakAction(kind);
      S.stress=clip(before-(kind==='lunch'?10:6));save();
      toast(kind==='lunch'?'Lunch recorded. Check the worklist.':'Break recorded. Check the worklist.');
    }
  }
  function unavailable(mode,kind){
    const r=status(mode);r.busyUntil=clock(mode)+12;persist(mode);
    const line='The relief tech is with a patient. Stay available or ask the lead to arrange a safe plan.';
    if(mode==='story')campaignPage('Coverage unavailable','<p>'+esc(line)+'</p>',
      [['Return to exams',"RadShift.work('story')",true],['Wait 12 min, then recheck',"RadShift.wait('story','"+kind+"')"],['Ask lead to coordinate',"RadShift.coordinate('story','"+kind+"',true)"]]);
    else dialog('Coverage unavailable',person(),line,
      ['Return to worklist','Wait 12 min, then recheck','Ask lead to coordinate'],
      i=>i===0?openWork(mode):i===1?wait(mode,kind):coordinate(mode,kind,true));
  }
  function coordinate(mode,kind,lead=false){
    if(!guard(mode)||!choices(mode).some(([code])=>code===kind))return;
    if(relief(mode,kind))return offer(mode,kind);
    if(!lead&&!available(mode,kind))return unavailable(mode,kind);
    const r=status(mode);advanceTime(mode,lead?8:3);
    r.coveredWindow=windowKey(mode,kind);r.coverUntil=clock(mode)+24;
    r.credit??={};const earned=!r.credit[r.coveredWindow];
    if(earned){r.covered++;r.credit[r.coveredWindow]=true;if(mode==='career')change('team',lead?1:2);else st.xp+=4;}
    persist(mode);if(earned)safe('coverage');
    const line=lead?'The lead confirms relief and checks who is covering urgent requests.':'A tech accepts coverage during your time away. Give them the worklist and callback details.';
    if(mode==='story')campaignPage('Coverage confirmed','<p>'+esc(line)+'</p>',
      [['Take '+adjective[kind],"RadShift.take('story','"+kind+"')",true],['Return to worklist','storyWorklist()']]);
    else dialog('Coverage confirmed',person(),line,['Take '+adjective[kind],'Return to worklist'],i=>i===0?take(mode,kind):openWork(mode));
  }
  function wait(mode,kind){if(!guard(mode)||!choices(mode).some(([code])=>code===kind))return;advanceTime(mode,12);persist(mode);offer(mode,kind);}
  function guard(mode){return mode==='story'?isStory()&&!!story().arrival:mode==='career'&&canCareer();}
  function offer(mode,kind){
    if(!guard(mode)||!choices(mode).some(([code])=>code===kind))return;
    const pending=mode==='story'?st.queue.length:!!(S.order||S.specialOrder);
    const line=urgency(mode)?'A STAT request is open. Confirm coverage before stepping away.':pending?'A patient is on the worklist. Decide whether to coordinate, take your window, or finish the exam first.':'No outstanding patients. You can take your window now.';
    if(mode==='story'){
      campaignPage(kind==='lunch'?'Lunch window':'Break window','<p>'+esc(line)+'</p>',[
        ['Take '+adjective[kind],"RadShift.take('story','"+kind+"')",true],
        ['Do exam first',"RadShift.work('story')"],['Coordinate coverage',"RadShift.coordinate('story','"+kind+"')"],['Back','RadShift.storyPanel()']]);
    }else dialog(kind==='lunch'?'Lunch window':'Break window',person(),line,
      ['Take '+adjective[kind],'Do exam first','Coordinate coverage','Back'],
      i=>i===0?tryTake(mode,kind):i===1?openWork(mode):i===2?coordinate(mode,kind):careerPanel());
  }
  function tryTake(mode,kind){
    if(!guard(mode)||!choices(mode).some(([code])=>code===kind))return;
    // Pending cases still exist in the worklist after relief; nobody is silently dropped.
    if((mode==='story'?st.queue.length:!!(S.order||S.specialOrder))&&!relief(mode,kind))return coordinate(mode,kind);
    return take(mode,kind);
  }
  const oldBreakAction=breakAction;
  breakAction=function(k){if(canCareer()&&(k==='break'||k==='lunch'))return offer('career',k);return oldBreakAction.apply(this,arguments)};
  function careerPanel(){
    if(!canCareer())return;
    const label=noticeText('career');
    const cards=choices('career').map(([k,n])=>[n,"RadShift.offer('career','"+k+"')"]);
    if(!S.meal&&ageCareer()>=300)cards.push(['Record missed lunch',"RadShift.missed()"]);
    cards.push(['Coffee cart',"breakAction('coffee')"]);
    cards.push(['Worklist',"menu('worklist')"]);
    if(S.minute>=schedule()[1])cards.push(['Clock out / handoff',"RadShift.close('career')"]);
    panel('Break / lunch','<p>'+esc(needText('career'))+'</p>'+(label?'<p>'+esc(label)+'</p>':'')+gridButtons(cards),'<button onclick="closePanel()">Back to shift</button>');
  }
  function missed(){
    if(!canCareer()||S.meal||ageCareer()<300)return;
    dialog('Missed lunch',person(),'Record that you did not get a meal break? This is a fictional timecard entry.',
      ['Record missed lunch','Keep lunch available'],i=>i===0?oldBreakAction('missed'):careerPanel());
  }
  function storyPanel(){
    if(!isStory())return;
    if(!story().arrival)return storyArrival();
    const label=noticeText('story');
    campaignPage('Shift check-in','<p>'+esc(needText('story'))+'</p>'+(label?'<p>'+esc(label)+'</p>':''),[
      ...choices('story').map(([k,n])=>[n,"RadShift.offer('story','"+k+"')"]),
      ['Worklist','storyWorklist()',true],['Clock out / handoff',"RadShift.close('story')"],['Back','storyHome()']]);
  }
  const originalMenu=menu;
  menu=function(k,p=0){
    if(k==='break'&&canCareer())return careerPanel();
    const result=originalMenu.apply(this,arguments);
    if(k==='worklist'&&canCareer()){
      const node=OVER.querySelector('.body');
      if(node&&!node.querySelector('[data-shift-rhythm]')){
        const label=noticeText('career');
        node.insertAdjacentHTML('afterbegin','<small data-shift-rhythm>'+esc(label||needText('career'))+'</small>');
        if(S.minute>=schedule()[1])node.insertAdjacentHTML('beforeend','<button onclick="RadShift.close(\'career\')">Clock out / handoff</button>');
      }
    }
    return result;
  };
  const originalStoryWorklist=storyWorklist,originalStoryHome=storyHome;
  function registerExistingClockIn(){
    const r=story();
    if(r.arrival||st.cutawayClockShift!==keyForStory())return;
    const beat=Math.max(0,Number(st.day)||0)+(Number(st.term)||0)+(st.hospital?2:0);
    const margin=beat%3===1?(beat%2?1:0):8;
    r.arrival=margin<=2?'close':'on-time';r.arrivalMinutes=-margin;
    return storySave();
  }
  storyWorklist=function(){
    const result=originalStoryWorklist.apply(this,arguments);
    if(isStory()){
      const c=$('cover').querySelector('.story-content'), label=noticeText('story');
      registerExistingClockIn();
      const oldClockButton=$('story-clock-in');
      if(oldClockButton){
        const oldClick=oldClockButton.onclick;
        oldClockButton.onclick=function(...args){
          const state=st,result=oldClick?.apply(this,args);
          if(st===state)registerExistingClockIn();
          return result;
        };
      }
      if(c&&!c.querySelector('[data-shift-rhythm]'))c.insertAdjacentHTML('afterbegin','<p data-shift-rhythm>'+esc(label||needText('story'))+'</p>'+storyButton('Shift check-in','RadShift.storyPanel()'));
    }
    return result;
  };
  storyHome=function(){
    const result=originalStoryHome.apply(this,arguments);
    if(isStory()){
      const c=$('cover').querySelector('.story-content');
      if(c&&!c.querySelector('[data-shift-rhythm]'))c.insertAdjacentHTML('beforeend','<div data-shift-rhythm>'+storyButton('Shift check-in','RadShift.storyPanel()')+'</div>');
    }
    return result;
  };
  const recordStory=storyFinishRecord;
  storyFinishRecord=function(q,session,grades,repeats,errors,passed){
    if(isStory()&&story().arrival&&['clinical','competency','tech'].includes(session.mode))story().elapsed+=90;
    return recordStory.apply(this,arguments);
  };
  const oldHUD=hud;
  hud=function(){
    const result=oldHUD.apply(this,arguments);
    if(!canCareer()||!OVER.hidden||document.hidden)return result;
    const r=career(),mins=ageCareer(), options=[['lunch',180,!S.meal],['break2',300,S.breaks<2],['break1',80,S.breaks<1]];
    for(const [k,min,eligible] of options){
      if(eligible&&mins>=min&&!r.notices[k]){r.notices[k]=true;save();toast(k==='lunch'?'Lunch window open · Worklist → Break / lunch':'Break window open · Worklist → Break / lunch');break;}
    }
    return result;
  };

  function closingLine(mode){
    const r=status(mode);
    const n=mode==='story'?st.queue.length:Number(!!(S.order||S.specialOrder));
    return needText(mode)+(n?' · '+n+' open '+(n===1?'request':'requests'):' · No open requests')+
      (r.warned?' · Late arrival reminder logged':'');
  }
  const originalEndShift=endShift,originalStoryNextDay=storyNextDay;
  function finish(mode,handled){
    const r=status(mode);if(r.closed)return;
    const open=mode==='story'?st.queue.length:Number(!!(S.order||S.specialOrder));
    r.closed=true;r.closing=false;r.handoff=open?(handled?'accepted':'none'):'clear';
    if(mode==='story'){
      if(open&&handled){st.queue=[];st.xp+=10;st.stress=clip(st.stress-5);}
      if(!r.meal&&r.elapsed>=180)st.stress=clip(st.stress+5);
      if(!r.breaks&&r.elapsed>=80)st.stress=clip(st.stress+3);
      storySave();
      if(open&&handled)safe('handoff');
      const dayLabel=st.hospital?'Next shift':'Next day';
      campaignPage('Shift debrief','<p>'+esc(open?'The incoming team accepted '+open+' '+(open===1?'request':'requests')+'.':'No pending work at handoff.')+'</p><p>'+esc(needText(mode))+'</p>',
        [[dayLabel,'RadShift.nextStory()',true],['Campaign','storyHome()']]);
    }else{
      if(open&&handled){S.order=null;S.specialOrder=null;S.portable=false;}
      if(open&&handled){change('team',3);note('Handoff recorded; incoming lead accepted pending work.');}
      if(!S.meal){S.meal=true;S.penalty+=40;note('Missed meal recorded at clock-out. Fictional pay policy.');S.stress=clip(S.stress+5);}
      if(!S.breaks){note('No rest break recorded.');S.stress=clip(S.stress+3);}
      save();if(open&&handled)safe('handoff');
      const state=S,commit=()=>{if(S===state)return originalEndShift()};
      return window.RadShiftScenes?.home?window.RadShiftScenes.home('career',commit):commit();
    }
  }
  function close(mode,auto=false){
    if(mode==='story'&&!isStory())return originalStoryNextDay();
    if(mode==='story'&&!story().arrival)return originalStoryNextDay();
    if(mode==='career'&&(!canCareer()||S.minute<schedule()[1]))return;
    const r=status(mode);
    if(mode==='career'&&auto&&clock(mode)<(r.snoozeClosingUntil||0))return;
    if(r.closed)return mode==='story'?nextStory():originalEndShift();
    if(r.closing&&dialogState)return;
    const hasOrders=mode==='story'?!!st.queue.length:!!(S.order||S.specialOrder);
    const line=closingLine(mode)+'. '+(hasOrders?'An incoming tech must explicitly accept the handoff before you leave.':'Review the shift and clock out.');
    if(mode==='story'){
      const options=hasOrders?
        [['Give handoff to incoming lead',"RadShift.finish('story',true)",true],['Complete a request first','storyWorklist()'],['Back','storyHome()']]:
        [['Clock out',"RadShift.finish('story',true)",true],['Back','storyHome()']];
      return campaignPage('Clock-out / handoff','<p>'+esc(line)+'</p>',options);
    }
    r.closing=true;const state=S;
    dialog('Clock-out / handoff',person(),line,
      hasOrders?['Give handoff to incoming lead','Complete exam first','Stay on shift']:['Complete handoff and clock out','Stay on shift'],
      i=>{
        if(S!==state)return;
        r.closing=false;
        if(i===0)return finish('career',true);
        if(i===1&&hasOrders)return openWork('career');
        r.snoozeClosingUntil=clock(mode)+5;closePanel();
      });
  }
  function nextStory(){
    if(!isStory()||!story().closed)return;
    const state=st,shift=keyForStory(),commit=()=>{if(st===state&&keyForStory()===shift)return originalStoryNextDay()};
    return window.RadShiftScenes?.home?window.RadShiftScenes.home('story',commit):commit();
  }
  endShift=function(){
    if(!isCareer()||S.paidDay===S.day)return originalEndShift.apply(this,arguments);
    return close('career',true);
  };
  storyNextDay=function(){return isStory()&&story().arrival?close('story'):originalStoryNextDay.apply(this,arguments)};
  function finishStory(){if(isStory()&&story().arrival)finish('story',true);}
  window.RadShift=Object.freeze({careerAttendance,arrive,offer,coordinate,wait,take:tryTake,work:openWork,storyPanel,close,finish:finishStory,nextStory,missed});
})();
