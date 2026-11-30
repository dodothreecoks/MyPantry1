"""Scheduled sender. Never log user data or tokens."""
import json, os, datetime as dt, re, unicodedata
from pathlib import Path
from zoneinfo import ZoneInfo
CAT=json.loads((Path(__file__).resolve().parents[1]/'meal-catalog.json').read_text())
SLOTS={'breakfast':8,'lunch':10,'dinner':12,'expiration':9}
def days(item,today):
    try:return (dt.date.fromisoformat(item['date'])-today).days
    except (ValueError,KeyError,TypeError):return None
FAMILIES={'bread': ['bread', 'white bread', 'wheat bread', 'whole wheat bread', 'whole grain bread', 'multigrain bread', 'sourdough', 'sourdough bread', 'rye bread', 'pumpernickel', 'pumpernickel bread', 'sandwich bread', 'french bread', 'italian bread', 'crusty bread', 'artisan bread', 'brioche', 'brioche bread', 'baguette', 'baguettes', 'ciabatta', 'ciabatta bread', 'focaccia', 'naan', 'pita', 'pita bread', 'flatbread', 'flatbreads', 'cornbread', 'garlic bread', 'banana bread', 'potato bread', 'oat bread', 'gluten free bread', 'bread roll', 'bread rolls', 'roll', 'rolls', 'dinner roll', 'dinner rolls', 'sandwich bun', 'sandwich buns', 'hamburger bun', 'hamburger buns', 'hot dog bun', 'hot dog buns', 'bun', 'buns', 'bagel', 'bagels', 'english muffin', 'english muffins', 'croissant', 'croissants', 'toast', 'texas toast', 'hawaiian rolls', 'pretzel bun', 'pretzel buns', 'soda bread', 'challah', 'milk bread'], 'cheese': ['cheese', 'cheddar', 'mozzarella', 'parmesan', 'swiss', 'provolone', 'gouda', 'feta', 'brie', 'camembert', 'ricotta', 'mascarpone', 'gorgonzola', 'roquefort', 'stilton', 'gruyere', 'gruyère', 'pecorino', 'romano', 'asiago', 'monterey jack', 'pepper jack', 'colby', 'colby jack', 'havarti', 'muenster', 'fontina', 'halloumi', 'paneer', 'queso fresco', 'cotija', 'queso blanco', 'burrata', 'velveeta', 'american cheese', 'cream cheese', 'cottage cheese', 'blue cheese', 'bleu cheese', 'goat cheese', 'cheese curds', 'cheese slices', 'slice cheese', 'sliced cheese', 'sandwich cheese', 'sandwich cheese slices', 'american cheese slices', 'cheddar cheese slices', 'swiss cheese slices', 'provolone cheese slices', 'mozzarella cheese slices', 'pepper jack cheese slices', 'colby jack cheese slices', 'processed cheese slices', 'cheese singles', 'american singles', 'individually wrapped cheese slices'], 'noodle': ['noodle', 'noodles', 'pasta', 'spaghetti', 'penne', 'macaroni', 'elbow macaroni', 'fettuccine', 'linguine', 'angel hair', 'angel hair pasta', 'capellini', 'vermicelli', 'egg noodles', 'wide egg noodles', 'ramen', 'ramen noodles', 'instant noodles', 'rice noodles', 'rice vermicelli', 'udon', 'udon noodles', 'soba', 'soba noodles', 'glass noodles', 'cellophane noodles', 'bean thread noodles', 'lo mein noodles', 'chow mein noodles', 'rice sticks', 'rotini', 'fusilli', 'farfalle', 'bow tie pasta', 'rigatoni', 'ziti', 'orzo', 'cavatappi', 'ditalini', 'shell pasta', 'pasta shells', 'medium shells', 'small shells', 'lasagna', 'lasagna noodles', 'lasagne', 'bucatini', 'pappardelle', 'tagliatelle', 'orecchiette', 'tortellini', 'ravioli', 'manicotti', 'cannelloni', 'somen', 'shirataki noodles', 'whole wheat pasta', 'gluten free pasta'], 'deli': ['meat', 'meats', 'sandwich meat', 'sandwich meats', 'deli meat', 'deli meats', 'lunch meat', 'lunch meats', 'luncheon meat', 'cold cuts', 'ham', 'cooked ham', 'salami', 'italian salami', 'genoa salami', 'hard salami', 'pepperoni', 'turkey pepperoni', 'bologna', 'pastrami', 'mortadella', 'prosciutto', 'capicola', 'coppa', 'soppressata', 'corned beef', 'roast beef', 'cooked roast beef', 'deli rotisserie chicken', 'pre cut italian salami slice', 'deli turkey', 'sliced turkey', 'sliced deli turkey', 'deli sliced turkey', 'sandwich turkey', 'lunch turkey', 'deli chicken', 'sliced chicken', 'sliced deli chicken', 'deli sliced chicken', 'sandwich chicken', 'lunch chicken', 'deli ham', 'sliced ham', 'sliced deli ham', 'deli sliced ham', 'sandwich ham', 'lunch ham', 'deli roast beef', 'sliced roast beef', 'sliced deli roast beef', 'deli sliced roast beef', 'sandwich roast beef', 'lunch roast beef', 'deli corned beef', 'sliced corned beef', 'sliced deli corned beef', 'deli sliced corned beef', 'sandwich corned beef', 'lunch corned beef', 'deli salami', 'sliced salami', 'sliced deli salami', 'deli sliced salami', 'sandwich salami', 'lunch salami', 'deli bologna', 'sliced bologna', 'sliced deli bologna', 'deli sliced bologna', 'sandwich bologna', 'lunch bologna', 'deli pastrami', 'sliced pastrami', 'sliced deli pastrami', 'deli sliced pastrami', 'sandwich pastrami', 'lunch pastrami', 'deli mortadella', 'sliced mortadella', 'sliced deli mortadella', 'deli sliced mortadella', 'sandwich mortadella', 'lunch mortadella', 'deli pepperoni', 'sliced pepperoni', 'sliced deli pepperoni', 'deli sliced pepperoni', 'sandwich pepperoni', 'lunch pepperoni']}
def text_key(v):
    v=''.join(c for c in unicodedata.normalize('NFKD',str(v).lower()) if not '\u0300'<=c<='\u036f')
    return re.sub(r'[^a-z0-9]+',' ',v).strip()
def ingredient_key(v):
    v=text_key(v)
    v=re.sub(r'\b(boneless|diced|chopped|sliced|grated|medium|small|large|fresh|dry|drained|florets)\b','',v)
    v=re.sub(r'\b(eggs|carrots|onions|mushrooms|breasts|buns|rolls)\b',lambda m:m[0][:-1],v)
    v=re.sub(r'\b(shredded|minced|crushed|peeled|cubed|finely|freshly|thinly|roughly|optional|to taste|divided|softened|melted|packed|crumbled|cooked|uncooked|skinless|deseeded)\b','',v)
    for pattern,repl in [(r'\bpotatoes\b','potato'),(r'\btomatoes\b','tomato'),(r'\bmayonnaise\b','mayo'),(r'\bgarbanzo beans?\b','chickpeas'),(r'\bscallions?\b','green onion'),(r'\bcourgettes?\b','zucchini'),(r'\baubergines?\b','eggplant'),(r'\bconfectioners sugar\b','powdered sugar')]:v=re.sub(pattern,repl,v)
    return ' '.join(v.split())
def exact_key(v):
    v=re.sub(r'\b(?:dried|frozen|thawed|finely|coarsely|ground(?= black pepper)|rinsed|deveined|seeded|lean|unsalted(?= butter)|freshly|leaves(?=$))\b','',ingredient_key(v))
    v=' '.join(v.split())
    return {'ice cube':'ice','ice cubes':'ice','cheddar cheese':'cheddar','parmesan cheese':'parmesan','mozzarella cheese':'mozzarella','parsley flakes':'parsley','tortilla chips':'tortilla chip','plain tortilla chips':'tortilla chip','black pepper':'pepper'}.get(v,v)
FAMILY_KEYS={k:{ingredient_key(v) for v in vs} for k,vs in FAMILIES.items()}
def family(v,k):
    v=ingredient_key(v)
    if k=='bread':return v in FAMILY_KEYS[k] or bool(re.fullmatch(r'(?:[a-z]+ )*bread',v)) and not re.search(r'\b(?:crumbs?|flour|mix|dough|pudding|stuffing|sauce)\b',v)
    if k=='cheese':
        v=' '.join(re.sub(r'\b(?:slices?|singles|individually wrapped|sandwich)\b','',v).split())
        return v in FAMILY_KEYS[k] or bool(re.fullmatch(r'(?:[a-z]+ )*cheese',v)) and not re.search(r'\b(?:sauce|dip|soup|spread|powder|flavor|flavored|macaroni|cake|crackers?)\b',v)
    if k=='noodle':
        v=re.sub(r'^(?:(?:dry|dried|fresh|uncooked|cooked) )+','',v)
        return not re.search(r'\b(?:sauce|soup|seasoning|flour|salad|mix|broth)\b',v) and (v in FAMILY_KEYS[k] or bool(re.search(r'\b(?:noodles?|pasta)$',v)))
    return v in FAMILY_KEYS[k] and not re.search(r'\b(?:raw|ground|broth|stock|soup|sauce)\b',v)
from functools import lru_cache
@lru_cache(maxsize=50000)
def key_matches(a,b):
    a,b=exact_key(a),exact_key(b)
    if a==b:return True
    for k,generic in [('bread',{'bread'}),('cheese',{'cheese'}),('noodle',{'pasta','noodle','noodles'}),('deli',{'deli meat','meat','meats','lunch meat','sandwich meat'})]:
        if (a in generic or b in generic) and family(a,k) and family(b,k):return True
    return False
def group_hit(g,keys):return any(key_matches(a,b) for a in g for b in keys)

def messages(items,today,slot):
    items=[i for i in items if (days(i,today) is None or days(i,today)>=0) and isinstance(i.get('qty'), (int,float)) and i['qty']>0]
    if slot=='expiration':
        due=[i for i in items if days(i,today) in (0,1,2,3)]
        if due:
            due.sort(key=lambda i:days(i,today))
            return 'My Pantry · Expiration reminder', '; '.join(f"{i['name']} — {'today' if days(i,today)==0 else str(days(i,today))+' day(s)'}" for i in due[:4]) + (f' (+{len(due)-4} more)' if len(due)>4 else '')
        return None
    keys={exact_key(i.get('name','')) for i in items}
    soon={exact_key(i.get('name','')) for i in items if days(i,today) in (0,1,2,3)}
    cats={'breakfast':{'Breakfast','Snacks','Sandwiches & Wraps','Beverages'},'lunch':{'Sandwiches & Wraps','Salads','Soups','Main Dishes'},'dinner':{'Main Dishes','Pasta','Noodles','Pizza','Soups'}}[slot]
    candidates=[]
    for r in CAT:
        groups=r['groups']
        hits=sum(group_hit(g,keys) for g in groups)
        missing=sum(not ('water' in g or group_hit(g,keys)) for g in groups)
        expiring=sum(group_hit(g,soon) for g in groups)
        if r['category'] in cats and hits:
            candidates.append(((missing==0 and not r.get('packageCheck'),-missing,expiring,hits),r,missing))
    if candidates:
        _,r,missing=max(candidates,key=lambda x:x[0])
        detail='Review quantities and cooking instructions.' if not missing else f'{missing} required ingredient group(s) not matched. Check the recipe.'
        if r.get('packageCheck'):detail+=' Check package instructions.'
        return 'My Pantry · '+slot.title()+' inspiration',r['title']+' — '+detail
    return 'My Pantry · '+slot.title()+' inspiration','Open What Can I Cook? for meal ideas or update your pantry.'
def run():
    import firebase_admin
    from firebase_admin import credentials, firestore, messaging
    firebase_admin.initialize_app(credentials.Certificate(json.loads(os.environ['FIREBASE_SERVICE_ACCOUNT'])))
    db=firestore.client(); now=dt.datetime.now(dt.timezone.utc); failures=0
    for snap in db.collection('users').where(filter=firestore.FieldFilter('reminders.enabled','==',True)).stream():
        data=snap.to_dict(); pref=data.get('reminders',{})
        try: local=now.astimezone(ZoneInfo(pref['timezone']))
        except (KeyError,ValueError):continue
        except Exception:continue
        for slot,hour in SLOTS.items():
            if local.hour!=hour:continue
            msg=messages(data.get('mealInventory',[]),local.date(),slot)
            if not msg:continue
            stamp=local.date().isoformat(); token=pref.get('token')
            if not token:continue
            @firestore.transactional
            def claim(tx):
                fresh=snap.reference.get(transaction=tx).to_dict() or {}; p=fresh.get('reminders',{})
                if not p.get('enabled') or p.get('token')!=token or p.get('timezone')!=pref.get('timezone') or fresh.get('reminderHistory',{}).get(slot)==stamp:return False
                tx.update(snap.reference,{f'reminderHistory.{slot}':stamp});return True
            try:
                if claim(db.transaction()):
                    messaging.send(messaging.Message(token=token,data={'title':msg[0],'body':msg[1]}))
            except Exception:failures+=1
    print('Scheduled run finished; failed sends:',failures)
    if failures:raise SystemExit(1)
if __name__=='__main__':run()
