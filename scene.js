// Seeded arctic panorama. Draw once per viewport change.
function landscape(){
 const canvas=document.querySelector('#sky'),c=canvas.getContext('2d')
 const w=canvas.clientWidth,h=canvas.clientHeight,r=Math.min(devicePixelRatio,2)
 canvas.width=w*r;canvas.height=h*r;c.scale(r,r)
 let seed=2412
 const rnd=()=> (seed=seed*16807%2147483647)/2147483647
 function poly(color,...points){
   c.fillStyle=color;c.beginPath()
   for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
   c.fill()
 }
 function line(color,size,...points){
   c.strokeStyle=color;c.lineWidth=size;c.beginPath()
   for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
   c.stroke()
 }
 function glow(x,y,r,color){
   const g=c.createRadialGradient(x,y,0,x,y,r)
   g.addColorStop(0,color);g.addColorStop(1,'transparent')
   c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
 }
 const sky=c.createLinearGradient(0,0,0,h)
 ;['#031110','#0b2926','#1b4841','#639385','#102824'].forEach((a,i)=>sky.addColorStop(i/4,a))
 c.fillStyle=sky;c.fillRect(0,0,w,h)
 c.globalCompositeOperation='screen'
 for(let i=0;i<w*h/620;i++){
   const x=rnd()*w,y=rnd()*h*.74,a=rnd()
   c.fillStyle='rgba(245,248,225,'+a*.87+')'
   c.fillRect(x,y,a*1.6,a*1.6)
   if(a>.973){glow(x,y,9,'#defaff55');line('#ffffef88',.6,x-3,y,x+3,y);line('#fffadd88',.6,x,y-4,x,y+4)}
 }
 for(let b=0;b<3;b++){
   for(let x=-w*.2;x<w*1.2;x++){
     const u=x/w,t=u*8+b*.63
     const y=h*(.34+.16*Math.sin(t-2)+.052*Math.sin(2*t)+.014*Math.cos(t*4)+.04*b)
     const length=h*(.16+rnd()*.14+.1*Math.sin(t))
     const offset=(u-.55)*h*.33
     const g=c.createLinearGradient(0,y,0,y-length)
     const a=(.06+.055*Math.cos(t*1.55)+rnd()*.035)*(b===1?1:.6)
     g.addColorStop(0,'#0000');g.addColorStop(.14,'rgba(63,255,158,'+a+')')
     g.addColorStop(.5,'rgba(46,189,145,'+a*.72+')');g.addColorStop(1,'#0000')
     line(g,1.7,x,y,x+offset,y-length)
   }
 }
 c.globalCompositeOperation='source-over'
 const narrow=w<650
 // Jagged ridges with branching snowfields
 for(let b=0;b<3;b++){
   let ridge=[]
   function split(x,y,z,v,d){
     if(z-x<2){ridge.push([x,y]);return}
     const m=(x+z)/2,n=(y+v)/2+(rnd()-.5)*d
     split(x,y,m,n,d*.58);split(m,n,z,v,d*.58)
   }
   const shape=[.57,.48,.61,.55,.68,.73,.68,.59,.63,.48,.55]
   const y=i=>h*(shape[i]+(narrow?.115:0)+b*.055+rnd()*.062)
   let prev=y(0)
   for(let i=1;i<=10;i++){let next=y(i);split((i-1)*w/10,prev,i*w/10,next,h*.074);prev=next}
   ridge.push([w,prev])
   const rock=['#426662','#234743','#102e2d'][b]
   poly(rock,0,h,...ridge.flat(),w,h)
   for(let i=1;i<ridge.length;i++){
     let [x,v]=ridge[i], [a,l]=ridge[i-1]
     let slope=ridge[Math.max(0,i-12)][1]-v
     const depth=(.03+.09*rnd())*h*(slope>0?1:.38)
     const tint=b===2?'#87ada51e':slope>0?'#d8ece87a':'#a0c9c537'
     poly(tint,a,l,x,v,x+depth*.09,v+depth*.25,x-depth*.47,v+depth,a-depth*.23,l+depth*.29)
   }
 }
 function fir(x,y,s,color){
   line(color,Math.max(1,s*.021),x,y,x,y-s)
   for(let j=0;j<20;j++){
     let a=j/23,top=y-s+s*a
     for(const side of [-1,1]){
       let d=side*s*(.02+a*.23)*(.55+rnd()*.6)
       poly(color,x,top,x+d*.64,top+s*.075,x+d,top+s*(.08+rnd()*.09),x+d*.4,top+s*.108,x,top+s*.16)
       if(s>55)line('#bddad715',s*.007,x,top,x+d*.64,top+s*.075,x+d*.8,top+s*.1)
     }
   }
 }
 for(let b=0;b<3;b++){
   for(let x=0;x<w;x+=1+rnd()*3){
     const y=h*(.83+b*.04+.033*Math.sin(x/w*7+b))
     fir(x,y,h*(.04+rnd()*.076),['#20413b','#15332e','#0b2521'][b])
   }
 }
 const floor=h*.856
 c.fillStyle='#132e2b';c.fillRect(0,floor,w,h)
 c.save();c.translate(w*(narrow?.73:.79),floor)
 const unit=Math.min(w/560,h/780,1.6)
 c.scale(unit,unit)
 glow(0,-12,137,'#ffd38342')
 function cabin(x,y,s){
   c.save();c.translate(x,y);c.scale(s,s)
   c.fillStyle='#091e1d';c.fillRect(-28,-20,56,20)
   poly('#74968e',-35,-19,-19,-34,18,-34,34,-19)
   poly('#102725',-34,-19,-20,-32,-6,-19)
   for(let a=-24;a<=23;a+=9){
     c.fillStyle=rnd()>.21?'#ffdc89':'#765531';c.fillRect(a,-14,4,7)
     glow(a+2,-10,11,'#ffb34e99')
   }
   line('#e8b05d',1,-8,-19,32,-19)
   c.restore()
 }
 for(let j=0;j<6;j++)cabin(-174+j*49,rnd()*12,.52+rnd()*.5)
 for(let j=0;j<10;j++){
   let a=18-j*1.55,y=-j*14
   line('#091a1a',2,-a,y,a-1.55,y-14,a,y,-a+1.55,y-14,-a,y,a,y)
 }
 line('#081c1a',2,0,-140,0,-170)
 for(let n=1;n<4;n++){
   c.strokeStyle='#e5c78555';c.lineWidth=.8;c.beginPath();c.arc(0,-170,n*14,0,Math.PI*2);c.stroke()
 }
 glow(0,-170,20,'#ffc056');glow(0,-170,5,'#fff');c.fillStyle='#fff3c9';c.fillRect(-1.6,-172,3.2,4)
 cabin(-48,15,1.5);cabin(22,16,1.12);cabin(-105,21,.88)
 c.restore()
 for(let x=0;x<w;x+=3+rnd()*7){
   const d=Math.pow(Math.abs(x/w-.5)*2,4)
   fir(x,h*1.03,h*(.08+rnd()*.09+d*(.22+rnd()*.3)),'#061614')
 }
 const shade=c.createLinearGradient(0,0,0,h)
 ;[[0,'#041310af'],[.19,'#03141125'],[.48,'#04161465'],[.77,'#04151105'],[1,'#030e0efa']].forEach(([p,k])=>shade.addColorStop(p,k))
 c.fillStyle=shade;c.fillRect(0,0,w,h)
 glow(w/2,h*.45,Math.max(w*.36,h*.45),'#031714d9')
}
landscape()
let viewport=innerWidth
addEventListener('resize',()=>{if(innerWidth!==viewport){viewport=innerWidth;landscape()}})
for(let i=0;i<85;i++){
 const f=document.createElement('i')
 f.style.cssText='left:'+Math.random()*100+'%;animation-delay:-'+Math.random()*22+'s;animation-duration:'+(9+Math.random()*13)+'s;width:'+(1+Math.random()*2.5)+'px'
 document.querySelector('#snow').append(f)
}
