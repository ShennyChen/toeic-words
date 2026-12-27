// Group sync through Firebase Realtime Database. Each person signs in anonymously and writes only rooms/<code>/<own id>.
// Custom words live in words/<code>/<word>: everyone in the group reads and adds, only the author edits or deletes.
import config from './config.js';
const V='https://www.gstatic.com/firebasejs/10.12.2/';
export async function start(){
  const [a,u,d]=await Promise.all(['app','auth','database'].map(n=>import(V+`firebase-${n}.js`)));
  const app=a.initializeApp(config),auth=u.getAuth(app);
  await auth.authStateReady();
  const user=auth.currentUser||(await u.signInAnonymously(auth)).user,db=d.getDatabase(app);
  const me=r=>d.ref(db,`rooms/${r}/${user.uid}`);
  return {id:user.uid,open:(r,cb,err)=>d.onValue(d.ref(db,`rooms/${r}`),s=>cb(s.val()),err),put:(r,v)=>d.set(me(r),v),leave:r=>d.remove(me(r)),
    openWords:(r,cb)=>d.onValue(d.ref(db,`words/${r}`),s=>cb(s.val()),()=>{}),
    addWord:(r,k,v)=>d.set(d.ref(db,`words/${r}/${k}`),{...v,by:user.uid}),delWord:(r,k)=>d.remove(d.ref(db,`words/${r}/${k}`))};
}
