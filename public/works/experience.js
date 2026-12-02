const stories = {
  '01': {brand:'MONO',tag:'A wardrobe, considered.',copy:'Natural textures. Useful layers. Pieces chosen for how they live together.',image:'mono-knit',second:'mono-trouser',title:'Less, with intention.',detail:'A soft knit over a crisp shirt. A relaxed trouser with room to move. Build a uniform around your own rhythm.',mode:'Product detail',cta:'Explore the collection',items:['Natural fibres','Everyday proportions','A considered palette']},
  '02': {brand:'Forma',tag:'The space between things.',copy:'Architecture begins with light, material and the way a place is used.',image:'forma-atrium',second:'forma-archive',title:'Built around living.',detail:'We work from the scale of the room to the character of the street. Each project starts with listening, looking and a precise understanding of place.',mode:'Projects',cta:'Explore selected projects',items:['Site & context','Form & material','Detail & occupation']},
  '03': {brand:'Habitat',tag:'Find your kind of quiet.',copy:'Courtyards, generous windows and rooms that open to the outdoors.',image:'habitat-fern',second:'habitat-loft',title:'A place to come home to.',detail:'Explore the collection by home type and budget. When somewhere feels right, choose a time to look around with our viewing desk.',mode:'Booking',cta:'Arrange a demo viewing',items:['Explore the neighbourhood','Take a closer look','Choose a viewing time']},
  '06': {brand:'Solace',tag:'Make room for yourself.',copy:'A little space in your week. A slower pace for your body.',image:'/works/art/collection-3.webp',second:'/works/art/collection-3.webp',title:'Care at your own pace.',detail:'Choose restorative bodywork, a focused consultation or a quiet recovery session. Our sample appointment calendar makes it easy to find your time.',mode:'Calendar',cta:'Find a demo appointment',items:['Choose your treatment','Find your time','Arrive as you are']},
  '11': {brand:'Meridian',tag:'Perspective. Then progress.',copy:'Independent thinking at the intersection of strategy and operations.',image:'/works/demos/meridian-architecture.webp',second:'/works/art/collection-5.webp',title:'Make the next decision count.',detail:'A clear question is the beginning of useful work. Explore our practice and shape a brief around the decision your organisation is facing.',mode:'Inquiry',cta:'Prepare a demo brief',items:['Frame the question','Examine the choices','Set a course']}
};
const img = name=>name.startsWith('/')?name:'/works/media/'+name+'.webp';
export async function mountExperience(root, api) {
  const module = await import('./demos/'+api.project.id+'.js');
  let currentMode=api.project.experience_modes[0];
  const story=stories[api.project.id];
  let observer;
  function enhance() {
    if(!story || ![api.project.experience_modes[0],'Mobile'].includes(currentMode) || root.querySelector('.studio-story')) return;
    const surface=root.firstElementChild;
    if(!surface)return;
    const section=document.createElement('div');
    section.className='studio-story story-'+api.project.slug;
    section.innerHTML=`<section class="story-feature"><figure><img src="${img(story.image)}" width="700" height="700" alt="${story.brand} editorial collection" decoding="async"></figure><div><small>${story.brand} / OUR PERSPECTIVE</small><h2>${story.tag}</h2><p>${story.copy}</p><button type="button" data-story-mode="${story.mode}">${story.cta} <span aria-hidden="true">↗</span></button></div></section>
      <section class="story-principles"><small>A CONSIDERED APPROACH</small><h2>${story.title}</h2><p>${story.detail}</p><div>${story.items.map((item,i)=>`<article><span>0${i+1}</span><h3>${item}</h3></article>`).join('')}</div></section>
      <section class="story-finale"><img src="${img(story.second)}" width="700" height="700" alt="${story.brand} material and space study" decoding="async"><div><small>EXPLORE ${story.brand.toUpperCase()}</small><h2>${story.title}</h2><button type="button" data-story-mode="${story.mode}">${story.cta} <span aria-hidden="true">↗</span></button></div></section>
      <footer class="story-footer"><strong>${story.brand}</strong><span>Studio concept · Interactive experience</span><button type="button" data-story-top>Back to top ↑</button></footer>`;
    surface.append(section);
  }
  const controller=module.mount(root,api);
  enhance();
  observer=new MutationObserver(enhance);
  observer.observe(root,{childList:true,subtree:true});
  const events=new AbortController();
  root.addEventListener('click',event=>{
    const button=event.target.closest('[data-story-mode]');
    if(button) api.setMode?.(button.dataset.storyMode);
    if(event.target.closest('[data-story-top]')) root.scrollTo({top:0,behavior:'smooth'});
  },{signal:events.signal});
  return {
    setMode(mode){currentMode=mode;controller.setMode(mode);enhance();},
    reset(){controller.reset();enhance();},
    destroy(){observer.disconnect();events.abort();controller.destroy();}
  };
}
