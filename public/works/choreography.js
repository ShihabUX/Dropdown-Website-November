import {motionProjects} from './motion-config.js';
const smooth = x=>x*x*(3-2*x);
export function createChoreography({root,project,setMode,reset,interactions=false,duration,scrollOnly=false,onState=()=>{}}) {
  const config=motionProjects[project.id];
  const loopDuration=duration||config.duration;
  const cues=new Set();
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0,last=0,elapsed=0,step=-1,paused=reduced.matches,manual=false,inactiveTimer=0,destroyed=false;
  const signal=new AbortController();
  function changeMode(mode) {
    setMode(mode);
    if(!reduced.matches) root.animate?.([{opacity:.3,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:400,easing:'cubic-bezier(.22,1,.36,1)'});
  }
  function update(time) {
    const ratio=time/(loopDuration*1000);
    const next=scrollOnly?0:ratio<.57?0:ratio<.72?1:ratio<.84?2:3;
    if(next!==step && !manual){
      step=next;
      changeMode(next===3?config.modes[0]:config.modes[next]);

      if(interactions && next===0 && project.id==='05') root.querySelector('[data-run]')?.requestSubmit();
      if(interactions && next===1 && project.id==='12') root.querySelector('[data-action="new"]')?.click();
    }
    if(interactions&&!manual){
      const cue=(key,threshold,action)=>{if(ratio>=threshold&&!cues.has(key)){cues.add(key);action();}};
      if(project.id==='01'){
        cue('size',.63,()=>{const input=root.querySelector('[data-act="size"]');if(input){input.value='L';input.dispatchEvent(new Event('change',{bubbles:true}));}});
        cue('cart',.68,()=>root.querySelector('[data-act="add"]')?.click());
      }
      if(project.id==='06')cue('time',.78,()=>root.querySelector('[data-time]')?.click());
      if(project.id==='09'){
        cue('silt',.28,()=>root.querySelector('[data-field="edition"][data-index="1"]')?.click());
        cue('dusk',.44,()=>root.querySelector('[data-field="edition"][data-index="2"]')?.click());
        const object=root.querySelector('.ae-pack>.ae-object');if(object)object.style.transform='scale(1.35) translateY('+Math.sin(ratio*Math.PI*2)*9+'px)';
      }
    }
    const max=root.scrollHeight-root.clientHeight;
    let travel=0;
    if(ratio>.12 && ratio<.57) travel=smooth(Math.min(1,(ratio-.12)/.43));
    if(ratio>=.84) travel=0;
    if(scrollOnly)travel=ratio<.12?0:ratio<.72?smooth((ratio-.12)/.6):ratio<.83?1:1-smooth((ratio-.83)/.17);
    if(manual) travel=(1-Math.cos(ratio*Math.PI*2))*.5;
    root.scrollTop=max*travel;
  }
  function tick(now) {
    frame=0;
    if(paused||reduced.matches||document.hidden||destroyed) return;
    if(last) elapsed+=Math.min(now-last,80);
    last=now;
    if(elapsed>=loopDuration*1000) {
      elapsed=0;step=-1;cues.clear();
      if(!manual)reset();
    }
    update(elapsed);
    frame=requestAnimationFrame(tick);
  }
  function schedule(){if(!frame&&!paused&&!document.hidden&&!reduced.matches&&!destroyed)frame=requestAnimationFrame(tick);}
  function pause(){paused=true;last=0;cancelAnimationFrame(frame);frame=0;clearTimeout(inactiveTimer);onState(false);}
  function play(){paused=false;last=0;schedule();onState(!reduced.matches);}
  let resumeAfterInput=false;
  function resumeWhenIdle(){
    clearTimeout(inactiveTimer);
    inactiveTimer=setTimeout(()=>{
      if(root.contains(document.activeElement)&&document.activeElement.matches('input,textarea,select,[contenteditable]'))resumeWhenIdle();
      else if(resumeAfterInput){resumeAfterInput=false;play();}
    },7000);
  }
  function interact(event) {
    if(!event.isTrusted)return;
    manual=true;
    const resume=!paused||resumeAfterInput;
    pause();resumeAfterInput=resume;
    if(resume)resumeWhenIdle();
  }
  for(const name of ['pointerdown','wheel','keydown','input']) root.addEventListener(name,interact,{signal:signal.signal,passive:true});
  document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden){cancelAnimationFrame(frame);frame=0;}else schedule();},{signal:signal.signal});
  reduced.addEventListener('change',()=>{if(reduced.matches)pause();},{signal:signal.signal});
  schedule();onState(!paused);
  return {pause(){resumeAfterInput=false;pause();},play,get playing(){return !paused&&!reduced.matches;},
    replay(){pause();manual=false;elapsed=0;step=-1;cues.clear();reset();update(0);play();},
    // Capture runs this same timeline with its own deterministic clock.
    seek(time){update(time);},
    destroy(){destroyed=true;pause();signal.abort();}
  };
}
