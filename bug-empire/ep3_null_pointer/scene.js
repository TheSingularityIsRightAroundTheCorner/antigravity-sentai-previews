window.buildEpisode=({scene,portrait:P,frame,hero,project})=>{
  floor(scene,0x404657);
  box(scene,0,2,-3.8,25,7,.3,0x233747);
  for(let i=-5;i<=5;i++){
    const x=i*1.6;
    box(scene,x,1.61,-3.52,1.52,3.2,.14,0x395565);
    box(scene,x,1.70,-3.42,1.26,2.46,.06,0x2c455b);
    box(scene,x,2.96,-3.37,1.14,.053,.04,0xb8f7fd,false);
    for(let j=0;j<3;j++)box(scene,x-.50+j*.14,.53,-3.36,.06,.18,.02,0xe98256).rotation.z=-.36;
    sign(scene,x,2.42,-3.37,1.11,.23,'NULL  /  0'+Math.abs(i),'#9fb9ca','#223647');
  }
  const squad=Array.from({length:4},()=>{
    const body=group(scene),head=group(body,0,1.57,0),legs=[];
    const gray=0x969da4;
    oval(head,0,0,0,.158,.216,.148,gray);
    drum(body,0,1.14,0,.243,.164,.50,gray,8);
    drum(body,0,.889,0,.17,.18,.13,0x495269,8);
    for(const s of [-1,1]){
      const leg=group(body,s*.096,.867,0);legs.push(leg);
      drum(leg,0,-.21,0,.093,.064,.43,gray);
      drum(leg,0,-.60,0,.065,.046,.38,0x78858d);
      box(leg,0,-.812,.046,.12,.093,.20,0x414955);
      bar(body,[s*.208,1.31,0],[s*.30,1.04,.08],.097,gray);
      bar(body,[s*.30,1.04,.08],[s*.21,1.13,.29],.086,gray);
      oval(body,s*.21,1.13,.29,.069,.073,.069,0x586571);
      bar(body,[s*.11,1.395,.145],[0,1.165,.221],.017,0x293543);
    }
    box(body,0,1.16,.224,.158,.126,.014,0xe9ecec);
    sign(body,0,1.16,.235,.15,.094,'ID','#253444','#f1f5f6');
    const pointer=group(body,0,1.12,.29);
    box(pointer,-.32,0,0,1.43,.057,.054,0x667882);
    box(pointer,-1.03,0,0,.021,.071,.066,0xb8c9d2);
    return {body,head,legs,pointer,shade:shadow(scene,0,0,.33,.17)};
  });
  const panel=group(scene);
  const outline=[[-.38,.38],[.38,.38],[.36,-.13],[.24,-.32],[0,-.47],[-.24,-.32],[-.36,-.13]];
  facet(panel,outline,-.03,.055,0xaec7d1);
  facet(panel,outline.map(([x,y])=>[x*.87,y*.87]),.027,.018,0x35485d);
  sign(panel,0,.034,.049,.46,.215,'!= null','#d8fdff','#35485d');
  return ({beat,p,t,f})=>{
    const intro=beat==='intro',trouble=beat==='trouble',fix=beat==='fix',tag=beat==='tag';
    const hit=fix?ease(p,.29,.415):0,fly=fix?clamp((p-.395)/.385):0;
    if(!intro){
      hero.pose(P?-.96:-1.23,.37,t,fix?hit:0);
      hero.actor.rotation.y=tag?-.37:.40;
      hero.rig.head.rotation.y=tag?-.37:.33;
      if(fix)hero.actor.position.x+=.32*hit-.21*ease(p,.59,.85);
    }
    panel.visible=fix||tag;
    panel.position.set(hero.actor.position.x+.38+.41*hit,1.09+.24*hit,.79);
    panel.rotation.set(.02,-.21+.46*hit,-.14+.26*hit);
    squad.forEach(({body,head,legs,pointer,shade},i)=>{
      const row=Math.floor(i/2),side=i%2;
      const step=Math.sin(14*t+i*.77),jolt=trouble?Math.max(0,1-Math.abs(f-(2+i*4))/4):0;
      body.visible=!tag||i===0;shade.visible=body.visible&&fly<.3;
      if(!body.visible)return;
      const x=intro?(i-1.5)*.79+.51*(1-p):.46+side*.94+row*.34;
      const z=intro?(side?-.30:.21):.09-row*.96;
      body.position.set(x-.30*jolt+fly*(3.7+i*.45),
        (intro?.048*Math.abs(step):0)+fly*(1.24+i*.74)+.60*Math.sin(fly*Math.PI),z);
      body.rotation.set(0,intro?-.31:-.47,-fly*(2.3+i*.36)+.14*jolt);
      head.rotation.z=.045*step;
      legs[0].rotation.x=intro?.47*step:.31*fly;legs[1].rotation.x=-legs[0].rotation.x;
      pointer.visible=!tag;pointer.rotation.z=intro?-.86+.05*step:.19*(row-.5)+.25*jolt;
      pointer.position.x=-.18*jolt;
      if(tag){
        body.position.set((P?.64:.70)+.72*(1-ease(p,0,.13))+2.6*ease(p,.24,.37),.025,0);
        body.rotation.z=.20+ease(p,.24,.4)*1.22;
      }
      shade.position.set(body.position.x,.016,body.position.z);
    });
    if(intro)frame(P?-.06:-.42,1.10,P?4.34:5.95-.30*p,-.12,.07);
    if(trouble||fix)frame(.11,1.10,P?4.14:5.64,.10,.15);
    if(tag)frame(P?-.43:-.73,1.47,P?2.73:4.16,.04,.059);
    return c=>{
      const cx=P?166:320;
      if(intro&&f>=16)comic(c,'ぬるぽ!',P?cx:463,P?193:88,P?43:56,'#fff1bd',-.07);
      if(trouble&&f>=19){
        const [x,y]=project(squad[0].pointer,-1.04,0,0);
        badge(c,Math.max(9,x-18),y+15,'null','#abf3ef');
      }
      if(fix&&f>=24&&f<48){
        c.save();c.translate(cx,P?257:156);
        for(let i=0;i<24;i++){
          c.rotate(tau/24);c.fillStyle=i%2?'#fff0a8':'#ff7454';c.beginPath();
          c.moveTo(0,-72-i%3*9);c.lineTo(-5,-148);c.lineTo(6,-190);c.closePath();c.fill();
        }
        c.restore();
        comic(c,'ガッ!',cx,P?306:206,(P?92:128)*(1+.15*Math.exp(-(f-24)/3)),'#fff0a8',-.16);
      }
      if(tag&&f<23)comic(c,'ぬるぽ…',P?233:482,P?174:83,P?30:39,paper,.05);
      if(tag&&f>=23&&f<32)comic(c,'ガッ!',P?227:470,P?217:127,42,'#fff0a8');
    };
  };
};
