import {projects} from './registry.js';
import {motionProjects} from './motion-config.js';
import {createLivePreview} from './live-previews.js';

export function startGalleryPlayback(){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const connection=navigator.connection;
 const button=document.querySelector('#preview-pause');
 let paused=false;try{paused=sessionStorage.getItem('work-motion-paused')==='true';}catch{}
 let frame=0,last=0;
 const items=[...document.querySelectorAll('[data-entry]')].map(card=>{
   const project=projects.find(p=>p.id===card.dataset.entry),art=card.querySelector('[data-preview]');
   const video=art.querySelector('video');
   let live;
   if(motionProjects[project.id].strategy==='live'){
     const root=document.createElement('div');root.className='live-preview live-'+project.slug;art.append(root);
     live=createLivePreview(root,project);
   }
   return {card,art,video,live,visible:false,active:false,time:0,pending:false,blocked:false};
 });
 function allowed(item){return item.visible&&!item.card.hidden&&!paused&&!reduced.matches&&!connection?.saveData&&!document.hidden&&!document.querySelector('.wx-dialog[open]');}
 function tick(now){
   frame=0;const dt=last?Math.min(now-last,100):0;last=now;
   for(const item of items)if(item.active&&item.live){item.time+=dt;item.live.render(item.time);}
   if(items.some(i=>i.active&&i.live))frame=requestAnimationFrame(tick);else last=0;
 }
 function sync(){
   for(const item of items){
     item.active=allowed(item);item.art.classList.toggle('motion-paused',!item.active);
     if(!item.video)continue;
     const video=item.video;
     if(!item.active){video.pause();continue;}
     if(item.pending||item.blocked||!video.paused)continue;
     for(const source of video.querySelectorAll('source[data-src]')){source.src=source.dataset.src;delete source.dataset.src;}
     if(!video.dataset.loaded){video.dataset.loaded='true';video.load();}
     item.pending=true;
     video.play().then(()=>{if(!allowed(item))video.pause();item.blocked=false;}).catch(()=>{item.blocked=true;}).finally(()=>{item.pending=false;});
   }
   if(items.some(i=>i.active&&i.live)&&!frame)frame=requestAnimationFrame(tick);
   else if(!items.some(i=>i.active&&i.live)){cancelAnimationFrame(frame);frame=0;last=0;}
   button.textContent=reduced.matches?'Motion reduced':connection?.saveData?'Data saver':paused?'Play previews':'Pause previews';button.setAttribute('aria-pressed',String(paused));
   button.disabled=reduced.matches||!!connection?.saveData;
   button.title=reduced.matches?'Motion is disabled by your reduced-motion preference':connection?.saveData?'Motion is disabled to save data':'';
 }
 const observer=new IntersectionObserver(entries=>{for(const entry of entries){const item=items.find(i=>i.card===entry.target);item.visible=entry.isIntersecting&&entry.intersectionRatio>.05;}sync();},{threshold:[0,.05,.15]});
 items.forEach(item=>observer.observe(item.card));
 new MutationObserver(records=>{if(records.some(r=>r.type==='attributes'||[...r.addedNodes].some(n=>n.matches?.('.wx-dialog'))))sync();}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['hidden','open'],childList:true});
 button.addEventListener('click',()=>{paused=!paused;try{sessionStorage.setItem('work-motion-paused',String(paused));}catch{}sync();});
 document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);connection?.addEventListener('change',sync);
 document.addEventListener('pointerdown',()=>{items.forEach(i=>i.blocked=false);sync();},{passive:true});
 sync();
}
