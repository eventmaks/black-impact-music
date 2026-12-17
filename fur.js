(()=>{
 const stage=document.getElementById('stage'),find=s=>stage.querySelector(s),wrap=stage.parentElement;
 const motion=find('#motion-toggle'),count=find('.looks53 b');
 const pictures=['.players54','.red54','.cover54'].map(find);
 const buttons=stage.querySelectorAll('.looks53 button'),red=find('.redArt56'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let span=1,start=0,last=0,base=0,frame=0,visible=true,timer=0;
 function loadCover(pic){
  const img=pic.querySelector('img[data-cover]');
  if(!img||img.hasAttribute('src'))return;
  img.src=matchMedia('(max-width:760px)').matches ? img.dataset.small : img.dataset.cover;
 }
 const warm=()=>{if(visible && !navigator.connection?.saveData) pictures.slice(1).forEach(loadCover)};
 pictures[0].querySelector('img').decode().then(warm,warm);
 function look(next){
  loadCover(pictures[next]);
  if(last===next)return;
  if(next!==2)red.classList.toggle('on56',next===1);
  last=next;stage.dataset.look=next;count.textContent='0'+(next+1);
  pictures.forEach((pic,i)=>pic.setAttribute('aria-hidden',String(i!==next)));
 }
 function draw(){
  frame=0;
  const p=(scrollY-start)/span;
  if(reduced.matches||motion.getAttribute('aria-pressed')==='true')return;
  // Separate forward and return thresholds prevent flicker near a boundary.
  let step=base;
  if(p>=.69)step=2;
  else if(p<=.26)step=0;
  else if((base===0 && p>=.32)||(base===2 && p<=.63))step=1;
  if(step===base)return;
  base=step;
  clearTimeout(timer);
  // A fast swipe can skip the bright middle shot entirely.
  if(step===1)timer=setTimeout(()=>look(1),95);
  else look(step);
 }
 function manual(delta){
  clearTimeout(timer);
  base=(last+delta+3)%3;
  look(base);
  if(!reduced.matches && motion.getAttribute("aria-pressed")!=="true" && scrollY>=start-1 && scrollY<=start+span+1)
   window.scrollTo({top:start+span*base/2,behavior:'instant'});
 }
 function request(){if(!frame&&visible)frame=requestAnimationFrame(draw)}
 function resize(){span=Math.max(1,wrap.offsetHeight-stage.clientHeight);start=wrap.getBoundingClientRect().top+scrollY;request()}
 const ro=new ResizeObserver(resize);ro.observe(stage);ro.observe(wrap);
 new IntersectionObserver(([entry])=>{
   visible=entry.isIntersecting;
   if(!visible)return
   request()
 }).observe(stage);
 buttons.forEach((b,i)=>b.onclick=()=>manual(i?1:-1));
 // A captured swipe owns the gesture until release. Native scrolling resumes
 // on the next outward gesture at either end of the sequence.
 let touch=null;
 stage.addEventListener('touchstart',e=>{
  touch=null;
  if(e.touches.length!==1||e.target.closest('nav[data-open="true"]'))return;
  const point=e.touches[0];
  touch={x:point.clientX,y:point.clientY,axis:null};
 },{passive:true});
 stage.addEventListener('touchmove',e=>{
  if(!touch||e.touches.length!==1||!e.cancelable){touch=null;return}
  const dx=touch.x-e.touches[0].clientX,dy=touch.y-e.touches[0].clientY;
  if(!touch.axis){
   if(!dx&&!dy)return;
   const horizontal=Math.abs(dx)>Math.abs(dy)*1.25;
   if(!horizontal && (reduced.matches||motion.getAttribute('aria-pressed')==='true'||
      scrollY<start-1||scrollY>start+span+1||(dy>0&&last===2)||(dy<0&&last===0))){
    touch=null;return
   }
   touch.axis=horizontal?'x':'y';
   clearTimeout(timer);
  }
  e.preventDefault();
 },{passive:false});
 stage.addEventListener('touchcancel',()=>{touch=null},{passive:true});
 stage.addEventListener('touchend',e=>{
  const gesture=touch;touch=null;
  if(!gesture?.axis||e.touches.length)return;
  const point=e.changedTouches[0];
  const distance=gesture.axis==='x'?gesture.x-point.clientX:gesture.y-point.clientY;
  if(Math.abs(distance)<36)return;
  if(e.cancelable)e.preventDefault();
  const delta=Math.sign(distance);
  if(gesture.axis==='y' && (last+delta<0||last+delta>2))return;
  manual(delta);
 },{passive:false});
 new MutationObserver(()=>{
  clearTimeout(timer);
  base=last;
  const paused=motion.getAttribute('aria-pressed')==='true';
  if(!reduced.matches && visible && scrollY>=start-1 && scrollY<=start+stage.clientHeight*1.44+1){
   const travel=wrap.offsetHeight-stage.clientHeight;
   window.scrollTo({top:start+(paused?0:travel*base/2),behavior:'instant'});
  }
  resize();
 }).observe(motion,{attributes:true,attributeFilter:['aria-pressed']});
 addEventListener('scroll',request,{passive:true});
 if(matchMedia('(hover:hover) and (pointer:fine)').matches){
  for(const word of stage.querySelectorAll('.stage-word')){
   let raf=0,x,y;
   word.addEventListener('pointermove',e=>{
    if(motion.getAttribute('aria-pressed')==='true')return;
    x=e.clientX;y=e.clientY;
    if(!raf)raf=requestAnimationFrame(()=>{
     raf=0;
     const box=word.getBoundingClientRect();
     word.style.setProperty('--pos54',(x-box.left)+'px '+(y-box.top)+'px');
     word.classList.add('lit54')
    })
   },{passive:true});
   word.addEventListener('pointerleave',()=>{cancelAnimationFrame(raf);raf=0;word.classList.remove('lit54')})
  }
 }
 resize()
})();
