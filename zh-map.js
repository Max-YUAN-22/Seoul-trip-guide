// OpenMapTiles geometry and Chinese labels are drawn separately so names without
// a Chinese translation can stay unlabeled without losing the street itself.
const OSM_ATTR='© <a href="https://openfreemap.org">OpenFreeMap</a> · <a href="https://openmaptiles.org">OpenMapTiles</a> · © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>';
const travelNames={
 '서울':'首尔','한강':'汉江','청계천':'清溪川','북한산':'北汉山','남산':'南山','여의도':'汝矣岛','남산공원':'南山公园','서울숲':'首尔林','광화문광장':'光化门广场','청계광장':'清溪广场','세종대로':'世宗大路','종로':'钟路','을지로':'乙支路','퇴계로':'退溪路','충무로':'忠武路','삼일대로':'三一大路','종각':'钟阁','율곡로':'栗谷路','사직로':'社稷路','삼청로':'三清路','인사동길':'仁寺洞街','북촌로':'北村路','명동길':'明洞街','동호로':'东湖路','마포대로':'麻浦大路','양화로':'杨花路','성수이로':'圣水二路','왕십리로':'往十里路','압구정로':'狎鸥亭路','강남대로':'江南大路','테헤란로':'德黑兰路','잠실':'蚕室','부산':'釜山','해운대':'海云台','남포동':'南浦洞','광안리':'广安里','제주':'济州','서귀포':'西归浦','인천':'仁川','수원':'水原','대구':'大邱','광주':'光州','대전':'大田','울산':'蔚山','세종':'世宗','경주':'庆州','전주':'全州','강릉':'江陵','순천':'顺天','여수':'丽水','청주':'清州','공주':'公州','진주':'晋州'
};
const anchorNames=[
 [6,37.57,126.98,'首尔'],[6,35.17,129.075,'釜山'],[6,33.50,126.53,'济州'],[6,37.46,126.70,'仁川'],[6,35.87,128.60,'大邱'],[6,36.35,127.38,'大田'],[6,35.16,126.85,'光州'],[6,37.75,128.90,'江陵'],[7,35.54,129.31,'蔚山'],[7,35.83,129.21,'庆州'],[7,35.82,127.15,'全州'],[7,37.28,127.01,'水原'],[8,36.50,127.27,'世宗'],[8,34.74,127.74,'丽水'],[8,33.25,126.56,'西归浦'],
 [10,37.531,126.928,'汉江'],[10,37.525,126.918,'汝矣岛'],[10,37.515,127.035,'江南'],[10,37.572,126.981,'钟路'],[10,37.552,126.919,'弘大'],[10,37.542,127.058,'圣水洞'],[10,37.554,126.990,'南山'],[10,37.57,127.01,'东大门'],[11,37.563,126.983,'明洞'],[11,37.582,126.984,'北村'],[11,37.536,126.994,'梨泰院'],[11,37.509,127.086,'蚕室'],[12,37.573,126.986,'仁寺洞'],[12,37.559,126.927,'延南洞'],[12,37.532,127.006,'汉南洞'],[12,37.575,126.969,'西村'],[13,37.57,126.977,'清溪川'],[14,37.5675,126.977,'世宗大路'],[14,37.5658,126.991,'乙支路'],[14,37.562,126.991,'退溪路']
];
const widthByRoad={motorway:3,trunk:2.6,primary:2.2,secondary:1.7,tertiary:1.3,minor:1,service:.7,path:.55,rail:.9,transit:.9};
const decoderURL='https://tiles.openfreemap.org/planet';
let tileTemplatePromise;
function tileTemplate(){
 if(!tileTemplatePromise)tileTemplatePromise=fetch(decoderURL).then(async r=>{
  if(!r.ok)throw Error('tile catalog');
  return (await r.json()).tiles[0];
 }).catch(e=>{tileTemplatePromise=null;throw e;});
 return tileTemplatePromise;
}
function paintTile(canvas,bytes,z){
 const ctx=canvas.getContext('2d'),tile=readKoreaTile(new Uint8Array(bytes)),ratio=canvas.width/256;
 ctx.setTransform(ratio,0,0,ratio,0,0);ctx.fillStyle='#f6f4ee';ctx.fillRect(0,0,256,256);
 const labelBoxes=[];
 function trace(feature,scale){
  ctx.beginPath();for(const ring of feature.loadGeometry()){
   if(!ring.length)continue;
   ctx.moveTo(ring[0].x*scale,ring[0].y*scale);
   for(let j=1;j<ring.length;j++)ctx.lineTo(ring[j].x*scale,ring[j].y*scale);
   if(feature.type===3)ctx.closePath();
  }
 }
 for(const name of ['landcover','landuse','park','water','waterway','building','boundary','transportation','place','water_name','transportation_name','poi']){
  const layer=tile.layers[name];if(!layer)continue;
  for(let i=0;i<layer.length;i++){
   const f=layer.feature(i),p=f.properties,scale=256/f.extent;
   if(f.type===3&&['landcover','landuse','park','water','building'].includes(name)){
    if(name==='building'&&z<14)continue;
    const green=['wood','forest','grass','park','recreation_ground','cemetery','pitch','meadow','grassland','garden'].includes(p.class);
    if((name==='landcover'||name==='landuse')&&!green)continue;
    trace(f,scale);ctx.fillStyle=name==='water'?'#add7e8':name==='building'?'#dedad3':'#d9e6c9';ctx.fill('evenodd');
   }else if(f.type===2&&['transportation','waterway','boundary'].includes(name)){
    const road=name==='transportation',rail=['rail','transit'].includes(p.class);
    trace(f,scale);ctx.lineWidth=road?(widthByRoad[p.class]||.8):.9;
    ctx.strokeStyle=name==='waterway'?'#9ccbdd':name==='boundary'?'#b6b8ad':rail?'#a39bad':['motorway','trunk','primary'].includes(p.class)?'#e7bd76':'#cfc9be';
    ctx.setLineDash(rail||name==='boundary'?[3,3]:[]);ctx.stroke();ctx.setLineDash([]);
   }else if(['place','water_name','transportation_name','poi'].includes(name)){
    if(name==='poi'&&z<15||name==='transportation_name'&&z<12)continue;
    const zh=travelNames[p.name]||p['name:zh-Hans']||p['name:zh-CN']||p['name:zh'];
    if(!zh||!/[\u3400-\u9fff]/.test(zh)||/[\uac00-\ud7af]/.test(zh)||zh.length>19)continue;
    const path=f.loadGeometry()[0];if(!path?.length)continue;
    const mid=path[Math.floor(path.length/2)],x=mid.x*scale,y=mid.y*scale;
    ctx.font=(name==='place'?'bold 13px':'11px')+' sans-serif';
    const w=ctx.measureText(zh).width/2;
    if(x-w<1||x+w>255||y<10||y>245||labelBoxes.some(([a,b,c])=>Math.abs(y-b)<14&&Math.abs(x-a)<w+c+3))continue;
    labelBoxes.push([x,y,w]);ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#fffdf8';ctx.strokeText(zh,x,y);ctx.fillStyle=name==='water_name'?'#32799a':'#566561';ctx.fillText(zh,x,y);
   }
  }
 }
 canvas.dataset.drawn='true';
}
const ChineseStreetLayer=L.GridLayer.extend({
 createTile(coords,done){
  const el=document.createElement('canvas');el.width=el.height=window.devicePixelRatio>1?512:256;
  tileTemplate().then(t=>fetch(L.Util.template(t,coords))).then(r=>{
   if(!r.ok)throw Error('tile '+r.status);return r.arrayBuffer();
  }).then(bytes=>{paintTile(el,bytes,coords.z);done(null,el);}).catch(e=>done(e,el));
  return el;
 }
});
function labelKorea(map){
 map.createPane('chineseNames').style.zIndex=430;
 map.getPane('chineseNames').style.pointerEvents='none';
 const group=L.layerGroup().addTo(map);
 function refresh(){
  group.clearLayers();const used=[];
  for(const [z,lat,lon,name] of anchorNames){
   if(map.getZoom()<z||!map.getBounds().contains([lat,lon]))continue;
   const xy=map.latLngToContainerPoint([lat,lon]);
   if(used.some(v=>Math.abs(v.x-xy.x)<55&&Math.abs(v.y-xy.y)<22))continue;
   used.push(xy);L.marker([lat,lon],{pane:'chineseNames',interactive:false,keyboard:false,icon:L.divIcon({className:'zh-anchor',html:name,iconSize:[72,18],iconAnchor:[36,9]})}).addTo(group);
  }
 }
 map.on('moveend zoomend',refresh);refresh();
}
