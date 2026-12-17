(()=>{
 const hero=document.getElementById('stage'), menu=hero.querySelector('.stage-menu'), nav=hero.querySelector('nav');
 const mobile=matchMedia('(max-width:760px)');
 function set(open){
  menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');
  nav.dataset.open=String(open);
 }
 menu.onclick=()=>{const open=menu.getAttribute('aria-expanded')!=='true';set(open);if(open)nav.querySelector('a').focus({preventScroll:true})};
 nav.onclick=e=>{const link=e.target.closest('a');if(!link)return;set(false);
  const target=document.getElementById(link.hash.slice(1));if(!target)return;
  target.tabIndex=-1;target.focus({preventScroll:true});
 };
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.dataset.open==='true'){set(false);menu.focus({preventScroll:true})}});
 function outside(e){if(!e.target.closest('.stage-header'))set(false)}
 document.addEventListener('pointerdown',outside,{passive:true});document.addEventListener('focusin',outside);
 mobile.addEventListener('change',()=>set(false));
 const motion=document.querySelector('#motion-toggle'),dialog=document.querySelector('#media-dialog');
 function sync(){hero.classList.toggle('showcase-paused',motion.getAttribute('aria-pressed')==='true'||dialog.open||document.hidden)}
 const observer=new MutationObserver(sync);
 observer.observe(motion,{attributes:true,attributeFilter:['aria-pressed']});observer.observe(dialog,{attributes:true,attributeFilter:['open']});
 document.addEventListener('visibilitychange',sync);sync();
})();
