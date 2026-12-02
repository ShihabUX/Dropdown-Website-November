import { demo, escape, options, photo } from './editorial-kit.js';

const catalog = [
  {id:'linen', title:'The linen overshirt', image:'mono-linen', fabric:'A washed linen layer with a curved hem and a relaxed cut.', colors:['Chalk','Olive'], price:128, stock:12},
  {id:'knit', title:'The knit polo', image:'mono-knit', fabric:'A close-knit cotton polo with an open collar and a soft drape.', colors:['Navy','Stone'], price:96, stock:8},
  {id:'trouser', title:'The field trouser', image:'mono-trouser', fabric:'Brushed cotton trousers with a tapered leg and a single front pleat.', colors:['Sand','Ink'], price:112, stock:6}
];
const sizes = ['S','M','L','XL'];
const money = value => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2}).format(value);
const seed = () => ({items:structuredClone(catalog), cart:[], selected:'linen', color:'Chalk', size:'M'});
const selected = state => state.items.find(item => item.id === state.selected);
const reserved = (state, id) => state.cart.filter(line => line.id === id).reduce((sum,line) => sum + line.qty, 0);
const key = line => [line.id,line.color,line.size].join('-');
const nav = (mode, label) => `<button type="button" data-act="go" value="${mode}">${label}</button>`;

function view(state, mode) {
  const product = selected(state);
  const count = state.cart.reduce((sum,line) => sum + line.qty,0);
  const bar = `<div class="ed-mast"><b class="mono-word">MONO</b><div>${nav('Storefront','Collection')}${nav('Shopping cart','Bag (' + count + ')')}</div></div>`;
  if (mode === 'Admin') {
    return bar + `<div class="ed-body"><div class="ed-kicker">MONO / OPERATIONS</div><h2>Merchandising</h2><p>Update the collection’s prices and available units. Stock includes items held in demo bags.</p>${state.items.map(item => `<form class="ed-admin" data-act="save" data-id="${item.id}"><strong>${item.title}</strong><label>Price (USD)<input name="price" type="number" min="0.01" max="100000" step=".01" value="${item.price}" required></label><label>Stock<input name="stock" type="number" step="1" min="${reserved(state,item.id)}" max="99999" value="${item.stock}" required></label><button class="ed-primary">Save</button></form>`).join('')}</div>`;
  }
  if (mode === 'Shopping cart') {
    const total = state.cart.reduce((sum,line) => sum + state.items.find(item => item.id === line.id).price * line.qty,0);
    return bar + `<div class="ed-body"><div class="ed-kicker">MONO / BAG</div><h2>Your selection</h2>${count ? state.cart.map(line => {
      const item = state.items.find(product => product.id === line.id);
      const lineKey = escape(key(line));
      return `<div class="ed-cart-row">${photo(item.image,item.title)}<div><strong>${item.title}</strong><p>${line.color} / ${line.size}</p><span>${money(item.price)} each</span></div><label>Quantity<input type="number" value="${line.qty}" min="1" max="${item.stock-reserved(state,item.id)+line.qty}" step="1" data-act="quantity" data-key="${lineKey}" data-focus="qty-${lineKey}"></label><button type="button" data-act="remove" value="${lineKey}" aria-label="Remove ${item.title}, ${line.color}, size ${line.size}">Remove</button></div>`;
    }).join('') : '<p>Your bag is empty. Choose a piece from the collection to try a size and color.</p>'}<div class="ed-total"><span>Subtotal</span><strong>${money(total)}</strong></div>${nav('Storefront','Continue browsing →')}</div>`;
  }
  if (mode === 'Product detail') {
    const remaining = product.stock-reserved(state,product.id);
    return bar + `<div class="ed-split">${photo(product.image,product.title + ', photographed in ' + product.colors[0])}<div class="ed-copy"><div class="ed-kicker">COLLECTION 01 / ${product.colors[0]} edition shown</div><h2>${product.title}</h2><strong>${money(product.price)}</strong><p>${product.fabric}</p><div class="ed-fields"><label>Color<select data-act="color" data-focus="color">${options(product.colors,state.color)}</select></label><label>Size<select data-act="size" data-focus="size">${options(sizes,state.size)}</select></label></div><p>${remaining} available to add</p><button type="button" class="ed-primary" data-act="add" data-focus="add" ${remaining ? '' : 'disabled'}>Add to bag</button></div></div>`;
  }
  return bar + `<div class="mono-cover ${mode === 'Mobile' ? 'ed-stacked' : ''}">${photo('mono-linen','Linen overshirt in chalk')}<div class="ed-copy"><div class="ed-kicker">THE PERMANENT COLLECTION</div><h2>Quiet<br><i>essentials.</i></h2><button type="button" data-act="item" value="linen">Shop the overshirt ↗</button></div></div><div class="ed-body"><div class="ed-section"><h3>In the collection</h3><span>03 pieces</span></div><div class="ed-grid ${mode === 'Mobile' ? 'ed-compact' : ''}">${state.items.map(item => `<button class="ed-card" data-act="item" value="${item.id}">${photo(item.image,item.title)}<strong>${item.title}</strong><span>${money(item.price)} · ${item.stock-reserved(state,item.id)} available</span></button>`).join('')}</div></div>`;
}

export function mount(root, api) {
  return demo(root,api,'mono-demo',seed,'Storefront',view,{
    item({state,control,navigate}) {
      state.selected = control.value;
      state.color = selected(state).colors[0];
      state.size = 'M';
      navigate('Product detail');
    },
    color({state,control,render}) { state.color = control.value; render(); },
    size({state,control,render}) { state.size = control.value; render(); },
    add({state,message}) {
      const item = selected(state);
      if (reserved(state,item.id) >= item.stock) return message('All available units are in your bag.');
      const variant = {id:item.id,color:state.color,size:state.size};
      const line = state.cart.find(line => key(line) === key(variant));
      if (line) line.qty += 1;
      else state.cart.push({...variant,qty:1});
      message(`Added ${item.title} in ${state.color}, size ${state.size}.`);
    },
    quantity({state,control,message}) {
      const line = state.cart.find(line => key(line) === control.dataset.key);
      if (!control.validity.valid || !Number.isInteger(control.valueAsNumber)) return message('Choose a whole quantity within available stock.');
      line.qty = control.valueAsNumber;
      message('Bag quantity updated.');
    },
    remove({state,control,message}) {
      state.cart = state.cart.filter(line => key(line) !== control.value);
      message('Item removed.');
    },
    save({state,control,message}) {
      const product = state.items.find(item => item.id === control.dataset.id);
      product.price = control.elements.price.valueAsNumber;
      product.stock = control.elements.stock.valueAsNumber;
      message(`${product.title} updated in the collection and bag.`);
    }
  });
}
