// space background: Milky Way, real star colours, a photographed Moon and Earth. it draws on whatever canvas it is given, so it runs in a worker
// (space.worker.js) and, in browsers that can't do that, on the page itself. space.js decides which.
// E: { W, H, dpr, inner, reduce, phone, base, pics, SC, state, canvas(w, h), meteor() }
export function space(cv,E){
  var inner=E.inner,reduce=E.reduce,SC=E.SC,state=E.state,hidden=false,g=cv.getContext('2d',{alpha:false}),W,H,dpr,S,sky,twk=[],pic={},ready=false,raf=0,last=0,slow=0,lite=E.phone,
      px=0,py=0,tx=0,ty=0,ang=0,met=null,tM=6,sat=null,tS=25,wp=[],BL={};
  var R=function(a,b){return a+Math.random()*(b-a)},G=function(){return(Math.random()+Math.random()+Math.random()+Math.random()-2)/2};
  function mk(w,h){return E.canvas(w,h)}
  function blob(rgb){if(BL[rgb])return BL[rgb];var c=mk(64,64),x=c.getContext('2d'),a=x.createRadialGradient(32,32,0,32,32,32);
    a.addColorStop(0,'rgba('+rgb+',1)');a.addColorStop(1,'rgba('+rgb+',0)');x.fillStyle=a;x.fillRect(0,0,64,64);return BL[rgb]=c}

  function buildSky(){
    sky=mk(S,S);var x=sky.getContext('2d'),m=S/2,i;x.fillStyle='#01020a';x.fillRect(0,0,S,S);if(pic.sky){x.globalAlpha=lite?.6:.8;x.drawImage(pic.sky,0,0,S,S);x.globalAlpha=1}
    var T=['170,200,255','210,225,255','255,255,255','255,244,214','255,214,170','255,180,150'],tw=[];
    for(i=0;i<(lite?1300:2600);i++){var u=Math.pow(Math.random(),5),s=.42+u*1.9,al=.28+.72*Math.pow(Math.random(),1.6),X=Math.random()*S,Y=Math.random()*S,c=T[Math.random()*6|0];
      if(s>1.25){var q=s*3.6;x.globalAlpha=al*.3;x.drawImage(blob(c),X-q,Y-q,q*2,q*2)}
      x.globalAlpha=al;x.fillStyle='rgb('+c+')';x.beginPath();x.arc(X,Y,s*.7,0,7);x.fill();
      if(s>1.5)tw.push({x:X-m,y:Y-m,s:s,f:'rgb('+c+')',ph:Math.random()*6.28,sp:R(.6,2)})}
    x.globalAlpha=1;twk=tw}

  // the planets, Milky Way and Earth are small pictures (public/sky), fetched once and drawn as layers
  function load(k,f){return fetch(E.base+'sky/'+f+'.webp').then(function(r){if(!r.ok)throw 0;return r.blob()}).then(function(b){return createImageBitmap(b)}).then(function(p){pic[k]=p},function(){})}
  function frame(dt){
    var s=dt/1000,t=performance.now()/1000,i,sy=SC.y,p=SC.p;px+=(tx-px)*.05;py+=(ty-py)*.05;
    g.fillStyle='#01020a';g.fillRect(0,0,W,H);
    if(!reduce&&!lite)ang+=s*.0009;
    g.save();g.translate(W*.55-px*10,H*.35-py*8-sy*.02);g.rotate(ang+p*.45);g.drawImage(sky,-S/2,-S/2);
    if(!lite&&!reduce)for(i=0;i<twk.length;i++){var q=twk[i];g.globalAlpha=(.35+.35*Math.sin(t*q.sp+q.ph))*(q.s>2?1:.7);g.fillStyle=q.f;g.beginPath();g.arc(q.x,q.y,q.s*.8,0,7);g.fill()}
    g.restore();g.globalAlpha=1;
    if(ready){
      var zs=1+p*.55,mr=(W<700?22:34)*zs;
      if(pic.moon)g.drawImage(pic.moon,W*.92-px*18-mr,H*.17-py*12-sy*.04-mr,mr*2,mr*2);
      if(pic.earth){var ew=Math.max(W+40,H*.95),eh=ew*pic.earth.height/pic.earth.width,ey=Math.min(1,p*2.2)*eh*1.1;g.drawImage(pic.earth,(W-ew)*.62-px*10,H-eh+ey,ew,eh)}}
    if(!reduce&&!lite){
      tM-=s*(1+SC.vel);if(tM<0&&!met){var a=R(.35,.7);E.meteor();met={x:R(W*.3,W),y:R(0,H*.35),vx:-Math.cos(a)*1100,vy:Math.sin(a)*1100,l:R(.5,.9),t:0};tM=R(7,16)}
      if(met){met.t+=s;met.x+=met.vx*s;met.y+=met.vy*s;var f=1-met.t/met.l;if(f<=0)met=null;else{var mg=g.createLinearGradient(met.x,met.y,met.x-met.vx*.12,met.y-met.vy*.12);
        mg.addColorStop(0,'rgba(255,255,255,'+f+')');mg.addColorStop(1,'rgba(255,255,255,0)');g.strokeStyle=mg;g.lineWidth=1.6;g.beginPath();g.moveTo(met.x,met.y);g.lineTo(met.x-met.vx*.12,met.y-met.vy*.12);g.stroke()}}
      tS-=s;if(tS<0&&!sat){sat={x:-10,y:R(H*.1,H*.5),vx:R(35,55),vy:R(8,20)};tS=R(40,70)}
      if(sat){sat.x+=sat.vx*s;sat.y+=sat.vy*s;g.fillStyle='rgba(255,250,230,'+(.65+.3*Math.sin(t*3))+')';g.beginPath();g.arc(sat.x,sat.y,1.3,0,7);g.fill();if(sat.x>W+10||sat.y>H)sat=null}}
    if(SC.vel>1.8)state.warp=Math.max(state.warp,Math.min(.55,(SC.vel-1.8)*.25));if(state.warp>0&&!reduce){state.warp=Math.max(0,state.warp-s*.5);var cx=W/2,cy=H/2,md=Math.hypot(W,H)/2;g.strokeStyle='rgba(200,225,255,'+Math.min(1,state.warp*.9)+')';g.lineWidth=1.2;g.beginPath();
      for(i=0;i<wp.length;i++){var w=wp[i],dd=(t*700*(.4+w.z)+w.d)%md,L=state.warp*140*w.z+2,ca=Math.cos(w.a),sa=Math.sin(w.a);g.moveTo(cx+ca*dd,cy+sa*dd);g.lineTo(cx+ca*(dd+L),cy+sa*(dd+L))}g.stroke()}
  }
  function loop(n){var dt=Math.min(50,n-(last||n));last=n;frame(dt);
    if(!lite&&!reduce){slow=dt>30?slow+1:Math.max(0,slow-1);if(slow>120){lite=true;buildSky()}}
    var idle=E.phone&&state.warp<=0&&Math.abs(tx-px)+Math.abs(ty-py)<.002;raf=(!reduce&&!hidden&&!idle)?requestAnimationFrame(loop):0;if(!raf)last=0} // on phones nothing moves unless you do, so it rests
  function kick(){if(!raf){last=0;raf=requestAnimationFrame(loop)}}
  function size(){
    dpr=Math.min(E.dpr||1,1.5);W=E.W;H=E.H;cv.width=W*dpr;cv.height=H*dpr;g.setTransform(dpr,0,0,dpr,0,0);
    var need=Math.min(2800,Math.ceil(Math.hypot(W,H)*1.25));if(!sky||Math.abs(need-S)>S*.12){S=need;buildSky()} // a phone's address bar sliding away must not repaint the whole sky
    wp=[];for(var i=0;i<160;i++)wp.push({a:R(0,6.283),d:R(0,1500),z:R(.3,1)});
    kick()}
  size();
  if(E.pics!==false)Promise.all([load('sky','milky-way-core'),load('earth','earth-limb'),load('moon','disc-moon')]).then(function(){ready=true;if(pic.sky)buildSky();kick()});
  return{size:function(w,h,d){if(w===W&&h===H)return;E.W=w;E.H=h;E.dpr=d;clearTimeout(size.r);size.r=setTimeout(size,200)},
    point:function(x,y){if(!reduce){tx=x;ty=y;kick()}},hide:function(v){hidden=v;if(!v)kick()},wake:kick};
}
