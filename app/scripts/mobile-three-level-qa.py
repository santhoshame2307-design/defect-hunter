from playwright.sync_api import sync_playwright
from pathlib import Path
import json,base64
root=Path(__file__).resolve().parents[2];out=root/'design'/'three-level-qa';report={};errors=[]
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True,args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 context=browser.new_context(viewport={'width':390,'height':844},device_scale_factor=1,is_mobile=True,has_touch=True,reduced_motion='reduce')
 page=context.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.goto('http://127.0.0.1:8765/?qa=1');page.evaluate('document.fonts.ready');page.screenshot(path=str(out/'mobile-welcome.png'),full_page=True)
 def state():return page.evaluate('qualityQA.state()')
 def tap2d(x,y):
  page.locator('#scene-b').scroll_into_view_if_needed();r=page.locator('#scene-b').bounding_box();page.touchscreen.tap(r['x']+x/800*r['width'],r['y']+y/600*r['height'])
 page.clock.install();page.locator('#start-session').tap();page.locator('#start-level').tap();page.wait_for_timeout(300)
 assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
 for p in [(451,163),(550,340),(694,308)]:tap2d(*p)
 assert state()['status']=='complete';page.locator('#continue').tap();assert page.locator('#reduced-motion').is_checked();page.locator('#start-level').tap();page.wait_for_timeout(200);page.clock.fast_forward(6100)
 # Manual motion stepping is deterministic and all intended regions remain selectable.
 for _ in range(40):
  if state()['status']=='complete':break
  v=page.evaluate('qualityQA.medium()');found=state()['level']['found']
  for p in v['poses']:
   if p['active'] and p['id'] not in found:tap2d(p['x'],p['y'])
  if state()['status']=='playing':page.locator('#step-frame').tap()
 assert len(state()['level']['found'])==5
 page.locator('#continue').tap();page.locator('#start-level').tap();page.wait_for_timeout(2500)
 assert page.evaluate('qualityQA.hard() !== undefined');assert page.locator('#graphics-error').is_hidden()
 assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
 a=page.locator('#scene-a').bounding_box();b=page.locator('#scene-b').bounding_box();assert b['y']>a['y']+a['height']
 page.screenshot(path=str(out/'mobile-hard.png'),full_page=True)
 # Touch drag camera (real touch events through CDP).
 page.locator('#scene-b').scroll_into_view_if_needed();r=page.locator('#scene-b').bounding_box();x=r['x']+r['width']*.5;y=r['y']+r['height']*.5;before=page.evaluate('qualityQA.hard().camera');cdp=context.new_cdp_session(page)
 cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
 for dx in [15,30,45,60]:cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x+dx,'y':y}]})
 cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});page.wait_for_timeout(200);assert page.evaluate('qualityQA.hard().camera')!=before
 page.locator('[data-camera="in"]').tap();page.locator('[data-view="overview"]').first.tap()
 for view in ['overview','desks','tools','records','meeting']:
  if state()['status']=='complete':break
  page.locator(f'[data-view="{view}"]').first.tap();page.locator('#scene-b').scroll_into_view_if_needed();page.wait_for_timeout(100)
  for _ in range(7):
   d=page.evaluate('qualityQA.hard()');found=state()['level']['found'];item=next(((id,p) for id,p in d['points'].items() if id not in found and p['visible'] and 130<p['y']<844 and 0<p['x']<390),None)
   if not item:break
   id,p=item;page.touchscreen.tap(p['x'],p['y']);page.wait_for_timeout(50)
   assert id in state()['level']['found'],(id,p)
   if state()['status']=='complete':break
 assert len(state()['level']['found'])==7,state();page.locator('#continue').tap();assert page.locator('#total-score').inner_text()=='1,500';page.screenshot(path=str(out/'mobile-results.png'),full_page=True)
 assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
 report['mobile']='PASS: touch all15, stepped animation, stacked 3D views, touch orbit, zoom/view controls, session1500'
 report['reduced_motion']='PASS: explicit frame stepping, five selectable animated discrepancies'
 report['page_errors']=errors;assert not errors
 # Verify welcome and active Easy at small phone/tablet sizes.
 for width in [320,768,1024]:
  t=browser.new_page(viewport={'width':width,'height':900});t.goto('http://127.0.0.1:8765');assert t.evaluate('document.documentElement.scrollWidth<=innerWidth');t.locator('#start-session').click();t.locator('#start-level').click();t.wait_for_timeout(200);assert t.evaluate('document.documentElement.scrollWidth<=innerWidth');t.close()
 report['additional_widths']=[320,768,1024]
 browser.close()
(out/'mobile-report.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2))
