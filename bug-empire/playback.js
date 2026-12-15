(async()=>{
  const query=new URLSearchParams(location.search),slug=query.get('episode')||'ep1_merge_conflict';
  if(!/^ep(?:[1-9]|1[0-2])_[a-z_]+$/.test(slug))throw Error('Unknown episode');
  const ep=window.edit||await (await fetch(slug+'/episode.json')).json();
  window.castScenes={};
  for(const id of [...(ep.cameos||[]),slug]){
    if(!/^ep(?:[1-9]|1[0-2])_[a-z_]+$/.test(id))throw Error('Unknown cast scene');
    const script=document.createElement('script');script.src=id+'/scene.js';
    await new Promise((resolve,reject)=>{script.onload=resolve;script.onerror=reject;document.head.append(script);});
    castScenes[id]=window.buildEpisode;
  }
  const P=query.has('portrait'),canvas=document.querySelector('#screen');
  canvas.width=P?360:640;canvas.height=P?640:360;
  const c=canvas.getContext('2d'),render=studio(canvas,ep,P);
  let length=0;
  const cuts=ep.cuts.map(([beat,count])=>{const start=length;length+=count;return {beat,count,start};});
  window.captionBottom=window.captionRight=0;
  window.renderFrame=(frame,gif=false)=>{
    const cut=cuts.findLast(cue=>cue.start<=frame),f=frame-cut.start;
    const state={beat:cut.beat,p:f/(cut.count-1),f,t:frame/20};
    const shot=cut.beat==='end'?{}:render(state);
    if(shot.image)c.drawImage(shot.image,0,0);
    c.save();drawCards(c,ep,state,P,shot.overlay,gif);c.restore();
    return canvas.toDataURL().split(',')[1];
  };
  renderFrame(0);window.frameCount=length;
  if(!query.has('export')){
    const start=performance.now();let last=0;
    function step(now){const f=Math.floor((now-start)/50)%length;if(f!==last)renderFrame(f);last=f;requestAnimationFrame(step);}
    requestAnimationFrame(step);
  }
})().catch(error=>window.loadError=String(error.stack||error));
