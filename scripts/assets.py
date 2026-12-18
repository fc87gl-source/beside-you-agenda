import cv2, numpy as np
from PIL import Image
R='/mnt/user-data/uploads/Beside You Agenda/assets/originale/'
O='/tmp/proto/site/img/'
src={n:Image.open(R+f).convert('RGB') for n,f in [('ref','referinta-agenda.webp'),('pic','pictograme.png'),('sf','sfera-agende.png'),('ca','carusel-albastru.png'),('ge','gesturi.png'),('bu','butoane.png'),('gr','grafice.png')]}
def key(im,lo=22,hi=190,gamma=1.0):
    a=np.asarray(im).astype(np.float32)
    m=a.max(2)
    al=np.clip((m-lo)/(hi-lo),0,1)**gamma
    rgb=np.where(al[...,None]>0.02,np.clip(a/np.maximum(al[...,None],1e-3)*(m[...,None]/np.maximum(m[...,None],1)),0,255),0)
    rgb=np.clip(a/np.maximum(al[...,None],0.05),0,255)
    rgba=np.dstack([rgb,al*255]).astype(np.uint8)
    return Image.fromarray(rgba,'RGBA')
def key2(im,t0=30,t1=130):
    a=np.asarray(im).astype(np.float32)
    b=np.concatenate([a[:3].reshape(-1,3),a[-3:].reshape(-1,3),a[:,:3].reshape(-1,3),a[:,-3:].reshape(-1,3)])
    bg=np.median(b,0)
    d=np.abs(a-bg).max(2)
    al=np.clip((d-t0)/(t1-t0),0,1)
    lum=a.max(2); al=al*np.clip((lum-40)/60,0,1)
    rgba=np.dstack([a,al*255]).astype(np.uint8)
    return Image.fromarray(rgba,'RGBA')
def save2(name,s,box,scale=2):
    im=src[s].crop(box); im=im.resize((im.width*scale,im.height*scale),Image.LANCZOS)
    key2(im).save(O+name+'.png',optimize=True)
def save(name,s,box,scale=2,**kw):
    im=src[s].crop(box)
    im=im.resize((im.width*scale,im.height*scale),Image.LANCZOS)
    key(im,**kw).save(O+name+'.png',optimize=True)
# category icons (reference column)
cat={'personal':('ref',(272,278,327,326)),'wellbeing':('ref',(270,340,330,386)),'auto':('ref',(270,399,328,446)),
 'finance':('ref',(271,458,328,505)),'projects':('ref',(270,518,328,566)),'business':('ref',(247,576,320,628)),
 'travel':('ref',(268,1020,327,1070)),'journal':('ref',(269,1084,327,1130)),'lists':('ref',(268,1144,325,1190)),
 'documents':('ref',(269,1205,325,1252)),'goals':('pic',(284,244,350,308)),'family':('pic',(502,156,568,220))}
for k,(s,b) in cat.items(): save2('cat-'+k,s,b)
# module glyphs
mods={'inventory':('ref',(66,810,138,866)),'purchase':('ref',(197,810,264,866)),'sale':('ref',(312,808,385,866)),
 'clients':('ref',(435,811,506,866)),'suppliers':('ref',(547,815,628,866)),'profit':('ref',(68,905,138,950)),
 'compare':('ref',(197,905,268,958)),'reports':('ref',(314,905,386,950)),'notes':('ref',(440,905,510,958)),
 'stats':('ref',(554,905,628,958)),
 'calendar':('pic',(58,156,124,220)),'tasks':('pic',(720,156,786,220)),'memory':('pic',(611,156,677,220)),
 'goals':('pic',(284,244,350,308)),'favorites':('pic',(394,156,460,220)),'apps':('pic',(827,156,893,220)),
 'cloud':('pic',(611,244,677,308)),'shield':('pic',(720,244,786,308)),'day':('gr',(362,955,415,1003))}
for k,(s,b) in mods.items(): save2('mod-'+k,s,b)
# agenda art
art={'beside':('bu',(393,13,551,77),1),'taxi':('ref',(484,676,558,728),2),'nomad':('ref',(588,686,640,724),2),
 'calendar':('sf',(150,700,285,880),1),'lists':('sf',(840,640,915,800),1),'lotus':('sf',(270,450,360,545),1),
 'family':('sf',(425,440,520,535),1),'journal':('sf',(665,700,800,880),1),'coins':('sf',(35,680,115,800),1),
 'car':('ca',(992,470,1095,620),1),'plane':('sf',(585,450,675,545),1)}
for k,(s,b,sc) in art.items(): save2('art-'+k,s,b,sc)
# active SCENTRIQUE card interior, exact pixels
im=src['ref'].crop((236,653,454,792)).resize((436,278),Image.LANCZOS)
a=np.asarray(im).astype(np.float32); h,w=a.shape[:2]; k=10
ramp=lambda n: np.minimum(np.minimum(np.arange(n),np.arange(n)[::-1])/k,1)
al=np.outer(ramp(h),ramp(w))*255
Image.fromarray(np.dstack([a,al]).astype(np.uint8),'RGBA').save(O+'scentrique-active.png')
# hand: mirror so it points left
g=src['ge'].crop((30,88,428,250)).transpose(Image.FLIP_LEFT_RIGHT)
g=g.resize((g.width*2,g.height*2),Image.LANCZOS)
key(g,lo=62,hi=215).save(O+'hand.png')
# rings & bars
save('ring-cyan','bu',(36,1014,171,1144),1)
save('ring-violet','bu',(182,1014,317,1144),1)
save('ring-gold','bu',(327,1014,463,1144),1)
for n,b in [('cyan',(74,559,105,591)),('violet',(332,487,367,590)),('gold',(382,467,418,590)),('green',(533,708,555,787))]:
    save('bar-'+n,'gr',b,2)
# plate: upscale 2x + mild sharpen
p=cv2.imread('/tmp/proto/clean3.png'); p=cv2.resize(p,None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC)
bl=cv2.GaussianBlur(p,(0,0),1.6); p=cv2.addWeighted(p,1.5,bl,-0.5,0)
cv2.imwrite(O+'plate.webp',p,[cv2.IMWRITE_WEBP_QUALITY,88])
print('done')
