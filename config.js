// Administrator configuration. Seconds, not milliseconds. No employee data is saved.
export const SETTINGS={timers:[45,60,120],observationSeconds:6,replayLimit:1,motionFreezeSeconds:10,pauseSeconds:15};
export const LEVELS=[
 {name:'Easy',verb:'Observe',headline:'See the detail.',kind:'Static comparison',count:3,time:45,lesson:'Small details matter. A simple visual check can prevent an error from reaching the next stage.',instruction:'Compare the two office scenes. Select the three changes in Scene B.',differences:[
 {id:'check',label:'Missing checklist tick',lesson:'Complete every required check.',x:428,y:121,w:96,h:88},
 {id:'pencils',label:'Missing middle pencil',lesson:'Verify quantities and completeness.',x:509,y:312,w:92,h:94},
 {id:'folder',label:'Missing cyan folder',lesson:'Keep required records available.',x:642,y:260,w:100,h:104}]},
 {name:'Medium',verb:'Track',headline:'Follow the movement.',kind:'Moving objects',count:5,time:60,lesson:'Quality requires more than a quick glance. Observe changes, understand movement, and verify what is happening.',instruction:'Watch both scenes together. Select a moving object or its expected location only while its discrepancy is visible.',differences:[
 {id:'fan',label:'Fan rotates in the opposite direction',lesson:'Check direction as well as operation.'},
 {id:'transfer',label:'Document follows the wrong transfer path',lesson:'Follow the agreed process.'},
 {id:'parcel',label:'One parcel disappears during the cycle',lesson:'Check every handover is complete.'},
 {id:'indicator',label:'Status light turns amber instead of green',lesson:'Verify changing status information.'},
 {id:'trolley',label:'Trolley stops short of its correct endpoint',lesson:'Confirm the final position, not just movement.'}]},
 {name:'Hard',verb:'Explore',headline:'Explore the world.',kind:'3D inspection',count:7,time:120,lesson:'Quality is built into every detail. Inspect carefully, verify discrepancies, and take action before small issues become bigger problems.',instruction:'Rotate, zoom or pan Scene B. Scene A follows the same camera. Inspect seven changed objects or their empty locations.',differences:[
 {id:'document',label:'Missing desk document',lesson:'Confirm the required information is present.'},
 {id:'tool',label:'Tool turned through 90 degrees',lesson:'Orientation matters in a consistent process.'},
 {id:'binder',label:'Missing middle binder on the shelf',lesson:'Keep records complete.'},
 {id:'status',label:'Equipment indicator shows the wrong colour',lesson:'Check equipment status before use.'},
 {id:'mug',label:'Missing desk mug',lesson:'Notice missing items during a final check.'},
 {id:'chair',label:'Meeting chair is misplaced',lesson:'Return shared equipment to its designated place.'},
 {id:'clock',label:'Clock hour hand shows a different time',lesson:'Keep shared information consistent.'}]}];
