"""Render the original Lost Keys setup film with Pillow, DejaVu Sans and FFmpeg."""
from PIL import Image, ImageDraw, ImageFont
from functools import lru_cache
import math,subprocess,json
lessons=[
('Sit back','Let the chair support your back.','Rest both feet on the floor or a footrest.'),
('Look ahead','Center the screen and keyboard in front of you.','Keep your head level and relax your shoulders.'),
('Relax your arms','Keep your elbows close to your sides.','Set the keyboard about as high as your elbows.'),
('Float your wrists','Keep your wrists in line with your arms.','Curve your fingers gently, like holding a bubble.'),
('Find the bumps','Feel the little ridges on F and J.','Left index on F. Right index on J.'),
('Left hand','From your pinky to your index finger,','rest lightly on A, S, D and F.'),
('Right hand','From your index finger to your pinky,','rest lightly on J, K, L and semicolon.'),
('Tap and return','Hover both thumbs over the spacebar.','Tap with one thumb. Keep your fingers on the home row.'),
('Your turn','Look up and try F, then J, then Space.','After each tap, come back home.')]
open('coach.json','w').write(json.dumps(lessons))
fps=10
proc=subprocess.Popen('ffmpeg -loglevel error -y -f rawvideo -pix_fmt rgb24 -s 960x540 -r 10 -i - -c:v libx264 -preset veryfast -threads 3 -crf 18 -pix_fmt yuv420p -movflags +faststart coach.mp4'.split(),stdin=subprocess.PIPE)
ink='#0d2037';white='#f3f7ff';gold='#ffda69';mint='#65ebcc';lilac='#c2a2ff';skin='#ffbc8b';shade='#c76e59';blue='#4585d6'
@lru_cache(None)
def font(size):return ImageFont.truetype('DejaVuSans-Bold.ttf',size)
def box(x,y,w,h,c,r=0):d.rounded_rectangle((x,y,x+w,y+h),r,c)
def label(x,y,s,size,c=white,a='mm'):
 while d.textlength(s,font=font(size))>905:size-=1
 d.text((x,y),s,c,font(size),anchor=a)
def line(pts,c,w):d.line(pts,c,w,joint='curve')
def ring(x,y,r):
 r+=3*math.sin(t*5)
 d.ellipse((x-r,y-r,x+r,y+r),outline=gold,width=4)
def person():
 box(181,378,604,6,'#385872')
 for x,y,w,h,c in [(293,167,32,129,blue),(285,170,15,100,'#355a93'),(303,285,155,18,blue),(352,303,21,62,'#70839c'),(313,363,108,15,'#70839c'),(425,358,114,20,'#429a94'),(321,256,147,29,'#6056aa'),(438,265,31,80,'#7868ca'),(437,335,62,22,'#f8fcff'),(437,349,62,8,'#e3774b'),(323,158,67,104,'#31b49c'),(342,135,28,34,shade),(326,83,74,69,skin),(398,115,9,12,skin),(314,73,77,29,'#663449'),(338,65,47,12,'#663449'),(315,90,28,49,'#492841'),(336,114,16,17,shade),(383,107,7,10,ink),(385,136,14,4,ink),(470,240,255,18,'#b67250'),(470,237,255,7,'#ffc181'),(668,258,21,119,'#80525a'),(485,226,84,11,'#d6e4f6'),(642,83,23,114,'#476799'),(638,90,7,97,mint),(650,197,12,34,'#6890bd'),(615,229,71,8,'#9bbbd4'),(350,169,32,64,skin),(351,208,151,25,skin),(345,162,42,44,'#167e81'),(496,214,28,12,skin)]:
  box(x,y,w,h,c,5)
 if i==0:
  if t<3.5:ring(318,226,42)
  else:ring(471,349,52)
 if i==1:
  for x in range(420,638,17):box(x,111+(x-420)*.12,10,4,mint)
  if t<3.5:ring(390,112,27)
  else:ring(360,169,28)
 if i==2:
  for x in range(355,561,15):box(x,219,9,4,gold)
  ring(368 if t<3.5 else 520,223,32)
def wrist():
 box(112,303,736,25,'#bf8056',5)
 for j in range(6):box(437+65*j,267,60,35,'#698aac',8)
 box(439,267,56,6,mint,3)
 dy=int(10*(1+math.sin(t*4)))
 pts=[(130,210),(420,210),(554,192),(623,211),(665,244+dy)]
 for w,c in [(54,shade),(46,skin)]:
  line(pts,c,w)
  for x,y in pts[1:]:box(x-w/2,y-w/2,w,w,c,w//2)
 box(105,160,134,100,blue,12);box(210,163,28,94,mint,7)
 for x in range(248,533,21):box(x,207,13,5,ink)
 if t<3.5:ring(433,207,53)
 else:ring(614,206,73)
def hands():
 # The continuous silhouettes share a palm. The fingertips meet their labeled keys.
 active=['FJ','ASDF','JKL;',' ','FJ '][i-4]
 focus=active[int(t*len(active)/7)]
 for row,y,x0 in [('QWERTYUIOP',79,102),('ASDFGHJKL;',138,120),('ZXCVBNM',197,156),(' ',256,325)]:
  for j,k in enumerate(row):
   x=x0+80*j;w=310 if k==' ' else 71
   on=k==focus or i==4 and k in 'FJ'
   c=gold if on else mint if k in 'ASDF' else lilac if k in 'JKL;' else '#406082'
   box(x,y+5,w,50,'#0a1428',8);box(x,y,w,50,c,8)
   label(x+w/2,y+21,'SPACE' if k==' ' else k,21 if k==' ' else 26,ink if c!='#406082' else white)
   if k in 'FJ':box(x+22,y+39,27,5,ink,2)
 for right in (False,True):
  start=875 if right else 155;sign=-1 if right else 1
  def X(a):return start+sign*a
  def limb(points,w,c):
   path=[(X(x),y) for x,y in points];line(path,c,w)
   for x,y in path:box(x-w/2,y-w/2,w,w,c,w//2)
  fingers=[]
  for j,k in enumerate(';'+'LKJ' if right else 'ASDF'):
   on=k==focus or i==4 and k in 'FJ'
   y=187 if on else 203
   fingers.append(([(j*80,y),(j*61+32,305)],on))
  thumb=([(196,332),(254,323),(296,291 if focus==' ' and not right else 314)],focus==' ' and not right)
  for extra,c in [(8,shade),(0,skin)]:
   for pts,on in fingers+[thumb]:limb(pts,42+extra,c)
   limb([(48,316),(194,316)],100+extra,c);limb([(123,320),(123,392)],138+extra,c)
  for pts,on in fingers+[thumb]:
   x,y=pts[-1] if pts==thumb[0] else pts[0]
   box(X(x)-12,y-9,24,21,gold if on else '#ffdcc0',8)
  box(X(123)-84,365,168,41,blue,8);box(X(123)-84,365,168,9,lilac if right else mint,4)
for i,(title,a,b) in enumerate(lessons):
 for f in range(7*fps):
  t=f/fps
  im=Image.new('RGB',(960,540),ink);d=ImageDraw.Draw(im)
  for x in range(0,960,32):
   for y in range(64,402,32):box(x,y,2,2,'#25415d')
  box(0,0,960,56,'#193855')
  label(27,28,'LOST KEYS',20,mint,'lm');label(480,28,title,30,gold);label(930,28,f'{i+1} / 9',20,white,'rm')
  if i<3:person()
  elif i==3:wrist()
  else:hands()
  box(0,404,960,136,'#172f4e')
  label(480,444,a,30);label(480,491,b,30,gold)
  box(0,532,960*(i+t/7)/9,8,mint)
  proc.stdin.write(im.tobytes())
proc.stdin.close();assert proc.wait()==0
