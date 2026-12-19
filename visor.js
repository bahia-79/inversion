import * as THREE from 'three';
import {GLTFLoader} from './lib/GLTFLoader.js';
import {RoomEnvironment} from './lib/RoomEnvironment.js';

const tour=document.querySelector('.tour');
const lienzo=tour.querySelector('.lienzo'), pasos=[...tour.querySelectorAll('.paso')], botones=[...tour.querySelectorAll('.indice button')];
const modo=tour.dataset.modo;
const R=new THREE.WebGLRenderer({antialias:true,alpha:true});
R.setPixelRatio(Math.min(devicePixelRatio,1.8));
R.toneMapping=THREE.ACESFilmicToneMapping; R.toneMappingExposure=.95;
R.shadowMap.enabled=true; R.shadowMap.type=THREE.PCFSoftShadowMap;
lienzo.prepend(R.domElement);
const S=new THREE.Scene(), C=new THREE.PerspectiveCamera(32,1,.5,500);
S.environment=new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;
S.environmentIntensity=.55;
const sol=new THREE.DirectionalLight(0xffdfb8,2.4); sol.position.set(22,46,28); sol.castShadow=true;
sol.shadow.mapSize.set(2048,2048); Object.assign(sol.shadow.camera,{left:-32,right:32,top:42,bottom:-32,far:130}); sol.shadow.bias=-.0006; sol.shadow.normalBias=.04;
S.add(sol, new THREE.HemisphereLight(0xbcd4ff,0x2a2018,.7));
const suelo=new THREE.Mesh(new THREE.CircleGeometry(34,72),new THREE.MeshStandardMaterial({color:0x232c3d,roughness:1}));
suelo.rotation.x=-Math.PI/2; suelo.position.y=-.4; suelo.receiveShadow=true; S.add(suelo);
const aro=new THREE.Mesh(new THREE.RingGeometry(34,34.12,128),new THREE.MeshBasicMaterial({color:0xc8a24b}));
aro.rotation.x=-Math.PI/2; aro.position.y=-.39; S.add(aro);

const Z=[0,4.95,8.22,11.49,14.64,17.79,20.37];
const grupos=[]; const fantasmas=[];
new GLTFLoader().load('3d/b79.glb',g=>{
  g.scene.traverse(o=>{ if(o.isMesh){ o.castShadow=o.receiveShadow=true; if(o.material.opacity<1){o.material.transparent=true;o.material.depthWrite=false;o.castShadow=false;} }});
  for(let p=1;p<=7;p++){ const gr={p,todo:new THREE.Group(),partes:{},lift:0,op:1,muro:1,fach:1}; S.add(gr.todo); grupos.push(gr); }
  [...g.scene.children].forEach(o=>{ const m=o.name.match(/^P(\d)_(\w+)/); if(!m)return; const gr=grupos[m[1]-1]; gr.partes[m[2]]=o; gr.todo.add(o); });
  grupos.forEach(gr=>gr.todo.traverse(o=>{ if(o.isMesh){o.material=o.material.clone();o.userData.a=o.material.opacity;o.userData.t=o.material.transparent;} }));
  if(modo==='altura') crearFantasmas();
  tour.classList.add('listo'); window.visorListo=true;
});
function crearFantasmas(){
  const P=(x,y)=>new THREE.Vector2((x-830)/57,(678-y)/57);
  const forma=new THREE.Shape([P(296,245),P(1660,245),P(1662,1108),P(80,1125)]);
  const mat=new THREE.MeshBasicMaterial({color:0xe8c46e,transparent:true,opacity:.16,depthWrite:false,side:THREE.DoubleSide});
  const linea=new THREE.LineBasicMaterial({color:0xf3d58a,transparent:true,opacity:.9});
  for(let k=0;k<3;k++){
    const geo=new THREE.ExtrudeGeometry(forma,{depth:2.9,bevelEnabled:false}); geo.rotateX(-Math.PI/2);
    const g=new THREE.Group(); g.add(new THREE.Mesh(geo,mat), new THREE.LineSegments(new THREE.EdgesGeometry(geo),linea));
    g.position.y=Z[6]+.9+k*2.95; g.userData.k=k; g.visible=false; S.add(g); fantasmas.push(g);
  }
}
let actual=-1, giro=0;
const meta={az:0,el:0,d:0,y:0};
function leer(){
  const mitad=innerHeight*.55; let i=0;
  pasos.forEach((p,k)=>{ if(p.getBoundingClientRect().top<mitad) i=k; });
  return i;
}
const cam={az:2.35,el:.3,d:95,y:10};
const mira=new THREE.Vector3(0,10,0), miraM=new THREE.Vector3();
let visible=false; new IntersectionObserver(e=>visible=e[0].isIntersecting).observe(tour);
let an=0,al=0;
function medir(){ const w=lienzo.clientWidth,h=lienzo.clientHeight; if(w===an&&h===al)return; an=w;al=h; R.setSize(w,h,false); C.aspect=w/h; C.updateProjectionMatrix(); }
let antes=performance.now();
function cuadro(t){
  requestAnimationFrame(cuadro); const dt=Math.min(.05,(t-antes)/1000); antes=t;
  if(!visible) return; medir();
  const i=leer(), ds=pasos[i].dataset;
  if(i!==actual){actual=i;botones.forEach(b=>b.classList.toggle('on',+b.dataset.i===i));}
  const foco=+ds.piso||0, k=1-Math.exp(-dt*3.6), movil=an<900;
  giro+=dt;
  grupos.forEach(gr=>{
    let lift=0,op=1,muro=1,fach=1;
    if(ds.abrir){ lift=(gr.p-1)*2.3; fach=0; muro=.5; if(gr.p===7) op=0; }
    if(foco){
      if(gr.p>foco){ lift=22+(gr.p-foco)*3; op=0; }
      if(gr.p===foco && ds.planta){ muro=+ds.planta; fach=ds.fachada?1:0; }
      if(gr.p<foco) op=ds.solo?0:1;
    }
    gr.lift+=(lift-gr.lift)*k; gr.op+=(op-gr.op)*k*1.4; gr.muro+=(muro-gr.muro)*k; gr.fach+=(fach-gr.fach)*k*1.4;
    gr.todo.position.y=gr.lift; gr.todo.visible=gr.op>.02;
    for(const [n,o] of Object.entries(gr.partes)){
      let a=gr.op; if(n==='fachada'&&gr.p<7){a*=gr.fach;} if(n==='muros'){o.scale.y=gr.muro;}
      o.visible=a>.02;
      o.traverse(m=>{ if(m.isMesh){ const tr=a<.99||m.userData.t; if(m.material.transparent!==tr){m.material.transparent=tr;m.material.needsUpdate=true;} m.material.opacity=m.userData.a*a; m.castShadow=a>.6&&!m.userData.t; }});
    }
  });
  fantasmas.forEach((g,n)=>{ const ver=!!ds.fantasma; g.visible=ver; const obj=Z[6]+.9+n*2.95+(ver?0:12); g.position.y+=(obj-g.position.y)*k*.8; });
  meta.az=+ds.az; meta.el=+ds.el; meta.d=+ds.d*(movil?Math.max(1,.95/(an/al))*(foco?.9:1):1); meta.y=+ds.y;
  cam.az+=(meta.az-cam.az)*k*.7; cam.el+=(meta.el-cam.el)*k; cam.d+=(meta.d-cam.d)*k; cam.y+=(meta.y-cam.y)*k;
  miraM.set(+ds.x||0,cam.y,+ds.z||0); mira.lerp(miraM,k);
  const az=cam.az+Math.sin(giro*.22)*.09;
  C.position.set(mira.x+Math.cos(az)*Math.cos(cam.el)*cam.d, mira.y+Math.sin(cam.el)*cam.d, mira.z+Math.sin(az)*Math.cos(cam.el)*cam.d);
  C.lookAt(mira);
  // en pantallas anchas el edificio queda a la derecha del texto; en celular, arriba
  if(movil) C.setViewOffset(an,al,0,al*.2,an,al); else C.setViewOffset(an,al,-an*.17,0,an,al);
  R.render(S,C);
}
requestAnimationFrame(cuadro);
botones.forEach(b=>b.onclick=()=>pasos[+b.dataset.i].scrollIntoView({behavior:'smooth',block:'start'}));
