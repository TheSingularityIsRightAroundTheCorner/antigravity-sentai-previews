import {openBrowser} from './browser.mjs';
import {mkdtemp,readFile,writeFile,rm,rename,copyFile} from 'node:fs/promises';
import {once} from 'node:events';
import {join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {spawnSync} from 'node:child_process';

const root=fileURLToPath(new URL('./',import.meta.url));
const [slug,format,mode='film']=process.argv.slice(2);
if(!/^ep(?:[1-9]|1[0-2])_[a-z_]+$/.test(slug)||!['wide','portrait'].includes(format))throw Error('Supply episode folder and format');
const dir=join(root,slug),P=format==='portrait',ep=JSON.parse(await readFile(join(dir,'episode.json'),'utf8'));
const work=await mkdtemp(join(dir,'.render-')),browser=openBrowser(join(work,'chrome'));
const file=i=>join(work,String(i).padStart(4,'0')+'.png');
function ff(...args){
  const result=spawnSync('ffmpeg',['-v','error','-y',...args],{stdio:'inherit'});
  if(result.status!==0)throw Error('Encoding failed');
}
try{
  const {targetId}=await browser.command('Target.createTarget',{url:'about:blank'});
  const {sessionId}=await browser.command('Target.attachToTarget',{targetId,flatten:true});
  const cmd=(method,params)=>browser.command(method,params,sessionId);
  async function evaluate(expression){
    const out=await cmd('Runtime.evaluate',{expression,returnByValue:true});
    if(out.exceptionDetails)throw Error(out.exceptionDetails.exception?.description||out.exceptionDetails.text);
    return out.result.value;
  }
  await cmd('Page.enable');
  await cmd('Page.addScriptToEvaluateOnNewDocument',{source:'window.edit='+JSON.stringify(ep)});
  await cmd('Page.navigate',{url:pathToFileURL(join(root,'index.html'))+'?export&episode='+slug+(P?'&portrait':'')});
  let count;
  for(let n=0;n<120&&!count;n++){
    const state=await evaluate('[window.frameCount,window.loadError]');
    if(state[1])throw Error(state[1]);count=state[0];
    if(!count)await new Promise(r=>setTimeout(r,100));
  }
  if(!count)throw Error('Stage failed to load');
  let offset=0,fixStart,fixLength;
  const samples=ep.cuts.map(([beat,length],i)=>{
    if(beat==='fix'){fixStart=offset;fixLength=length;}
    const f=offset+ep.samples[i];offset+=length;return f;
  });
  samples.push(count-ep.cuts.at(-1)[1]+ep.samples.at(-1));
  // Optional extra samples cover inserts and quick reports within one beat.
  samples.push(...(ep.inserts||[]));samples.sort((a,b)=>a-b);
  const grid='3x'+Math.ceil(samples.length/3);
  const frames=mode==='proof'?samples:Array.from({length:count},(_,i)=>i);
  // A closing shutter returns the action to the opening pose at the loop seam.
  await evaluate(`window.gifFrame=(q,remaining)=>{
    const c=document.querySelector('#screen'),ctx=c.getContext('2d');
    if(q===0){window.first=document.createElement('canvas');first.width=c.width;first.height=c.height;first.getContext('2d').drawImage(c,0,0);}
    if(remaining<8){
      const u=1-remaining/8;
      for(let x=0;x<c.width;x+=40){
        const width=Math.ceil(40*u);
        ctx.drawImage(first,x,0,width,c.height,x,0,width,c.height);
      }
    }
    return c.toDataURL().split(',')[1];
  }`);
  for(const [index,f] of frames.entries()){
    const image=await evaluate('renderFrame('+f+')');
    await writeFile(file(index),Buffer.from(image,'base64'));
    if(!P&&mode==='film'&&f>=fixStart&&f<fixStart+fixLength){
      const q=f-fixStart;
      const data=await evaluate('renderFrame('+f+',true);gifFrame('+q+','+(fixLength-q-1)+')');
      await writeFile(join(work,'g'+String(q).padStart(4,'0')+'.png'),Buffer.from(data,'base64'));
    }
  }
  const bounds=await evaluate('[captionBottom,captionRight]');
  if(P&&(!bounds[0]||bounds[0]>460||bounds[1]>306))throw Error('Unsafe captions: '+bounds);
  const input=['-framerate','20','-i',join(work,'%04d.png')];
  if(mode==='proof'){
    ff(...input,'-vf',P?'scale=240:426,tile='+grid:'scale=384:216,tile='+grid,'-frames:v','1',join(dir,'proof_'+format+'.png'));
  }else{
    const output=slug+'_'+format+'.mp4';
    ff(...input,'-i',join(dir,'mix_temp.wav'),'-map','0:v','-map','1:a','-vf','scale=iw*2:ih*2:flags=neighbor',
       '-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-c:a','aac','-b:a','224k','-movflags','+faststart',join(work,output));
    if(!P){
      for(const [i,f] of samples.entries())await copyFile(file(f),join(work,'s'+i+'.png'));
      ff('-i',join(work,'s%d.png'),'-vf','scale=400:225,tile='+grid+':padding=3:color=0x141924','-frames:v','1',join(dir,slug+'_contact.png'));
      ff('-i',file(ep.still),'-vf','scale=1280:720:flags=neighbor','-frames:v','1',join(dir,slug+'_still.png'));
      ff('-framerate','20','-i',join(work,'g%04d.png'),'-filter_complex',
        'scale=480:270:flags=lanczos,split[a][b];[a]palettegen=max_colors=224[p];[b][p]paletteuse=dither=bayer:bayer_scale=4',
        '-loop','0',join(dir,slug+'_star.gif'));
    }else await writeFile(join(dir,'caption_bounds.json'),JSON.stringify({bottom:bounds[0],right:bounds[1]})+'\n');
    await rename(join(work,output),join(dir,output));
  }
  console.log(slug,format,frames.length,bounds);
}finally{
  const closed=browser.child.exitCode===null&&browser.child.signalCode===null?once(browser.child,'exit'):Promise.resolve();
  await browser.command('Browser.close').catch(()=>{});await closed;
  // Chrome helpers can retain inherited pipes after the browser exits.
  for(const pipe of browser.child.stdio)pipe?.destroy();
  await rm(work,{recursive:true,force:true,maxRetries:4});
}
