export const motionProjects = {
  '01': {strategy:'video',duration:14,background:'#d9d2c4',modes:['Storefront','Product detail','Shopping cart'],action:'[data-act="add"]'},
  '02': {strategy:'video',duration:15,background:'#d5d6d0',modes:['Website','Projects','Services']},
  '03': {strategy:'video',duration:14,background:'#d5dccc',modes:['Properties','Property detail','Booking']},
  '04': {strategy:'live',duration:10,background:'#dde4ef',modes:['Overview','Orders','Analytics']},
  '05': {strategy:'live',duration:10,background:'#24332b',modes:['Workflow','Execution logs','Invoice'],action:'[data-run] button'},
  '06': {strategy:'video',duration:12,background:'#e6e1ce',modes:['Website','Services','Calendar']},
  '07': {strategy:'live',duration:10,background:'#dce8e0',modes:['Overview','Expenses','Reports']},
  '08': {strategy:'live',duration:10,background:'#e9dac4',modes:['POS','Kitchen','Sales']},
  '09': {strategy:'video',duration:12,background:'#c8b2a0',modes:['Packaging','Campaigns','Digital applications']},
  '10': {strategy:'live',duration:10,background:'#223f40',modes:['Shipments','Tracking','Analytics']},
  '11': {strategy:'video',duration:14,background:'#ded2c0',modes:['Website','Services','Inquiry']},
  '12': {strategy:'live',duration:10,background:'#e2ddef',modes:['Pipeline','Inbox','Automation']}
};
export const websiteIds = ['01','02','03','06','11'];
export function presentationModes(project) {
  if(websiteIds.includes(project.id)) return ['Preview','Laptop','Mobile','Explore','Performance','SEO'];
  if(project.id==='09') return ['Preview','Packaging','Campaigns','Digital applications','Identity','Explore'];
  return ['Preview','Explore',...project.experience_modes.slice(0,4)];
}
