window.buildEpisode=({scene,portrait:P,frame,hero})=>{
  arena(scene);
  const blue=ranger(scene,'gemini'),ref=player(scene,0x171c27),coin=group(scene);
  for(let i=-2;i<=2;i++)box(ref.body,i*.096,1.32,.195,.046,.59,.016,cream);
  for(const s of [-1,1])bar(ref.body,[s*.18,1.61,.22],[0,1.35,.23],.024,gold);
  wheel(ref.body,0,1.33,.246,.059,.04,0xbacbdd);box(ref.body,.057,1.34,.247,.12,.047,.035,0xbacbdd);
  const card=box(ref.arms[1].hand,0,0,.09,.24,.38,.035,0xffd511,false);
  wheel(coin,0,0,0,.336,.098,gold);
  for(const s of [-1,1]){
    wheel(coin,0,0,s*.055,.292,.025,cream);
    if(s===1){
      bar(coin,[-.17,0,.076],[-.04,-.14,.076],.064,0x099754,false);
      bar(coin,[-.04,-.14,.076],[.16,.16,.076],.064,0x099754,false);
    }else for(const k of [-1,1])bar(coin,[-.14,k*.14,-.076],[.14,-k*.14,-.076],.064,0xd33241,false);
  }
  const crumbs=Array.from({length:15},()=>box(scene,0,0,0,.044,.058,.043,gold));
  const board=group(scene),scores=['CI   PASS','CI   FAIL'].map((v,i)=>sign(board,0,0,0,2.21,.52,v,i?'#ff635f':'#83ffb1'));
  const casing=box(board,0,0,-.09,2.35,.65,.15,navy);
  const retry=group(scene);box(retry,0,.41,0,.79,.82,.53,navy);
  sign(retry,0,.63,.274,.76,.26,'RETRY');const button=drum(retry,0,.93,0,.35,.36,.22,0xe92e48);
  const twins=[0,1].map(i=>racer(scene,i)),lock=dispenser(scene),shield=group(scene);
  facet(shield,[[-.31,.41],[.31,.41],[.26,-.19],[0,-.46],[-.26,-.19]],0,.08,0xc0dae3);
  facet(shield,[[-.26,.35],[.26,.35],[.21,-.16],[0,-.39],[-.21,-.16]],.081,.01,0x254058);
  sign(shield,0,.02,.096,.42,.18,'FIFO');
  return ({beat:b,t,f})=>{
    blue.hide();
    const a=b==='intro',bad=b==='trouble',fix=b==='fix',tag=b==='tag',late=fix||tag;
    const fail=a?f>=26&&f<50:bad?f<27||f>=57:fix&&f<59;
    const drop=tag?1:fix?ease(f,56,66):0;
    board.position.set(a?.55:fix?.41:0,2.65,-.69);choose(scores,+fail);
    if(fix){
      const reveal=ease(f,0,11);
      board.position.set(.18,lerp(1.13,2.65,reveal),lerp(.57,-.69,reveal));
      casing.scale.y=lerp(2.6,1,reveal);
    }else casing.scale.y=1;
    retry.visible=bad;retry.position.set(-.51,0,.44);
    if(bad){
      const hit=f<29?Math.pow(Math.cos((f-4)*Math.PI/10),8):0;
      button.position.y=.93-.17*hit;blue.pose(-1.18,.19,t,.81-.54*hit);
      blue.actor.rotation.y=f>31?-.28:.62;
    }
    ref.root.position.set(a?.48:fix?1.82:tag?.73:.83,0,.16);
    ref.root.scale.setScalar(fix?.81:1);ref.pose(t);card.visible=bad&&f>=57;
    if(card.visible){ref.arms[1].arm.rotation.z=2.55;card.rotation.z=-2.55;}
    if(a&&f<12)ref.arms[0].elbow.rotation.x=-2.37;
    const flip=a?ease(f,22,30)+ease(f,46,54):bad?1-ease(f,24,31)+ease(f,54,61):fix?1+ease(f,53,62):2;
    coin.rotation.z=0;coin.rotation.y=Math.PI*flip;coin.position.set(ref.root.position.x-.37*drop,lerp(1.97*ref.root.scale.x,.235,drop)+.19*Math.abs(Math.sin(flip*Math.PI)),.44+.31*drop);
    crumbs.forEach((o,i)=>{
      const age=f-(a?(f<46?22:46):bad?(f<54?24:54):53),u=age/18;
      o.visible=!tag&&u>=0&&u<1;o.position.copy(coin.position);
      o.position.x+=Math.sin(i*9)*(.24+u*.48);o.position.y+=.13*Math.cos(i)-1.51*u*u;o.rotation.z=i+t*8;
    });
    lock.visible=fix&&f>=31;lock.position.set(.18,3*(1-ease(f,31,39)),-.19);
    lock.scale.setScalar(.81);
    const plant=ease(f,17,26);
    shield.visible=fix&&f>=11;shield.position.set(lerp(-.91,.18,plant),lerp(1.39,.46,plant),.55);
    shield.rotation.z=.22*(1-plant);
    twins.forEach((r,i)=>{
      const s=i?1:-1,swap=f<23?Math.cos(f*.27):1,sit=ease(f,43,53);
      r.root.visible=fix;r.root.scale.setScalar(.83);
      r.root.position.set(.18+s*.68*swap,0,-.22+s*.26*Math.sin(f*.27)*(f<23));
      r.act(t,f<23?Math.sin(15*t):0,f<23&&swap<0,sit,f>=43);
    });
    if(late)hero.pose(fix?-1.55:-.97,.13,t,fix?.84:.15);
    // Let the embedded coin deliver the line, then cut to the reply.
    if(tag&&f<43){
      coin.rotation.z=.09*Math.sin(f*.53)*Math.sin(Math.PI*f/43);
      frame(.36,.31,P?1.64:2.34,-.13,.14,.75);
    }else if(tag){
      coin.rotation.z=0;
      frame(-.97,1.40,P?2.14:3.46,.12,.06,.13);
    }else frame(fix?.18:a?.18:0,1.45,P?(fix?4.76:3.97):6.41,.01,.09);
    return c=>{if(bad&&f>=34&&f<38)rect(c,0,0,c.canvas.width,c.canvas.height,'rgba(255,255,255,'+(38-f)/4+')');};
  };
};
