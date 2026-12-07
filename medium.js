// One deterministic time drives both visuals and hit tests; no CSS motion clocks.
export function poses(t){
 const transferX=120+(t%8)/8*260,arc=60*Math.sin(Math.PI*(t%8)/8);
 const parcelX=430+(t*29)%275,missing=t%10>=3&&t%10<8;
 const amber=t%6>=2&&t%6<5.5;
 const step=Math.min(t%12,12-t%12)*40;
 const ax=440+Math.min(210,step),bx=440+Math.min(170,step);
 return [
 {id:'fan',x:100,y:122,w:112,h:112,active:Math.abs(Math.sin(t*3.6))>.25,aAngle:t*1.2,bAngle:-t*1.2},
 {id:'transfer',x:transferX,y:310-arc,w:65,h:55,active:arc>=22,ax:transferX,ay:310},
 {id:'parcel',x:parcelX,y:248,w:61,h:62,active:missing},
 {id:'indicator',x:690,y:112,w:76,h:76,active:amber},
 {id:'trolley',x:bx,y:457,w:100,h:90,active:ax-bx>=16,ax}
 ];
}
const box=(p)=>({x:p.x-p.w/2,y:p.y-p.h/2,w:p.w,h:p.h,id:p.id,active:p.active});
export function hitAt(t,x,y){return poses(t).map(box).find(p=>x>=p.x&&x<=p.x+p.w&&y>=p.y&&y<=p.y+p.h)||null;}
export function bounds(t){return poses(t).map(box);}
const worker=(x,y,t)=>`<g transform="translate(${x} ${y})"><ellipse cy="-48" rx="16" ry="21" fill="#c58e70"/><path d="M-16-54Q-20-78 2-74Q20-75 17-48L10-61Z" fill="#1c3e52"/><path d="M-20-21Q0-34 20-21L25 35H-25Z" fill="#178eac"/><path d="M-12 35L${-12+Math.sin(t*3)*8} 74M12 35L${12-Math.sin(t*3)*8} 74" stroke="#254b62" stroke-width="13" stroke-linecap="round"/><path d="M-17-7L-32 21M17-7L32 12" stroke="#c58e70" stroke-width="10" stroke-linecap="round"/></g>`;
function frame(t,b){
 const [fan,doc,parcel,light,trolley]=poses(t),angle=(b?fan.bAngle:fan.aAngle)*180/Math.PI;
 const peopleShift=Math.sin(t*.55)*12;
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" aria-hidden="true"><rect width="800" height="600" fill="#edf5f7"/><path d="M0 425H800V600H0Z" fill="#d5e5ec"/><path d="M0 425H800M0 510H800" stroke="#b8ced9" stroke-width="3"/>
 <rect x="210" y="48" width="350" height="145" rx="7" fill="#fff" stroke="#b6cbd5" stroke-width="5"/><rect x="220" y="58" width="330" height="125" fill="#d2edf7"/><path d="M222 182V125H260V104H295V146H330V123H365V182M405 182V132H443V95H475V125H515V151H549V182" fill="#b6d8e5"/><path d="M385 53V190" stroke="#fff" stroke-width="7"/>
 <circle cx="100" cy="122" r="56" fill="#fff" stroke="#456c82" stroke-width="6"/><g transform="translate(100 122) rotate(${angle})" fill="#5e9bb2"><path d="M0 0Q-50-55-12-46Q18-39 0 0M0 0Q73-16 47 12Q27 33 0 0M0 0Q-23 72-34 35Q-42 6 0 0"/></g><circle cx="100" cy="122" r="10" fill="#183e55"/>
 <rect x="638" y="65" width="104" height="93" rx="7" fill="#244c64"/><circle cx="690" cy="112" r="23" fill="${b&&light.active?'#d49b33':'#299982'}"/><circle cx="684" cy="105" r="7" fill="#ffffff60"/>
 ${worker(220+peopleShift,295,t)}${worker(370-peopleShift,292,t+1)}
 <rect x="57" y="348" width="354" height="17" rx="4" fill="#577f94"/><path d="M80 365V455M390 365V455" stroke="#40657c" stroke-width="13"/><rect x="76" y="270" width="77" height="53" rx="5" fill="#244b63"/><rect x="82" y="276" width="65" height="39" fill="#b3dcea"/><path d="M114 323V343M96 343H133" stroke="#244b63" stroke-width="6"/>
 <g transform="translate(${doc.x} ${b?doc.y:doc.ay})"><rect x="-25" y="-17" width="50" height="34" rx="3" fill="#fff" stroke="#4d8ca7" stroke-width="3"/><path d="M-17-7H17M-17 2H12M-17 10H5" stroke="#a7cbd9" stroke-width="3"/></g>
 <rect x="418" y="280" width="320" height="24" rx="12" fill="#587c91"/><path d="M432 291H723" stroke="#a2c6d5" stroke-width="5" stroke-dasharray="6 12" stroke-dashoffset="${t*29}"/><path d="M441 304V365M716 304V365" stroke="#41647b" stroke-width="11"/>
 ${[0,1].map(i=>`<g transform="translate(${430+(t*29+90+i*90)%275} 248)"><rect x="-20" y="-21" width="40" height="46" rx="3" fill="#98bbc9" stroke="#52788d" stroke-width="2"/><path d="M0-20V24" stroke="#cde2eb" stroke-width="8"/></g>`).join('')}
 ${!(b&&parcel.active)?`<g transform="translate(${parcel.x} 248)"><rect x="-24" y="-23" width="48" height="48" rx="3" fill="#1598bd" stroke="#226380" stroke-width="2"/><path d="M0-22V24" stroke="#b1e0ed" stroke-width="9"/></g>`:''}
 <rect x="66" y="489" width="286" height="53" rx="5" fill="#a9c3cf"/><path d="M78 496H340M78 512H340M78 529H340" stroke="#d5e5ec" stroke-width="3"/>
 <path d="M440 507H702" stroke="#a6bec9" stroke-width="3" stroke-dasharray="8 9"/>
 <g transform="translate(${b?trolley.x:trolley.ax} 457)"><path d="M-41-18H30V27H-41Z" fill="#c1dce7" stroke="#4f7f96" stroke-width="4"/><path d="M30-18V-38H44" fill="none" stroke="#4f7f96" stroke-width="5"/><rect x="-30" y="-34" width="45" height="15" rx="2" fill="#fff" stroke="#86aab9" stroke-width="2"/><circle cx="-27" cy="35" r="9" fill="#264b62"/><circle cx="21" cy="35" r="9" fill="#264b62"/></g>
 <text x="42" y="573" font-size="12" letter-spacing="2" fill="#4c7488" font-family="Arial">THE WORKFLOW LAB</text></svg>`;
}
export function renderMedium(t,a,b){a.innerHTML=frame(t,false);b.innerHTML=frame(t,true);}
export function verifyMedium(){const ids=poses(5).map(p=>p.id);return {ids,allActiveAtReview:poses(5).every(p=>p.active),samples:[0,1,3,5,7,11].map(t=>({t,poses:poses(t)}))};}
