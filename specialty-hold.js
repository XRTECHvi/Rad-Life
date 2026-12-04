/* Preserve existing specialty data and direct practice pages; hold new entry points. */
(() => {
  const notice=document.createElement('dialog');
  notice.className='rad-specialty-dialog';
  notice.id='rad-specialty-notice';
  notice.setAttribute('aria-labelledby','rad-specialty-notice-title');
  notice.innerHTML='<h2 id="rad-specialty-notice-title">Under construction</h2><p>Specialty training is on hold while the main hospital shift is being finished. Existing progress is unchanged.</p><form method="dialog"><button autofocus>Back</button></form>';
  document.body.append(notice);
  const hold=()=>{if(!notice.open)notice.showModal()};
  const specialtyLabel=/\bspecialty (?:academy|wing|training|passport)\b|\bCT\s*\/\s*MRI\b|\bIR\s*\/\s*Cath\b|\bMammo\s*\/\s*NM\b/i;
  function mark(root){
    for(const b of root?.querySelectorAll('button')||[]){
      const code=b.getAttribute('onclick')||'';
      if(!b.matches('#specialty-academy,#specialty-career')&&!specialtyLabel.test(b.textContent)&&
          !/go\(['"]special['"]\)|specialMenu\(\)|specialtyPassport\(/.test(code))continue;
      if(b.classList.contains('rad-specialty-paused'))continue;
      b.classList.add('rad-specialty-paused');
      b.title='Under construction';b.setAttribute('aria-haspopup','dialog');
      b.onclick=hold;
    }
  }
  const oldCover=showCover,oldMenu=menu,oldSpecial=specialMenu;
  showCover=function(...args){const r=oldCover.apply(this,args);mark($('cover'));return r};
  menu=function(...args){const r=oldMenu.apply(this,args);if(!OVER.hidden&&!dialogState)mark(OVER);return r};
  specialMenu=function(...args){
    if(S?.specialOrder||typeof sc!=='undefined'&&sc)return oldSpecial.apply(this,args);
    return hold();
  };
})();
