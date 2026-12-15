window.buildEpisode=({scene,portrait:P,frame,hero,project})=>{
  street(scene);
  for(let i=-5;i<=5;i++)box(scene,i*.55,.018,0,.32,.014,2.34,0xd7d1b7);
  const signal=group(scene,1.57,0,-.64);
  drum(signal,0,.88,0,.038,.056,1.76,0x23313b);
  box(signal,0,1.84,0,.61,.87,.20,0x17232f);
  const lamp=oval(signal,0,2.02,.113,.16,.16,.021,0x70ed98);
  const signs=['WAIT','WALK'].map(s=>sign(signal,0,1.67,.115,.51,.21,s,s==='WAIT'?'#ff9a86':'#a0ffb1'));
  const people=[0x5186a7,0xc56641,0x4d8061].map((color,i)=>{
    const body=group(scene),skin=[0xb57b5a,0xe1b08d,0x8f604c][i];
    oval(body,0,1.14,0,.142,.186,.14,skin);
    oval(body,0,1.252,-.013,.154,.107,.15,0x302933);
    drum(body,0,.76,0,.20,.145,.52,color,8);
    const legs=[],arms=[];
    for(const s of [-1,1]){
      const leg=group(body,s*.076,.51,0);legs.push(leg);
      box(leg,0,-.222,0,.12,.44,.12,0x263545);box(leg,0,-.465,.035,.128,.09,.19,0x242632);
      const arm=group(body,s*.193,.95,0);arms.push(arm);
      box(arm,0,-.19,0,.089,.39,.10,color);box(arm,0,-.419,0,.09,.091,.10,skin);
    }
    return {body,legs,arms,shade:shadow(scene,0,0,.26,.14)};
  });
  // The tapered snake follows an actual depth-separated lemniscate.
  const loop=group(scene),segments=144,sides=16,geo=new T.BufferGeometry();
  loop.name="conductor";
  const pos=new T.Float32BufferAttribute(new Float32Array((segments+1)*sides*3),3),indices=[],colors=[];
  for(let i=0;i<=segments;i++)for(let j=0;j<sides;j++){
    const a=i*sides+j,b=i*sides+(j+1)%sides;
    if(i<segments)indices.push(a,b,a+sides,b,b+sides,a+sides);
    // A violet diamond chain, with a continuous pale belly along one flank.
    const diamond=Math.abs(i%12-6)/5+Math.abs(j-4)/3<1;
    const tint=new T.Color(j>=7&&j<=10?0xe7b5ff:diamond?0x642197:0xaf56ec);
    colors.push(tint.r,tint.g,tint.b);
  }
  geo.setAttribute('position',pos);geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(indices);
  const ribbon=mesh(loop,geo,new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide}),0,0,0);
  ribbon.frustumCulled=false;
  const head=group(loop);
  // A single continuous surface narrows from the broad skull into the rounded snout.
  const skull=new T.SphereGeometry(1,36,24),vertices=skull.attributes.position;
  for(let i=0;i<vertices.count;i++){
    const x=vertices.getX(i),y=vertices.getY(i),z=vertices.getZ(i);
    const taper=.81+.19*Math.tanh(3*(x+.24));
    vertices.setXYZ(i,.39*x-.13,.18*y*taper+.046*x,.235*z*taper-.087*x);
  }
  skull.computeVertexNormals();
  mesh(head,skull,new T.MeshLambertMaterial({color:0xaf56ec}),0,.11,.05);
  const cap=group(head,0,.253,.05);
  const navy=0x243653,brass=0xf6c654;
  drum(cap,0,.060,0,.279,.254,.119,navy,32).scale.z=.85;
  drum(cap,0,.190,0,.391,.274,.17,navy,32).scale.z=.84;
  drum(cap,0,.279,0,.379,.391,.025,brass,32).scale.z=.84;
  drum(cap,0,.303,0,.295,.381,.029,navy,32).scale.z=.84;
  drum(cap,0,.032,0,.269,.269,.028,brass,32).scale.z=.85;
  const brim=drum(cap,-.064,.004,.19,.314,.317,.044,0x141c30,32);
  brim.scale.z=.74;brim.rotation.x=.155;
  box(cap,0,.141,.292,.64,.158,.036,brass);
  sign(cap,0,.141,.312,.608,.131,'while (true)','#fff2ac','#15213c');
  for(const s of [-1,1]){
    const arm=group(head,s*.098,-.05,0);
    bar(arm,[0,0,0],[s*.12,-.122,.045],.041,0x69389b);
    const glove=group(arm,s*.12,-.122,.045);
    drum(glove,0,.045,0,.052,.052,.034,0xe2eafa);
    oval(glove,0,0,0,.057,.055,.043,0xffffff);
    oval(glove,-s*.049,.006,.02,.024,.036,.024,0xffffff);
    for(let i=-1;i<=1;i++)oval(glove,i*.029,-.04,.006,.019,.037,.027,0xffffff);
  }
  const shade=shadow(scene,0,0,1,.23);
  function deform(flat,t){
    const centers=[];
    for(let i=0;i<=segments;i++){
      const u=i/segments,a=-Math.PI/2+.17+u*(tau-.34);
      centers.push(new T.Vector3(lerp(1.14*Math.cos(a),2.4*u-1.2,flat),
        lerp(.52*Math.sin(2*a),0,flat),lerp(-.30*Math.sin(a),0,flat)));
    }
    for(let i=0;i<=segments;i++){
      const tangent=centers[Math.min(i+1,segments)].clone().sub(centers[Math.max(0,i-1)]).normalize();
      const across=new T.Vector3(-tangent.y,tangent.x,0).normalize(),normal=tangent.clone().cross(across);
      for(let j=0;j<sides;j++){
        const u=i/segments;
        const angle=j*tau/sides+.22*Math.sin(t*2+u*9);
        const r=(.118+.026*Math.sin(Math.PI*u))*(1-.99*ease(u,.68,1));
        const v=centers[i].clone().addScaledVector(across,r*Math.cos(angle)).addScaledVector(normal,r*.81*Math.sin(angle));
        pos.setXYZ(i*sides+j,v.x,v.y,v.z);
      }
    }
    pos.needsUpdate=true;geo.computeVertexNormals();head.position.copy(centers[0]);
    head.position.z+=.055;
    head.rotation.y=.12+.14*Math.sin(t*3)*(1-flat);
    cap.rotation.z=.045+.055*Math.sin(t*4)*(1-flat);
  }
  return ({beat,p,t,f})=>{
    const intro=beat==='intro',trouble=beat==='trouble',fix=beat==='fix',tag=beat==='tag';
    const cycle=(f%28)/28,flat=tag?1:fix?ease(p,.22,.31):0;
    const drop=tag?1:fix?clamp((p-.47)/.21):0;
    const bounce=fix&&p>.68?.14*Math.sin(clamp((p-.68)/.20)*Math.PI):0;
    const walk=tag||fix&&p>.68||trouble&&cycle<.77;
    signs[0].visible=!walk;signs[1].visible=walk;lamp.material=mat(walk?0x76ff9e:0xff6b63,false);
    if(fix||tag)hero.pose(P?-1.11:-1.65,.37,t,fix?.68*ease(p,0,.18):.06);
    loop.position.set(fix||tag?.56:0,1.67-.18*flat-1.18*drop*drop+bounce+.053*Math.sin(7*t)*(1-flat),.25);
    loop.rotation.set(.11*(1-flat),.19*Math.sin(4*t)*(1-flat),(intro?tau*p:.13*Math.sin(6*t))*(1-flat));
    loop.scale.setScalar(fix||tag?.81:1);head.rotation.z=-loop.rotation.z+.09*Math.sin(t*3)*(1-flat)-.14*drop;
    deform(flat,t);shade.position.x=loop.position.x;
    people.forEach(({body,legs,arms,shade},i)=>{
      const advance=tag?3.10*p+.49:fix?.49*ease(p,.73,1):trouble?.83*(ease(cycle,0,.72)-ease(cycle,.77,.99)):0;
      body.position.set(-1.1-i*.43+advance,.06+.041*Math.abs(Math.sin(t*11)),-.83+i*.18);
      body.rotation.y=1.36;shade.position.x=body.position.x;shade.position.z=body.position.z;
      const stride=(tag||trouble||fix&&p>.73)?.57*Math.sin(t*10+i):0;
      legs[0].rotation.x=arms[1].rotation.x=stride;legs[1].rotation.x=arms[0].rotation.x=-stride;
    });
    if(intro)frame(P?.03:-.49,1.49,P?4.21:5.9,-.14+.19*p,.10);
    if(trouble)frame(-.12,1.28,P?4.58:6.07,.13,.14);
    if(fix)frame(-.04,1.18,P?4.20:5.56,-.035,.11);
    if(tag)frame(P?-.57:-.59,1.12,P?3.58:5.25,-.23,.13);
    return c=>{
      if(trouble||fix){
        const x=P?13:trouble?16:424,y=P?64:7;
        plate(c,x,y,202,fix&&flat>.4?96:77,'#b05cff');
        text(c,'while (true) {',x+12,y+21,15,paper,mono);
        text(c,'    // ...',x+12,y+41,15,paper,mono);
        if(fix&&flat>.4)text(c,'    break;',x+12,y+61,15,'#ff9588',mono);
        text(c,'}',x+12,y+(fix&&flat>.4?81:61),15,paper,mono);
        if(trouble){const [sx,sy]=project(signal,0,2.35,0);badge(c,sx,sy-23,cycle<.77?'01':'RESET','#aaffbc',true);}
      }
    };
  };
};
