/* Original RAD LIFE theme. Separate from gameplay effects; no ambient static. */
(function(){
 const cover=document.getElementById('cover');
 const audio=new Audio('./title-theme.mp3');audio.loop=true;audio.preload='auto';
 const key='radlife.menu.music.v1';let prefs={enabled:true,volume:35};
 try{prefs={...prefs,...JSON.parse(localStorage.getItem(key)||'{}')}}catch{}
 prefs.volume=Math.max(0,Math.min(100,Number(prefs.volume)||0));
 let unlocked=false,atMenu=false,playing=false;
 function store(){try{localStorage.setItem(key,JSON.stringify(prefs))}catch{}}
 function render(){let b=document.getElementById('radMusicToggle');if(b)b.textContent=prefs.enabled?'Music: On':'Music: Off';let v=document.getElementById('radMusicValue');if(v)v.textContent=prefs.volume+'%';let t=document.getElementById('radMusicStatus');if(t)t.textContent=prefs.enabled&&!unlocked?'Tap Music: On or the title screen to start music.':'';}
 function stop(){audio.pause();playing=false;}
 function sync(){audio.volume=prefs.volume/100;if(!prefs.enabled||!atMenu||cover.hidden||document.hidden){stop();return}if(unlocked&&!playing){playing=true;audio.play().catch(()=>{playing=false;unlocked=false;render()})}render()}
 function gesture(){unlocked=true;sync()}
 const old=showCover;showCover=function(){old();atMenu=true;const card=cover.querySelector('.covercard')||cover;let div=document.createElement('div');div.className='rad-music-controls';div.innerHTML='<button id="radMusicToggle" type="button">Music: On</button><label>Volume <input id="radMusicVolume" type="range" min="0" max="100" step="5" aria-label="Menu music volume"><span id="radMusicValue"></span></label><small id="radMusicStatus"></small>';card.append(div);const toggle=div.querySelector('button');toggle.onclick=e=>{e.stopPropagation();if(prefs.enabled&&!unlocked){unlocked=true}else prefs.enabled=!prefs.enabled;store();sync();render()};let slider=div.querySelector('input');slider.value=prefs.volume;slider.oninput=()=>{prefs.volume=Number(slider.value);unlocked=true;store();sync();render()};sync();render()};
 const observer=new MutationObserver(()=>{if(atMenu&&(!cover.querySelector('#radMusicToggle')||cover.hidden)){atMenu=false;stop()}});observer.observe(cover,{attributes:true,attributeFilter:['hidden'],childList:true,subtree:true});
 cover.addEventListener('click',e=>{if(atMenu&&!e.target.closest('.rad-music-controls')&&!e.target.closest('button'))gesture()});
 document.addEventListener('visibilitychange',sync);window.addEventListener('pagehide',stop);window.addEventListener('pageshow',sync);
})();
