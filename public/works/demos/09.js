import { productView } from './studio-tools.js';
import { attachBrush } from './reveal-brush.js';

const editions = [
  {name:'Ember',color:'#a42f20',paper:'#f6d6b6',ink:'#381708',note:'Cedar · bitter orange',volume:'50 mL'},
  {name:'Silt',color:'#ced0b5',paper:'#e8ead0',ink:'#263026',note:'Vetiver · iris root',volume:'50 mL'},
  {name:'Dusk',color:'#514660',paper:'#e5d7e9',ink:'#2e1b38',note:'Violet · cold stone',volume:'50 mL'}
];
const campaignNames=['Material study','Field notes','Night edition'];
const headlines=['The shape of scent.','Earth, distilled.','After the light.'];
const palettes=[['Carbon','#20201e'],['Bone','#f5eee1'],['Oxide','#a42f20'],['Lichen','#ced0b5']];
const photo='/works/art/collection-4.webp';
const seed=()=>({edition:0,palette:2,composition:0,reveal:60,social:'Square post',surface:'Product page'});
const choices=(items,selected,field)=>`<div class="ae-choices">${items.map((s,i)=>`<button data-key="${field}-${i}" data-field="${field}" data-index="${i}" aria-pressed="${selected===i}">${s}</button>`).join('')}</div>`;
function objectStudy(edition,index){
  return `<div class="ae-object" role="img" aria-label="${edition.name} eau de parfum in a brushed silver bottle with a matching carton">
    <span class="ae-carton"><i>Æ</i><b>AETHER</b><small>STUDIO EDITIONS</small></span>
    <span class="ae-bottle"><i></i><span><b>Æther</b><em>${edition.name}</em><small>${edition.volume} &nbsp; / &nbsp; 0${index+1}</small></span></span></div>`;
}
function poster(i){
  return `<figure class="ae-poster ae-poster-${i}"><img src="${photo}" alt="Polished Aether vessel and carton against oxide red" width="512" height="512">
    <figcaption><small>ÆTHER &nbsp; / &nbsp; CAMPAIGN 0${i+1}</small><strong>${headlines[i]}</strong></figcaption></figure>`;
}
export function mount(root,{state,announce}){
  if(state.edition===undefined)Object.assign(state,seed());
  const view=productView(root,'ae-product','./aether.css');
  let mode='Identity';
  let stopBrush;
  function render(){
    stopBrush?.();
    stopBrush = null;
    const ed=editions[state.edition];
    let body;
    if(mode==='Identity'){
      const palette=palettes[state.palette];
      body=`<div class="ae-compare" style="--cut:${state.reveal}%">
        <div class="ae-before"><span>AETHER GOODS</span><small>Original identity</small></div>
        <div class="ae-after"><img src="${photo}" alt="" width="512" height="512"><strong>Æther</strong><small>Studio identity</small></div><i aria-hidden="true"></i></div>
        <label class="ae-slider">Compare identities <input aria-label="Studio identity reveal percentage" type="range" min="0" max="100" value="${state.reveal}" data-key="reveal"></label>
        <div class="ae-rule"><h3>Colour library</h3><span aria-live="polite">${palette[0]} · ${palette[1].toUpperCase()}</span></div>
        <div class="ae-swatches">${palettes.map(([name,color],i)=>`<button data-key="palette-${i}" data-field="palette" data-index="${i}" aria-pressed="${state.palette===i}"><i style="background:${color}"></i>${name}</button>`).join('')}</div>`;
    }
    if(mode==='Packaging')body=`<div class="ae-pack" style="--tint:${ed.color};--paper:${ed.paper};--ink:${ed.ink}">${objectStudy(ed,state.edition)}</div>
      <div class="ae-rule"><h3>${ed.name}</h3><span>${ed.note} · ${ed.volume}</span></div>
      ${choices(editions.map(e=>e.name),state.edition,'edition')}`;
    if(mode==='Campaigns')body=poster(state.composition)+choices(campaignNames,state.composition,'composition');
    if(mode==='Social media')body=`<div class="ae-social" data-shape="${state.social}">${poster(state.composition)}</div>
      ${choices(['Square post','Portrait story'],['Square post','Portrait story'].indexOf(state.social),'social')}
      <div class="ae-rule"><h3>Art direction</h3></div>${choices(campaignNames,state.composition,'composition')}`;
    if(mode==='Digital applications'){
      const surfaces=['Product page','Email','Mobile catalog'];
      let application;
      if(state.surface==='Product page')application=`<div class="ae-web"><div>${objectStudy(ed,state.edition)}</div><section><small>Eau de parfum</small><h3>${ed.name}</h3><p>${ed.note}</p><p>${ed.volume} · Edition 0${state.edition+1}</p></section></div>`;
      if(state.surface==='Email')application=`<div class="ae-email"><small>ÆTHER STUDIO LETTERS</small><h3>Introducing ${ed.name}.</h3><p>${ed.note}, in a numbered studio edition.</p>${objectStudy(ed,state.edition)}</div>`;
      if(state.surface==='Mobile catalog')application=`<div class="ae-catalog"><strong>Æther</strong>${editions.map((d,i)=>`<button data-key="edition-${i}" data-field="edition" data-index="${i}" aria-pressed="${state.edition===i}"><i style="background:${d.color}"></i><span>${d.name}<small>${d.note}</small></span></button>`).join('')}</div>`;
      body=`<div class="ae-app" style="--tint:${ed.color};--paper:${ed.paper};--ink:${ed.ink}">${application}</div>
        ${choices(surfaces,surfaces.indexOf(state.surface),'surface')}`;
      if(state.surface!=='Mobile catalog')body+=`<div class="ae-rule"><h3>Edition</h3></div>${choices(editions.map(e=>e.name),state.edition,'edition')}`;
    }
    view.paint(`<header class="ae-head"><strong>Æther</strong><span>Fragrance studio</span></header><div class="ae-body"><div class="ae-rule"><h2>${mode}</h2><small>Brand collection</small></div>${body}</div>`);
    if(mode==='Identity') stopBrush=attachBrush(view.page.querySelector('.ae-compare'));
  }
  view.on('click',e=>{
    const button=e.target.closest('[data-field]');
    if(!button)return;
    const {field,index}=button.dataset;
    if(field==='social')state.social=['Square post','Portrait story'][index];
    else if(field==='surface')state.surface=['Product page','Email','Mobile catalog'][index];
    else state[field]=Number(index);
    render();announce(`${button.textContent.trim()} selected.`);
  });
  view.on('input',e=>{if(e.target.dataset.key==='reveal'){
    state.reveal=Number(e.target.value);
    view.page.querySelector('.ae-compare').style.setProperty('--cut',state.reveal+'%');
  }});
  render();
  return {setMode(value){mode=value;render();},reset(){Object.assign(state,seed());render();},destroy(){stopBrush?.();view.destroy();}};
}
