"""Scheduled sender. Never log user data or tokens."""
import json, os, datetime as dt
from pathlib import Path
from zoneinfo import ZoneInfo
CAT=json.loads((Path(__file__).resolve().parents[1]/'meal-catalog.json').read_text())
SLOTS={'breakfast':8,'lunch':10,'dinner':12,'expiration':9}
def days(item,today):
    try:return (dt.date.fromisoformat(item['date'])-today).days
    except (ValueError,KeyError,TypeError):return None
def messages(items,today,slot):
    items=[i for i in items if days(i,today) is None or days(i,today)>=0]
    if slot=='expiration':
        due=[i for i in items if days(i,today) in (0,1,2,3)]
        if due:
            due.sort(key=lambda i:days(i,today))
            return 'My Pantry · Expiration reminder', '; '.join(f"{i['name']} — {'today' if days(i,today)==0 else str(days(i,today))+' day(s)'}" for i in due[:4]) + (f' (+{len(due)-4} more)' if len(due)>4 else '')
        return None
    keys={i.get('key') for i in items if i.get('key')}
    soon={i.get('key') for i in items if days(i,today) in (0,1,2,3)}
    cats={'breakfast':{'Snacks','Sandwiches & Wraps','Beverages'},'lunch':{'Sandwiches & Wraps','Salads','Soups','Main Dishes'},'dinner':{'Main Dishes','Pasta','Noodles','Pizza','Soups'}}[slot]
    candidates=[]
    for r in CAT:
        main=set(r['main']); hits=main&keys
        if r['category'] in cats and hits:
            candidates.append(((len(hits&soon),len(hits)/max(1,len(main)),len(hits)),r))
    if candidates:
        r=max(candidates,key=lambda x:x[0])[1]
        return 'My Pantry · '+slot.title()+' inspiration',r['title']+' uses ingredients in your pantry. Check the recipe for anything else you need.'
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
