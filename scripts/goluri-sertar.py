# Golurile din sertarul Biroului: câte unul pentru fiecare loc, desenat peste desk.webp. Coordonate: decupajul 0,1400..1152,2300 mărit 4/3.
import cv2,numpy as np,json,sys
src,out=sys.argv[1:3]
K=[ # stânga: x0,ysus0,x1,ysus1,yjos0,yjos1 | eticheta: 4 colțuri | dreapta: x0,ysus0,x1,ysus1,xcolț,ycolț,yjos0,yjos1
([411,114,597,130,178,187],[(602,115),(1114,178),(1112,258),(586,190)],[1112,190,1300,211,1323,240,247,262]),
([329,224,525,243,286,298],[(528,205),(1068,273),(1064,350),(506,284)],[1062,316,1240,335,1268,368,376,392]),
([270,315,470,334,386,390],[(474,290),(1032,358),(1028,440),(455,370)],[1026,402,1215,422,1238,456,474,492]),
([222,406,418,412,456,472],[(416,377),(990,448),(980,530),(396,460)],[982,472,1180,487,1204,518,542,566]),
([184,462,370,476,526,540],[(374,464),(962,538),(948,623),(353,546)],[950,548,1152,562,1178,598,618,640]),
([140,530,330,550,606,622],[(330,551),(940,626),(926,708),(309,634)],[932,626,1130,646,1155,688,700,718]),
([88,620,284,640,704,720],[(284,641),(903,713),(888,802),(262,722)],[894,710,1105,737,1127,772,800,822]),
([30,716,238,734,800,822],[(238,732),(867,806),(855,897),(216,819)],[862,806,1065,828,1088,862,896,918]),
([0,813,194,833,906,922],[(192,829),(831,902),(816,1000),(166,920)],[826,902,1030,922,1052,962,1000,1020]),
([0,922,150,936,1008,1020],[(150,928),(788,1006),(772,1108),(124,1020)],[782,1006,990,1028,1012,1062,1110,1140])]
im=cv2.imread(src);d=cv2.resize(im[1400:2300],(1536,1200),interpolation=cv2.INTER_CUBIC);J=[]
for k,(l,lab,r) in enumerate(K):
    m=np.zeros(d.shape[:2],np.uint8);P=lambda p:cv2.fillPoly(m,[np.array(p,np.int32)],255,cv2.LINE_AA)
    P([(l[0],l[4]),(l[0]+(4 if l[0] else 0),l[1]+22),(l[0]+(18 if l[0] else 0),l[1]),(l[2],l[3]),(l[2],l[5])]);P(lab)
    P([(r[0],r[1]),(r[2],r[3]),(r[4],r[5]),(r[4],r[7]+4),(r[2],r[7]),(r[0],r[6])])
    n=K[k+1][2] if k<9 else None
    if n:P([(r[4],r[5]),(r[4]-3,r[5]+130),(n[4]+3,n[5]+60),(n[4]+3,n[5]+4),((n[2]+4,n[3]-18) if k else (1296,300)),(r[2]-6,r[7]-2)])
    YY=np.arange(1200)[:,None];m[np.arange(1536)[None]>1365-(YY-290)*.3736-14]=0 # nu trece peste peretele sertarului
    m=cv2.dilate(m,np.ones((5,5),np.uint8));ys,xs=np.where(m>0);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
    # fața dosarului din spate, în umbră: culoarea lui sus, întuneric spre fundul sertarului
    L,R=(K[k-1] if k else K[0])[0],(K[k-1] if k else K[0])[2]
    cl=np.median(d[L[1]+18:L[1]+45,max(L[0],0)+40:L[2]-30].reshape(-1,3),0);c=cl*(.8 if k else .35)
    top=np.where(m.any(0),m.argmax(0),0).astype(float);hgt=np.maximum(m.sum(0)/255.,1);
    top=cv2.GaussianBlur(top[None].astype(np.float32),(0,0),9)[0]
    t=np.clip((np.arange(1200)[:,None]-top[None])/78.,0,1)
    f=(.50*(1-t)**1.7+.045)[...,None]*c[None,None]
    X=np.linspace(0,1,1536)[None,:,None];f=f*(1-.35*np.abs(X-.4)*2)
    edge=np.exp(-((t*78-3)/2.2)**2)[...,None]*c*.35;f=f+edge
    g=np.random.default_rng(k).normal(0,1.6,f.shape[:2]);f=np.clip(f+g[...,None],0,255)
    a=cv2.GaussianBlur(m,(0,0),1.1)
    o=np.dstack([f,a]).astype(np.uint8);y0-=6;y1+=6;x0=max(0,x0-6);x1+=6
    o=o[y0:y1,x0:x1];w,h=round((x1-x0)*.75),round((y1-y0)*.75);o=cv2.resize(o,(w,h),interpolation=cv2.INTER_AREA)
    cv2.imwrite(f'{out}/desk-gap{k}.webp',o,[cv2.IMWRITE_WEBP_QUALITY,86]);J.append([round(x0*.375,1),round(700+y0*.375,1),round(w/2,1),round(h/2,1)])
print(json.dumps(J))
