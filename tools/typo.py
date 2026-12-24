#!/usr/bin/env python3
"""python3 tools/typo.py : espaces insécables devant la ponctuation double dans les textes des scripts."""
import re,glob,os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def t(x): return re.sub(r"(?<=[\w)».’]) (?=[:;?!»€%](?:[\s'’`.,)<]|$))","\u00a0",x).replace("« ","«\u00a0")
def tpl(m):
    out='';i=0;s=m.group(0);d=0;buf=''
    while i<len(s):
        if d==0 and s.startswith('${',i): out+=t(buf);buf='';d=1;out+='${';i+=2;continue
        if d>0:
            if s[i]=='{':d+=1
            if s[i]=='}':d-=1
            out+=s[i];i+=1;continue
        buf+=s[i];i+=1
    return out+t(buf)
for f in glob.glob(R+'/assets/*.js'):
    s=open(f,encoding='utf8').read();n=re.sub(r"`[^`]*`",lambda m:tpl(m) if '`' not in m.group(0)[1:-1] else m.group(0),s) if 0 else s
    n=re.sub(r"'(?:[^'\\\n]|\\.)*'",lambda m:t(m.group(0)),n)
    if n!=s: open(f,'w',encoding='utf8').write(n);print(os.path.basename(f))
