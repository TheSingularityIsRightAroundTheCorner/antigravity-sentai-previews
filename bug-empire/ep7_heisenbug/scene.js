window.buildEpisode=({scene,portrait:P,frame,hero,project})=>{
  racks(scene);
  const red=ranger(scene,'claude'),gray=ranger(scene,'gpt'),bug=player(scene,0x758271);
  const camo=[0xbcc8a8,0x536756,0x9ba787,0x394a4b,0xcfd0a2];
  box(bug.head,0,0,0,.36,.46,.33,camo[2]);
  for(let i=0;i<120;i++){
    const h=i<30,g=h?bug.head:bug.body;
    box(g,((i*7)%11-5)*(h?.03:.04),h?((i*11)%13-6)*.031:1.30+((i*11)%13-6)*.043,h?.17:.195,.075,.071,.025,camo[(i*13+Math.floor(i/9))%5]);
  }
  sign(bug.body,.113,1.39,.229,.16,.19,'ID','#152535','#fff4da');
  const pixels=Array.from({length:72},(_,i)=>box(scene,0,0,0,.11,.11,.11,camo[i%5]));
  const screen=group(scene,-.66,2.47,-1.55);
  box(screen,0,0,0,2.38,.61,.13,navy);
  const displays=['ERROR','ONLINE','42   03:14:07'].map((v,i)=>sign(screen,0,0,.08,2.19,.43,v,i?'#85ffd1':'#ff534a'));
  const cell=group(scene,.68,0,.1);
  const pane=mesh(cell,cube,new T.MeshBasicMaterial({color:0x70efff,transparent:true,opacity:.13,depthWrite:false}),0,1.13,0);
  pane.scale.set(1.19,2.26,.94);
  for(const x of [-.6,.6])for(const z of [-.47,.47])box(cell,x,1.13,z,.022,2.26,.022,0x98f1fb,false);
  for(const y of [.02,2.26])box(cell,0,y,0,1.23,.035,.99,0x87cadb);
  sign(cell,0,2.32,.50,1.21,.25,'test_case','#b2ffeb');
  const lamp=group(scene,-.74,1.29,.42);
  box(lamp,0,0,0,.49,.17,.19,gold);sign(lamp,0,0,.11,.47,.14,'DEBUG');
  const cone=facet(lamp,[[.25,.06],[2.6,.91],[2.6,-.91],[.25,-.06]],0,.005,cream,false);
  cone.material=new T.MeshBasicMaterial({color:cream,opacity:.28,transparent:true});
  const sparks=Array.from({length:17},()=>box(scene,0,0,0,.023,.13,.02,gold,false));
  return ({beat:b,f,t})=>{
    red.hide();gray.hide();
    const a=b==='intro',bad=b==='trouble',fix=b==='fix',tag=b==='tag',dark=tag||fix&&f>=24;
    const edge=ease(f,34,53),seen=a?f<10||f>=43:bad?f<12||f>=32&&f<43:dark;
    const flash=bad&&f>=43&&f<62,freeze=tag||fix&&f>=67;
    const x=a?1.02:bad?.86:.68;
    bug.root.visible=seen;bug.root.position.set(x,0,.1);bug.pose(freeze?0:t);
    bug.arms[0].arm.rotation.z=a?-2.3+.31*Math.sin(13*t):-.29;
    bug.head.rotation.z=freeze?-.25:.13;
    const q=a?(f-9)/12:bad&&f>=43?(f-43)/7:bad?(f-11)/15:-1;
    pixels.forEach((o,i)=>{
      o.visible=q>=0&&q<1||freeze&&i<14;
      o.position.set(x+(freeze?.46*Math.sin(i*4):.18*Math.sin(i)+q*1.97*Math.cos(i*13)),.22+(i*17%31)/18+(freeze?0:q*Math.sin(i)*1.21),.44);
      o.scale.setScalar(freeze?.065:.135*(1-clamp(q)));
    });
    screen.visible=!a||f>=43;screen.scale.setScalar(freeze?.78:1);screen.position.x=freeze?-.99:-.66;
    choose(displays,dark?2:seen||bad&&f>=62?0:1);
    lamp.visible=flash;sparks.forEach((o,i)=>{
      const u=((f+i*5)%13)/13;o.visible=bad&&f>=62;
      o.position.set(.91+u*Math.sin(i*3)*.68,1.47+u*Math.cos(i)*.88-u*u,-1.89);o.rotation.z=i;
    });
    cell.visible=tag||fix&&f>=59;cell.position.y=tag?0:4*(1-ease(f,59,67));
    if(a)frame(lerp(1.05,-(P?.59:1.38),edge)-1.4*(1-ease(f,0,15)),1.36,P?4.24:6.22,0,.07);
    if(bad){
      if(f<39){hero.pose(-1.19,.17,t,.48);hero.actor.rotation.y=-.77+2*ease(f,2,12);}
      else gray.pose(-1.27,.16,t,.83);
      frame(0,1.38,P?4.19:6.12,0,.08);
    }
    if(fix||tag){
      if(fix&&f<28)hero.pose(-1.18,.18,t,.88);
      else if(fix&&f<59){red.pose(-1.46,.1,t,.51);red.rig.head.rotation.y=-.65;}
      else gray.pose(-.83,.16,t,fix?1:.17);
      frame(0,1.35,P?4.16:5.87,-.035,.064);
    }
    scene.children.filter(o=>o.isHemisphereLight).forEach(o=>o.intensity=dark?.32:.92);
    return c=>{
      if(seen&&!freeze){
        const [cx,cy]=project(bug.body,0,1,0);
        if(Math.abs(cx-c.canvas.width/2)<c.canvas.width*.29){
          c.save();c.beginPath();c.rect(cx-39,cy-86,78,165);c.clip();c.filter='blur(3px)';c.drawImage(c.canvas,0,0);c.restore();
        }
      }
      if(dark){rect(c,0,0,c.canvas.width,c.canvas.height,'#06183339');badge(c,14,P?94:13,'CAM OFF   /   LOG','#86edc5');}
    };
  };
};
