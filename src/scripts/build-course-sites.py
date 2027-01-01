# Websites for every course in the trip planner -> src/lib/group-trip/courseSites.json
# Run: python3 src/scripts/build-course-sites.py <folder>   (trip-courses.json, courses.json, optional found-abroad.json)
import json,os,re,sys,glob
D=sys.argv[1];R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..')+'/'
T=json.load(open(D+'/trip-courses.json'));US={c['id']:c.get('web') for c in json.load(open(D+'/courses.json'))};S={}
ok=lambda u:isinstance(u,str) and re.match(r'https?://[^/\s]+\.[a-z]{2,}',u)
for f in sorted(glob.glob(R+'src/data/course-pages/batch-*.json')):
    for p in json.load(open(f)):
        if p.get('web') and not US.get(p['id']): US[p['id']]=p['web']
for w in json.load(open(R+'research/courses/wrong-details.json')):
    if w['field']=='web': US[w['id']]=w['found'] # the one on file is dead or belongs to someone else
key=lambda s:re.sub(r'[^a-z0-9]','',s.lower())
RS={}
for f in glob.glob(R+'research/courses/*.json'):
    d=json.load(open(f))
    for c in (d.get('courses',[]) if isinstance(d,dict) else []):
        if isinstance(c,dict) and c.get('website'): RS['w:'+c['key']]=c['website'];RS[key(c['name'])]=c['website']
F=json.load(open(D+'/found-abroad.json')) if os.path.exists(D+'/found-abroad.json') else {}
for c in T:
    u=c['url'] or US.get(c['id']) or RS.get(c['id']) or RS.get(key(c['name'])) or F.get(c['id'])
    if ok(u) and not c['url']: S[c['id']]=u.strip()
json.dump(dict(sorted(S.items())),open(R+'src/lib/group-trip/courseSites.json','w'),indent=0,ensure_ascii=False)
have=sum(bool(c['url'] or c['id'] in S) for c in T);print(have,len(T),'us',sum(c['id'] in S for c in T if not c['abroad']),sum(not c['abroad'] for c in T),'ireland',sum(bool(c['url'] or c['id'] in S) for c in T if c['state']=='IRL'),sum(c['state']=='IRL' for c in T))
