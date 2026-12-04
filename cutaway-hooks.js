/* Cinematic entry points. Original care, shift and conversation logic still commits the action. */
(() => {
  'use strict';
  let playing = null;
  const isCareer = () => !!S && S.mode === 'career' && !storySession;
  const isCampaign = () => !!st && Number(storySlot) > 0;
  const erRoom = 'ER 12';
  const portableChest = order => order?.port && order.exam?.n === 'Portable chest';
  const gap = (state,key,value,count) => value - (state[key] ?? -count) >= count;
  const stageKey = () => (st.hospital ? 'tech' : 'term' + st.term) + ':' + st.day;
  const profile = (isStory = false) => {
    const actor = isStory ? st?.profile : S?.profile;
    if (!actor) return {};
    return { ...actor, gender:actor.gender, skin:actor.skin,
      hair:actor.style ?? actor.hair, hairColor:actor.hairColor ?? (actor.style ? actor.hair : undefined),
      scrub:actor.scrub ?? actor.shirt, beard:actor.beard, accessory:actor.accessory };
  };

  function show(kind, options, next) {
    if (playing) return playing.promise;
    if (typeof window.RadCutaways?.play !== 'function') return next();
    held = null;
    walkTo = null;
    const marker = {};
    playing = marker;
    const resume = () => {
      if (playing !== marker) return;
      playing = null;
      held = null;
      walkTo = null;
      return next();
    };
    try {
      marker.promise = Promise.resolve(window.RadCutaways.play(kind, options)).then(resume, resume);
      return marker.promise;
    } catch {
      // A rendering failure must never strand the game or rerun the action.
      return resume();
    }
  }

  const oldTick = tick;
  tick = function (now) {
    if (!playing) return oldTick(now);
    last = now;
    requestAnimationFrame(tick);
  };

  document.addEventListener('keydown',event=>{
    if (playing && Object.hasOwn(keys,event.key)) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);

  const oldAttendance = attendanceDialogue;
  attendanceDialogue = function (record) {
    const state = S;
    const margin = record?.scheduled - record?.arrival;
    const resume=()=>{
      if(S!==state)return;
      const fallback=()=>oldAttendance.call(this,record);
      return window.RadShift?.careerAttendance?window.RadShift.careerAttendance(record,fallback):fallback();
    };
    if (isCareer() && record?.late === 0 && margin >= 0 && margin <= 2)
      return show('clock-in',{profile:profile(),variant:margin===0?'exact':'close'},resume);
    return resume();
  };

  // This is the existing standoff dialog, only after the base game already chose its 13% event.
  const oldDialog = dialog;
  dialog = function (...args) {
    const state = S, location = S?.location;
    const resume = () => { if (S === state && S?.location === location) return oldDialog.apply(this,args); };
    if (isCareer() && args[0] === 'Elevator standoff' && S.location === 'main' && S.portable) {
      if(S.order){S.order.cutawayElevatorShown=true;save()}
      return show('elevator',{profile:profile()},resume);
    }
    return resume();
  };

  const oldAssign = assign;
  assign = function (...args) {
    const before = S?.order;
    const result = oldAssign.apply(this,args);
    const order = S?.order;
    // Keep existing isolation cases. The original map offers an ER X-ray room; route some
    // subsequent routine portable chest orders there instead of repeatedly serving the ICU.
    if (isCareer() && order && order !== before && portableChest(order) && !order.iso &&
        S.total >= 1 && gap(S,'cutawayErRouteAt',S.total,5) && Math.random() < .22) {
      const room = locations.er.spots.find(spot => spot[3] === 'exam');
      if (room) {
        order.room = erRoom;
        order.roomX = room[0];
        order.cutawayErRoute = true;
        S.cutawayErRouteAt = S.total;
        save();
        hud();
      }
    }
    return result;
  };

  const oldGo = go;
  go = function (location, ...args) {
    if (isCareer() && location === 'icu' && S.location === 'main' && S.portable &&
        portableChest(S.order) && S.order.cutawayErRoute) location = 'er';
    return oldGo.call(this,location,...args);
  };

  const oldAct = act;
  act = function (...args) {
    if (playing) return playing.promise;
    const order = S?.order, state = S;
    if (isCareer() && OVER.hidden && S.location === 'er' && S.portable &&
        S.status === 'Active' && portableChest(order) && order.cutawayErRoute) {
      const nearest = near();
      if (nearest?.d <= 52 && nearest.s[3] === 'exam' && nearest.s[0] === order.roomX) {
        const resume = () => {
          if (S !== state || S.order !== order || S.location !== 'er') return;
          sceneContext = 'er';
          return beginPatient();
        };
        if (order.cutawayErSeen) return resume();
        order.cutawayErSeen = true;
        save();
        return show('er-rush',{profile:profile()},resume);
      }
    }
    if(isCareer()&&OVER.hidden&&S.location==='icu'&&S.portable&&S.status==='Active'&&
      portableChest(order)&&!order.iso&&!order.cutawayElevatorShown&&!order.cutawayQuietChecked){
      const nearest=near();
      if(nearest?.d<=52&&nearest.s[3]==='exam'&&nearest.s[0]===order.roomX){
        order.cutawayQuietChecked=true;
        const shows=S.cutawayQuietDay!==S.day&&(S.total+S.day)%3===1;
        if(shows)S.cutawayQuietDay=S.day;
        save();
        if(shows)return show('quiet-icu',{profile:profile()},()=>S===state&&S.order===order&&oldAct.apply(this,args));
      }
    }
    return oldAct.apply(this,args);
  };

  const oldStoryWorklist = storyWorklist;
  storyWorklist = function (...args) {
    const result = oldStoryWorklist.apply(this,args);
    if (!isCampaign()) return result;
    const shift = stageKey();
    const beat = Math.max(0,Number(st.day)||0) + (Number(st.term)||0) + (st.hospital?2:0);
    // Optional arrival check: no blocking worklist, no time passing while reading menus.
    const margin = beat%3 === 1 ? (beat%2 ? 1 : 0) : 8;
    const section = document.createElement('div');
    section.className = 'story-line';
    section.id = 'story-clinical-clock';
    const text = document.createElement('div');
    const button = document.createElement('button');
    button.type = 'button';
    button.id = 'story-clock-in';
    button.textContent = 'Clock in';
    const checked = () => {
      text.textContent = 'Clinical check-in saved.';
      button.remove();
    };
    if (st.cutawayClockShift === shift) {
      checked();
    } else {
      text.textContent = margin ? 'Clinical arrival · '+margin+' min to spare' : 'Clinical arrival · right on time';
      const state = st;
      button.onclick = () => {
        if (playing || st !== state || st.cutawayClockShift === shift) return;
        st.cutawayClockShift = shift;
        storySave();
        checked();
        if (margin <= 2) return show('clock-in',{profile:profile(true),variant:margin===0?'exact':'close'},()=>{});
      };
    }
    section.append(text);
    if (st.cutawayClockShift !== shift) section.append(button);
    $('cover').querySelector('.story-content')?.prepend(section);
    return result;
  };

  const oldStoryPatient = storyPatient;
  storyPatient = function (name,mode,where) {
    if (playing) return playing.promise;
    const state = st;
    const args = [name,mode,where];
    const resume = () => { if (st === state) return oldStoryPatient.apply(this,args); };
    if (!isCampaign() || !name.startsWith('Portable') ||
        !['clinical','competency','tech','final'].includes(mode)) return resume();
    const order = mode === 'final' ? null : st.queue?.[storyOrderIndex];
    const shift = stageKey();
    if (where === 'ER' && (mode === 'final' || !!order?.urgent)) {
      if ((mode === 'final' && st.cutawayFinalEr) || order?.cutawayErSeen) return resume();
      if (mode === 'final') st.cutawayFinalEr = true;
      if (order) order.cutawayErSeen = true;
      storySave();
      return show('er-rush',{profile:profile(true)},resume);
    }
    if (/^ICU\b/.test(where) && order && !order.cutawayElevatorChecked && st.cutawayElevatorShift !== shift) {
      order.cutawayElevatorChecked = true;
      // Once per ordered visit. Ordinary portable travel proceeds without a scene.
      const play = Math.random() < .22;
      if (play) st.cutawayElevatorShift = shift;
      storySave();
      if (play) return show('elevator',{profile:profile(true)},resume);
    }
    if(/^ICU\b/.test(where)&&order&&!order.urgent&&!order.cutawayQuietChecked&&st.cutawayQuietShift!==shift&&st.cutawayElevatorShift!==shift){
      order.cutawayQuietChecked=true;
      const plays=(st.day+st.term+(st.completed||0))%3===1;
      if(plays)st.cutawayQuietShift=shift;
      storySave();
      if(plays)return show('quiet-icu',{profile:profile(true)},resume);
    }
    return resume();
  };
  window.RadShiftScenes=Object.freeze({
    home(mode,next){
      const inStory=mode==='story';
      if(inStory?!isCampaign():!isCareer())return next();
      const state=inStory?st:S, stamp=inStory?stageKey():String(S.day);
      if(state.cutawayHomeShift===stamp)return next();
      state.cutawayHomeShift=stamp;
      if(inStory)storySave();else save();
      const currentStress=Number(state.stress)||0;
      const variant=currentStress>=56?'tough':currentStress<=33?'good':'neutral';
      return show('heading-home',{profile:profile(inStory),variant},()=>{
        if((inStory?st:S)===state&&(inStory?stageKey():String(S.day))===stamp)return next();
      });
    }
  });
})();
