(() => {
 const row=document.querySelector('.numbers');if(!row)return;
 const counts=[...row.querySelectorAll('[data-count]')];
 const geo=row.querySelector('.geo-reveal');
 const text=geo.textContent;geo.textContent='';
 [...text].forEach((letter,index)=>{const span=document.createElement('i');span.textContent=letter;span.style.setProperty('--char',index);span.setAttribute('aria-hidden','true');geo.append(span);});
 row.classList.add('is-waiting');
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');let frame=0,started=false;
 function finish(){cancelAnimationFrame(frame);counts.forEach(el=>el.textContent=el.dataset.count+'+');row.classList.remove('is-waiting');}
 const observer=new IntersectionObserver(([entry])=>{
  if(!entry.isIntersecting||started)return;started=true;observer.disconnect();row.classList.remove('is-waiting');
  if(reduced.matches){finish();return;}
  const start=performance.now(),duration=1900;
  function tick(now){const t=Math.min(1,(now-start)/duration),progress=1-Math.pow(1-t,3);for(const el of counts)el.textContent=Math.round(Number(el.dataset.count)*progress)+'+';if(t<1)frame=requestAnimationFrame(tick);else finish();}
  frame=requestAnimationFrame(tick);
 },{threshold:.55});observer.observe(row);
 reduced.addEventListener('change',()=>{if(reduced.matches&&started)finish();});
})();
