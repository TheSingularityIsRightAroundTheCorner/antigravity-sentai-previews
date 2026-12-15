window.buildEpisode=({scene,portrait:P,frame,project,hero})=>{
  const yellow=0xffca18,black=0x24232d,red=0xff3947;
  floor(scene,0x374452);
  box(scene,0,2,-4.2,24,8,.18,0x172f45);
  // Opposing branch rails converge on the one chair.
  for(const side of [-1,1]){
    for(let i=0;i<6;i++){
      const x=side*(1.6+i*.71);
      box(scene,x,2,-3.9,.57,6,.19,i%2?0x254457:0x294c60);
      box(scene,x,1.3,-3.76,.025,4.8,.03,0x487581,false);
    }
    const color=side<0?yellow:red;
    for(let i=0;i<3;i++){
      const x=side*(2.1+i*.42);
      bar(scene,[x,3.9,-3.42],[x,2.12,-3.42],.051,color,false);
      bar(scene,[x,2.12,-3.42],[side*(.35+i*.42),.37,-3.42],.051,color,false);
    }
    for(let i=0;i<7;i++)box(scene,side*(.65+i*.57),.012,.95,.29,.009,.055,color,false);
  }
  for(let i=0;i<3;i++)drum(scene,0,.005+i*.023,-.15,1.65-i*.08,1.65-i*.08,.045,i===1?0xa68763:0x445466,48);
  const chair=group(scene,0,.073,-.15);
  for(const s of [-1,1])for(const z of [-.29,.29])box(chair,s*.41,.28,z,.064,.56,.065,0x293343);
  box(chair,0,.53,0,.98,.115,.81,0xc28c5a);
  box(chair,0,.608,0,.96,.105,.78,0xb53f46);
  box(chair,0,1.04,-.36,.97,.97,.11,0xc28c5a);
  box(chair,0,1.06,-.288,.88,.82,.066,0x983b4a);
  for(const s of [-1,1])for(let i=0;i<3;i++)box(chair,s*.25,.86+i*.20,-.249,.033,.032,.02,0xdfb989);
  shadow(scene,0,-.14,.79,.56);
  const root=group(scene),shade=shadow(scene,0,0,.47,.24);
  function half(side){
    const left=side<0,color=left?yellow:black,trim=left?black:red;
    const body=group(root),head=group(body,0,.77,0);
    const split=(parent,points,z,d,tint,lit=true)=>facet(parent,points.map(([x,y])=>[side*x,y]),z,d,tint,lit);
    split(body,[[0,-.13],[.18,-.10],[.225,.12],[.335,.49],[.11,.57],[0,.57]],-.145,.30,color);
    split(body,[[0,.43],[.30,.43],[.244,.31],[0,.26]],.157,.009,left?0xf1b813:0x302735);
    split(head,[[0,-.20],[.13,-.15],[.182,-.035],[.168,.133],[.093,.202],[0,.202]],-.16,.317,color);
    split(head,[[0,.086],[.164,.067],[.153,-.018],[0,-.052]],.158,.01,left?black:0xf1ede1);
    split(head,[[.027,.034],[.146,.051],[.098,.001],[.036,-.009]],.172,.006,left?0xffef66:red,false);
    split(head,[[.014,-.080],[.122,-.061],[.065,-.105],[.017,-.11]],.163,.006,trim);
    for(let i=0;i<6;i++)box(body,0,.40-i*.066,.163,.064,.012,.009,black).rotation.z=.33;
    if(!left)for(let i=0;i<3;i++)box(body,.17+i*.034,.42,.17,.012,.106,.012,red,false).rotation.z=-.35;
    const arm=group(body,side*.306,.46,0),len=left?.47:.26;
    drum(arm,0,-len/2,0,.09,.066,len,color);
    const elbow=group(arm,0,-len,0);
    drum(elbow,0,-len*.46,0,.073,.052,len*.92,color);
    box(elbow,0,-len*.77,0,.131,.055,.13,trim);
    const hand=group(elbow,0,-len*.97,0);
    oval(hand,0,0,0,.081,.093,.071,black);
    const prop=group(hand,0,0,.04);
    box(prop,0,-.04,0,.22,.032,.04,trim);
    const extent=left?.81:.32;
    facet(prop,[[-.047,-.06],[.047,-.06],[.018,-extent],[-.04,-extent+.11]],0,.021,0xbcd4d8);
    box(prop,-.025,-extent*.47,.022,.013,extent*.72,.01,0x55697c);
    const hip=group(body,side*.128,-.055,0),knee=group(hip,0,-.426,0);
    drum(hip,0,-.207,0,.108,.079,.435,color);
    drum(knee,0,-.216,0,.08,.057,.433,color);
    box(knee,0,-.427,.051,.155,.111,.256,black);
    box(knee,0,-.105,.077,.105,.023,.012,trim);
    return {body,head,arm,elbow,prop,hip,knee};
  }
  const halves=[half(-1),half(1)];
  const tapes=['<<<<<<< HEAD','=======','>>>>>>> incoming'].map((str,i)=>{
    const ribbon=group(root,0,.46-i*.216,.03);
    const width=i===1?1.20:1.91;
    const map=texture(768,90,(c,w,h)=>{
      c.fillStyle=i===1?'#e8e4d9':i===0?'#ffcc25':'#e95657';c.fillRect(0,0,w,h);
      c.fillStyle='#171d28';c.font='900 66px Menlo, monospace';c.textAlign='center';c.fillText(str,w/2,68,w-27);
    });
    const geo=new T.PlaneGeometry(width,.187,38,1),pos=geo.attributes.position;
    for(let j=0;j<pos.count;j++){const x=pos.getX(j);pos.setZ(j,.31-.47*(x/width*2)**2);}
    mesh(ribbon,geo,new T.MeshBasicMaterial({map,side:T.DoubleSide}),0,0,0);
    return ribbon;
  });
  const chips=Array.from({length:112},(_,i)=>box(scene,0,0,0,.055,.055,.055,i%7===0?red:i%4?black:0x8394a1,false));
  return ({beat,p,t})=>{
    const intro=beat==='intro',trouble=beat==='trouble',fix=beat==='fix',tag=beat==='tag';
    const sit=intro?0:trouble?ease(p,0,.21):1;
    const dissolve=fix?ease(p,.38,.68):tag?1:0;
    const scale=1-.29*dissolve;
    const walk=Math.sin(p*5*Math.PI),shake=trouble?Math.sin(t*43):0;
    root.position.set(intro?-1.31*(1-ease(p,.02,.94))+.062*walk:-.13*dissolve,
      lerp(1.045,.835,sit)+(intro?.074*Math.abs(walk):0)-.045*dissolve,intro?.61-.43*p:.18);
    root.scale.setScalar(scale);root.rotation.y=intro?-.13+.10*walk:.02;
    shade.position.x=root.position.x;shade.position.z=root.position.z;
    halves.forEach(({body,head,arm,elbow,prop,hip,knee},i)=>{
      const s=i?1:-1;
      body.visible=!i||dissolve<.53;
      body.position.set(s*(trouble?.09+.095*shake:0)+(i?.26*dissolve:0),trouble?s*.044*shake:0,0);
      body.rotation.z=intro?s*.025*walk:trouble?s*.10*shake:0;
      head.rotation.set(.04*Math.sin(8*t),intro?s*(.24+.17*walk):-.12*dissolve,-.26*dissolve);
      arm.rotation.set(-.11,0,s*(.38+.12*Math.sin(t*4+i)+sit*.23));
      elbow.rotation.x=-.42;prop.rotation.z=s*.42;
      hip.rotation.set(lerp(s*.56*walk,-1.48,sit),0,s*.13);
      knee.rotation.x=lerp(.17+Math.max(0,s*walk)*.37,1.35+.18*dissolve*Math.sin(6*t),sit);
    });
    tapes.forEach((r,i)=>{
      const reveal=trouble?ease(p,.12+i*.09,.28+i*.09):fix?1-ease(p,.46,.63):0;
      r.visible=reveal>0;r.scale.x=Math.max(.001,reveal);r.rotation.z=(i-1)*.105+.035*Math.sin(8*t+i);
    });
    chips.forEach((obj,i)=>{
      const q=clamp((dissolve-.09-(i%9)*.032)/.62);
      obj.visible=q>0&&q<1;
      if(!obj.visible)return;
      obj.position.set(.04+(i%7)*.053+q*(.38+1.2*Math.abs(Math.sin(i*9))),.53+Math.floor(i/7)*.076+q*Math.sin(i*11)*.69-q*q*.36,.42+.11*Math.cos(i));
      obj.rotation.z=q*i;obj.scale.setScalar((.05+.022*Math.sin(i))*(1-q*.8));
    });
    if(fix||tag){
      hero.pose(P?-1.02:-1.42,.52,t,fix?ease(p,.04,.33)*(1-.65*ease(p,.7,1)):0);
      if(tag){
        const {arms,head}=hero.rig;
        arms[0].shoulder.rotation.set(-.94,0,.17);arms[0].elbow.rotation.set(-1.15,0,.66);
        arms[1].shoulder.rotation.set(-.74,0,-.52);arms[1].elbow.rotation.set(-.96,0,-.68-.16*Math.sin(11*t));
        head.rotation.x=.19*(1-ease(p,.28,.58));
      }
    }
    if(intro)frame(root.position.x+(P?.45*(1-p):-.34*p),P?1.29:1.17,P?3.32:5.28-.43*p,-.23+.23*p,.12,.23);
    if(trouble)frame(0,1.14,P?2.97:4.26-.34*p,.10*shake,.09,.20);
    if(fix)frame(P?-.34:-.51,1.10,P?3.76:5.22,-.09,.10,.27);
    if(tag)frame(P?-1.04:-1.28,1.52,P?2.22:3.24,.15,.05,.54);
    return c=>{
      if(intro||trouble){
        const [x,y]=project(root,0,1.04,.18);
        badge(c,x-49,y-27,'HEAD','#ffd228',true);badge(c,x+47,y-27,'incoming','#ff8784',true);
      }
      if(fix&&dissolve>.7){const [x,y]=project(root,0,1.21,0);comic(c,'?',x,y,35,'#fff1b1');}
    };
  };
};
