// Rigid, vertex-painted arcade figures. Coordinates in each actor's rest pose face +Z.
(() => {
  'use strict';
  const T = window.THREE;
  const cloth = new T.MeshLambertMaterial({vertexColors:true, flatShading:true, side:T.DoubleSide});
  const ink = new T.MeshBasicMaterial({vertexColors:true, side:T.DoubleSide});
  const skin = 0xf0ba99, skinShade = 0xc58c76, black = 0x202027;
  const chrome = 0xaebbc2, steel = 0x768892, deepSteel = 0x394a50;
  const moss = 0x176847, pine = 0x144a36;

  // Bake the rigid pieces of each joint into a single mesh per material.
  const parts = new Map();
  function joint(parent,x=0,y=0,z=0){
    const g=new T.Group();
    g.position.set(x,y,z); parent.add(g); return g;
  }
  function triangle(parent,a,b,c,color,unlit=false){
    if(!parts.has(parent)) parts.set(parent,[{p:[],c:[]},{p:[],c:[]}]);
    const data=parts.get(parent)[Number(unlit)];
    data.p.push(...a,...b,...c);
    const tint=new T.Color(color);
    for(let i=0;i<3;i++) data.c.push(tint.r,tint.g,tint.b);
  }
  function panel(parent,verts,color,unlit=false){
    for(let j=1;j<verts.length-1;j++) triangle(parent,verts[0],verts[j],verts[j+1],color,unlit);
  }
  function finish(){
    for(const [part,batches] of parts){
      batches.forEach(({p,c},i)=>{
        if(!p.length) return;
        const geo=new T.BufferGeometry();
        geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
        geo.setAttribute('color',new T.Float32BufferAttribute(c,3)); geo.computeVertexNormals();
        const m=new T.Mesh(geo,i?ink:cloth); m.castShadow=true; m.receiveShadow=true;
        part.add(m);
      });
    }
    parts.clear();
  }
  // Octagonal rings keep a broad flat front with cut-away temples, shoulders and shins.
  const corners=[[-.68,1],[.68,1],[1,.56],[1,-.6],[.65,-1],[-.65,-1],[-1,-.6],[-1,.56]];
  function loft(parent,rows,color){
    const rings=rows.map(([y,w,d,x=0,z=0])=>corners.map(([u,v])=>[x+u*w,y,z+v*d]));
    for(let i=1;i<rings.length;i++){
      const lo=rings[i-1],hi=rings[i];
      for(let j=0;j<8;j++) panel(parent,[lo[j],lo[(j+1)%8],hi[(j+1)%8],hi[j]],color);
    }
    panel(parent,rings[0].slice().reverse(),color);
    panel(parent,rings[rings.length-1],color);
  }
  function band(parent,x,y,z,w,h,d,color){
    loft(parent,[[y-h/2,w/2,d/2,x,z],[y+h/2,w/2,d/2,x,z]],color);
  }
  function polygon(parent,points,z,color,unlit=false){
    panel(parent,points.map(([x,y])=>[x,y,z]),color,unlit);
  }
  function badgeStar(parent,x,y,z,r,color,points=5){
    for(let k=0;k<points*2;k++){
      const vertex=j=>{
        const a=Math.PI*.5+j*Math.PI/points, s=(j%2?.42:1)*r;
        return [x+Math.cos(a)*s,y+Math.sin(a)*s,z];
      };
      triangle(parent,[x,y,z],vertex(k),vertex(k+1),color,true);
    }
  }
  function disc(parent,x,y,z,r,sides,color){
    for(let i=0;i<sides;i++){
      const pt=j=>[x+r*Math.cos(j*2*Math.PI/sides),y+r*Math.sin(j*2*Math.PI/sides),z];
      triangle(parent,[x,y,z],pt(i),pt(i+1),color);
    }
  }
  const kit={
    thor:{jacket:0x62323c,pants:0x33343e,sleeve:0x593440,boots:0x473b39,hand:skin},
    stark:{jacket:0x201d27,pants:0x28303b,sleeve:0x201d27,boots:0x2f2828,hand:skin},
    banner:{jacket:0xe5dfcd,pants:0x423e48,sleeve:0xe5dfcd,boots:0x463833,hand:skin},
    doom:{jacket:moss,pants:deepSteel,sleeve:steel,boots:steel,hand:chrome,head:chrome},
    captain:{jacket:0x233e5a,pants:0x27374a,sleeve:0x345273,boots:0x63453b,hand:0x664636,head:skin},
    claude:{jacket:0xb33739,pants:0x53414a,sleeve:0xa93335,boots:0x302c2a,hand:0xefd2be,head:0xefd2be,tie:0xb6593e},
    gpt:{jacket:0x555860,pants:0x424650,sleeve:0x555860,boots:0x282830,hand:0xffdfd1,head:0xffdfd1,tie:0x363a47},
    gemini:{jacket:0x2855a1,pants:0x294982,sleeve:0x2e61ab,boots:0x472f2d,hand:0xe8c3a8,head:0xe8c3a8,tie:0xd83837},
    grok:{jacket:0x252b32,pants:0x303439,sleeve:0x292c34,boots:0x222429,hand:0xf1cdc1,head:0xf1cdc1},
  };
  function mask(head){
    loft(head,[[-.18,.17,.13,0,-.025],[-.10,.234,.20,0,-.028],[.19,.225,.195,0,-.025],[.30,.154,.16,0,-.030],[.345,.06,.06,0,-.058]],pine);
    polygon(head,[[-.192,-.09],[-.189,.12],[-.125,.22],[0,.25],[.137,.21],[.191,.10],[.183,-.11],[0,-.20]],.167,0x192f28);
    loft(head,[[-.161,.082,.040,0,.154],[-.110,.154,.053,0,.164],[.022,.174,.056,0,.159],[.142,.167,.052,0,.165],[.205,.092,.04,0,.153]],chrome);
    for(const s of [-1,1]){
      panel(head,[[s*.013,.085,.228],[s*.15,.123,.210],[s*.154,.077,.221],[s*.044,.036,.238]],deepSteel);
      panel(head,[[s*.023,.088,.245],[s*.145,.117,.227],[s*.139,.095,.235],[s*.038,.064,.245]],0x171c1b,true);
      panel(head,[[s*.01,.101,.239],[s*.154,.138,.209],[s*.119,.170,.208],[s*.014,.139,.234]],0xc9d6d5);
      panel(head,[[s*.143,.040,.224],[s*.17,.029,.199],[s*.13,-.095,.221],[s*.073,-.076,.236]],steel);
      for(const xx of [.08,.122]) disc(head,s*xx,.15,.225,.008,5,0x5e6e70);
    }
    const nose=[0,.092,.244], tip=[0,-.003,.291];
    panel(head,[nose,[-.034,-.02,.231],tip],0xc3d1cf);
    panel(head,[nose,tip,[.034,-.02,.231]],steel);
    polygon(head,[[-.097,-.077],[-.074,-.046],[.073,-.046],[.096,-.077],[.046,-.064],[-.046,-.064]],.235,0x252e32,true);
    polygon(head,[[-.081,-.097],[.081,-.097],[.055,-.134],[-.059,-.134]],.223,0xc6d1d0);
  }
  function human(head,role){
    loft(head,[[-.165,.067,.073,0,.020],[-.117,.119,.113,0,.012],[.02,.153,.131],[.147,.151,.129],[.204,.113,.107]],skin);
    for(const s of [-1,1]){
      band(head,s*.15,.008,0,.046,.087,.050,skinShade);
      const y=.047;
      polygon(head,[[s*.024,y+.015],[s*.119,y+.022],[s*.114,y-.014],[s*.035,y-.012]],.135,role==='claude'?0x685150:0xe6d5c7);
      polygon(head,[[s*.031,y+.006],[s*.111,y+.014],[s*.103,y-.007],[s*.035,y-.004]],.139,0xf5f0e3,true);
      band(head,s*.066,y+.002,.143,.030,.026,.008,role==='gpt'?0xeaffff:0x39434a);
      panel(head,[[s*.018,.075,.148],[s*.121,.104,.131],[s*.118,.079,.142],[s*.036,.061,.149]],role==='captain'?0x4a3f39:0x31262a);
    }
    panel(head,[[0,.060,.144],[-.025,-.025,.146],[.003,-.017,.184]],skin);
    panel(head,[[0,.060,.144],[.003,-.017,.184],[.023,-.024,.147]],skinShade);
    const mouthLift=role==='gemini'?.019:0;
    polygon(head,[[-.059,-.067],[-.009,-.056],[.048,-.059+mouthLift],[.023,-.073],[-.037,-.074]],.137,0x815650);
    if(role==='captain'){
      loft(head,[[.076,.161,.127,0,-.021],[.140,.172,.140],[.222,.141,.117],[.256,.079,.081]],0x2f526e);
      for(const s of [-1,1]){
        band(head,s*.141,.017,-.011,.049,.169,.167,0x324c60);
        polygon(head,[[s*.015,.094],[s*.141,.113],[s*.140,.070],[s*.109,.067],[s*.031,.07]],.151,0x355771);
        polygon(head,[[s*.153,-.027],[s*.146,-.084],[s*.071,-.144],[s*.073,-.109]],.095,0x59483d);
      }
      polygon(head,[[-.043,.131],[-.009,.201],[.009,.201],[.044,.131],[.025,.131],[0,.178],[-.022,.131]],.144,0xe1e6df);
      band(head,0,.151,.147,.048,.010,.004,0xe1e6df);
    }
  }
  // Fixed planar faces are legible at arcade resolution. The lower eyelid,
  // fringe contour and nose ridge are all separate from the head's flatter planes.
  function fringe(head,outline,crest,tint,light){
    const ridge=[crest[0],crest[1],.174];
    for(let i=0;i<outline.length;i++){
      const a=outline[i],b=outline[(i+1)%outline.length];
      triangle(head,[a[0],a[1],.146],[b[0],b[1],.146],ridge,i===0?light:tint);
    }
  }
  // Cross-sections follow the path tangent. A lock can bend over a temple
  // without flattening into a triangle when the camera sees it in profile.
  function sweptLock(head,path,tint){
    const sections=path.map(([x,y,z,width,depth],i)=>{
      const prev=path[Math.max(0,i-1)],next=path[Math.min(path.length-1,i+1)];
      const dx=next[0]-prev[0],dy=next[1]-prev[1],len=Math.hypot(dx,dy)||1;
      return Array.from({length:6},(_,j)=>{
        const a=j*Math.PI/3, r=width*Math.cos(a);
        return [x-r*dy/len,y+r*dx/len,z+depth*Math.sin(a)];
      });
    });
    for(let i=1;i<sections.length;i++){
      for(let k=0;k<6;k++){
        const j=(k+1)%6;
        panel(head,[sections[i-1][k],sections[i-1][j],sections[i][j],sections[i][k]],tint);
      }
    }
    panel(head,sections[0].slice().reverse(),tint);
    panel(head,sections[sections.length-1],tint);
  }
  function hairCut(head,role){
    const h=0x232328, light=0x393840;
    const top=.233;
    if(role==='claude'){
      // The scalp recedes behind the front hairline, exposing the forehead.
      loft(head,[[.046,.154,.108,0,-.047],[.162,.162,.121,0,-.029],[.227,.141,.132],[.247,.084,.093]],0x302e32);
      for(const side of [-1,1]){
        panel(head,[[side*.126,.164,.108],[side*.161,.146,.054],[side*.148,.026,.054],[side*.132,.072,.095]],0x39373a);
      }
      // Broad brushed-back waves share a continuous hairline. The only long
      // descending curl sits over the outer corner of the viewer-right brow.
      sweptLock(head,[[-.149,.094,.052,.005,.009],[-.145,.157,.087,.025,.030],[-.110,.204,.095,.041,.043],[-.041,.227,.083,.043,.049],[.020,.237,.035,.030,.049],[.055,.232,-.031,.012,.030]],h);
      sweptLock(head,[[-.133,.159,.104,.009,.010],[-.091,.200,.116,.026,.036],[-.018,.224,.114,.037,.042],[.049,.240,.094,.041,.048],[.088,.235,.036,.031,.044],[.118,.213,-.021,.009,.028]],0x29282c);
      sweptLock(head,[[.012,.211,.108,.013,.018],[.056,.236,.110,.035,.047],[.101,.229,.116,.043,.046],[.134,.198,.128,.034,.041],[.143,.164,.143,.024,.029],[.125,.136,.148,.015,.019],[.092,.127,.146,.003,.004]],h);
    }else if(role==='grok'){
      loft(head,[[.043,.156,.118,0,-.051],[.151,.170,.143,0,-.021],[.237,.147,.132,-.015],[.258,.088,.088,-.023]],h);
      sweptLock(head,[[.042,.234,.037,.021,.044],[-.017,.242,.085,.049,.061],[-.078,.219,.115,.050,.047],[-.115,.160,.136,.037,.039],[-.139,.084,.119,.004,.008]],0x29282d);
      sweptLock(head,[[-.050,.220,.024,.014,.035],[.009,.254,.063,.042,.057],[.077,.233,.105,.046,.051],[.113,.183,.137,.032,.035],[.088,.123,.151,.004,.009]],h);
      sweptLock(head,[[.062,.216,.019,.021,.035],[.118,.227,.052,.034,.047],[.156,.197,.069,.037,.035],[.168,.153,.095,.021,.027],[.178,.111,.095,.002,.006]],0x303035);
      sweptLock(head,[[-.043,.240,.011,.024,.033],[-.093,.241,.009,.039,.040],[-.147,.210,.012,.026,.034],[-.180,.176,-.005,.015,.024],[-.202,.184,-.021,.003,.008]],h);
    }else{
      loft(head,[[.072,.158,.137,0,-.025],[.153,.171,.152,0,-.010],[top,.144,.133,-.010],[top+.027,.083,.067,-.022]],h);
    }
    if(role==='gpt'){
      fringe(head,[[-.162,.111],[-.150,.205],[-.066,.247],[.044,.234],[-.005,.186],[-.108,.095]],[-.073,.190],h,light);
      fringe(head,[[.026,.227],[.102,.229],[.155,.187],[.155,.073],[.095,.104],[.048,.158]], [.099,.173],h,light);
    }else if(role==='gemini'){
      fringe(head,[[-.152,.112],[-.127,.206],[.024,.244],[.130,.228],[.081,.175],[-.039,.171]], [.042,.202],h,light);
      fringe(head,[[.094,.224],[.158,.207],[.161,.094],[.110,.124]], [.133,.169],h,light);
    }
  }
  function frontierHead(head,role,expression){
    const excited=role==='gemini' && expression==='excited';
    const face=kit[role].head, gpt=role==='gpt', claude=role==='claude', grok=role==='grok';
    const shadow=claude?0xbc8e81:role==='gemini'?0xc29378:0xd5a295;
    loft(head,[[-.165,claude?.082:.071,.082,0,.024],[-.112,.131,.117,0,.013],[.020,.155,.139],[.146,.156,.137],[.205,.122,.110]],face);
    for(const sign of [-1,1]){
      band(head,sign*.152,.010,0,.046,.093,.061,face);
      const mark=(points,z,color)=>polygon(head,points.map(([x,y])=>[sign*x,y]),z,color,true);
      if(claude){
        panel(head,[[sign*.129,.021,.129],[sign*.146,-.025,.099],[sign*.084,-.088,.132],[sign*.103,-.015,.140]],shadow);
        mark([[.018,.067],[.137,.067],[.114,.016],[.029,.024]],.144,0xa37d72);
        mark([[.023,.052],[.131,.057],[.113,.022],[.050,.017]],.149,0xf1e7dc);
        mark([[.058,.053],[.097,.055],[.098,.033],[.086,.021],[.069,.021],[.058,.034]],.153,0x614837);
        mark([[.029,.057],[.128,.063],[.122,.051],[.041,.047]],.157,0x574740);
        mark([[.020,.080],[.132,.088],[.126,.113],[.027,.106]],.149,0x282126);
      }else if(gpt){
        mark([[.018,.035],[.021,.067],[.043,.094],[.081,.103],[.120,.089],[.137,.058],[.127,.019],[.046,.011]],.145,0x302c33);
        mark([[.027,.038],[.030,.065],[.047,.087],[.079,.095],[.114,.080],[.129,.055],[.118,.023],[.048,.018]],.149,0xfffaf3);
        mark([[.052,.030],[.050,.067],[.064,.086],[.088,.085],[.102,.068],[.105,.039],[.093,.024],[.066,.023]],.154,0x69b8d2);
        mark([[.066,.067],[.079,.079],[.090,.067],[.089,.040],[.076,.031],[.066,.045]],.158,0x344f64);
        mark([[.056,.070],[.064,.083],[.073,.077],[.069,.062]],.161,0xffffff);
        mark([[.019,.115],[.052,.138],[.100,.137],[.127,.122],[.090,.124],[.052,.124]],.152,0x363038);
      }else if(grok){
        mark([[.025,.047],[.109,.082],[.132,.075],[.111,.039],[.054,.028]],.147,0xffeee2);
        mark([[.063,.046],[.086,.063],[.096,.058],[.091,.039],[.075,.035]],.151,0x3c3c44);
        mark([[.017,.067],[.124,.102],[.130,.083],[.042,.047]],.157,0x24232a);
      }else if(excited){
        // Widen the same warm iris. An angular white glint reads at sprite size.
        mark([[.018,.040],[.025,.075],[.063,.100],[.107,.096],[.137,.071],[.129,.031],[.091,.012],[.050,.020]],.145,0x40312e);
        mark([[.026,.044],[.035,.072],[.066,.091],[.104,.088],[.128,.068],[.120,.036],[.088,.021],[.054,.025]],.148,0xfff8e9);
        mark([[.051,.047],[.053,.074],[.069,.087],[.092,.085],[.106,.066],[.103,.042],[.085,.026],[.065,.030]],.151,0x855d36);
        mark([[.065,.046],[.066,.068],[.082,.079],[.095,.068],[.095,.045],[.082,.034]],.154,0x432f29);
        badgeStar(head,sign*.065,.074,.159,.015,0xfff9d3,4);
        mark([[.018,.110],[.044,.138],[.090,.146],[.131,.122],[.095,.129],[.052,.123]],.149,0x372c2a);
      }else{
        mark([[.024,.056],[.131,.055],[.121,.026],[.101,.014],[.053,.019]],.145,0xfff2df);
        mark([[.059,.055],[.102,.055],[.097,.033],[.086,.022],[.067,.030]],.150,0x594a3d);
        mark([[.020,.080],[.131,.077],[.132,.050],[.111,.049],[.026,.055]],.154,face);
        mark([[.020,.062],[.134,.058],[.126,.050],[.036,.052]],.159,0x473832);
        mark([[.025,.098],[.118,.106],[.131,.095],[.030,.085]],.147,0x372c2a);
      }
    }
    const baseY=claude?-.036:-.024, noseZ=claude?.199:.176;
    panel(head,[[-.012,.084,.148],[-.026,baseY,.150],[.003,baseY+.007,noseZ],[.008,.087,.154]],face);
    panel(head,[[.008,.087,.154],[.003,baseY+.007,noseZ],[.029,baseY,.154]],shadow);
    if(claude){
      polygon(head,[[-.081,-.075],[-.026,-.066],[.070,-.069],[.075,-.076],[-.022,-.077]],.145,0x78574e,true);
    }else if(gpt){
      polygon(head,[[-.069,-.048],[0,-.061],[.068,-.046],[.048,-.085],[.015,-.101],[-.017,-.096],[-.046,-.080]],.145,0x995c57,true);
      polygon(head,[[-.055,-.056],[.005,-.065],[.055,-.053],[.035,-.072],[-.029,-.074]],.148,0xfff6e6,true);
    }else if(grok){
      const smile=[[-.071,-.055],[-.059,-.077],[-.037,-.084],[-.012,-.070],[0,-.052],[.012,-.071],[.032,-.082],[.054,-.074],[.067,-.056]];
      for(let i=1;i<smile.length;i++){
        const a=smile[i-1],b=smile[i];
        polygon(head,[a,b,[b[0],b[1]-.010],[a[0],a[1]-.010]],.147,0x533a40,true);
      }
    }else if(excited){
      polygon(head,[[-.085,-.041],[-.052,-.052],[.023,-.054],[.081,-.035],[.067,-.078],[.038,-.105],[-.005,-.116],[-.050,-.097]],.145,0x673b3b,true);
      polygon(head,[[-.072,-.050],[-.046,-.057],[.025,-.060],[.067,-.045],[.050,-.066],[-.037,-.072]],.148,0xfff8eb,true);
      polygon(head,[[-.027,-.095],[.006,-.085],[.039,-.086],[.022,-.102],[-.004,-.106]],.150,0xe88986,true);
    }else{
      polygon(head,[[-.067,-.071],[-.011,-.073],[.037,-.063],[.069,-.046],[.054,-.067],[.009,-.082],[-.032,-.080]],.146,0x805448,true);
    }
    hairCut(head,role);
  }
  function flightJacket(torso){
    const shell=0x292b34, rim=0x424652, rib=0x202127;
    // Blouson overhang sits below the belt; the shirt is visible all the way down.
    loft(torso,[[-.096,.196,.157],[-.05,.224,.174],[.13,.220,.167],[.33,.255,.165]],shell);
    polygon(torso,[[-.105,.490],[.107,.490],[.080,-.041],[-.068,-.041]],.180,0x58606f);
    polygon(torso,[[-.046,.440],[.003,.470],[.044,.437],[.021,.393],[.058,.072],[.011,.017],[-.029,.078],[-.016,.394]],.187,0xd9dde6);
    polygon(torso,[[-.016,.394],[.018,.392],[.052,.080],[.009,.029]],.188,0xb9c2d2);
    for(const s of [-1,1]){
      // Two standing collar blades, thick enough to read when seen in profile.
      const foot=[s*.076,.413,.170], tip=[s*.149,.648,.119], outer=[s*.225,.559,.026];
      panel(torso,[foot,tip,outer,[s*.244,.452,.026]],rim);
      panel(torso,[[s*.111,.457,-.095],[s*.113,.589,-.086],tip,outer,[s*.237,.454,-.03]],shell);
      panel(torso,[foot,[s*.060,-.052,.190],[s*.202,-.068,.183],[s*.231,.367,.153],outer],shell);
      panel(torso,[foot,[s*.062,-.054,.193],[s*.068,-.054,.194],[s*.086,.407,.175]],0x4d5059);
      band(torso,s*.151,-.062,.177,.161,.050,.018,rib);
      band(torso,s*.154,.074,.191,.118,.103,.021,0x2d3038);
      panel(torso,[[s*.088,.132,.205],[s*.218,.142,.200],[s*.208,.099,.204],[s*.095,.092,.210]],rim);
    }
    // Front patch has the chunky crossed strokes and bar of the drawn xAI mark.
    polygon(torso,[[.097,.203],[.182,.207],[.179,.276],[.097,.272]],.192,0xe0e3e5);
    polygon(torso,[[.103,.212],[.148,.264],[.164,.267],[.118,.212]],.194,0x262830,true);
    polygon(torso,[[.108,.250],[.120,.249],[.148,.213],[.133,.215]],.195,0x262830,true);
    polygon(torso,[[.160,.216],[.172,.217],[.171,.263],[.158,.254]],.195,0x262830,true);
  }
  function sleeveSponsors(shoulder,elbow,side){
    const thread=0xebedf1;
    // Both sponsors face out from the upper arm, following the sleeve as it lifts.
    const patch=joint(shoulder,side*.124,-.114,0);
    patch.rotation.y=side*Math.PI/2;
    const patchWidth=side<0?.183:.137;
    band(patch,0,0,0,patchWidth,.091,.033,0x353842);
    const z=.019;
    loft(shoulder,[[-.245,.079,.085],[-.177,.104,.109],[-.043,.134,.120],[.036,.096,.092]],0x2c2e37);
    loft(elbow,[[-.275,.061,.072],[-.253,.069,.076],[-.210,.071,.075]],0x202128);
    loft(elbow,[[-.219,.071,.075],[-.21,.075,.079]],0x4b4d56);
    if(side===-1){
      // Italic stroke lettering on the anatomical right sleeve.
      const paths=[
        [[.9,1],[.18,1],[0,.82],[.12,.61],[.80,.44],[.88,.19],[.72,0],[0,0]],
        [[0,0],[0,1],[.73,1],[.89,.84],[.89,.64],[.68,.49],[0,.49]],
        [[0,0],[.44,1],[.90,0]], [[.13,.31],[.74,.31]],
        [[.89,.95],[.27,1],[0,.78],[0,.24],[.17,.02],[.87,0]],
        [[.88,1],[0,1],[0,0],[.9,0]], [[0,.5],[.7,.5]],
        [[0,.96],[.99,0]], [[0,0],[.40,.47],[.86,.90],[1.22,1.1]],
      ];
      const cells=[0,1,2,2,3,4,4,5,5], width=.024, height=.036;
      for(let i=0;i<paths.length;i++){
        const line=paths[i].map(([u,v])=>[-.082+(cells[i]*1.10+u+v*.17)*width,-.018+v*height]);
        for(let j=1;j<line.length;j++){
          const [ax,ay]=line[j-1],[bx,by]=line[j],len=Math.hypot(bx-ax,by-ay);
          const nx=-(by-ay)*.0029/len,ny=(bx-ax)*.0029/len;
          polygon(patch,[[ax+nx,ay+ny],[bx+nx,by+ny],[bx-nx,by-ny],[ax-nx,ay-ny]],z,thread,true);
        }
      }
    }else{
      const red=0xf04948;
      // Separate convex pieces preserve the open air under each wing.
      for(const sign of [-1,1]){
        const emblem=coords=>polygon(patch,coords.map(([x,y])=>[sign*x,y]),z,red,true);
        emblem([[0,.040],[.030,.037],[.030,.029],[0,.032]]);
        emblem([[.030,.037],[.060,.027],[.055,.021],[.030,.029]]);
        emblem([[0,.024],[.029,.022],[.028,.011],[0,.013]]);
        emblem([[.029,.022],[.052,.015],[.039,.006],[.028,.011]]);
      }
      polygon(patch,[[-.014,.017],[.014,.017],[.007,-.018],[0,-.041],[-.006,-.019]],z,red,true);
    }
  }
  function scientistHead(head,role){
    human(head,role);
    const stark=role==='stark', hair=stark?0x32241f:0x41332e;
    loft(head,[[.107,.153,.134,0,-.009],[.179,.164,.139],[.221,.141,.126],[.245,.085,.085,-.019]],hair);
    if(stark){
      fringe(head,[[-.15,.137],[-.107,.212],[-.065,.251],[.098,.229],[.144,.184],[.031,.171]],[-.051,.208],hair,0x563e30);
      for(const side of [-1,1]){
        polygon(head,[[0,-.046],[side*.049,-.038],[side*.083,-.057],[side*.065,-.065],[side*.031,-.056],[0,-.054]],.148,hair);
        polygon(head,[[side*.077,-.076],[side*.059,-.113],[0,-.131],[0,-.110],[side*.044,-.099]],.132,hair);
      }
      polygon(head,[[-.017,-.081],[.018,-.081],[.011,-.099],[-.01,-.099]],.141,hair);
    }else{
      for(let i=0;i<5;i++){
        const x=(i-2)*.061, y=.169+.015*Math.cos(i*2);
        loft(head,[[y-.041,.034,.034,x,.092],[y,.050,.050,x,.093],[y+.052,.035,.033,x-.02,.063]],i%2?hair:0x503f35);
      }
      for(const side of [-1,1]){
        const x=side*.078;
        band(head,x,.083,.158,.123,.012,.012,0x372e33);
        band(head,x,.017,.158,.119,.009,.012,0x372e33);
        for(const edge of [-1,1])band(head,x+edge*.059,.05,.158,.009,.072,.012,0x372e33);
      }
      band(head,0,.066,.157,.044,.010,.012,0x372e33);
    }
  }
  function regalia(torso,role){
    if(role==='doom'){
      const back=[[-.27,.50,-.15],[-.39,-.56,-.33],[0,-.67,-.44],[.39,-.56,-.33],[.27,.50,-.15]];
      for(let j=0;j<4;j++) triangle(torso,[0,.52,-.15],back[j],back[j+1],j%2===0?pine:moss);
      for(const s of [-1,1]){
        panel(torso,[[s*.15,.51,-.14],[s*.32,.46,-.10],[s*.48,-.52,-.22],[s*.35,-.57,.01],[s*.23,.40,.145]],s<0?moss:pine);
        disc(torso,s*.176,.414,.177,.045,8,chrome);
      }
      for(let j=0;j<7;j++){
        const x=(j-3)*.041;
        band(torso,x,.382+.024*(x/.13)**2,.187,.046,.015,.017,chrome);
      }
      loft(torso,[[-.30,.282,.190],[-.04,.215,.15]],moss);
      band(torso,0,.010,0,.447,.090,.336,0x303c3a);
      disc(torso,0,.012,.183,.045,8,steel);
    }else if(role==='thor'){
      for(const side of [-1,1]){
        polygon(torso,[[side*.04,.50],[side*.13,.47],[side*.075,.36],[0,.414]],.176,0x4f252c);
      }
      band(torso,0,.03,0,.41,.065,.30,0x29272a);
    }else if(role==='stark'){
      polygon(torso,[[-.105,.49],[.10,.49],[.065,.448],[-.045,.439]],.155,0x27282b);
    }else if(role==='banner'){
      loft(torso,[[-.25,.247,.169],[.05,.207,.156]],0xe5dfcd);
      polygon(torso,[[-.11,.486],[.11,.486],[.052,.042],[-.052,.042]],.177,0x827877);
      for(let i=0;i<6;i++)band(torso,0,.118+i*.061,.181,.11+i*.009,.012,.003,0x49475a);
      for(const side of [-1,1]){
        band(torso,side*.032,.267,.183,.012,.42,.003,0x434654);
        polygon(torso,[[side*.10,.49],[side*.17,.449],[side*.122,.402],[side*.15,.379],[side*.055,.151]],.183,0xf5ecdd);
      }
    }else if(role==='captain'){
      badgeStar(torso,0,.343,.196,.106,0xe6e8db);
      for(const s of [-1,1]){
        panel(torso,[[s*.16,.489,.162],[s*.216,.463,.138],[s*.137,.013,.155],[s*.100,.014,.164]],0x72503d);
        polygon(torso,[[s*.075,.283],[s*.198,.322],[s*.179,.271],[s*.091,.246]],.177,0xa4aeb4);
      }
      band(torso,0,.012,0,.454,.079,.335,0x5c4134);
    }else{
      const tie=kit[role].tie;
      if(tie){
        const shirt=role==='gpt'?0xd8d6d4:0xf5e9db;
        polygon(torso,[[-.138,.476],[.138,.476],[.094,.194],[0,.049],[-.092,.194]],.175,shirt);
        if(role==='claude')for(const sign of [-1,1]){
          polygon(torso,[[sign*.091,.466],[sign*.109,.464],[sign*.086,.171],[sign*.066,.147]],.178,0x322c2c);
        }
        polygon(torso,[[-.038,.427],[0,.455],[.038,.427],[.014,.385],[.046,.174],[0,.135],[-.034,.176],[-.011,.385]],.183,tie);
        for(const s of [-1,1]){
          polygon(torso,[[s*.055,.462],[s*.205,.445],[s*.129,.334],[s*.142,.310],[s*.049,.190]],.180,role==='gemini'?0x3973b2:role==='claude'?0x78645a:0x66666e);
        }
        band(torso,-.140,.252,.184,.087,.106,.008,0xf2f0e7);
        if(role==='claude') badgeStar(torso,-.140,.259,.193,.039,0xd56744,9);
        else if(role==='gemini') badgeStar(torso,-.140,.257,.193,.039,0x278dee,4);
        else {disc(torso,-.140,.257,.193,.026,8,0x445061);disc(torso,-.140,.257,.195,.014,6,0xe8e9e6);}
      }else{
        flightJacket(torso);
      }
    }
  }
  function shield(forearm){
    const holder=joint(forearm,.025,-.13,.154);
    const rings=[[.359,.010,0x9c343a],[.300,.043,0xe8e3d6],[.247,.069,0xad3840],[.188,.087,0x385372]];
    for(let r=0;r<rings.length;r++){
      const [outer,z,color]=rings[r], next=rings[r+1]||[0,.107];
      const at=(rad,depth,k)=>[rad*Math.cos(k*Math.PI/8),rad*Math.sin(k*Math.PI/8),depth];
      for(let j=0;j<16;j++) panel(holder,[at(outer,z,j),at(outer,z,j+1),at(next[0],next[1],j+1),at(next[0],next[1],j)],color);
    }
    badgeStar(holder,0,0,.110,.16,0xe9e9dd);
  }
  function create(role,{expression='neutral'}={}){
    if(!Object.hasOwn(kit,role)) throw new Error('Unknown arcade cast role: '+role);
    const colors=kit[role], actor=new T.Group(), body=joint(actor), hips=joint(body,0,.96,0);
    const torso=joint(hips), head=joint(torso,0,.703,0), arms=[], legs=[];
    loft(hips,[[-.10,.211,.137],[.091,.198,.144]],colors.pants);
    loft(torso,[[.02,.190,.148],[.162,.217,.160],[.388,.266,.170],[.475,.249,.146],[.518,.110,.099]],colors.jacket);
    band(torso,0,.533,0,.16,.14,.16,role==='doom'?steel:skinShade);
    if(role==='doom') mask(head);
    else if(role==='thor'){
      human(head,role);
      loft(head,[[.09,.16,.144,0,-.01],[.19,.172,.154],[.238,.126,.12]],0xa57747);
      for(const side of [-1,1]){
        sweptLock(head,[[side*.08,.199,.112,.067,.034],[side*.153,.12,.087,.053,.04],[side*.164,-.01,.040,.048,.047],[side*.15,-.194,.011,.042,.038],[side*.174,-.244,.051,.009,.011]],0xc29965);
        polygon(head,[[0,-.119],[side*.117,-.06],[side*.097,-.13],[0,-.166]],.113,0x8c683f);
      }
    }
    else if(role==='captain') human(head,role);
    else if(role==='stark'||role==='banner') scientistHead(head,role);
    else frontierHead(head,role,expression);
    regalia(torso,role);
    for(const s of [-1,1]){
      const hip=joint(hips,s*.119,-.037,0), knee=joint(hip,0,-.414,.008);
      loft(hip,[[-.431,.085,.084],[-.271,.097,.101],[-.03,.111,.127]],colors.pants);
      loft(knee,[[-.372,.070,.075],[-.17,.088,.094],[-.015,.085,.086]],colors.pants);
      loft(knee,[[-.506,.095,.136,0,.043],[-.428,.098,.142,0,.052],[-.380,.079,.086],[-.251,.085,.090]],colors.boots);
      if(role==='doom') band(knee,0,-.058,.084,.115,.12,.040,chrome);
      legs.push({hip,knee});
      const shoulder=joint(torso,s*.247,.405,0), elbow=joint(shoulder,0,-.307,0);
      loft(shoulder,[[-.317,.075,.078],[-.183,.093,.100],[-.049,.126,.116],[.036,.09,.090]],colors.sleeve);
      loft(elbow,[[-.262,.063,.066],[-.141,.079,.08],[-.025,.077,.077]],colors.sleeve);
      const hand=joint(elbow,0,-.26,0);
      loft(hand,[[-.119,.062,.042],[-.050,.073,.043],[.005,.056,.048]],colors.hand);
      if(role==='doom'){
        for(let finger=0;finger<3;finger++) band(hand,(finger-1)*.045,-.149,0,.034,.069,.055,chrome);
        band(hand,s*.070,-.044,.004,.048,.078,.066,chrome);
        loft(shoulder,[[-.117,.117,.12],[-.045,.139,.134],[.044,.103,.100]],steel);
        loft(elbow,[[-.228,.081,.079],[-.177,.094,.089]],chrome);
      }
      if(role==='grok') sleeveSponsors(shoulder,elbow,s);
      if(role==='captain' && s===1) shield(elbow);
      arms.push({shoulder,elbow});
    }
    if(role==='thor'){
      const hammer=joint(arms[0].elbow,0,-.305,.06);
      hammer.rotation.x=-.85;
      band(hammer,0,-.08,0,.056,.34,.062,0x795437);
      band(hammer,0,-.27,0,.32,.17,.18,0x9aa7af);
      for(const side of [-1,1])band(hammer,side*.14,-.27,0,.025,.148,.186,0xd8dbd9);
    }
    if(role==='claude'){
      const paper=joint(arms[0].elbow,.01,-.28,.06);
      paper.rotation.x=-.75;
      band(paper,0,0,0,.20,.26,.014,0xebddc1);
      for(let j=0;j<3;j++) band(paper,0,.05-j*.039,.008,.12-j*.017,.008,.003,steel);
    }
    actor.userData.rig={hips,torso,head,arms,legs}; actor.name=role;
    finish();
    const heights={claude:1.88,gemini:1.83,gpt:1.73,grok:1.73};
    if(heights[role]){
      // Calibrate the rest pose before action offsets (hover, crouch, steps).
      const bounds=new T.Box3().setFromObject(body);
      const scale=heights[role]/(bounds.max.y-bounds.min.y);
      body.scale.setScalar(scale); body.position.y=-bounds.min.y*scale;
      actor.userData.standingHeight=heights[role];
    }
    pose(actor,role,0); return actor;
  }
  function pose(actor,role,t){
    const {hips,torso,head,arms,legs}=actor.userData.rig;
    const slow=Math.sin(t*2.4), shake=Math.sin(t*15.8), step=Math.sin(t*6.8);
    const isDoom=role==='doom', isReader=role==='claude';
    const panic=T.MathUtils.smoothstep(t,0,.48);
    hips.position.y=.96+(isDoom?-.047+.017*Math.abs(step):role==='gpt'?.075+.039*slow:isReader?-.058:0);
    hips.position.x=isDoom?.043*step:0;
    torso.rotation.x=isReader?.17:role==='grok'?.10:0;
    torso.rotation.z=isDoom?.050*shake:0;
    head.rotation.y=role==='gemini'?.23+.12*slow:isReader?-.19:role==='captain'?-.20+.08*slow:isDoom?-.10+.05*step:0;
    head.rotation.x=isReader?.20:role==='grok'?-.085:0;
    for(let j=0;j<2;j++){
      const {shoulder,elbow}=arms[j], {hip,knee}=legs[j], s=j===0?-1:1;
      hip.rotation.z=s*(isDoom?.21+.07*s*step:.065);
      hip.rotation.x=isDoom?-.20+s*.21*step:isReader?-.29:role==='gpt'?s*.13:role==='grok'?s*.17:0;
      knee.rotation.x=isDoom?.25+Math.abs(step)*.11:isReader?.37:0;
      shoulder.rotation.x=0; elbow.rotation.x=0;
      if(isDoom){
        shoulder.position.y=.405+.11*panic;
        shoulder.rotation.z=s*(.23+panic*(2.19+.065*shake));
        elbow.rotation.z=s*(.12+panic*(.59+.083*Math.sin(t*15+j)));
      }else{
        shoulder.rotation.z=s*(role==='gpt'?.42:role==='gemini'&&j===0?1.16+.09*slow:.16);
        elbow.rotation.z=s*(role==='gemini'&&j===0?.47:.1);
        shoulder.rotation.x=isReader?-.39:role==='captain'&&j===1?-.16:role==='gpt'?-.14:0;
        elbow.rotation.x=isReader?-1.11:role==='grok'&&j===1?-1.48:role==='captain'&&j===1?-.28:-.14;
      }
    }
  }
  window.ArcadeCast={create,pose};
})();
