import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
export const HARD_VARIANTS={document:{a:'present',b:'missing'},tool:{a:0,b:Math.PI/2},binder:{a:3,b:2},status:{a:'#22a783',b:'#d89b32'},mug:{a:'present',b:'missing'},chair:{a:2.9,b:4.0},clock:{a:-Math.PI/2,b:Math.PI/3}};
const PRESETS={overview:{p:[12,12,15],t:[0,.8,0]},desks:{p:[1,9,10],t:[-1,1,-1.5]},records:{p:[10,7,6],t:[4,1.3,-3]},meeting:{p:[9,9,13],t:[1.5,.7,2]},tools:{p:[-5,8,10],t:[-3,1,1.6]}};
export function createHard(aHost,bHost,onSelect,onView,onFailure){
 const resources=[],renderers=[],models=[],cameras=[];let disposed=false,dirty=true,raf=0,down=null,found=new Set(),review=false,slowFrames=0,slowReported=false;
 const geomCache=new Map(),materialCache=new Map();
 function material(color){if(!materialCache.has(color)){const m=new THREE.MeshStandardMaterial({color,roughness:.68,metalness:.06});materialCache.set(color,m);resources.push(m);}return materialCache.get(color);}
 function geometry(kind,args){const key=kind+JSON.stringify(args);if(!geomCache.has(key)){const g=kind==='box'?new RoundedBoxGeometry(...args,2,Math.min(.045,Math.min(...args)/4)):kind==='cylinder'?new THREE.CylinderGeometry(...args):new THREE.TorusGeometry(...args);geomCache.set(key,g);resources.push(g);}return geomCache.get(key);}
 function build(b){
  const scene=new THREE.Scene();scene.background=new THREE.Color('#e8f1f5');scene.add(new THREE.HemisphereLight('#effaff','#92adbd',2.5));
  const sun=new THREE.DirectionalLight('#ffffff',3.0);sun.position.set(-5,12,8);sun.castShadow=true;sun.shadow.mapSize.set(512,512);Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:1,far:30});sun.shadow.bias=-.001;scene.add(sun);scene.add(new THREE.AmbientLight('#bddbec',.5));
  const pickables=[],targets={},markers={};
  function box(parent,x,y,z,w,h,d,color,label='Workplace equipment',id=null){const m=new THREE.Mesh(geometry('box',[w,h,d]),material(color));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;m.userData={label,id};parent.add(m);pickables.push(m);return m;}
  function cyl(parent,x,y,z,r,h,color,label='Workplace equipment',id=null){const m=new THREE.Mesh(geometry('cylinder',[r,r,h,20]),material(color));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;m.userData={label,id};parent.add(m);pickables.push(m);return m;}
  function ghost(x,y,z,w,h,d,id){const m=box(scene,x,y,z,w,h,d,'#ffffff','Empty item position',id);const mat=new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false});resources.push(mat);m.material=mat;m.castShadow=false;m.receiveShadow=false;return m;}
  function target(id,group,point){group.userData.id=id;targets[id]={group,point:new THREE.Vector3(...point)};const helper=new THREE.BoxHelper(group,0x00a7cf);helper.visible=false;helper.material.depthTest=false;helper.renderOrder=9;scene.add(helper);markers[id]=helper;resources.push(helper.geometry,helper.material);}
  function tagGroup(label,id){const g=new THREE.Group();g.userData={label,id};scene.add(g);return g;}
  box(scene,0,-.12,0,14,.24,10,'#ccdce4','Floor');
  box(scene,0,1.8,-5,14,3.6,.15,'#eef4f6','Back wall');box(scene,-7,1.0,-1.8,.15,2,6.5,'#dce8ee','Side wall');
  // Architectural details remain identical in both environments.
  box(scene,-3.9,2.35,-4.88,3.7,1.65,.06,'#87b9d0','Window');box(scene,-3.9,2.35,-4.82,.06,1.7,.06,'#ffffff','Window frame');box(scene,-3.9,2.35,-4.82,3.75,.06,.06,'#ffffff','Window frame');
  box(scene,-6.8,1.0,1.5,.12,2,1.3,'#608398','Door');box(scene,-6.7,1.05,1.95,.1,.08,.09,'#c3d8e2','Door handle');
  box(scene,2.3,2.5,-4.85,1.9,.8,.1,'#184a63','Wall display');for(let i=0;i<3;i++)box(scene,2.15,2.72-i*.2,-4.77,1.25,.06,.04,'#67b9d5','Display line');
  function desk(x,z){box(scene,x,1.4,z,2.65,.16,1.6,'#d1e0e8','Desk');for(const dx of [-1.08,1.08])box(scene,x+dx,.68,z,.12,1.35,1.35,'#416b83','Desk leg');box(scene,x,.3,z,2.2,.1,.1,'#7395a8','Desk brace');}
  function monitor(x,z,status=false){const g=tagGroup('Computer workstation',status?'status':null);box(g,x,1.62,z,.13,.4,.13,'#274b62','Monitor stand',status?'status':null);box(g,x,2,z,1.06,.69,.1,'#214b64','Monitor',status?'status':null);box(g,x,2,z+.06,.92,.55,.025,'#b0d8e8','Computer screen',status?'status':null);for(let i=0;i<3;i++)box(g,x-.08,2.13-i*.12,z+.08,.58-i*.08,.035,.01,'#5b9cb9','Screen line',status?'status':null);if(status){box(g,x+.33,1.84,z+.09,.13,.13,.035,b?HARD_VARIANTS.status.b:HARD_VARIANTS.status.a,'Status indicator','status');target('status',g,[x+.33,1.84,z+.12]);}box(scene,x,1.51,z+.48,.72,.06,.27,'#8faebd','Keyboard');}
  desk(-3,-2);desk(1.2,-2);desk(-3,1.8);monitor(-3,-2.35);monitor(1.2,-2.35,true);monitor(-3,1.4);
  function chair(x,z,id=null){const g=tagGroup('Chair',id);box(g,x,.82,z,.7,.13,.7,'#2f7997','Chair',id);box(g,x,1.25,z+.3,.7,.85,.12,'#3e91b0','Chair back',id);cyl(g,x,.4,z,.08,.72,'#3b5b70','Chair stem',id);box(g,x,.1,z,.85,.08,.1,'#3b5b70','Chair base',id);box(g,x,.1,z,.1,.08,.85,'#3b5b70','Chair base',id);return g;}
  chair(-3,-.5);chair(1.2,-.5);chair(-3,3.3);
  // 1: missing document. An invisible collider covers the empty location, without revealing it.
  const doc=b?ghost(-3.88,1.51,-1.83,.6,.04,.7,'document'):box(scene,-3.88,1.51,-1.83,.6,.04,.7,'#ffffff','Document','document');target('document',doc,[-3.88,1.55,-1.83]);
  box(scene,1.0,1.5,-1.55,.55,.04,.55,'#ffffff','Unchanged document');
  // 2: a screwdriver with controlled orientation.
  const tool=tagGroup('Inspection tool','tool');tool.position.set(-3.82,1.54,1.85);tool.rotation.y=b?HARD_VARIANTS.tool.b:HARD_VARIANTS.tool.a;
  box(tool,0,0,0,.14,.12,.44,'#078db5','Tool grip','tool');box(tool,0,0,-.36,.06,.05,.38,'#a6bdc9','Tool shaft','tool');target('tool',tool,[-3.82,1.56,1.85]);ghost(-3.82,1.61,1.85,.78,.18,.78,'tool');
  // Storage shelves, two unchanged binders and a controlled middle one.
  box(scene,5,1.15,-3.6,2.5,2.3,.12,'#8caebf','Storage back');for(const x of [3.75,6.25])box(scene,x,1.15,-3.14,.12,2.3,.85,'#8caebf','Storage side');box(scene,5,2.35,-3.14,2.62,.12,.85,'#8caebf','Storage top');for(const y of [.35,1.2,2.05])box(scene,5,y,-3.14,2.35,.08,.8,'#456c84','Storage shelf');
  for(const x of [4.2,5.4]){box(scene,x,1.61,-3.06,.36,.72,.46,'#426e88','Unchanged binder');box(scene,x,1.66,-2.81,.19,.24,.025,'#f2f7f9','Binder label');}
  const bind=b?ghost(4.8,1.61,-3.06,.36,.72,.46,'binder'):box(scene,4.8,1.61,-3.06,.36,.72,.46,'#099fc5','Cyan binder','binder');target('binder',bind,[4.8,1.65,-2.79]);
  for(const x of [4.5,5.5])box(scene,x,.7,-3.0,.72,.6,.55,'#d2e2ea','Storage box');
  // 5: cup + handle, or the same object's invisible click volume.
  let mug;
  if(b)mug=ghost(2.1,1.69,-1.6,.45,.42,.45,'mug');else{mug=tagGroup('Desk mug','mug');cyl(mug,2.1,1.69,-1.6,.18,.38,'#ffffff','Mug','mug');const handle=new THREE.Mesh(geometry('torus',[.13,.04,8,16]),material('#ffffff'));handle.position.set(2.31,1.69,-1.6);handle.userData={id:'mug',label:'Mug handle'};mug.add(handle);pickables.push(handle);}target('mug',mug,[2.1,1.72,-1.6]);
  // Meeting area with one displaced chair.
  cyl(scene,3.5,1.22,2,1.22,.13,'#e5eef3','Meeting table');cyl(scene,3.5,.62,2,.17,1.2,'#5b8298','Table stem');cyl(scene,3.5,.1,2,.65,.12,'#5b8298','Table base');chair(2,2.9);
  const seat=chair(4.5,b?HARD_VARIANTS.chair.b:HARD_VARIANTS.chair.a,'chair');target('chair',seat,[4.5,1.1,b?4:2.9]);
  const signCanvas=document.createElement('canvas');signCanvas.width=512;signCanvas.height=80;const ctx=signCanvas.getContext('2d');ctx.fillStyle='#254b62';ctx.font='600 37px Arial';ctx.textAlign='center';ctx.fillText('QUALITY WORKSPACE',256,54);const signTexture=new THREE.CanvasTexture(signCanvas);signTexture.colorSpace=THREE.SRGBColorSpace;const signMaterial=new THREE.MeshBasicMaterial({map:signTexture,transparent:true});const signGeometry=new THREE.PlaneGeometry(2.8,.44);const sign=new THREE.Mesh(signGeometry,signMaterial);sign.position.set(2.3,3.25,-4.86);scene.add(sign);resources.push(signTexture,signMaterial,signGeometry);
  // 7: clock hour hand. The rest of the clock is identical.
  const clock=tagGroup('Wall clock','clock');const face=cyl(clock,-.2,2.7,-4.78,.45,.08,'#ffffff','Clock face','clock');face.rotation.x=Math.PI/2;
  const hour=box(clock,0,0,0,.045,.25,.035,'#173c53','Hour hand','clock');const theta=b?HARD_VARIANTS.clock.b:HARD_VARIANTS.clock.a;hour.position.set(-.2+Math.sin(theta)*.125,2.7+Math.cos(theta)*.125,-4.71);hour.rotation.z=-theta;
  box(clock,-.2,2.88,-4.7,.035,.36,.04,'#089dc8','Minute hand','clock');target('clock',clock,[-.2,2.7,-4.68]);
  // Unchanged plant / collaborative workspace details.
  cyl(scene,-5.9,.35,-3.8,.35,.7,'#4c849b','Plant pot');for(let i=0;i<3;i++){const leaf=box(scene,-5.9+(i-1)*.16,.95+i*.15,-3.8,.17,.9,.15,'#528e85','Plant');leaf.rotation.z=(i-1)*.35;}
  return {scene,pickables,targets,markers};
 }
 try{
  for(const [i,host] of [aHost,bHost].entries()){
   const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.shadowMap.enabled=innerWidth>700;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
   host.replaceChildren(renderer.domElement);renderer.domElement.setAttribute('aria-label',i?'Interactive 3D Scene B':'Reference 3D Scene A');renderer.domElement.style.touchAction=i?'none':'auto';renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();if(disposed)return;onFailure('The 3D graphics context was lost. Reload this level or use another WebGL-capable browser.');});renderers.push(renderer);models.push(build(i===1));
   const camera=new THREE.PerspectiveCamera(42,1,.1,80);camera.position.set(...PRESETS.overview.p);camera.lookAt(...PRESETS.overview.t);cameras.push(camera);
  }
 }catch(error){console.error('3D initialization failed:',error);for(const r of renderers)r.dispose();throw new Error('This device could not start WebGL 3D. Try an up-to-date desktop browser with graphics acceleration enabled.');}
 const controls=new OrbitControls(cameras[1],renderers[1].domElement);controls.target.set(...PRESETS.overview.t);controls.enableDamping=false;controls.minDistance=4;controls.maxDistance=30;controls.maxPolarAngle=Math.PI*.47;controls.minPolarAngle=.12;controls.screenSpacePanning=true;controls.addEventListener('change',()=>{dirty=true;onView('custom');});controls.update();
 const raycaster=new THREE.Raycaster();
 function resize(){for(let i=0;i<2;i++){const h=i?bHost:aHost,w=h.clientWidth,ht=h.clientHeight;if(w>0&&ht>0){renderers[i].setSize(w,ht,false);cameras[i].aspect=w/ht;cameras[i].updateProjectionMatrix();}}dirty=true;}
 const observer=new ResizeObserver(resize);observer.observe(aHost);observer.observe(bHost);resize();
 function sync(){cameras[0].position.copy(cameras[1].position);cameras[0].quaternion.copy(cameras[1].quaternion);cameras[0].zoom=cameras[1].zoom;cameras[0].updateProjectionMatrix();}
 function loop(){if(disposed)return;if(dirty){const started=performance.now();sync();for(let i=0;i<2;i++)renderers[i].render(models[i].scene,cameras[i]);const cost=performance.now()-started;slowFrames=cost>160?slowFrames+1:0;if(slowFrames>=6&&!slowReported){slowReported=true;onFailure('This device is rendering the 3D scene too slowly for comfortable play. The timer has stopped. Close other tabs and try again, or use a hardware-accelerated desktop browser.');}dirty=false;}raf=requestAnimationFrame(loop);}loop();
 function pick(clientX,clientY){const rect=renderers[1].domElement.getBoundingClientRect();raycaster.setFromCamera(new THREE.Vector2((clientX-rect.left)/rect.width*2-1,-(clientY-rect.top)/rect.height*2+1),cameras[1]);return raycaster.intersectObjects(models[1].pickables,false)[0];}
 const canvas=renderers[1].domElement;
 canvas.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY,id:e.pointerId};});
 canvas.addEventListener('pointerup',e=>{if(!down||down.id!==e.pointerId||Math.hypot(e.clientX-down.x,e.clientY-down.y)>7){down=null;return;}down=null;const hit=pick(e.clientX,e.clientY);if(hit){const obj=hit.object;onSelect(obj.userData.id||null,'3d:'+obj.uuid,obj.userData.label||'Workplace object');}});
 function signature(mesh){return {label:mesh.userData.label,geometry:mesh.geometry.parameters,matrix:mesh.matrixWorld.elements.map(n=>Number(n.toFixed(6))),color:mesh.material.color?.getHexString(),opacity:mesh.material.opacity};}
 function comparisonReport(){for(const m of models)m.scene.updateMatrixWorld(true);const background=models.map(m=>JSON.stringify(m.pickables.filter(o=>!o.userData.id).map(signature)));const changedTargetIds=Object.keys(HARD_VARIANTS).filter(id=>{const snapshots=models.map(m=>{const parts=[];m.targets[id].group.traverse(o=>{if(o.isMesh)parts.push(signature(o));});return JSON.stringify(parts);});return snapshots[0]!==snapshots[1];});return {changedTargetIds,unchangedBackground:background[0]===background[1]};}
 const api={
  view(name){const p=PRESETS[name]||PRESETS.overview;cameras[1].position.set(...p.p);controls.target.set(...p.t);controls.update();dirty=true;onView(name);},
  command(action){const c=cameras[1],offset=c.position.clone().sub(controls.target);if(action==='in'||action==='out')c.position.copy(controls.target).add(offset.multiplyScalar(action==='in'?.82:1.22));else if(action==='left'||action==='right'){offset.applyAxisAngle(new THREE.Vector3(0,1,0),action==='left'?.2:-.2);c.position.copy(controls.target).add(offset);}else if(action==='tilt-up'||action==='tilt-down'){const spherical=new THREE.Spherical().setFromVector3(offset);spherical.phi=THREE.MathUtils.clamp(spherical.phi+(action==='tilt-up'?-.15:.15),.12,Math.PI*.47);c.position.copy(controls.target).add(new THREE.Vector3().setFromSpherical(spherical));}else{const delta=new THREE.Vector3(action==='pan-left'?-.45:action==='pan-right'?.45:0,0,action==='pan-up'?-.45:action==='pan-down'?.45:0);c.position.add(delta);controls.target.add(delta);}controls.update();dirty=true;},
  mark(ids,all=false){found=new Set(ids);review=all;for(const model of models)for(const [id,marker] of Object.entries(model.markers)){marker.update();marker.visible=all||found.has(id);}dirty=true;},
  inspectCentre(){const r=canvas.getBoundingClientRect(),hit=pick(r.left+r.width/2,r.top+r.height/2);if(hit)onSelect(hit.object.userData.id||null,'3d:'+hit.object.uuid,hit.object.userData.label||'Workplace object');},
  diagnostics(){sync();cameras[1].updateMatrixWorld();const r=canvas.getBoundingClientRect();return {comparison:comparisonReport(),variants:HARD_VARIANTS,camera:cameras[1].position.toArray(),target:controls.target.toArray(),calls:renderers.map(r=>r.info.render.calls),points:Object.fromEntries(Object.entries(models[1].targets).map(([id,t])=>{const p=t.point.clone().project(cameras[1]);const x=r.left+(p.x+1)/2*r.width,y=r.top+(1-p.y)/2*r.height;const hit=pick(x,y);return [id,{x,y,visible:hit?.object.userData.id===id,hit:hit?.object.userData.id||hit?.object.userData.label}];}))};},
  dispose(){disposed=true;cancelAnimationFrame(raf);observer.disconnect();controls.dispose();for(const r of renderers){r.dispose();r.forceContextLoss();}for(const res of resources)res.dispose();aHost.replaceChildren();bHost.replaceChildren();}
 };
 return api;
}
