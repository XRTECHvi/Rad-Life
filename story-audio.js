/* RAD LIFE: opt-out theme, quiet Story music, and captioned offline PA audio. */
(() => {
  'use strict';

  const cover = $('cover'), overlay = $('overlay');
  const music = new Audio('./title-theme.mp3');
  music.preload = 'auto';
  music.loop = true;
  const MUSIC_KEY = 'radlife.menu.music.v1';
  const PA_KEY = 'radlife.story.pa.v1';
  const pages = [
    {text:'Code blue, CT department.', url:'./audio/rad-pa-blue-ct.mp3'},
    {text:'Code stroke, emergency department.', url:'./audio/rad-pa-stroke-er.mp3'},
    {text:'Code blue, intensive care.', url:'./audio/rad-pa-blue-icu.mp3'},
    {text:'Code stroke, CT department.', url:'./audio/rad-pa-stroke-ct.mp3'}
  ];
  const saved = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  };
  const put = (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
  };
  const cap = (value,min,max) => Math.min(max, Math.max(min,value));
  const old = saved(MUSIC_KEY,{});
  const numeric = Number(old?.volume);
  const prefs = {enabled:old?.enabled !== false, volume:Number.isFinite(numeric)?cap(numeric,0,100):35};
  let pagesOn = saved(PA_KEY,true) !== false;
  let scope = 'none', hospital = false, suspended = false;
  let audioContext, musicGain, playAttempt = null, musicBlocked = false;
  let activePage = null, activePageGain = null, pageGeneration = 0, nextPage = 0, previousPage = -1, previewIndex = 0;
  let pagePlaying = false, captionTimer, sceneRefresh = false, haveGesture = false;
  const pageBuffers = new Map();
  const make = (tag,text) => {
    const item = document.createElement(tag);
    if (text) item.textContent = text;
    return item;
  };
  const set = (item,text) => { if (item && item.textContent !== text) item.textContent = text; };
  const style = make('style', `
    .rad-music-controls{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px}
    .rad-music-controls label{display:inline-flex;align-items:center;gap:5px}
    .rad-music-controls small{flex-basis:100%;min-height:0;text-align:center;color:#e2d6b4}
    .rad-audio-open{white-space:nowrap}
    #rad-audio-dialog{box-sizing:border-box;width:min(25rem,calc(100vw - 2rem));max-height:calc(100dvh - 2rem);overflow:auto;color:#f2e9d5;background:#142c37;border:1px solid #73949d;border-radius:14px;padding:1rem}
    #rad-audio-dialog::backdrop{background:#02090cba}
    #rad-audio-dialog h2{margin:0 0 6px;font-size:1.3rem}
    #rad-audio-dialog label{display:flex;align-items:center;flex-wrap:wrap;gap:9px;min-height:44px}
    #rad-audio-dialog .rad-audio-actions{display:flex;gap:6px;flex-wrap:wrap}
    #rad-audio-dialog button{min-height:38px}
    #rad-pa-caption{position:fixed;z-index:85;bottom:max(7px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);box-sizing:border-box;max-width:calc(100vw - 1.1rem);width:max-content;pointer-events:none;color:#fff3cc;background:#10232ef4;border:1px solid #c5ae72;border-radius:7px;padding:5px 9px;font:600 .86rem/1.25 system-ui;text-align:center;box-shadow:0 1px 7px #07101370}
    #rad-pa-caption:empty{display:none}
  `);
  document.head.append(style);
  const caption = make('div');
  caption.id = 'rad-pa-caption';
  caption.setAttribute('role','status');
  caption.setAttribute('aria-live','polite');
  caption.setAttribute('aria-atomic','true');
  const dialog = make('dialog');
  dialog.id = 'rad-audio-dialog';
  dialog.setAttribute('aria-labelledby','rad-audio-heading');
  document.body.append(caption,dialog);

  function musicLevel() {
    const area = scope === 'story' ? .50 : 1;
    const duck = pagePlaying ? .22 : 1;
    return prefs.volume / 100 * area * duck;
  }
  function adjustMusic(smooth = false) {
    const value = musicLevel();
    if (musicGain && audioContext) {
      const time = audioContext.currentTime;
      musicGain.gain.cancelScheduledValues(time);
      if (smooth) musicGain.gain.setTargetAtTime(value,time,.055);
      else musicGain.gain.setValueAtTime(value,time);
    } else music.volume = value;
  }
  function updateIndicators() {
    set($('radMusicToggle'),prefs.enabled?'Music: On':'Music: Off');
    const slider = $('radMusicVolume');
    if (slider && slider.value !== String(prefs.volume)) slider.value = prefs.volume;
    set($('radMusicValue'),prefs.volume+'%');
    set($('radMusicStatus'),prefs.enabled && musicBlocked ?
      'Tap any game button to start sound.' : '');
    const musicCheck = $('rad-audio-music');
    if (musicCheck) musicCheck.checked = prefs.enabled;
    const volume = $('rad-audio-volume');
    if (volume && volume.value !== String(prefs.volume)) volume.value = prefs.volume;
    const pageCheck = $('rad-audio-pages');
    if (pageCheck) pageCheck.checked = pagesOn;
    const testBtn = $('rad-audio-test-page');
    if (testBtn) testBtn.disabled = !pagesOn || pagePlaying;
  }
  function syncMusic(userGesture = false) {
    adjustMusic();
    if (!prefs.enabled || !prefs.volume || scope === 'none' || document.hidden || suspended) {
      music.pause();
      updateIndicators();
      return;
    }
    if (userGesture) musicBlocked = false;
    if (!music.paused || playAttempt || musicBlocked) {
      updateIndicators();
      return;
    }
    playAttempt = music.play();
    if (playAttempt?.then) playAttempt.then(
      () => {
        musicBlocked = false;
        if (!prefs.enabled || !prefs.volume || scope === 'none' || document.hidden || suspended) music.pause();
      },
      error => {
        // A page/scope change can also interrupt a pending play on Safari.
        if (error?.name !== 'AbortError') musicBlocked = true;
      }
    ).finally(() => { playAttempt = null; updateIndicators(); });
    else playAttempt = null;
    updateIndicators();
  }

  function unlock() {
    haveGesture = true;
    if (!audioContext) {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (Context) {
        try {
          audioContext = new Context();
          const gain = audioContext.createGain();
          gain.gain.value = musicLevel();
          gain.connect(audioContext.destination);
          const source = audioContext.createMediaElementSource(music);
          source.connect(gain);
          musicGain = gain;
          music.volume = 1;
        } catch { /* Keep standard media playback if gain routing is unavailable. */ }
      }
    }
    if (audioContext && audioContext.state !== 'running') audioContext.resume().catch(()=>{});
    syncMusic(true);
  }

  function nextDelay() { return 90000 + Math.round(Math.random()*75000); }
  function resetSchedule() { nextPage = hospital && pagesOn ? Date.now() + nextDelay() : 0; }
  function clearCaption() {
    clearTimeout(captionTimer);
    set(caption,'');
    set($('rad-audio-dialog-status'),'');
  }
  function stopPage() {
    ++pageGeneration;
    if (activePage) {
      activePage.onended = null;
      try { activePage.stop(); } catch {}
      activePage.disconnect();
      activePage = null;
      activePageGain?.disconnect();
      activePageGain = null;
    }
    if (pagePlaying) {
      pagePlaying = false;
      adjustMusic(true);
    }
    clearCaption();
    updateIndicators();
  }
  function bufferFor(page) {
    if (!pageBuffers.has(page.url)) {
      pageBuffers.set(page.url, fetch(page.url).then(response => {
        if (!response.ok) throw new Error('page audio unavailable');
        return response.arrayBuffer();
      }).then(bytes => audioContext.decodeAudioData(bytes)).catch(error => {
        pageBuffers.delete(page.url);
        throw error;
      }));
    }
    return pageBuffers.get(page.url);
  }
  async function playPage(manual = false) {
    if (!pagesOn || document.hidden || suspended || pagePlaying ||
        !manual && (!hospital || !!storySession?.assessment)) return;
    const generation = ++pageGeneration;
    const candidates = pages.map((_,i) => i).filter(i => i !== previousPage);
    const index = manual ? previewIndex++ % pages.length : candidates[Math.floor(Math.random()*candidates.length)];
    const item = pages[index];
    pagePlaying = true; // Reserve immediately so double taps never overlap.
    set(caption,(manual?'Test PA: ':'Hospital PA: ')+item.text);
    set($('rad-audio-dialog-status'),item.text);
    updateIndicators();
    try {
      if (!audioContext) throw new Error('Web Audio unavailable');
      if (manual && audioContext.state !== 'running') await audioContext.resume();
      if (audioContext.state !== 'running') throw new Error('Web Audio awaits gesture');
      const buffer = await bufferFor(item);
      if (generation !== pageGeneration) return;
      const source = audioContext.createBufferSource();
      const gain = audioContext.createGain();
      gain.gain.value = .70;
      source.buffer = buffer;
      source.connect(gain).connect(audioContext.destination);
      activePage = source;
      activePageGain = gain;
      adjustMusic(true);
      source.onended = () => {
        if (generation !== pageGeneration) return;
        source.disconnect(); gain.disconnect();
        activePage = null;
        activePageGain = null;
        pagePlaying = false;
        adjustMusic(true);
        updateIndicators();
        captionTimer = setTimeout(clearCaption,1600);
        resetSchedule();
      };
      source.start();
      previousPage = index;
    } catch {
      if (generation !== pageGeneration) return;
      pagePlaying = false;
      adjustMusic(true);
      set($('rad-audio-dialog-status'),'Audio unavailable. Caption: '+item.text);
      captionTimer = setTimeout(clearCaption,4500);
      updateIndicators();
      resetSchedule();
    }
  }

  function button(label,run,id) {
    const node = make('button',label);
    node.type = 'button';
    if (id) node.id = id;
    node.addEventListener('click',run);
    return node;
  }
  function toggleMusic(value) {
    prefs.enabled = value;
    put(MUSIC_KEY,prefs);
    syncMusic(true);
  }
  function updateVolume(value) {
    prefs.volume = cap(Number(value),0,100);
    put(MUSIC_KEY,prefs);
    syncMusic(true);
  }
  function openControls() {
    if (dialog.open) return;
    const headline = make('h2','Game audio');
    headline.id = 'rad-audio-heading';
    const musicOption = make('label');
    const musicBox = make('input');
    musicBox.type = 'checkbox'; musicBox.id = 'rad-audio-music';
    musicBox.checked = prefs.enabled;
    musicBox.addEventListener('change',() => toggleMusic(musicBox.checked));
    musicOption.append(musicBox,'Music');
    const volumeOption = make('label');
    const volume = make('input');
    volume.type='range'; volume.id='rad-audio-volume'; volume.min='0'; volume.max='100'; volume.step='5';
    volume.value = prefs.volume;
    volume.addEventListener('input',() => updateVolume(volume.value));
    volumeOption.append('Music volume',volume);
    const pageOption = make('label');
    const pageBox = make('input');
    pageBox.type='checkbox'; pageBox.id='rad-audio-pages'; pageBox.checked=pagesOn;
    pageBox.addEventListener('change',() => {
      pagesOn = pageBox.checked;
      put(PA_KEY,pagesOn);
      if (!pagesOn) stopPage();
      resetSchedule();
      updateIndicators();
    });
    pageOption.append(pageBox,'Hospital pages and captions');
    const explain = make('p','Music stays soft during Story and pauses when you leave. Hospital calls are fictional background audio, not game instructions.');
    const status = make('p'); status.id='rad-audio-dialog-status'; status.setAttribute('role','status');
    const actions = make('div'); actions.className='rad-audio-actions';
    const test = button('Test hospital page',() => { unlock(); playPage(true); },'rad-audio-test-page');
    actions.append(test,button('Done',() => dialog.close()));
    dialog.replaceChildren(headline,musicOption,volumeOption,pageOption,explain,actions,status);
    dialog.showModal();
    updateIndicators();
  }
  function addOpen(container) {
    if (!container || container.querySelector('.rad-audio-open')) return;
    const control = button('Audio',openControls);
    control.className = 'rad-audio-open';
    control.setAttribute('aria-label','Audio settings');
    container.append(control);
  }
  function controlsOnTitle() {
    const parent = cover.querySelector('.covercard');
    if (!parent || parent.querySelector('#radMusicToggle')) return;
    const group = make('div'); group.className='rad-music-controls';
    const musicToggle = button('Music: On',() => {
      // The first press is an audio-unlock action if the browser blocked autoplay.
      if (prefs.enabled && musicBlocked) { unlock(); }
      else { toggleMusic(!prefs.enabled); if (prefs.enabled) unlock(); }
    },'radMusicToggle');
    const label = make('label','Volume ');
    const input = make('input');
    input.id='radMusicVolume'; input.type='range'; input.min='0'; input.max='100'; input.step='5';
    input.setAttribute('aria-label','Menu music volume');
    input.value=prefs.volume;
    input.addEventListener('input',() => updateVolume(input.value));
    const value = make('span'); value.id='radMusicValue';
    label.append(input,value);
    const status = make('small'); status.id='radMusicStatus';
    group.append(musicToggle,label,status);
    addOpen(group);
    parent.append(group);
  }

  const hospitalScenes = /^(Hospital worklist|Clinical opportunity|Priority clarified|Coverage coordinated|Registered technologist|Unresolved requests|The Exam That Changes Everything|Exam stopped|Safety record|Occurrence review)$/;
  function detect() {
    const storyHeader = !cover.hidden ? cover.querySelector('.story-shell header') : null;
    const storyScreen = storyHeader && !/TRAINING MODE/.test(storyHeader.querySelector('small')?.textContent || '');
    const storyExam = cover.hidden && !!storySession && Number(storySlot) > 0;
    const newScope = storyScreen || storyExam ? 'story' :
      (!cover.hidden && !!cover.querySelector('.beyond-cover') ? 'title' : 'none');
    const newHospital = storyExam || !!(storyScreen && hospitalScenes.test(cover.querySelector('.story-art h1')?.textContent || ''));
    if (newHospital !== hospital) { hospital = newHospital; resetSchedule(); }
    if (newScope !== scope) {
      scope = newScope;
      if (scope !== 'story') stopPage();
    }
    if (scope === 'title') controlsOnTitle();
    if (storyScreen) addOpen(storyHeader);
    if (storyExam && !overlay.hidden) addOpen(overlay.querySelector(':scope > .row'));
    syncMusic();
  }
  function queueDetect() {
    if (sceneRefresh) return;
    sceneRefresh = true;
    queueMicrotask(() => { sceneRefresh = false; detect(); });
  }
  const observer = new MutationObserver(queueDetect);
  const watch = {attributes:true, attributeFilter:['hidden','class'], childList:true, subtree:true};
  observer.observe(cover,watch); observer.observe(overlay,watch);
  // Click (rather than touchstart) is a trusted activation on iPhone.
  document.addEventListener('click',event => {
    if (!event.isTrusted || event.target.closest?.('#radMusicToggle,#rad-audio-dialog')) return;
    if (scope !== 'none' || event.target.closest?.('.rad-audio-open')) unlock();
  },true);
  document.addEventListener('keydown',event => {
    if (event.isTrusted && ['Enter',' '].includes(event.key) &&
        !event.target.closest?.('#radMusicToggle,#rad-audio-dialog') && scope !== 'none') unlock();
  },true);
  document.addEventListener('visibilitychange',() => {
    if (document.hidden) stopPage();
    else if (haveGesture && audioContext?.state !== 'running') audioContext?.resume().catch(()=>{});
    resetSchedule();
    syncMusic();
  });
  window.addEventListener('pagehide',() => { suspended = true; stopPage(); music.pause(); });
  window.addEventListener('pageshow',() => { suspended = false; syncMusic(); });
  setInterval(() => {
    if (!nextPage || Date.now() < nextPage || document.hidden || suspended || dialog.open) return;
    if (storySession?.assessment) { nextPage = Date.now()+15000; return; }
    if (!audioContext || audioContext.state !== 'running') { nextPage = Date.now()+15000; return; }
    nextPage = 0;
    playPage();
  },1000);
  queueDetect();
})();
