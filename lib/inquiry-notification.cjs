// Server-only adapter boundary. Supply a verified transport before enabling it.
const escape = text => String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function notification(data,now=new Date()) {
  const subject = 'New Project Inquiry — '+(data.business || data.name)+' | '+data.service;
  if (/[\r\n]/.test(subject+data.email) || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(data.email)) throw Error('Invalid message header');
  const rows = [
    ['Received (Bangladesh)',now.toLocaleString('en-GB',{timeZone:'Asia/Dhaka'})],
    ['Name',data.name],['Email',data.email],['Phone',data.phone],['Business',data.business],
    ['Service',data.service],['Project',data.project],['Brief',data.goal],
    ['Source',data.source],['Campaign',data.campaign]
  ].filter(([,value])=>value);
  return {
    to:'hello.dropdowndigital@gmail.com',replyTo:data.email,subject,
    text:rows.map(([name,value])=>name+': '+value).join('\n\n'),
    html:'<div style="background:#141414;color:#f7f7f7;font:16px/1.5 Arial;padding:28px"><h1 style="color:#b6f34a">Dropdown Digital</h1>'+
      rows.map(([name,value])=>'<p><strong>'+name+'</strong><br>'+escape(value).replaceAll('\n','<br>')+'</p>').join('')+'</div>'
  };
}
async function notify(data,transport) {
  const result = await transport(notification(data),data.submissionId);
  if(result?.accepted!==true) throw Error('Delivery not confirmed');
}
module.exports={notification,notify};
