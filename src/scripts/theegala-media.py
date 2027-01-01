# Theegala's collector. Reads each course's own website and keeps its logo, its biggest course photos and the facts a
# course page needs, with the page each one came from. It only gathers: nothing here touches the database.
# Run: python3 src/scripts/theegala-media.py <folder> [how many]
#   <folder>/todo.json  [{id,name,city,state,web}]   ->   <folder>/found/<id>.json and <folder>/img/<id>-*.{webp,png,svg}
import sys,os,json,re,io,hashlib,threading,warnings,urllib.robotparser
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import urljoin,urlparse
import requests
from bs4 import BeautifulSoup
from PIL import Image
warnings.filterwarnings('ignore');Image.MAX_IMAGE_PIXELS=120_000_000
D=sys.argv[1];LIM=int(sys.argv[2]) if len(sys.argv)>2 else 10**9
for x in('found','img'): os.makedirs(f'{D}/{x}',exist_ok=True)
# We say who we are. A site that says no gets left alone.
UA='Mozilla/5.0 (compatible; TourItBot/1.0; +https://www.touritgolf.com)'
STOP={'golf','club','course','country','the','at','of','and','links','resort','gc','cc','municipal','public','center','centre','inc','&'}
words=lambda s:{w for w in re.findall(r'[a-z0-9]+',(s or '').lower()) if w not in STOP and len(w)>1}
loc=threading.local()
def ses():
    if not hasattr(loc,'s'): loc.s=requests.Session();loc.s.headers.update({'User-Agent':UA,'Accept-Language':'en-US,en;q=0.9'})
    return loc.s
def get(u,cap,ref=None):
    with ses().get(u,timeout=(8,15),stream=True,headers={'Referer':ref} if ref else None) as r:
        if r.status_code!=200: raise RuntimeError(f'http {r.status_code}')
        b=b''
        for ch in r.iter_content(65536):
            b+=ch
            if len(b)>cap: raise RuntimeError('too big')
        return r.url,r.headers.get('content-type',''),b
def allowed(u):
    try:
        p=urlparse(u);r=ses().get(f'{p.scheme}://{p.netloc}/robots.txt',timeout=(6,8))
        if r.status_code!=200: return lambda x:True
        q=urllib.robotparser.RobotFileParser();q.parse(r.text.splitlines());return lambda x:q.can_fetch('TourItBot',x)
    except Exception: return lambda x:True
BAD=re.compile(r'sprite|pixel|spacer|blank|loading|placeholder|avatar|badge|award|facebook|twitter|instagram|youtube|tiktok|tripadvisor|yelp|payment|visa|app-?store|google-?play|arrow|icon-|flag|weather|captcha|gravatar|1x1',re.I)
NOPHOTO=re.compile(r'wedding|banquet|bride|menu|food|dining|dinner|restaurant|event|party|staff|team|headshot|people|kids|junior|shop|merch|cart-|simulator|pool|tennis|spa|room|logo|map|scorecard|flyer|poster|coupon|screen|book',re.I)
YESPHOTO=re.compile(r'aerial|drone|hole|green|fairway|course|hero|header|banner|slide|sunset|sunrise|golf|view|tee',re.I)
def big(ss):
    o=[]
    for p in re.split(r',\s+',ss or ''):
        q=p.strip().split()
        if q: o.append((float((re.match(r'\d+(?:\.\d+)?',q[1]) or ['0'])[0]) if len(q)>1 else 0,q[0]))
    return max(o)[1] if o else None
def full(u):
    """Undo the common thumbnail sizes so we get the original."""
    u=re.sub(r'-\d{2,4}x\d{2,4}(?=\.(?:jpe?g|png|webp)\b)','',u,flags=re.I)
    if 'wixstatic.com/media/' in u: u=re.sub(r'(/media/[^/]+?\.(?:jpe?g|png|webp)).*$',r'\1',u,flags=re.I)
    if 'squarespace' in u: u=u.split('?')[0]+'?format=2500w'
    return u
def images(s,base):
    out=[]
    def add(u,tag,hint=''):
        if u and not u.startswith('data:'):
            u=urljoin(base,u.strip().strip('\'"'));
            if u.startswith('http'): out.append((u,tag,hint[:300]))
    for m in s.select('meta[property="og:image"],meta[name="twitter:image"]'): add(m.get('content'),'og')
    for l in s.select('link[rel~="apple-touch-icon"],link[rel~="icon"]'): add(l.get('href'),'icon',l.get('sizes') or '')
    for i in s.find_all(['img','source']):
        par=' '.join(' '.join(x.get('class') or [])+' '+(x.get('id') or '') for x in list(i.parents)[:4] if x.name not in('body','html'))
        u=big(i.get('srcset') or i.get('data-srcset')) or i.get('data-src') or i.get('data-lazy-src') or i.get('data-original') or i.get('data-image') or i.get('src')
        add(u,'img',' '.join([i.get('alt') or '',' '.join(i.get('class') or []),i.get('id') or '',par]))
    for e in s.find_all(style=re.compile('url\\(')): 
        for u in re.findall(r'url\((.*?)\)',e['style']): add(u,'bg',' '.join(e.get('class') or []))
    for e in s.find_all('a',href=re.compile(r'\.(jpe?g|webp)(\?|$)',re.I)): add(e['href'],'img','gallery')
    for e in s.find_all('style'):
        for u in re.findall(r'url\((.*?\.(?:jpe?g|webp|png)[^)]*)\)',e.get_text(),re.I)[:30]: add(u,'bg')
    return out
def ld(s):
    o=[]
    def walk(x):
        if isinstance(x,dict): o.append(x);[walk(v) for v in x.values()]
        elif isinstance(x,list): [walk(v) for v in x]
    for t in s.find_all('script',type='application/ld+json'):
        try: walk(json.loads(t.string or t.get_text()))
        except Exception: pass
    return o
YR=r'(1[89]\d\d|20[0-2]\d)'
def facts(c,pages):
    f={};t=' '.join(p[2] for p in pages)
    def put(k,v,src,quote=None):
        if v and k not in f: f[k]={'v':v,'src':src,**({'quote':re.sub(r'\s+',' ',quote)[:160]} if quote else {})}
    for u,s,x in pages:
        for d in ld(s):
            ty=str(d.get('@type'))
            if re.search('Golf|LocalBusiness|Sports|Organization|Resort|Place',ty):
                if isinstance(d.get('telephone'),str): put('phone',d['telephone'],u)
                a=d.get('address')
                if isinstance(a,dict): put('zip',(re.match(r'\d{5}',str(a.get('postalCode') or '')) or [None])[0],u);put('street',a.get('streetAddress') if isinstance(a.get('streetAddress'),str) else None,u)
                if isinstance(d.get('logo'),str): f.setdefault('_logo',d['logo'])
                elif isinstance(d.get('logo'),dict): f.setdefault('_logo',d['logo'].get('url'))
        for a in s.select('a[href^="tel:"]'):
            n=re.sub(r'\D','',a['href'])[-10:]
            if len(n)==10: put('phone',f'({n[:3]}) {n[3:6]}-{n[6:]}',u)
        if c.get('state'):
            m=re.search(r'\b'+c['state']+r'\.?,?\s+(\d{5})\b',x); put('zip',m and m[1],u,m and x[max(0,m.start()-60):m.end()])
        m=re.search(r'\(?\b([2-9]\d\d)\)?[\s.\-]{1,2}(\d{3})[\s.\-](\d{4})\b',x); put('phone',m and f'({m[1]}) {m[2]}-{m[3]}',u)
        m=re.search(r'(?:course|club|links)?\s*(?:was\s+)?(?:first\s+)?(?:opened|established|founded|built|est\.?|since|dating back to)\s+(?:for play\s+)?(?:in\s+|on\s+|back in\s+)?(?:\w+\s+(?:\d{1,2},?\s+)?)?'+YR,x,re.I); put('year',m and int(m[1]),u,m and x[max(0,m.start()-70):m.end()+40])
        m=re.search(r'(?i:designed by|design by|architect|laid out by|course designer)[,:]?\s+(?i:renowned |legendary |famed |famous |noted |golf |course |architects? |the |world-renowned |award-winning |acclaimed )*((?:[A-Z][\w.\'’]+\s*){2,5}(?:(?:and|&)\s+(?:[A-Z][\w.\'’]+\s*){2,4})?)',x); put('architect',m and m[1].strip(),u,m and x[max(0,m.start()-60):m.end()+40])
        m=re.search(r'\b(9|18|27|36|45|54)[\s-]?holes?\b',x,re.I); put('holes',m and int(m[1]),u,m and x[max(0,m.start()-50):m.end()+40])
        m=re.search(r'\b([5-7],?\d{3})\s*yards?\b',x,re.I); put('yards',m and int(m[1].replace(',','')),u,m and x[max(0,m.start()-50):m.end()+40])
        m=re.search(r'\bpar[\s-]?(2[7-9]|3[0-7]|5[4-9]|6\d|7[0-4])\b',x,re.I); put('par',m and int(m[1]),u,m and x[max(0,m.start()-50):m.end()+30])
        m=re.search(r'(?i)open to the public|public (?:golf )?course|semi-?private|daily fee|private (?:golf|country|club)|members[- ]only|municipal',x); put('access',m and m[0].lower(),u,m and x[max(0,m.start()-60):m.end()+50])
        for a in s.find_all('a',href=True):
            if re.search(r'tee ?times?|book (?:a )?(?:tee|round|now)',a.get_text(' ',strip=True),re.I) or re.search(r'foreupsoftware|golfnow|teeitup|chronogolf|clubprophet|quick18|ezlinks|cps\.golf',a['href']):
                h=urljoin(u,a['href'])
                if h.startswith('http'): put('book',h,u)
        m=s.find('meta',attrs={'name':'description'}) or s.find('meta',property='og:description'); put('about',m and (m.get('content') or '').strip()[:400],u)
    f['text']=[p[2][:3500] for p in pages[:3]]
    return f
def save(c,u,kind,n,ref):
    fu,ct,b=get(u,18_000_000 if kind=='photo' else 6_000_000,ref);p=f"{D}/img/{re.sub(r'[^a-zA-Z0-9-]','',c['id'])}-{kind}{n}"
    if 'svg' in ct or b.lstrip()[:5] in(b'<svg ',b'<?xml'):
        if kind!='logo' or len(b)>800_000: return None
        open(p+'.svg','wb').write(b);return {'url':fu,'file':p+'.svg','w':9999,'h':9999}
    im=Image.open(io.BytesIO(b));w,h=im.size
    if kind=='logo':
        if min(w,h)<40: return None
        im=im.convert('RGBA');im.thumbnail((1200,1200));im.save(p+'.png')
        return {'url':fu,'file':p+'.png','w':w,'h':h}
    if w<1000 or h<500 or w/h<1.15 or w/h>3.6: return None
    im.draft('RGB',(2200,2200));im=im.convert('RGB');im.thumbnail((2200,2200));s=im.resize((48,32));px=list(s.getdata());green=sum(g>r*.98 and g>b*1.12 and g>35 for r,g,b in px)/len(px);tones=len({(r//24,g//24,b//24) for r,g,b in px})
    if tones<25: return None
    im.save(p+'.webp',quality=82,method=2);return {'url':fu,'file':p+'.webp','w':w,'h':h,'green':round(green,2)}
def one(c):
    out=f"{D}/found/{re.sub(r'[^a-zA-Z0-9-]','',c['id'])}.json"
    if os.path.exists(out): return
    r={'id':c['id'],'name':c['name'],'web':c['web']}
    try:
        u0=c['web'] if c['web'].startswith('http') else 'http://'+c['web'];ok=allowed(u0)
        if not ok(u0): raise RuntimeError('robots says no')
        try: u,ct,b=get(u0,6_000_000)
        except RuntimeError as e: # An old deep link. Try the front door.
            if '404' not in str(e) or urlparse(u0).path in('','/'): raise
            u,ct,b=get('{0.scheme}://{0.netloc}/'.format(urlparse(u0)),6_000_000)
        r['site']=u
        s=BeautifulSoup(b,'lxml');title=(s.title.get_text() if s.title else '').strip()[:200]
        txt=lambda s:re.sub(r'\s+',' ',' '.join(x for x in s.find_all(string=True) if x.parent.name not in('script','style','noscript','head','title')))
        pages=[(u,s,txt(s))];host=urlparse(u).netloc.replace('www.','')
        # Lapsed addresses often get bought and sell something else.
        if re.search(r'casino|gambl|\bslots?\b|betting|poker online|togel|\bjudi\b|domain (?:is )?for sale|buy this domain|viagra',title+' '+pages[0][2][:1500],re.I) and 'casino' not in c['name'].lower(): r['taken']=True
        nm=words(c['name']);r['title']=title;head=words(title+' '+host.replace('.',' ')+' '+pages[0][2][:6000]);run=re.sub(r'[^a-z0-9]','',(host+title).lower())
        r['match']=round(sum(w in head or w in run for w in nm)/len(nm),2) if nm else None
        seen={u.rstrip('/')};more=[]
        for a in s.find_all('a',href=True):
            h=urljoin(u,a['href']).split('#')[0];k=(a.get_text(' ',strip=True)+' '+urlparse(h).path).lower()
            if urlparse(h).netloc.replace('www.','')!=host or h.rstrip('/') in seen or re.search(r'\.(pdf|jpe?g|png)$',h): continue
            sc=4*bool(re.search(r'gallery|photos',k))+4*bool(re.search(r'the[- ]course|golf-course|course-(tour|info|over|layout)|/course|/golf/?$',k))+3*bool(re.search(r'about|history|our-story',k))+2*bool(re.search('contact|direction',k))
            if sc and not re.search('wedding|event|career|privacy|shop|news|blog|outing',k): seen.add(h.rstrip('/'));more.append((sc,h))
        kinds=[]
        for sc,h in sorted(more,key=lambda x:-x[0]):
            if len(pages)>=4: break
            if not ok(h): continue
            try: fu,ct,b=get(h,5_000_000);q=BeautifulSoup(b,'lxml');pages.append((fu,q,txt(q)))
            except Exception: pass
        r['facts']=facts(c,pages);logos={};photos={}
        L=r['facts'].pop('_logo',None)
        if L: logos[urljoin(u,L)]=70
        for n,(pu,q,_) in enumerate(pages):
            for v,tag,hint in images(q,pu):
                k=(urlparse(v).path+' '+hint).lower();lg='logo' in k or 'brand' in k or 'crest' in k
                if lg and not BAD.search(k.replace('brand','')) and n==0: logos[v]=max(logos.get(v,0),60+15*('logo' in urlparse(v).path.lower())+15*bool(re.search('header|nav|site',k))-25*bool(re.search('footer|partner|sponsor',k))+10*any(w in k for w in nm))
                elif tag=='icon' and n==0: logos[v]=max(logos.get(v,0),30+('apple' in k)*5+(10 if re.search(r'1[89]\d|[2-9]\d\d',hint) else 0))
                if tag in('img','bg','og') and not lg and not BAD.search(k): 
                    w=full(v);photos[w]=max(photos.get(w,(0,))[0],10+12*bool(YESPHOTO.search(k))-25*bool(NOPHOTO.search(k))+6*(tag=='og')+6*(tag=='bg')+4*(n>0)),pu,v
        r['logos']=[];r['photos']=[]
        for v,sc in sorted(logos.items(),key=lambda x:-x[1])[:7]:
            if len(r['logos'])>=4: break
            try:
                x=save(c,v,'logo',len(r['logos'])+1,u)
                if x: r['logos'].append({**x,'score':sc})
            except Exception: pass
        sig=set()
        for v,(sc,pu,orig) in sorted(photos.items(),key=lambda x:-x[1][0])[:16]:
            if len(r['photos'])>=int(os.environ.get('PHOTOS','6')) or sc<0: break
            for z in dict.fromkeys((v,orig)):
                try:
                    x=save(c,z,'photo',len(r['photos'])+1,u)
                    if x:
                        h=hashlib.md5(Image.open(x['file']).resize((8,8)).convert('L').tobytes()).hexdigest()
                        if h not in sig: sig.add(h);r['photos'].append({**x,'page':pu,'score':sc})
                    break
                except Exception: pass
    except Exception as e: r['error']=f'{type(e).__name__}: {e}'[:160]
    json.dump(r,open(out,'w'),ensure_ascii=False)
todo=[c for c in json.load(open(f'{D}/todo.json')) if c.get('web')][:LIM][::-1 if os.environ.get('REV') else 1];n=0 # REV: a second copy can work from the other end
with ThreadPoolExecutor(int(os.environ.get('N','28'))) as ex:
    for _ in ex.map(one,todo):
        n+=1
        if n%100==0: print(n,len(todo),flush=True)
print('done',n)
