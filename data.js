// Shared data layer for the Cutting/Spreading dashboard.
// With FIREBASE_CONFIG set: Firestore document spreading/current syncs all devices live.
// Without it: localStorage + BroadcastChannel syncs tabs/windows on the same browser.
(function () {
  const KEY = 'bgl-spreading-v2';
  const sample = () => ([
    { name: 'Table 01', operator: 'Operator 01', opId: '', target: 8000, hours: [705,655,575,715,365,640,725,380,330,0].map((y,i)=>({yard:y, loss:[0,0,0,0,28,0,0,18,0,0][i], reason:['','','','','Machine Breakdown','','','Power Failure','',''][i]})) },
    { name: 'Table 02', operator: 'Operator 02', opId: '', target: 8000, hours: [745,665,610,750,395,675,760,410,470,0].map((y,i)=>({yard:y, loss:[0,0,0,0,40,0,0,12,0,0][i], reason:['','','','','No Fabric','','','No Permission','',''][i]})) },
  ]);
  let db = null, docRef = null, bc = null;
  try { bc = new BroadcastChannel('bgl-spreading'); } catch (e) { bc = null; }
  function localLoad() {
    try { return JSON.parse(localStorage.getItem(KEY) || 'null') || sample(); }
    catch (e) { return sample(); }
  }
  window.SpreadingData = {
    sample,
    mode: 'local',
    init(onData) {
      if (window.FIREBASE_CONFIG && window.firebase) {
        try {
          firebase.initializeApp(window.FIREBASE_CONFIG);
          db = firebase.firestore();
          docRef = db.collection('spreading').doc('current');
          this.mode = 'firebase';
          docRef.onSnapshot(snap => {
            const d = snap.data();
            onData(d && d.tables ? d.tables : localLoad());
          }, () => onData(localLoad()));
          return;
        } catch (e) { /* fall through to local mode */ }
      }
      onData(localLoad());
      window.addEventListener('storage', e => { if (e.key === KEY) onData(localLoad()); });
      if (bc) bc.onmessage = () => onData(localLoad());
    },
    save(tables) {
      try { localStorage.setItem(KEY, JSON.stringify(tables)); } catch (e) {}
      if (bc) bc.postMessage('updated');
      if (docRef) docRef.set({ tables, updatedAt: Date.now() }).catch(() => {});
    }
  };
})();
