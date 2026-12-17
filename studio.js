(() => {
  const motion = document.querySelector('#motion-toggle');
  const dialog = document.querySelector('#media-dialog');
  const gallery = document.querySelector('#live');
  const stage = gallery.querySelector('.tunnel-stage');
  const cards = [...gallery.querySelectorAll('.performance-card')];
  const previous = document.querySelector('#prev-performance');
  const next = document.querySelector('#next-performance');
  const counter = document.querySelector('#performance-count');
  const pause = document.querySelector('#carousel-pause');
  const pauseText = document.querySelector('#carousel-pause-text');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  let selected = 0;
  let timer = null;
  let visible = false;
  let focused = false;
  let paused = reduced.matches || navigator.connection?.saveData === true;

  function canAdvance() {
    return visible && !paused && !reduced.matches && !focused &&
      !document.hidden && !dialog.open && motion.getAttribute('aria-pressed') !== 'true';
  }

  function schedule() {
    clearTimeout(timer);
    timer = null;
    if (!canAdvance()) return;
    timer = setTimeout(() => {
      selected = (selected + 1) % cards.length;
      render();
      schedule();
    }, 5500);
  }

  function render() {
    const narrow = window.innerWidth < 650;
    for (let index = 0; index < cards.length; index++) {
      const card = cards[index];
      let offset = index - selected;
      if (offset > cards.length / 2) offset -= cards.length;
      if (offset < -cards.length / 2) offset += cards.length;
      const distance = Math.abs(offset);
      card.style.setProperty('--card-x', offset * (narrow ? 260 : 590) + 'px');
      card.style.setProperty('--card-y', -distance * 19 + 'px');
      card.style.setProperty('--card-z', -distance * 530 + 'px');
      card.style.setProperty('--card-rotate', -offset * 17 + 'deg');
      card.style.setProperty('--card-opacity', Math.max(0, 1 - distance * .47));
      card.style.setProperty('--card-order', 100 - distance * 10);
      card.style.setProperty('--card-pointer', distance < 1.6 ? 'auto' : 'none');
      card.dataset.active = String(index === selected);
      card.tabIndex = reduced.matches || index === selected ? 0 : -1;
      card.setAttribute('aria-hidden',String(!reduced.matches && distance > 1));
      card.setAttribute('aria-label', card.querySelector('strong').textContent + ' — ' +
        card.querySelector('small').textContent + ' — смотреть видео');
    }
    counter.textContent = `${selected + 1} / ${cards.length}`;
    previous.disabled = false;
    next.disabled = false;
    document.dispatchEvent(new Event('performancechange'));
  }

  let swipe;
  stage.addEventListener('touchstart', e=>{swipe=e.touches[0]},{passive:true});
  stage.addEventListener('touchend', e=>{
    if(!swipe)return;
    const dx=e.changedTouches[0].clientX-swipe.clientX,dy=e.changedTouches[0].clientY-swipe.clientY;
    if(Math.abs(dx)>50 && Math.abs(dx)>Math.abs(dy)*1.5)select(selected+(dx<0?1:-1));
    swipe=null;
  },{passive:true});
  function select(index) {
    selected = (index + cards.length) % cards.length;
    render();
    schedule();
  }

  function updatePause() {
    pause.setAttribute('aria-pressed', String(paused));
    pauseText.textContent = paused ? 'Продолжить' : 'Пауза';
    pause.setAttribute('aria-label', paused ? 'Продолжить смену видео' : 'Приостановить смену видео');
    gallery.dataset.paused = String(paused);
    document.dispatchEvent(new Event('performancechange'));
    schedule();
  }

  previous.addEventListener('click', () => select(selected - 1));
  next.addEventListener('click', () => select(selected + 1));
  pause.addEventListener('click', () => {
    paused = !paused;
    updatePause();
  });
  gallery.addEventListener('focusin', event => {
    focused = event.target.matches(':focus-visible');
    schedule();
  });
  gallery.addEventListener('focusout', event => {
    if (gallery.contains(event.relatedTarget)) return;
    focused = false;
    schedule();
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && entry.intersectionRatio >= .4;
    schedule();
  }, {threshold:.4}).observe(gallery.querySelector('.tunnel-sticky'));
  reduced.addEventListener('change', () => {
    paused = reduced.matches;
    render();
    updatePause();
  });
  document.addEventListener('visibilitychange', schedule);
  new MutationObserver(schedule).observe(dialog, {attributes:true, attributeFilter:['open']});
  new MutationObserver(schedule).observe(motion, {attributes:true, attributeFilter:['aria-pressed']});
  new ResizeObserver(render).observe(stage);

  render();
  updatePause();
})();
