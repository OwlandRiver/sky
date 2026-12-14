import Phaser from 'phaser'

const {sin,cos,abs,floor,hypot,exp,min,max}=Math
const hash=(i:number)=>{const n=sin(i*12.9898+77)*43758;return n-floor(n)}
let c:CanvasRenderingContext2D
const box=(x:number,y:number,w:number,h:number,color:string)=>{
 c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))
}
const ink='#151533',gold='#ffce58',white='#fff8df',cyan='#68fff2'
function label(s:string,x:number,y:number,n=9,color=white,align:CanvasTextAlign='left'){
 c.font='bold '+n+'px monospace';c.textAlign=align;c.fillStyle=ink;c.fillText(s,x,y+1);c.fillStyle=color;c.fillText(s,x,y)
}
function disk(x:number,y:number,r:number,col:string){
 for(let i=-r;i<=r;i++){const w=Math.round(Math.sqrt(r*r-i*i));box(x-w,y+i,2*w+1,1,col)}
}
let x=0,y=-255,vx=0,vy=0,cx=0,cy=y,t=0,zoom=1,manual=1,face=1
let down=false,mx=320,my=180,last=-2,burst=0,landed=false,landing:number|null=null
const keys=new Set<string>()
const powers=['Burst','Rise','Dive','Land']
const particles:{x:number,y:number,u:number,v:number,life:number}[]=[]
function sparks(n:number){
 for(let i=0;i<n;i++)particles.push({x,y,u:cos(i*2.4)*110,v:sin(i*2.4)*110,life:.38})
}
function power(i:number){
 down=false;landing=null;landed=false
 if(i===3){landing=0;burst=0;return}
 const angle=i===1?-Math.PI/2:i===2?Math.PI/2:Math.atan2(my-180,mx-320)
 vx=cos(angle)*790;vy=sin(angle)*790;burst=.42;sparks(30)
}
function roof(i:number){return -75-floor(hash(i+12)*115)}
function move(dt:number){
 t+=dt;burst-=dt
 let u=Number(keys.has('d'))-Number(keys.has('a')),v=Number(keys.has('s'))-Number(keys.has('w'))
 if(u||v){landing=null;landed=false}
 else if(down){u=(mx-320)/155;v=(my-180)/155}
 else if(landing!==null&&!landed)v=1
 const scale=260/max(1,hypot(u,v))
 if(burst<=0){
 const ease=1-exp(-dt*(u||v?5:10))
 vx+=(u*scale-vx)*ease;vy+=(v*scale-vy)*ease
 }
 if(abs(vx)>8)face=Math.sign(vx)
 x+=vx*dt;y+=vy*dt
 if(y>=(landing??0)){
 y=landing??0
 if(!landed){sparks(20);landed=true}
 vx=vy=0;burst=0
 }
 const speed=hypot(vx,vy)
 cx+=(x+vx*.085-cx)*(1-exp(-dt*8))
 cy+=(y+vy*.085-cy)*(1-exp(-dt*8))
 zoom+=(manual*(1-min(.32,speed*.0005))-zoom)*(1-exp(-dt*4))
 if(speed>100)particles.push({x:x-6*face,y:y+Math.random()*10-5,u:-vx*.1,v:-vy*.1,life:.24})
 for(let i=particles.length-1;i>=0;i--){
 const p=particles[i];p.life-=dt;p.x+=p.u*dt;p.y+=p.v*dt
 if(p.life<=0)particles.splice(i,1)
 }
}
function sky(){
 const gradient=c.createLinearGradient(0,0,0,300)
 ;['#524eb1','#bc70cc','#ff8394','#ffb873','#fff2af'].forEach((s,i)=>gradient.addColorStop(i/4,s))
 c.fillStyle=gradient;c.fillRect(0,0,640,360)
 box(0,0,640,360,'rgba(12,17,69,'+min(.97,max(0,(-cy-340)/1050))+')')
 for(let i=0;i<115;i++){
 const a=hash(i)*640,b=hash(i+140)*200
 box(a,b,1,1,'#fffadfaa')
 if(i%13===0){box(a-1,b,3,1,white);box(a,b-2,1,5,white)}
 }
 const sy=122+min(110,(-cy-255)*.1)
 for(let r=85;r>32;r-=9)disk(472,sy,r,'#ffbe6116')
 disk(472,sy,35,'#ffffcb')
 for(let i=0;i<5;i++)box(433,sy+7+i*6,78,1+i*.45,'#ffac86')
 for(let layer=1;layer<=3;layer++){
 const off=cx*.09*layer+t*layer*3
 for(let i=floor(off/240)-1;i<=floor(off/240)+3;i++){
 const id=i+layer*80
 const a=i*240-off,b=(((hash(id)*175+layer*35-cy*.12*layer)%415)+415)%415-100
 for(let j=0;j<12;j++){
 const h=3+floor(hash(id*12+j)*18)*sin(j*.26)
 const z=a+j*11
 box(z,b-h,33,h,'#ffd1ab');box(z-4,b-h+3,32,h,'#ff9fa3')
 box(z-8,b-h*.46+2,33,h*.46+2,'#e382ac')
 if(j%3===0)box(z-30,b+8,44,2,'#ffcca8')
 }
 }
 }
}
function city(){
 for(let l=0;l<4;l++){
 const f=[.16,.33,.6,1][l],step=[36,53,78,132][l],off=cx*f
 const base=180-cy*f*zoom
 const color=['#ad69a1','#795599','#453c7c','#20204b'][l]
 for(let i=floor((off-330/zoom)/step)-1;i<(off+340/zoom)/step;i++){
 const id=i+l*113,a=320+(i*step-off)*zoom,w=(step-(l===3?21:3))*zoom
 const b=base+(l===3?roof(i):-35-hash(id)*100)*zoom
 if(b>405)continue
 const edge=['#f5989c','#e78598','#bb729d','#72548d'][l]
 box(a+6,b-8,w*.45,9,color)
 if(hash(id+4)>.45){
 box(a+11,b-34,2,30,color);box(a+10,b-35,4,3,sin(t*4+i)>0?'#ff495e':white)
 box(a+8,b-16,8,10,color)
 }
 box(a,b,w,base-b+260,color);box(a,b,w,2,edge)
 box(a+w*.76,b+2,w*.24,base-b+250,edge)
 if(l===0)continue
 for(let j=5;j<w-4;j+=l===3?10:7){
 box(a+j-1,b+4,2,base-b+210,'#221b4e55')
 for(let k=6;k<min(360-b,base-b+18);k+=l===3?12:8){
 const q=hash(id*70+j*14+k)
 box(a+j,b+k,l===3?6:4,l===3?7:4,q>.78?(q>.89?gold:'#ff9774'):j>w*.74?'#ffb38c':l===3?'#414580':'#9990ce88')
 }
 }
 if(l===3){
 box(a-2,b,w+4,5,ink);box(a-2,b,w+4,1,'#ffc397')
 box(a+4,b+21,3,65,hash(i)>.5?cyan:'#ff559a')
 box(a+12,b-12,20,12,ink);box(a+13,b-11,18,2,edge)
 for(let j=0;j<4;j++)box(a+14+j*4,b-7,2,5,color)
 }
 }
 }
 const road=180-cy*zoom
 box(0,road,640,190,ink);box(0,road,640,4,'#9281b3')
 for(let i=0;i<14;i++)box(i*52-(cx*zoom%52),road+26,26,2,gold)
}
// Hand-drawn sprite with a separate flowing cape.
const sprite=[
'     kkkkkk','   kkppppppk','  kpppwwwpppk','  kppkkkkkkkk','  kkkccccccck','   kpkccckcck','    kpsssss k','   rrkssssk','  rrrrkkkkrr',' kwwpprrrpwwk','kwppwwgygppwk','kppkkpgygpkpk','kyyk kpgpkkyyk',' kk  kpppk kk','    kyyyyyk','    kppwppk','   kppkkppk','   kppk kppk','  kyyk  kyyk','  krrk  krrk','  krrrk krrrk','  kkkkk kkkkk']
const palette:Record<string,string>={k:ink,p:'#4346a3',w:white,c:cyan,s:'#f99b69',r:'#f33156',g:gold,y:'#fff18b'}
function hero(){
 const speed=hypot(vx,vy),fast=min(1,speed/240)
 c.save();c.translate(320+(x-cx)*zoom,180+(y-cy)*zoom-18*zoom+(landed?0:sin(t*3)*2))
 c.scale(face*zoom,zoom);c.rotate(Math.atan2(vy,abs(vx)+.1)*fast+fast*1.48)
 for(let j=0;j<42;j++){
 const a=-6-j*(.49+fast*.68)+sin(t*5-j*.18)*2,b=-6+j*(.78-fast*.49)+sin(t*7-j*.22)*(j*.09)
 box(a,b,6,12-j*.08,'#991c52');box(a,b,5,7,'#fa354f');box(a,b,4,2,'#ff9869')
 }
 sprite.forEach((row,j)=>[...row].forEach((s,i)=>{if(palette[s])box(i*2-13,j*2-24,2,2,palette[s])}))
 c.restore()
}
function hud(){
 box(12,12,114,32,ink);box(12,12,3,32,gold)
 c.font='italic 900 17px sans-serif';c.fillStyle=white;c.textAlign='left';c.fillText('SKYBOUND',21,30)
 label('CENTRAL HEIGHTS',22,40,7,cyan)
 box(512,12,116,32,ink)
 label(Math.round(-y/3)+' m',522,26,10);label(Math.round(hypot(vx,vy)*1.2)+' km/h',618,26,10,gold,'right')
 label(landed?'LANDED':burst>0?'SUPERSONIC':hypot(vx,vy)<5?'HOVER':'CRUISE',522,38,8,cyan)
 for(let i=0;i<4;i++){
 const a=214+i*54
 box(a,296,50,36,ink);box(a+2,298,46,32,mx>a&&mx<a+50&&my>296&&my<332?'#514381':'#302c5b')
 const col=[gold,cyan,'#ff7793','#bd9eff'][i]
 box(a,330,50,2,col);label(String(i+1),a+4,306,7)
 for(let j=-5;j<=5;j++){
 const k=abs(j)
 if(!i){box(a+26-k,308+j,4,1,col);box(a+32-k,308+j,4,1,col)}
 else {box(a+24+j,307+(i===1?k-2:2-k),2,3,col);if(i===3)box(a+18,312,15,2,col)}
 }
 label(powers[i].toUpperCase(),a+25,325,8,white,'center')
 }
 box(116,338,408,15,ink)
 label('HOLD TO FLY   /   RELEASE TO HOVER   /   DOUBLE CLICK TO BURST   /   SCROLL TO ZOOM',320,349,8,white,'center')
}
class City extends Phaser.Scene{
 surface!:Phaser.Textures.CanvasTexture
 create(){
 this.surface=this.textures.createCanvas('city',640,360)!
 c=this.surface.context
 this.add.image(0,0,'city').setOrigin(0)
 const track=(p:Phaser.Input.Pointer)=>{mx=p.x;my=p.y}
 this.input.on('pointermove',track)
 this.input.on('pointerdown',(p:Phaser.Input.Pointer)=>{
 track(p)
 if(my>=296&&my<=332&&mx>=214&&mx<430){if(mx<268){mx=320+face*160;my=180}power(floor((mx-214)/54));return}
 if(p.middleButtonDown()){power(landed?1:3);return}
 if(t-last<.31){power(0);last=-2;return}
 last=t;down=true;landed=false;landing=null
 })
 window.onpointerup=()=>{
 if(down&&t-last<.24){
 const a=cx+(mx-320)/zoom,b=cy+(my-180)/zoom,i=floor(a/132)
 if(b>=-8)landing=0
 else if(y<roof(i)&&abs(b-roof(i))<12&&a-i*132<111){landing=roof(i);x=a;vx=0}
 }
 down=false
 }
 window.onblur=()=>{down=false;keys.clear()}
 window.onwheel=e=>manual=min(1.45,max(.65,manual-e.deltaY*.001))
 window.onkeydown=e=>{keys.add(e.key.toLowerCase());if(!e.repeat&&/^[1-4 ]$/.test(e.key))power(e.key===' '?0:+e.key-1)}
 window.onkeyup=e=>keys.delete(e.key.toLowerCase())
 }
 update(_:number,ms:number){
 move(min(ms/1000,.06));sky();city()
 for(const p of particles)box(320+(p.x-cx)*zoom,180+(p.y-cy)*zoom-16,p.life*15,2,p.life>.17?white:gold)
 if(burst>0)for(let i=0;i<37;i++)box(hash(i+t)*640,hash(i)*360,31,1,'#ffffff88')
 hero();hud();this.game.canvas.dataset.flight=landed?"landed":burst>0?"burst":hypot(vx,vy)>1?"moving":"hover";this.surface.refresh()
 }
}
new Phaser.Game({type:Phaser.AUTO,width:640,height:360,pixelArt:true,scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},scene:City})
