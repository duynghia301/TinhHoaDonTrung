const products=['Trứng gà ta','Trứng gà đỏ','Trứng cút','Trứng vịt','Trứng vịt lộn'];
const defaults=[3000,2800,800,3500,5000];
const money=n=>new Intl.NumberFormat('vi-VN').format(n)+' đ';
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}};
let prices=read('egg_prices',defaults), costs=read('egg_costs',products.map(()=>0)), entries=[], nextEntryId=1, qr=localStorage.getItem('egg_qr')||'', sales=read('egg_sales',[]);
let shop=read('egg_shop',{name:'',phone:''});
const entriesBox=document.getElementById('entries'),priceBox=document.getElementById('prices'),buttonBox=document.getElementById('productButtons');
function saveShop(){shop={name:document.getElementById('companyName').value.trim(),phone:document.getElementById('companyPhone').value.trim()};localStorage.setItem('egg_shop',JSON.stringify(shop));update()}
function renderInputs(){buttonBox.innerHTML='';priceBox.innerHTML='';products.forEach((name,i)=>{
 const b=document.createElement('button');b.type='button';b.className='product-btn';b.textContent='＋ '+name;b.addEventListener('click',()=>addEntry(i));buttonBox.appendChild(b);
 const p=document.createElement('div');p.className='price-card';p.innerHTML=`<h3>${name}</h3><div class="field"><label for="price${i}">Giá bán / quả (đồng)</label><input id="price${i}" type="number" min="0" step="100" inputmode="numeric" value="${prices[i]}"></div><div class="field"><label for="cost${i}">Giá nhập / quả (đồng)</label><input id="cost${i}" type="number" min="0" step="100" inputmode="numeric" value="${costs[i]||0}"></div>`;priceBox.appendChild(p);
 document.getElementById('price'+i).addEventListener('input',e=>{prices[i]=Math.max(0,Number(e.target.value)||0);localStorage.setItem('egg_prices',JSON.stringify(prices));renderEntries();update()});
 document.getElementById('cost'+i).addEventListener('input',e=>{costs[i]=Math.max(0,Number(e.target.value)||0);localStorage.setItem('egg_costs',JSON.stringify(costs))});
});renderEntries();update()}
function addEntry(i){const entry={id:nextEntryId++,productIndex:i,qty:0};entries.push(entry);renderEntries();const input=document.getElementById('entryQty'+entry.id);input.focus({preventScroll:true});}
function renderEntries(){entriesBox.innerHTML='';if(!entries.length){entriesBox.innerHTML='<div class="empty-entry">Chưa có loại trứng nào. Hãy chọn loại trứng ở phần bên dưới.</div>';return;}entries.forEach(entry=>{const name=products[entry.productIndex],row=document.createElement('div');row.className='entry';row.innerHTML=`<div><div class="entry-name">${name}</div><small>Đơn giá: ${money(prices[entry.productIndex])}</small></div><div><label class="hint" for="entryQty${entry.id}">Số lượng</label><input id="entryQty${entry.id}" type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" placeholder="0" value="${entry.qty||''}"></div><button type="button" class="entry-remove entry-delete" aria-label="Xóa dòng ${name}">✕</button>`;entriesBox.appendChild(row);row.querySelector('input').addEventListener('input',e=>{const clean=e.target.value.replace(/[^0-9]/g,'');if(e.target.value!==clean)e.target.value=clean;entry.qty=clean===''?0:Number(clean);update()});row.querySelector('button').addEventListener('click',()=>{entries=entries.filter(x=>x.id!==entry.id);renderEntries();update()});});}
function update(){let total=0,rows='';entries.forEach(entry=>{const name=products[entry.productIndex],qty=entry.qty,price=prices[entry.productIndex],sub=qty*price;total+=sub;if(qty>0)rows+=`<tr><td>${name}</td><td>${qty}</td><td>${money(price)}</td><td>${money(sub)}</td></tr>`});document.getElementById('total').textContent=money(total);document.getElementById('outTotal').textContent=money(total);document.getElementById('outRows').innerHTML=rows||'<tr><td colspan="4" style="text-align:center">Chưa có sản phẩm</td></tr>';document.getElementById('outCustomer').textContent=document.getElementById('customer').value.trim()||'Khách lẻ';document.getElementById('outCompany').textContent=shop.name||'CỬA HÀNG BÁN TRỨNG';document.getElementById('outPhone').textContent=shop.phone?'Điện thoại: '+shop.phone:'';}
function getCurrentSale(){const lines=entries.filter(e=>e.qty>0).map(e=>({product:products[e.productIndex],qty:e.qty,price:prices[e.productIndex],cost:costs[e.productIndex]||0,amount:e.qty*prices[e.productIndex],capital:e.qty*(costs[e.productIndex]||0)}));return {id:Date.now(),date:new Date().toISOString(),customer:document.getElementById('customer').value.trim()||'Khách lẻ',lines,revenue:lines.reduce((a,x)=>a+x.amount,0),capital:lines.reduce((a,x)=>a+x.capital,0),profit:lines.reduce((a,x)=>a+x.amount-x.capital,0)}}
function saleSignature(s){return JSON.stringify({customer:s.customer,lines:s.lines.map(x=>({product:x.product,qty:x.qty,price:x.price}))})}
function recordSale(){const sale=getCurrentSale();if(!sale.lines.length){alert('Vui lòng nhập số lượng trước khi lưu hóa đơn.');return false}const signature=saleSignature(sale),now=Date.now();const duplicate=sales.some(x=>saleSignature(x)===signature&&now-new Date(x.date).getTime()<2*60*1000);if(duplicate){alert('Hóa đơn này vừa được lưu rồi. Không lưu trùng để tránh tạo nhiều bản giống nhau.');return false}sales.unshift(sale);try{localStorage.setItem('egg_sales',JSON.stringify(sales));renderHistory();return true}catch{sales.shift();alert('Bộ nhớ trình duyệt đã đầy. Hãy xóa bớt hóa đơn cũ.');return false}}
function deleteSale(index){if(!Number.isInteger(index)||index<0||index>=sales.length)return;if(!confirm('Bạn có chắc muốn xóa hóa đơn này khỏi lịch sử?'))return;const removed=sales.splice(index,1)[0];try{localStorage.setItem('egg_sales',JSON.stringify(sales));renderHistory()}catch{sales.splice(index,0,removed);alert('Không thể cập nhật lịch sử. Vui lòng thử lại.')}}
function renderHistory(){
 const body=document.getElementById('historyRows');
 if(!sales.length){body.innerHTML='<tr><td colspan="6">Chưa có hóa đơn được lưu.</td></tr>';renderPeriodSummary();return;}
 body.innerHTML=sales.map((x,i)=>{
  const date=new Date(x.date).toLocaleString('vi-VN');
  const revenue=Number.isFinite(Number(x.revenue))?Number(x.revenue):x.lines.reduce((sum,line)=>sum+(Number(line.amount)||Number(line.qty)*Number(line.price)||0),0);
  const hasCost=x.lines.every(line=>line.cost!==undefined&&line.cost!==null&&Number.isFinite(Number(line.cost)));
  const capital=x.lines.reduce((sum,line)=>sum+(Number.isFinite(Number(line.capital))?Number(line.capital):(Number(line.qty)||0)*(Number(line.cost)||0)),0);
  const profit=revenue-capital;
  const profitText=hasCost?(profit>=0?'Lãi: ':'Lỗ: ')+money(Math.abs(profit)):'Thiếu giá nhập';
  const profitClass=hasCost?(profit>=0?'profit-positive':'profit-negative'):'profit-unknown';
  const detail=x.lines.map(line=>{
   const amount=Number(line.amount)||((Number(line.qty)||0)*(Number(line.price)||0));
   const costAmount=Number.isFinite(Number(line.capital))?Number(line.capital):((Number(line.qty)||0)*(Number(line.cost)||0));
   return `<div class="history-detail-item"><div><strong>${escapeHtml(line.product)}</strong><span>${line.qty} × ${money(Number(line.price)||0)}</span></div><div class="history-detail-values"><span>Tiền bán <b>${money(amount)}</b></span><span>Tiền nhập <b>${money(costAmount)}</b></span></div></div>`;
  }).join('');
  return `<tr><td>${date}</td><td>${escapeHtml(x.customer)}</td><td class="num">${money(revenue)}</td><td class="num ${profitClass}">${profitText}</td><td><details class="history-details"><summary class="history-summary">Xem chi tiết</summary><div class="history-detail"><div class="history-detail-head"><span>🧾 Chi tiết hóa đơn</span><span>${escapeHtml(x.customer)}</span></div>${detail}<div class="history-totals"><div><span>Tổng tiền bán</span><b>${money(revenue)}</b></div><div><span>Tổng tiền nhập</span><b>${money(capital)}</b></div><div class="net"><span>${hasCost?(profit>=0?'Lãi':'Lỗ'):'Lãi / lỗ'}</span><b class="${profitClass}">${hasCost?money(Math.abs(profit)):'Chưa đủ dữ liệu'}</b></div></div></div></details></td><td><button type="button" class="entry-remove" data-delete-sale="${i}" aria-label="Xóa hóa đơn">Xóa</button></td></tr>`;
 }).join('');
 renderPeriodSummary();
}
function periodBounds(type,dateValue){
 const d=dateValue?new Date(dateValue+'T12:00:00'):new Date();
 const start=new Date(d.getFullYear(),d.getMonth(),d.getDate());
 let end=new Date(start);
 if(type==='day'){end.setDate(start.getDate()+1)}
 else if(type==='week'){const day=(start.getDay()+6)%7;start.setDate(start.getDate()-day);end=new Date(start);end.setDate(start.getDate()+7)}
 else {start.setDate(1);end.setMonth(start.getMonth()+1)}
 return {start,end};
}
function renderPeriodSummary(){
 const type=document.getElementById('periodType');const dateInput=document.getElementById('periodDate');
 if(!type||!dateInput)return;
 if(!dateInput.value)dateInput.value=new Date().toISOString().slice(0,10);
 const {start,end}=periodBounds(type.value,dateInput.value);
 const inPeriod=sales.filter(s=>{const d=new Date(s.date);return d>=start&&d<end});
 const valid=inPeriod.filter(s=>Array.isArray(s.lines)&&s.lines.every(line=>line.cost!==undefined&&line.cost!==null&&Number.isFinite(Number(line.cost))));
 const revenue=valid.reduce((sum,s)=>sum+(Number(s.revenue)||s.lines.reduce((a,l)=>a+(Number(l.amount)||Number(l.qty)*Number(l.price)||0),0)),0);
 const capital=valid.reduce((sum,s)=>sum+(Number(s.capital)||s.lines.reduce((a,l)=>a+(Number(l.capital)||Number(l.qty)*Number(l.cost)||0),0)),0);
 const profit=revenue-capital;
 document.getElementById('periodRevenue').textContent=money(revenue);
 document.getElementById('periodCapital').textContent=money(capital);
 const pc=document.getElementById('periodProfitCard');pc.classList.toggle('loss',profit<0);
 const pp=document.getElementById('periodProfit');pp.textContent=(profit<0?'−':'')+money(Math.abs(profit));pp.style.color=profit<0?'#b42318':'#176b45';
 const fmt=d=>d.toLocaleDateString('vi-VN');
 document.getElementById('periodNote').textContent=`Kỳ ${fmt(start)} – ${fmt(new Date(end.getTime()-86400000))}: ${valid.length}/${inPeriod.length} hóa đơn đủ dữ liệu giá nhập được tính. Hóa đơn thiếu giá nhập không được cộng vào lãi/lỗ.`;
}
function escapeHtml(v){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function showQr(){let a=document.getElementById('qrPreview'),b=document.getElementById('outQr'),empty=document.getElementById('qrEmpty'),txt=document.getElementById('outQrText');if(qr){a.src=qr;a.classList.remove('hidden');b.src=qr;b.classList.remove('hidden');empty.classList.add('hidden');txt.classList.add('hidden')}else{a.classList.add('hidden');b.classList.add('hidden');empty.classList.remove('hidden');txt.classList.remove('hidden')}}
document.getElementById('customer').addEventListener('input',update);
document.getElementById('openSettings').onclick=()=>{document.getElementById('settingsPanel').classList.remove('hidden');document.getElementById('settingsPanel').scrollIntoView({behavior:'smooth',block:'start'});};
document.getElementById('closeSettings').onclick=()=>{document.getElementById('settingsPanel').classList.add('hidden');window.scrollTo({top:0,behavior:'smooth'});};
document.getElementById('clear').onclick=()=>{if(!confirm('Bạn có muốn xóa toàn bộ thông tin hóa đơn đang nhập không?'))return;entries=[];document.getElementById('customer').value='';renderEntries();update()};
document.getElementById('qrUpload').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;if(!f.type.startsWith('image/')){alert('Vui lòng chọn tệp hình ảnh.');return}const r=new FileReader();r.onload=()=>{qr=r.result;try{localStorage.setItem('egg_qr',qr);showQr()}catch{alert('Ảnh quá lớn để lưu trong trình duyệt. Hãy chọn ảnh QR có dung lượng nhỏ hơn.')}};r.readAsDataURL(f)});
document.getElementById('removeQr').onclick=()=>{qr='';localStorage.removeItem('egg_qr');document.getElementById('qrUpload').value='';showQr()};
document.getElementById('print').onclick=()=>{update();recordSale();window.print()};
document.getElementById('savePng').onclick=async()=>{update();if(!window.html2canvas){alert('Không tải được công cụ lưu ảnh. Bạn có thể dùng nút In để lưu PDF.');return}try{const canvas=await html2canvas(document.getElementById('invoice'),{scale:2,backgroundColor:'#ffffff'});const a=document.createElement('a');const exportDate=new Date().toLocaleDateString('vi-VN').replaceAll('/','-');a.download='hoa-don-'+exportDate+'.png';a.href=canvas.toDataURL('image/png');a.click();recordSale();alert('Đã tạo và lưu ảnh hóa đơn. Bạn có thể tìm ảnh trong mục Tải xuống hoặc Ảnh của thiết bị.')}catch{alert('Chưa thể tạo ảnh. Vui lòng thử chức năng In.')}};
document.getElementById('viewInvoice').onclick=()=>{update();document.querySelector('.preview').scrollIntoView({behavior:'smooth',block:'start'});};
document.getElementById('companyName').value=shop.name||'';document.getElementById('companyPhone').value=shop.phone||'';
document.getElementById('companyName').addEventListener('change',saveShop);document.getElementById('companyPhone').addEventListener('change',saveShop);
document.getElementById('historyRows').addEventListener('click',e=>{const btn=e.target.closest('[data-delete-sale]');if(btn)deleteSale(Number(btn.dataset.deleteSale))});
document.getElementById('toggleHistory').onclick=()=>{const panel=document.getElementById('historyContent');panel.classList.toggle('hidden');document.getElementById('toggleHistory').textContent=panel.classList.contains('hidden')?'Xem lịch sử hóa đơn':'Ẩn lịch sử hóa đơn';renderHistory()};
document.getElementById('periodType').addEventListener('change',renderPeriodSummary);document.getElementById('periodDate').addEventListener('change',renderPeriodSummary);

document.getElementById('outDate').textContent='Ngày: '+new Date().toLocaleDateString('vi-VN');renderInputs();showQr();renderHistory();

// PWA: cài đặt từ trình duyệt khi trang được phục vụ qua HTTPS hoặc localhost.
let deferredInstallPrompt=null;
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();deferredInstallPrompt=event;document.getElementById('installApp').textContent='⬇️ Cài đặt ứng dụng';});
window.addEventListener('appinstalled',()=>{deferredInstallPrompt=null;document.getElementById('installApp').textContent='✓ Đã cài đặt ứng dụng';document.getElementById('installHelp').textContent='Ứng dụng đã được thêm vào màn hình chính của thiết bị.';});
document.getElementById('installApp').addEventListener('click',async()=>{
 if(deferredInstallPrompt){deferredInstallPrompt.prompt();const choice=await deferredInstallPrompt.userChoice;deferredInstallPrompt=null;if(choice.outcome==='accepted'){document.getElementById('installHelp').textContent='Đã chấp nhận cài đặt. Hãy tìm biểu tượng ứng dụng trên màn hình chính.';}return;}
 const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent);
 if(location.protocol==='file:'){alert('Để cài như ứng dụng, cần đăng tải bộ ứng dụng lên một website có HTTPS trước. Mở website đó bằng Chrome (Android) hoặc Safari (iPhone), sau đó bấm Cài đặt ứng dụng.');return;}
 alert(isIOS?'Trên iPhone/iPad: mở bằng Safari → chạm nút Chia sẻ → chọn “Thêm vào MH chính” → chạm Thêm.':'Trên Android: mở bằng Chrome → chạm dấu ⋮ → chọn “Cài đặt ứng dụng” hoặc “Thêm vào màn hình chính”. Nếu không thấy lựa chọn này, hãy kiểm tra website đã dùng HTTPS và có đủ các tệp đi kèm chưa.');
});
if('serviceWorker' in navigator && /^https?:$/.test(location.protocol))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
<script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"></script>