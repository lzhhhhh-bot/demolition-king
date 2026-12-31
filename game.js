'use strict';
// x,z, width, depth, storeys, facade, protected. Distances in game units.
const jobs=[
 ['旧港仓库',2400,80,[[0,0,4,3,4,0]],[], '试试拆掉楼下一整排承重柱。'],
 ['罐装车间',1650,88,[[0,0,4,3,5,1]],[[0,5]],'红色燃气罐受到冲击会爆炸，用它节约开支。'],
 ['摸鱼双子塔',3200,85,[[0,0,5,2,6,0,false,'link']],[[0,0]],'中间的罐体能同时波及两栋楼。'],
 ['绝不加班大厦',2450,88,[[1,0,3,3,6,2,false,'steps'],[-7,-1,2,2,3,1,1]],[], '绿色楼必须保住。试试从右侧切入。'],
 ['快乐水厂',3650,91,[[-7,0,2,2,3,1],[0,0,1,1,6,0,false,'tank'],[7,0,2,2,4,3]],[[-3.5,0],[3.5,0]],'让两侧气罐引发连锁坍塌。'],
 ['画饼产业园',2650,94,[[0,-2,5,2,7,3,false,'arch'],[0,6,2,1,2,2,1]],[], '高处坠落的构件会撞坏其他建筑。'],
 ['化工码头',2950,90,[[-5,-4,3,2,5,0],[5,-4,3,2,4,1],[0,4,3,2,4,2]],[[0,-4],[-2,0],[2,0]],'善用三个罐体，注意爆炸间距。'],
 ['最后的街区',4200,94,[[-6,-4,3,2,5,1],[5,-4,3,2,4,2],[-6,4,3,2,3,3],[5,4,3,2,6,0]],[[0,-4],[0,4]],'四座建筑，两处爆源。预算只能买四颗炸药。'],
 ['打工鸭总部',2750,87,[[0,0,7,5,7,0,false,'duck']],[],'工牌还在，楼先下班。找找两只脚的位置。'],
 ['咸鱼翻身罐头厂',3250,87,[[0,0,7,5,7,0,false,'fish']],[[0,-7.9]],'转到罐头背面，有个能帮你省钱的红罐。'],
 ['续命奶茶塔',3050,91,[[0,0,5,5,10,0,false,'tea']],[],'珍珠是承重层，试着从杯底下手。'],
 ['奶蛙大厦',2350,85,[[0,0,7,3,10,0,false,'frog']],[],'奶蛙靠两条腿撑着，试试从门厅两侧下手。']
];
const order=[11,0,8,1,2,9,3,4,10,5,6,7];
const tools=[['tnt','炸药',1000],['cut','切割',350],['rig','挖掘机',200],['club','重锤',100]];
let orbit=null,customLayout=null,job=0,free=false,choice=0,money=0,world,city,builds=[],pieces=[],gas=[],charges=[],timers=[],fx=[],scrap=[],machine,
 paused=false,xray=false,sim=0,debt=0,total=0,fallen=0,harm=0,ended=false,finishAt=0,exploding=false,impact=[],lastHit=-10,shake=0,score=0,chain=0,recent=0,side=13,zoom=1,yaw=.58,pitch=.49,pan=V(0,0,0),extent=22,eyeH=4,hover=null,mousePt=null;
let stars=[];
try{stars=JSON.parse(localStorage.dkStars||'[]');if(!Array.isArray(stars))stars=[]}catch{}
const ray=new T.Raycaster(),cursor=new T.Vector2(),ground=new T.Plane(V(0,1,0),0),keys={};
const outline=new T.Box3Helper(new T.Box3(),0xffde59);outline.material.depthTest=false;outline.renderOrder=4;outline.visible=false;scene.add(outline);
const green=0x7bffe0,white=0xffdda4;
function destroy(o){o.removeFromParent();o.traverse(m=>{if(m.geometry&&m.geometry!==boxGeo)m.geometry.dispose();if(m.material&&m.material!==paint){m.material.map?.dispose();m.material.dispose()}})}
function later(t,fn){timers.push({at:sim+t,fn})}
function cash(n){return '¥'+n.toLocaleString('en-US')}
function progress(){return Math.round(fallen*100/Math.max(total,1))}
function safe(b){return !b.live||b.t.safe}
function label(s,cls){let a=document.createElement('div');a.className='tag '+cls;a.textContent=s;$('markers').append(a);return a}
function pin(a,p){
 const v=p.clone().project(cam);a.style.left=(v.x+1)*innerWidth*.5+'px';a.style.top=(1-v.y)*innerHeight*.5+'px';a.hidden=v.z>1||v.z< -1
}
function init(id=0,sandbox=false,layout=null){
 for(let m of motions)destroy(m.node);motions=[];busy=false;
 close();paused=false;job=id;free=sandbox;ended=false;sim=debt=chain=recent=0;finishAt=0;lastHit=-10;shake=0;exploding=false;hover=null;outline.visible=false;
 $('markers').innerHTML='';$('toast').style.opacity=$('combo').style.opacity=0;
 if(city){destroy(city);destroy(machine.root);for(let a of builds)destroy(a.root);for(let a of gas)if(a.live)destroy(a.root);for(let a of charges)destroy(a.root);for(let a of fx.concat(scrap))if(a.mesh.parent)destroy(a.mesh)}
 builds=[];gas=[];pieces=[];charges=[];fx=[];timers=[];impact=[];scrap=[];fallen=total=harm=score=0;
 seed=10491+job*97;money=jobs[job][1];
 world=new C.World({gravity:new C.Vec3(0,-14,0),allowSleep:true});world.broadphase=new C.SAPBroadphase(world);world.solver.iterations=7;
 world.defaultContactMaterial.friction=.53;world.defaultContactMaterial.restitution=.085;
 let floor=new C.Body({mass:0,shape:new C.Plane()});floor.quaternion.setFromEuler(-PI/2,0,0);world.addBody(floor);
 customLayout=layout;let rows=layout||jobs[job][3];side=(free||id>3)?15:12;
 city=district(side);
 for(let spec of rows)addBuilding(...spec);
 for(let spec of jobs[job][4])addGas(...spec);
 machine=digger();machine.root.position.set(-side+3.62,0,side-6.88);machine.root.rotation.y=2.03;machine.arm.rotation.x=-.25;
 xray=false;$('xray').classList.remove('active');$('sandbox').classList.toggle('active',free);
 $('number').textContent=free?'∞':String(order.indexOf(job)+1).padStart(2,'0');$('name').textContent=free?'自由沙盒':jobs[job][0];
 $('special').innerText=builds.some(t=>t.safe)?'保护绿楼 · 禁止损毁':free?'点击沙盒可换场地':'';
 $('mission').querySelector('u').style.left=(free?100:jobs[job][2])+'%';
 $('belt').innerHTML=tools.map(([k,s,p],i)=>'<button class="tool"><kbd>'+(i+1)+'</kbd><i>'+icon(k)+'</i>'+s+'<small>'+(free?'免费':cash(p))+'</small></button>').join('');
 [...$('belt').children].forEach((b,i)=>b.onclick=()=>pickTool(i));pickTool(0);resetCam();refresh();
 if(job!==11&&!free)toast(jobs[job][5],3200);
}
function addBuilding(x,z,w,d,h,skin=0,protectedSite=false,form=""){
 let t={x,z,w,d,h,skin,form,sculpt:["frog","duck","fish","tea"].includes(form),id:builds.length,root:group(scene),safe:!!protectedSite,layers:[],units:[],pending:false};builds.push(t);
 if(t.safe)t.tag=label('保护建筑','safe');
 for(let l=0;l<h;l++){
  let layer=[];t.layers.push(layer);
  for(let i=0;i<w;i++)for(let j=0;j<d;j++){
   let obj=customModule(t,i,j,l);if(!obj)continue;
   let p=V(x+(i-(w-1)/2)*W,l*H+H*.5,z+(j-(d-1)/2)*W);obj.position.copy(p);obj.position.y-=H*.5;
   let b={t,l,i,j,obj,p,live:true,hp:1,body:null,links:[],core:obj.children.find(q=>q.material===paint)};
   b.core.userData.piece=b;layer.push(b);pieces.push(b);t.units.push(b);
   if(!t.safe)total++;
   const r=l||form?1.44:.48;
   const shape=new C.Box(new C.Vec3(r,1.29,r));
   let body=b.body=new C.Body({mass:0,shape,position:new C.Vec3(p.x,p.y,p.z)});body.unit=b;world.addBody(body);
   body.addEventListener('collide',event=>{
    const q=event.body.unit;if(!b.live||!q||q.live||q.t===t&&q.l<=l)return;
    let force=Math.abs(event.contact.getImpactVelocityAlongNormal());if(force>3.8)impact.push([b,force,q])
   })
  }
 }
 for(let b of t.units)b.links=t.units.filter(q=>Math.abs(b.l-q.l)+Math.abs(b.i-q.i)+Math.abs(b.j-q.j)===1)
}
function addGas(x,z){
 let root=group(scene,x,0,z),b=new Batch();
 for(let m of [-1,1]){
  b.cyl(0xd22c18,m*.52,1,0,.48,1.9,10);b.cyl(red,m*.52,2,0,.33,.3,10);
  for(let y of [.2,1.3,1.78])b.cyl(y===1.3?ivory:ink,m*.52,y,0,.502,.175,10);
  b.b(ink,m*.52,2.244,0,.37,.16,.18)
 }
 const mesh=b.flush(root);let g={root,live:true,mesh,p:V(x,1.05,z)};mesh.userData.gas=g;gas.push(g);sign(root,'GAS',0,1.2,.54,1.2,.59,'#ad1e1a')
}
function resetCam(){
 orbit=null;
 let m=builds.filter(t=>!t.safe);yaw=m[0].sculpt?.265:job===4?.34:.57;pitch=m[0].form==='duck'?.207:m[0].sculpt?.29:.49;zoom=1;pan.set(0,0,0);
 const hi=Math.max(...m.map(t=>H*t.h+1.9)),width=Math.max(...builds.map(t=>Math.abs(t.x)*2+W*t.w)),depth=Math.max(...builds.map(t=>Math.abs(t.z)*2+W*t.d));
 eyeH=hi*.5-1.43;extent=(hi*Math.cos(pitch)+(width*.53+depth*.84)*Math.sin(pitch))*1.33;
 fit()
}
function fit(){
 const portrait=innerWidth/innerHeight<.84,aspect=innerWidth/innerHeight;
 const h=Math.max(extent, (job>=2||free?30:20)/aspect)/zoom,w=h*aspect;
 cam.left=-w*.5;cam.right=w*.5;cam.top=h*.5;cam.bottom=-h*.5;cam.updateProjectionMatrix();
 const cent=V(0,eyeH,0).add(pan);cent.y+=(portrait?.01:builds[0].sculpt?-.052:0)*h;
 let ray=V(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
 if(city)city.skyline.forEach((g,i)=>g.visible=Math.cos(yaw-i*PI/6)<.5);
 cam.position.copy(cent).addScaledVector(ray,52);cam.lookAt(cent);cam.updateMatrixWorld();
}
function resize(){renderer.setPixelRatio(Math.min(devicePixelRatio,1.65,Math.sqrt(2400000/(innerWidth*innerHeight))));renderer.setSize(innerWidth,innerHeight,false);fit()}
addEventListener('resize',resize);
function refresh(){
 let p=progress();$('funds').title=free?'无限预算':'合同总预算 '+cash(jobs[job][1])+' · 已用 '+cash(jobs[job][1]-money);$('percent').textContent=p+'%'+(free?'':' / '+jobs[job][2]+'%');$('funds').textContent=free?'∞':cash(money);
 $('mission').querySelector('em').style.width=p+'%';$('fire').querySelector('b').textContent=charges.length;
 $('fire').classList.toggle('loaded',!!charges.length);$('undo').disabled=!charges.length||exploding;
 [...$('belt').children].forEach((b,i)=>{b.classList.toggle('active',i===choice);b.disabled=!free&&money<tools[i][2]});
 if(harm)$('special').textContent='绿楼受损 · 合同失败';
 let hints=['点建筑安放炸药','点选任意高度的柱梁切割','点地面驾驶，点建筑挥斗','敲击底层单块 · 两锤击碎'];
 $('hint').innerHTML=xray?'<span>承重透视</span>  红色受损　黄色承重　青色完好':exploding?'正在爆破 · 等待坍塌':charges.length&&choice===0?'<span>已布置 '+charges.length+' 颗</span> 点击编号移除　按空格引爆':'<span>'+hints[choice]+'</span><b>│</b>'+(innerWidth<800?'拖动旋转 · 双指缩放':choice===2?'WASD 驾驶 · 空格挥斗':'拖动旋转 · 滚轮缩放');
}
function pickTool(i){choice=i;if(machine)machine.goal=null;refresh()}
function pay(i){
 if(ended)return false;
 if(free)return true;
 if(money<tools[i][2]){toast('预算不足，换用更便宜的工具');return false}
 money-=tools[i][2];refresh();return true
}
function chip(b,d,p,force=1,hammer=false){
 if(!b.live)return;
 b.hp=Math.max(0,b.hp-d);
 if(b.hp<=.001)drop(b,p,force);
 else{
  if(!b.scar&&hammer){
   const dent=new Batch();
   for(let a of [.17,1.65,3.63,4.93]){
    const x=Math.cos(a),y=Math.sin(a);
    dent.beam(0x341f21,V(0,0,0),V(.32*x,.32*y,0),.088);
    dent.beam(0x341f21,V(.32*x,.32*y,0),V(.64*x-.15*y,.64*y+.15*x,0),.057)
   }
   b.scar=dent.flush(b.obj,false);b.scar.position.copy(p).sub(b.obj.position);b.scar.quaternion.copy(cam.quaternion);b.scar.translateZ(.17)
  }else if(!b.scar&&!b.t.sculpt){
   let ba=new Batch();for(let k=0;k<16;k++)ba.b(0x352f2b,rand()*.56-.28,rand()*1.69+.4,b.l?1.685:.427,rand()*.16+.04,.13,.04,0,-.6);b.scar=ba.flush(b.obj)
  }
  shadeBlock(b)
 }
}
function drop(b,source,k=1,tilt){
 if(!b.live)return;
 b.live=false;let t=b.t;
 if(t.safe)harm++;else {fallen++;score+=b.l?120:75}
 lastHit=sim;
 if(b.core.material!==paint){b.core.material.dispose();b.core.material=paint}for(let o of b.obj.children)o.visible=true
 let bd=b.body;bd.type=C.Body.DYNAMIC;bd.mass=b.l?4:2;bd.updateMassProperties();bd.wakeUp();bd.aabbNeedsUpdate=true;world.broadphase.dirty=true;
 bd.angularDamping=.34;bd.linearDamping=.07;
 let v=b.p.clone().sub(source);v.y=0;v.normalize();
 if(tilt){
  let height=b.l+1;
  bd.velocity.set(tilt.x*(height*.88+1)+R()-.5,-1.2+R(),tilt.z*(height*.88+1)+R()-.5);
  bd.angularVelocity.set(tilt.z*1.25,R()*.6-.3,-tilt.x*1.25)
 }else{
  bd.velocity.set(v.x*k+(R()-.5)*2,R()*k*.49,v.z*k+(R()-.5)*2);
  bd.angularVelocity.set(R()*4-2,R()*3-1.5,R()*4-2)
 }
 b.born=sim;scrap.push({b,mesh:b.obj});
 if(!tilt)rubble(b.p,6+Math.floor(k),k);
 for(let c of charges)if(c.unit===b&&!exploding){c.body=bd;c.rel=c.at.clone().sub(b.p)}
 if(sim-recent>.5)chain=0;recent=sim;chain++;
 if(chain>3){$('combo').textContent=chain+' × 连锁！';$('combo').style.opacity=1}
}
function evaluate(){
 for(let t of builds){
  if(t.pending)continue;
  for(let l=0;l<t.h;l++){
   const layer=t.layers[l],above=t.units.filter(b=>b.live&&b.l>l);
   if(!above.length)break;
   let base=layer.filter(b=>b.live),strength=base.reduce((s,b)=>s+b.hp,0);
   const needed=Math.min(layer.length,above.length/(t.h-l-1))*(l?.49:t.form==='steps'?.8:.62);
   // Remaining connections carry gravity across adjacent spans, but not unsupported islands.
   let reach=new Set(base),queue=base.slice();
   for(let b of queue)for(let n of b.links)if(n.live&&n.l>=l&&!reach.has(n)){reach.add(n);queue.push(n)}
   if(strength>=needed){
    for(let q of above)if(!reach.has(q))drop(q,q.p,0);
    continue
   }
   const dir=V(0,0,0);
   for(let b of layer){dir.x+=(b.p.x-t.x)*(b.live?1-b.hp:1);dir.z+=(b.p.z-t.z)*(b.live?1-b.hp:1)}
   if(dir.length()<.01)dir.set(.55,0,.8);dir.normalize();
   t.pending=true;
   const pivot=V(t.x,H*l,t.z);
   for(let n=l;n<t.h;n++)later(.08+(n-l)*.085,()=>{
    for(let b of t.layers[n])if(b.live)drop(b,pivot,0,dir);
    sound(98,26,.47,.17,'noise');if(n===t.h-1)t.pending=false;
    shake=Math.max(shake,.095)
   });
   break
  }
 }
 refresh()
}
function blast(p,big=false){
 const radius=big?7.35:4.95;
 shake=big?.47:.32;boom(big?1.2:1);burst(p,big);rubble(p,42,10,true);
 for(let b of pieces){
  let d=p.distanceTo(b.p);
  if(d>=radius)continue;
  if(b.live)chip(b,(big?2.52:2.09)*(1-d/radius),p,4+8*(1-d/radius));
  else if(!b.retired&&b.body.position.distanceTo(p)<radius){
   b.body.wakeUp();b.body.velocity.y+=3
  }
 }
 for(let g of gas)if(g.live&&g.p.distanceTo(p)<radius+1.15)ignite(g);
 evaluate()
}
function ignite(g){
 if(!g.live)return;
 g.live=false;destroy(g.root);later(.14,()=>blast(g.p,true))
}
function plant(unit,at){
 if(charges.length>=18)return toast('最多同时放置 18 颗');
 if(!pay(0))return;
 if(unit.t?.sculpt)at=at.clone().addScaledVector(cam.position.clone().sub(at).normalize(),.14);
 if(unit.l===0&&!unit.t.form){const facing=cam.position.clone().sub(unit.p);facing.y=0;at=unit.p.clone().addScaledVector(facing.normalize(),.56)}
 let b=new Batch();for(let i of [-1,0,1])b.cyl(red,i*.178,0,0,.113,.65,8);
 b.b(ink,0,0,0,.64,.16,.26);b.b(gold,0,.37,0,.12,.15,.11);
 let root=group(scene,at.x,at.y,at.z);b.flush(root);
 const tag=label(charges.length+1,'bomb');charges.push({root,unit,at,tag});sound(760,1200);refresh()
}
function unplant(index){
 if(index<0||exploding||ended)return;
 let q=charges.splice(index,1)[0];if(!q)return;
 destroy(q.root);q.tag.remove();if(!free)money+=tools[0][2];
 charges.forEach((a,i)=>a.tag.textContent=i+1);refresh()
}
function detonate(){
 if(exploding||ended||busy||machine.hit>sim)return;
 if(!charges.length){if(choice===2)swing();else toast('先选择炸药，再点击楼体布置');return}
 exploding=true;machine.goal=null;
 let pending=charges.slice();
 pending.forEach((q,i)=>{pulse(q.at,1.56,0xff3a15,.29+i*.16);q.tag.classList.add('blink')});sound(820,920,.22);
 pending.forEach((q,i)=>later(.27+i*.16,()=>{
  q.tag.remove();destroy(q.root);charges.splice(charges.indexOf(q),1);blast(q.unit.l===0&&!q.body?q.unit.p:q.at);
  if(i===pending.length-1)later(.44,()=>{exploding=false;refresh()})
 }));
 refresh()
}

const fxColors=[0xdb8544,0xb84327,0xf5e4bb,0x515258,0x8c8173,0xad704d],cm=new Map();
function mat(c){if(!cm.has(c))cm.set(c,new T.MeshLambertMaterial({color:c}));return cm.get(c)}
function particle(p,c,size,vel,life,dust=false){
 if(fx.length>=620)return;
 const mesh=new T.Mesh(boxGeo,mat(c));scene.add(mesh);mesh.position.copy(p);mesh.rotation.set(R(),R(),R());mesh.scale.setScalar(size);
 fx.push({mesh,v:vel,start:sim,life,size,dust})
}
function rubble(p,n,k=3,fire=false){
 for(let i=0;i<n;i++){
  let v=V(R()-.5,R()*.87,R()-.5).multiplyScalar(k+3);
  particle(p,fxColors[Math.floor(R()*6)],.074+R()*.34,v,.7+R()*1.3)
 }
 if(fire){
  for(let i=0;i<26;i++)particle(p,i%2?0xff6a10:0xffe469,.5+R()*1.25,V(R()-.5,R()*.8,R()-.5).multiplyScalar(11),.19+R()*.27,true);
  let light=new T.PointLight(0xff8521,110,14,1.8);scene.add(light);light.position.copy(p);fx.push({mesh:light,start:sim,life:.43,light:true})
 }
 for(let i=0;i<Math.min(11,n);i++)particle(p,i%2?0xbeb5a8:0xe4d4b6,.24+R()*.83,V(R()-.5,R()*.55,R()-.5).multiplyScalar(5),.53+R()*.68,true)
}
function physics(dt){
 if(scrap.length)world.step(1/60,dt,4);
 let changed=false;
 for(let [b,v,q] of impact){
  if(!b.live||q.spent)continue;
  if(q.t!==b.t&&v>4.4)q.spent=true;
  chip(b,Math.min(1.1,v*.114),q.p,v*.3);changed=true
 }
 impact.length=0;
 if(changed)evaluate();
 for(let s of scrap){
  let b=s.b,bd=b.body;
  if(b.retired)continue;
  let vel=bd.velocity.length();
  b.obj.quaternion.copy(bd.quaternion);b.obj.position.set(0,-H*.5,0).applyQuaternion(b.obj.quaternion).add(bd.position);
  if(!b.bounced&&sim-b.born>.19&&(bd.position.y<1.89||vel<2&&b.prev>4)){
   b.bounced=true;
   let p=V().copy(bd.position);rubble(p,6,3);shake=Math.max(shake,.055);
   if(sim>(world.lastThud||0)){world.lastThud=sim+.086;sound(306,35,.44,.27,'noise');sound(74,22,.36,.13,'sine')}
   if(b.l>0&&b.prev>5.5){
    let pile=new Batch();
    for(let i=0;i<17;i++)pile.b(choose(fxColors),rand()*2.18-1.09,.1+rand()*.46,rand()*2.18-1.09,.31+rand()*.88,.22+rand()*.51,.53+rand()*.52,rand()*3,rand()*.6-.3);
    let m=pile.flush(city);m.position.set(p.x,0,p.z);world.removeBody(bd);b.retired=true;b.obj.visible=false
   }
  }
  b.prev=vel;
  for(let g of gas)if(g.live&&vel>2.6&&bd.position.distanceTo(g.p)<2.05)ignite(g)
 }
 for(let i=fx.length-1;i>=0;i--){
  let q=fx[i],age=sim-q.start,f=age/q.life,m=q.mesh;
  if(f>=1){m.removeFromParent();fx.splice(i,1);continue}
  if(q.light){m.intensity=105*(1-f)**3;continue}
  m.position.addScaledVector(q.v,dt);
  if(q.dust){q.v.multiplyScalar(1-dt*1.8);q.v.y+=dt*.7}
  else{q.v.y-=17*dt;if(m.position.y<.12){m.position.y=.12;q.v.y=Math.abs(q.v.y)*.31;q.v.multiplyScalar(.7)}}
  m.rotation.x+=dt*3;m.rotation.z+=dt*2;m.scale.setScalar(q.size*(q.dust?Math.sin(f*PI):Math.min(1,(1-f)*3)))
 }
}
function shadeBlock(b){
 if(!b.live)return;
 if(b.core.material!==paint)b.core.material.dispose();
 b.core.material=xray?new T.MeshBasicMaterial({color:b.hp<.95?0xff4441:b.t.safe?green:b.l?0x68e3e5:0xffbd25,transparent:true,opacity:b.l?.17:.91,depthWrite:false}):paint;
 for(let child of b.obj.children)if(child!==b.core)child.visible=!xray
}
function scan(){
 xray=!xray;$('xray').classList.toggle('active',xray);pieces.forEach(shadeBlock);refresh()
}
function strike(u,tool,p){
 if(!u?.live)return;
 if(tool===3&&u.l>0)return toast('重锤只能敲击地面层，试试切割');
 if(u.t?.safe)return toast('受保护的建筑不能直接拆除');
 if(!pay(tool))return;
 if(u.t){
  const dmg=tool===3?.51:tool===2?1.16:1;
  chip(u,dmg,p,tool===2?6:2.3,tool===3);rubble(p,9);
  if(tool===2){
   for(let q of u.links)if(q.live&&q.l===u.l&&q.p.distanceTo(machine.root.position)<5.9)chip(q,.38,p,4)
  }
 }else ignite(u);
 sound(tool===1?6700:800,110,.35,.23,'noise');sound(tool===1?1680:240,48,.26,.18,'sawtooth');shake=.09;evaluate()
}
function swing(){
 const m=machine;if(m.hit>sim||exploding)return;
 const head=m.root.position.clone().add(V(Math.sin(m.root.rotation.y)*3.65,1.4,Math.cos(m.root.rotation.y)*3.65));
 let b=pieces.concat(gas).filter(b=>b.live&&!b.t?.safe&&b.p.distanceTo(head)<2.86).sort((a,b)=>a.p.distanceTo(head)-b.p.distanceTo(head))[0];
 if(!b)return toast('靠近底层柱子再挥斗');
 m.hit=sim+.66;later(.32,()=>{if(!b.live)return;strike(b,2,b.p);const contact=b.p.clone().lerp(m.root.position,.36);spray(contact,21,2.81,true);pulse(contact,2.8,0xffd18c,.31,true);shake=.17;sound(162,45,.31,.22,'triangle')})
}
function drive(dt){
 if(ended)return;
 const m=machine,p=m.root.position;
 if(m.hit>sim){let f=1-(m.hit-sim)/.66;m.arm.rotation.x=-.25-.53*Math.sin(f*PI*2);m.stick.rotation.x=-.4*Math.sin(f*PI);return}
 m.arm.rotation.x=-.25;m.stick.rotation.x=0;
 if(choice!==2||exploding||busy)return;
 let dir=V((+!!keys.KeyD)-(+!!keys.KeyA),0,(+!!keys.KeyS)-(+!!keys.KeyW)).applyAxisAngle(V(0,1,0),yaw);
 if(dir.length())m.goal=null;
 if(m.goal){
  if(m.goal.target&&!m.goal.target.live){m.goal=null;return}
  dir.subVectors(m.goal.p,p);dir.y=0;
  if(dir.length()<(m.goal.target?3.9:.2)){
   if(m.goal.target){m.root.rotation.y=Math.atan2(dir.x,dir.z);swing()}
   m.goal=null;return
  }
 }
 if(dir.length()){
  dir.normalize();m.root.rotation.y=Math.atan2(dir.x,dir.z);
  let next=p.clone().addScaledVector(dir,dt*5.6);
  next.x=clamp(next.x,-side+.5,side-.5);next.z=clamp(next.z,-side+.5,side-.5);
  if(pieces.some(q=>q.live&&!q.l&&Math.hypot(q.p.x-next.x,q.p.z-next.z)<1.84)){m.goal=null;return}
  p.copy(next);m.body.position.y=Math.sin(sim*30)*.021;
  if(sim>(m.motor||0)){m.motor=sim+.13;sound(80,40,.19,.05,'sawtooth')}
 }
}
function cast(x,y){
 cursor.set(x/innerWidth*2-1,1-y/innerHeight*2);ray.setFromCamera(cursor,cam);
 let targets=pieces.filter(q=>q.live).map(q=>q.core).concat(gas.filter(g=>g.live).map(g=>g.mesh));
 let hits=ray.intersectObjects(targets,false);
 if(xray)hits.sort((a,b)=>(a.object.userData.piece?.l||0)-(b.object.userData.piece?.l||0)||a.distance-b.distance);
 if(hits.length){
  let {object,point}=hits[0],u=object.userData.piece||object.userData.gas;
  return {u,p:point}
 }
 return {u:null,p:ray.ray.intersectPlane(ground,V())}
}
function act(x,y){
 if(ended||exploding||busy||machine.hit>sim||!$('overlay').hidden)return;
 for(let i=0;i<charges.length;i++){
  const r=charges[i].tag.getBoundingClientRect();if(Math.hypot(x-r.x-r.width/2,y-r.y-r.height/2)<21)return unplant(i)
 }
 let {u,p}=cast(x,y);
 if(choice===2){
  if(p)machine.goal={target:u,p:u?u.p:p};
  return
 }
 if(!u)return toast('点击墙面、柱子或燃气罐');
 if(u.t?.safe)return toast('绿色楼是保护建筑');
 if(choice===0)plant(u,p);else handTool(u,choice,p)
}
const fingers=new Map();let drag=false,dist0=0;
canvas.oncontextmenu=e=>e.preventDefault();
canvas.onpointerdown=e=>{
 orbit=null;canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,{x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY});
 drag=fingers.size>1||e.button!==0;dist0=0
};
canvas.onpointermove=e=>{
 const x=e.clientX,y=e.clientY,p=fingers.get(e.pointerId);
 if(!p){mousePt=[x,y];return}
 outline.visible=false;mousePt=null;
 if(fingers.size>1){
  const other=[...fingers.values()].find(q=>q!==p),d=Math.hypot(other.x-x,other.y-y);
  if(dist0)zoom=clamp(zoom*d/dist0,.52,2.25);dist0=d
 }else{
  if(Math.hypot(x-p.startX,y-p.startY)>5)drag=true;
  if(drag){
   if(e.buttons===2||e.shiftKey){
    let delta=V(p.x-x,0,p.y-y).applyAxisAngle(V(0,1,0),yaw);pan.addScaledVector(delta,extent/zoom/innerHeight);pan.clampScalar(-11,11)
   }else{yaw-=(x-p.x)*.008;pitch=clamp(pitch+(y-p.y)*.005,.18,1.28)}
  }
 }
 p.x=x;p.y=y;fit()
};
canvas.onpointerup=e=>{if(fingers.has(e.pointerId)&&!drag)act(e.clientX,e.clientY);fingers.delete(e.pointerId)};
canvas.onpointercancel=e=>fingers.delete(e.pointerId);
canvas.onpointerleave=()=>{mousePt=null;outline.visible=false};
canvas.onwheel=e=>{e.preventDefault();adjust(e.deltaY<0?1.12:1/1.12)};
function quarter(n){
 orbit={from:yaw,to:(orbit?orbit.to:yaw)+n*PI/2,start:performance.now()};outline.visible=false;mousePt=null;
}
$('left').onclick=()=>quarter(-1);$('right').onclick=()=>quarter(1);
function adjust(n){zoom=clamp(zoom*n,.52,2.25);fit()}
$('plus').onclick=()=>adjust(1.18);$('minus').onclick=()=>adjust(1/1.18);$('home').onclick=resetCam;
$('xray').onclick=scan;$('undo').onclick=()=>unplant(charges.length-1);$('fire').onclick=detonate;
function restart(){init(job,free,customLayout)}
$('restart').onclick=()=>{if(money===jobs[job][1]&&!fallen&&!charges.length)restart();else panel('重置工地？','<p>本次布置和破坏会清空，预算将全部恢复。</p>',[['取消',close],['重新开始',restart]])};
$('jobs').onclick=()=>{
 panel('拆迁合同','<p>预算用完前达到拆除目标。剩余预算越多，评级越高。</p><div class="levels">'+order.map(id=>jobs[id]).map(([name,budget,target],i)=>'<button class="level '+(!free&&job===order[i]?'sel':'')+'"><b>'+String(i+1).padStart(2,'0')+'</b>'+name+'<small>'+cash(budget)+'　目标 '+target+'%　'+('★'.repeat(stars[order[i]]||0))+'</small></button>').join('')+'</div>');
 document.querySelectorAll('.level').forEach((b,i)=>b.onclick=()=>init(order[i]))
};
$('sandbox').onclick=()=>{
 panel('自由沙盒','<p>工具不限次数，预算无限，建筑倒完也不会结算。选一种布局，随时重建。</p><div class="levels">'+['奶蛙大厦','打工鸭总部','咸鱼翻身罐头厂','续命奶茶塔','港区仓库','燃气连锁','双塔试验','三楼连拆','极限高塔','混合街区'].map(s=>'<button class="level">'+s+'</button>').join('')+'</div>');
 document.querySelectorAll('.level').forEach((b,i)=>b.onclick=()=>init([11,8,9,10,0,6,2,4,0,7][i],true,i===8?[[0,0,3,3,10,3]]:null))
};
$('help').onclick=()=>panel('工地手册','<p>拖动旋转，Q / E 每次转 90°，滚轮或双指缩放。右键拖动平移。按 X 查看承重透视。</p><p>1　炸药　点击建筑安放，点编号撤回退款。空格按顺序引爆。红色燃气罐可引发二次爆炸。</p><p>2　切割　切断一块构件与相邻钢筋的连接。<br>3　挖掘机　点地面或 WASD 驾驶，点底层柱子自动靠近挥斗，也可按空格挥斗。<br>4　重锤　只够到底层，两次敲碎单块。</p><p>驾驶免费，每次有效挥斗计费。失去支撑的构件计入进度。保护建筑损毁一块即违约。</p>',[['继续施工',close]]);
addEventListener('keydown',e=>{
 if(e.code==='Escape'&&!$('overlay').hidden){if($('dismiss'))close();return}
 if(!$('overlay').hidden||e.repeat||ended)return;
 keys[e.code]=true;
 if(e.code==='Space'){e.preventDefault();detonate()}
 if(e.code==='KeyX')scan();
 if(e.code==='KeyQ'||e.code==='KeyE')quarter(e.code==='KeyQ'?-1:1);
 if(e.code==='KeyZ')unplant(charges.length-1);
 let n=Number(e.key)-1;if(tools[n])pickTool(n)
});
addEventListener('keyup',e=>delete keys[e.code]);addEventListener('blur',()=>{for(let k of Object.keys(keys))delete keys[k];fingers.clear()});

function inspect(){paused=true;ended=true;$('hint').textContent="工程完工 · 拖动查看废墟，重置可再挑战"}
function result(ok){
 ended=true;
 const saved=money,rank=1+(saved>=jobs[job][1]*.15)+(saved>=jobs[job][1]*.38);
 if(ok){
  stars[job]=Math.max(stars[job]||0,rank);try{localStorage.dkStars=JSON.stringify(stars)}catch{}
  for(let j=0;j<4;j++)sound([392,523,659,784][j],880,.32,.09,'triangle',j*.11)
 }else sound(260,58,.72,.14,'sawtooth');
 const txt=ok?'合同完成':harm?'保护建筑受损':'预算耗尽';
 panel(txt,'<p>'+jobs[job][0]+'　拆除 '+progress()+'%　目标 '+jobs[job][2]+'%</p><div class="result">'+(ok?'★'.repeat(rank)+'　结余 '+cash(saved):'未达标')+'</div><p>'+(ok?'拆除得分 '+score+'　·　失稳构件 '+fallen+' 块':harm?'换一个倒塌方向，避开绿楼。':jobs[job][5])+'</p>',ok?[['重试',restart],['查看工地',inspect],[job===7?'选择合同':'下一关',()=>job===7?$('jobs').click():init(order[order.indexOf(job)+1])]]:[['选择合同',()=>$('jobs').click()],['重新开始',restart]],false)
}
function tick(dt){
 sim+=dt;
 for(let i=timers.length-1;i>=0;i--)if(timers[i].at<=sim)timers.splice(i,1)[0].fn();
 drive(dt);physics(dt);moveTools();
 for(let c of charges)if(c.body){c.at.copy(c.rel).applyQuaternion(c.body.quaternion).add(c.body.position);c.root.position.copy(c.at)}
 if(sim-recent>.94)$('combo').style.opacity=0;
 if(!free&&!ended&&!timers.length&&!exploding){
  const done=progress()>=jobs[job][2],fail=harm||(!charges.length&&(money<100||money<350&&!pieces.some(u=>u.live&&!u.t.safe&&!u.l)&&!gas.some(g=>g.live)));
  if(done||fail){
   if(!finishAt)finishAt=sim+1.95;
   if(sim>=finishAt&&sim-lastHit>1.22)result(done&&!harm)
  }else finishAt=0
 }
}
let prev=performance.now();
function animate(now){
 requestAnimationFrame(animate);let dt=Math.min(.073,(now-prev)/1000);prev=now;
 if(!$('overlay').hidden)return;
 if(orbit){const t=clamp((now-orbit.start)/340,0,1);yaw=orbit.from+(orbit.to-orbit.from)*(t*t*(3-2*t));fit();if(t===1)orbit=null}
 tick(dt);
 if(shake>.001){
  shake*=Math.exp(-dt*7.4);fit();cam.position.x+=(R()-.5)*shake;cam.position.y+=(R()-.5)*shake
 }else if(shake){shake=0;fit()}
 if(mousePt){
  const {u}=cast(...mousePt);outline.visible=!!u&&u.live;
  if(outline.visible&&u.t?.sculpt)outline.box.copy(u.core.geometry.boundingBox).translate(u.obj.position);
  else if(outline.visible){let h=u.t?(u.l||u.t.form?1.5:.55):1;outline.box.setFromCenterAndSize(u.p,V(h*2,2.63,h*2))}
  mousePt=null
 }
 for(let c of charges)pin(c.tag,c.at.clone().add(V(0,.27,0)));
 for(let b of builds)if(b.tag)pin(b.tag,V(b.x,H*b.h+1.92,b.z));
 renderer.render(scene,cam)
}
init(order[0]);resize();requestAnimationFrame(animate);
