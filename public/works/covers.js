// Small, self-contained exhibition plates. The heavy interactive product loads on open.
const photo = (number, eager = false) =>
  `<img class="cv-photo" src="/works/art/collection-${number}.webp" width="512" height="512" alt="" loading="${eager ? 'eager' : 'lazy'}" decoding="async">`;
const cell = (text, className) => `<span class="${className}">${text}</span>`;
const bars = (heights) => heights.map(h => `<i style="--h:${h}%"></i>`).join('');
const svg = (view, drawing) => `<svg viewBox="${view}" aria-hidden="true" focusable="false">${drawing}</svg>`;

function mono() {
  return `${photo(0, true)}<span class="cv-mono-wash"></span>
    <span class="cv-mono-index cv-micro">Menswear<br>Collection 01</span>
    <span class="cv-mono-word">MONO</span>
    <span class="cv-mono-caption">The outerwear edit</span>`;
}

function forma() {
  return `${photo(1)}<span class="cv-forma-caption">Practice for architecture</span>
    <b class="cv-forma-word">Forma<span>®</span></b>
    <span class="cv-forma-key">Selected structures</span>`;
}

function habitat() {
  return `${photo(2)}<span class="cv-habitat-sheet">
    <span class="cv-habitat-word">Habitat<span>.</span></span>
    <span class="cv-habitat-text">Homes with<br><i>character.</i></span>
    <span class="cv-habitat-rule">Property collection</span>
    </span>`;
}

function orbit() {
  const values = [32, 52, 42, 65, 49, 78, 61, 87, 70, 98, 79, 89];
  return `<span class="cv-orbit-word"><i></i> Orbit</span>
    <span class="cv-orbit-sheet">
      <span class="cv-orbit-line"><strong>Sales activity</strong><span>Overview</span></span>
      <span class="cv-orbit-chart">${bars(values)}</span>
      <span class="cv-orbit-axis"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span></span>
    </span>`;
}

function relay() {
  const wire = svg('0 0 600 360', '<g fill="none" stroke="#808a74" stroke-width="2"><path d="M92 215H275Q287 215 287 203V155Q287 143 300 143H492"/><path d="M92 215H275Q287 215 287 227V272Q287 284 300 284H492"/></g><g fill="#c3fa83"><circle cx="287" cy="215" r="5"/><circle cx="388" cy="143" r="4"/><circle cx="388" cy="284" r="4"/></g>');
  return `<b class="cv-relay-word">Relay<span><svg width="1em" height="1em" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 19 19 5M5 5h14v14"/></svg></span></b>${wire}
    <span class="cv-node cv-node-a"><b>↯</b>Order received</span>
    <span class="cv-node cv-node-b"><b>▦</b>Update stock</span>
    <span class="cv-node cv-node-c"><b>≡</b>Create invoice</span>`;
}

function solace() {
  return `${photo(3)}<span class="cv-solace-shade"></span><span class="cv-solace-word">Solace</span>
    <span class="cv-solace-caption">Wellness studio</span>`;
}

function ledger() {
  const graph = svg('0 0 360 106', '<g fill="none" stroke="currentColor" opacity=".22"><path d="M0 18H360M0 52H360M0 86H360"/></g><path d="M0 76 25 72 45 78 64 61 89 67 115 47 143 54 173 39 195 42 222 18 244 31 269 18 289 28 308 19 335 22 360 6" stroke="currentColor" stroke-width="3" fill="none"/>');
  return `<span class="cv-ledger-name">Ledger<span>®</span></span>
    <span class="cv-ledger-sheet"><span class="cv-ledger-line"><b>Cash flow</b><span>Monthly</span></span>
    ${graph}<span class="cv-ledger-axis">Jan<span>Jun</span></span></span>`;
}

function tablehouse() {
  return `<span class="cv-th-title">Tablehouse</span>
    <span class="cv-th-floor"><span class="cv-th-plan-label">Dining room</span>
    ${['01','02','03','04'].map(n => cell(n, 'cv-th-table')).join('')}</span>
    <span class="cv-th-slip"><strong>Kitchen ticket</strong><small>Table 02</small><i></i>1 × Rigatoni<br>2 × Burrata</span>`;
}

function aether() {
  return `${photo(4)}<span class="cv-aether-word">Æther</span><span class="cv-aether-caption">Objects for the senses</span>`;
}

function dispatch() {
  const map = svg('0 0 600 360', `<g fill="none" stroke="#b5b7a6" stroke-width="1.8">
    <path d="M-30 23L620 349M-30 74L565 370M-30 130L440 365M-20 185L347 370M53 -20L630 269M158 -20L630 216M263 -20L630 164M368 -20L630 110M473 -20L630 58"/>
    <path d="M-115 370L245 -30M-25 370L335 -30M65 370L425 -30M155 370L515 -30M245 370L605 -30M335 370L695 -30M425 370L785 -30"/>
    </g><path d="M90 265L168 177 226 207 286 141 375 185 441 112 511 147" fill="none" stroke="#ee5229" stroke-width="6" stroke-linejoin="round"/>
    <g fill="#193c36" stroke="#f4f5e9" stroke-width="3"><circle cx="90" cy="265" r="10"/><circle cx="511" cy="147" r="10"/></g>`);
  return `${map}<span class="cv-dispatch-name">Dispatch<span><svg width="1em" height="1em" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 19 19 5M5 5h14v14"/></svg></span></span><span class="cv-dispatch-tag">Route overview</span>`;
}

function meridian() {
  return `${photo(5)}<span class="cv-meridian-pane"><span class="cv-meridian-mark">M<span>╱</span></span>
    <span class="cv-meridian-word">Meridian</span>
    <span class="cv-meridian-caption">Strategy &amp; advisory</span></span>`;
}

function sync() {
  return `<span class="cv-sync-name">Sync<span>●</span></span>
    <span class="cv-sync-board">${[['Inbox','Inquiry received','S'],['In progress','Follow-up','F'],['Qualified','Proposal','P']].map(([label,action,letter]) => `
    <span class="cv-sync-col"><b>${label}</b><span class="cv-sync-record"><i>${letter}</i><strong>${action}</strong></span></span>`).join('')}</span>`;
}

const plates = [mono, forma, habitat, orbit, relay, solace, ledger, tablehouse, aether, dispatch, meridian, sync];

export function cover(id) {
  const plate = plates[Number(id) - 1];
  if (!plate) throw new RangeError(`Unknown project cover: ${id}`);
  return `<span class="cv cv-${plate.name}" aria-hidden="true">${plate()}</span>`;
}
