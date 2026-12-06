from playwright.sync_api import sync_playwright
from pathlib import Path
import json,time
root=Path(__file__).resolve().parents[2];out=root/'design'/'three-level-qa';out.mkdir(exist_ok=True,parents=True)
report={};errors=[]
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True,args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 page=browser.new_page(viewport={'width':1440,'height':1100},device_scale_factor=1)
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto('http://127.0.0.1:8765/?qa=1');page.locator('#start-session').wait_for();page.evaluate('document.fonts.ready')
 page.screenshot(path=str(out/'welcome.png'),full_page=True)
 def state():return page.evaluate('qualityQA.state()')
 def select2d(x,y):
  r=page.locator('#scene-b').bounding_box();page.mouse.click(r['x']+x/800*r['width'],r['y']+y/600*r['height'])
 page.locator('#start-session').click();assert page.locator('#intro').is_visible();page.locator('#start-level').click();page.wait_for_function("!document.getElementById('restart').disabled")
 assert len(state()['level']['found'])==0
 page.locator('#pause').click();before=state()['level']['elapsed'];page.wait_for_timeout(250);assert state()['level']['elapsed']==before;page.locator('#resume').click();assert page.locator('#pause').is_disabled()
 select2d(451,163);select2d(451,163);assert len(state()['level']['found'])==1
 page.locator('#restart').click();page.locator('#cancel-restart').click();assert len(state()['level']['found'])==1
 page.locator('#restart').click();page.locator('#confirm-restart').click();page.wait_for_function("!document.getElementById('restart').disabled");assert state()['level']['found']==[]
 page.screenshot(path=str(out/'easy.png'),full_page=True)
 for pt in [(451,163),(550,340),(694,308)]:select2d(*pt)
 assert state()['status']=='complete';assert page.locator('#difference-review li').count()==3
 page.locator('#continue').click();assert state()['index']==1;assert state()['results'][0]['score']==300
 page.locator('#start-level').click();page.wait_for_timeout(500);select2d(100,122);assert state()['level']['found']==[]
 page.wait_for_function("!document.getElementById('replay').disabled",timeout=15000)
 # Prove inactive selection does not score; choose indicator outside its wrong-state window.
 for _ in range(100):
  v=page.evaluate('qualityQA.medium()');p=next(p for p in v['poses'] if p['id']=='indicator')
  if not p['active']:
   select2d(p['x'],p['y']);assert 'indicator' not in state()['level']['found'];break
  page.wait_for_timeout(80)
 else:raise AssertionError('No inactive indicator window')
 page.locator('#replay').click();page.wait_for_timeout(200);assert page.locator('#replay').is_disabled();page.wait_for_function("!document.getElementById('pause').disabled",timeout=15000);assert page.locator('#replay').is_disabled()
 # Wait for the intentionally shared all-active review phase, then freeze and use live hitboxes.
 for _ in range(300):
  v=page.evaluate('qualityQA.medium()')
  if all(p['active'] for p in v['poses']):break
  page.wait_for_timeout(50)
 else:raise AssertionError('All-active phase absent')
 page.locator('#pause').click();t=page.evaluate('qualityQA.medium().time');page.wait_for_timeout(200);assert page.evaluate('qualityQA.medium().time')==t
 # Capture visuals in a separate run so screenshot compositor timing cannot consume freeze time.
 v=page.evaluate('qualityQA.medium()');assert len(v['bounds'])==5
 for p in v['poses']:
  if p['active']:select2d(p['x'],p['y'])
 if state()['status']=='playing' and page.locator('#pause').is_enabled():page.locator('#pause').click()
 for _ in range(350):
  if state()['status']=='complete':break
  v=page.evaluate('qualityQA.medium()');found=state()['level']['found']
  for p in v['poses']:
   if p['active'] and p['id'] not in found:select2d(p['x'],p['y'])
  page.wait_for_timeout(50)
 assert state()['status']=='complete';assert len(state()['level']['found'])==5
 page.locator('#continue').click();assert state()['index']==2;page.locator('#start-level').click();page.wait_for_timeout(3000)
 print('TRANSITION',json.dumps({'state':state(),'errors':errors,'dom':page.evaluate("({loading:!document.getElementById('loading').hidden,error:!document.getElementById('graphics-error').hidden,message:document.getElementById('graphics-message').textContent})")}))
 assert page.evaluate('qualityQA.hard() !== undefined'), '3D transition did not create controller'
 assert page.locator('#graphics-error').is_hidden(),page.locator('#graphics-message').inner_text();assert page.locator('canvas').count()==2
 page.screenshot(path=str(out/'hard-overview.png'),full_page=True)
 d=page.evaluate('qualityQA.hard()');report['hard_initial']=d
 assert len(d['comparison']['changedTargetIds'])==7 and d['comparison']['unchangedBackground']
 # Exercise actual camera controls.
 old=d['camera'];page.locator('[data-camera="left"]').click();page.wait_for_timeout(100);assert page.evaluate('qualityQA.hard().camera')!=old
 old=page.evaluate('qualityQA.hard().camera');page.locator('[data-camera="in"]').click();page.wait_for_timeout(100);assert page.evaluate('qualityQA.hard().camera')!=old
 old=page.evaluate('qualityQA.hard().target');page.locator('[data-camera="pan-left"]').click();page.wait_for_timeout(100);assert page.evaluate('qualityQA.hard().target')!=old
 page.locator('[data-view="overview"]').first.click();page.wait_for_timeout(100)
 found_views={}
 for view in ['overview','desks','tools','records','meeting']:
  if state()['status']=='complete':break
  page.locator(f'[data-view="{view}"]').first.click();page.wait_for_timeout(200)
  # Keep target scene in viewport; coordinate projection updates after scrolling.
  page.locator('#scene-b').scroll_into_view_if_needed();page.wait_for_timeout(50)
  for _ in range(8):
   d=page.evaluate('qualityQA.hard()');found=state()['level']['found'];candidate=next(((id,p) for id,p in d['points'].items() if id not in found and p['visible'] and 0<p['y']<1100 and 0<p['x']<1440),None)
   if not candidate:break
   id,p=candidate;page.mouse.click(p['x'],p['y']);page.wait_for_timeout(70)
   if id not in state()['level']['found']:raise AssertionError(f'Hard coordinate click failed {id}: {p}')
   found_views[id]=view
   if state()['status']=='complete':break
 assert state()['status']=='complete',json.dumps({'found':state()['level']['found'],'diagnostics':page.evaluate('qualityQA.hard()')})
 assert len(state()['level']['found'])==7
 page.locator('#continue').click();assert page.locator('#session-results').is_visible();assert len(state()['results'])==3;assert page.locator('#total-score').inner_text()=='1,500'
 page.screenshot(path=str(out/'session-results.png'),full_page=True)
 report['desktop']='PASS: all15 via coordinates; start/intro/progression; pause; confirmation/cancel/restart; duplicates; Medium observation/inactive hit/replay/freeze; Hard raycast/rotate/zoom/pan; final1500'
 report['hard_found_viewpoints']=found_views;report['session']=state()['results']
 # Fresh timeout route through all levels using the browser's test clock.
 page.locator('#play-again').click();page.clock.install();page.locator('#start-level').click();page.wait_for_function("!document.getElementById('restart').disabled");page.clock.fast_forward(45001);assert state()['status']=='complete';assert state()['level']['endedBy']=='expired';page.locator('#continue').click();page.locator('#reduced-motion').check();page.locator('#start-level').click();page.clock.fast_forward(6100);page.clock.fast_forward(60001);assert state()['status']=='complete';page.locator('#continue').click();page.locator('#start-level').click();page.wait_for_function("qualityQA.hard() !== undefined",timeout=30000,polling=100);page.clock.fast_forward(120001);assert state()['status']=='complete';page.locator('#continue').click();assert page.locator('#total-score').inner_text()=='0';report['timeouts']='PASS: 45/60/120 seconds, zero route, no extra levels'
 report['page_errors']=errors;assert not errors
 browser.close()
(out/'browser-report.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2))
