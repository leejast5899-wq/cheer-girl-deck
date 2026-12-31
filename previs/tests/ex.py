import subprocess,sys,os
from PIL import Image,ImageDraw,ImageFont
U='/mnt/user-data/uploads/'
V={'264':'IMG_0264_2','265':'IMG_0265_1','266':'IMG_0266_1','267':'032648d8-IMG_0267','268':'IMG_0268_2','292':'a00ea6f9-IMG_0292','296':'IMG_0296_1','306':'IMG_0306_1','317':'7892afd8-IMG_0317','318':'b75766d6-IMG_0318','114':'3fe34600-1143901897055'}
def frame(v,t,h=384):
    out=f'/home/claude/audit/fr/{v}_{t:06.1f}.jpg'
    if not os.path.exists(out):
        os.makedirs('/home/claude/audit/fr',exist_ok=True)
        subprocess.run(['ffmpeg','-v','error','-ss',str(t),'-i',U+V[v]+'.mov','-frames:v','1','-vf','scale=-2:720','-q:v','3','-y',out],check=True)
    im=Image.open(out).convert('RGB'); im=im.resize((round(im.width*h/im.height),h)); d=ImageDraw.Draw(im); d.rectangle((0,0,92,20),fill=(0,0,0)); d.text((3,4),f'{v} {t:.0f}s',fill=(255,255,0)); return im
def sheet(items,out,cols,h=384):
    ims=[frame(v,t,h) for v,t in items]; w=max(i.width for i in ims); rows=(len(ims)+cols-1)//cols
    s=Image.new('RGB',(cols*w,rows*h),(40,40,40))
    for k,i in enumerate(ims): s.paste(i,((k%cols)*w,(k//cols)*h))
    s.save(out,quality=80); print(out,s.size)
if __name__=='__main__':
    D={'264':166,'265':183,'266':23.7,'267':12,'268':83.5,'292':9.4,'296':47,'306':24.4,'317':18.7,'318':11.7,'114':6}
    L=[]
    for v,n in [('264',20),('265',22),('268',10),('296',6),('266',4),('306',4),('317',4),('318',3),('267',3),('292',2),('114',2)]:
        for k in range(n): L.append((v,round(D[v]*(k+.5)/n,1)))
    print(len(L))
    for i in range(0,len(L),27): sheet(L[i:i+27],f'ov{i//27}.jpg',9)
