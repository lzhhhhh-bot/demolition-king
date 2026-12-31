'use strict';
// Each tool lives in world space. Age, impact and removal use the same clock as the collapse.
let motions=[],busy=false;
function cue(node,length,move){
 motions.push({node,length,move,start:sim});move(0)
}
function moveTools(){
 for(let i=motions.length-1;i>=0;i--){
  let m=motions[i],f=clamp((sim-m.start)/m.length,0,1);
  m.move(f);
  if(f>=1){destroy(m.node);motions.splice(i,1)}
 }
}
function pulse(p,r,c,d=.36,horizontal=false){
 const ring=new T.Mesh(new T.RingGeometry(.85,1,32),new T.MeshBasicMaterial({color:c,transparent:true,side:T.DoubleSide,depthWrite:false}));
 scene.add(ring);ring.position.copy(p);
 if(horizontal)ring.rotation.x=-PI/2;else ring.quaternion.copy(cam.quaternion);
 cue(ring,d,f=>{ring.scale.setScalar(.13+r*(1-(1-f)**3));ring.material.opacity=.86*(1-f)**2})
}
function spray(p,count,force,dust=false){
 const g=group(scene,...p.toArray()),streaks=[];
 const geo=new T.BoxGeometry();
 for(let i=0;i<count;i++){
  const a=tau*(i+R())/count,v=V(Math.cos(a),R()*1.5,Math.sin(a)).multiplyScalar(force*(.49+R()*.6));
  const c=dust?choose([0xc59466,0xffdcaf,0xbd927d]):choose([0xffec67,0xff811a,0xffffd3]);
  const m=new T.Mesh(geo,new T.MeshBasicMaterial({color:c,transparent:true,depthWrite:false}));g.add(m);
  m.quaternion.setFromUnitVectors(V(0,0,1),v.clone().normalize());streaks.push({m,v})
 }
 cue(g,dust?.57:.29,f=>{
  for(const {m,v} of streaks){
   m.position.copy(v).multiplyScalar(f);m.position.y-=(dust?.76:2.2)*f*f;
   if(dust){m.scale.setScalar(.22+f*.81);m.rotation.y=f*3}
   else m.scale.set(.083,.083,.19+(1-f)*.9);
   m.material.opacity=(dust?.55:1)*(1-f*f)
  }
 })
}
function burst(p,big){
 let g=group(scene,...p.toArray()),r=big?5.15:3.87;
 const embers=[];
 for(let i=0;i<15;i++){
  let m=new T.Mesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:i%3===0?0xfff7bb:i%2?0xffae19:0xff5618,transparent:true,depthWrite:false}));
  g.add(m);const a=i*2.4;
  embers.push({m,v:V(Math.cos(a)*.76,R()*1.13,Math.sin(a)*.76),size:.29+.39*R()})
 }
 cue(g,.54,f=>{for(const {m,v,size} of embers){
  m.position.copy(v).multiplyScalar(.16+r*Math.sqrt(f));m.rotation.set(f*2,f*5,f);
  m.scale.setScalar(size*r*Math.sin(PI*Math.pow(f,.63)));m.material.opacity=1-f*f
 }});
 pulse(p,r*1.95,0xffdb6f,.58,true);spray(p,26,r*1.58);
}
function handTool(u,type,p){
 if(busy||!u.live)return;
 if(type===3&&u.l>0)return toast('重锤只能敲击地面层，试试切割');
 if(!free&&money<tools[type][2])return toast('预算不足');
 busy=true;
 const cut=type===1,root=group(scene,...p.toArray()),swingArm=group(root),batch=new Batch();
 const side=p.x>0?1:-1;
 root.quaternion.copy(cam.quaternion);
 root.translateZ(1.07);root.scale.setScalar(clamp(extent/zoom/29,1.02,1.5));
 let duration=cut?.65:.57,hit=cut?.68:.51;
 if(cut){
  batch.cyl(ink,0,0,0,1.05,.16,24,PI/2);
  batch.cyl(0xc2e5f0,0,0,.13,.94,.14,24,PI/2);
  batch.cyl(steel,0,0,.24,.46,.16,10,PI/2);
  for(let i=0;i<14;i++){
   let a=tau*i/14;batch.b(0xfff4ce,Math.cos(a)*1.04,Math.sin(a)*1.04,0,.27,.25,.2,0,a+.4)
  }
  batch.flush(swingArm);
  const shell=new Batch();
  shell.b(ink,side*1.22,.45,.37,2.42,.74,.62,0,side*.37);
  shell.b(red,side*.93,.34,.43,1.72,.85,.81,0,side*.37);
  shell.cyl(gold,0,0,.7,.26,.24,8,PI/2);shell.flush(root);
  sound(330,1250,.47,.074,'sawtooth');
  for(let i=0;i<4;i++)later(.09+i*.095,()=>spray(p.clone().add(V(0,.64-.43*i,0)),9,2.85))
 }else{
  const grip=group(swingArm,side*1.52,.55,0);
  grip.rotation.z=side*1.92;
  batch.b(0xa44b1b,0,-.59,0,.38,4.39,.39);
  batch.b(ink,0,-1.97,0,.42,1.77,.44);
  for(let i of [-1,1]){
   batch.b(steel,i*.92,1.62,0,.54,1.03,1.23);
   batch.b(0xc5e1e7,i*1.21,1.62,0,.17,1.15,1.29)
  }
  batch.b(ink,0,1.62,0,1.73,1.23,1.25);batch.b(gold,0,1.62,0,.5,1.26,1.28);
  batch.flush(grip);sound(580,65,.27,.09,'noise')
 }
 cue(root,duration,f=>{
  const u=Math.min(1,f/hit);
  if(cut){swingArm.rotation.z=side*f*35;root.position.copy(p);root.translateY(1.84-u*1.81+Math.max(0,f-hit)*3);root.translateZ(1.1)}
  else{swingArm.rotation.z=side*(1.04*(1-u*u)+Math.sin((f-hit)*PI/(1-hit))*(f>hit?.32:0));swingArm.position.x=side*(1-u*u)*1.94;swingArm.position.y=(1-u*u)*2.61}
  root.scale.setScalar(clamp(extent/zoom/29,1.02,1.5)*Math.min(1,f*14,(1-f)*5))
 });
 later(duration*hit,()=>{
  if(!u.live)return;
  strike(u,type,p);
  if(cut){pulse(p,1.9,0xafffff);spray(p,16,3.5)}
  else{pulse(p,2.39,0xffdb80);spray(p,14,1.68,true);shake=.19;sound(132,31,.27,.31,'sine')}
 });
 later(duration,()=>busy=false)
}
