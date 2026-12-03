// Three.js stage and deterministic blocking. The cast extension lives in this episode.
(() => {
  'use strict';
  const T=THREE, lime=0xb4ff73, pink=0xf53aa5, plum=0x39203e, steel=0x67627d;
  const cube=new T.BoxGeometry(), mats=new Map();
  function material(color,lit=true) {
    const key=color+'/'+lit;
    if(!mats.has(key)) mats.set(key,lit?new T.MeshLambertMaterial({color,flatShading:true}):new T.MeshBasicMaterial({color}));
    return mats.get(key);
  }
  function group(parent,x=0,y=0,z=0) {
    const part=new T.Group();parent.add(part);part.position.set(x,y,z);return part;
  }
  function mesh(parent,geo,mat,x,y,z) {
    const obj=new T.Mesh(geo,mat);obj.position.set(x,y,z);parent.add(obj);return obj;
  }
  function box(parent,x,y,z,w,h,d,color,lit=true) {
    const obj=mesh(parent,cube,material(color,lit),x,y,z);obj.scale.set(w,h,d);return obj;
  }
  function cylinder(parent,x,y,z,top,base,h,color,sides=16,lit=true) {
    return mesh(parent,new T.CylinderGeometry(top,base,h,sides),material(color,lit),x,y,z);
  }
  function surface(parent,x,y,z,w,h,pw,ph,paint) {
    const canvas=document.createElement('canvas'); canvas.width=pw;canvas.height=ph;
    const ctx=canvas.getContext('2d'),map=new T.CanvasTexture(canvas);map.encoding=T.sRGBEncoding;
    const face=mesh(parent,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,side:T.DoubleSide}),x,y,z);
    face.userData.draw=(...args)=>{ctx.clearRect(0,0,pw,ph);paint(ctx,pw,ph,...args);map.needsUpdate=true;};
    face.userData.draw();return face;
  }
  function label(c,value,x,y,size,color,align='center',font='sans-serif') {
    c.fillStyle=color;c.font='900 '+size+'px '+font;c.textAlign=align;c.fillText(value,x,y);
  }
  function screen(c,w,h,content='ALL TESTS GREEN') {
    c.fillStyle='#0c201a';c.fillRect(0,0,w,h);
    label(c,content,w/2,h*.73,Math.min(h*.68,w/(content.length*.65)),'#afff68','center','monospace');
    c.fillStyle='rgba(0,0,0,.32)';
    for(let x=0;x<w;x+=4)c.fillRect(x,0,1,h);
    for(let y=0;y<h;y+=4)c.fillRect(0,y,w,1);
  }
  // Seven-segment tubes preserve the thin open counters in the character sheet.
  function scoreFace(c,w,h,left='07',right='00'){
    c.fillStyle='#080d0a';c.fillRect(0,0,w,h);
    const green='#6fff38';
    label(c,'GPT',85,39,28,green,'center','monospace');
    label(c,'SCORE',w/2,39,34,green,'center','monospace');
    label(c,'CLAUDE',w-85,39,27,green,'center','monospace');
    const patterns=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'];
    function digit(x,y,width,height,n){
      const mid=height/2,gap=3;
      const paths={
        a:[gap,0,width-gap,0],b:[width,gap,width,mid-gap],
        c:[width,mid+gap,width,height-gap],d:[width-gap,height,gap,height],
        e:[0,height-gap,0,mid+gap],f:[0,mid-gap,0,gap],g:[gap,mid,width-gap,mid]
      };
      c.lineCap='round';c.lineWidth=6;
      for(const [key,seg] of Object.entries(paths)){
        c.strokeStyle=patterns[n].includes(key)?green:'#102014';
        c.beginPath();c.moveTo(x+seg[0],y+seg[1]);c.lineTo(x+seg[2],y+seg[3]);c.stroke();
      }
    }
    for(const [value,center] of [[left,102],[right,w-102]]){
      const width=52,pitch=width+13;
      for(let i=0;i<value.length;i++)digit(center-(value.length*pitch-13)/2+i*pitch,61,width,96,Number(value[i]));
    }
  }
  const baseCreate=ArcadeCast.create;
  ArcadeCast.create=function(role,opts) {
    if(role!=='goodhart')return baseCreate(role,opts);
    const actor=baseCreate('gpt'),rig=actor.userData.rig;
    actor.name='goodhart';
    for(const joint of [rig.torso,rig.head]) {
      for(const child of [...joint.children])if(child.isMesh)joint.remove(child);
    }
    const cloth=0x9da9a4;
    for(const arm of rig.arms){
      for(const joint of [arm.shoulder,arm.elbow])
        for(const child of joint.children)if(child.isMesh)child.material=material(cloth);
      const palm=arm.elbow.children.find(child=>child.isGroup);
      if(palm)palm.traverse(child=>{if(child.isMesh)child.material=material(0xdadbd0);});
    }
    const torso=rig.torso,head=rig.head;
    const coat=cylinder(torso,0,.23,0,.268,.206,.54,cloth,8);coat.scale.z=.67;
    // Build the shirt, lapel seams and narrow pointed tie directly on the suit.
    function patch(points,z,color){
      const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
      mesh(torso,new T.ShapeGeometry(shape),new T.MeshBasicMaterial({color,side:T.DoubleSide}),0,0,z);
    }
    patch([[-.12,.493],[.12,.493],[.015,.17]],.174,0xf0eee7);
    patch([[-.033,.475],[.036,.475],[.021,.423],[-.012,.423]],.187,0x202323);
    patch([[-.012,.422],[.021,.422],[.043,.125],[.017,.069],[-.013,.124]],.190,0x232525);
    for(const side of [-1,1]){
      patch([[side*.118,.488],[side*.197,.395],[side*.122,.369],[side*.157,.335],[side*.027,.122]],.18,0x868c86);
      patch([[side*.116,.497],[side*.184,.401],[side*.108,.374],[side*.141,.338],[side*.022,.154]],.184,0xc7cac1);
    }
    // Fix each sequin to a front-facing cloth triangle, including the hinged sleeves.
    const gleams=[];
    const shape=new T.Shape([new T.Vector2(0,1),new T.Vector2(.22,.23),new T.Vector2(.88,0),
      new T.Vector2(.22,-.22),new T.Vector2(0,-1),new T.Vector2(-.22,-.22),new T.Vector2(-.88,0),
      new T.Vector2(-.22,.23)]);
    const glintGeometry=new T.ShapeGeometry(shape), placement=new T.Object3D();
    function sequins(clothMesh,count){
      const geo=clothMesh.geometry,vertices=geo.attributes.position,outline=[];
      const vertex=i=>new T.Vector3().fromBufferAttribute(vertices,geo.index?geo.index.getX(i):i);
      let area=0;
      for(let i=0;i<(geo.index?geo.index.count:vertices.count);i+=3){
        const tri=new T.Triangle(vertex(i),vertex(i+1),vertex(i+2));
        if(tri.getNormal(new T.Vector3()).z<.25)continue;
        area+=tri.getArea();outline.push({tri,area});
      }
      if(!outline.length)return;
      const batch=new T.InstancedMesh(glintGeometry,material(0xe8ffdb,false),count);
      const points=[];
      for(let i=0;i<count;i++){
        const tri=outline.find(row=>row.area>area*((i+.5)/count)).tri;
        const u=Math.sqrt((.38+i*.75487767)%1),v=(.61+i*.5698403)%1;
        const point=tri.a.clone().multiplyScalar(1-u).addScaledVector(tri.b,u*(1-v)).addScaledVector(tri.c,u*v);
        point.z+=.005;points.push(point);
      }
      clothMesh.add(batch);gleams.push({batch,points});
    }
    sequins(coat,54);
    for(const arm of rig.arms)for(const joint of [arm.shoulder,arm.elbow]){
      const sleeve=joint.children.find(child=>child.isMesh);
      if(sleeve)sequins(sleeve,20);
    }
    actor.userData.shimmer=time=>{
      for(const [j,{batch,points}] of gleams.entries()){
        points.forEach((point,i)=>{
          const phase=i*2.39996+j*1.86;
          const pulse=Math.max(0,Math.cos(time*4.7+phase))**7;
          const size=.0048+.017*pulse;
          placement.position.copy(point);placement.rotation.z=.21*Math.sin(phase);
          placement.scale.set(size,size*1.28,1);placement.updateMatrix();batch.setMatrixAt(i,placement.matrix);
        });
        batch.instanceMatrix.needsUpdate=true;
      }
    };
    cylinder(torso,0,.535,0,.058,.065,.12,0x313431,8);
    head.position.y-=.035;
    box(head,0,.108,0,.966,.435,.197,0x292b29);
    box(head,0,.106,.097,.947,.416,.022,0x101310);
    actor.userData.face=surface(head,0,.107,.110,.915,.384,480,185,scoreFace);
    return actor;
  };

  window.makeMetricStage=function(portrait){
    T.ColorManagement.legacyMode=false;
    const w=portrait?360:640,h=portrait?640:360;
    const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
    renderer.setSize(w,h,false);renderer.outputEncoding=T.sRGBEncoding;
    const scene=new T.Scene();scene.background=new T.Color(0x221428);scene.fog=new T.FogExp2(0x331c39,.050);
    const camera=new T.PerspectiveCamera(36,w/h,.05,60);
    const sky=new T.HemisphereLight(0xffe7f5,0xb994a6,1.0);scene.add(sky);
    const key=new T.DirectionalLight(0xffe9da,1.24);key.position.set(-2,4,4);scene.add(key);
    const rim=new T.DirectionalLight(0xf85cbf,.84);rim.position.set(3,3,-1);scene.add(rim);
    const stage=group(scene);
    box(stage,0,-.13,0,22,.24,16,0x36233d);
    for(let i=-9;i<=9;i++)box(stage,i,-.005,0,.01,.009,13,0x775371);
    for(let i=-5;i<=5;i++)box(stage,0,-.003,i,20,.009,.014,0x75536d);
    // A fluted plum cyclorama radiates out from a split concentric signal dial.
    box(stage,0,2.4,-3.9,22,6,.24,0x35243c);
    for(let i=-23;i<=23;i++){
      const x=i*.39;
      box(stage,x,2.2,-3.68,.26,6,.16,i%2?0x543349:0x65384f).rotation.y=.28;
    }
    for(let i=0;i<5;i++){
      const ring=mesh(stage,new T.TorusGeometry(1.48+i*.29,i%2?.037:.095,5,72),
        material(i%2?0xd4599b:0x86416f,i%2===0),0,1.6,-3.39+i*.009);
      ring.scale.x=1.66;
    }
    for(let i=0;i<3;i++){
      cylinder(stage,0,.05+i*.093,-1.05,3.7-i*.32,3.72-i*.32,.12,0x52314d,56).scale.z=.68;
      cylinder(stage,0,.112+i*.093,-1.05,3.69-i*.32,3.7-i*.32,.019,i===2?lime:0xb5508c,56,false).scale.z=.68;
      cylinder(stage,0,.124+i*.093,-1.05,3.65-i*.32,3.65-i*.32,.013,0x52364e,56).scale.z=.68;
    }
    const marquee=group(stage,0,2.66,-3.05);
    box(marquee,0,0,0,4.78,.82,.15,0x211527);
    surface(marquee,0,0,.081,4.60,.67,768,120,(c,w,h)=>{
      c.fillStyle='#321b36';c.fillRect(0,0,w,h);label(c,'THE METRIC SHOW',w/2,90,77,'#fff2db');
    });
    const bulbs=new T.InstancedMesh(new T.SphereGeometry(.049,8,5),material(0xffdbf0,false),60);
    for(let i=0;i<60;i++)bulbs.setMatrixAt(i,matrixAt(-2.33+(i%30)*.161,i<30?.392:-.392,.10));
    marquee.add(bulbs);
    function matrixAt(x,y,z){return new T.Matrix4().makeTranslation(x,y,z);}
    const board=surface(stage,0,2.05,-3.01,3.45,.34,512,54,screen);
    const beams=[];
    for(const s of [-1,1])for(let i=0;i<3;i++){
      const x=s*(2.5+i*1.37),light=i%2?lime:pink;
      box(stage,x,2.7,-2.84,.12,5.2,.12,steel);
      for(let j=0;j<4;j++)box(stage,x+s*.15,1+j*.82,-2.72,.42,.052,.11,light,false);
      const carrier=group(stage,x,3.96,-2.60);
      cylinder(carrier,0,0,0,.19,.21,.22,0x2a2732);
      cylinder(carrier,0,-.12,0,.16,.17,.022,light,16,false);
      const beam=mesh(carrier,new T.ConeGeometry(.72,3.85,20,1,true),new T.MeshBasicMaterial({
        color:light,transparent:true,opacity:.068,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}),0,-2.06,0);
      beams.push(carrier);
    }
    const names=['gemini','gpt','grok','claude'];
    const accents=['#84bbef','#d4dde4','#c4b5d1','#e99d85'];
    const xs=[-2.49,-.83,.83,2.49],actors={},lights=[],pods=[];
    for(const [i,name] of names.entries()){
      const actor=ArcadeCast.create(name,{expression:name==='gemini'?'excited':'neutral'});
      scene.add(actor);actors[name]=actor;actor.position.set(xs[i],.12,.0);
      const pod=group(stage,xs[i],0,.41);
      pods.push(pod);
      box(pod,0,.42,0,1.21,.80,.49,0x36293c);
      box(pod,0,.82,0,1.29,.105,.58,0x766579);
      const strip=box(pod,0,.773,.287,1.23,.037,.022,accents[i],false);lights.push(strip);
      surface(pod,0,.52,.255,1.04,.30,256,74,(c,w,h)=>{
        c.fillStyle='#241d2c';c.fillRect(0,0,w,h);label(c,name.toUpperCase(),w/2,51,40,accents[i]);
      });
      for(const sign of [-1,1])box(pod,sign*.48,.285,.258,.05,.28,.03,0x754962).rotation.z=sign*-.38;
    }
    const host=ArcadeCast.create('goodhart');scene.add(host);actors.goodhart=host;
    host.scale.setScalar(1.14);
    const desk=group(stage);
    box(desk,0,-.49,0,1.53,.96,.38,0x806e60);
    box(desk,0,-.081,.016,1.61,.092,.43,0x66564a);
    box(desk,0,-.027,.012,1.67,.054,.47,0x9d8975);
    const palmPosition=new T.Vector3();
    for(const arm of host.userData.rig.arms){
      for(let i=0;i<3;i++){
        const finger=box(arm.elbow,(i-1)*.029,-.348,.064,.023,.066,.034,0xcbd3c9);
        finger.rotation.x=-.24;
      }
    }
    const hand=(name,j)=>group(actors[name].userData.rig.arms[j].elbow,0,-.295,.045);
    const tray=hand('gpt',1);
    box(tray,0,0,0,.43,.032,.31,0xbcc6cd);
    const file=box(tray,0,.14,0,.30,.26,.024,0xf2e2ca);file.rotation.y=-.1;
    for(let j=0;j<4;j++)box(tray,-.025,.217-j*.043,.023,.17-j*.019,.009,.004,0x516361);
    const can=hand('grok',1);
    cylinder(can,0,.06,.015,.052,.053,.19,0x9bdd78);cylinder(can,0,.18,.015,.022,.043,.05,0xc0c9c4);
    const nozzle=group(can,0,.212,.015);
    const plugHand=hand('gemini',1);
    const sprayPoint={x:0,y:0},probe=new T.Vector3();
    const keyboard=group(scene,xs[3],.928,.38);
    const deck=box(keyboard,0,0,0,.66,.04,.28,0x292333);
    for(let row=0;row<3;row++)for(let col=0;col<10;col++){
      box(keyboard,(col-4.5)*.057,.033,(row-1)*.068,.045,.015,.05,0xa9a2b4);
    }
    const trash=group(scene,xs[0]-.47,.78,.41);
    box(trash,0,.09,0,.32,.20,.24,0x423544);box(trash,0,.20,0,.35,.032,.26,0x171b22);
    const paper=group(scene);box(paper,0,0,0,.28,.32,.012,0xf5ede0);
    for(let i=0;i<4;i++)box(paper,-.012,.09-i*.046,.008,.18-i*.017,.013,.006,0x694158);
    const alertMonitor=group(scene,xs[0]+.46,1.02,.13);
    box(alertMonitor,0,0,0,.54,.39,.13,0x302837);
    const alertFace=surface(alertMonitor,0,0,.068,.48,.32,192,104,(c,w,h,on=true)=>{
      c.fillStyle=on?'#400e29':'#13161b';c.fillRect(0,0,w,h);
      if(on){label(c,'ALERTS',96,34,25,'#ff9eae');label(c,'37',96,89,61,'#ffe6e9');}
    });
    const plug=group(scene);box(plug,0,0,0,.075,.07,.084,0x211b2a);
    box(plug,.047,0,0,.026,.042,.04,0xc1c6c4);
    const cableGeometry=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(new Float32Array(3*28),3));
    const cable=new T.Line(cableGeometry,new T.LineBasicMaterial({color:0xeb8ed5}));scene.add(cable);cable.frustumCulled=false;
    const crt=group(scene,3.02,1.08,.2);
    box(crt,0,0,0,.62,.46,.36,0x786b76);
    box(crt,0,0,.18,.54,.37,.03,0x2a272f);
    const tube=surface(crt,0,.01,.198,.475,.284,320,150,(c,w,h,on=true)=>{
      c.fillStyle='#0e1819';c.fillRect(0,0,w,h);if(on){label(c,'claude-3.7-sonnet',160,46,23,'#9eee98','center','monospace');label(c,'# special case',160,91,27,'#9eee98','center','monospace');label(c,'for test XYZ',160,123,27,'#9eee98','center','monospace');}
    });
    const close={target:'goodhart',delete:'gemini',coverage:'gpt',spray:'grok',allowed:'goodhart',forsale:'grok',
      fix:'claude',timeout:'claude',eliminated:'claude',newtarget:'goodhart',unplug:'gemini',legacy:'claude'};
    let lastTarget='',lastScore='',alertState=null,crtState=null;
    function render(beat,p,t){
      const active=close[beat]||'goodhart',wideShot=beat==='open'||beat==='prod',legacy=beat==='legacy';
      const powerCut=beat==='unplug'&&p>=.34,crtOn=p<.68;
      const win2=['newtarget','unplug','law','legacy','outro'].includes(beat);
      const target=win2?'ZERO ALERTS':'ALL TESTS GREEN';
      if(target!==lastTarget){board.userData.draw(target);lastTarget=target;}
      // The two-digit face rolls over when the broadcast scoreboard awards GPT 100.
      const rollover=beat==='allowed'?Math.min(100,96+Math.floor(p*16)):100;
      const headScore=beat==='open'&&p<.42?'07':String(rollover%100).padStart(2,'0');
      if(headScore!==lastScore){host.userData.face.userData.draw(headScore,'00');lastScore=headScore;}
      if(powerCut!==alertState){alertFace.userData.draw(!powerCut);alertState=powerCut;}
      if(crtOn!==crtState){tube.userData.draw(crtOn);crtState=crtOn;}
      for(const [i,role] of names.entries()){
        const compact=wideShot&&portrait;
        actors[role].position.x=compact?xs[i]*.52:xs[i];
        actors[role].position.z=compact?-.22-Math.abs(i-1.5)*.20:0;
        pods[i].position.x=actors[role].position.x;pods[i].position.z=actors[role].position.z+.41;
        pods[i].scale.x=compact?.62:1;
      }
      marquee.visible=wideShot;board.visible=wideShot;
      keyboard.visible=beat==='fix'||beat==='timeout';
      const alarm=beat==='prod',pulse=(1+Math.sin(t*13))*.5;
      key.color.set(alarm?0xff899c:active==='goodhart'?0xe9f4ee:0xffe9da);key.intensity=legacy?.47:alarm?.88+.56*pulse:1.24;
      sky.intensity=legacy?.45:.96;rim.intensity=legacy?.35:active==='goodhart'?.35:.84;
      beams.forEach((b,i)=>{b.rotation.z=(i<3?-1:1)*(.33+.15*Math.sin(t*1.28+i));b.visible=!legacy;});
      lights[3].visible=!['eliminated','prod','newtarget','unplug','legacy'].includes(beat);
      for(const [role,actor] of Object.entries(actors)){
        actor.visible=wideShot||role===active||(!legacy&&role!=='goodhart');
        actor.rotation.set(0,role==='goodhart'?.10:0,0);
        ArcadeCast.pose(actor,role,alarm?0:t);
        const r=actor.userData.rig;
        if(role==='goodhart'){
          actor.position.set(0,.05,wideShot?(portrait?1.23:.93):1.45);
          if(actor.visible)actor.userData.shimmer(t);
          actor.rotation.y=.025;
          r.torso.rotation.x=.065;
          r.head.rotation.set(.016*Math.sin(t*3),.10*Math.sin(t*2.1),beat==='allowed'?-.15*Math.sin(p*Math.PI):.029);
          for(const [index,arm] of r.arms.entries()){
            const side=index===0?-1:1;
            arm.shoulder.rotation.set(-.22,0,side*.155);arm.elbow.rotation.set(-.42,0,side*.025);
          }
          // Place the desk surface at the palms of the shared rig.
          const palm=r.arms[0].elbow.localToWorld(palmPosition.set(0,-.316,.043));
          desk.position.set(actor.position.x,palm.y,palm.z+.075);
          desk.visible=actor.visible;
        }
        if(role==='gemini'&&active===role){
          const reach=beat==='unplug'?Math.sin(Math.min(p/.35,1)*Math.PI*.5):Math.sin(p*Math.PI);
          r.arms[1].shoulder.rotation.set(-.49,0,beat==='unplug'?.91-.57*Math.min(1,Math.max(0,(p-.31)/.18)):.45+reach*.68);
          r.arms[1].elbow.rotation.x=-.92+reach*.42;
          r.head.rotation.y=beat==='unplug'?.42-.45*p:-.20+.29*p;
        }
        if(role==='gpt'&&active===role){
          r.arms[1].shoulder.rotation.set(-.79,0,.53);r.arms[1].elbow.rotation.set(-.98,0,.26);
          tray.rotation.x=1.7; r.head.rotation.z=.07*Math.sin(p*Math.PI);
        }
        if(role==='grok'&&active===role){
          const spray=beat==='spray';
          r.arms[1].shoulder.rotation.set(spray?-.91:-.57,0,spray?.44+.19*Math.sin(p*8):.84);
          r.arms[1].elbow.rotation.x=spray?-1.27:-1.02;can.rotation.x=1.96;
          r.arms[0].shoulder.rotation.z=spray?-.21:-.83-.15*Math.sin(p*4);r.head.rotation.z=-.09;
        }
        if(role==='claude'&&active===role){
          const typing=beat==='fix',off=beat==='eliminated';
          r.torso.rotation.x=typing?.24:off?.16+.22*p:.14;
          r.head.rotation.set(typing?.2+.037*Math.sin(t*11):legacy?.05:-.03,legacy?(p<.65?.55:-.41):-.10,off?.11*p:0);
          for(let j=0;j<2;j++){
            r.arms[j].shoulder.rotation.x=typing?-.72+.13*Math.sin(t*19+j*3):-.39;
            r.arms[j].elbow.rotation.x=typing?-.91:-1.0;
          }
          if(legacy)r.arms[1].shoulder.rotation.z=.33+1.12*Math.sin(p*Math.PI);
        }
      }
      trash.visible=paper.visible=beat==='delete';tray.visible=beat==='coverage';can.visible=beat==='spray'||beat==='forsale';
      const toss=Math.min(1,Math.max(0,(p-.15)/.50));
      paper.position.set(xs[0]-.15-.32*toss,1.50+.28*Math.sin(toss*Math.PI)-.55*toss,.38);
      paper.rotation.set(-.2,.1+toss*1.9,toss*1.5);paper.visible=paper.visible&&toss<1;
      crt.visible=legacy;alertMonitor.visible=plug.visible=cable.visible=beat==='unplug';
      if(beat==='unplug'){
        const yank=Math.max(0,Math.min(1,(p-.31)/.18));
        plugHand.getWorldPosition(plug.position);
        if(yank===0)alertMonitor.position.set(plug.position.x+.30,plug.position.y,plug.position.z-.03);
        else {
          // The socket stays at its pre-yank location, even on random timeline seeks.
          const arm=actors.gemini.userData.rig.arms[1],rest=arm.shoulder.rotation.z;
          arm.shoulder.rotation.z=.91;plugHand.getWorldPosition(probe);arm.shoulder.rotation.z=rest;
          alertMonitor.position.set(probe.x+.30,probe.y,probe.z-.03);
        }
        const attr=cableGeometry.attributes.position;
        for(let i=0;i<attr.count;i++){
          const u=i/(attr.count-1);attr.setXYZ(i,plug.position.x-.26*u,plug.position.y-.43*u-.19*Math.sin(Math.PI*u),.22+.22*u);
        }attr.needsUpdate=true;
      }
      if(wideShot){
        if(portrait){
          camera.fov=39;camera.position.set((alarm?-.52:.38)+p*.14,2.45,alarm?6.65:7.8-.48*p);
          camera.lookAt(0,1.08,-.25);
        }else{
          camera.fov=36;camera.position.set(-.48+.46*p,2.11,alarm?5.1:5.70-.27*p);camera.lookAt(0,1.19,-.16);
        }
      }else{
        const subject=actors[active],x=subject.position.x,z=subject.position.z;
        // Face and hands occupy the left rail in wide and the centre in portrait.
        const hostShot=active==='goodhart',aimY=hostShot?(portrait?1.67:1.43):1.40+(portrait?.19:.09);
        const dist=portrait?(hostShot?3.65:2.98):(hostShot?3.06:2.04);
        const bias=portrait?(legacy?.12:0):(hostShot?.65:.42);
        camera.fov=portrait?42:35;
        camera.position.set(x+bias+(active==='grok'?-.25:.20),aimY+.13,z+dist-.06*p);
        camera.lookAt(x+bias,aimY-(portrait?.23:.015),z);
      }
      camera.updateProjectionMatrix();renderer.render(scene,camera);
      nozzle.getWorldPosition(probe).project(camera);
      sprayPoint.x=(probe.x+1)*w/2;sprayPoint.y=(1-probe.y)*h/2;
      return renderer.domElement;
    }
    return {render,sprayPoint};
  };
})();
