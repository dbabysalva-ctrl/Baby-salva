// Enterizo 3D procedural en un tendedero. Si falla WebGL queda la foto.
(()=>{
if(!window.gsap)return;gsap.registerPlugin(ScrollTrigger);
const mm=gsap.matchMedia(),MQ='(prefers-reduced-motion: no-preference)';
mm.add('(prefers-reduced-motion: no-preference)',()=>{
  gsap.from('.copy>*',{y:28,opacity:0,stagger:.12,duration:.8});
  gsap.utils.toArray('.story li').forEach(li=>gsap.from(li,{opacity:.15,x:30,scrollTrigger:{trigger:li,start:'top 85%',end:'top 50%',scrub:true}}));
});
const canvas=document.getElementById('scene');if(!window.THREE)return;
let r;try{r=new THREE.WebGLRenderer({canvas,alpha:true,antialias:innerWidth>760})}catch(e){return}
canvas.parentElement.classList.add('gl');r.setPixelRatio(Math.min(devicePixelRatio,1.5));
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(35,1,.1,50);cam.position.z=9;
scene.add(new THREE.HemisphereLight(0xffffff,0x8e84c8,.95));const sun=new THREE.DirectionalLight(0xffffff,.4);sun.position.set(3,4,5);scene.add(sun);
const s=new THREE.Shape();s.moveTo(-.5,1.5);s.quadraticCurveTo(0,1.05,.5,1.5);s.lineTo(1.1,1.35);s.lineTo(1.85,.55);s.lineTo(1.35,.1);s.lineTo(1,.45);
s.quadraticCurveTo(.85,-.4,1.15,-1.1);s.lineTo(.5,-1.75);s.quadraticCurveTo(0,-1.1,-.5,-1.75);s.lineTo(-1.15,-1.1);s.quadraticCurveTo(-.85,-.4,-1,.45);s.lineTo(-1.35,.1);s.lineTo(-1.85,.55);s.lineTo(-1.1,1.35);s.closePath();
const mat=c=>new THREE.MeshLambertMaterial({color:c}),g=new THREE.Group(),pivot=new THREE.Group();
g.add(new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.25,bevelSize:.1,bevelThickness:.15,bevelSegments:4}),mat(0xcfc8ee)));
for(const y of[.75,.25,-.25]){const b=new THREE.Mesh(new THREE.SphereGeometry(.09,12,8),mat(0xeaf6ed));b.position.set(0,y,.43);g.add(b)}
for(const x of[-.8,.8]){const p=new THREE.Mesh(new THREE.BoxGeometry(.14,.5,.55),mat(0xeaf6ed));p.position.set(x,1.55,.12);g.add(p)}
g.position.y=-1.7;pivot.position.y=1.7;pivot.add(g);scene.add(pivot);
const line=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,12),mat(0xfaf6ee));line.rotation.z=Math.PI/2;line.position.y=1.65;scene.add(line);
const size=()=>{const{clientWidth:w,clientHeight:h}=canvas;r.setSize(w,h,false);cam.aspect=w/h;cam.position.z=w/h<1?9/Math.max(w/h,.7):9;cam.updateProjectionMatrix();r.render(scene,cam)};
new ResizeObserver(size).observe(canvas);
mm.add({ok:MQ,desk:'(min-width: 761px)'},ctx=>{
  if(!ctx.conditions.ok)return;const desk=ctx.conditions.desk;
  gsap.to(g.rotation,{y:Math.PI*2,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:.5}});
  gsap.fromTo(pivot.scale,{x:.85,y:.85,z:.85},{x:desk?1.1:1,y:desk?1.1:1,z:desk?1.1:1,immediateRender:false,scrollTrigger:{trigger:'.story',start:'top bottom',end:'bottom bottom',scrub:true}});
  gsap.fromTo(pivot.rotation,{y:0},{y:Math.PI*(desk?4:2),immediateRender:false,scrollTrigger:{trigger:'.story',start:'top center',end:'bottom center',scrub:true}});
  // La prenda viaja a la sección de marca y cambia de color en cada paso
  const home=document.querySelector('.stage'),fig=document.querySelector('.story figure'),body=g.children[0].material;
  const go=el=>{el.appendChild(canvas);fig.classList.toggle('gl',el===fig)};
  ScrollTrigger.create({trigger:'.story',start:'top 60%',end:'bottom 30%',onToggle:t=>go(t.isActive?fig:home)});
  document.querySelectorAll('.story li').forEach(li=>ScrollTrigger.create({trigger:li,start:'top 60%',end:'bottom 60%',onToggle:t=>t.isActive&&body.color.set(li.dataset.c)}));
  let on=true;const io=new IntersectionObserver(([e])=>on=e.isIntersecting);io.observe(canvas);
  const tick=t=>{if(on&&!document.hidden){pivot.rotation.z=Math.sin(t*1.2)*.05;r.render(scene,cam)}};gsap.ticker.add(tick);
  return()=>{gsap.ticker.remove(tick);io.disconnect();go(home);body.color.set(0xcfc8ee)};
});
})();
