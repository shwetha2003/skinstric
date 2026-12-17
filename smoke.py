from playwright.sync_api import sync_playwright
import base64
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=__import__('os').getenv('CHROME','/usr/bin/chromium'),args=['--no-sandbox','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'])
 for width in [1440,390,768]:
  p=b.new_page(viewport={'width':width,'height':850})
  p.set_default_timeout(3500)
  def mock(r):
   body=r.request.post_data_json
   if 'image' in body:
    assert base64.b64decode(body['image'].split(',')[1])[:2]==b'\xff\xd8'
    r.fulfill(json={'data':{'race':{'black':.2134,'white':.7866},'age':{'20-29':1},'gender':{'female':1}}})
   else:
    assert body=={'name':'Test','location':'New York'}
    r.fulfill(json={'SUCCUSS':'Added'})
  p.route('**/skinstricPhase*',mock)
  p.on('pageerror',lambda e:print(e))
  p.goto('http://localhost:8271')
  def click(s):p.get_by_text(s,exact=False).first.click()
  def capture(n):
   if width==1440:p.screenshot(path='/tmp/'+n+'.png',animations='disabled')
  capture('home')
  click('Take test')
  def enter(s):
   p.locator('input').fill(s)
   p.keyboard.press('Enter')
  enter('123')
  p.get_by_role('alert').wait_for()
  enter('Test')
  enter('New York')
  p.get_by_text('Thank you',exact=False).wait_for()
  click('Proceed')
  if width==390:
   click('Allow A.I. to scan your face')
   p.get_by_role('button',name='Allow',exact=True).click()
   click('Take picture')
   click('Retake')
   click('Take picture')
  else:
   p.locator('input').set_input_files({'name':'test.png','mimeType':'image/png','buffer':p.screenshot()})
  p.get_by_role('button',name='Submit').click()
  capture('menu')
  click('Cosmetic concerns')
  click('Eye bags')
  assert '46%' in p.locator('.ring').inner_text()
  click('Back')
  click('Demographics')
  p.locator('.list button').nth(1).click()
  capture('result')
  assert 'BLACK' in p.locator('aside').inner_text().upper()
  assert '21.34%' in p.locator('.ring').inner_text()
  p.locator('aside button').nth(1).click()
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  click('Confirm')
  click('Start again')
  print(width,'passed')
