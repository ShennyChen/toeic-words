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
  const ex=r=>d.ref(db,`exams/${r}/${user.uid}`);
  return {id:user.uid,open:(r,cb,err)=>d.onValue(d.ref(db,`rooms/${r}`),s=>cb(s.val()),err),put:(r,v)=>d.set(me(r),v),leave:r=>Promise.all([d.remove(me(r)),d.remove(ex(r))]),
    openExams:(r,cb)=>d.onValue(d.ref(db,`exams/${r}`),s=>cb(s.val()),()=>{}),putExams:(r,v)=>d.set(ex(r),v),
    openWords:(r,cb)=>d.onValue(d.ref(db,`words/${r}`),s=>cb(s.val()),()=>{}),
    addWord:(r,k,v)=>d.set(d.ref(db,`words/${r}/${k}`),{...v,by:user.uid}),delWord:(r,k)=>d.remove(d.ref(db,`words/${r}/${k}`))};
}
