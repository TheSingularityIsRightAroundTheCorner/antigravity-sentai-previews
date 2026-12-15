window.buildEpisode=({scene,portrait:P,frame,hero,project})=>{
  const yellow=0xffba19,dark=0x202634;
  floor(scene,0x485459);
  box(scene,0,2.7,-3,24,6,.17,0x244647);
  for(let i=-9;i<=9;i++){
    box(scene,i*.71,2.3,-2.89,.026,5.5,.03,0x739481);
    box(scene,i*.71,.16,-2.87,.70,.31,.08,0x304143);
  }
  const shaft=group(scene,.84,0,-1.09);
  box(shaft,0,2,-.73,2.41,4.22,.18,0x162b36);
  for(const s of [-1,1]){
    box(shaft,s*1.14,2,-.08,.16,4.11,.35,0xb5874a);
    box(shaft,s*1.005,2,-.11,.052,4.11,.12,0xffde9a,false);
  }
  const cab=group(shaft);
  box(cab,0,1.21,-.50,1.86,2.39,.12,0x4f746c);
  box(cab,0,.08,-.21,1.87,.14,.65,0xb09d80);
  box(cab,0,2.38,-.21,1.89,.10,.63,0xe3c785);
  box(cab,0,2.30,-.33,1.57,.05,.23,0xffecc4,false);
  box(cab,0,1.16,-.38,1.81,.041,.048,0xeac788);
  sign(cab,0,1.76,-.411,1.08,.34,'LIFT','#ffe7b0','#2a4947');
  const doors=[-1,1].map(s=>{
    const leaf=group(cab);
    box(leaf,0,1.23,0,.936,2.29,.042,0x87938f);
    box(leaf,s*.35,1.24,.029,.025,2.22,.018,0xdab370);
    return leaf;
  });
  const wall=group(shaft,0,0,.047);
  box(wall,0,.55,0,1.93,1.10,.087,0x865a52);
  for(let i=0;i<5;i++)box(wall,0,.12+i*.215,.052,1.93,.016,.01,0x563e3c);
  for(let i=0;i<5;i++)for(let j=0;j<3;j++)box(wall,-.79+j*.57+(i%2)*.24,.225+i*.215,.052,.015,.196,.01,0x563e3c);
  const levels=[9,10].map((n,i)=>sign(shaft,1.38,.29+i*2.08,.10,.38,.37,String(n),'#ffe4ab','#13262c'));
  const indicator=group(shaft,1.37,.29,.12);
  facet(indicator,[[-.29,0],[-.14,.081],[-.14,-.081]],0,.015,0xffb000,false);
  const off=group(scene),shade=shadow(scene,0,0,.36,.19);
  const torso=group(off,0,.65,0);
  oval(torso,0,.014,0,.227,.318,.163,yellow);
  sign(torso,0,.065,.164,.173,.144,'+1','#19232b','#ffe391');
  off.name="surveyor";
  const neck=group(torso,0,.23,0),head=group(torso);
  // One major ruler division is also the air gap under the brim.
  const notch=.26;
  const stem=box(neck,0,0,0,.117,1,.104,0xffd04e);
  const ticks=Array.from({length:25},(_,i)=>
    box(neck,-.01,i*notch/4,.055,i%4?.045:.095,i%4?.008:.016,.009,dark));
  oval(head,0,0,0,.154,.176,.148,yellow);
  const hat=group(head);
  // Ribbed construction shell and projecting bill. The dark rim belongs to the hat.
  drum(hat,0,.016,0,.194,.196,.032,0x252333,24);
  oval(hat,0,.035,.076,.212,.019,.208,0xffb000);
  mesh(hat,new T.SphereGeometry(.187,20,9,0,tau,0,Math.PI/2),mat(0xffc214),0,.035,0);
  for(const x of [-.078,0,.078]){
    const r=x?.172:.19;
    mesh(hat,new T.TorusGeometry(r,.014,6,18,Math.PI),mat(0xffdb46),x,.036,0).rotation.y=Math.PI/2;
  }
  for(const s of [-1,1]){
    bar(torso,[s*.197,.16,0],[s*.303,-.12,.11],.064,0xcbd0bc);
    oval(torso,s*.303,-.12,.11,.051,.053,.043,dark);
    bar(off,[s*.11,.44,0],[s*.14,.06,0],.076,0xc4c8bc);
    box(off,s*.14,.047,.04,.119,.081,.20,dark);
  }
  const tape=group(torso,.32,-.057,.14);
  box(tape,0,0,0,.29,.24,.16,yellow);
  sign(tape,0,0,.082,.235,.15,'3M','#171d21','#ffbf18');
  const strip=group(tape,.145,0,0);
  box(strip,.33,0,0,.67,.063,.031,0xffde7e);
  box(strip,.66,-.033,0,.021,.12,.044,dark);
  for(let i=0;i<13;i++)box(strip,.05*i,.014,.019,.008,.026,.004,dark);
  return ({beat,p,t,f})=>{
    const intro=beat==='intro',trouble=beat==='trouble',fix=beat==='fix',tag=beat==='tag';
    const corrected=tag||fix&&f>=32;
    const down=tag?1:fix?ease(f,32,45):0;
    const land=tag?1:fix?clamp((f-39)/7)**2:0;
    const lift=intro?.92*ease(p,.11,.95):trouble?.92+.10*Math.sin(17*p)*Math.exp(-8*p):.92*(1-down);
    cab.position.y=lift;indicator.position.y=.29+lift;
    // The landing wall recedes before the level doors reopen.
    const open=trouble?ease(p,.09,.34):fix?1-ease(p,.20,.39)+ease(p,.59,.77):tag?1:0;
    doors.forEach((door,i)=>{door.position.x=(i?1:-1)*(.47+.466*open);door.scale.x=1-open;door.visible=open<.99;});
    wall.visible=trouble||fix&&down<.6;
    wall.position.y=lift;wall.scale.y=Math.max(.001,open);
    const stretch=intro?ease(p,.08,.56):1-down;
    const length=.12+1.43*stretch;
    stem.position.y=length/2;stem.scale.y=length;
    for(const tick of ticks)tick.visible=tick.position.y<length-.036;
    head.position.y=.23+length+.135;
    hat.position.y=.176+notch*(1-land);
    // A tiny squash on the bell frame keeps the brim seated.
    hat.scale.y=fix?1-.17*Math.max(0,1-Math.abs(f-46)/2):1;
    head.rotation.set(.04,.23*Math.sin(t*3),-.09+.15*down);
    strip.scale.x=.08+.92*stretch;
    off.position.set(intro||trouble?-.87:-.30,.026+.052*Math.sin(t*6)*down,0);
    off.rotation.y=-.07;shade.position.x=off.position.x;
    if(fix||tag)hero.pose(P?-1.29:-1.58,.40,t,fix?ease(p,.20,.43)*(1-ease(p,.70,.98)):.22);
    if(intro)frame(P?.20:-.30,1.67,P?4.83:6.79-.24*p,-.13+.13*p,.035);
    if(trouble)frame(.37,1.66,P?4.62:6.59,.035,.05);
    if(fix)frame(.03,1.68-.30*down,P?4.66:6.73-.41*down,-.04,.057);
    if(tag)frame(P?-.76:-.82,1.13,P?3.13:4.89,.09,.112);
    return c=>{
      if(fix&&f>=46&&f<=50){
        const [x,y]=project(hat,0,.05,0);
        const spread=22+3*(f-46);
        c.strokeStyle='#fff1a4';c.lineWidth=3;
        for(const side of [-1,1])for(const slope of [-.48,.04]){
          c.beginPath();c.moveTo(x+side*spread,y+slope*spread);
          c.lineTo(x+side*(spread+10),y+slope*(spread+10));c.stroke();
        }
      }
      if(intro&&p>.40){
        const [x,y]=project(tape,.39,.16,.08);badge(c,x+26,y-31,'← index shift','#ffcf59',true);
      }
      if(trouble||fix){
        const x=P?11:302,y=P?76:248,w=P?291:324;
        plate(c,x,y,w,51,corrected?'#abf99d':'#ffbb59');
        text(c,corrected?'LEVEL 09   /   ALIGNED':'BETWEEN 09 AND 10',x+10,y+16,11,corrected?'#abf99d':'#ffbb59',mono);
        const code=corrected?'for (int i = 0; i < floors; i++)':'for (int i = 0; i <= floors; i++)';
        c.font='750 '+(P?13:15)+'px '+mono;
        const unit=Math.min(c.measureText(code).width,w-18)/code.length;
        rect(c,x+10+unit*code.indexOf('<'),y+23,unit*(corrected?1:2),19,corrected?'#176340':'#a33233');
        text(c,code,x+10,y+38,P?13:15,paper,mono,750,w-18);
      }
    };
  };
};
