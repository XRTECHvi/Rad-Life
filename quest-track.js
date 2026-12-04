/* Shared milestone journal. Existing semester and career rules remain authoritative. */
(() => {
  'use strict';
  const storyActive=()=>!!st&&Number(storySlot)>0;
  const careerActive=()=>!!S&&S.mode==='career'&&!storySession;
  const stateOf=state=>state.shiftQuests??={};
  const form=(key,title,hint,done,go,label='Open')=>({key,title,hint,done,go,label});
  const button=(text,fn,classes='')=>{
    const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=fn;b.className=classes;return b;
  };
  const saveFor=story=>story?storySave():save();
  function rehearse(){
    if(!storyActive()||st.hospital||st.stage==='intro')return;
    storyOrderIndex=-1;
    storyPatient(storyTerm().practical,'guided','College laboratory');
  }
  function storyGroup(){
    const q=stateOf(st);
    if(!st.hospital){
      const first=!q.studentReview&&!st.final&&!st.signed.Chest&&st.term===0;
      if(first){
        const done=Math.min(2,Number(st.practice.Chest||0)+Number(q.labPractice||0));
        const chestAvailable=!st.queue.length||st.queue.some(o=>o.n==='Chest');
        return {
          title:'Your first practice review',
          place:'X-Ray Control · Rita',
          recap:'Rita looks over the log. “You’re getting the hang of it. Next time, tell me what you’d change before I ask.”',
          claim:'studentReview', ready:done>=2,
          items:[
            form('supervised','Complete two supervised practices · '+done+'/2',chestAvailable?'Hospital worklist · ask for help on a chest case':'No chest case is on this worklist. Try the college lab.',done>=2,chestAvailable?storyWorklist:rehearse,chestAvailable?'Hospital':'Practice in lab'),
            form('lab','Rehearse in the college lab','An alternate way to earn practice-review credit. It is not a clinical sign-off.',done>=2,rehearse,'Practice in lab')
          ],
          side:form('marker','Find Rita’s missing marker','Optional · check X-Ray Control',!!st.side,storySide,'Find marker')
        };
      }
      const ready=storyReady();
      return {
        title:'Finish semester '+(st.term+1),place:'College & clinical rotation',ready, advance:storyAdvance,
        items:[
          form('lecture','Attend lecture',storyTerm().subject,st.lecture,storySchool,'College'),
          form('homework','Turn in homework','College · finish after lecture',st.homework,storySchool,'College'),
          form('written','Pass written assessment · '+st.quiz+'/75','College · study or try the assessment',st.quiz>=75,storySchool,'College'),
          form('practical','Pass '+storyTerm().practical+' practical · '+st.practical+'/80','College lab · ask your instructor for a practical',st.practical>=80,storySchool,'College'),
          form('log','Complete required game checkoffs',storyNeeds().length?'Still needed: '+storyNeeds().join(', '):'All current game checkoffs done',!storyNeeds().length,storyLog,'Open log'),
          form('days','Finish the rotation · '+Math.min(st.day,st.length)+'/'+st.length+' days','Keep practicing or advance when today’s work is done.',st.day>=st.length,storyHome,'Back to shift')
        ],
        side:form('marker','Find Rita’s missing marker','Optional · check X-Ray Control',!!st.side,storySide,'Find marker')
      };
    }
    return leadGroup(st,q,true);
  }
  function leadGroup(state,q,story){
    const total=story?Number(q.techCases||0):Number(state.total||0);
    const isNext=!!q.lead;
    const limit=isNext?5:2;
    const coordinated=Number(q.coverage||0)+Number(q.mentoring||0)+Number(q.handoff||0);
    const ready=isNext?(total>=limit||total>=3&&coordinated>=2):(total>=2||total>=1&&coordinated>=1);
    return {
      title:isNext?(q.steady?'Build your hospital reputation':'Become the person they count on'):'Show you can run a shift',
      place:story?'Hospital worklist':'Main Hospital · X-Ray',
      claim:isNext?(q.steady?null:'steady'):'lead',ready:ready&&!(isNext&&q.steady),
      recap:isNext?'“When the worklist goes sideways, you’re the first person the team looks for.”':'The lead checks your handoff. “You kept the next shift from walking into a mess. That matters.”',
      items:[
        form('cases','Complete '+limit+' cases · '+Math.min(total,limit)+'/'+limit,story?'Open the Hospital worklist.':'Follow your current order from the Worklist.',total>=limit,story?storyWorklist:()=>menu('worklist'),'Worklist'),
        form('team','Or take the teamwork route',isNext?'Complete three cases and help with two team tasks.':'Complete one case and mentor, coordinate coverage, or hand off work.',
          isNext?total>=3&&coordinated>=2:total>=1&&coordinated>=1,story?storyWorklist:()=>menu('hospital'),story?'Worklist':'Hospital')
      ]
    };
  }
  function careerGroup(){
    const q=stateOf(S);
    if(!S.employed){
      const count=Object.values(S.practice||{}).reduce((sum,x)=>sum+Math.max(0,Number(x)||0),0);
      const cases=Math.max(count,Number(q.practiceCases||0));
      return {
        title:q.studentReview?'Prepare for independent checkoffs':'Earn your first practice review',place:'Main Hospital · X-Ray',
        claim:q.studentReview?null:'studentReview',ready:!q.studentReview&&(cases>=2||Object.keys(S.signoffs||{}).some(k=>S.signoffs[k])),
        recap:'A trainer looks at the first practice records. “Keep showing up ready. I’ll find you the next case.”',
        items:[form('supervised','Complete two practice cases · '+Math.min(2,cases)+'/2',
          q.studentReview?'Use your log to track the original competency requirements.':'Follow the worklist or ask your trainer for help during a case.',cases>=2,()=>menu('worklist'),'Worklist'),
          form('career-log','Open the competency log','See which game checkoffs still need practice.',false,()=>practiceMenu(),'Open log')]
      };
    }
    return leadGroup(S,q,false);
  }
  function options(story){
    const g=story?storyGroup():careerGroup();
    const q=stateOf(story?st:S);
    const items=g.side?[...g.items,g.side]:g.items;
    const pinned=items.find(t=>t.key===q.pinned&&!t.done)||g.items.find(t=>!t.done);
    return {g,q,items,pinned};
  }
  function claim(story){
    if(story?!storyActive():!careerActive())return;
    const {g,q}=options(story);
    if(!g.ready)return;
    if(g.advance){g.advance();return}
    if(!g.claim||q[g.claim])return;
    q[g.claim]=true;delete q.pinned;saveFor(story);
    if(story)storyView('Milestone reached','<p>'+esc(g.title)+'</p><p>'+esc(g.recap)+'</p>',storyButton('Continue','storyHome()',true),'scene-station.webp');
    else outcome('Milestone reached',g.title+'. '+g.recap,()=>{closePanel();hud()});
  }
  function open(story){
    if(story?!storyActive():!careerActive()||active||dialogState)return;
    const {g,q,items,pinned}=options(story);
    const content=`<div class="rad-quest-body"><h3>${esc(g.title)}</h3><p class="muted">${esc(g.place)}</p><div class="rad-quest-list"></div></div>`;
    if(story)storyView('Quest journal',content,storyButton('Back','storyHome()'),'scene-station.webp');
    else panel('Quest journal',content);
    const area=(story?$('cover'):OVER).querySelector('.rad-quest-list');
    for(const entry of items){
      const row=document.createElement('section'), heading=document.createElement('strong'), detail=document.createElement('small');
      row.className='rad-quest-row';
      heading.textContent=(entry.done?'✓ ':'○ ')+entry.title;
      detail.textContent=entry.hint;
      row.append(heading,detail);
      const actions=document.createElement('div');actions.className='rad-quest-actions';
      actions.append(button(entry.label,()=>entry.go()));
      if(!entry.done){
        const pin=button(pinned?.key===entry.key?'Pinned':'Pin',()=>{q.pinned=entry.key;saveFor(story);open(story)});
        pin.setAttribute('aria-pressed',String(pinned?.key===entry.key));actions.append(pin);
      }
      row.append(actions);area.append(row);
    }
    if(g.ready){
      const earn=button(g.advance?'Semester review':'Claim milestone',()=>claim(story),'primary');
      earn.id='rad-claim-milestone';area.append(earn);
    }
  }
  const oldHome=storyHome,oldJournal=storyJournal,oldRecord=storyFinishRecord;
  storyJournal=function(...args){return storyActive()&&(!st.final||st.hospital)?open(true):oldJournal.apply(this,args)};
  storyHome=function(...args){
    const result=oldHome.apply(this,args);
    const old=$('cover').querySelector('.story-content .story-quest');
    if(!old||!storyActive()||(st.final&&!st.hospital))return result;
    const {g,pinned}=options(true);
    const card=button((g.ready?'Milestone ready':pinned?g.title+' · '+pinned.title:g.title),()=>open(true),'rad-quest-pin');
    card.id='rad-story-pin';
    const location=document.createElement('small');location.textContent=g.place;
    card.append(location);
    old.replaceWith(card);
    return result;
  };
  storyFinishRecord=function(q,session,...args){
    const result=oldRecord.call(this,q,session,...args);
    if(storyActive()){
      const qs=stateOf(st);
      if(session.mode==='guided'&&!st.hospital&&st.term===0&&session.n==='Chest'&&q>=80)qs.labPractice=(qs.labPractice||0)+1;
      if(session.mode==='tech')qs.techCases=(qs.techCases||0)+1;
      storySave();
    }
    return result;
  };
  const oldFinish=finishExam;
  finishExam=function(...args){
    if(careerActive()&&active&&!S.employed){
      const score=active.quality.reduce((a,b)=>a+b,0)/Math.max(1,active.quality.length);
      if(score>=80) {const q=stateOf(S);q.practiceCases=(q.practiceCases||0)+1;}
    }
    return oldFinish.apply(this,args);
  };
  const pinnedButton=button('Quest',()=>open(false),'rad-quest-pin');
  pinnedButton.id='rad-career-pin';
  pinnedButton.hidden=true;
  $('app').querySelector('.assignment')?.append(pinnedButton);
  const oldHud=hud;
  hud=function(...args){
    const result=oldHud.apply(this,args);
    pinnedButton.hidden=!careerActive()||!!active||!OVER.hidden;
    if(!pinnedButton.hidden){
      const {g,pinned}=options(false);
      const label=g.ready?'Quest · Milestone ready':pinned?'Quest · '+pinned.title:'Quest · '+g.title;
      if(pinnedButton.textContent!==label)pinnedButton.textContent=label;
      const next=(S.order&&!morningActive())?$('objective').textContent:(pinned?.hint||g.place);
      pinnedButton.title=next;
    }
    return result;
  };
  window.RadQuests=Object.freeze({
    record(kind){
      if(!['coverage','handoff','mentoring'].includes(kind))return;
      if(storyActive()&&(!careerActive()||storySession)){const q=stateOf(st);q[kind]=(q[kind]||0)+1;storySave();}
      else if(careerActive()){const q=stateOf(S);q[kind]=(q[kind]||0)+1;save();hud();}
    },
    open:()=>storyActive()&&!careerActive()?open(true):open(false)
  });
})();
