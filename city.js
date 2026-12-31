'use strict';
const T=THREE,C=CANNON,V=(x,y,z)=>new T.Vector3(x,y,z),PI=Math.PI,tau=2*PI,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),R=Math.random;
let seed=123,rand=()=>((seed=seed*16807%2147483647)/2147483647),choose=a=>a[Math.floor(rand()*a.length)];
const canvas=$('scene'),renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',alpha:false});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(),cam=new T.OrthographicCamera(-20,20,12,-12,.4,170),sun=new T.DirectionalLight(0xffedce,2.26);
scene.background=new T.Color(0x96d8f6);scene.fog=new T.FogExp2(0xb7d9e7,.0041);
scene.add(new T.HemisphereLight(0xfffaff,0xc5d4ea,1.48),sun,sun.target,cam);
sun.position.set(-22,38,19);sun.castShadow=true;Object.assign(sun.shadow.camera,{near:1,far:110,left:-31,right:31,bottom:-31,top:31});sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.025;sun.shadow.bias=-.00018;
const boxGeo=new T.BoxGeometry(),paint=new T.MeshLambertMaterial({vertexColors:true,flatShading:true}),swatch=new Map(),shapes={};
function color(c){if(!swatch.has(c))swatch.set(c,new T.Color(c));return swatch.get(c)}
function group(parent,x=0,y=0,z=0){let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
const turn=new T.Euler(),vtx=V(),normal=V();
class Batch{
 constructor(){this.p=[];this.c=[];this.n=[];this.i=[]}
 add(geo,c,x,y,z,w,h,d,ry=0,rz=0,rx=0){
  const id=this.p.length/3,{position:p,normal:n}=geo.attributes,shade=color(c);
  turn.set(rx,ry,rz,'YXZ');
  const rotated=rx||ry||rz;
  for(let j=0;j<p.count;j++){
   vtx.set(p.getX(j)*w,p.getY(j)*h,p.getZ(j)*d);normal.fromBufferAttribute(n,j);
   if(rotated){vtx.applyEuler(turn);normal.applyEuler(turn)}
   this.p.push(x+vtx.x,y+vtx.y,z+vtx.z);this.n.push(normal.x,normal.y,normal.z);this.c.push(shade.r,shade.g,shade.b)
  }
  for(const k of geo.index.array)this.i.push(id+k)
 }
 b(...args){this.add(boxGeo,...args)}
 cyl(c,x,y,z,r,h,n=12,rx=0,rz=0){const geo=shapes[n]??=new T.CylinderGeometry(1,1,1,n);this.add(geo,c,x,y,z,r,h,r,0,rz,rx)}
 beam(c,a,b,w,h=w){let u=b.clone().sub(a),p=a.clone().lerp(b,.5);this.b(c,p.x,p.y,p.z,w,h,u.length(),Math.atan2(u.x,u.z),0,-Math.asin(u.y/u.length()))}
 flush(parent,cast=true){
  const g=new T.BufferGeometry();for(const [k,v] of [['position',this.p],['color',this.c],['normal',this.n]])g.setAttribute(k,new T.Float32BufferAttribute(v,3));
  g.setIndex(this.i);g.computeBoundingSphere();const o=new T.Mesh(g,paint);parent.add(o);o.castShadow=cast;o.receiveShadow=true;return o
 }
}
function sign(parent,s,x,y,z,w,h,bg,fg='#fff4da',angle=0){
 let cv=document.createElement('canvas');cv.width=512;cv.height=Math.floor(cv.width*h/w);let c=cv.getContext('2d'),H=cv.height;
 c.fillStyle=bg;c.fillRect(0,0,512,H);c.strokeStyle=fg;c.lineWidth=H*.034;c.strokeRect(9,8,494,H-16);
 c.fillStyle=fg;c.font='1000 '+H*.69+'px "Arial Black","Microsoft YaHei",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(s,256,H*.54,462);
 let map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 let o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true}));o.rotation.y=angle;o.position.set(x,y,z);parent.add(o);return o
}
const ink=0x27384a,steel=0x4b6372,gold=0xffb513,ivory=0xffebbc,red=0xe74429,road=0x536578,glass=0x224760,concrete=0xc1b8a4;
function tree(b,x,z,s){
 b.b(0x734930,x,.86*s,z,.36*s,1.75*s,.36*s);
 let leaves=choose([[0x579950,0x7ab64b,0xa8d558],[0x2c8262,0x46a66b,0x7bc854],[0x728d3a,0xabba43,0xe0cf57]]);
 for(let i=0;i<10;i++){
  let y=i<3?1.67:i<8?2.2:2.94,l=(.76+rand()*.49)*s;
  b.b(leaves[i<3?0:i<8?1:2],x+(rand()-.5)*1.6*s,y*s,z+(rand()-.5)*1.45*s,l,l*.88,l)
 }
}
function barricade(b,x,z,a=0){
 for(let i of [-1,1])b.b(ink,x+i*.96*Math.cos(a),.18,z-i*.96*Math.sin(a),.33,.33,.63,a);
 b.b(gold,x,.45,z,2.8,.6,.32,a);
 for(let i=-2;i<=2;i++)b.b(ink,x+.53*i*Math.cos(a),.45,z-.53*i*Math.sin(a),.24,.62,.345,a,-.36)
}
function cone(b,x,z){
 b.b(ink,x,.08,z,.59,.14,.59);
 for(let i=0;i<4;i++)b.b(i===2?0xfffaea:0xff5b16,x,.205+.16*i,z,.37-i*.075,.17,.37-i*.075)
}
function container(b,x,z,c=0x159593,a=0){
 function part(col,u,y,v,w,h,d){b.b(col,x+u*Math.cos(a)+v*Math.sin(a),y,z-u*Math.sin(a)+v*Math.cos(a),w,h,d,a)}
 part(c,0,1.14,0,5.8,2.25,2.35);
 for(let j=-6;j<=6;j++)part(c,j*.425,1.13,0,.15,2.13,2.48);
 for(let j of [-1,1]){
  part(ink,j*2.81,1.13,0,.15,2.25,2.45);
  for(let h of [.15,2.14])part(steel,0,h,j*1.2,5.8,.14,.14);
  for(let v of [-.84,-.2,.2,.84])part(0xe1d7ba,j*2.94,1.13,v,.08,2,.065)
 }
 part(ivory,-1.86,1.6,1.26,1.02,.43,.036)
}
function crane(b,x,z){
 for(let i=0;i<8;i++){
  let y=i*2;
  for(let s of [-1,1])for(let t of [-1,1])b.b(gold,x+s*.65,y+1,z+t*.65,.16,2,.16);
  b.b(0xe98c09,x,y,z,1.6,.13,1.6);
  for(let s of [-1,1]){b.b(gold,x,y+1,z+s*.65,.12,2.3,.12,0,i%2?.55:-.55);b.b(gold,x+s*.65,y+1,z,.12,2.3,.12,0,0,i%2?.55:-.55)}
 }
 b.b(steel,x,16,z,2.3,.45,2.4);b.b(gold,x,17,z,1.38,2,1.38);
 b.b(glass,x+.85,16.7,z+1.1,1.35,1.25,1.25);b.b(gold,x+.85,17.45,z+1.1,1.52,.23,1.37);
 for(let i=0;i<2;i++)b.b(gold,x+4,17.6+i,z,22,.24,1.22);
 for(let i=-6;i<15;i++)b.b(0xfda009,x+i,18.1,z,.16,1.5,1,0,i%2?.72:-.72);
 b.b(steel,x-6,17.2,z,2.4,1.65,2);
 for(let i of [-6,10])b.beam(ink,V(x+i,18.6,z),V(x,21,z),.083);
 b.b(gold,x,19.6,z,.21,3,.22);b.b(ink,x+12,14.7,z,.065,6,.065);b.b(gold,x+12,11.7,z,.6,.69,.6);
}
function car(b,x,z,c,a=0){
 function p(col,u,y,v,w,h,d){b.b(col,x+u*Math.cos(a)+v*Math.sin(a),y,z-u*Math.sin(a)+v*Math.cos(a),w,h,d,a)}
 p(ink,0,.36,0,1.69,.25,3.5);p(c,0,.69,0,1.75,.68,3.81);p(glass,0,1.29,-.2,1.53,.64,2.05);p(c,0,1.65,-.2,1.61,.14,2.15);
 for(let i of [-1,1]){
  p(c,0,1.28,i*.82-.19,1.59,.59,.13);p(ivory,i*.56,.81,1.92,.43,.21,.05);
  for(let j of [-1,1])p(0x20303d,i*.81,.39,j*1.16,.31,.69,.71)
 }
}
function district(side){
 const root=group(scene),b=new Batch(),w=side;
 root.skyline=Array.from({length:12},()=>new Batch());
 b.b(0x83af76,0,-.6,0,194,.85,195);
 b.b(0xb6af9b,0,-.18,0,w*2+.9,.33,w*2+.9);
 for(let i=0;i<260;i++)b.b(choose([0xa9a08a,0xbfbaa7,0xc8bd9d,0xb2a893]),(rand()-.5)*w*1.94,-.012,(rand()-.5)*w*1.94,rand()*1.7+.1,.01,.1+rand()*.41);
 for(let i of [-1,1]){
  b.b(road,0,-.12,i*(w+4),200,.2,6.7);b.b(road,i*(w+4),-.125,0,6.7,.2,200);
  for(let j=-33;j<34;j++){
   b.b(ivory,j*3,.003,i*(w+4),1.49,.025,.118);b.b(ivory,i*(w+4),.003,j*3,.118,.025,1.49);
   if(Math.abs(j*3)<w-1){
    b.b(0xdcd6c0,j*3,.036,i*(w+.22),2.95,.23,.38);b.b(0xdcd6c0,i*(w+.22),.036,j*3,.38,.23,2.95)
   }
  }
  for(let j=-4;j<=4;j++){
   b.b(0xe6dcc6,w-2,.016,i*(w+4)+.64*j,1.46,.04,.33);
   b.b(0xe6dcc6,i*(w+4)+.64*j,.016,w-2,.33,.04,1.46)
  }
  for(let j=-1;j<=1;j++)if(j!==0){
   barricade(b,j*(w-2.25),i*(w-.69));barricade(b,i*(w-.69),j*(w-3.4),PI/2)
  }
  for(let j=-2;j<=2;j++){
   cone(b,j*2.36,i*(w-.45));
   if(j!==0)cone(b,i*(w-.52),j*2.2)
  }
  for(let j=-7;j<=7;j++){
   b.b(0xdccdaf,i*(w+8.5),-.05,j*4,2.6,.24,3.96);
   b.b(0xe6d9bf,j*4,-.052,i*(w+8.5),3.96,.24,2.6);
   if(Math.abs(j*4-i*(w+4))>3&&Math.abs(Math.abs(j*4)-w-4)>3){
    tree(b,j*4,i*(w+8.65),rand()*.6+.98);tree(b,i*(w+8.65),j*4,rand()*.55+1);
   }
  }
  for(let j=-3;j<=3;j++){let a=choose([0xe74834,0xffce32,0xf3eee1,0x218aa0]);car(b,j*10+i*2,i*(w+2.3),a,PI/2*i);if(j%2)car(b,i*(w+5.6),j*9,a)}
 }
 for(let i=-1;i<=1;i+=2)for(let j=-1;j<=1;j+=2){
  b.b(ivory,i*(w-2),.007,j*(w-2),2.3,.014,.118);b.b(ivory,i*(w-2),.007,j*(w-2),.118,.014,2.3);
  b.b(steel,i*(w-1),2.4,j*(w-1),.16,4.8,.16);b.b(ink,i*(w-1),4.86,j*(w-1),.95,.45,.37);b.b(ivory,i*(w-1),4.81,j*(w-1)+.19,.84,.29,.05)
 }
 container(b,-w+3.6,-w+2,0xde5627);container(b,w-3.5,-w+2,0x238b9d);
 for(let j=0;j<4;j++)for(let k=0;k<=j%3;k++)b.b(0xbb7541,-w+1.5,.33+k*.65,-w+4.6+j*.9,2.3,.63,.85);
 crane(b,-w-10,-w*.53);
 for(let x=-65;x<66;x+=9)for(let z=-65;z<60;z+=9){
  if(Math.abs(x)<w+12&&Math.abs(z)<w+12)continue;
  const sector=Math.floor((Math.atan2(x,z)+tau+PI/12)%tau*6/PI),far=root.skyline[sector];
  let h=3+rand()*(Math.max(Math.abs(x),Math.abs(z))>30?19:5),c=choose([0x829ea6,0x92aab6,0xd4b793,0xb77c61,0x779198,0xdbc9a4]);
  far.b(c,x,h/2,z,7.6,h,7.25);far.b(0xe6ded0,x,h,z,7.83,.37,7.58);far.b(steel,x+1,h+.64,z-1,2,1.15,2.44);
  for(let j=1.5;j<h-.4;j+=2.1){
   for(let p=-2;p<=2;p+=2){far.b(0x466478,x+p,j,z+3.64,1.57,1.02,.09);far.b(0x48637a,x+3.81,j,z+p,.08,.97,1.51)}
  }
 }
 // Faded work-zone markings, loose bricks, reels and bundled steel.
 for(let s of [-1,1])for(let j=-6;j<=6;j++){
  b.b(0xeee0b8,j*1.48,.013,s*(w-2.3),.9,.019,.092);
  b.b(0xefe2ba,s*(w-2.3),.013,j*1.48,.107,.019,.9)
 }
 for(let r=0;r<5;r++)for(let k=0;k<5-r;k++)b.cyl(r%2?steel:0x694943,w-3+k*.42+r*.21,.21+r*.37,2.86,.203,3.6,8,PI/2);
 for(let k=0;k<2;k++){
  let x=-w+1.8,z=-2.9+k*1.54;
  b.cyl(0xbe833a,x,.74,z,.73,1.12,12,0,PI/2);
  for(let d of [-1,1])b.cyl(0xf5b856,x+d*.57,.74,z,.78,.14,12,0,PI/2);
  b.cyl(ink,x,.74,z,.223,1.33,10,0,PI/2)
 }
 for(let k=0;k<110;k++){
  let x=(rand()-.5)*w*1.61,z=(rand()-.5)*w*1.5;
  if(Math.abs(x)<6.2&&Math.abs(z)<4.6)continue;
  b.b(choose([0xb78b71,0x937765,0xc2b9a6,0x857e75]),x,.054,z,.112+rand()*.31,.14,.11+rand()*.22,rand()*PI)
 }
 b.flush(root);root.skyline=root.skyline.map(batch=>batch.flush(root,false));return root
}

const W=3,H=2.63;
const brickSets=[[0xb75833,0xc96e40,0xa94429,0xd98349],[0x458993,0x327783,0x60a4a0,0x368493],[0xdbb466,0xdb9443,0xc98542,0xc2a264],[0x879caa,0x647c93,0x93a5ac,0x8c96a1]];
function moduleArt(t,i,j,l){
 const a=group(t.root),b=new Batch(),base=!l,roof=l===t.h-1||t.form==="steps"&&i>2-Math.floor((l+1)/2),front=j===t.d-1,side=i===t.w-1||t.form==="steps"&&i===2-Math.floor(l/2)||i===1&&(t.form==="link"&&l!==3||t.form==="arch"&&l<3),
 c=brickSets[t.skin],trim=t.safe?0x30dda0:0xf6e4be,post=base?0xf2d9ac:0xf4debb;
 b.b(0x8a8271,0,H-.21,0,W-.015,.29,W-.015);
 b.b(0xcabfa4,0,H-.05,0,W-.012,.096,W-.012);
 if(base){
  b.b(0x6d6b69,0,.17,0,1.28,.34,1.28);b.b(post,0,1.26,0,.79,2.18,.79);
  b.b(0xb65334,0,.51,0,.87,.49,.87);b.b(0xd3a36e,0,H-.62,0,1.03,.36,1.03);
  b.b(gold,0,1.06,0,.824,.67,.824);
  for(let q=0;q<4;q++)for(let k of [-1,1]){
   let s=k*.217;b.b(ink,Math.sin(q*PI/2)*.42+Math.cos(q*PI/2)*s,1.06,Math.cos(q*PI/2)*.42-Math.sin(q*PI/2)*s,.207,.66,.022,q*PI/2,-.42)
  }
  for(let m=0;m<2;m++){
   for(let e of [-1,1])b.b(0xb94823,0,H-.63+e*.21,0,W,.083,.35,m*PI/2);
   b.b(0x933c22,0,H-.63,0,W,.38,.17,m*PI/2)
  }
  for(let v of [-1,1])b.b(ink,.45*v,2.06,.543,.092,.092,.062)
 }else{
  b.b(steel,0,1.23,0,.48,2.4,.48);
  function face(ang){
   let sx=Math.sin(ang),sz=Math.cos(ang);
   function f(col,u,y,v,w,h,d,tilt=0){b.b(col,sx*v+sz*u,y,sz*v-sx*u,w,h,d,ang,tilt)}
   let wall=(i+j+l+t.skin)%5===0&&t.skin!==3;
   f(c[0],0,1.2,1.26,2.97,2.42,.38);f(trim,0,H-.19,1.44,2.99,.29,.24);
   for(let e of [-1,1])f(trim,1.405*e,1.15,1.448,.18,2.3,.21);
   for(let k=0;k<(wall?23:9);k++){
    let y=wall?rand()*1.92+.23:rand()>.5?2.16:.24;
    f(choose(c),rand()*2.17-1.09,y,1.46,.18+rand()*.31,.14,.046)
   }
   if(!wall){
    f(0x553f31,0,1.26,1.47,2.23,1.65,.13);f(0x87b2b9,0,1.21,1.54,2.12,1.49,.08);
    for(let r=-1;r<=1;r++)for(let u of [-1,1]){
     let w=rand();
     f(w<.09?0x172932:w<.25?0x244456:u<0?0x256281:0x5294a9,r*.691,1.23+u*.358,1.59,.618,.644,.055);
     if(w>.78)f(0xaadcea,r*.691-.12,1.39+u*.358,1.626,.27,.081,.02)
    }
    f(trim,0,.424,1.54,2.39,.14,.36);f(0x344654,0,2.06,1.5,2.35,.14,.33)
   }else if(l%2){
    f(steel,0,1.17,1.54,1.4,.89,.33);f(0xd2ccb0,0,1.2,1.65,1.34,.83,.38);
    for(let r=-2;r<=2;r++)f(steel,.07,1.21+r*.114,1.849,1.03,.053,.033)
   }
   if((front&&i===0&&ang===0)||(side&&j===0&&ang===PI/2)){
    f(0x345667,-1.14,H/2,1.75,.17,H,.19);
    f(gold,-1.14,1.3,1.76,.23,.2,.25)
   }
   if(roof)f(trim,0,H+.17,1.41,3,.32,.17)
  }
  if(front)face(0);if(side)face(PI/2);if(!j)face(PI);if(!i||i===3&&(t.form==="link"&&l!==3||t.form==="arch"&&l<3))face(-PI/2);
  if(front&&i===Math.floor(t.w/2)&&l===Math.ceil((t.h-1)/2)){
   b.b(t.safe?0x0c8a62:0xbf3321,0,1.27,1.73,2.14,2.12,.18);
   sign(a,t.safe?'保':'拆',0,1.27,1.836,2.04,2.04,t.safe?'#097456':'#cf3625')
  }
  if(side&&j===1&&l===t.h-2&&t.d>1){
   b.b(ink,1.66,1.22,0,.25,2.1,2.38);sign(a,String(t.id+1).padStart(2,'0'),1.8,1.22,0,2.31,2.05,'#243744','#ffcb4e',PI/2)
  }
 }
 if(front&&l===t.h-2&&i===1&&t.form==="arch")sign(a,"画 饼 总 部",3,1.36,1.92,8.5,2.1,"#b53820");
 if(front&&l===2&&i===0&&t.form==="steps")sign(a,"绝不加班",1.5,1.36,1.92,5.8,1.99,"#25466a");
 if(roof){
  if(i===0&&j===0){
   for(let d of [-1,1])for(let k of [-1,1])b.b(steel,d*.66,H+.54,k*.66,.14,1.15,.14);
   b.b(ink,0,H+1,0,2.2,.18,2.2);b.cyl(0x1a8498,0,H+1.97,0,1.07,1.93,12);
   for(let y of [1.14,1.89,2.76])b.cyl(0xafcebd,0,H+y,0,1.098,.11,12);
   b.cyl(steel,0,H+3,0,1.139,.2,12);b.cyl(0x226079,0,H+3.18,0,.7,.2,12);
  }else if(i===t.w-1&&!j){
   b.b(c[1],0,H+.79,0,2.27,1.58,2.185);b.b(trim,0,H+1.62,0,2.48,.24,2.42);
   b.b(steel,0,H+.67,1.1,.95,1.33,.1);b.b(ink,0,H+2.8,0,.083,2.51,.083);
   for(let k=0;k<3;k++)b.b(steel,0,H+3.16+k*.33,0,1.47-k*.26,.08,.083)
  }else if((i+j)%2){
   b.b(steel,0,H+.32,0,1.58,.68,1.33);
   b.b(0xe2deca,0,H+.517,0,1.67,.63,1.42);
   for(let k=-3;k<=3;k++)b.b(ink,k*.18,H+.85,0,.094,.032,1.1)
  }else {b.b(steel,0,H+.14,0,3,.31,.47);b.b(0xb4bec2,0,H+.25,0,2.97,.22,.52)}
 }
 b.flush(a);return a
}
function digger(){
 let root=group(scene),body=group(root),top=group(root,0,.89,0),arm=group(top,.46,.66,.6),stick=group(arm,0,2.25,1.57),b=new Batch();
 for(let s of [-1,1]){
  b.b(ink,s*.86,.48,0,.68,.8,3.32);
  for(let i=-5;i<=5;i++)for(let j of [-1,1])b.b(0x354657,s*.86,.49+j*.414,i*.31,.738,.13,.239);
  for(let i=-2;i<=2;i++){
   b.cyl(0x536478,s*1.21,.45,i*.638,.315,.116,12,0,PI/2);
   b.cyl(gold,s*1.28,.45,i*.638,.138,.104,8,0,PI/2)
  }
 }
 b.b(ink,0,.63,0,1.58,.36,2.32);b.flush(body);
 b=new Batch();b.b(0xef8414,0,.231,0,2.25,.46,2.56);b.b(gold,0,.72,-.7,2.28,.65,1.24);
 for(let s of [-1,1])for(let i=0;i<4;i++)b.b(ink,s*1.145,.72,-1.1+i*.19,.05,.365,.089);
 b.b(ink,-.53,1.17,.29,1.136,1.56,1.55);b.b(0x68b1c4,-.53,1.26,.29,1.144,1.12,1.56);
 b.b(gold,-.53,2.01,.29,1.24,.19,1.68);
 for(let s of [-1,1])for(let t of [-1,1])b.b(ink,-.53+s*.52,1.276,.29+t*.747,.102,1.19,.09);
 b.cyl(0xfe590c,-.6,2.206,.29,.157,.23,8);b.b(ink,.73,1.27,-.95,.16,.74,.16);
 b.flush(top);
 b=new Batch();b.beam(gold,V(0,0,0),V(0,2.25,1.57),.516,.496);b.beam(ink,V(0,-.2,.419),V(0,1.51,1.42),.21,.19);
 b.cyl(ink,0,2.25,1.57,.24,.685,10,0,PI/2);b.flush(arm);
 b=new Batch();b.beam(gold,V(0,0,0),V(0,-2.55,.95),.39,.41);b.beam(steel,V(0,0,-.3),V(0,-2.18,.48),.115,.134);
 b.b(ink,0,-2.74,.97,1.29,.89,.66,0,0,-.29);b.b(steel,0,-3.14,.6,1.31,.23,1);
 for(let i=-2;i<=2;i++)b.b(ink,i*.269,-3.26,.15,.17,.205,.52);
 b.flush(stick);return {root,body,top,arm,stick}
}
