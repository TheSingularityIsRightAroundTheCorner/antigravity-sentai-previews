window.buildEpisode=({scene,portrait:P,frame,hero})=>{
  racks(scene);
  const red=ranger(scene,'claude'),chef=player(scene,0x935232),ivory=0xfff0d3;
  for(const x of [-2.65,2.65]){
    box(scene,x,.46,-1.34,1.42,.92,.87,0x72828c);box(scene,x,.96,-1.34,1.51,.09,.95,ivory);
    drum(scene,x,1.23,-1.35,.36,.29,.45,0x9a4539);
    for(const s of [-1,1])box(scene,x+s*.38,1.31,-1.35,.18,.065,.09,navy);
    sign(scene,x,.71,-.89,1.07,.19,'SERVER / HOT');
  }
  const steam=Array.from({length:8},()=>oval(scene,0,0,0,.045,.105,.046,0xe7d5bc));
  const noodles=[0xf5bc52,0xcf7332,0xffda89,0xaf4c2a];
  function strand(g,points,r,color,lit=true){
    const curve=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));
    return mesh(g,new T.TubeGeometry(curve,48,r,5,false),mat(color,lit));
  }
  const nest=group(chef.body,0,1.42,0),knot=group(chef.body,0,1.25,.02);
  for(let i=0;i<19;i++){
    const pts=Array.from({length:32},(_,j)=>{
      const a=j*.38+i*2.31,r=.36+.085*Math.sin(a*3+i);
      return [r*Math.cos(a),.48*Math.sin(a*1.5+i)+.09*Math.cos(4*a),r*.76*Math.sin(a)];
    });
    strand(nest,pts,.029,noodles[i%4]);
  }
  for(const part of [...chef.legs.map(l=>l.hip),...chef.arms.map(a=>a.arm)]){
    for(let i=0;i<4;i++)strand(part,Array.from({length:19},(_,j)=>[.103*Math.cos(i*1.57+j*.41),-.044*j,.103*Math.sin(i*1.57+j*.41)]),.026,noodles[i]);
  }
  for(let i=0;i<9;i++)strand(knot,Array.from({length:50},(_,j)=>{
    const a=j*tau/49,r=.25+.012*i;
    return [r*(Math.sin(a)+2*Math.sin(2*a)),.57*r*(Math.cos(a)-2*Math.cos(2*a)),.43-.18*Math.sin(3*a)+.014*i];
  }),.034,noodles[i%4]);
  oval(chef.head,0,0,0,.207,.237,.21,0xaa6338);
  drum(chef.head,0,.28,0,.28,.24,.26,ivory);
  for(let i=-1;i<=1;i++)oval(chef.head,i*.16,.45,0,.19,.155,.23,ivory);
  facet(chef.body,[[-.17,1.55],[.17,1.55],[.32,.72],[-.32,.72]],.393,.018,ivory);
  sign(chef.body,0,1.22,.419,.37,.17,'GOTO','#78352c','#fff0d3');
  const fork=group(chef.body,.59,1.02,.16);
  box(fork,0,.09,0,.067,1.44,.065,0xd1dee2);
  box(fork,0,.79,0,.37,.065,.065,0xd1dee2);
  for(let i=-1;i<=1;i++)box(fork,i*.16,1,0,.045,.44,.055,0xd1dee2);
  const stack=group(scene,-.54,0,.26);
  box(stack,0,.38,0,.79,.76,.49,0x765039);
  const pages=Array.from({length:34},(_,i)=>{
    const o=box(stack,.033*Math.sin(i),.79+i*.047,0,.65,.043,.46,ivory);o.rotation.y=.13*Math.sin(i*3);return o;
  });
  const counts=[1,87,412].map(n=>sign(stack,0,.57,.26,.74,.24,'p. '+n));
  const hot=box(scene,0,0,0,1,1,1,0xfff443,false);
  const cord=strand(scene,[[0,0,0],[.3,-.11,.12],[.56,.12,0],[.79,-.08,.06],[1,0,0]],.024,0xffd83d,false);
  return ({beat:b,t,f,p})=>{
    red.hide();const a=b==='intro',bad=b==='trouble',fix=b==='fix',tag=b==='tag';
    const tug=tag?1:fix?ease(f,19,34):0,tie=tag?1:fix?ease(f,39,68):0;
    const x=a?(f<54?.64:-.81):.91;
    chef.root.position.set(x,0,0);chef.pose(t);chef.head.rotation.z=-.11-.26*tie;
    chef.arms[1].arm.rotation.z=.48;chef.body.rotation.z=fix?.12*Math.sin(t*19)*(1-tie):-.06*tie;
    nest.scale.set(1+.39*(tug-tie),1-.15*tie,1);nest.rotation.y=.15*Math.sin(t*3)+tie*tau;
    knot.visible=tie>0;knot.scale.setScalar(tie);knot.rotation.z=(1-tie)*tau;
    fork.rotation.z=-.13+(fix?2*tau*ease(f,35,68):0)+.36*tie;
    steam.forEach((o,i)=>{const u=(t*.68+i*.21)%1;o.position.set((i%2?1:-1)*2.65+.11*Math.sin(6*u+i),1.5+u,-1.35);o.scale.x=.06*(1-u);});
    stack.visible=bad;choose(counts,f<22?0:f<50?1:2);
    pages.forEach((o,i)=>o.visible=i<=33*ease(f,10,59));
    if(bad){red.pose(-1.38,.14,t,.64+.13*Math.sin(t*7));red.rig.head.rotation.x=.24*Math.sin(t*3);}
    const hx=lerp(-2,-.83,ease(f,0,16))-.45*tug;
    if(fix||tag)hero.pose(tag?-1.01:hx,.19,t,fix?.86:.18);
    hot.visible=fix&&f>=18&&tie<.51;cord.visible=bad||fix&&f<18;
    cord.position.set(-.87,1.25,.58);cord.scale.x=1.73;
    link(hot,[hx+.68,1.34,.59],[.86,1.26,.55],.041);
    frame(a?0:bad?-.14:0,1.35,P?4.32:6.12,a?-.12+.21*p:.035,.09);
    return c=>{
      if(a&&f>=54)badge(c,P?204:402,P?184:97,'GOTO 10','#ffcb59');
      if(a&&f>=54&&f<58)for(let i=0;i<12;i++)rect(c,i*39,97+(i*41)%163,94,3,'#ffe78d');
    };
  };
};
