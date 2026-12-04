'use strict';
// A reference inventory and private game practice tracker; no clinical verification.
(() => {
  const data=window.radStudentCatalog;
  if(!data) return;
  const make=(tag,txt,attrs={})=>{
    const node=document.createElement(tag);
    if(txt)node.textContent=txt;
    Object.assign(node,attrs);
    return node;
  };
  const button=(txt,handler)=>make('button',txt,{type:'button',onclick:handler});
  const d=make('dialog',null,{id:'student-trainer'});
  d.setAttribute('aria-labelledby','trainer-title');
  const title=make('h2','Superstar 3D · Student Trainer',{id:'trainer-title'});
  const warning=make('p','Practice only. No ARRT credit or clinical sign-off. In-game projection scores are not evidence of clinical competence.');
  const controls=make('div',null,{className:'trainer-controls'});
  const searchable=make('input',null,{type:'search',placeholder:'Search procedures',id:'trainer-search'});
  const edition=make('select',null,{id:'trainer-edition'});
  const group=make('select',null,{id:'trainer-group'});
  const coverage=make('select',null,{id:'trainer-coverage'});
  const legend=make('p',null,{id:'trainer-legend'});
  const rows=make('div',null,{className:'trainer-list'});
  const footer=make('div',null,{className:'trainer-bottom'});
  const exportLink=make('a','Official ARRT requirements',{href:'https://www.arrt.org/pages/earn-arrt-credentials/credential-options/radiography',target:'_blank',rel:'noopener noreferrer'});
  const option=(select, id, label)=>select.add(new Option(label,id));
  option(edition,'2022','2022 curriculum');
  option(edition,'2027','2027 curriculum');
  option(group,'','All sections');
  for(const g of data.groups)option(group,g,g);
  option(coverage,'all','All procedures');
  option(coverage,'mandatory','Mandatory');
  option(coverage,'elective','Elective');
  option(coverage,'playable','Has 3D drills');
  option(coverage,'planned','No 3D drill yet');
  function label(txt,child){const l=make('label',txt);l.append(child);return l}
  edition.value='2027';
  try{if(localStorage.getItem('rad3d.trainer.edition')==='2022')edition.value='2022'}catch{}
  const seriesKey='rad3d.trainer.series.v1';
  const seriesNames=new Set(['Routine chest','Hand series','Wrist series']);
  let series=null, seriesResults={};
  try{const saved=JSON.parse(localStorage.getItem(seriesKey)||'{}');if(saved&&typeof saved==='object'&&!Array.isArray(saved))seriesResults=saved}catch{}
  controls.append(label('Curriculum edition',edition),label('Section',group),label('Show',coverage),label('Find an exam',searchable));
  function getProgress(drill){
    const entry=progress[drill]||{};
    function label(v){return !v?'Not attempted':v.passed?'Passed in game':'Needs retry'}
    return ['Practice: '+label(entry.practice),'Simulation: '+label(entry.simulation)];
  }
  function available(item){return (item.drills||[]).filter(n=>Object.hasOwn(protocols,n))}
  const areas=[
    ['head','Skull & head',r=>r.group==='Head'],
    ['chest','Chest & shoulder',r=>r.group==='Chest and thorax'||['Clavicle','Shoulder','Scapula','Acromioclavicular joints','Shoulder or humerus trauma'].includes(r.name)],
    ['abdomen','Abdomen & pelvis',r=>r.group==='Abdomen'||['Pelvis','Hip','Recumbent cross-table lateral hip','Sacrum or coccyx','Sacroiliac joints'].includes(r.name)],
    ['upper','Upper extremities',r=>r.group==='Upper extremity'||r.name==='Clavicle'],
    ['lower','Lower extremities',r=>r.group==='Lower extremity'],
    ['spine','Spine & pelvis',r=>r.group==='Spine and pelvis']
  ].concat(['Fluoroscopy','Mobile C-arm','Mobile X-ray','Pediatric','Geriatric'].map(g=>[g,g,r=>r.group===g]));
  const related={
    'Pelvis':['Pelvic inlet','Pelvic outlet','Judet views (iliac and obturator)']
  };
  const expandCourse=(card,item)=>{
    const drill=available(item);
    card.append(make('p',item.group+' · '+(item.status==='mandatory'?'Mandatory':'Elective'),{className:'trainer-group-label'}));
    if(!drill.length)card.append(make('p','Listed only: 3D drill not built yet.'));
    const additions=related[item.name];
    if(additions)card.append(make('p','Planned projections: '+additions.join(', ')+'. These are not separate ARRT checklist entries.'));
    return drill;
  };
  let selectedArea='', selectedOfficial='';
  function labDirectory(){
    const directory=make('div',null,{id:'lab-exam-directory'});
    const nav=make('div',null,{className:'lab-areas'});
    nav.setAttribute('aria-label','Exam groups');
    const result=make('div',null,{className:'lab-exam-results',id:'lab-group-exams'});
    const navButtons=[];
    function drawArea(){
      result.replaceChildren();
      const area=areas.find(a=>a[0]===selectedArea);
      let label=selectedOfficial||area?.[1];
      if(!label){
        result.append(make('p','Choose a group to see its exams.',{className:'info'}));
        return;
      }
      const subset=data.editions[edition.value].filter(r=>selectedOfficial?r.group===selectedOfficial:area[2](r));
      result.append(make('h3',label,{className:'lab-group-heading'}));
      for(const item of subset){
        const card=make('details',null,{className:'trainer-card'});
        const drill=available(item);
        card.append(make('summary',item.name+(drill.length?'':' · Listed only')));
        expandCourse(card,item);
        if(seriesNames.has(item.name)&&drill.length>1){
          card.append(button((sessionMode==='Simulation'?'Simulate':'Practice')+' full '+item.name.toLowerCase(),()=>startSeries(item,sessionMode)));
        }
        const choices=make('div',null,{className:'lab-areas'});
        for(const name of drill) choices.append(button(name,()=>chooseProjection(name)));
        card.append(choices);
        result.append(card);
      }
    }
    for(const [id,label] of areas){
      const b=button(label,()=>{
        selectedArea=id;selectedOfficial='';
        official.value='';
        for(const [key,node] of navButtons)node.setAttribute('aria-pressed',String(key===id));
        drawArea();
      });
      b.setAttribute('aria-controls','lab-group-exams');
      b.setAttribute('aria-pressed',String(id===selectedArea&&!selectedOfficial));
      navButtons.push([id,b]);nav.append(b);
    }
    const official=make('select',null,{id:'lab-official-section'});
    option(official,'','Choose an official section');
    for(const g of data.groups)option(official,g,g);
    official.value=selectedOfficial;
    official.onchange=()=>{
      selectedOfficial=official.value;if(selectedOfficial)selectedArea='';
      for(const [key,node] of navButtons)node.setAttribute('aria-pressed',String(key===selectedArea&&!selectedOfficial));
      drawArea();
    };
    directory.append(nav,label('ARRT sections · '+edition.value,official),result);
    drawArea();
    return directory;
  }
  function begin(exam, mode, continuing=mode==='Practice'&&canCarryPracticeProjection(exam)){
    if(sessionOpen)return;
    selectedGroup=Object.keys(groups).find(g=>groups[g].includes(exam))||selectedGroup;
    sessionMode=mode;
    d.close();
    labReturnToTrainer=open;
    beginExam(exam,{carrySetup:continuing});
  }
  function startSeries(item, mode){
    const views=available(item);
    if(!seriesNames.has(item.name)||views.length<2||sessionOpen)return;
    series={name:item.name,views,index:0,mode,results:[]};
    begin(views[0],mode,false);
  }
  function continueSeries(current){
    if(series!==current||series.index+1>=series.views.length)return;
    $('result').classList.remove('open');
    series.index++;
    begin(series.views[series.index],series.mode,true);
  }
  function reportSeries(result,current){
    if(series!==current||current.views[current.index]!==result.exam||!$('result').classList.contains('open'))return;
    const report=$('report');
    if(report.querySelector('.trainer-series-result'))return;
    const block=make('div',null,{className:'trainer-series-result'});
    const canAdvance=current.mode==='Simulation'||result.passed===true;
    block.append(make('strong',current.name+' · View '+(current.index+1)+' of '+current.views.length));
    if(canAdvance) current.results[current.index]={name:result.exam,passed:result.passed===true,grade:result.grade};
    if(!canAdvance){
      block.append(make('p','Correct this view and try again before moving on.'));
      block.append(button('Retry this view',()=>$('repeat').click()));
    }else if(current.index+1<current.views.length){
      block.append(make('p','Series in progress. This is not a series pass.'));
      block.append(button('Next view in series',()=>continueSeries(current)));
    }else{
      const passed=current.results.length===current.views.length&&current.results.every(v=>v?.passed);
      block.append(make('h3',passed?'Series pass · practice only':'Series needs retry'));
      block.append(make('p',current.results.map(v=>v.name+': '+(v.passed?'Pass':'Needs retry')).join(' · ')));
      const prior=seriesResults[current.name]||{};
      seriesResults[current.name]={...prior,[current.mode]:{passed,views:current.results,date:new Date().toISOString().slice(0,10)}};
      try{localStorage.setItem(seriesKey,JSON.stringify(seriesResults))}catch{}
      series=null;
      block.append(button('Back to Student Trainer',()=>{$('result').classList.remove('open');modeMenu();open()}));
    }
    report.append(block);
  }
  const baseRecordAttempt=recordAttempt;
  recordAttempt=function(r){
    baseRecordAttempt(r);
    const activeSeries=series;
    if(activeSeries)queueMicrotask(()=>reportSeries(r,activeSeries));
  };
  const baseModeMenu=modeMenu;
  modeMenu=function(){
    if(series&&!sessionOpen&&!confirm('Leave this exam series? It will not count as a completed series.'))return;
    const result=baseModeMenu();
    if(!sessionMode)series=null;
    return result;
  };
  function filtered(){
    const search=searchable.value.trim().toLowerCase();
    return data.editions[edition.value].filter(item=>{
      const f=coverage.value;
      return (!group.value||group.value===item.group)&&(!search||[item.name,item.group,...(item.drills||[])].join(' ').toLowerCase().includes(search))
        && (f==='all'||f===item.status||f==='playable'&&available(item).length||f==='planned'&&!available(item).length);
    });
  }
  function draw(){
    const all=data.editions[edition.value], picked=filtered();
    const live=all.filter(item=>available(item).length).length;
    legend.textContent=(edition.value==='2027'?'35 mandatory + 17 electives selected by the program. ':'36 mandatory + 15 electives selected by the program. ')
      +live+' of '+all.length+' procedure entries have at least one playable 3D projection. A projection drill is not a full exam.';
    rows.replaceChildren();
    if(!picked.length)rows.append(make('p','No matching procedures.'));
    for(const item of picked){
      const drill=available(item);
      const card=make('details',null,{className:'trainer-card'});
      const head=make('summary',item.name+' · '+(item.status==='mandatory'?'Mandatory':'Elective')+' · '+(drill.length?'3D drills available':'Listed only'));
      card.append(head);
      expandCourse(card,item);
      if(seriesNames.has(item.name)&&drill.length>1){
        const actions=make('div',null,{className:'trainer-actions'});
        actions.append(button('Practice full '+item.name.toLowerCase(),()=>startSeries(item,'Practice')),button('Simulate full '+item.name.toLowerCase(),()=>startSeries(item,'Simulation')));
        card.append(actions);
        const prior=seriesResults[item.name]||{};
        for(const mode of ['Practice','Simulation'])if(prior[mode])card.append(make('p',mode+' series: '+(prior[mode].passed?'Passed in game':'Needs retry')));
      }
      for(const name of drill){
        const [practice,simulation]=getProgress(name);
        const cell=make('div',null,{className:'trainer-drill'});
        cell.append(make('strong',name),make('span',practice+' · '+simulation));
        const actions=make('div',null,{className:'trainer-actions'});
        actions.append(button('Practice '+name,()=>begin(name,'Practice')),button('Simulate '+name,()=>begin(name,'Simulation')));
        cell.append(actions);card.append(cell);
      }
      rows.append(card);
    }
  }
  function backup(){
    const drills=[...new Set(data.editions[edition.value].flatMap(x=>available(x)))];
    const lines=['Projection,Mode,Result,Game score,Practice date'];
    for(const name of drills)for(const mode of ['practice','simulation']){
      const v=progress[name]?.[mode];
      if(!v)continue;
      // Only allow known drill names and typed game values into the export.
      const date=/^\d{4}-\d{2}-\d{2}$/.test(v.date)?v.date:'';
      const score=Number.isFinite(v.grade)&&v.grade>=0&&v.grade<=100?v.grade:'';
      lines.push([name,mode,v.passed===true?'Passed in game':'Needs retry',score,date].join(','));
    }
    const link=make('a',null,{download:'rad-life-practice-only.csv',href:URL.createObjectURL(new Blob([lines.join('\r\n')],{type:'text/csv'}))});
    document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
  }
  edition.onchange=()=>{try{localStorage.setItem('rad3d.trainer.edition',edition.value)}catch{}draw()};
  group.onchange=coverage.onchange=searchable.oninput=draw;
  footer.append(exportLink,button('Export practice results',backup),button('Back to lab',()=>d.close()));
  const top=make('div',null,{className:'trainer-top'});
  const back=button('← Back',()=>d.close());
  back.setAttribute('aria-label','Back from Student Trainer');
  top.append(back,title);
  d.append(top,warning,controls,legend,rows,footer);
  document.body.append(d);
  function open(){
    if(sessionOpen||d.open)return;
    draw();d.showModal();d.scrollTop=0;
  }
  const baseRender=render;
  render=function(){
    const result=baseRender();
    if(series&&sessionMode){
      $('panel').querySelectorAll('[data-group],[data-start],#progress').forEach(el=>{el.hidden=true;el.style.display='none'});
      $('panel').prepend(make('p',series.name+' · View '+(series.index+1)+' of '+series.views.length,{className:'trainer-series-progress'}));
      const change=$('mode-menu');if(change)change.textContent='Exit series';
    }
    const menu=$('quick-exam-menu');
    if(menu){
      if(series)menu.hidden=true;
      else if(sessionExam){
        const wrapper=make('details',null,{className:'lab-another-exam'});
        wrapper.append(make('summary','Choose another exam'),labDirectory());
        menu.replaceWith(wrapper);
      } else menu.replaceWith(labDirectory());
    }
    if(!sessionMode&&!document.getElementById('student-trainer-open')){
      const launch=button('Student Trainer · ARRT procedure checklist',open);
      launch.id='student-trainer-open';
      $('panel').append(launch);
    }
    return result;
  };
  render();
  if(new URL(location.href).searchParams.get('student')==='1')open();
})();
