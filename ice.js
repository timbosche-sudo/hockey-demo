const T=THREE,pi=Math.PI,V=(...a)=>new T.Vector3(...a),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),D=13.5
function decode(s){
 let a=s.split(' ').map(Number),r=[]
 while(a.length){
 let [f,u,v]=a.splice(0,3),i=(u-124)/100,j=(v-144)/100,k=1+.044265*i+.66548*j
 let x=(11.476*i+60.745*j+11.487)/k,z=(-4.892*i+36.794*j-.2678)/k
 r.push([f,x,cl(z,-41,41)])}
 return r
}
function at(a,f){
 let i=1;while(i<a.length-1&&f>a[i][0])i++
 let b=a[i-1],c=a[i],l=a[i-2]||b,r=a[i+1]||c,h=c[0]-b[0],t=cl((f-b[0])/h)
 return [1,2].map(k=>b[k]+(c[k]-b[k])*t*t*(3-2*t)+h*t*(1-t)*((1-t)*(c[k]-l[k])/(c[0]-l[0])-t*(r[k]-b[k])/(r[0]-b[0])))
}
const puck=decode(puckData),scene=new T.Scene(),cam=new T.OrthographicCamera(-45,45,45,-45,.1,500)
const canvas=document.querySelector('#rink'),ctx=canvas.getContext('2d'),W=canvas.width
const gl=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
gl.setSize(W,W);scene.background=new T.Color(0x163147)
const group=(p=scene)=>{let g=new T.Group;p.add(g);return g}
const mats={},cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,14,10),pole=new T.CylinderGeometry(1,1,1,10)
function mesh(p,geo,col,x,y,z,w,h,d){
 let m=new T.Mesh(geo,typeof col=='object'?col:(mats[col]??=new T.MeshStandardMaterial({color:col,roughness:.59})))
 m.scale.set(w,h,d);m.position.set(x,y,z);p.add(m);return m
}
const box=(p,...a)=>mesh(p,cube,...a),orb=(p,...a)=>mesh(p,ball,...a)
function join(o,a,b){let v=V(...b),u=V(...a);o.position.copy(u).lerp(v,.5);v.sub(u);o.scale.y=v.length();o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize())}
function rod(p,c,r,a,b){let o=mesh(p,pole,c,0,0,0,r,1,r);if(a)join(o,a,b);return o}
const light=new T.DirectionalLight(0xfffaf1,2.1);light.position.set(-30,60,-25);scene.add(light,new T.HemisphereLight(0xf1faff,0xb4c9e3,1.94))
function texture(w,h,draw){let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=1;return t}
let ice=texture(2048,870,c=>{
 c.scale(10.24,870/85);c.translate(0,42.5)
 let g=c.createLinearGradient(0,-43,0,43);g.addColorStop(0,'#c6dbe8');g.addColorStop(.38,'#f4f9fb');g.addColorStop(.64,'#eef6fb');g.addColorStop(1,'#c9dce8')
 c.beginPath();c.roundRect(0,-42.5,200,85,28);c.fillStyle=g;c.fill();c.clip()
 function path(col,w,...a){c.strokeStyle=col;c.lineWidth=w;c.beginPath();for(let [x,z] of a)c.lineTo(x,z);c.stroke()}
 const red='#d65e69',blue='#467fb5'
 function circle(x,z,r,col,w){c.beginPath();c.arc(x,z,r,0,2*pi);if(w){c.lineWidth=w;c.strokeStyle=col;c.stroke()}else{c.fillStyle=col;c.fill()}}
 path(red,1,[100,-43],[100,43]);circle(100,0,15,blue,.2);circle(100,0,.6,blue)
 for(let side of [0,1]){c.save();if(side){c.translate(200,0);c.scale(-1,1)}
 path(blue,1,[75,-43],[75,43]);path(red,.19,[11,-43],[11,43])
 c.beginPath();c.moveTo(11,-4);c.lineTo(15.47,-4);c.arc(11,0,6,-.73,.73);c.lineTo(11,4);c.closePath();c.fillStyle='#90c8e4';c.fill();c.stroke()
 for(let z of [-22,22]){
 circle(31,z,15,red,.18);circle(31,z,1,red);circle(80,z,1,red)
 for(let a of [-1,1])for(let b of [-1,1]){
 path(red,.17,[31+a*4,z+b*.8],[31+a*1,z+b*.8],[31+a*1,z+b*2.8])
 path(red,.18,[31+a*2.8,z+b*14.73],[31+a*2.8,z+b*16.7])}}
 c.restore()}
 let seed=123,rand=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let j=0;j<6500;j++){let x=rand()*200,z=rand()*85-42.5;path(j%2?'#ffffff45':'#6c97aa12',.035,[x,z],[x+rand()*4-2,z+rand()*4-2])}
 c.strokeStyle='#334f6633';c.lineWidth=1.4;c.beginPath();c.roundRect(0,-42.5,200,85,28);c.stroke()
})
function plane(p,map,x,y,z,w,h){let m=mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),x,y,z,1,1,1);m.rotation.x=-pi/2;return m}
plane(scene,ice,100,0,0,200,85).material.depthWrite=true
const white=0xf7fbff,navy=0x082046,black=0x101a25,green=0x02916c,gold=0xffbd22,royal=0x123f95
let points=[]
for(let [x,z,q] of [[172,14.5,0],[28,14.5,1],[28,-14.5,2],[172,-14.5,3]])for(let i=0;i<=18;i++){let t=(q+i/18)*pi/2;points.push([x+28*Math.cos(t),z+28*Math.sin(t)])}
for(let i=0;i<points.length;i++){
 let [x,z]=points[i],[u,v]=points[(i+1)%points.length],g=group();g.position.set((x+u)/2,0,(z+v)/2);g.rotation.y=-Math.atan2(v-z,u-x)
 let len=Math.hypot(x-u,z-v)+.05
 box(g,white,0,1.8,0,len,3.6,.42);box(g,gold,0,.32,0,len,.64,.49);box(g,0x254e70,0,3.6,0,len,.18,.62)
}
for(let side of [0,1]){
 let net=group();net.position.x=side?189:11;net.rotation.y=side*pi
 const post=(a,b)=>rod(net,0xdf192b,.126,a,b),twine=(a,b)=>rod(net,0xa5b5bf,.031,a,b)
 for(let s of [-3,3]){post([0,0,s],[0,4,s]);post([0,4,s],[-2,4,s]);post([-2,4,s],[-3.3,0,s]);for(let h=0;h<=4;h+=.4)twine([0,h,s],[-3.3+.325*h,h,s])}
 post([0,4,-3],[0,4,3]);post([-3.3,0,-3],[-3.3,0,3]);post([-2,4,-3],[-2,4,3])
 for(let k=-3;k<=3;k+=.34){twine([0,4,k],[-2,4,k]);twine([-2,4,k],[-3.3,0,k])}
 for(let j=0;j<=4;j+=.4)twine([-3.3+.325*j,j,-3],[-3.3+.325*j,j,3])
}
let shadow=texture(128,128,c=>{let g=c.createRadialGradient(64,64,2,64,64,64);g.addColorStop(0,'#132b45a0');g.addColorStop(1,'#16345000');c.fillStyle=g;c.fillRect(0,0,128,128)})
function player([id,team,s],ix){
 let a=decode(s),g=group(),body=group(g),goal=id=='G',shirt=team?white:navy,trim=team?gold:green,pants=team?royal:0x07152c
 plane(g,shadow,.3,.04,.25,5,4)
 orb(body,pants,0,2.26,0,.65,.57,.83)
 let trunk=orb(body,shirt,.28,3.24,0,.76,1.17,1.02);trunk.rotation.z=-.32
 orb(body,trim,.1,2.64,0,.72,.16,.99)
 orb(body,team?royal:white,.12,2.81,0,.73,.074,.98)
 orb(body,shirt,.52,3.8,0,.79,.61,1.31)
 orb(body,0xb48668,.97,4.38,0,.48,.54,.49)
 orb(body,goal?white:pants,.87,4.69,0,.645,.6,.614)
 for(let t of [-.29,0,.29])box(body,0x556575,1.48,4.34,t,.05,.68,.04)
 for(let y of [4.14,4.39,4.59])box(body,0x354252,1.47,y,0,.07,.045,.9)
 let limbs=[-1,1].map(b=>{
 let boot=group(g);box(boot,black,0,0,0,1.06,.43,.4);box(boot,0x8596a1,0,-.26,0,1.13,.11,.09)
 let pad=group(g);if(goal){box(pad,royal,0,0,0,.56,1.98,.98);for(let j of [-.72,0,.72])box(pad,white,.31,j,0,.04,.08,.94)}
 return {boot,pad,thigh:rod(g,pants,.395),shin:rod(g,shirt,.306),band:rod(g,trim,.32),arm:rod(g,shirt,.35),sleeve:rod(g,trim,.353),fore:rod(g,shirt,.31),glove:orb(g,goal?white:pants,0,0,0,.4,.38,.4)}})
 let stick=rod(g,black,.077),blade=rod(g,black,.14)
 function update(f){
 g.visible=f>=a[0][0]&&f<=a.at(-1)[0];if(!g.visible)return
 let [x,z]=at(a,f),[x0,z0]=at(a,f-4),[x1,z1]=at(a,f+4),[px,pz]=at(puck,f)
 let speed=Math.hypot(x1-x0,z1-z0),dir=Math.atan2(z1-z0,x1-x0),look=Math.atan2(pz-z,px-x)
 let carrier=(ix==2&&f<34)||(ix==1&&((f>=55&&f<159)||(f>230&&f<278)))||(ix==4&&f>=167&&f<=230)||(ix==0&&f>=302&&f<=328)
 let w=goal?1:carrier?.16:team?.72:ix==0&&f>=275?.05:.37
 if(f>348&&!goal)w=.1
 let angle=dir+Math.atan2(Math.sin(look-dir),Math.cos(look-dir))*w
 if(goal)angle=cl(look,-1.25,1.25)
 g.position.set(x,0,z);g.rotation.y=-angle
 let drop=goal?cl((f-326)/11):0,kick=ix==0?cl((f-318)/6)*cl((335-f)/8):0
 let step=Math.sin(f*.29+ix)*cl(speed/4)*(1-kick)*(goal?0:1)
 body.position.y=-1.02*drop+.08*Math.abs(step)
 let bx=3.78,bz=1.72,by=.17
 if(carrier){let dx=px-x,dz=pz-z;bx=dx*Math.cos(angle)+dz*Math.sin(angle);bz=-dx*Math.sin(angle)+dz*Math.cos(angle);let sc=Math.min(1,5/Math.hypot(bx,bz));bx*=sc;bz*=sc}
 if(ix==0&&f>=329&&f<343)by+=1.8*(343-f)/14
 if(!team&&ix!=0&&f>355){by+=6*cl((f-355)/20);bx-=2*cl((f-355)/20)}
 let top=[1,3.7-drop,cl(-bz*.46,-1.3,1.3)],end=[bx,by,bz],mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
 join(stick,top,end);join(blade,end,[bx+.91,by,bz-.2])
 limbs.forEach(({boot,pad,thigh,shin,band,arm,sleeve,fore,glove},i)=>{
 let b=i*2-1,lift=b==1?kick:0,hip=[0,2.24-drop,b*.48],knee=[.47+step*b*.38,1.43-.93*drop,b*(.68+.35*drop)],foot=[-.31+step*b*.97-1.55*lift,.34+1.42*lift+.14*Math.max(0,b*step),b*(.89+.4*Math.abs(step)+1.68*drop)]
 boot.position.set(...foot);boot.rotation.y=-b*(.17+.35*Math.abs(step)+drop)
 join(thigh,hip,knee);join(shin,knee,foot);join(band,mix(knee,foot,.38),mix(knee,foot,.59))
 pad.position.set(.6,1.07-.58*drop,b*(.87+drop));pad.rotation.x=b*drop*1.5
 let shoulder=[.52,3.8-drop,b*1.08],elbow=[.84,3-drop,b*1.36],hand=mix(top,end,b*bz>=0?.4:.08)
 if(goal&&b<0)hand=[1.4,3.1-drop,b*2.16]
 join(arm,shoulder,elbow);join(sleeve,mix(shoulder,elbow,.57),mix(shoulder,elbow,.81));join(fore,elbow,hand);glove.position.set(...hand)
 })
 }
 return {update,g,a,id,team}
}
let players=tracks.map(player),disk=rod(scene,black,.37,[0,0,0],[0,.22,0])
const inferred=f=>(f>62&&f<75)||(f>79&&f<135)||(f>157&&f<178)||(f>217&&f<248)||(f>301&&f<330)||f>=334
function project(x,z,y=.1){let v=V(x,y,z).project(cam);return [(1+v.x)*W/2,(1-v.y)*W/2]}
function draw(time,iso=false,paths=false,flight=true){
 let f=time*30,zoom=iso?53:45
 cam.top=cam.right=zoom;cam.left=cam.bottom=-zoom;cam.up.set(0,iso?1:0,iso?0:-1);cam.position.set(iso?96:42,iso?103:135,iso?86:0);cam.lookAt(42,0,0);cam.updateProjectionMatrix()
 players.forEach(o=>o.update(f));let [x,z]=at(puck,f);disk.position.set(x,.17,z)
 gl.render(scene,cam);ctx.drawImage(gl.domElement,0,0)
 let c=ctx,U=W/900
 function line(a,b,col,width){c.strokeStyle=col;c.lineWidth=width*U;c.lineCap='round';c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()}
 function trail(a,n,col,w,isP=false,ix=0){
 for(let j=0;j<n;j++){
 let t=f-j;if(t<=a[0][0]||t>a.at(-1)[0]+1)continue
 let gap=isP?inferred(t):(ix===0&&t>191&&t<271)||(ix===7&&t>71&&t<105)
 if(gap&&Math.floor(t)%4>=2)continue
 c.globalAlpha=(1-j/n)*.94
 line(project(...at(a,t)),project(...at(a,t-1)),col,w)}
 c.globalAlpha=1}
 if(paths)players.forEach(({a,team},i)=>trail(a,50,i==0?'#00ab89':team?'#bf8821':'#29569b',3,false,i))
 if(flight)trail(puck,38,'#ff471e',4.8,true)
 players.forEach(({id,g,team},i)=>{
 if(!g.visible)return
 let [u,v]=project(g.position.x,g.position.z,iso?4.9:.2)
 if(!i||i==7&&f>71&&f<105){
 let [a,b]=project(g.position.x,g.position.z)
 c.save();if(i||f>191&&f<271)c.setLineDash([6*U,5*U]);c.strokeStyle=i?'#af8022':'#00bc91';c.lineWidth=2.8*U;c.shadowBlur=9*U;c.shadowColor='#00ffb3';c.beginPath();c.ellipse(a,b,22*U,(iso?15:22)*U,0,0,pi*2);c.stroke();c.restore()}
 if(!id)return
 c.font='bold '+(i?15:18)*U+'px Arial';c.textAlign='center';c.textBaseline='middle';c.lineWidth=4*U;c.strokeStyle='#f3f9ff';c.fillStyle=i?team?'#244887':'#092039':'#00604c'
 let yy=v-(i?22:34)*U;if(yy<14*U)yy=v+29*U
 c.strokeText(id,u,yy);c.fillText(id,u,yy)
 })
 let [a,b]=project(x,z,.35)
 c.beginPath();c.arc(a,b,5.4*U,0,pi*2);c.fillStyle='#101724';c.fill();c.lineWidth=2.4*U;c.strokeStyle='#ff5125';c.stroke()
}
