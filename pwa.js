(() => {
  const bar = document.createElement('div');
  bar.id = 'hanpanWeb';
  const status = document.createElement('span');
  status.setAttribute('role','status');
  const install = document.createElement('button');
  install.textContent = '홈 화면에 추가';
  const update = document.createElement('button');
  update.textContent = '새 버전 적용';
  update.hidden = true;
  bar.append(status,install,update);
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
  let applying = false;
  sw.addEventListener('controllerchange', () => {
    if (applying && screen === 'home') location.reload();
    else if (applying) update.hidden = false;
  });
  status.textContent = '오프라인 저장 중…';
  sw.register('./sw.js',{updateViaCache:'none'}).then(reg => {
    function refresh() {
      update.hidden = !reg.waiting || !reg.active;
      status.textContent = !update.hidden ? '새 버전 준비 완료' :
        reg.active ? '오프라인 준비 완료' : reg.installing ? '오프라인 저장 중…' : '온라인 전용 · 새로고침으로 재시도';
    }
    function watch() {
      reg.installing?.addEventListener('statechange',refresh);
      refresh();
    }
    watch();
    reg.addEventListener('updatefound',watch);
    sw.ready.then(refresh);
    update.onclick = () => {
      if (screen !== 'home') return;
      applying = true;
      if (reg.waiting) reg.waiting.postMessage('apply');
      else location.reload();
    };
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && navigator.onLine) reg.update().catch(()=>{});
    });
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
