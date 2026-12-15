// Actors face +Z. All transforms are evaluated from the edit, including random seeks.
const T=THREE;
T.ColorManagement.legacyMode=false;
const tau=2*Math.PI, clamp=x=>Math.max(0,Math.min(1,x)), lerp=(a,b,p)=>a+(b-a)*p;
function ease(p,a=0,b=1){const x=clamp((p-a)/(b-a));return x*x*(3-2*x);}
const cube=new T.BoxGeometry(),materials=new Map();
function mat(color,lit=true){
  const key=color+'/'+lit;
  if(!materials.has(key))materials.set(key,lit?new T.MeshLambertMaterial({color,flatShading:true}):new T.MeshBasicMaterial({color}));
  return materials.get(key);
}
function add(parent,obj,x=0,y=0,z=0){parent.add(obj);obj.position.set(x,y,z);return obj;}
function group(parent,x,y,z){return add(parent,new T.Group(),x,y,z);}
function mesh(parent,geo,material,x,y,z){return add(parent,new T.Mesh(geo,material),x,y,z);}
function box(parent,x,y,z,w,h,d,color,lit=true){
  const obj=mesh(parent,cube,mat(color,lit),x,y,z);obj.scale.set(w,h,d);return obj;
}
function oval(parent,x,y,z,w,h,d,color){
  const obj=mesh(parent,new T.SphereGeometry(1,10,7),mat(color),x,y,z);obj.scale.set(w,h,d);return obj;
}
function drum(parent,x,y,z,r1,r2,h,color,n=12,lit=true){
  return mesh(parent,new T.CylinderGeometry(r1,r2,h,n),mat(color,lit),x,y,z);
}
function facet(parent,pts,z,depth,color,lit=true){
  const shape=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)));
  return mesh(parent,new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false}),mat(color,lit),0,0,z);
}
function link(obj,a,b,width){
  const start=new T.Vector3(...a),end=new T.Vector3(...b),dir=end.clone().sub(start);
  obj.position.copy(start).lerp(end,.5);obj.scale.set(width,dir.length(),width);
  obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());
  return obj;
}
function bar(parent,a,b,width,color,lit=true){return link(box(parent,0,0,0,1,1,1,color,lit),a,b,width);}
function texture(w,h,paint){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  paint(canvas.getContext('2d'),w,h);
  const map=new T.CanvasTexture(canvas);map.encoding=T.sRGBEncoding;return map;
}
function sign(parent,x,y,z,w,h,str,fg='#fff4d8',bg='#152333',font='monospace'){
  const map=texture(512,Math.max(42,Math.round(512*h/w)),(c,W,H)=>{
    c.fillStyle=bg;c.fillRect(0,0,W,H);c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';
    c.font='900 '+Math.floor(H*.76)+'px '+font;c.fillText(str,W/2,H*.53,W*.92);
  });
  return mesh(parent,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,side:T.DoubleSide}),x,y,z);
}
function shadow(parent,x,z,w,d){
  const shade=mesh(parent,new T.CircleGeometry(1,32),new T.MeshBasicMaterial({color:0x071020,transparent:true,opacity:.42,depthWrite:false}),x,.016,z);
  shade.rotation.x=-Math.PI/2;shade.scale.set(w,d,1);return shade;
}
function floor(scene,color=0x425265){
  box(scene,0,-.08,0,30,.15,22,color);
  for(let i=-10;i<=10;i++){
    box(scene,i,0,0,.009,.004,17,0x273846);
    box(scene,0,0,i,22,.004,.009,0x273846);
  }
}
function ranger(scene,role){
  const actor=ArcadeCast.create(role,{expression:role==='gemini'?'excited':'neutral'});
  scene.add(actor);
  const rig=actor.userData.rig;
  if(role==='claude'){
    for(const child of rig.arms[0].elbow.children)if(child.isGroup&&child.position.x!==0)child.visible=false;
  }
  const shade=shadow(scene,0,0,.39,.20);
  return {actor,rig,pose(x,z,t,point=0){
    actor.visible=shade.visible=true;actor.position.set(x,0,z);actor.scale.setScalar(1.16);
    shade.position.set(x,.018,z);actor.rotation.set(0,.26,0);
    ArcadeCast.pose(actor,role,t);
    rig.torso.rotation.set(.025,0,-.04*point);
    rig.head.rotation.set(.025*Math.sin(4*t),.18+.12*point,.03*Math.sin(3*t));
    rig.arms.forEach(({shoulder,elbow},i)=>{
      shoulder.rotation.set(-.13,0,i?.15+1.29*point:-.22);
      elbow.rotation.set(i?-.31*(1-point):-.5,0,i?.14:-.11);
    });
  },hide(){actor.visible=shade.visible=false;}};
}
function studio(canvas,episode,portrait){
  const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
  renderer.outputEncoding=T.sRGBEncoding;renderer.setSize(canvas.width,canvas.height,false);
  const scene=new T.Scene(),aspect=canvas.width/canvas.height;
  scene.background=new T.Color(0x253e50);scene.fog=new T.Fog(0x20344a,11,30);
  const camera=new T.PerspectiveCamera(32,aspect,.035,80);
  scene.add(new T.HemisphereLight(0xfff5ea,0xb0a5b4,.92));
  for(const [color,power,x,y,z] of [[0xffe6ca,1.12,-4,6,4],[0xb0dfff,.89,4,3,-4]]){
    const light=new T.DirectionalLight(color,power);light.position.set(x,y,z);scene.add(light);
  }
  function frame(x,y,span,yaw=.07,tilt=.10,z=0){
    const distance=span/(2*aspect*Math.tan(camera.fov*Math.PI/360));
    const center=y-(portrait?.092*span/aspect:0);
    camera.position.set(x+distance*Math.sin(yaw)*Math.cos(tilt),center+distance*Math.sin(tilt),z+distance*Math.cos(yaw)*Math.cos(tilt));
    camera.lookAt(x,center,z);camera.updateMatrixWorld();
  }
  function project(obj,x=0,y=0,z=0){
    const v=obj.localToWorld(new T.Vector3(x,y,z)).project(camera);
    return [(v.x+1)*canvas.width/2,(1-v.y)*canvas.height/2];
  }
  const hero=episode.hero?ranger(scene,episode.hero):{hide(){}};
  const animate=window.buildEpisode({scene,portrait,frame,project,hero});
  return state=>{
    hero.hide();
    const overlay=animate(state);
    renderer.render(scene,camera);
    return {image:renderer.domElement,overlay};
  };
}

// A shared city block, seen at the crossing and on collection day.
function street(scene){
  floor(scene,0x41505d);
  scene.background=new T.Color(0xf6ab88);
  box(scene,0,.07,-2.30,26,.14,1.9,0x92949a);
  for(let i=-6;i<=6;i++){
    const x=i*2.15,h=4.1+1.3*Math.sin(i*13.9);
    box(scene,x,h/2,-4.7,2.1,h,2.8,[0xa25658,0x486576,0x405365,0xa97d64][(i+8)%4]);
    box(scene,x,h,-4.7,2.2,.13,2.94,0x273743);
    box(scene,x,.82,-3.28,1.7,1.46,.07,0x253342);
    box(scene,x,1.66,-3.20,1.94,.20,.32,i%2?0xd9694d:0x408482);
    for(const side of [-1,1])for(let j=0;j<3&&2.34+j*.84<h;j++){
      box(scene,x+side*.48,2.24+j*.84,-3.283,.67,.58,.064,0x223745);
      box(scene,x+side*.48,2.25+j*.84,-3.24,.56,.47,.02,(j+i)%3?0x72969d:0xffce96,false);
    }
    box(scene,x,.017,-1.40,2.02,.014,.041,0xffc168,false);
  }
  for(const x of [-4.5,3.7]){
    drum(scene,x,1.54,-2.2,.041,.065,2.91,0x213141);
    box(scene,x,3,-2.2,.59,.10,.22,0x283746);
    box(scene,x,2.94,-2.2,.48,.024,.18,0xffedbc,false);
  }
}
