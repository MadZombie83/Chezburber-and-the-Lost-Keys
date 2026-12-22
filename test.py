from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch()
 p=b.new_page(viewport={'width':1000,'height':720})
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.goto(Path('LostKeys.html').resolve().as_uri())
 for width,height in [(1920,1080),(390,800),(760,390)]:
  p.set_viewport_size(dict(width=width,height=height))
  p.evaluate("""() => {
   const aboveSky=id=>{
    const r=$(id).getBoundingClientRect()
    if(!r.height||r.bottom>$('sky').getBoundingClientRect().top+1||r.right>innerWidth+1)throw Error('Prompt layout '+id)
   }
   reset(true);aboveSky('prompt')
   reset(false,0);aboveSky('prompt')
   build(2,120);aboveSky('passage')
   const box=$('passage'), cells=job.cells
   const positions=()=>cells.map(c=>[c.offsetLeft,c.offsetTop]).join('|')
   const initial=positions()
   for(const k of text()){
    const cue=cells[n].getBoundingClientRect(), frame=box.getBoundingClientRect()
    if(cue.top<frame.top-1||cue.bottom>frame.bottom+1) throw Error('Hidden cue at '+n)
    if(positions()!==initial) throw Error('Reflow at '+n)
    if(innerWidth===1920&&box.scrollTop) throw Error('Unexpected desktop scroll')
    press(k)
   }
   if(!job.done)throw Error('Completion failed')
  }""")
 p.evaluate('localStorage.clear()')
 p.set_viewport_size(dict(width=1000,height=720))
 p.reload()
 p.wait_for_timeout(300)
 p.screenshot(path='/tmp/desk.png')
 p.set_viewport_size({'width':390,'height':800})
 p.wait_for_timeout(180)
 p.screenshot(path='/tmp/mobile.png')
 print(errors)
 p.keyboard.type('xfjfjdkdkslsla;a;f j asdfjkl;')
 assert p.locator('dialog').is_visible()
 p.locator('#opts button').first.click()
 p.click('#skip')
 p.wait_for_timeout(3200)
 p.keyboard.type('fj')
 assert p.evaluate('n')==2
 p.click('#pause')
 pos=p.evaluate('scroll')
 p.wait_for_timeout(200)
 assert p.evaluate('scroll')==pos
 p.locator('#opts button').first.click()
 p.evaluate('tick(last+13000)')
 assert 'caught' in p.inner_text('#heading')
 p.locator('#opts button').first.click()
 for i in range(6):
  if p.locator('#skip').is_visible():p.click('#skip')
  p.evaluate('tick(last+3001)')
  p.evaluate('for(const k of text())press(k)')
  p.click('#skip')
  assert 'unlocked!' in p.inner_text('#heading')
  if i<5:p.locator('#opts button').first.click()
 p.locator('#opts button').first.click()
 p.click('#crew')
 assert p.locator('.tile').count()==9
 for i in range(9):
  p.locator('.tile').nth(i).click()
  assert p.locator('#opts .gold').is_enabled()
 p.locator('#opts .gold').click()
 assert p.evaluate('hero')==8
 p.reload()
 p.click('#kingdom')
 p.click('#visit')
 p.locator('#atlas').focus()
 p.keyboard.press('Space')
 assert p.evaluate('kingdom.layout(0).length')==1
 p.reload()
 assert p.evaluate('kingdom.layout(0).length')==1
 p.click('#kingdom')
 p.click('#visit')
 p.locator('#atlas').focus()
 p.keyboard.press('Delete')
 assert p.evaluate('kingdom.layout(0).length')==0
 print(errors);assert not errors
 b.close()
