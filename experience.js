(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const globalMotion = document.querySelector('#motion-toggle');
  const dialog = document.querySelector('#media-dialog');
  const clients = document.querySelector('.client-stage');
  const clientsPause = document.querySelector('#clients-pause');
  for (const set of clients.querySelectorAll('.client-set')) {
    const clone = set.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    set.parentElement.append(clone);
  }
  clientsPause.addEventListener('click', () => {
    const paused = clientsPause.getAttribute('aria-pressed') !== 'true';
    clientsPause.setAttribute('aria-pressed', String(paused));
    clientsPause.querySelector('span:last-child').textContent = paused ? 'Продолжить' : 'Пауза';
    clients.classList.toggle('clients-paused', paused);
  });
  new IntersectionObserver(([entry]) => {
    clients.classList.toggle('clients-visible', entry.isIntersecting);
  }, {rootMargin:'100px'}).observe(clients);

  const section = document.querySelector('#reviews');
  const windowElement = section.querySelector('.reviews-window');
  const track = section.querySelector('.reviews-track');
  const originals = [...track.children];
  const pause = document.querySelector('#reviews-pause');
  const count = document.querySelector('#review-count');
  let index = 0;
  let visible = false;
  let paused = false;
  let focused = false;
  let timer;
  for (const card of originals) {
    const clone = card.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    clone.querySelectorAll('a').forEach(link => link.tabIndex = -1);
    track.append(clone);
  }
  function render(animate = true) {
    const step = originals[0].getBoundingClientRect().width + parseFloat(getComputedStyle(track).gap);
    track.style.transition = animate && !reduced.matches ? '' : 'none';
    track.style.transform = `translate3d(${-index * step}px,0,0)`;
    count.textContent = `${index % originals.length + 1} / ${originals.length}`;
    const columns = Math.max(1, Math.round((windowElement.clientWidth + 18) / step));
    originals.forEach((card, i) => {
      const shown = (i - index + originals.length) % originals.length < columns;
      card.setAttribute('aria-hidden', String(!shown));
      card.querySelectorAll('a').forEach(link => link.tabIndex = shown ? 0 : -1);
    });
  }
  function schedule() {
    clearTimeout(timer);
    if (!visible || paused || focused || reduced.matches || document.hidden || dialog.open || globalMotion.getAttribute('aria-pressed') === 'true') return;
    timer = setTimeout(() => {
      if (index >= originals.length) { index = 0; render(false); }
      index++;
      render();
      schedule();
    }, 3000);
  }
  track.addEventListener('transitionend', event => {
    if (event.target !== track || event.propertyName !== 'transform' || index < originals.length) return;
    index = 0;
    render(false);
  });
  function navigate(direction) {
    if (index >= originals.length) index = 0;
    if(direction<0 && index===0){
      index=originals.length;render(false);void track.offsetWidth;
    }
    index+=direction;
    render();
    schedule();
  }
  document.querySelector('#review-next').addEventListener('click', () => navigate(1));
  document.querySelector('#review-prev').addEventListener('click', () => navigate(-1));
  pause.addEventListener('click', () => {
    paused = !paused;
    pause.setAttribute('aria-pressed', String(paused));
    pause.querySelector('span:last-child').textContent = paused ? 'Продолжить' : 'Приостановить';
    schedule();
  });
  section.addEventListener('focusin', event => {
    focused = Boolean(event.target.closest('.review-card')) && event.target.matches(':focus-visible');
    schedule();
  });
  section.addEventListener('focusout', event => { if (!section.contains(event.relatedTarget)) { focused = false; schedule(); } });
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; schedule(); }, {threshold:.25}).observe(windowElement);
  new ResizeObserver(() => render(false)).observe(windowElement);
  new MutationObserver(schedule).observe(globalMotion, {attributes:true, attributeFilter:['aria-pressed']});
  new MutationObserver(schedule).observe(dialog, {attributes:true, attributeFilter:['open']});
  reduced.addEventListener('change', () => { render(false); schedule(); });
  document.addEventListener('visibilitychange', schedule);
  render(false);

})();
