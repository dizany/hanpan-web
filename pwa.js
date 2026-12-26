(() => {
  const bar = document.createElement('div');
  bar.id = 'hanpanWeb';
  const status = document.createElement('span');
  status.setAttribute('role','status');
  const install = document.createElement('button');
  install.textContent = '홈 화면에 추가';
  bar.append(status,install);
  const standalone = matchMedia('(display-mode: standalone)');
  install.hidden = standalone.matches || !!navigator.standalone;
  function attach() {
    const lobby = document.querySelector('.hub .lobbyTop');
    if (lobby && !bar.isConnected) lobby.after(bar);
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
    return;
  }
  const sw = navigator.serviceWorker;
  let controlled = !!sw.controller;
  let reloadPending = false;
  let lastInput = 0;
  const pointers = new Set();
  addEventListener('pointerdown', e => pointers.add(e.pointerId), true);
  for (const type of ['pointerup','pointercancel','keydown','scroll','input']) {
    addEventListener(type, e => {
      pointers.delete(e.pointerId);
      lastInput = performance.now();
    }, {capture:true,passive:true});
  }
  addEventListener('blur', () => pointers.clear());
  function idleLobby() {
    return screen === 'home' && bar.isConnected && !document.hidden &&
      !pointers.size && hint.hidden && performance.now()-lastInput > 1500 &&
      !document.querySelector('[role="dialog"],dialog[open],input:focus,textarea:focus,select:focus,[contenteditable]:focus') &&
      !document.getElementById('find9')?.value;
  }
  sw.addEventListener('controllerchange', () => {
    // The first claim just makes the current page available offline.
    // Later changes may originate from a different open tab.
    if (controlled && sw.controller) reloadPending = true;
    controlled = !!sw.controller;
  });
  status.textContent = '오프라인 저장 중…';
  sw.register('./sw.js',{updateViaCache:'none'}).then(reg => {
    let requested;
    function refresh() {
      status.textContent = reloadPending || (reg.waiting && reg.active) ? '새 버전 준비 완료' :
        reg.active ? '오프라인 준비 완료' : reg.installing ? '오프라인 저장 중…' : '온라인 전용';
    }
    function watch() {
      reg.installing?.addEventListener('statechange',refresh);
      refresh();
    }
    watch();
    reg.addEventListener('updatefound',watch);
    sw.ready.then(refresh);
    function check() {
      if (!document.hidden && navigator.onLine && !reg.installing && !reg.waiting)
        reg.update().catch(()=>{});
    }
    setInterval(check, 5*60*1000);
    document.addEventListener('visibilitychange',check);
    addEventListener('online',check);
    addEventListener('pageshow', e => { if (e.persisted) check(); });
    // Check again after activation in case a game started in the meantime.
    setInterval(() => {
      if ((!reloadPending && !reg.waiting) || !idleLobby()) return;
      if (reloadPending) {
        reloadPending = false;
        location.reload();
      } else if (reg.active && requested !== reg.waiting) {
        requested = reg.waiting;
        requested.postMessage('apply');
      }
    }, 750);
  }).catch(() => {status.textContent='온라인 전용 · 저장 실패';});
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
