window.buildEpisode=({scene,portrait:P,frame,hero})=>{
  floor(scene,0x434350);scene.background=new T.Color(0x292440);
  const blue=ranger(scene,'gemini'),red=ranger(scene,'claude'),team=[red,hero,blue];
  for(let i=-3;i<=3;i++){
    box(scene,i*1.69,1.87,-2.81,1.65,3.74,.13,0x35374c);
    box(scene,i*1.69,2.21,-2.71,1.45,1.54,.06,0x151b36);
    for(let j=0;j<4;j++)box(scene,i*1.69,1.53+.17*j,-2.65,1.44,.025,.03,0x565779);
    box(scene,i*1.69,.52,-2.08,1.63,1.04,.62,0x55516a);
  }
  const z=player(scene,0x9aaa91,0x708078);
  oval(z.head,0,0,0,.18,.24,.175,0x94a685);
  drum(z.body,0,1.12,0,.32,.39,.93,0xc5ddcf,9).scale.z=.78;
  for(let i=0;i<12;i++)box(z.body,(i%3-1)*.135,1.43-Math.floor(i/3)*.2,.286,.028,.033,.01,0x769c96);
  const pole=group(z.root,.65,0,0);
  drum(pole,0,1.12,0,.023,.023,2.14,0xb0bdcc);box(pole,0,2.19,0,.51,.038,.04,cream);
  box(pole,-.15,1.95,0,.19,.36,.11,0xb9dade);box(pole,-.15,1.86,.061,.17,.13,.01,0x63afc5);
  bar(pole,[-.15,1.76,0],[-.19,.89,.14],.015,cream);bar(pole,[-.19,.89,.14],[-.34,1.14,.2],.015,cream);
  box(pole,0,.13,0,.46,.046,.06,cream);for(const x of [-.19,.19])wheel(pole,x,.069,0,.066,.052,navy);
  const tag=group(scene);sign(tag,0,0,0,.64,.18,'PID 4127','#192338','#fff0c4');
  bar(tag,[-.31,0,0],[-.4,.085,-.11],.012,cream);
  const clock=group(scene,-.93,1.82,-.78);
  box(clock,0,0,0,1.63,1.19,.22,0x19202e);sign(clock,0,.34,.13,1.46,.33,'11:59 PM','#ffce8d');
  const status=['AWAITING PARENT','CLOCKED OUT'].map((v,i)=>sign(clock,0,-.32,.13,1.54,.22,v,i?'#89ffbd':'#ff7469'));
  const led=wheel(clock,0,0,.14,.094,.045,gold);
  const door=group(scene,1.23,0,-.66),boss=group(door),black=0x0b0b17;
  box(door,0,1.71,-.39,1.83,3.42,.08,0xffcb82,false);
  facet(boss,[[-.33,2.42],[.33,2.42],[.53,0],[-.53,0]],0,.12,black,false);
  oval(boss,0,2.63,0,.225,.32,.21,black);
  bar(boss,[.58,0,0],[.58,3.04,0],.044,black,false);
  facet(boss,[[.61,3.05],[.19,3.11],[-.25,3.02],[-.59,2.82],[-.18,2.94],[.58,2.9]],0,.03,black,false);
  const form=group(door,0,1.42,.42);
  box(form,0,0,0,1.16,.76,.04,cream);sign(form,0,.22,.026,1,.16,'EXIT / 4127','#253244','#ffedcc');
  const stamp=sign(form,0,-.06,.03,1.09,.34,'REAPED','#bb2636','#ffedcc');stamp.rotation.z=.13;
  const press=box(door,0,0,.52,.81,.18,.18,0x883442);
  const beam=box(scene,-.18,1.32,.62,1.41,.046,.04,0x60ecff,false),claw=group(scene);
  for(let i=-1;i<=1;i++)bar(claw,[-.34,.15*i,0],[.34,.17*i+.24,0],.039,0xff8165,false);
  return ({beat:b,t,f})=>{
    team.forEach(r=>r.hide());
    const a=b==='intro',bad=b==='trouble',fix=b==='fix',end=b==='tag',chorus=end&&f>=51;
    const gone=end&&f>=24,u=end?ease(f,24,46):0;
    door.visible=fix&&f>=35;boss.scale.y=ease(f,34,42);form.visible=f>=46;stamp.visible=f>=57;
    press.visible=f>=51&&f<=63;press.position.y=1.49+Math.abs(f-57)*.16;
    clock.visible=a||end&&!chorus;choose(status,end?1:0);led.material=mat(end?0x68ff9e:0xff3236,false);
    z.root.visible=!gone&&(!fix||f<35);z.root.position.x=a?lerp(.99,.29,ease(f,0,65)):fix?1.27:.69;
    z.pose(t,a?.36*Math.sin(t*5):0);z.head.rotation.z=end?.17:-.33;z.head.rotation.x=end?-.12:.32;
    z.arms[1].arm.rotation.z=.39;z.arms[1].elbow.rotation.x=-.91;
    tag.visible=z.root.visible||end&&!chorus;
    tag.position.set(z.root.position.x+.47+.26*Math.sin(7*u),gone?lerp(.19,.12,u)+.69*Math.sin(Math.PI*Math.sqrt(u)):.19,.38);tag.rotation.z=gone?.55*Math.sin(9*u):-.12;
    beam.visible=bad&&f>=23&&f<32;claw.visible=bad&&f>=38&&f<47;claw.position.set(-.31+ease(f,38,46),1.17,.58);
    if(bad)(f<20?hero:f<35?blue:red).pose(-1.12,.11,t,f<49?.94:.11);
    if(fix||chorus)team.forEach((r,i)=>{
      r.pose((chorus?0:-.94)+(i-1)*(chorus?1.12:.86),0,t,.04);
      r.actor.scale.setScalar(chorus?1.16:.94);r.rig.head.rotation.y=chorus?-.22:i===2?-.91:.67;
    });
    frame(a&&!P?-.83:a?.09:0,fix?1.52:gone&&!chorus?.88:1.29,P?(fix?5.04:4.12):fix?7.06:6.04,.02,.09);
    return c=>{if(bad&&f<49)badge(c,P?180:383,P?166:38,'EXITED   /   Z','#ced8ac');};
  };
};
