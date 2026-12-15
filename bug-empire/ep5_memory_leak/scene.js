window.buildEpisode=({scene,portrait:P,frame,hero,project})=>{
  street(scene);
  const dark=0x304348,green=0x92f153;
  const leak=group(scene),shade=shadow(scene,0,0,.58,.29);
  leak.name="clerk";
  const head=group(leak,0,1.84,0);
  oval(head,0,0,0,.166,.221,.15,dark);
  drum(leak,0,1.29,0,.292,.20,.72,dark,8).scale.z=.74;
  // Reflective tape follows both panels. The dark placket leaves the torso visible.
  const hiVis=0xd4ff12,silver=0xdce7f1;
  const vest=drum(leak,0,1.33,0,.332,.267,.64,hiVis,8,false);
  vest.rotation.y=Math.PI/8;vest.scale.z=.86;
  for(const y of [1.09,1.19]){
    const radius=.274+(y-1.09)*.102;
    const stripe=drum(leak,0,y,0,radius+.012,radius+.008,.041,silver,8,false);
    stripe.rotation.y=Math.PI/8;stripe.scale.z=.86;
  }
  box(leak,0,1.33,.287,.022,.64,.012,dark);
  facet(leak,[[-.12,1.652],[.12,1.652],[0,1.39]],.288,.006,dark);
  for(const side of [-1,1]){
    bar(leak,[side*.15,1.21,.284],[side*.20,1.641,.284],.042,silver,false);
    box(leak,side*.20,1.641,0,.042,.025,.54,silver,false);
  }
  const print=group(leak,0,1.40,-.293);print.rotation.y=Math.PI;
  sign(print,0,.063,0,.535,.135,'LOST &','#172734','#d4ff12','Arial');
  sign(print,0,-.065,0,.535,.135,'FOUND','#172734','#d4ff12','Arial');
  const arms=[];
  for(const s of [-1,1]){
    arms.push({upper:box(leak,0,0,0,1,1,1,dark),lower:box(leak,0,0,0,1,1,1,dark),
      hand:oval(leak,0,0,0,.078,.082,.067,dark)});
    bar(leak,[s*.14,1,0],[s*.22,.08,0],.125,dark);
    box(leak,s*.22,.06,.061,.168,.112,.26,dark);
  }
  // The water and the front pane use independent draw orders to keep the trash visible.
  function glass(x,y,z,w,h,d,color,opacity,order){
    const pane=mesh(leak,cube,new T.MeshBasicMaterial({color,opacity,transparent:true,depthWrite:false}),x,y,z);
    pane.scale.set(w,h,d);pane.renderOrder=order;return pane;
  }
  glass(0,1.10,0,1.14,.95,.68,0xb6f5ff,.055,2);
  const water=glass(0,.91,0,1.12,.56,.66,0xa4f5ff,.065,1);
  const surfaceLine=box(leak,0,1.19,.345,1.11,.012,.015,0xb9ebf1,false);
  for(const s of [-1,1]){
    for(const z of [-.34,.34])box(leak,s*.57,1.10,z,.021,.99,.021,0xc3edf0,false);
    for(const y of [.63,1.575])box(leak,0,y,s*.34,1.16,.027,.026,0xb0d7dc);
    bar(leak,[s*.46,1.39,.352],[s*.41,1.52,.352],.014,0xe4ffff,false);
  }
  const drips=Array.from({length:4},()=>oval(leak,0,0,0,.034,.066,.034,green));
  const puddle=oval(scene,0,.022,.29,1,.012,.26,0x72c759);
  function trash(parent,type){
    const item=group(parent);
    if(type===0){
      box(item,0,0,0,.18,.24,.008,0xfff1c7);
      for(let j=0;j<3;j++)box(item,0,.049-j*.043,.007,.128,.011,.003,0x7a908d);
    }else if(type===1){
      drum(item,0,0,0,.086,.055,.21,0xeee1c2);
      drum(item,0,.114,0,.093,.093,.023,0xec6053);
    }else{
      box(item,0,-.111,0,.26,.032,.25,0xea6530);
      drum(item,0,.019,0,.025,.113,.26,0xf87234);
      drum(item,0,.024,0,.059,.081,.065,0xfff2cb);
    }
    return item;
  }
  const clutter=Array.from({length:6},(_,i)=>{
    const obj=trash(leak,i%3);obj.position.set(-.39+i%3*.39,.75+Math.floor(i/3)*.19,.255);
    obj.rotation.z=Math.sin(i*5)*.35;return obj;
  });
  const slots=[[.85,.32],[1.47,.32],[1.12,.84],[1.75,.81],[1.42,1.33]];
  const bags=slots.map((_,i)=>{
    const bag=group(scene),cord=group(scene),loose=trash(scene,i%3);
    oval(bag,0,0,0,.37,.345,.31,0x1b1c28);
    drum(bag,0,.32,0,.065,.21,.21,0x292933);
    drum(bag,0,.46,0,.145,.043,.146,0x292933,6);
    box(bag,0,.391,0,.139,.042,.134,0xffbc65);
    const tag=sign(bag,0,.014,.319,.57,.142,'KEEP ALIVE','#ffde9c','#19252c');
    const line=box(cord,0,0,0,1,1,1,0xffc06d,false);
    return {bag,cord,line,tag,loose};
  });
  const broom=group(scene);
  box(broom,0,.93,0,.061,1.46,.062,0xd7bb8d);
  box(broom,0,.34,0,.57,.12,.14,0x954d32);
  for(let i=0;i<10;i++)box(broom,(i-4.5)*.058,.16,0,.048,.29,.11,0xe7b453).rotation.z=(i-4.5)*.019;
  sign(broom,0,.78,.051,.43,.29,'GC','#19252c','#ffda8e');
  const cutFlash=group(scene);
  for(let i=0;i<8;i++){
    const ray=group(cutFlash);ray.rotation.z=i*tau/8;
    box(ray,0,.151,0,.018,.115,.009,0xffefb1,false);
  }
  return ({beat,p,t,f})=>{
    const intro=beat==='intro',trouble=beat==='trouble',fix=beat==='fix',tag=beat==='tag';
    const growth=intro?.26*p:trouble?.26+.74*ease(p,0,.68):fix?1-ease(p,.68,.83):0;
    const sweep=tag?1:fix?ease(p,.535,.84):0;
    const hop=fix?.45*Math.sin(Math.PI*clamp((p-.78)/.22)):tag?.10*Math.abs(Math.sin(t*6)):0;
    const frozen=trouble&&p>.64;
    leak.position.set(intro||trouble?-.59:.04,hop,.03);
    leak.scale.setScalar(.89+.37*growth);
    // Open the trouble shot on the uniform lettering, then turn back to the pile.
    const back=trouble?1-ease(p,.27,.50):0;
    leak.rotation.set(0,lerp(-.12,Math.PI+.085,back),frozen?-.062:.04*Math.sin((intro||trouble?1:3)*t));
    head.rotation.set(frozen?.25:0,.21*Math.sin(frozen?0:t*2),-.09);
    // Each sixteen-frame pickup pauses against the chest before the release.
    const phase=f%16,hug=intro?ease(phase,0,5)*(1-ease(phase,10,15)):0;
    head.rotation.x+=.42*hug+(fix?.24*ease(p,.56,.83):0);
    head.rotation.z+=.19*hug;
    arms.forEach(({upper,lower,hand},i)=>{
      const side=i?1:-1,elbow=[side*lerp(.49,.34,hug),1.23,.36];
      const palm=[side*lerp(.69,.085,hug),lerp(1.15,1.39,hug),lerp(.29,.58,hug)];
      link(upper,[side*.26,1.49,.1],elbow,.105);link(lower,elbow,palm,.10);
      hand.position.set(...palm);
    });
    shade.position.x=puddle.position.x=leak.position.x;
    puddle.scale.x=.15+.60*growth;
    water.scale.y=.30+.33*growth;water.position.y=.63+water.scale.y/2;surfaceLine.position.y=.63+water.scale.y;
    clutter.forEach((obj,i)=>{obj.visible=!tag&&(!intro||p>.10*i)&&sweep<.82;});
    drips.forEach((drop,i)=>{
      const u=(t*1.36+i/4)%1;
      drop.visible=!tag&&sweep<.86;drop.position.set(-.47+.015*i,.66-.63*u*u,.35);
    });
    if(fix||tag){
      hero.pose(P?-1.39:-1.68,.32,t,fix?ease(p,.1,.25)*(1-ease(p,.39,.53)):.18);
      if(tag){
        hero.rig.arms[1].shoulder.rotation.z=.37+.24*Math.sin(p*Math.PI);
        hero.rig.head.rotation.z=-.14*Math.sin(p*Math.PI);
      }
    }
    const tether=leak.localToWorld(new T.Vector3(.20,1.17,.23)).toArray();
    bags.forEach(({bag,cord,line,tag:label,loose},i)=>{
      const age=f-i*16,load=intro?ease(age,10,15):1;
      const cut=tag||fix&&f>=20+i*3;
      const [x,y]=slots[i];
      bag.visible=load>.62&&sweep<1;
      bag.position.set(x+sweep*(3.1+.10*i),y+.45*Math.sin(sweep*Math.PI)+.035*Math.sin(i+t*2)*(frozen?0:1),.28+i*.016);
      bag.scale.setScalar(.68+.31*growth);bag.rotation.z=-sweep*1.64+.03*Math.sin(i);
      label.visible=!cut;cord.visible=bag.visible&&!cut;
      if(cord.visible)link(line,tether,[bag.position.x,bag.position.y+.39*bag.scale.x,.31],.019);
      loose.visible=intro&&age>=0&&age<15;
      const held=leak.localToWorld(new T.Vector3(0,1.46,.49));
      loose.position.set(-1.75,.38,.5).lerp(held,ease(age,0,5))
        .lerp(new T.Vector3(bag.position.x,bag.position.y+.31,.41),load);
      loose.position.y+=.24*Math.sin(load*Math.PI);
      loose.scale.setScalar(1.45);loose.rotation.z=-.15+load*3;
    });
    broom.visible=fix&&f>=41&&sweep<1;broom.position.set(.53+sweep*3.37,.06,.76);broom.rotation.z=.29-.61*sweep;
    cutFlash.visible=fix&&f>=20&&f<=34;
    cutFlash.position.set(.50,1.44-(f-20)*.028,.64);cutFlash.scale.setScalar(.75+.26*Math.cos(f*2));
    if(intro)frame(P?.08:-.13,1.23,P?4.54:5.84,-.16+.12*p,.13);
    if(trouble)frame(lerp(.18,-.59,back),lerp(1.38,1.41*leak.scale.x,back),
      lerp(P?4.49:5.69-.37*p,P?1.75:2.74,back),.085,.09);
    if(fix)frame(.07,1.27,P?4.92:6.02,-.035,.11);
    if(tag)frame(P?-.93:-.90,1.33,P?3.07:4.43,.14,.08);
    return c=>{
      if(trouble&&p>.65){const [x,y]=project(head,0,.30,0);badge(c,x,Math.max(10,y-21),'OUT OF MEMORY','#ffdb8d',true);}
      if(fix&&f<60){
        const remaining=5-Math.min(5,Math.max(0,Math.floor((f-20)/3)+1));
        badge(c,P?171:514,P?79:18,'KEEP ALIVE × '+remaining,remaining?'#ffcd8c':'#fff3d8',true);
      }
      if(fix&&f>=18&&f<37){
        const [x,y]=project(cutFlash,0,.20,0);comic(c,'SNIP!',x,y,24,'#ffda8b');
      }
    };
  };
};
