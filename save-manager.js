/* Single-slot save management. The two original save stores remain independent. */
(() => {
  'use strict';
  const cover = $('cover');
  const numbered = id => /^[123]$/.test(String(id));
  const stores = {
    career: {key: key, label: 'Career', read: () => slots, write: next => { slots = next; }},
    story: {key: storyStorage, label: 'Story Campaign', read: () => stories, write: next => { stories = next; }}
  };
  const el = (tag, value = '') => {
    const node = document.createElement(tag);
    node.textContent = value;
    return node;
  };
  const button = (label, run) => {
    const node = el('button', label);
    node.type = 'button';
    node.addEventListener('click', run);
    return node;
  };
  const dialog = el('dialog');
  dialog.id = 'rad-save-dialog';
  dialog.setAttribute('aria-labelledby', 'rad-save-heading');
  const style = el('style', '#rad-save-dialog{box-sizing:border-box;width:min(28rem,calc(100vw - 2rem));color:#f2e9d5;background:#142c37;border:1px solid #73949d;border-radius:14px;padding:1.25rem;max-height:calc(100dvh - 2rem);overflow:auto;z-index:1000}#rad-save-dialog::backdrop{background:#02090cba}#rad-save-dialog h2{margin:0 0 .6rem;font-size:1.35rem;overflow-wrap:anywhere}#rad-save-dialog p{overflow-wrap:anywhere}#rad-save-dialog .save-actions{display:flex;flex-wrap:wrap;gap:.55rem;justify-content:flex-end;margin-top:1rem}#rad-save-dialog .save-list{display:grid;gap:.5rem;margin:.75rem 0}#rad-save-dialog button,.rad-manage-saves{min-height:44px}#rad-save-dialog .save-danger{background:#7b2d30;color:#fff;border:1px solid #f3a7a3}#cover button[data-rad-save]{touch-action:manipulation;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}');
  document.head.append(style);
  document.body.append(dialog);
  let origin = null;
  dialog.addEventListener('close', () => {
    if (origin?.isConnected) origin.focus();
    origin = null;
  });

  function present(title, main, actions = [], focus = null) {
    const heading = el('h2',title);
    heading.id = 'rad-save-heading';
    const body = el('div');
    body.append(...main);
    const footer = el('div');
    footer.className = 'save-actions';
    footer.append(...actions);
    dialog.replaceChildren(heading, body, footer);
    if (!dialog.open) {
      origin = document.activeElement;
      dialog.showModal();
    }
    (focus ?? actions[0])?.focus();
  }

  function nameOf(save, id) {
    return typeof save?.name === 'string' && save.name.trim() ? save.name : 'Slot ' + id;
  }

  function list(kind) {
    const store = stores[kind];
    const rows = el('div');
    rows.className = 'save-list';
    for (const id of [1, 2, 3]) {
      const save = store.read()?.[id];
      if (!save) continue;
      rows.append(button('Slot ' + id + ' · ' + nameOf(save, id),
        () => confirmDelete(kind, id, () => list(kind))));
    }
    present('Manage ' + (kind === 'story' ? 'Story' : 'career') + ' saves',
      rows.children.length ? [el('p', 'Choose one save to delete. Other modes and slots are not affected.'), rows] :
        [el('p', 'There are no saved games in these slots.')], [button('Done', () => dialog.close())]);
  }

  function confirmDelete(kind, id, back = () => dialog.close(), current = false) {
    const store = stores[kind];
    const selected = numbered(id) && store.read()?.[id];
    if (!selected) return;
    let snapshot = JSON.stringify(selected);
    if (current) {
      // Running a shift can change its in-memory clock without persisting on every frame.
      // Compare the disk version shown when the dialog opened, not those unsaved ticks.
      try {
        const disk = JSON.parse(localStorage.getItem(store.key) || '{}')?.[id];
        if (disk && disk.name === selected.name) snapshot = JSON.stringify(disk);
      } catch { /* The confirmation handler reports unavailable storage. */ }
    }
    const name = nameOf(selected, id);
    const cancel = button('Cancel', back);
    const remove = button('Delete save', () => {
      if (remove.disabled) return;
      remove.disabled = true;
      try {
        const stored = localStorage.getItem(store.key);
        const next = JSON.parse(stored || '{}');
        if (!next || typeof next !== 'object' || Array.isArray(next) ||
            !Object.hasOwn(next, id) || JSON.stringify(next[id]) !== snapshot) {
          const warning = el('p', 'This slot changed or is no longer stored. Nothing was deleted. Reopen the game and try again.');
          warning.setAttribute('role','alert');
          dialog.querySelector('h2').after(warning);
          return;
        }
        delete next[id];
        localStorage.setItem(store.key, JSON.stringify(next));
        store.write(next);
      } catch {
        const warning = el('p', 'Storage is unavailable. Nothing was deleted.');
        warning.setAttribute('role','alert');
        dialog.querySelector('h2').after(warning);
        return;
      }

      // Prevent autosave from recreating the just-deleted slot.
      if (kind === 'career' && String(slot) === String(id)) {
        S = null;
        active = null;
        dialogState = null;
        held = null;
        walkTo = null;
      }
      if (kind === 'story' && String(storySlot) === String(id)) {
        st = null;
        storySession = null;
      }
      dialog.close();
      careerSlots();
      const refreshed = cover.querySelector(kind === 'story' ? '#rad-manage-story-saves' : '#rad-manage-career-saves');
      refreshed?.focus();
      toast('Deleted ' + name + ' · slot ' + id);
    });
    remove.className = 'save-danger';
    present('Delete “' + name + '”?', [
      el('p', store.label + ' · slot ' + id),
      el('p', 'This permanently removes this save from this browser. Other saves and practice records will stay.')
    ], [cancel, remove], cancel);
  }

  function addManage(kind, container, current = null) {
    if (!container) return;
    const id = 'rad-manage-' + kind + '-saves' + (current ? '-current' : '');
    if (container.querySelector('#' + id)) return;
    const node = button(current ? 'Manage current save' : (kind === 'story' ? 'Manage Story saves' : 'Manage career saves'),
      () => current ? confirmDelete(kind, current, undefined, true) : list(kind));
    node.id = id;
    node.className = 'rad-manage-saves';
    container.append(node);
  }

  function markSlots(kind, fn) {
    for (const id of [1,2,3]) {
      if (!stores[kind].read()?.[id]) continue;
      const node = cover.querySelector('button[onclick="' + fn + '(' + id + ')"]');
      if (!node) continue;
      node.dataset.radSave = String(id);
      node.dataset.radSaveKind = kind;
      node.title = 'Press and hold for save options';
    }
  }

  const previousCareerSlots = careerSlots;
  careerSlots = function (...args) {
    const result = previousCareerSlots.apply(this, args);
    markSlots('career', 'chooseSlot');
    markSlots('story', 'storyOpen');
    addManage('career', cover.querySelector('#rad-career-original .story-grid'));
    addManage('story', cover.querySelector('#rad-career-story .story-grid'));
    return result;
  };
  const previousStorySlots = storySlots;
  storySlots = function (...args) {
    const result = previousStorySlots.apply(this, args);
    markSlots('story', 'storyOpen');
    addManage('story', cover.querySelector('.story-grid'));
    return result;
  };
  const previousStoryHome = storyHome;
  storyHome = function (...args) {
    const result = previousStoryHome.apply(this, args);
    if (numbered(storySlot) && st && stories[storySlot] === st && !storySession) {
      addManage('story', cover.querySelector('.story-shell > header'), storySlot);
    }
    return result;
  };
  const previousMenu = menu;
  menu = function (which, ...args) {
    const result = previousMenu.call(this, which, ...args);
    if (which === 'settings' && S && numbered(slot) && slots[slot] === S &&
        !OVER.hidden && !active && !dialogState) {
      addManage('career', OVER.querySelector('.body'), slot);
    }
    return result;
  };

  let hold = null;
  let suppress = null;
  function endHold() {
    if (!hold) return;
    clearTimeout(hold.timer);
    hold = null;
  }
  cover.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    const node = event.target.closest('button[data-rad-save]');
    if (!node) return;
    endHold();
    suppress = null;
    const state = {node, id: event.pointerId, x: event.clientX, y: event.clientY};
    hold = state;
    state.timer = setTimeout(() => {
      if (hold !== state || !node.isConnected || cover.hidden) return;
      suppress = node;
      confirmDelete(node.dataset.radSaveKind, node.dataset.radSave);
    }, 600);
  });
  window.addEventListener('pointermove', event => {
    if (hold?.id === event.pointerId &&
        Math.hypot(event.clientX - hold.x, event.clientY - hold.y) > 11) endHold();
  }, {passive:true});
  for (const type of ['pointerup','pointercancel']) {
    window.addEventListener(type, event => {
      if (hold?.id === event.pointerId) endHold();
    }, {capture:true,passive:true});
  }
  cover.addEventListener('contextmenu', event => {
    if (event.target.closest('button[data-rad-save]')) event.preventDefault();
  });
  cover.addEventListener('click', event => {
    if (suppress && event.target.closest('button[data-rad-save]') === suppress) {
      suppress = null;
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);
})();
