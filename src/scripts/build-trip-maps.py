# A close-up map for every trip area, plus where each one is based, from Natural Earth (public domain) and GeoNames towns (CC BY).
# Needs in D: dest.json (areas dumped from allDestinations), towns.json ([name, lat, lng, pop, country]) and, as geojson,
# ne_10m_land, ne_10m_minor_islands, ne_10m_lakes, ne_10m_admin_0_boundary_lines_land, ne_10m_admin_1_states_provinces_lines, ne_10m_urban_areas, ne_10m_roads.
# Run: python3 src/scripts/build-trip-maps.py <that folder>
import json,math,os,sys,unicodedata,re,glob,heapq
from shapely.geometry import shape,box,MultiPolygon
from shapely.strtree import STRtree
from shapely.geometry import Point,LineString
from shapely.ops import unary_union
from shapely.prepared import prep
D=os.path.join(sys.argv[1],'');R=os.path.abspath(os.path.join(os.path.dirname(__file__),'../..'))+'/'
geo=lambda f,ok=lambda q:True:[g for g in (shape(x['geometry']).buffer(0) if 'Polygon' in x['geometry']['type'] else shape(x['geometry']) for x in json.load(open(D+f+'.json'))['features'] if x['geometry'] and ok(x['properties'])) if not g.is_empty]
land=[p for g in geo('ne_10m_land')+geo('ne_10m_minor_islands') for p in (g.geoms if hasattr(g,'geoms') else [g])];lakes=geo('ne_10m_lakes');lines=geo('ne_10m_admin_0_boundary_lines_land')+geo('ne_10m_admin_1_states_provinces_lines')
urban=geo('ne_10m_urban_areas');roads=[g for g in geo('ne_10m_roads',lambda q:'Ferry' not in f"{q.get('featurecla')}{q.get('type')}") if 'Line' in g.geom_type]
LT,KT,BT,UT,RT=STRtree(land),STRtree(lakes),STRtree(lines),STRtree(urban),STRtree(roads)
dest=json.load(open(D+'dest.json'));towns=json.load(open(D+'towns.json'))
flat=lambda s:re.sub('[^a-z0-9]','',unicodedata.normalize('NFKD',s).encode('ascii','ignore').decode().lower())
def miles(a,b,c,d):
    p=math.pi/180;h=math.sin((c-a)*p/2)**2+math.cos(a*p)*math.cos(c*p)*math.sin((d-b)*p/2)**2
    return 7918*math.asin(math.sqrt(h))
# Where the US trips are based: a town, or a [name, lat, lng] when it's a resort in the middle of nowhere.
BASE={'bandon-dunes-marathon':['Bandon Dunes Resort',43.187,-124.391],'big-cedar-ozarks':['Big Cedar Lodge',36.526,-93.283],'big-island-golf':['Kohala Coast',19.944,-155.862],'biloxi-gulf-coast-casino':'Biloxi','cape-cod-loop':'Brewster','central-oregon-bend':'Bend','chicago-publics':'Chicago','coastal-carolina-public':'Charleston','colorado-rockies-loop':'Vail','greenbrier-stretch':'White Sulphur Springs','hilton-head-lowcountry':'Hilton Head Island','kentucky-bourbon-trail':'Louisville','lake-of-the-ozarks':'Osage Beach','long-island-loop':'Melville','maui-trade-winds':['Kapalua',21.0,-156.667],'mesquite-wolf-creek':'Mesquite','monterey-coast':['Pebble Beach',36.568,-121.95],'myrtle-beach-classic':'North Myrtle Beach','napa-sonoma-wine':'Napa','nc-sandhills-architecture':'Southern Pines','nebraska-sandhills':['The Prairie Club',42.69,-100.87],'northern-michigan-loop':'Traverse City','orlando-family-sampler':['Reunion',28.27,-81.59],'palm-springs-warmup':'La Quinta','park-city-altitude':'Park City','pinehurst-pilgrimage':'Pinehurst','san-diego-coastal':['La Jolla',32.847,-117.274],'scottsdale-desert-run':'Scottsdale','streamsong-experience':['Streamsong Resort',27.67,-81.93],'tahoe-summer':'Truckee','tampa-bay-sampler':'Palm Harbor','tucson-desert':'Tucson','vegas-strip-stretch':['The Strip',36.114,-115.173],'vermont-fall-foliage':['Manchester',43.163,-73.072],'williamsburg-historic':'Williamsburg','wisconsin-sand':['Sand Valley',44.19,-89.87],'kohler-erin-hills':'Kohler','rtj-trail-birmingham':'Birmingham','rtj-trail-montgomery':'Prattville','french-lick':'French Lick','brainerd-lakes':'Brainerd','jekyll-island':['Jekyll Island',31.06,-81.42],'ocean-city-md':'Ocean City','albuquerque':'Albuquerque','kauai':['Poipu',21.88,-159.46],'oahu':['Waikiki',21.277,-157.827],'coeur-dalene':"Coeur d'Alene",'puget-sound':'Tacoma','san-antonio':'San Antonio','gamble-sands':['Gamble Sands',48.06,-119.72],'atlantic-city':'Atlantic City','lake-oconee':['Reynolds Lake Oconee',33.41,-83.23]}
KNOWN={'Downings':[55.195,-7.836],'South Uist':[57.27,-7.33],'Juan Dolio':[18.428,-69.42],'Rio Hato':[8.38,-80.16],'Lytham St Annes':[53.74,-2.99],'Hot Springs Village':[34.67,-92.99],'Monkey Island':[36.63,-94.85],'Costa Adeje':[28.09,-16.73],'Orihuela Costa':[37.93,-0.74],'La Manga':[37.60,-0.80],'El Rompido':[37.22,-7.12],'Troia':[38.49,-8.9],'Cavendish':[46.49,-63.38],'Den Bosch':[51.69,5.30],'Inverness':None,'Nuevo Vallarta':[20.70,-105.30],'Sotogrande':[36.28,-5.29],'Vilamoura':[37.08,-8.12],'Killarney':[52.059,-9.504],'Lahinch':[52.934,-9.345],'Straffan':[53.312,-6.608],'Galway':[53.271,-9.057],'Tamarindo':[10.3,-85.84],'Marrakech':[31.63,-7.99],'Noordwijk':[52.24,4.445],'Le Touquet':[50.521,1.585],'St Andrews':[56.34,-2.796],'Brodick':[55.576,-5.15],'Caleta de Fuste':[28.397,-13.86],'San Sebastián':[43.318,-1.981],'Southampton':[32.253,-64.86]}
BASE['cabot-cape-breton']=['Inverness',46.23,-61.31]
# Bigger airports people can fly straight into from some US cities, then drive. Not worth it past about four hours, or across water.
BIG={'IRL':['DUB','SNN'],'SCT':['EDI'],'ENG':['LHR','MAN','EDI'],'WAL':['LHR','MAN'],'PT':['LIS','OPO'],'ES':['MAD','BCN','AGP','LIS'],'EU':['CDG','NCE','AMS'],'CAN':['YUL','YVR','YYC','YYZ']}
# Airport and rough minutes by road, checked by hand against the usual route.
GATE={'southport-and-liverpool-links':['MAN',60],'porthcawl-and-glamorgan':['LHR',170],'gower-and-carmarthen-bay':['LHR',190],'north-norfolk-coast':['LHR',165],'woodhall-spa-and-lincolnshire':['MAN',150],'harrogate-and-leeds':['MAN',80],'ganton-and-the-yorkshire-coast':['MAN',140],'northumberland-coast':['EDI',100],'bournemouth-and-poole':['LHR',100],'nottinghamshire-and-the-east-midlands':['MAN',95],'birmingham-and-the-belfry':['MAN',90],'cumbria-and-the-solway':['EDI',120],'south-devon':['LHR',170],'hampshire-and-south-downs':['LHR',55],'kerry':['SNN',110],'causeway-coast':['DUB',185],'county-down':['DUB',95],'donegal':['DUB',210],'sligo-mayo':['DUB',165],'cork':['SNN',135],'vilamoura-quinta-do-lago':['LIS',155],'lagos-portimao':['LIS',170],'eastern-algarve':['LIS',175],'le-touquet':['CDG',150],'provence':['NCE',115],'brabant':['AMS',70],'ayrshire':['EDI',95],'dornoch':['EDI',220],'inverness-nairn':['EDI',195],'aberdeen':['EDI',155],'moray':['EDI',215],'dumfries-galloway':['EDI',110],'girona-costa-brava':['BCN',75],'jerez-costa-de-la-luz':['AGP',140],'huelva':['AGP',195],'costa-daurada':['BCN',75],'almeria':['AGP',160]}
WATER={'kintyre','uist','arran','mallorca','tenerife','gran-canaria','fuerteventura','victoria-bc','cabot-cape-breton','pei','marrakech','agadir-taghazout','belek','paphos','iceland'}
src=open(R+'src/lib/group-trip/worldAirports.ts').read();AIR={m[1]:[float(m[2]),float(m[3]),int(m[4]),m[5]] for m in re.finditer(r'(\w{3}): \[([-\d.]+),([-\d.]+),(\d),"([^"]+)"\]',src)}
mph=lambda m:28 if m<8 else 38 if m<30 else 48
drive=lambda m:m*1.28/mph(m)*60
# Big road bridges, or it would send you the long way: Tay, Forth, Kessock, Cromarty, Dornoch, Humber, Severn, Oresund and the two at Lisbon.
BRIDGES=[LineString(x).buffer(.006) for x in ([(-2.975,56.465),(-2.935,56.435)],[(-3.40,56.02),(-3.41,55.975)],[(-4.226,57.51),(-4.232,57.485)],[(-4.37,57.595),(-4.33,57.625)],[(-4.015,57.885),(-4.03,57.85),(-4.05,57.82)],[(-.45,53.73),(-.45,53.685)],[(-2.64,51.615),(-2.71,51.57)],[(12.9,55.555),(12.65,55.64)],[(-9.18,38.71),(-9.17,38.67)],[(-9.1,38.79),(-8.98,38.73)])]
def detours(d,base,k):
    # Abroad, a sea lough between two places means driving around it. Walk a grid over dry land and see how much longer it is.
    px=[c['lng'] for c in d['courses']]+[base[2]];py=[c['lat'] for c in d['courses']]+[base[1]];pad=max((max(px)-min(px))*k,max(py)-min(py),.1)*.45
    cx,cy=(min(px)+max(px))/2,(min(py)+max(py))/2;half=max((max(px)-min(px))*k/2,(max(py)-min(py))*.75)+pad;bx=box(cx-half/k,cy-half/1.5,cx+half/k,cy+half/1.5)
    L=unary_union([land[i].intersection(bx) for i in LT.query(bx)]+[z for z in BRIDGES if z.intersects(bx)])
    ends=[c for c in d['courses'] if LineString([(base[2],base[1]),(c['lng'],c['lat'])]).difference(L).length>.012]
    if not ends: return {}
    N=260;M=int(N/1.5);x0,y0,x1,y1=bx.bounds;q=prep(L.buffer((x1-x0)/N*.1));dx,dy=(x1-x0)/N,(y1-y0)/M
    ok=[[q.contains(Point(x0+(i+.5)*dx,y0+(j+.5)*dy)) for i in range(N)] for j in range(M)]
    cell=lambda la,ln:min(((i-(ln-x0)/dx)**2+(j-(la-y0)/dy)**2,i,j) for j in range(M) for i in range(N) if ok[j][i])[1:]
    s=cell(base[1],base[2]);dist={s:0};h=[(0,s)];sx,sy=dx*k*69.1,dy*69.1
    while h:
        c,(i,j)=heapq.heappop(h)
        if c>dist[(i,j)]: continue
        for a in(-2,-1,0,1,2):
            for b in(-2,-1,0,1,2):
                if max(abs(a),abs(b))==0 or (abs(a),abs(b)) in((2,0),(0,2),(2,2)): continue
                u,v=i+a,j+b
                if 0<=u<N and 0<=v<M and ok[v][u] and ok[j+round(b/2)][i+round(a/2)]:
                    n=c+math.hypot(a*sx,b*sy)
                    if n<dist.get((u,v),1e9): dist[(u,v)]=n;heapq.heappush(h,(n,(u,v)))
    o={}
    for c in ends:
        m=miles(base[1],base[2],c['lat'],c['lng']);w=dist.get(cell(c['lat'],c['lng']))
        if w and m>.8 and w/m>1.2: o[c['id']]=round(min(w/m,4),2)
    return o
OUT=R+'public/trips/areas/';os.makedirs(OUT,exist_ok=True)
for f in glob.glob(OUT+'*.svg'): os.remove(f)
rows=[];odd=[];size=0;near_t={};turn={}
for d in dest:
    cs=d['courses'];cl=sum(c['lat'] for c in cs)/len(cs);cn=sum(c['lng'] for c in cs)/len(cs)
    b=BASE.get(d['slug'],d['town'])
    if isinstance(b,list): base=b
    elif KNOWN.get(b): base=[b,*KNOWN[b]]
    else:
        hit=sorted((t for t in towns if flat(t[0]) in (flat(b or ''),'le'+flat(b or ''),'the'+flat(b or ''))),key=lambda t:miles(t[1],t[2],cl,cn))
        if hit and miles(hit[0][1],hit[0][2],cl,cn)<75: base=[b,hit[0][1],hit[0][2]]
        else: base=[b or d['name'],cl,cn];odd.append((d['slug'],b))
    far=max(miles(base[1],base[2],c['lat'],c['lng']) for c in cs)
    if far>110: odd.append((d['slug'],base,'far',round(far)))
    gate=None;a=d['ap']
    if d['country'] and a[2] and d['slug'] not in WATER:
        g=sorted((drive(miles(AIR[k][0],AIR[k][1],base[1],base[2])),k) for k in BIG.get(d['state'],[]) if k!=d['airport'])
        gate=GATE.get(d['slug'])
        if not gate and g and g[0][0]<=255: odd.append((d['slug'],'no hand-checked drive from',g[0][1]))
    pts=[(c['lng'],c['lat']) for c in cs]+[(base[2],base[1]),(a[1],a[0])]
    if gate: pts.append((AIR[gate[0]][1],AIR[gate[0]][0]))
    k=math.cos(math.radians(cl));x0,x1=min(p[0] for p in pts),max(p[0] for p in pts);y0,y1=min(p[1] for p in pts),max(p[1] for p in pts)
    w,h=max((x1-x0)*k,.12),max(y1-y0,.08);side=max(w,h*1.5)*1.9;mx,my=(x0+x1)/2,(y0+y1)/2
    bx=box(mx-side/2/k,my-side/3,mx+side/2/k,my+side/3);s=1200/side # px per degree of latitude
    P=lambda x,y:((x-bx.bounds[0])*k*s,(bx.bounds[3]-y)*s)
    near=min(max((max(c['lng'] for c in cs)-min(c['lng'] for c in cs))*k,max(c['lat'] for c in cs)-min(c['lat'] for c in cs),.1),side);tol=near*1.0/700
    def draw(geoms,tree,closed,minarea=0):
        o=''
        for i in tree.query(bx):
            g=geoms[i].intersection(bx)
            if g.is_empty: continue
            g=g.simplify(tol)
            for p in (g.geoms if hasattr(g,'geoms') else [g]):
                if closed:
                    if p.geom_type!='Polygon' or p.area*k*s*s<minarea: continue
                    for r in [p.exterior,*p.interiors]: o+='M'+'L'.join('%.1f %.1f'%P(*c) for c in list(r.coords)[:-1])+'Z'
                elif p.geom_type=='LineString': o+='M'+'L'.join('%.1f %.1f'%P(*c) for c in p.coords)
        return o.replace('.0 ',' ').replace('.0L','L').replace('.0Z','Z')
    L=draw(land,LT,True,2);K=draw(lakes,KT,True,12);B=draw(lines,BT,False);U=draw(urban,UT,True,6);W=draw(roads,RT,False)
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800"><path fill="#4b9a58" stroke="#3b8449" stroke-width="1" vector-effect="non-scaling-stroke" fill-rule="evenodd" d="{L}"/>'+(f'<path fill="#7dba84" d="{U}"/>' if U else '')+(f'<path fill="#cfe6f3" d="{K}"/>' if K else '')+(f'<path fill="none" stroke="#a9d3ac" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round" d="{W}"/>' if W else '')+(f'<path fill="none" stroke="#dff0df" stroke-width="1.5" stroke-dasharray="5 5" vector-effect="non-scaling-stroke" d="{B}"/>' if B else '')+'</svg>'
    open(f"{OUT}{d['slug']}.svg",'w').write(svg);size+=len(svg)
    if d['country'] and d['slug'] not in ('uist',):
        o=detours(d,base,k)
        if o: turn[d['slug']]=o
    big=[]
    for t in sorted((t for t in towns if t[3]>=4000 and bx.bounds[0]<t[2]<bx.bounds[2] and bx.bounds[1]<t[1]<bx.bounds[3]),key=lambda t:-t[3]):
        x,y=P(t[2],t[1])
        if flat(t[0])==flat(base[0]) or any(math.hypot(x-a,y-b)<near*s*.2 for _,a,b in big): continue
        big.append((t[0],round(x),round(y)))
        if len(big)>=8: break
    near_t[d['slug']]=big
    rows.append((d['slug'],[round(bx.bounds[0],4),round(bx.bounds[3],4),round(k*s,2),round(s,2),base[0],round(base[1],3),round(base[2],3)]+(gate or [])))
open(R+'src/lib/group-trip/areas.ts','w').write('''// Made by src/scripts/build-trip-maps.py. Maps are Natural Earth (public domain), town spots are GeoNames (CC BY 4.0).
/**
 * By destination, for the close-up map at /trips/areas/<slug>.svg (1200 by 800):
 * [west edge, north edge, px per degree east, px per degree north, where you're based, its lat, its lng,
 *  and when the closest airport needs a connection: a bigger one you can drive from, and about how many minutes].
 */
export type Area = readonly [number, number, number, number, string, number, number, string?, number?];
export const AREAS: Record<string, Area> = {
'''+''.join(f'  "{s}": {json.dumps(r,ensure_ascii=False)},\n' for s,r in rows)+'};\n')
open(R+'src/lib/group-trip/areaTowns.ts','w').write('''// Made by src/scripts/build-trip-maps.py from GeoNames (CC BY 4.0). Towns on each close-up map, biggest first: [name, x, y].
export const AREA_TOWNS: Record<string, readonly (readonly [string, number, number])[]> = {
'''+''.join(f'  "{k}": {json.dumps(v,ensure_ascii=False)},\n' for k,v in near_t.items())+'};\n')
open(R+'src/lib/group-trip/areaDetours.ts','w').write('''// Made by src/scripts/build-trip-maps.py. Courses with water between them and where you're staying: how many times longer it is to go around, by "area|course id".
export const DETOURS: Record<string, number> = {
'''+''.join(f'  "{z}|{c}": {r},\n' for z,o in turn.items() for c,r in o.items())+'};\n');print('detours',turn.get('donegal'),turn.get('north-dublin-links'),len(turn))
print(len(rows),'maps',size//1024,'KB');print('check',odd);print('gateways',[(s,r[4],r[7],r[8]) for s,r in rows if len(r)>7])
