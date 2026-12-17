/* The hero owns its entrance, ambient loops and optional desktop pointer depth. */
(() => {
  const root=document.querySelector('.hero-studio');
  if(!root)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const pointer=matchMedia('(hover: hover) and (pointer: fine) and (min-width: 901px)');
  const atmosphere=root.querySelector('.hs-atmosphere');
  const preview=root.querySelector('.hs-preview-pointer');
  const stages = [...root.querySelectorAll('.hs-stages button')];
  const panels = [...root.querySelectorAll('.hs-panel')];
  const captions = [
    'Build a storefront that shows available sizes and lets shoppers order from their phone.',
    'Bring shoppers back to the collection with a campaign linked to the right products.',
    'Route each order to stock control, notify the team and send a confirmation.'
  ];
  stages.forEach((button,i)=>button.addEventListener('click',()=>{
    stages.forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)));
    panels.forEach((el,j)=>el.classList.toggle('spotlight',i===j));
    root.querySelector('#hs-preview-caption').textContent=captions[i];
    if (matchMedia('(max-width:700px)').matches) panels[i].scrollIntoView({block:'center',behavior:reduced.matches?'instant':'smooth'});
  }));
  const entrances=new Set();
  let visible=typeof IntersectionObserver!=='function', frame=0, targetX=0, targetY=0, x=0, y=0;
  function settlePointer(){
    atmosphere.style.translate='';cancelAnimationFrame(frame);frame=0;targetX=targetY=x=y=0;preview.style.removeProperty('transform');
  }
  function sync(){
    root.classList.toggle('hs-motion',!reduced.matches);
    root.classList.toggle('hs-running',!reduced.matches&&visible&&!document.hidden);
    if(reduced.matches||document.hidden||!visible){
      settlePointer();
      entrances.forEach(animation=>animation.cancel());entrances.clear();
    }
  }
  function enter(element,delay,distance=16,duration=720){
    if(!element||reduced.matches||document.hidden||typeof element.animate!=='function')return;
    try{
      const frames = element.matches('.hs-title-line')
        ? [{clipPath:'inset(0 0 100%)',transform:'translateY(36%)'}, {clipPath:'inset(0 0 -15%)',transform:'none'}]
        : [{opacity:.25,transform:`translate3d(0,${distance}px,0)`},{opacity:1,transform:'translate3d(0,0,0)'}];
      const animation=element.animate(frames,{duration,delay,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'});
      entrances.add(animation);animation.finished.then(()=>entrances.delete(animation),()=>entrances.delete(animation));
    }catch{/* Content is visible without enhancement. */}
  }
  function move(){
    frame=0;
    if(!pointer.matches||reduced.matches||!visible||document.hidden){settlePointer();return;}
    x+=(targetX-x)*.12;y+=(targetY-y)*.12;
    atmosphere.style.translate = `${x*8}px ${y*8}px`;
    preview.style.transform=`translate3d(${x}px,${y}px,0) rotateX(${-y*.15}deg) rotateY(${x*.12}deg)`;
    if(Math.abs(x-targetX)+Math.abs(y-targetY)>.025)frame=requestAnimationFrame(move);
  }
  root.addEventListener('pointermove',event=>{
    if(!pointer.matches||reduced.matches||!visible||document.hidden||event.pointerType==='touch')return;
    targetX=(event.clientX/innerWidth-.5)*6;targetY=(event.clientY/innerHeight-.5)*4;
    if(!frame)frame=requestAnimationFrame(move);
  },{passive:true});
  root.addEventListener('pointerleave',()=>{targetX=targetY=0;if(!frame&&pointer.matches&&!reduced.matches)frame=requestAnimationFrame(move)});
  pointer.addEventListener('change',settlePointer);
  reduced.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  if(typeof IntersectionObserver==='function'){
    new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()},{rootMargin:'80px'}).observe(root);
  }
  sync();
  // One prompt entrance; native anchors/back navigation never replay it.
  if(!location.hash&&!window.__navScrollPending&&scrollY<100){
    enter(root.querySelector('.hs-eyebrow'),20,8,520);
    root.querySelectorAll('.hs-title-line').forEach((line,index)=>enter(line,80+index*90,18,760));
    enter(root.querySelector('.hs-description'),230,12,650);
    root.querySelectorAll('.hs-actions a').forEach((button,index)=>enter(button,280+index*50,10,620));
    enter(root.querySelector('.hs-footnote'),360,8,600);
    enter(root.querySelector('.hs-preview-enter'),200,24,900);
  }
})();
