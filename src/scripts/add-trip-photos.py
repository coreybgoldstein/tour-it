# Adds hand-picked, openly licensed photos for trip areas. Give it a folder with
# img/<slug>.png and out/*.json ({slug: {title, author, license, licenseUrl, page, shows}}).
# Run: python3 src/scripts/add-trip-photos.py <folder>
import sys,json,glob,os
from PIL import Image
D=sys.argv[1];R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..');TS=R+'/src/lib/group-trip/placePhotos.ts';J=R+'/research/courses/trip-photos.json'
have=json.load(open(J)) if os.path.exists(J) else {}
for f in sorted(glob.glob(D+'/out/*.json')): have.update(json.load(open(f)))
for slug,v in have.items():
    src=f'{D}/img/{slug}.png'
    if os.path.exists(src):
        im=Image.open(src).convert('RGB');w,h=im.size;im=im.crop((6,2,w-6,h-2)) # screenshot edges
        im.save(f'{R}/public/trips/{slug}.webp',quality=82,method=6)
json.dump(have,open(J,'w'),indent=1,ensure_ascii=False)
q=lambda s:json.dumps(s,ensure_ascii=False)
open(TS,'w').write('''// Made by src/scripts/add-trip-photos.py. Every one is free to use with credit, and the credits are on /plan/photos.
export type PlacePhoto = { shows: string; by: string; license: string; licenseUrl: string; page: string };
/** By destination. The file is /trips/<slug>.webp */
export const PLACE_PHOTOS: Record<string, PlacePhoto> = {
'''+''.join(f'  {q(k)}: {{ shows: {q(v["shows"])}, by: {q(v["author"])}, license: {q(v["license"])}, licenseUrl: {q(v.get("licenseUrl") or v["page"])}, page: {q(v["page"])} }},\n' for k,v in sorted(have.items()))+'};\n')
print(len(have),'photos')
