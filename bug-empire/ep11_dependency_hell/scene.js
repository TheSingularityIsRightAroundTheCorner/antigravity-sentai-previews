window.buildEpisode=({scene,portrait:P,frame,hero})=>{
  floor(scene,0x656270);
  box(scene,0,2,-2.65,19,5,.28,0x776755);
  for(let i=0;i<16;i++)box(scene,0,.14+i*.23,-2.46,4.91,.20,.12,0x485664);
  for(const s of [-1,1]){
    box(scene,s*2.52,1.86,-2.29,.16,3.72,.16,navy);
    drum(scene,s*2.11,.49,-1.72,.09,.09,.98,gold);
    for(const y of [.53,.78])drum(scene,s*2.11,y,-1.72,.093,.093,.12,navy);
  }
  sign(scene,-2.56,3.31,-2.19,2.01,.34,'RECEIVING  /  03');
  const gpt=ranger(scene,'gpt'),courier=player(scene,0xab774b);
  oval(courier.head,0,0,0,.18,.22,.18,0x52453f);
  oval(courier.head,0,.15,0,.215,.119,.20,navy);
  box(courier.head,0,.12,.17,.39,.032,.27,navy);
  for(const {hip,knee} of courier.legs)for(const o of [...hip.children,...knee.children])if(o.isMesh)o.material=mat(navy);
  const labels=['left-pad','core@1','needs core@2','core@2','needs core@1','app@latest'];
  const boxes=labels.map((v,i)=>{
    const g=group(scene),w=i?1.03+(i%3)*.13:.48,h=i?.39:.24,d=i?.66:.38;
    box(g,0,0,0,w,h,d,i%2?0xc18853:0xd7a468);
    box(g,0,0,0,.14,h+.008,d+.012,0xe4bd87);
    sign(g,0,0,d/2+.014,w*.91,h*.56,v,'#291d1b',i?'#ffe4b5':'#fff3d4');
    return g;
  });
  const rubble=[[0,0],[-.77,.22],[.66,.21],[1.50,.31],[-.21,.56],[.69,.69]];
  return ({beat:b,f,t})=>{
    gpt.hide();
    const a=b==='intro',close=b==='trouble',fix=b==='fix',tag=b==='tag',last=tag&&f>=29;
    const start=tag?1:fix?ease(f,44,52):0,base=fix||tag?.62:.43;
    const wobble=.115*Math.sin(4*t);
    courier.pose(t,.19*Math.sin(t*7));courier.root.visible=!tag&&(!fix||f<55);
    courier.root.position.set(base-.22,0,-.22);courier.body.rotation.z=wobble*.61;
    courier.arms.forEach(({arm,elbow},i)=>{arm.rotation.z=(i?1:-1)*.49;elbow.rotation.x=-1.48;});
    boxes.forEach((o,i)=>{
      const q=tag?1:fix?ease(f,47+i,65+i):0;
      const talking=a&&(i===4&&f>=44&&f<66||i===2&&f>=68&&f<89);
      const shake=talking?.041*Math.sin(t*35):0;
      if(!i){
        const fly=tag?1:fix?ease(f,44,74):0;
        o.position.set(base+.04+.33*fly+.97*Math.sin(fly*Math.PI),1.02+.93*Math.sin(Math.PI*fly),.74);
        o.rotation.z=(close||tag&&!last?.13*Math.sin(9*t):0)-fly*tau;
        o.scale.setScalar(1+.14*start);return;
      }
      const [x,y]=rubble[i],height=1.14+(i-.5)*.39;
      o.position.set(base+lerp(wobble*i*.45+shake,x,q),lerp(height,y,q*q),.59+.15*q);
      o.rotation.z=lerp(-wobble+shake,(i%2?1:-1)*tau+[0,.04,-.02,.26,-.13,.08][i],q);
      o.scale.setScalar(talking?1.09:1);
    });
    if(fix)hero.pose(-1.18,.17,t,.66*(1-start));
    if(last)gpt.pose(-1.09,.27,t,.27);
    if(close||tag&&!last)frame(base+(tag?.36:0),1.04,P?1.43:2.42,.06,.022,.74);
    else frame(a&&!P?-.62:fix||last?.33:.08,last?1.14:1.54,P?4.85:7.26,-.045,.088);
    return c=>{
      if(a&&f>=87){
        const x=P?13:152,y=P?106:12;
        rect(c,x,y,P?292:394,29,'#ad2637');
        text(c,'ERESOLVE unable to resolve dependency tree',x+7,y+20,15,paper,mono,800,P?277:380);
      }
    };
  };
};
