// Deterministic Playwright frames → silent, 30 fps browser-compatible loops.
import {createRequire} from 'node:module';
import {mkdir,readFile,writeFile,readdir,mkdtemp,rm,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {projects} from '../public/works/registry.js';
import {motionProjects} from '../public/works/motion-config.js';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.TEST_URL||'http://127.0.0.1:8090';
const out=new URL('../public/works/previews/',import.meta.url);
await mkdir(out,{recursive:true});
const manifestPath=new URL('manifest.json',out);
let manifest={};try{manifest=JSON.parse(await readFile(manifestPath,'utf8'));}catch{}
async function sourceFingerprint(project){
 const hash=createHash('sha256');
 const common=['experience.js','experience.css','choreography.js','motion-config.js','registry.js','gallery.css','overlay.css'];
 const demoFiles=(await readdir(new URL('../public/works/demos/',import.meta.url))).filter(f=>/\.(js|css)$/.test(f));
 for(const name of [...common,...demoFiles.map(f=>'demos/'+f)])hash.update(await readFile(new URL('../public/works/'+name,import.meta.url)));
 // Image contents, not timestamps, invalidate cached recordings.
 for(const dir of ['media','art'])for(const name of (await readdir(new URL('../public/works/'+dir+'/',import.meta.url))).sort())hash.update(await readFile(new URL('../public/works/'+dir+'/'+name,import.meta.url)));
 hash.update(await readFile(new URL('../public/works/demos/meridian-architecture.webp',import.meta.url)));
 hash.update(await readFile(new URL(import.meta.url)));hash.update(project.id);
 return hash.digest('hex');
}
const selected=process.argv.find(a=>a.startsWith('--project='))?.split('=')[1];
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
try{
for(const project of projects.filter(p=>motionProjects[p.id].strategy==='video'&&(!selected||[p.id,p.slug].includes(selected)))){
 const config=motionProjects[project.id];
 const sourceHash=await sourceFingerprint(project);
 if(!process.argv.includes('--force')&&manifest[project.id]?.sourceHash===sourceHash){console.log('Unchanged:',project.slug);continue;}
 const frames=await mkdtemp(tmpdir()+'/work-preview-');
 const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});
 try{
 await page.goto(base+'/works',{waitUntil:'networkidle'});
 await page.evaluate(async id=>{
   const {projects}=await import('/works/registry.js');
   const {mountExperience}=await import('/works/experience.js');
   const {createChoreography}=await import('/works/choreography.js');
   document.body.innerHTML='<main class="demo wx-demo" id="capture"></main>';
   const css=document.createElement('link');css.rel='stylesheet';css.href='/works/experience.css';document.head.append(css);
   const root=document.querySelector('#capture'),project=projects.find(p=>p.id===id);
   let controller;
   controller=await mountExperience(root,{project,state:{},announce:()=>{},setMode:m=>controller.setMode(m)});
   window.captureTimeline=createChoreography({root,project,setMode:m=>controller.setMode(m),reset:()=>controller.reset(),interactions:true});
   window.captureTimeline.pause();window.captureTimeline.seek(0);
   await document.fonts.ready;
   await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));
 },project.id);
 await page.addStyleTag({content:'html,body{margin:0!important;padding:0!important;width:1440px!important;height:900px!important;overflow:hidden!important}#capture{height:900px!important;width:1440px!important;max-width:none!important;overflow:auto!important;scrollbar-width:none;container-type:inline-size}#capture::-webkit-scrollbar{display:none}*{caret-color:transparent!important}'});
 // Seek real interfaces through their shared presentation timeline. Raw frames stay in /tmp.
 for(let frame=0;frame<config.duration*30;frame++){
   await page.evaluate(t=>{window.captureTimeline.seek(t);for(const animation of document.getAnimations()){if(animation.effect?.target?.id==='capture')animation.finish();}},frame*1000/30);
   await page.screenshot({path:frames+'/'+String(frame).padStart(5,'0')+'.jpg',type:'jpeg',quality:85});
 }
 const stem=new URL(project.slug,out).pathname;
 const input=['-y','-loglevel','error','-framerate','30','-i',frames+'/%05d.jpg','-an','-vf','scale=960:600','-r','30'];
 execFileSync('ffmpeg',[...input,'-c:v','libvpx-vp9','-crf','36','-b:v','0','-threads','2',stem+'.webm']);
 execFileSync('ffmpeg',[...input,'-c:v','libx264','-crf','25','-pix_fmt','yuv420p','-movflags','+faststart',stem+'.mp4']);
 execFileSync('ffmpeg',['-y','-loglevel','error','-i',frames+'/00000.jpg','-vf','scale=960:600','-frames:v','1',stem+'.webp']);
 const formats={};
 for(const ext of ['webm','mp4']){
  const probe=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-show_format','-of','json',stem+'.'+ext],{encoding:'utf8'}));
  const stream=probe.streams.find(s=>s.codec_type==='video');
  if(stream.width!==960||stream.height!==600||probe.streams.some(s=>s.codec_type==='audio')||Math.abs(+probe.format.duration-config.duration)>.2)throw Error('Invalid recording '+project.slug);
  formats[ext]={src:'/works/previews/'+project.slug+'.'+ext,bytes:(await stat(stem+'.'+ext)).size,codec:stream.codec_name};
 }
 manifest[project.id]={slug:project.slug,sourceHash,duration:config.duration,width:960,height:600,fps:30,poster:'/works/previews/'+project.slug+'.webp',...formats};
 await writeFile(manifestPath,JSON.stringify(manifest,null,2)+'\n');
 console.log(project.slug,config.duration+'s',formats);
 }finally{await page.close();await rm(frames,{recursive:true,force:true});}
}
}finally{await browser.close();}
