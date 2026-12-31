'use strict';
// Sculpt material in site coordinates, then batch each destructible structural cell.
function sculpture(form,x,y,z){
 const a=Math.abs(x),d=Math.hypot(x,z),yellow=0xffd32c,dark=0x221829,cream=0xffe4a1,orange=0xf99919;
 const ell=(X,Y,Z,w,h,r)=>((x-X)/w)**2+((y-Y)/h)**2+((z-Z)/r)**2<=1;
 const tube=(x1,y1,x2,y2,r,Z=0,X=a)=>{
  const dx=x2-x1,dy=y2-y1,k=clamp(((X-x1)*dx+(y-y1)*dy)/(dx*dx+dy*dy),0,1);
  return (X-x1-k*dx)**2+(y-y1-k*dy)**2+(z-Z)**2<r*r
 };
 if(form==='frog'){
  if(y<2.63&&a<4.3&&Math.abs(z)<2.75){
   if(y<.43||y>2.22)return ink;
   if(z>2.12&&a<1.3)return a<.18||y>1.93?ink:glass;
   return a<1.5?steel:y<.7||y>1.95?gold:0x9f4626
  }
  if(Math.hypot(a-1.72,z)<.98&&y<3.95)return 0x453021;
  if(tube(2.05,9.5,2.13,7.08,1.57))return orange;
  for(let s of [-1,1])if(tube(-1.65,3.67,2.14,7.38,1.04,s*.69,x*s))return s>0?0xffb41b:0xe89016;
  if(ell(Math.sign(x)*5.8,12,.3,.91,.95,.92))return 0x47311c;
  if(tube(6.02,12.3,8.94,15.84,.94)||tube(8.94,15.84,4.24,17.31,1.16))return y>15.35?yellow:0xffb523;
  if(ell(Math.sign(x)*1.83,24.47,1.86,.98,.91,.95)){
   let v=Math.hypot(a-1.96,y-24.45);
   return v<.59&&z>2.1?(y>24.64&&a<1.95?ivory:0x131625):z>2.2?0x78df4e:0x45ac3c
  }
  if(z>1.3&&y>=20.48&&y<23.3&&a<1.98&&((y-23.15)/2.72)**2+(x/2.02)**2<1&&z<2.99){
   if(y>22.82&&a<1.67&&(y>23||a%1.125<.9)||y<21.05&&a<.94)return 0xfff9e8;
   return y<21.48?0xad3031:0x331320
  }
  if(ell(0,22.7,0,2.93,3.58,2.48)||ell(0,19.95,0,3.44,3.97,2.68)||ell(0,17.36,0,5.16,2.93,3.19))return yellow;
  if(ell(0,13.22,0,6.14,5.7,4.47)){
   if(z>1.48&&(x/5.4)**2+((y-13.48)/3.62)**2<1)return cream;
   if(z<0&&Math.abs(y-12.6)<.62&&a%1.5<.98)return glass;
   return y<11?0xffab19:yellow
  }
 }
 if(form==='duck'){
  if(y<H&&Math.hypot(a-3,z-1)<2.55)return y<.55?ink:orange;
  if(y>=10.55&&y<11.78&&a<3.53&&z>2.05&&z<5.71-.069*x*x)return y>11.06?0xff9916:0xdc5717;
  if(z>=2.12&&z<3.93&&Math.hypot(a-2.61,y-12.87)<.93)return y>13.12&&a<2.65?0xfff8ee:dark;
  if(ell(0,11,0,6.48,4.64,4.05)){
   if(z>1.46&&Math.hypot(a-4.55,y-11.67)<.86)return 0xff8c68;
   return yellow
  }
  if(ell(0,5.66,0,5.46,4.44,3.95)){
   if(y<4.45)return 0x285587;
   if(z>1&&a<.85)return red;
   if(Math.abs(y-6.17)<.73&&a%1.86<1.29)return glass;
   return ivory
  }
  if(tube(5,7.22,7.58,5.92,1.42))return yellow;
  if(x>6&&x<9.6&&y<5.35&&y>2.78&&Math.abs(z)<.78)return y>4.64?0x54251b:0x96402a;
  if(y>14.53&&y<15.31&&d<7.02||y>=15.3&&ell(0,15,0,6.62,3.32,5.88))return a<.68?gold:0xff7818
 }
 if(form==='fish'){
  if(y<9.8&&d<7.12){
   if(y<.74||Math.abs(y-1.44)<.23||y>8.69)return y>9.24?steel:0x94ccd3;
   if(d>6.59&&y<3.83&&Math.abs(Math.atan2(x,z)*10%2)<1.4)return glass;
   return y>4.41&&y<8.03?0xd43b28:ivory
  }
  if(y>=9.7&&x< -5&&a<9.89&&Math.abs(y-13.2)<(a-4.7)*.79&&Math.abs(z)<1.1)return 0x14728e;
  if(y>15&&y<18.18&&a<3.13-(y-15)*.58&&Math.abs(z)<.8)return 0x2586a8;
  if(ell(1,13,0,7.91,3.87,2.84)){
   if(z>1.13&&Math.hypot(x-5.2,y-13.54)<1.38)return Math.abs(Math.abs(x-5.2)-Math.abs(y-13.54))<.32?dark:ivory;
   if(x>6.78&&Math.abs(y-12.39)<.25)return dark;
   return y<12.4?ivory:y>15?0x176889:0x4bc2ca
  }
 }
 if(form==='tea'){
  if(y<16.41&&d<4.42+y*.143){
   if(y<.61)return 0x6a3427;
   if(y<6.13&&Math.hypot((Math.atan2(x,z)+PI)*5%2.62-1.31,y%2.7-1.35)<1.04)return 0x412337;
   if(y>7.79&&y<10.5)return 0x149989;
   return y<6?0xc27d42:y>14.44?ivory:0xffc881
  }
  if(y>16.21&&y<17.84&&d<7.45)return y<16.98?0x146574:0x24cdc2;
  if(y>17.64&&y<20.31&&ell(0,17.81,0,6.61,2.37,6.61))return ivory;
  if(y>17.4&&Math.hypot(x-(y-18)*.47,z)<1.21)return Math.floor(y*1.4)%4?red:ivory
 }
 return 0
}
function sculptCell(t,i,j,l){
 const b=new Batch(),n=8,dx=W/n,dy=H/n;
 for(let u=0;u<n;u++)for(let v=0;v<n;v++){
  let x=(u+.5-n/2)*dx,y=(v+.5)*dy,old=0,start=0;
  for(let k=0;k<=n;k++){
   let c=k===n?0:sculpture(t.form,x+(i-(t.w-1)/2)*W,l*H+y,(k+.5-n/2)*dx+(j-(t.d-1)/2)*W);
   if(c!==old){
    if(old)b.b(old,x,y,(k+start-n)*dx/2,dx,dy,(k-start)*dx);
    start=k;old=c
   }
  }
 }
 if(!b.p.length)return null;
 const root=group(t.root);
 if(i===(t.w-1)/2&&j===t.d-1){
  if(t.form==='frog'&&!l)sign(root,'奶蛙大厦',0,1.66,-.29,5.14,1.13,'#b12b1e');
  if(t.form==='fish'&&l===2)sign(root,'咸 鱼 翻 身',0,.89,1.31,8.64,2.81,'#ba3024');
  if(t.form==='tea'&&l===3)sign(root,'续 命 茶',0,1.24,.18,6.24,2.24,'#086258');
  if(t.form==='duck'&&l===6)sign(root,'打 工 鸭',0,.71,-.31,4.85,1.49,'#203b57','#fff6b6')
 }
 const mesh=b.flush(root);mesh.geometry.computeBoundingBox();return root
}
function customModule(t,i,j,l){
 if(t.sculpt)return sculptCell(t,i,j,l);
 if(t.form==='link'&&i===2&&l!==3||t.form==='steps'&&i>2-Math.floor(l/2)||t.form==='arch'&&i===2&&l<3)return null;
 if(t.form==='tank'){
  const a=group(t.root),b=new Batch();
  if(l<3){
   for(let s of [-1,1])for(let q of [-1,1]){
    b.b(steel,s*1.15,H/2,q*1.15,.36,H,.36);
    b.beam(gold,V(s*1.15,0,q*1.15),V(-q*1.15,H,s*1.15),.18)
   }
   b.b(ink,0,H-.1,0,2.9,.2,2.9)
  }else{
   let r=l===3?2.95:3.73;
   b.cyl(l===4?0xd54126:0x1c8892,0,H/2,0,r,H,20);
   for(let h of [.15,H-.15])b.cyl(ivory,0,h,0,r+.09,.18,20);
   if(l===4)sign(a,'快乐水',0,H/2,r+.05,4.15,1.84,'#ba2a12');
   if(l===5)b.cyl(steel,0,H+.27,0,1.28,.54,12)
  }
  b.flush(a);return a
 }
 return moduleArt(t,i,j,l)
}
