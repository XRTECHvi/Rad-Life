// Independently worded inventory derived from ARRT Radiography §4.2.2.
// Only projection links present in the game are mapped; listed items never award practice credit.
(() => {
  const groups = ['Chest and thorax','Upper extremity','Lower extremity','Head','Spine and pelvis','Abdomen','Fluoroscopy','Mobile C-arm','Mobile X-ray','Pediatric','Geriatric'];
  const rows = [
    [0,'M','Routine chest',['Chest PA','Chest lateral']],
    [0,'M','AP chest in a wheelchair or on a stretcher',['Chest AP wheelchair']],
    [0,'M','Rib series'],
    [0,'E','Chest in lateral decubitus'],
    [0,'E','Sternum'],
    [0,'E','Soft-tissue neck / upper airway'],
    [0,'E','Sternoclavicular joints'],
    [1,'M','Finger or thumb'],
    [1,'M','Hand series',['Hand PA','Hand oblique','Hand lateral']],
    [1,'M','Wrist series',['Wrist PA','Wrist oblique','Wrist lateral']],
    [1,'M','Forearm'],
    [1,'M','Elbow'],
    [1,'M','Humerus'],
    [1,'M','Shoulder'],
    [1,'M','Clavicle'],
    [1,'M','Shoulder or humerus trauma'],
    [1,'M','Other upper-limb trauma'],
    [1,'E','Scapula'],
    [1,'E','Acromioclavicular joints'],
    [2,'M','Foot'],
    [2,'M','Ankle'],
    [2,'M','Knee'],
    [2,'M','Tibia and fibula'],
    [2,'M','Femur'],
    [2,'M','Lower-limb trauma'],
    [2,'E','Toes'],
    [2,'E','Patella'],
    [2,'E','Calcaneus'],
    [3,'E','Skull series',['Skull PA','Skull lateral']],
    [3,'E','Facial bones',['Skull Waters']],
    [3,'E','Mandible'],
    [3,'E','Temporomandibular joints'],
    [3,'E','Nasal bones'],
    [3,'E','Orbits'],
    [3,'E','Paranasal sinuses'],
    [4,'M','Cervical spine'],
    [4,'M','Thoracic spine'],
    [4,'M','Lumbar spine'],
    [4,'M','Recumbent cross-table lateral spine'],
    [4,'M','Pelvis'],
    [4,'M','Hip'],
    [4,'M','Recumbent cross-table lateral hip'],
    [4,'E','Sacrum or coccyx'],
    [4,'E','Scoliosis series'],
    [4,'E','Sacroiliac joints'],
    [5,'M','Supine abdomen',['Abdomen AP supine']],
    [5,'M','Upright abdomen',['Abdomen AP upright']],
    [5,'E','Abdominal decubitus'],
    [5,'E','Intravenous urography'],
    [6,'E','Upper GI series'],
    [6,'E','Contrast enema'],
    [6,'E','Small-bowel series'],
    [6,'E','Esophagus study (not swallowing dysfunction)'],
    [6,'E','Cystography or cystourethrography'],
    [6,'E','ERCP'],
    [6,'E','Myelography'],
    [6,'E','Arthrography'],
    [6,'E','Hysterosalpingography'],
    [7,'M','Multi-view mobile C-arm'],
    [7,'M','Surgical C-arm near a sterile field'],
    [8,'M','Mobile chest',['Mobile chest AP at bedside']],
    [8,'M','Mobile abdomen'],
    [8,'M','Mobile extremity'],
    [9,'M','Routine pediatric chest'],
    [9,'E','Pediatric upper or lower extremity'],
    [9,'E','Pediatric abdomen'],
    [9,'E','Pediatric mobile imaging'],
    [10,'M','Routine geriatric chest'],
    [10,'M','Geriatric upper or lower extremity'],
    [10,'E','Geriatric hip or spine'],
  ];
  const newer=rows.filter(x=>x[2]!=='Intravenous urography').map(([g,s,n,drills])=>{
    if(n==='Clavicle')g=0;
    if(n==='Routine pediatric chest')s='E';
    if(n==='Recumbent cross-table lateral spine')s='E';
    if(n==='Geriatric hip or spine')s='M';
    if(n==='Myelography')n='Myelography, lumbar puncture or epidural';
    if(n==='Arthrography')n='Arthrography, joint injection or aspiration';
    return [g,s,n,drills];
  }).concat([[4,'E','Thoracolumbar spine'],[5,'E','Enteric tube imaging (NG or OG)']]);
  function normalize(items){
    return items.slice().sort((a,b)=>a[0]-b[0]).map(([group,status,name,drills=[]])=>({
      group:groups[group],status:status==='M'?'mandatory':'elective',name,drills
    }));
  }
  window.radStudentCatalog={groups,editions:{2022:normalize(rows),2027:normalize(newer)}};
})();
