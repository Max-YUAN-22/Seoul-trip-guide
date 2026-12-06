const byId=id=>document.getElementById(id);
const navermap=term=>'https://map.naver.com/p/search/'+encodeURIComponent(term);
byId('hotels').innerHTML=hotelAreas.map(([name,query,ko,label,desc])=>'<article class="hotel"><span class="tag">'+label+'</span><h3>'+name+'</h3><p>'+desc+'</p><a href="https://www.booking.com/searchresults.html?ss='+encodeURIComponent(query)+'&amp;checkin=2026-12-18&amp;checkout=2026-12-23&amp;group_adults=2&amp;no_rooms=1&amp;group_children=0" target="_blank" rel="noopener">查指定日期房价</a> · <a href="'+navermap(ko)+'" target="_blank" rel="noopener">看位置</a></article>').join('');
const cost=amount=>'₩'+Math.round(amount).toLocaleString('en-US');
function calculate(){
 const n=Math.min(12,Math.max(1,Math.floor(Number(byId('people').value)||1)));
 const money=id=>Math.max(0,Number(byId(id).value)||0);
 const total=money('room')+n*(6*money('food')+money('transit')+3000);
 byId('total').textContent='全团 '+cost(total)+' · 人均 '+cost(total/n);
}
['people','room','food','transit'].forEach(id=>byId(id).addEventListener('input',calculate));
calculate();
