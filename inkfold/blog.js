const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const headerBox = document.documentElement;
let sizes, frame = 0;
function measureHeader() {
  const header = document.querySelector('.wrap:not([hidden]) .sky-header');
  if (!header) return;
  const title = header.querySelector('.brand'), sub = header.querySelector('.tagline');
  const style = getComputedStyle(header);
  const mobile = innerWidth <= 1050;
  sizes = {
    distance: parseFloat(style.getPropertyValue('--hero-h')) - parseFloat(style.getPropertyValue('--bar-h')),
    titleScale: (mobile ? 19 : 24) / parseFloat(getComputedStyle(title).fontSize),
    subScale: (mobile ? 13 : 16) / parseFloat(getComputedStyle(sub).fontSize),
    titleWidth: title.offsetWidth, subWidth: sub.offsetWidth, mobile
  };
  if (mobile) {
    const maxTextWidth = innerWidth - 2*58 - 9;
    const totalWidth = sizes.titleWidth*sizes.titleScale + sizes.subWidth*sizes.subScale;
    const fit = Math.min(1, maxTextWidth/totalWidth);
    sizes.titleScale *= fit;
    sizes.subScale *= fit;
  }
  updateHeader();
}
function updateHeader() {
  frame = 0;

  if (!sizes) return;
  const d = Math.min(sizes.distance, Math.max(0, window.scrollY));
  const f = d / sizes.distance;
  headerBox.toggleAttribute('data-floating', f >= .995);
  const v = reducedMotion.matches ? Number(f >= .65) : f*f*(3-2*f);
  const gap = sizes.mobile ? 9 : 15;
  const set = (name, value) => headerBox.style.setProperty(name, value);
  set('--travel', d+'px');
  set('--stars', Math.max(0, 1 - v*1.4));
  set('--tx', -v*(sizes.subWidth*sizes.subScale+gap)/2+'px');
  set('--sx', v*(sizes.titleWidth*sizes.titleScale+gap)/2+'px');
  set('--ty', -14*(1-v)+'px');
  set('--sy', (sizes.mobile?32:43)*(1-v)+'px');
  set('--ts', 1+(sizes.titleScale-1)*v);
  set('--ss', 1+(sizes.subScale-1)*v);
  updateIndex();
}
window.addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(updateHeader)},{passive:true});
window.addEventListener('resize',measureHeader);
reducedMotion.addEventListener('change',measureHeader);
document.fonts.ready.then(measureHeader);
function closeNavigation() {
  for (const b of document.querySelectorAll('.nav-button')) b.setAttribute('aria-expanded','false');
}
document.addEventListener('click',e=>{

  const b=e.target.closest('.nav-button');
  if(b){const open=b.getAttribute('aria-expanded')==='false';closeNavigation();b.setAttribute('aria-expanded',String(open));}
  else if(!e.target.closest('.sky-header nav') || e.target.closest('a'))closeNavigation();
});
document.addEventListener('keydown',e=>{
  const b=document.querySelector('.nav-button[aria-expanded="true"]');
  if(b && e.key==='Escape'){closeNavigation();b.focus();}
});

const themeToggle = document.querySelector('.theme-toggle');
const themeOptions = themeToggle ? Array.from(themeToggle.querySelectorAll('.theme-opt')) : [];
let themeTimer = 0;
function syncThemeToggle() {
  for (const btn of themeOptions) {
    const active = btn.dataset.mode === appearance;
    btn.setAttribute('aria-checked', String(active));
    btn.tabIndex = active ? 0 : -1;
  }
}
function setAppearance(next) {
  if (next === appearance) return;
  const prevTheme = document.documentElement.dataset.theme;
  appearance = next;
  try { localStorage.setItem(themeKey, appearance); } catch {}
  const nextDark = appearance === 'dark' || (appearance === 'system' && systemTheme.matches);
  const nextTheme = nextDark ? 'dark' : 'light';
  if (!reducedMotion.matches && nextTheme !== prevTheme) {
    headerBox.classList.add('theme-switching');
    clearTimeout(themeTimer);
    themeTimer = setTimeout(() => headerBox.classList.remove('theme-switching'), 430);
  }
  applyTheme();
  syncThemeToggle();
}
if (themeOptions.length) {
  syncThemeToggle();
  for (const btn of themeOptions) {
    btn.addEventListener('click', () => setAppearance(btn.dataset.mode));
    btn.addEventListener('keydown', event => {
      const idx = themeOptions.indexOf(btn);
      let nextIdx = -1;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') nextIdx = (idx + 1) % themeOptions.length;
      else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') nextIdx = (idx + themeOptions.length - 1) % themeOptions.length;
      if (nextIdx >= 0) {
        event.preventDefault();
        setAppearance(themeOptions[nextIdx].dataset.mode);
        themeOptions[nextIdx].focus();
      }
    });
  }
  systemTheme.addEventListener('change', () => {
    if (appearance === 'system' && !reducedMotion.matches) {
      headerBox.classList.add('theme-switching');
      clearTimeout(themeTimer);
      themeTimer = setTimeout(() => headerBox.classList.remove('theme-switching'), 430);
    }
    syncThemeToggle();
  });
}

const skyHeader = document.querySelector('.sky-header');
const skyLayers = skyHeader ? Array.from(skyHeader.querySelectorAll('.star-layer,.cloud-layer')) : [];
if (skyHeader && skyLayers.length) {
  let targetX = 0, targetY = 0, curX = 0, curY = 0, skyFrame = 0;
  function animateSky() {
    skyFrame = 0;
    if (reducedMotion.matches) {
      curX = targetX = 0;
      curY = targetY = 0;
      for (const layer of skyLayers) layer.style.transform = '';
      return;
    }
    curX += (targetX - curX) * 0.09;
    curY += (targetY - curY) * 0.09;
    const settled = Math.abs(targetX - curX) < 0.02 && Math.abs(targetY - curY) < 0.02;
    if (settled) {
      curX = targetX;
      curY = targetY;
    }
    for (const layer of skyLayers) {
      const depth = parseFloat(layer.dataset.depth) || 1;
      layer.style.transform = `translate3d(${(curX * depth).toFixed(2)}px,${(curY * depth).toFixed(2)}px,0)`;
    }
    if (!settled) skyFrame = requestAnimationFrame(animateSky);
  }
  function scheduleSky() {
    if (!skyFrame) skyFrame = requestAnimationFrame(animateSky);
  }
  skyHeader.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || reducedMotion.matches) return;
    const rect = skyHeader.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    targetX = -Math.max(-1, Math.min(1, nx)) * 10;
    targetY = -Math.max(-1, Math.min(1, ny)) * 6;
    scheduleSky();
  }, {passive: true});
  skyHeader.addEventListener('pointerleave', () => {
    targetX = 0;
    targetY = 0;
    scheduleSky();
  });
  const isMobileMotion = matchMedia('(hover: none), (pointer: coarse)').matches || 'ontouchstart' in window;
  if (isMobileMotion && typeof DeviceOrientationEvent !== 'undefined') {
    let baseX = null, baseY = null, hasOrientationData = false, permissionAsked = false;
    function readTilt(event) {
      if (event.gamma == null || event.beta == null) return null;
      const angle = (screen.orientation && typeof screen.orientation.angle === 'number')
        ? screen.orientation.angle
        : (typeof window.orientation === 'number' ? window.orientation : 0);
      if (angle === 90) return {x: event.beta, y: -event.gamma};
      if (angle === -90 || angle === 270) return {x: -event.beta, y: event.gamma};
      if (angle === 180) return {x: -event.gamma, y: -event.beta};
      return {x: event.gamma, y: event.beta};
    }
    function handleOrientation(event) {
      if (reducedMotion.matches) return;
      if (window.scrollY > (sizes ? sizes.distance : 264)) return;
      const tilt = readTilt(event);
      if (!tilt) return;
      hasOrientationData = true;
      if (baseX === null || baseY === null) {
        baseX = tilt.x;
        baseY = tilt.y;
        return;
      }
      baseX += (tilt.x - baseX) * 0.008;
      baseY += (tilt.y - baseY) * 0.008;
      const nx = Math.max(-1, Math.min(1, (tilt.x - baseX) / 18));
      const ny = Math.max(-1, Math.min(1, (tilt.y - baseY) / 18));
      targetX = -nx * 10;
      targetY = -ny * 6;
      scheduleSky();
    }
    window.addEventListener('deviceorientation', handleOrientation, {passive: true});
    window.addEventListener('orientationchange', () => { baseX = baseY = null; });
    if (typeof DeviceOrientationEvent.requestPermission === 'function') {
      const requestMotion = () => {
        if (hasOrientationData || permissionAsked) return;
        permissionAsked = true;
        DeviceOrientationEvent.requestPermission().catch(() => {});
      };
      skyHeader.addEventListener('touchend', requestMotion, {passive: true});
      skyHeader.addEventListener('click', requestMotion);
    }
  }
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) {
      targetX = targetY = 0;
      scheduleSky();
    }
  });
}

const dialog = document.querySelector('.index-dialog');
for (const button of document.querySelectorAll('[data-browse]')) {
  button.addEventListener('click', () => { closeNavigation(); dialog.showModal(); });
}
dialog.addEventListener('click', event => {
  if (event.target === dialog || event.target.closest('.close-index,a[href]')) dialog.close();
});

const articles = Array.from(document.querySelectorAll('article[id]'));
const indices = document.querySelectorAll('.index-list');
let activeId;
function updateIndex() {
  const limit = document.querySelector('.sky-header').getBoundingClientRect().bottom + 18;
  let active = articles[0];
  for (const article of articles) {
    if (article.getBoundingClientRect().top > limit) break;
    active = article;
  }
  if (!active || active.id === activeId) return;
  activeId = active.id;
  for (const list of indices) {
    for (const link of list.querySelectorAll('a')) {
      if (link.hash === '#' + activeId) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
  }
}
updateIndex();

measureHeader();

const viewer = document.querySelector('.image-viewer');
for (const img of document.querySelectorAll('.post-body img')) {
  if (img.closest('a,button')) continue;
  const link = document.createElement('a');
  link.href = img.currentSrc || img.src;
  link.setAttribute('aria-label', img.alt || viewer.getAttribute('aria-label'));
  img.before(link);
  link.append(img);
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const enlarged = viewer.querySelector('img');
    enlarged.src = img.currentSrc || img.src;
    enlarged.alt = img.alt;
    viewer.querySelector('figcaption').textContent = img.alt;
    viewer.showModal();
  });
}
viewer.addEventListener('click', event => {
  if (event.target === viewer || event.target.closest('button')) viewer.close();
});
