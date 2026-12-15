window.buildEpisode=({scene,portrait:P,frame,project})=>{
  // Borrow the exact animated meshes without mounting the original street or elevator.
  function guest(id,name){
    const set=new T.Group(),animate=castScenes[id]({scene:set,portrait:P,frame(){}});
    const model=set.getObjectByName(name),root=group(scene);root.add(model);
    return {root,model,pose(f,t){animate({beat:'intro',p:f/80,f,t});}};
  }
  const clerk=guest('ep5_memory_leak','clerk'),loop=guest('ep2_infinite_loop','conductor'),off=guest('ep4_off_by_one','surveyor');
  const twins=[0,1].map(i=>racer(scene,i));
  floor(scene,0x39323b);scene.background=new T.Color(0x27212f);
  box(scene,0,2,-3,22,6,.1,0x665147);
  for(let i=-6;i<=6;i++)box(scene,i*1.34,2,-2.91,.028,6,.04,0x423542);
  const roll=group(scene),spots=['LOST & FOUND','CIRCLE LINE','RACE','HEISENBUG','04','05'];
  spots.forEach((v,i)=>{
    const x=(i-4)*4;
    box(roll,x,.012,0,1.84,.01,1,0x655243);
    for(const z of [-.48,.48])box(roll,x,.022,z,1.85,.01,.04,gold);
    if(i===3)sign(roll,x,1.21,-1.56,1.65,.37,v,'#ffd961').name='vacancy';
  });
  // A lost coffee cup goes to the standup too.
  drum(clerk.model,0,1.46,.51,.098,.072,.23,0xffeed7);
  drum(clerk.model,0,1.585,.51,.112,.112,.035,0xd6583c);
  const hq=group(scene),black=0x0b0b15;
  box(hq,0,2,-2.49,6.42,5,.04,0xe8a950,false);
  for(let i=-4;i<=4;i++)box(hq,i*.74,2,-2.43,.03,5,.02,0x985d36,false);
  const boss=group(hq,.46,0,-.69);
  facet(boss,[[-.73,.06],[-.38,1.73],[-.63,2.81],[-.29,2.92],[-.21,3.39],[.21,3.39],[.29,2.92],[.63,2.81],[.38,1.73],[.73,.06]],0,.13,black,false);
  for(const s of [-1,1]){
    box(boss,s*.14,3.46,0,.072,.43,.08,black,false);
    const sleeve=bar(boss,[s*.52,2.72,0],[s*1.03,1.94,.14],.24,black,false);
    for(let i=0;i<3;i++)box(boss,s*(.58+i*.12),2.64-i*.19,.15,.32,.19,.07,black,false).rotation.z=s*.21;
    for(let i=0;i<2;i++)box(boss,s*(.49+i*.32),2.72-i*.47,.19,.17,.21,.01,black,false).rotation.z=s*.47;
  }
  box(boss,0,1.81,.16,.96,.13,.08,black,false);
  const board=group(hq,-.74,0,.11);
  box(board,0,1.32,0,2.43,1.93,.09,navy);
  box(board,0,1.32,.051,2.32,1.82,.03,0xe0d9c7);
  for(const x of [-.96,.96])box(board,x,.23,0,.07,.46,.08,navy);
  sign(board,0,2,.071,1.52,.27,'BACKLOG','#20212a','#e0d9c7');
  for(let i=0;i<30;i++){
    const note=group(board,(i%6-2.5)*.358,1.71-Math.floor(i/6)*.269,.08);
    note.rotation.z=.13*Math.sin(i*4);box(note,0,0,0,.31,.235,.012,[gold,0xf89a79,0xf5da70,0x93c8bb][i%4]);
    for(let j=0;j<3;j++)box(note,-.02,.06-j*.043,.009,.19-.03*j,.011,.004,0x695045);
  }
  const memo=group(board,.53,1.11,.13);memo.rotation.z=-.08;
  box(memo,0,0,0,.89,.68,.02,0xffdc50,false);
  sign(memo,0,.14,.014,.68,.18,'TODO:','#191923','#ffdc50');
  sign(memo,0,-.053,.014,.80,.15,'fix headcount','#191923','#ffdc50');
  return ({beat:b,f,t,p})=>{
    const intro=b==='intro',i=intro?Math.floor(f/26):-1,n=f%26;
    roll.getObjectByName('vacancy').visible=i===3;
    roll.visible=intro;hq.visible=!intro;
    clerk.root.visible=i===0;loop.root.visible=i===1;off.root.visible=i===4;
    twins.forEach((r,k)=>{r.root.visible=i===2;r.root.position.x=k?.59:-.59;r.act(t,.3*Math.sin(t*13),n<10);});
    if(intro){
      roll.position.x=(4-i)*4;
      if(i===0){clerk.pose(8,t);clerk.model.position.x=.44;}
      if(i===1){loop.pose(0,t);loop.model.rotation.z=.07*Math.sin(12*t);loop.model.position.y=1.41;}
      if(i===4){off.pose(31,t);off.model.position.x=2.1;roll.scale.x=.525;roll.position.x=0;}
      else roll.scale.x=1;
      frame(i===4?1:0,i===4?1.52:1.19,P?(i===4?4.87:3.94):i===4?6.65:5.53,.018,.07);
    }else{
      memo.visible=b!=='trouble'||f>=48;
      boss.rotation.z=.021*Math.sin(t*2);
      if(b==='note')frame(-.21,1.11,lerp(1.68,1.28,p),0,0,.26);
      else frame(-.1,1.77,P?4.81:7.74,.015,.055);
    }
    return c=>{
      if(i===4)for(const [x,label] of [[0,'04'],[2.1,'05']]){
        const [px,py]=project(scene,x,0,.52);badge(c,px,py-9,label,'#ffcf56',true);
      }
      if(b==='fix'&&f>=40){
        rect(c,0,0,c.canvas.width,c.canvas.height,'#090911');
        if(f>=47){
          c.textAlign='center';const x=P?164:320,y=P?262:163;
          text(c,'BOSS: TODO',x,y,P?41:63,'#e8d44d',sans,900);
          text(c,'name: TBD',x,y+45,23,paper,mono);c.textAlign='left';
        }
      }
    };
  };
};
