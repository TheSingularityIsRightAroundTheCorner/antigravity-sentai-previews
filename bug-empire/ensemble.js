// Shared articulated performers. Local +Z faces the audience.
const navy=0x192438,cream=0xffedcc,gold=0xffbf32;
function choose(list,n){list.forEach((o,i)=>o.visible=i===n);}
function wheel(g,x,y,z,r,h,color){const o=drum(g,x,y,z,r,r,h,color,24);o.rotation.x=Math.PI/2;return o;}
function player(parent,color,trim=navy){
  const root=group(parent),body=group(root),head=group(body,0,1.84,0),arms=[],legs=[];
  shadow(root,0,0,.41,.22);
  drum(body,0,1.29,0,.31,.18,.63,color,8).scale.z=.67;
  drum(body,0,1,0,.19,.22,.14,trim,8);
  drum(body,0,1.62,0,.105,.11,.16,trim);
  for(const s of [-1,1]){
    const arm=group(body,s*.294,1.51,0),elbow=group(arm,0,-.34,0),hand=group(elbow,0,-.32,0);
    oval(arm,0,0,0,.096,.104,.107,color);
    drum(arm,0,-.16,0,.096,.067,.33,color,8);
    drum(elbow,0,-.145,0,.079,.06,.30,color,8);
    drum(elbow,0,-.256,0,.069,.069,.055,trim);
    oval(hand,0,0,0,.079,.105,.081,trim);arms.push({arm,elbow,hand});
    const hip=group(body,s*.123,.96,0),knee=group(hip,0,-.447,0);
    drum(hip,0,-.217,0,.112,.081,.45,color,8);
    drum(knee,0,-.216,0,.082,.061,.437,color,8);
    box(knee,0,-.45,.05,.157,.126,.263,trim);legs.push({hip,knee});
  }
  function pose(t,stride=0,sit=0){
    body.position.y=.045*Math.abs(stride)-.425*sit;body.rotation.z=.04*stride;
    head.rotation.set(.06*Math.sin(t*4),.14*Math.sin(t*2),-.07*stride);
    arms.forEach(({arm,elbow},i)=>{
      const s=i?1:-1,v=s*stride;
      arm.rotation.set(.66*v-.16-.51*sit,0,s*.14);elbow.rotation.set(-.35-.59*Math.abs(v),0,0);
      legs[i].hip.rotation.x=-.75*v-1.51*sit;
      legs[i].knee.rotation.x=.55*Math.max(0,-v)+1.51*sit;
    });
  }
  return {root,body,head,arms,legs,pose};
}
function arena(scene){
  floor(scene,0x9a4a3d);scene.background=new T.Color(0xf3ba80);
  for(let i=-7;i<=7;i++)box(scene,i*1.42,.007,0,.025,.01,8,cream);
  for(let j=0;j<4;j++){
    box(scene,0,.24+j*.42,-3-j*.55,25,.51,.60,navy);
    for(let i=-15;i<=15;i++)box(scene,i*.42,.59+j*.42,-3-j*.55,.32,.26,.22,
      [0x415778,0x6190aa,0xe19658,0xa44746][(i*i+j*7+i+40)%4]);
  }
  for(const x of [-3.6,3.6]){
    box(scene,x,2,-3,.1,4,.1,navy);
    box(scene,x,4,-3,1.21,.55,.1,navy);
    for(let i=0;i<5;i++)box(scene,x+(i-2)*.227,4,-2.93,.17,.41,.06,cream,false);
  }
}
function racer(scene,i){
  const color=i?0xffbf10:0xe72045,r=player(scene,color);
  oval(r.head,0,0,0,.193,.246,.19,color);
  bar(r.body,[-.21,1.54,.14],[.15,1.04,.14],.053,navy);
  for(const {hip} of r.legs)box(hip,0,-.205,.092,.035,.401,.01,cream);
  const bib=[1,2].map(n=>sign(r.body,0,1.31,.214,.35,.39,String(n),'#171928','#fff5dc'));
  const ticket=group(r.arms[1-i].hand);
  sign(ticket,0,.13,.105,.25,.28,String(i+1),'#101927','#fff4b6');
  const chair=group(r.root);
  box(chair,0,.435,0,.62,.10,.48,0x698bab);box(chair,0,.81,-.26,.62,.72,.08,0x698bab);
  for(const x of [-.23,.23])for(const z of [-.17,.17])box(chair,x,.21,z,.046,.42,.046,navy);
  return {...r,chair,ticket,act(t,stride,swap,sit=0,hold=false){
    r.pose(t,stride,sit);choose(bib,i^Number(swap));chair.visible=sit>0;ticket.visible=hold;
    if(hold){
      const arm=r.arms[1-i],angle=(i?-1:1)*.50;
      arm.arm.rotation.z=angle;arm.elbow.rotation.x=-1.06;
      ticket.rotation.set(1.22,0,-angle);ticket.position.z=.16;
    }
  }};
}
function dispenser(scene){
  const g=group(scene);box(g,0,.53,0,.37,1.06,.36,navy);
  box(g,0,1.15,0,.64,.56,.49,0xe39834);sign(g,0,1.24,.251,.59,.23,'LOCK');
  box(g,0,1.04,.25,.39,.064,.04,navy);box(g,0,.979,.278,.22,.116,.016,cream);
  box(g,0,.07,0,.61,.14,.54,navy);return g;
}
function racks(scene){
  floor(scene,0x374956);
  for(let i=-4;i<=4;i++){
    const g=group(scene,i*1.31,0,-2.53);
    box(g,0,1.92,0,1.23,3.84,.48,0x112239);
    for(let j=0;j<12;j++){
      box(g,0,.21+j*.30,.251,1.14,.25,.03,0x263c51);
      for(let k=0;k<3;k++)box(g,-.45+.082*k,.21+j*.30,.274,.049,.037,.01,k===2?gold:0x75e3be,false);
      box(g,.18,.21+j*.30,.274,.59,.035,.01,navy);
    }
  }
}
