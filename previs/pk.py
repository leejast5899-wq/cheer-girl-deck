import gzip,base64,json,os
D='/home/claude/gym/app/data/'
o={}
for k in('venue','cast'):
    b=open(f'/home/claude/gym/bin/{k}.bin','rb').read(); t=json.dumps({'n':len(b),'b':base64.b64encode(gzip.compress(b,9)).decode()}); open(D+k+'-bin.json','w').write(t); o[k]=len(t); print(k,len(b),len(t))
