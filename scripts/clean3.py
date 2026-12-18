import cv2, numpy as np, json
R='/mnt/user-data/uploads/Beside You Agenda/assets/originale/'
img=cv2.imread(R+'referinta-agenda.webp')
out=img.copy().astype(np.float32)
src=out[328:576, 222:470].copy(); dst_y=1009; h=src.shape[0]
a=np.ones((h,1,1),np.float32); f=14
a[:f,0,0]=np.linspace(0,1,f); a[-f:,0,0]=np.linspace(1,0,f)
out[dst_y:dst_y+h,222:470]=src*a+out[dst_y:dst_y+h,222:470]*(1-a)
out=out.astype(np.uint8)
col=[(255,275,445,326),(255,337,445,388),(255,397,445,448),(255,457,445,506),(255,517,445,567),(240,582,458,630),
     (255,1015,445,1066),(255,1077,445,1128),(255,1137,445,1188),(255,1200,445,1252)]
cards=[(114,670,216,774),(238,655,452,790),(474,666,561,774),(584,673,644,764)]
mods=[(x0,y0,x1,y1) for (y0,y1) in [(815,895),(915,999)] for (x0,x1) in [(48,151),(174,276),(297,400),(418,521),(542,647)]]
pan=[(22,258,212,408),(22,432,212,550),(20,1042,214,1210),(480,258,674,408),(480,432,674,550),(480,1042,678,1214)]
rects=col+cards+mods+pan
hsv=cv2.cvtColor(out,cv2.COLOR_BGR2HSV); V=hsv[...,2].astype(int)
B,G,Rr=[out[...,i].astype(int) for i in range(3)]
mask=np.zeros(V.shape,np.uint8)
for (x0,y0,x1,y1) in rects:
    sel=(V>70)&~((B>Rr+60)&(B>G+25)&(V<170))
    mask[y0:y1,x0:x1]|=(sel[y0:y1,x0:x1]*255).astype(np.uint8)
x0,y0,x1,y1=(472,1085,530,1262); mask[y0:y1,x0:x1]|=((V[y0:y1,x0:x1]>55)*255).astype(np.uint8)
mask=cv2.dilate(mask,np.ones((3,3),np.uint8),iterations=2)
inp=cv2.inpaint(out,mask,7,cv2.INPAINT_TELEA).astype(np.float32)
res=inp.copy()
for (x0,y0,x1,y1) in rects:
    pad=12
    blk=inp[y0-pad:y1+pad,x0-pad:x1+pad]
    bl=cv2.GaussianBlur(blk,(0,0),7)[pad:-pad,pad:-pad]
    bl*=0.82   # deeper glass so text reads
    hh,w=y1-y0,x1-x0; k=7
    ramp=lambda n: np.minimum(np.minimum(np.arange(n),np.arange(n)[::-1])/k,1)
    m=np.outer(ramp(hh),ramp(w))[...,None]
    res[y0:y1,x0:x1]=bl*m+inp[y0:y1,x0:x1]*(1-m)
r8=np.clip(res,0,255).astype(np.uint8)
yb=((r8[...,2]>140)&(r8[...,1]>100)&(r8[...,0]<120)).astype(np.uint8)*255
ym=np.zeros_like(yb); ym[1030:1225,190:228]=yb[1030:1225,190:228]; ym[1236:1268,240:455]=yb[1236:1268,240:455]; ym=cv2.dilate(ym,np.ones((5,5),np.uint8),iterations=2)
res=cv2.inpaint(r8,ym,5,cv2.INPAINT_TELEA).astype(np.float32)
m=res[1008:1244,0:226][:,::-1].copy()
fw=8; a=np.ones((236,226,1),np.float32); a[:,:fw,0]*=np.linspace(0,1,fw)[None,:]
fv=16; a[:fv]*=np.linspace(0,1,fv)[:,None,None]; a[-fv:]*=np.linspace(1,0,fv)[:,None,None]
res[1008:1244,465:691]=m*a+res[1008:1244,465:691]*(1-a)
o8=np.clip(res,0,255).astype(np.uint8)
cv2.imwrite('/tmp/proto/clean3.png',o8)
cv2.imwrite('/tmp/proto/zoom3.png',cv2.resize(o8[560:1020,0:691],None,fx=1.4,fy=1.4))
json.dump(dict(col=col,cards=cards,mods=mods,pan=pan),open('/tmp/proto/rects.json','w'))
