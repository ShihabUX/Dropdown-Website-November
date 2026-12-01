// Only the active identity study owns a canvas. The slider remains available on every device.
export function attachBrush(surface) {
  const allowed = matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
  const canvas = document.createElement('canvas');
  canvas.className = 'ae-brush';
  canvas.setAttribute('aria-hidden','true');
  surface.append(canvas);
  const ctx = canvas.getContext('2d');
  const image = surface.querySelector('img');
  const points = [];
  let frame = 0;
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    points.length = 0;
    ctx?.clearRect(0,0,canvas.width,canvas.height);
  }
  function draw(now) {
    frame = 0;
    if (!allowed.matches || document.hidden || !surface.isConnected) return stop();
    const {width,height} = surface.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio,2);
    if (canvas.width !== Math.round(width*dpr) || canvas.height !== Math.round(height*dpr)) {
      canvas.width = Math.round(width*dpr);
      canvas.height = Math.round(height*dpr);
    }
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,width,height);
    while (points.length && points[0].time < now-950) points.shift();
    if (!points.length) return;
    ctx.globalCompositeOperation = 'source-over';
    for (const {x,y,time} of points) {
      const alpha = Math.max(0,1-(now-time)/950);
      const gradient = ctx.createRadialGradient(x,y,0,x,y,120);
      gradient.addColorStop(0,'rgba(0,0,0,'+alpha+')');
      gradient.addColorStop(.55,'rgba(0,0,0,'+(alpha*.82)+')');
      gradient.addColorStop(1,'transparent');
      ctx.fillStyle=gradient;
      ctx.fillRect(x-120,y-120,240,240);
    }
    ctx.globalCompositeOperation='source-in';
    const scale=Math.max(width/image.naturalWidth,height/image.naturalHeight);
    const w=image.naturalWidth*scale, h=image.naturalHeight*scale;
    ctx.drawImage(image,(width-w)/2,(height-h)/2,w,h);
    frame=requestAnimationFrame(draw);
  }
  function pointer(event) {
    if (!ctx || !allowed.matches || event.pointerType==='touch' || !image.naturalWidth) return;
    const rect=surface.getBoundingClientRect();
    const x=event.clientX-rect.left,y=event.clientY-rect.top,time=performance.now();
    const last=points.at(-1);
    if(last && time-last.time<80) {
      const steps=Math.ceil(Math.hypot(x-last.x,y-last.y)/32);
      for(let i=1;i<steps;i++) points.push({x:last.x+(x-last.x)*i/steps,y:last.y+(y-last.y)*i/steps,time});
    }
    points.push({x,y,time});
    if(points.length>48)points.splice(0,points.length-48);
    if(!frame)frame=requestAnimationFrame(draw);
  }
  const events=new AbortController();
  const options={signal:events.signal};
  surface.addEventListener('pointermove',pointer,options);
  document.addEventListener('visibilitychange',stop,options);
  allowed.addEventListener('change',stop,options);
  const observer=new IntersectionObserver(([entry])=>{if(!entry.isIntersecting) stop();});
  observer.observe(surface);
  return ()=>{events.abort();observer.disconnect();stop();canvas.remove();};
}
