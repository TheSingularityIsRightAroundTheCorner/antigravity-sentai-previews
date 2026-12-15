const ink='#111722',paper='#fff5df',mono='Menlo, monospace',sans='Helvetica Neue, Arial, sans-serif';
const lanes={GEMINI:'#84bbef',GPT:'#d4dde4',CLAUDE:'#e99d85'};
function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
function text(c,str,x,y,size,color,face=sans,weight=800,max=1000){
  c.font=weight+' '+size+'px '+face;c.fillStyle=color;c.fillText(str,x,y,max);
}
function plate(c,x,y,w,h,accent){
  rect(c,x+2,y+3,w,h,'#08091472');rect(c,x,y,w,h,ink);rect(c,x,y,w,1,'#88939a');rect(c,x,y,3,h,accent);
}
function wrap(c,str,max){
  const rows=[];let row='';
  for(const word of str.split(' ')){
    const next=row?row+' '+word:word;
    if(row&&c.measureText(next).width>max){rows.push(row);row=word;}else row=next;
  }
  rows.push(row);return rows;
}
function caption(c,portrait,speaker,str,color){
  const x=portrait?12:20,size=portrait?17:18;
  c.font='700 '+size+'px '+sans;
  const rows=wrap(c,str,portrait?263:552);
  const w=Math.ceil(Math.max(...rows.map(s=>c.measureText(s).width),speaker.length*7.2))+24;
  const h=23+rows.length*22,y=(portrait?456:347)-h;
  if(portrait&&(x+w+2>306||y+h+3>460))throw Error('Caption outside safe area: '+str);
  window.captionBottom=Math.max(window.captionBottom,y+h+3);
  window.captionRight=Math.max(window.captionRight,x+w+2);
  plate(c,x,y,w,h,color);text(c,speaker,x+11,y+15,11,color,mono);
  rows.forEach((row,i)=>text(c,row,x+11,y+37+i*22,size,paper,sans,700));
}
function badge(c,x,y,str,color,center=false){
  c.font='800 14px '+mono;
  const w=c.measureText(str).width+16;if(center)x-=w/2;
  rect(c,x+2,y+2,w,23,ink);rect(c,x,y,w,22,color);text(c,str,x+8,y+16,14,ink,mono);
}
function comic(c,str,x,y,size,color,angle=-.11){
  c.save();c.translate(x,y);c.rotate(angle);c.textAlign='center';
  c.font='1000 '+size+'px "Hiragino Kaku Gothic ProN",sans-serif';c.lineJoin='round';
  c.strokeStyle=ink;c.lineWidth=size*.16;c.strokeText(str,0,0);c.fillStyle=color;c.fillText(str,0,0);c.restore();
}
function title(c,ep,P){
  const x=P?17:19,y=P?57:16;
  c.save();c.translate(x,y);c.transform(1,0,-.08,1,0,0);
  rect(c,0,0,190,19,ep.color);text(c,'ANTIGRAVITY SENTAI',8,14,12,ink,mono);
  c.font='900 '+(P?29:26)+'px '+sans;
  const width=Math.min(P?286:269,c.measureText(ep.title).width+18);
  rect(c,0,20,width,40,ink);text(c,ep.title,8,50,P?29:26,paper,sans,900,width-16);
  rect(c,0,61,105,18,ep.color);text(c,'BUG EMPIRE',8,74,12,ink,mono);c.restore();
}
function endCard(c,ep,P,p){
  rect(c,0,0,640,640,'#10131d');
  const x=P?18:43,y=P?208:93;
  rect(c,x,y-25,P?285:509,3,ep.color);
  text(c,'ANTIGRAVITY SENTAI · BUG EMPIRE',x,y+1,P?15:21,ep.color,mono,800,P?282:508);
  text(c,'coming soon',x,y+23,15,paper,mono);
  if(p<.31)return;
  const rows=P?['Grinding until AGI','takes our jobs!','smash that','subscribe button!']:['Grinding until AGI takes our jobs!','smash that subscribe button!'];
  rows.forEach((l,i)=>text(c,l,x,y+70+i*(P?35:45),P?29:34,i<(P?2:1)?paper:ep.color,sans,900,P?283:550));
}
function drawCards(c,ep,state,P,overlay,gif){
  const {beat,p,f}=state;
  if(beat==='end')return endCard(c,ep,P,p);
  if(beat==='intro'&&f<(ep.titleFrames??Infinity))title(c,ep,P);
  if(overlay)overlay(c);
  if(gif){
    rect(c,0,312,640,48,ink);rect(c,0,312,640,3,ep.color);
    c.textAlign='center';text(c,ep.gif,320,345,24,paper,sans,800,598);return;
  }
  const lines=ep.lines.filter(([b,start,,,frames])=>b===beat&&f>=start&&f<start+frames);
  const line=lines.at(-1);
  if(line){
    const [,start,role,words]=line;
    if(role==='SQUAD'||role==='LAST')return;
    const speaker=ep.labels?.[role]|| (role==='BOTH'?'HEAD + incoming':role==='AMERICAN'?'GEMINI':role);
    caption(c,P,speaker,words,lanes[speaker]||ep.colors?.[role]||ep.color);
  }
}
