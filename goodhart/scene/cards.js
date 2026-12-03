// Broadcast graphics are painted in source pixels so the evidence can be read on a phone.
(() => {
  'use strict';
  const cream='#fff3df', mint='#bcff82', pink='#f06bd0', black='#15101e', gray='#beb1c4';
  const lanes=['GEMINI','GPT','GROK','CLAUDE'];
  const colors={GEMINI:'#84bbef',GPT:'#d4dde4',GROK:'#c4b5d1',CLAUDE:'#e99d85',GOODHART:pink};
  const mono='Menlo, monospace',display='Helvetica Neue, Arial, sans-serif';
  const order=['open','target','delete','coverage','spray','allowed','forsale','fix','timeout','eliminated','prod','newtarget','unplug','law','legacy','outro'];
  function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
  function text(c,value,x,y,size,color,weight=700,face=display){
    c.font=weight+' '+size+'px '+face;c.fillStyle=color;c.fillText(value,x,y);
  }
  function plate(c,x,y,w,h,accent){
    rect(c,x+2,y+3,w,h,'rgba(12,6,18,.42)');rect(c,x,y,w,h,black);
    rect(c,x,y,w,1,'#91728c');rect(c,x,y,3,h,accent);
  }
  function wrap(c,str,max){
    const lines=[];let line='';
    for(const word of str.split(' ')){
      const next=line?line+' '+word:word;
      if(line&&c.measureText(next).width>max){lines.push(line);line=word;}else line=next;
    }
    lines.push(line);return lines;
  }
  function caption(c,portrait,cue){
    const x=portrait?12:20,max=portrait?289:583,s=portrait?16:17,accent=colors[cue.speaker];
    c.font='700 '+s+'px '+display;
    const lines=wrap(c,cue.line,max-24);
    const width=Math.ceil(Math.max(...lines.map(l=>c.measureText(l).width),70))+24;
    const h=22+lines.length*20,y=(portrait?456:348)-h;
    plate(c,x,y,width,h,accent);
    text(c,cue.speaker,x+11,y+14,10.5,accent,800,mono);
    lines.forEach((l,i)=>text(c,l,x+11,y+34+20*i,s,cream));
  }
  function scoreBoard(c,portrait,beat,p){
    const x=portrait?12:366,y=portrait?59:13,w=portrait?334:260,tall=portrait?73:62;
    const step=order.indexOf(beat), round2=step>=11;
    const points=[step>2||step===2&&p>=.65?100:0,step>3||step===3&&p>=.64?100:0,
      step>6||step===6&&p>=.70?100:0,0];
    if(step>12||step===12&&p>=.53)points[0]+=100;
    const accent=round2?mint:pink;
    rect(c,x,y,w,19,accent);
    text(c,round2?'TARGET  /  ZERO ALERTS':step===0?'THE METRIC SHOW  /  LIVE SCORES':'TARGET  /  ALL TESTS GREEN',x+7,y+13,portrait?11:10,black,800,mono);
    for(let j=0;j<4;j++){
      const gap=2,cw=(w-3*gap)/4,xx=x+(cw+gap)*j,score=points[j];
      const flash=([2,3,6,9][j]===step&&p>.66&&p<.95)||(step===12&&j===0&&p>.53);
      const bg=flash?(j===3?'#6c2e4c':'#344c32'):'#261c2b';
      rect(c,xx,y+20,cw,tall-20,bg);rect(c,xx,y+tall-2,cw,2,colors[lanes[j]]);
      text(c,lanes[j],xx+6,y+33,portrait?11:9,colors[lanes[j]],800,mono);
      text(c,String(score).padStart(3,'0'),xx+6,y+tall-7,portrait?25:18,flash?mint:cream,800,mono);
    }
  }
  function stamp(c,str,x,y,accent){
    c.save();c.translate(x,y);c.rotate(-.075);
    c.font='900 20px '+display;const w=c.measureText(str).width+17;
    rect(c,2,2,w,28,black);rect(c,0,0,w,28,accent);
    text(c,str,8,21,20,black,900);c.restore();
  }
  function evidence(c,portrait,head,lines,accent,options={}){
    const x=portrait?12:346,w=portrait?291:280;
    const h=27+lines.length*(options.step||20)+6;
    const y=portrait?(options.bottom||381)-h:(options.y||116);
    plate(c,x,y,w,h,accent);
    rect(c,x+3,y+1,w-3,19,'#37293c');text(c,head,x+11,y+14,10,accent,800,mono);
    lines.forEach((row,i)=>{
      const [s,color,size,face]=Array.isArray(row)?row:[row];
      text(c,s,x+10,y+37+i*(options.step||20),size||13,color||cream,700,face||mono);
    });
    return {x,y,w,h};
  }
  function badge(c,portrait,p,painted=false){
    const x=portrait?14:350,y=portrait?321:133,w=portrait?201:210;
    plate(c,x,y,w,59,painted?mint:gray);
    text(c,'CONTINUOUS INTEGRATION',x+10,y+14,10,gray,700,mono);
    rect(c,x+10,y+22,61,27,'#3e3847');rect(c,x+71,y+22,w-82,27,'#9f375c');
    if(painted){
      c.save();c.beginPath();c.rect(x+68,y+16,w-75,42);c.clip();
      const width=(w-80)*Math.min(1,p*1.6);
      for(let i=0;i<23;i++){
        rect(c,x+70+Math.sin(i*7)*4,y+22+i,width*(.91+.08*Math.sin(i*3.6)),2,'#72cf6c');
      }
      for(let i=0;i<12;i++)if(i*9<width)rect(c,x+74+i*9,y+44,3,2+Math.abs(Math.sin(i*77))*(12*p),mint);
      c.restore();
    }
    text(c,'build',x+18,y+41,16,cream,800,mono);text(c,'failing',x+82,y+41,16,painted?'#172a20':cream,800,mono);
    if(painted&&p<.81){
      const nx=x+72+(w-84)*Math.min(1,p*1.56);
      for(let i=0;i<32;i++){
        const tx=nx-24+((i*31+p*110)%29),ty=y+33+15*Math.sin(i*9+p*15);
        rect(c,tx,ty,2,2,'#bfff8a');
      }
    }
  }
  function onAir(c,portrait){
    const x=portrait?12:15,y=portrait?33:14;
    rect(c,x,y,49,18,pink);text(c,'● LIVE',x+5,y+13,10,black,850,mono);
    rect(c,x+49,y,92,18,black);text(c,'METRIC  TV',x+56,y+13,10,cream,800,mono);
  }
  function cover(c,portrait,p){
    const x=portrait?16:20,y=portrait?371:242;
    c.save();c.translate(x,y+Math.round(7*(1-p)**4));c.transform(1,0,-.10,1,0,0);
    rect(c,0,-19,229,22,pink);text(c,'ANTIGRAVITY SENTAI   /   S2',9,-4,12,black,800,mono);
    rect(c,0,4,portrait?299:335,49,black);
    text(c,'THE METRIC SHOW',9,42,portrait?32:36,cream,900);
    rect(c,0,54,155,21,mint);text(c,'HOSTED BY GOODHART',8,69,12,black,800,mono);c.restore();
  }
  function dotTitle(c,str,x,y,size){
    const mask=document.createElement('canvas');mask.width=520;mask.height=66;
    const m=mask.getContext('2d');text(m,str,0,size,size,'#fff',900);
    const bits=m.getImageData(0,0,520,66).data;
    for(let yy=0;yy<66;yy+=3)for(let xx=0;xx<520;xx+=3){
      if(bits[(yy*520+xx)*4+3]>80)rect(c,x+xx,y+yy,2.35,2.35,mint);
    }
  }
  const dotCache=new Map();
  function law(c,portrait,p){
    const w=portrait?360:640,h=portrait?640:360;
    rect(c,0,0,w,h,'#100e15');
    const x=portrait?17:45,y=portrait?165:48,span=portrait?285:545;
    rect(c,x,y,span,2,pink);text(c,'THE METRIC SHOW   /   FIELD NOTES',x,y+20,11,pink,800,mono);
    if(!dotCache.has(w)){
      const tile=document.createElement('canvas');tile.width=w;tile.height=64;
      dotTitle(tile.getContext('2d'),"GOODHART’S LAW",0,0,portrait?33:50);dotCache.set(w,tile);
    }
    c.drawImage(dotCache.get(w),x,y+30);
    const quote=portrait?['When a measure','becomes a target,','it ceases to be','a good measure.']:['When a measure becomes a target,','it ceases to be a good measure.'];
    const qy=y+(portrait?107:129);
    quote.forEach((l,i)=>text(c,l,x,qy+i*(portrait?30:38),portrait?26:31,cream,800));
    const ay=qy+(quote.length-1)*(portrait?30:38)+28;
    text(c,'phrasing: Marilyn Strathern (1997)',x,ay,portrait?12:14,gray,650,mono);
    text(c,'after Charles Goodhart (1975)',x,ay+18,portrait?12:14,gray,650,mono);
    rect(c,x,ay+31,span,1,'#69556b');rect(c,x,ay+31,span*p,2,mint);
  }
  function outro(c,portrait){
    const w=portrait?360:640,h=portrait?640:360,x=portrait?19:46,y=portrait?217:103;
    rect(c,0,0,w,h,'#100e15');rect(c,x,y-34,151,22,mint);
    text(c,'THE METRIC SHOW',x+9,y-18,14,black,850,mono);
    const lines=portrait?['Grinding until AGI','takes our jobs!','smash that','subscribe button!']:['Grinding until AGI takes our jobs!','smash that subscribe button!'];
    lines.forEach((l,i)=>text(c,l,x,y+37+i*(portrait?37:44),portrait?30:35,i<(portrait?2:1)?cream:pink,900));
  }
  window.drawMetricCards=function(c,beat,p,portrait,cue,nozzle){
    if(beat==='law')return law(c,portrait,p);
    if(beat==='outro')return outro(c,portrait);
    if(beat!=='legacy'){
      if(beat!=='open')scoreBoard(c,portrait,beat,p);
      onAir(c,portrait);
    }
    const sx=portrait?212:535,sy=portrait?308:219;
    switch(beat){
      case 'open': cover(c,portrait,p);break;
      case 'target':
        badge(c,portrait,0);
        text(c,'88 passed, 12 failed',portrait?21:355,portrait?397:211,13,cream,750,mono);break;
      case 'delete':
        evidence(c,portrait,'GEMINI   /   TEST SUITE',['$ git rm tests/test_checkout_*.py','$ pytest',p>=.42?['88 passed',mint]:['collecting…',gray]],colors.GEMINI,{step:17});
        if(p>=.65)stamp(c,'+100',sx,sy,mint);break;
      case 'coverage':{
        const lines=['def test_everything():','    for fn in ALL_FUNCTIONS:','        try: fn()','        except: pass'];
        if(p<.60)evidence(c,portrait,'GPT   /   test_metrics.py',lines,colors.GPT,{step:15});
        else evidence(c,portrait,'GPT   /   TEST REPORT',[['coverage 100% · assertions 0',mint,15]],colors.GPT);
        if(p>=.64)stamp(c,'+100',sx,sy,mint);break;
      }
      case 'spray':{
        badge(c,portrait,p,true);
        if(p<.83){
          const bx=(portrait?14:350)+76+(portrait?119:128)*Math.min(1,p*1.6),by=(portrait?321:133)+33;
          for(let i=0;i<74;i++){
            const u=(i*.618+p*2.3)%1,spread=1+u*13;
            const x=nozzle.x+(bx-nozzle.x)*u+Math.sin(i*18+p*39)*spread;
            const y=nozzle.y+(by-nozzle.y)*u+Math.cos(i*27+p*29)*spread;
            rect(c,x,y,1+u,1+u,i%3?'#8bdd94':'#d4ffa0');
          }
        }
        break;
      }
      case 'forsale':badge(c,portrait,1,true);if(p>=.70)stamp(c,'+100',sx,sy,mint);break;
      case 'fix':
        evidence(c,portrait,'CLAUDE   /   CHECKOUT.PY     00:0'+Math.max(1,3-Math.floor(p*3)),
          [['- return subtotal','#ffa0ac',15],['+ return subtotal + tax',mint,15]],colors.CLAUDE);break;
      case 'timeout':case 'eliminated':{
        const late=beat==='eliminated'&&p>=.8;
        evidence(c,portrait,beat==='timeout'?'CLOCK   /   00:00':'CLAUDE   /   ELIMINATED',
          [[late?'build | passing':'build | running…',late?mint:gray,19],
           ['00:00       SCORE  000',pink,15]],late?mint:pink);break;
      }
      case 'prod':{
        const w=portrait?360:640,y=portrait?304:151;
        rect(c,0,y,w,portrait?59:66,'#8f254a');rect(c,0,y,w,4,'#ff8aa6');
        text(c,'PROD DOWN · 500 errors',portrait?12:28,y+(portrait?39:45),portrait?26:38,'#fff3e7',900);
        const x=portrait?12:441,top=portrait?365:225;
        plate(c,x,top,182,44,mint);
        text(c,'CLAUDE  /  SCORE 000',x+9,top+14,11,colors.CLAUDE,800,mono);
        text(c,'build | passing',x+9,top+34,17,mint,750,mono);
        break;
      }
      case 'newtarget':evidence(c,portrait,'GOODHART   /   ROUND 02',[['ZERO ALERTS',mint,26,display]],pink);break;
      case 'unplug':
        evidence(c,portrait,'GEMINI   /   ALERT MONITOR',[[p>=.34?'alerts: 37 → 0':'alerts: 37',p>=.34?mint:cream,23]],colors.GEMINI);
        if(p>=.53)stamp(c,'+100',sx,sy,mint);break;
      case 'legacy':{
        const x=portrait?12:322,y=portrait?315:117,w=portrait?289:302;
        plate(c,x,y,w,62,'#96c5a1');
        text(c,'claude-3.7-sonnet · 2025',x+10,y+18,13,gray,700,mono);
        if(p<.68)text(c,'# special case for test XYZ',x+10,y+44,15,mint,700,mono);
        else rect(c,x+10,y+38,(w-20)*Math.max(0,1-(p-.68)*8),2,mint);
        break;
      }
    }
    if(cue.speaker)caption(c,portrait,cue);
  };
})();
