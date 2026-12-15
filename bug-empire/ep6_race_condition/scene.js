window.buildEpisode=({scene,portrait:P,frame,hero})=>{
  arena(scene);
  const twins=[0,1].map(i=>racer(scene,i)),lock=dispenser(scene);
  for(let i=-10;i<10;i++)for(let j=0;j<2;j++)box(scene,i*.21,.014,j*.18,.21,.012,.18,(i+j)%2?cream:navy);
  const board=group(scene,0,2.57,-.85);
  box(board,0,0,0,3.62,.65,.16,navy);
  for(const x of [-1.73,1.73])box(board,x,-1.38,-.08,.065,2.73,.09,navy);
  const scores=['____','YREELDLOW','RED','YELLOW'].map((v,i)=>sign(board,0,0,.09,3.46,.49,'WINNER: '+v,['#fff2cf','#ff7356','#ff6776','#ffdf56'][i]));
  const watch=group(scene);wheel(watch,0,0,0,.26,.09,navy);wheel(watch,0,0,.06,.207,.034,cream);
  box(watch,0,.28,0,.091,.088,.08,gold);
  const needle=group(watch);box(needle,0,.08,.09,.017,.17,.01,0xde303e);
  return ({beat:b,f,p,t})=>{
    const a=b==='intro',bad=b==='trouble',fix=b==='fix',tag=b==='tag',good=fix||tag;
    const sit=tag?ease(f,1,13):0;
    choose(scores,tag?3:fix?f<31?1:f<56?2:3:bad&&f>=17?1:0);
    lock.visible=good;lock.position.set(.37,tag?0:4*(1-ease(f,10,18)),.26);
    board.position.x=good?.34:0;
    watch.visible=!good;watch.position.set(0,1.56,.54);needle.rotation.z=-t*5;
    twins.forEach((r,i)=>{
      const s=i?1:-1,hold=tag||fix&&f>=(i?45:29);
      const stride=good?0:Math.sin(t*15+i*3);
      r.act(t,stride,!good&&Math.floor(t*4)%2,sit,hold);
      r.root.position.set(good?.37+s*.84:s*(.68+.18*Math.sin(t*8)),0,a?lerp(-1.65,-.32,p):bad?lerp(-.32,.47,ease(f,0,13)):.16);
      r.root.rotation.y=-s*(tag?.82:.11);
      r.ticket.rotation.y=0;
      if(tag){
        r.chair.visible=true;
        r.body.position.y=-.425*(1-Math.cos(sit*Math.PI/2));
        r.ticket.parent.getWorldQuaternion(r.ticket.quaternion).invert();
        r.ticket.rotation.z=-s*.09;
        r.arms[i].arm.rotation.x=-.28-.71*sit;
        r.arms[i].elbow.rotation.x=-.14;
      }
      if(!good){r.arms[1-i].arm.rotation.z=-s*(bad?2.36:1.26);r.body.rotation.z=s*.13*Math.sin(t*8);}
      if(tag)r.head.rotation.z=s*.21;
    });
    if(good)hero.pose(-1.58,.08,t,fix?.91:.19);
    if(tag&&f<42)frame(.37,1.02,P?3.34:4.82,.03,.19);
    else frame(a&&!P?-1.05:good?-.12:0,1.47,good?(P?4.68:6.7):(P?4.16:6.45),.045*Math.sin(t),.095);
  };
};
