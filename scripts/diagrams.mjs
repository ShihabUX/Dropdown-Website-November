// Each path corresponds to the adjacent process step. Labels stay in the HTML.
const drawings = {
  'web-development': [
    'M14 15h42v78H14z M20 27h30v24H20z M20 61h25m-25 7h18m-18 7h30',
    'M90 20h104v66H90z M90 30h104 M97 38h40v40H97z M147 40h36m-36 9h30m-30 9h22',
    'M234 17h68v74h-68z M244 31h28m-28 11h47m-47 10h32 M260 76l3-10 21-21 7 7-21 21z'
  ],
  'shopify-development': [
    'M15 32l23-13q9 17 20 0l23 13-10 19-9-5v42H34V46l-9 5z',
    'M116 22h11l10 44h43l9-31h-59 M150 81a5 5 0 1 1-10 0a5 5 0 1 1 10 0M181 81a5 5 0 1 1-10 0a5 5 0 1 1 10 0',
    'M228 30h80v48h-80z M228 43h80 M242 64h20m16-4 6 6 11-12'
  ],
  'ecommerce-development': [
    'M18 44v42h60V44M12 42l10-20h52l10 20z M32 86V58h16v28',
    'M121 44h18l43-24v64l-43-24h-18z M139 44v16l7 24h-11l-7-24',
    'M230 22h46v48h-46z M276 42h16l14 16v12h-30 M240 78a7 7 0 1 0 14 0a7 7 0 1 0-14 0M281 78a7 7 0 1 0 14 0a7 7 0 1 0-14 0'
  ],
  'performance-marketing': [
    'M48 18a36 36 0 1 0 .1 0 M48 32a22 22 0 1 0 .1 0 M48 54l37-37m-18 1h18v18',
    'M118 20h74v28h-74z M118 60h74v28h-74z M126 34h54m-54 39h32',
    'M237 20v64h70 M244 68l19-22 16 9 21-29m-15 0h15v15'
  ],
  branding: [
    'M12 81l36-61 36 61z M48 34a23 23 0 1 0 .1 0',
    'M120 28l33-14 34 14v51l-34 14-33-14z M120 28l33 14 34-14m-34 14v51 M128 67l8-14 8 20z',
    'M227 23h82v62h-82z M227 35h82 M237 71l13-23 13 23z M271 49h27m-27 9h21m-21 9h12'
  ],
  'business-software': [
    'M19 16h58v76l-10-6-10 6-9-6-9 6-10-6-10 6z M29 34h37M29 46h21m-21 14h37m-17 12h17',
    'M119 55h36v34h-36z M155 55h36v34h-36z M137 21h36v34h-36z M153 21v13m-18 21v13m38-13v13',
    'M230 17h76v74h-76z M241 77V54h11v23zm20 0V31h11v46zm20 0V42h11v35z'
  ],
  'ai-automation': [
    'M13 31h70v47H13z M13 31l35 26 35-26',
    'M111 55h24V25h44m-44 30v28h44m-12-70 12 12-12 12m0 34 12 12-12 12',
    'M269 18a36 36 0 1 0 .1 0 M251 55l12 12 24-24'
  ],
  'ai-product-photography': [
    'M18 16h60v76H18z M38 41h20v37H38z M42 31h12v10H42z',
    'M119 16h72v76h-72z M165 54h16m-16 9h16m-16 9h10 M129 28h27v52h-27z M135 68l7-24 8 24z',
    'M222 27h90v54h-90z M234 41h35m-35 10h25m-25 14h16 M280 44h18v25h-18z M284 37h10v7'
  ],
  'agency-partnership': [
    'M18 20h60v68H18z M28 38l5 5 8-11m5 7h20M28 59l5 5 8-11m5 7h20',
    'M138 34l-21 20 21 20m35-40 21 20-21 20m-10-52-17 64',
    'M230 54h70m-19-19 19 19-19 19 M236 32V20h70v12m0 44v12h-70V76'
  ]
};
export function diagram(slug){
  return `<svg class="process-art" viewBox="0 0 320 108" fill="none" stroke="currentColor" stroke-linejoin="round" aria-hidden="true">${drawings[slug].map(d=>`<path d="${d}"/>`).join('')}</svg>`;
}
