# Outline of the country, state or province each trip is in, from Natural Earth (public domain).
# Needs in D: ne_10m_admin_0_map_subunits, ne_10m_admin_0_countries, ne_50m_admin_1_states_provinces_lakes (nvkelso/natural-earth-vector, geojson)
# and an unpacked flag-icons npm package. Run: python3 src/scripts/build-atlas.py <that folder>
import json,math,subprocess,os,re,glob,shutil,sys
D=os.path.join(sys.argv[1],'');R=os.path.abspath(os.path.join(os.path.dirname(__file__),'../..'))+'/'
sub=json.load(open(D+'ne_10m_admin_0_map_subunits.json'))['features'];st=json.load(open(D+'ne_50m_admin_1_states_provinces_lakes.json'))['features'];cty=json.load(open(D+'ne_10m_admin_0_countries.json'))['features']
open('/tmp/dd.ts','w').write('import { DESTINATIONS } from "'+R+'src/lib/group-trip/allDestinations";console.log(JSON.stringify(DESTINATIONS.map((d)=>({slug:d.slug,name:d.name,state:d.state,country:d.abroad?.country,lat:d.courses.reduce((s,c)=>s+c.lat,0)/d.courses.length,lng:d.courses.reduce((s,c)=>s+c.lng,0)/d.courses.length}))))')
dd=json.loads(subprocess.run(['npx','tsx','/tmp/dd.ts'],cwd=R,capture_output=True,text=True).stdout)
def polys(g): return [p[0] for p in (g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']])]
def inside(pt,r):
    x,y=pt;c=False
    for (x1,y1),(x2,y2) in zip(r,r[1:]):
        if (y1>y)!=(y2>y) and x<(x2-x1)*(y-y1)/(y2-y1)+x1: c=not c
    return c
def near(pt,r): return 0 if inside(pt,r) else min(math.hypot((x-pt[0])*math.cos(math.radians(pt[1])),y-pt[1]) for x,y in r)
def area(r): return abs(sum(x1*y2-x2*y1 for (x1,y1),(x2,y2) in zip(r,r[1:])))/2
def rdp(p,e):
    if len(p)<3: return p
    (x1,y1),(x2,y2)=p[0],p[-1];L=math.hypot(x2-x1,y2-y1);m,k=0,0
    for i in range(1,len(p)-1):
        x,y=p[i];d=abs((y2-y1)*x-(x2-x1)*y+x2*y1-y2*x1)/L if L else math.hypot(x-x1,y-y1)
        if d>m:m,k=d,i
    return rdp(p[:k+1],e)[:-1]+rdp(p[k:],e) if m>e else [p[0],p[-1]]
FLAG={'Scotland':'gb-sct','England':'gb-eng','Wales':'gb-wls','Ireland':'ie','Portugal':'pt','Spain':'es','Dominican Republic':'do','Puerto Rico':'pr','Jamaica':'jm','Barbados':'bb','Bermuda':'bm','Mexico':'mx','Costa Rica':'cr','Panama':'pa','Canada':'ca','France':'fr','Italy':'it','Greece':'gr','Netherlands':'nl','Sweden':'se','Denmark':'dk','Iceland':'is','Belgium':'be','Germany':'de','Austria':'at','Switzerland':'ch','Czechia':'cz','Bulgaria':'bg','Cyprus':'cy','Turkey':'tr','Finland':'fi','Morocco':'ma','Curaçao':'cw','Curacao':'cw'}
PLACE={'Czechia':'Czechia','Curacao':'Curaçao'}
shapes={};out={};miss=set()
for d in dd:
    pt=(d['lng'],d['lat']);c=d.get('country');us=not c;name=c
    if us or c=='Canada':
        want='US-'+d['state'].split('-')[0]
        f=next((f for f in st if us and f['properties']['iso_3166_2']==want),None) or min((f for f in st if f['properties']['iso_a2']==('US' if us else 'CA')),key=lambda f:min(near(pt,r) for r in polys(f['geometry'])))
        name=f['properties']['name'];key=f['properties']['iso_3166_2']
    else:
        pool=sub if c in('Scotland','England','Wales','Northern Ireland') else cty
        fs=[f for f in pool if c in (f['properties'].get('SUBUNIT'),f['properties'].get('NAME_LONG'),f['properties'].get('ADMIN'),f['properties'].get('GEOUNIT'),f['properties'].get('NAME_EN'))]
        if not fs: fs=[min(cty,key=lambda f:min(near(pt,r) for r in polys(f['geometry'])))];miss.add((c,fs[0]['properties']['ADMIN']))
        f=fs[0];key=c
    ps=polys(f['geometry'])
    if c=='Cyprus': ps=[r for g in cty if g['properties']['ADMIN'] in ('Cyprus','Northern Cyprus','Cyprus No Mans Area','Dhekelia Sovereign Base Area','Akrotiri Sovereign Base Area') for r in polys(g['geometry'])]
    main=max(ps,key=area);home=min(ps,key=lambda r:near(pt,r))
    far=near(pt,main)>2.6 and key!='US-HI'
    base=home if far else main
    if far: key+='-islands'
    if key not in shapes:
        bx=[min(x for x,y in base),min(y for x,y in base),max(x for x,y in base),max(y for x,y in base)];sz=max(bx[2]-bx[0],bx[3]-bx[1]);m=6 if key=='US-HI' or far else min(2.6,max(.4,sz*.6))
        keep=[r for r in ps if r is base or (min(x for x,y in r)>bx[0]-m and max(x for x,y in r)<bx[2]+m and min(y for x,y in r)>bx[1]-m and max(y for x,y in r)<bx[3]+m)]
        lat0=sum(y for x,y in base)/len(base);k=math.cos(math.radians(lat0));P=lambda x,y:(x*k,-y)
        q=[[P(x,y) for x,y in r] for r in keep];X=[x for r in q for x,y in r];Y=[y for r in q for x,y in r];W,H=max(X)-min(X),max(Y)-min(Y);s=200/max(W,H);x0,y0=min(X),min(Y)
        path='';n=0
        for r in sorted(q,key=area,reverse=True):
            r=[((x-x0)*s,(y-y0)*s) for x,y in r]
            if area(r)<1.2 and len(keep)>1 and r is not q[0]: continue
            h=len(r)//2;z=rdp(r[:h+1],.55)[:-1]+rdp(r[h:],.55)
            if len(z)<4: continue
            n+=len(z);path+='M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in z[:-1])+'Z'
        shapes[key]=dict(name=name,w=round(W*s,1),h=round(H*s,1),d=path.replace('.0 ',' ').replace('.0L','L').replace('.0Z','Z'),k=k,x0=x0,y0=y0,s=s,n=n)
    S=shapes[key];out[d['slug']]=dict(shape=key,x=round((pt[0]*S['k']-S['x0'])*S['s'],1),y=round((-pt[1]-S['y0'])*S['s'],1),flag='us' if us else FLAG.get(c),name=S['name'],country=c)
OUT=R+'public/atlas/';os.makedirs(OUT+'flags',exist_ok=True)
for f in glob.glob(OUT+'*.svg'): os.remove(f)
slugify=lambda k:re.sub('[^a-z0-9]+','-',k.lower()).strip('-')
for k,S in shapes.items(): open(f"{OUT}{slugify(k)}.svg",'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {S["w"]} {S["h"]}"><path d="{S["d"]}" stroke="#000" stroke-width=".6" stroke-linejoin="round"/></svg>')
for f in {o['flag'] for o in out.values() if o['flag'] and o['flag']!='us'}: shutil.copy(f'{D}package/flags/4x3/{f}.svg',OUT+'flags/')
row=lambda o:json.dumps([slugify(o['shape']),shapes[o['shape']]['w'],shapes[o['shape']]['h'],o['x'],o['y'],'' if o['flag'] in(None,'us') else o['flag'],o['country'] or o['name']],ensure_ascii=False)
open(R+'src/lib/group-trip/atlas.ts','w').write("""// Made by src/scripts/build-atlas.py. Outlines are Natural Earth (public domain), flags are flag-icons (MIT).
// Northern Ireland has no official flag of its own, so it goes without one.
/** By destination: [outline file, width, height, pin x, pin y, flag file or "", country or state]. */
export const ATLAS: Record<string, readonly [string, number, number, number, number, string, string]> = {
"""+''.join(f'  "{k}": {row(o)},\n' for k,o in out.items())+'};\n')
print(len(shapes),'shapes',{o['country'] for o in out.values() if not o['flag']})
for s_,v in out.items():
    S=shapes[v['shape']]
    if not(-6<v['x']<S['w']+6 and -6<v['y']<S['h']+6): print('PIN OFF',s_,v,S['w'],S['h'])
