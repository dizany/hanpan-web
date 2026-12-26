(() => {
  const bar = document.createElement('div');
  bar.id = 'hanpanWeb';
  const status = document.createElement('span');
  status.setAttribute('role','status');
  const checkBtn = document.createElement('button');
  checkBtn.className = 'webCheck';
  checkBtn.type = 'button';
  checkBtn.textContent = '업데이트 확인';
  const install = document.createElement('button');
  install.textContent = '홈 화면에 추가';
  bar.append(status,checkBtn,install);
  const standalone = matchMedia('(display-mode: standalone)');
  install.hidden = standalone.matches || !!navigator.standalone;
  let onLobbyReturn = null;
  let hasAttached = false;
  function attach() {
    const lobby = document.querySelector('.hub .lobbyTop');
    if (lobby && !bar.isConnected) {
      lobby.after(bar);
      if (hasAttached) onLobbyReturn?.();
      hasAttached = true;
    }
  }
  attach();
  new MutationObserver(attach).observe(view,{childList:true});

  let promptEvent;
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    promptEvent = e;
  });
  window.addEventListener('appinstalled', () => { install.hidden = true; });
  install.onclick = async () => {
    if (!promptEvent) {
      alert('브라우저 메뉴에서 ‘홈 화면에 추가’ 또는 ‘앱 설치’를 선택해 주세요. 아이폰은 Safari 공유 메뉴에서 추가할 수 있어요.');
      return;
    }
    const p = promptEvent;
    promptEvent = null;
    await p.prompt();
  };

  // Keep one same-document entry. At home leave the base entry exposed for
  // two seconds so the next OS back gesture can exit even in standalone mode.
  const hint = document.createElement('div');
  hint.id = 'hanpanExitHint';
  hint.setAttribute('role','status');
  hint.hidden = true;
  document.body.append(hint);
  let exitTimer;
  function clearHint() {
    clearTimeout(exitTimer);
    hint.hidden = true;
    hint.textContent = '';
  }
  function guard() {
    clearHint();
    if (!history.state?.hanpan) history.pushState({hanpan:true},'');
  }
  function restoreGuard() {
    if (hint.hidden) return;
    clearHint();
    history.forward();
  }
  guard();
  addEventListener('popstate', event => {
    clearHint();
    if (event.state?.hanpan) return;
    if (backHome()) {
      history.forward();
      return;
    }
    hint.hidden = false;
    hint.textContent = '한 번 더 뒤로 가면 종료됩니다';
    exitTimer = setTimeout(restoreGuard,2000);
  });
  // A fresh interaction cancels the pending exit before a menu or game opens.
  for (const type of ['pointerdown','keydown','click']) {
    addEventListener(type, () => { if (!hint.hidden) guard(); }, true);
  }
  addEventListener('pagehide',clearHint);
  addEventListener('pageshow',event => { if (event.persisted) guard(); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) restoreGuard();
  });

  if (!('serviceWorker' in navigator)) {
    status.textContent = '온라인 전용';
    checkBtn.hidden = true;
    return;
  }
  const sw = navigator.serviceWorker;
  let controlled = !!sw.controller;
  let reloadPending = false;
  let forceApply = false;
  let checking = false;
  let justChecked = false;
  let justTimer = 0;
  let lastCheckAt = 0;
  let dlProgress = null;
  let lastInput = 0;
  const pointers = new Set();
  const watched = new WeakSet();
  addEventListener('pointerdown', e => pointers.add(e.pointerId), true);
  for (const type of ['pointerup','pointercancel','keydown','scroll','input']) {
    addEventListener(type, e => {
      pointers.delete(e.pointerId);
      lastInput = performance.now();
    }, {capture:true,passive:true});
  }
  addEventListener('blur', () => pointers.clear());
  function toastMsg(text, icon) {
    try { if (typeof hub !== 'undefined') hub.toast?.(text, icon); } catch {}
  }
  function idleLobby() {
    return screen === 'home' && bar.isConnected && !document.hidden &&
      !pointers.size && hint.hidden && performance.now()-lastInput > 1500 &&
      !document.querySelector('[role="dialog"],dialog[open],input:focus,textarea:focus,select:focus,[contenteditable]:focus') &&
      !document.getElementById('find9')?.value;
  }
  sw.addEventListener('controllerchange', () => {
    // The first claim just makes the current page available offline.
    // Later changes may originate from a different open tab or a manual apply.
    if (controlled && sw.controller) {
      if (forceApply && screen === 'home') {
        forceApply = false;
        reloadPending = false;
        location.reload();
        return;
      }
      reloadPending = true;
    }
    controlled = !!sw.controller;
  });
  status.textContent = '오프라인 저장 중…';
  sw.register('./sw.js',{updateViaCache:'none'}).then(reg => {
    let requested;
    function refresh() {
      const ready = reloadPending || !!(reg.waiting && reg.active);
      const updating = !ready && !!(reg.installing && reg.active);
      const firstSave = !ready && !reg.active && !!reg.installing;
      if (ready) {
        status.textContent = '새 버전 준비 완료';
      } else if (updating) {
        status.textContent = dlProgress?.total
          ? '새 버전 받는 중 (' + dlProgress.done + '/' + dlProgress.total + ')'
          : '새 버전 받는 중…';
      } else if (checking) {
        status.textContent = '새 버전 확인 중…';
      } else if (justChecked) {
        status.textContent = '최신 버전이에요';
      } else if (reg.active) {
        status.textContent = '오프라인 준비 완료';
      } else if (firstSave) {
        status.textContent = dlProgress?.total
          ? '오프라인 저장 중 (' + dlProgress.done + '/' + dlProgress.total + ')'
          : '오프라인 저장 중…';
      } else {
        status.textContent = '온라인 전용';
      }
      checkBtn.textContent = ready ? '지금 적용' : checking ? '확인 중…' : updating ? '받는 중…' : '업데이트 확인';
      checkBtn.disabled = checking || updating || firstSave;
      checkBtn.classList.toggle('ready', ready);
    }
    function tryApply() {
      if ((!reloadPending && !reg.waiting) || !idleLobby()) return;
      if (reloadPending) {
        reloadPending = false;
        location.reload();
      } else if (reg.active && requested !== reg.waiting) {
        requested = reg.waiting;
        requested.postMessage('apply');
      }
    }
    function watch() {
      const inst = reg.installing;
      if (inst && !watched.has(inst)) {
        watched.add(inst);
        inst.addEventListener('statechange', () => {
          if (reg.waiting) dlProgress = null;
          refresh();
          tryApply();
        });
      }
      refresh();
    }
    sw.addEventListener('message', e => {
      if (e.data?.type === 'sw-progress') {
        dlProgress = e.data;
        refresh();
      }
    });
    watch();
    reg.addEventListener('updatefound', () => {
      dlProgress = null;
      justChecked = false;
      clearTimeout(justTimer);
      watch();
    });
    sw.ready.then(refresh);
    async function check(manual = false) {
      if (manual) {
        if (reloadPending) { location.reload(); return; }
        if (reg.waiting && reg.active) {
          forceApply = true;
          requested = reg.waiting;
          requested.postMessage('apply');
          return;
        }
        if (!navigator.onLine) {
          status.textContent = '오프라인 상태예요';
          toastMsg('인터넷 연결 후 확인할 수 있어요', '○');
          clearTimeout(justTimer);
          justTimer = setTimeout(refresh, 2500);
          return;
        }
        if (checking || reg.installing) return;
      } else {
        if (document.hidden || !navigator.onLine || checking || reg.installing || reg.waiting || reloadPending) return;
        if (performance.now() - lastCheckAt < 15000) return;
      }
      lastCheckAt = performance.now();
      checking = true;
      justChecked = false;
      clearTimeout(justTimer);
      refresh();
      try {
        await reg.update();
      } catch {}
      checking = false;
      if (manual && !reg.installing && !reg.waiting && !reloadPending) {
        justChecked = true;
        refresh();
        toastMsg('이미 최신 버전이에요', '✓');
        justTimer = setTimeout(() => { justChecked = false; refresh(); }, 3500);
      } else {
        refresh();
      }
    }
    checkBtn.onclick = () => check(true);
    onLobbyReturn = () => check(false);
    setInterval(() => check(false), 2*60*1000);
    document.addEventListener('visibilitychange', () => check(false));
    addEventListener('focus', () => check(false));
    addEventListener('online', () => check(false));
    addEventListener('pageshow', e => { if (e.persisted) check(false); });
    // Check again after activation in case a game started in the meantime.
    setInterval(tryApply, 750);
  }).catch(() => {
    status.textContent = '온라인 전용 · 저장 실패';
    checkBtn.hidden = true;
  });
})();

// Called synchronously from the game card's click to retain user activation.
window.reefDisplay = (() => {
  let current;
  const orientation = window.screen.orientation;
  async function enter(element,resize) {
    const session = current = {};
    if (window.ResizeObserver) session.observer = new ResizeObserver(() => {
      if (current === session) resize();
    });
    session.observer?.observe(element);
    if (!navigator.maxTouchPoints) return;
    const root = document.documentElement;
    if (!document.fullscreenElement && root.requestFullscreen) {
      try {
        await root.requestFullscreen();
        if (current !== session) {
          if (!current && document.fullscreenElement === root) await document.exitFullscreen();
          return;
        }
        session.fullscreen = true;
      } catch { /* The portrait CSS fallback remains usable. */ }
    }
    if (!orientation?.lock) return;
    try {
      await orientation.lock('landscape');
      session.locked = true;
      if (!current) orientation.unlock();
    } catch { /* Some browsers require an installed PWA. */ }
  }
  function exit() {
    const session = current;
    current = null;
    session?.observer?.disconnect();
    if (session?.locked) orientation.unlock();
    if (session?.fullscreen && document.fullscreenElement === document.documentElement)
      document.exitFullscreen().catch(()=>{});
  }
  return {enter,exit};
})();
