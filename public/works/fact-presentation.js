// Fact-only presentations: no fabricated audits, rankings, or business results.
const facts={
 Performance:[['01','Load what is visible','Video sources are attached when a card becomes visible.'],['02','Pause unused motion','Offscreen cards and gallery previews behind the explorer pause.'],['03','Respect visitor preferences','Reduced-motion and data-saver preferences keep previews still.'],['04','Keep the delivery small','Silent 960 × 600 recordings use VP9 WebM with H.264 fallback.']],
 SEO:[['01','A descriptive page title','Works — Websites, Software & Automation | Dropdown Digital'],['02','Indexable project links','All twelve project links are rendered in the page HTML.'],['03','Metadata and sharing','Description, canonical URL and Open Graph metadata are included.'],['04','Honest project context','Studio concepts and internal projects are labelled in the gallery.']]
};
export function createFactPresentation(root,label,onState){
 root.innerHTML='<strong>'+label+' · Implementation walkthrough</strong><p>Verified Works page features. This is not a performance audit or a search ranking report.</p><div class="wx-fact-cards">'+facts[label].map(([n,title,detail])=>'<article><small>'+n+'</small><h4>'+title+'</h4><p>'+detail+'</p></article>').join('')+'</div>';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),events=new AbortController();
 const animations=[...root.querySelectorAll('article')].map((card,index)=>card.animate([{opacity:.4,transform:'translateY(4px)',offset:0},{opacity:1,transform:'none',offset:.15},{opacity:1,transform:'none',offset:.6},{opacity:.4,transform:'translateY(4px)',offset:1}],{duration:8000,delay:index*900,iterations:Infinity}));
 let paused=reduced.matches;
 function sync(){for(const [index,animation] of animations.entries())if(reduced.matches){animation.pause();animation.currentTime=2500+index*900;}else if(paused||document.hidden)animation.pause();else animation.play();onState(!paused&&!reduced.matches);}
 document.addEventListener('visibilitychange',sync,{signal:events.signal});reduced.addEventListener('change',sync,{signal:events.signal});sync();
 return {get playing(){return !paused&&!reduced.matches;},play(){paused=false;sync();},pause(){paused=true;sync();},replay(){for(const a of animations)a.currentTime=0;paused=false;sync();},destroy(){events.abort();animations.forEach(a=>a.cancel());}};
}
