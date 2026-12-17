// The Vercel static script handles page views. Never forward form values.
(() => {
  if (window.studioEvent) return;
  const path=location.pathname.replace(/\/$/,'') || '/';
  const params=new URLSearchParams(location.search);
  const attribution=['utm_source','utm_medium','utm_campaign','utm_content','utm_term']
    .filter(key=>/^[a-z0-9_-]{1,40}$/i.test(params.get(key)||''))
    .map(key=>key+'='+params.get(key)).join('&');
  window.studioCampaign=attribution;
  try {
    if(attribution) sessionStorage.setItem('campaign',attribution);
    else window.studioCampaign=sessionStorage.getItem('campaign')||'';
  } catch {}
  const production=['www.dropdowndigital.com','dropdowndigital.com'].includes(location.hostname);
  function load(src) {
    const script=document.createElement('script');
    script.src=src; script.async=true;
    document.head.append(script);
  }
  if (production) {
    window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};
    load('/_vercel/insights/script.js');
    if (!window.fbq) {
      const pixel=window.fbq=window._fbq=function(){pixel.callMethod?pixel.callMethod.apply(pixel,arguments):pixel.queue.push(arguments)};
      Object.assign(pixel,{queue:[],loaded:true,version:'2.0',push:pixel});
      load('https://connect.facebook.net/en_US/fbevents.js');
      pixel('init','4578079359101986');
    }
  }
  function track(name,context={},id) {
    if (!production) return;
    const data={path,theme:document.documentElement.dataset.theme,...context};
    try {
      if(name!=='page_view') window.va?.('event',{name,data});
      if(name==='generate_lead') window.fbq?.('track','Lead',data,{eventID:id});
      else if(name==='page_view') window.fbq?.('track','PageView');
      else window.fbq?.('trackCustom',name,data);
    } catch { /* A provider must never interrupt navigation or form feedback. */ }
  }
  window.studioEvent=track;
  track('page_view');
  if(path.startsWith('/services/')) track('service_page_view');
  document.addEventListener('click',event=>{
    const target=event.target.closest('a,button,summary,.wx-demo');
    if(!target)return;
    const href=target.getAttribute('href')||'';
    const context={location:target.closest('footer')?'footer':target.closest('header')?'header':'content'};
    if(target.matches('.theme-switch')) track('theme_change',{to:target.getAttribute('aria-pressed')==='true'?'light':'dark'});
    if(href.startsWith('mailto:')) track('click_email',context);
    if(href.startsWith('https://wa.me/')) track('click_whatsapp',context);
    if(href.includes('agency-partnership')) track('agency_partnership_interest',context);
    if(target.matches('.service summary')&&!target.parentElement.open)track('view_service',{service:target.parentElement.id});
    const project=target.closest('.wx-dialog')?.dataset.projectSlug;
    if(project && target.matches('.wx-cta'))track('click_project_cta',{project});
    if(project && target.closest('.wx-demo'))track('interact_demo',{project});
  },true);
})();
