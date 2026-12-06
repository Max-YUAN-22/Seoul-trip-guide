const colors={景点:'#057065',购物:'#a34b20',交通:'#295b9f',街区:'#78448a'};
const rideNotes=[
 ['明洞站 · 4号线','光化门站 · 5号线'],
 ['景福宫站 · 3号线','景福宫站出站向西村步行','安国站 · 3号线','安国站或钟路三街站步行','光化门站 · 5号线'],
 ['弘大入口站 · 2号线／机场铁路，3号出口','弘大入口站 · 2号线，商业街方向'],
 ['圣水站 · 2号线','东大门历史文化公园站 · 2/4/5号线'],
 ['钟路五街站 · 1号线','忠武路或东大入口站转南山循环巴士，末段步行','光化门站 · 5号线'],
 ['会贤站 · 4号线','首尔站 · 1/4号线换机场铁路']
];
const legs=[
 ['晚到先回酒店。','从明洞向北步行到清溪川，或留到周二。'],
 ['从景福宫站开始。','从宫殿西侧往西村和通仁市场。','西村到北村步行较远，冷天可返回景福宫站坐3号线到安国。','从北村沿安国站方向南下到仁寺洞。','从仁寺洞向西走到光化门广场。'],
 ['弘大入口站3号出口往延南洞。','沿林荫道回到弘大入口站，再走向商业街。'],
 ['乙支路三街出发可搭2号线到圣水。','圣水站乘2号线至东大门历史文化公园，跟随 DDP 标识。'],
 ['钟路五街站进市场。','从市场到南山有爬升，搭地铁或巴士至循环巴士站再上山。','乘循环巴士下山，再换公共交通到光化门。'],
 ['早班机直接前往机场，市场仅适合较晚航班。','会贤搭4号线一站到首尔站，再依航站楼选择机场铁路。']
];
const tripTypes=[['购物','景点'],['景点','购物','景点','购物','景点'],['景点','购物'],['购物','景点'],['购物','景点','景点'],['购物','交通']];
const points=[];
function add(region,type,name,ko,lat,lon,access,tip,fee='',timing=''){
 const p={id:points.length,region,type,name,ko,lat:Number(lat),lon:Number(lon),access,tip,fee,timing,visits:[]};points.push(p);return p;
}
days.forEach((day,d)=>day[3].forEach((p,i)=>{
 let point=points.find(s=>s.ko===p[1]&&s.lat===p[2]);
 if(!point)point=add('首尔',tripTypes[d][i],p[0],p[1],p[2],p[3],rideNotes[d][i],p[6],p[5],p[4]);
 point.visits.push({d,i,name:p[0],tip:p[6],time:p[4]});
}));
places.forEach(row=>add(...row, row[1]==='购物'?'街区可自由逛，消费自选':'票价与开放安排见目的地'));
stations.forEach(([region,name,ko,lat,lon,line,tip])=>add(region,'交通',name,ko,lat,lon,'线路 '+line,tip,'乘车按行程计费'));
const neighbourhoods=[
 ['景福宫与光化门','광화문광장',37.5738,126.9768,'光化门站 · 5号线','宫殿、市集与广场','gyeongbokgung-and-gwanghwamun'],
 ['北村与三清洞','북촌한옥마을',37.5826,126.9830,'安国站 · 3号线','韩屋步行与工艺小店','bukchon-and-samcheong-dong'],
 ['明洞','명동거리',37.5625,126.9854,'明洞站 · 4号线','美妆补货与街头小吃','myeongdong'],
 ['弘大与延南洞','홍대입구역',37.5572,126.9245,'弘大入口站 · 2号线／AREX','服饰、唱片店与咖啡馆','hongdae-and-yeonnam-dong'],
 ['东大门','동대문디자인플라자',37.5665,127.0090,'东大门历史文化公园站 · 2/4/5号线','布料市场、设计与夜景','dongdaemun'],
 ['江南与新沙洞','신사역',37.5162,127.0200,'新沙站 · 3号线／新盆唐线','林荫道与设计品牌','gangnam-and-sinsa'],
 ['梨泰院与汉南洞','이태원역',37.5345,126.9946,'梨泰院站 · 6号线','独立商店、展馆与餐馆','itaewon-and-hannam-dong']
];
neighbourhoods.forEach(([name,ko,lat,lon,access,theme,slug])=>{
 const p=add('首尔','街区',name,ko,lat,lon,access,theme+'。标记设在进入街区的地标或车站，可打开 Roam Seoul 的繁中街区指南继续选店。','街区步行免费');
 p.roam='https://roamseoul.com/zh-hant/neighbourhoods/'+slug+'/';
});
const $=id=>document.getElementById(id);
const region=$('region'),day=$('day'),query=$('query');
region.add(new Option('全国总览','全国'));Object.keys(regionalGuides).forEach(r=>region.add(new Option(r,r)));region.value='首尔';
days.forEach(([date,title],i)=>day.add(new Option('12/'+date+' · '+title,i)));
let category='全部',selected=null,visible=[],saved;
try{saved=new Set(JSON.parse(localStorage.getItem('korea-atlas-saved')||'[]'));}catch{saved=new Set();}
const stable=p=>[p.region,p.type,p.ko].join('|');
const escapeHtml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const external=(url,label)=>'<a class="action" target="_blank" rel="noopener" href="'+escapeHtml(url)+'">'+escapeHtml(label)+'</a>';
const naver=p=>'https://map.naver.com/p/search/'+encodeURIComponent(p.ko);
const directions=p=>'https://map.kakao.com/link/to/'+encodeURIComponent(p.ko)+','+p.lat+','+p.lon;
const activeVisit=p=>p.visits.find(v=>day.value!==''&&v.d===Number(day.value));
const title=p=>activeVisit(p)?.name||p.name;
const base='https://english.visitkorea.or.kr/svc/contents/contentsView.do?vcontsId=1591546';
const map=L.map('atlasMap',{scrollWheelZoom:false,zoomSnap:.25,maxZoom:19,minZoom:5}).setView([37.568,126.985],13);
map.createPane('land').style.zIndex=180;
L.geoJSON(coastline,{pane:'land',interactive:false,style:{color:'#a4bdb4',weight:1,fillColor:'#eef0db',fillOpacity:1}}).addTo(map);
map.createPane('localStreets').style.zIndex=185;
const offlineRoads=L.geoJSON(seoulStreets,{pane:'localStreets',renderer:L.canvas({pane:'localStreets'}),interactive:false,style:f=>{
 const t=f.properties.t;return {weight:t==='transportation'?1.2:0,color:'#c3ac87',fillColor:t==='water'?'#aad4e6':'#d9e6c9',fillOpacity:t==='transportation'?0:1};
}});
function updateOffline(){if(map.getZoom()>=9&&map.getBounds().intersects([[37.40,126.70],[37.72,127.20]]))offlineRoads.addTo(map);else offlineRoads.remove();}
map.on('moveend',updateOffline);updateOffline();
const tiles=new ChineseStreetLayer({maxNativeZoom:14,maxZoom:19,attribution:OSM_ATTR,updateWhenIdle:true,keepBuffer:1}).addTo(map);
tiles.on('tileerror',()=>$('tilehint').hidden=false);tiles.on('tileload',()=>$('tilehint').hidden=true);
labelKorea(map);
L.control.scale({imperial:false}).addTo(map);
const markers=L.layerGroup().addTo(map),routes=L.layerGroup().addTo(map);
function fit(){
 const bounds=L.latLngBounds(visible.map(p=>[p.lat,p.lon]));
 if(bounds.isValid())map.fitBounds(bounds,{padding:[42,42],maxZoom:visible.length===1?15:14,animate:false});
}
function drawPins(){
 markers.clearLayers();const groups=[];const named=[];
 for(const p of visible){
  const xy=map.latLngToLayerPoint([p.lat,p.lon]);
  const bucket=groups.find(g=>g.xy.distanceTo(xy)<38&&map.getZoom()<16);
  if(bucket)bucket.items.push(p);else groups.push({xy,items:[p]});
 }
 for(const g of groups){
  const p=g.items[0],group=g.items.length>1,visit=activeVisit(p);
  const symbol=visit?String(visit.i+1):({景点:'景',购物:'购',交通:'站',街区:'区'})[p.type];
  const html=group?'<div class="cluster">'+g.items.length+'</div>':'<div class="dot" style="--pin:'+colors[p.type]+'"><i>'+symbol+'</i></div>';
  const name=group?g.items.map(title).join('、'):title(p);
  const m=L.marker([p.lat,p.lon],{icon:L.divIcon({html,className:'poi-icon',iconSize:group?[37,37]:[30,30],iconAnchor:group?[18,18]:[15,21]}),title:name,alt:name}).addTo(markers);
  const shortName=title(p).split(' · ')[0];
  const pixel=map.latLngToContainerPoint([p.lat,p.lon]), labelWidth=Math.min(170,shortName.length*14+12);
  const show=!named.some(n=>Math.abs(pixel.y-n.y)<29&&Math.abs(pixel.x-n.x)<(labelWidth+n.w)/2+8);
  if(show)named.push({x:pixel.x,y:pixel.y,w:labelWidth});
  m.bindTooltip(escapeHtml(shortName+(group?'等':'')),{direction:'top',offset:[0,-13],permanent:show});
  m.on('click',()=>{if(group){map.fitBounds(L.latLngBounds(g.items.map(v=>[v.lat,v.lon])),{padding:[60,60],maxZoom:17});}else focusPoint(p,false);});
 }
}
map.on('zoomend',drawPins);
function toggleSave(p){
 const key=stable(p);saved.has(key)?saved.delete(key):saved.add(key);
 try{localStorage.setItem('korea-atlas-saved',JSON.stringify([...saved]));}catch{}
 if(category==='已收藏'){render();return;}
 details(p);
}
function details(p){
 if(!p){
  const r=region.value;
  $('detail').innerHTML='<div class="detailbox"><h3>'+escapeHtml(r)+' · 旅行资料</h3><p>点地点标记或右侧列表，查看交通、游览建议与导航。地图上的数字圆点表示附近有多个地点，点击即可放大。</p><div>'+external(regionalGuides[r]||base,'官方地区地图与指南')+'</div></div>';return;
 }
 const v=activeVisit(p);
 $('detail').innerHTML='<article class="detailbox"><div class="meta">'+escapeHtml(p.region+'　/　'+p.type)+'</div><h3>'+escapeHtml(title(p))+'</h3><div class="meta">'+escapeHtml(p.ko)+'</div><b>'+escapeHtml(p.access)+'</b><p>'+escapeHtml(v?.tip||p.tip)+'</p><div class="meta">'+escapeHtml([v?.time||p.timing,p.fee].filter(Boolean).join('　·　'))+'</div>'+(v?'<p><b>怎么衔接　</b>'+escapeHtml(legs[v.d][v.i])+'</p>':'')+'<div class="maplinks">'+external(naver(p),'NAVER 地图')+external(directions(p),'Kakao 去这里')+(p.roam?external(p.roam,'Roam Seoul 街区指南'):'')+'<button class="action" id="save">'+(saved.has(stable(p))?'取消收藏':'收藏地点')+'</button></div></article>';
 $('save').onclick=()=>toggleSave(p);
}
function focusPoint(p,pan){
 selected=p;details(p);
 document.querySelectorAll('.row').forEach(el=>el.classList.toggle('selected',Number(el.dataset.id)===p.id));
 if(pan)map.setView([p.lat,p.lon],Math.max(map.getZoom(),15),{animate:false});
 const tip=activeVisit(p)?.tip||p.tip;
 const pop=L.popup({maxWidth:250,autoPanPadding:[20,30]}).setLatLng([p.lat,p.lon]).setContent('<strong>'+escapeHtml(title(p))+'</strong><div>'+escapeHtml(p.access)+'</div><p>'+escapeHtml(tip)+'</p><div class="maplinks">'+external(directions(p),'导航')+'<a href="#detail">地点详情</a></div>');
 pop.openOn(map);
}
function render(){
 map.closePopup();selected=null;const date=day.value,term=query.value.trim().toLowerCase();
 visible=points.filter(p=>(region.value==='全国'||p.region===region.value)&&(date===''||activeVisit(p))&&(category==='全部'||category===p.type||(category==='已收藏'&&saved.has(stable(p))))&&(!term||[p.region,p.type,p.ko,p.name,p.access,p.tip,...p.visits.map(x=>x.name)].join(' ').toLowerCase().includes(term)));
 if(date!=='')visible.sort((a,b)=>activeVisit(a).i-activeVisit(b).i);
 $('listTitle').textContent=date!==''?days[Number(date)][1]:region.value+'地点';
 $('matches').textContent=visible.length+' 个地点';
 $('daynote').textContent=date!==''?days[Number(date)][2]:'';
 $('results').replaceChildren();
 visible.forEach(p=>{
  const b=document.createElement('button');b.className='row';b.dataset.id=p.id;b.style.setProperty('--pin',colors[p.type]);
  const v=activeVisit(p);
  b.innerHTML='<strong><em>'+escapeHtml(v?'第 '+(v.i+1)+' 站':p.type)+'</em>'+escapeHtml(title(p))+'</strong><span>'+escapeHtml(p.region+' · '+p.access)+'</span>';
  b.onclick=()=>focusPoint(p,true);$('results').append(b);
 });
 if(!visible.length)$('results').innerHTML='<p>没有符合条件的地点。可清除搜索、切换地区或查看全部分类。</p>';
 for(const b of $('cats').children)b.setAttribute('aria-pressed',b.textContent===category);
 routes.clearLayers();if(date!==''&&category==='全部'&&!term&&visible.length>1)L.polyline(visible.map(p=>[p.lat,p.lon]),{color:'#206253',weight:3,dashArray:'5 8',interactive:false}).addTo(routes);
 if(date!==''&&visible.length>1)$('daynote').textContent+=' 虚线表示游览顺序。';
 fit();drawPins();details(null);
}
for(const label of ['全部','景点','购物','交通','街区','已收藏']){
 const b=document.createElement('button');b.textContent=label;b.onclick=()=>{category=label;render();};$('cats').append(b);
}
region.onchange=()=>{day.value='';render();};
day.onchange=()=>{if(day.value!==''){region.value='首尔';category='全部';query.value='';}render();};
query.oninput=render;$('reset').onclick=fit;
const metro=L.map('metroMap',{crs:L.CRS.Simple,zoomSnap:.1,minZoom:-5,maxZoom:1,scrollWheelZoom:false,attributionControl:false});
const imageBounds=[[0,0],[2569,2655]];
L.imageOverlay('metro-zh.webp',imageBounds,{alt:'首尔都市圈中文地铁线路图，首尔市政府'}).addTo(metro);
const fitMetro=()=>metro.fitBounds(imageBounds,{animate:false});
$('railFit').onclick=fitMetro;
function expand(id,target,reset,label){
 const button=$(id),frame=target.getContainer().parentElement;
 function toggle(){
  const open=frame.classList.toggle('full');button.textContent=open?'收起':label;
  document.body.style.overflow=open?'hidden':'';
  target.invalidateSize();if(reset)reset();
 }
 button.onclick=toggle;document.addEventListener('keydown',e=>{if(e.key==='Escape'&&frame.classList.contains('full'))toggle();});
}
expand('expand',map,null,'展开地图');expand('railExpand',metro,fitMetro,'展开线网');
const railRoutes=[
 ['2号线','#16824b','弘大入口 · 市厅 · 乙支路三街 · 东大门历史文化公园 · 圣水 · 三成','逛街最常用。弘大到乙支路、乙支路到圣水均可坐同一条线。环线注意列车行驶方向。'],
 ['3号线','#c3671a','景福宫 · 安国 · 钟路三街 · 乙支路三街 · 忠武路 · 高速巴士客运站','串联宫殿、韩屋和地下购物街。在乙支路三街换2号线，在忠武路换4号线。'],
 ['4号线','#2184ae','东大门历史文化公园 · 忠武路 · 明洞 · 会贤 · 首尔站','住明洞去南大门或首尔站方便。在首尔站去机场时按机场铁路标识换乘。'],
 ['机场铁路','#087daf','仁川机场 T2 · T1 · 金浦机场 · 弘大入口 · 孔德 · 首尔站','以上为普通车沿途选站。直达列车不停弘大、金浦和孔德，买票前对照终点。']
];
function showLine(i){
 const [name,color,path,tip]=railRoutes[i];
 $('lineinfo').innerHTML='<div class="routeband" style="--pin:'+color+'"><b>'+path+'</b><p>'+tip+'</p></div>';
 [...$('lines').children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
}
railRoutes.forEach(([name],i)=>{const b=document.createElement('button');b.textContent=name;b.onclick=()=>showLine(i);$('lines').append(b);});
$('loadRoam').onclick=()=>{
 const frame=$('roamframe');
 if(frame.firstChild){frame.replaceChildren();$('loadRoam').textContent='载入互动地图';return;}
 const f=document.createElement('iframe');f.title='Roam Seoul 繁体中文互动地图';f.src='https://roamseoul.com/zh-hant/map/';f.referrerPolicy='strict-origin-when-cross-origin';f.allowFullscreen=true;frame.append(f);$('loadRoam').textContent='收起原站地图';
};
render();fitMetro();showLine(0);
$('roamQuick').onclick=()=>{if(!$('roamframe').firstChild)$('loadRoam').click();$('roam').scrollIntoView();};
