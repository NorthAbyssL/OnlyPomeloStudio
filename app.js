const $ = (id) => document.getElementById(id);
const fields = ['orderDate','shootStart','shootEnd','location','duration','people','style','fee','deposit','feeNote','balance','notes'];
const sample = {orderDate:'2026-12-18',shootStart:'16:00',shootEnd:'18:00',location:'Tenerife黑沙滩',duration:'2',people:'2',style:'无',fee:'50',deposit:'100',feeNote:'无',balance:'50',notes:'1. 迟到15分钟也算在拍摄时间内，迟到30分钟自动取消订单，不退还定金。\n2. 拍摄时间可修改，请在48小时前询问是否可以修改日期，也可以逾期一年之内都可以。\n3. 有特定喜欢的风格可以提前跟工作室沟通。'};
let editingOrderId = null;
const money = (n, symbol='¥') => `${symbol} ${Math.max(0,Number(n)||0).toLocaleString('zh-CN')}`;
function render(){
  const v=Object.fromEntries(fields.map(k=>[k,$(k).value]));
  const balance=Math.max(0,Number(v.balance)||0);
  $('pDate').textContent=v.orderDate?new Date(`${v.orderDate}T00:00:00`).toLocaleDateString('zh-CN',{year:'numeric',month:'long',day:'numeric'}):'—';
  $('pTime').textContent=v.shootStart&&v.shootEnd?`${v.shootStart} – ${v.shootEnd}`:(v.shootStart||v.shootEnd||'—'); $('pLocation').textContent=v.location||'—';
  $('pDuration').textContent=v.duration?`${v.duration} 小时`:'—'; $('pPeople').textContent=v.people?`${v.people} 人`:'—';
  $('pStyle').textContent=v.style||'—'; $('pFeeNote').textContent=v.feeNote||'';
  $('pFee').textContent=money(v.fee,'€'); $('pDeposit').textContent=money(v.deposit,'¥'); $('pBalance').textContent=money(balance,'€');
  $('pNotes').textContent=v.notes||'—';
  localStorage.setItem('photoOrder',JSON.stringify(v));
}
function setValues(data){fields.forEach(k=>$(k).value=data[k]??'');render()}
fields.forEach(k=>$(k).addEventListener('input',render));
$('resetBtn').addEventListener('click',()=>setValues(sample));
function showToast(message){$('toast').textContent=message;$('toast').classList.add('show');setTimeout(()=>$('toast').classList.remove('show'),2200)}
$('saveCalendarBtn').addEventListener('click',()=>{
  const data=Object.fromEntries(fields.map(key=>[key,$(key).value]));
  if(!data.orderDate){showToast('请先填写拍摄日期');$('orderDate').focus();return}
  const existing=editingOrderId?OrderStore.get(editingOrderId):null;
  const order={...data,id:editingOrderId||`order-${Date.now()}`,createdAt:existing?.createdAt||new Date().toISOString(),updatedAt:new Date().toISOString()};
  OrderStore.upsert(order);editingOrderId=order.id;$('saveCalendarBtn').innerHTML='<span>✓</span> 更新日历订单';
  history.replaceState(null,'',`index.html?edit=${encodeURIComponent(order.id)}`);showToast('订单已保存到日历');
});
function roundRect(ctx,x,y,w,h,r,fill){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill()}
function drawText(ctx,text,x,y,size,color='#29241f',weight='500',family='Microsoft YaHei',align='left'){ctx.font=`${weight} ${size}px ${family}`;ctx.fillStyle=color;ctx.textAlign=align;ctx.fillText(text,x,y)}
function wrap(ctx,text,x,y,maxWidth,lineHeight,maxLines=5){let lines=[];for(const paragraph of text.split('\n')){let line='';for(const c of paragraph){if(ctx.measureText(line+c).width>maxWidth){lines.push(line);line=c}else line+=c}lines.push(line)}lines.slice(0,maxLines).forEach((l,i)=>ctx.fillText(l,x,y+i*lineHeight))}
$('exportBtn').addEventListener('click',()=>{
  const c=$('exportCanvas'),ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);ctx.fillStyle='#f7f1e7';ctx.fillRect(0,0,1080,1440);
  ctx.strokeStyle='rgba(168,78,50,.16)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(1030,-30,300,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.arc(1030,-30,210,0,Math.PI*2);ctx.stroke();
  drawText(ctx,'PHOTOGRAPHY SERVICE',90,110,18,'#a84e32','600');drawText(ctx,'拍摄服务确认单',90,190,54,'#29241f','700','Microsoft YaHei');
  ctx.beginPath();ctx.arc(930,125,48,0,Math.PI*2);ctx.fillStyle='#a84e32';ctx.fill();drawText(ctx,'柚',930,143,32,'#fff','700','Microsoft YaHei','center');
  ctx.fillStyle='#a84e32';ctx.fillRect(90,250,72,4);drawText(ctx,'ORDER DETAILS',184,258,16,'#9b9388','500');
  const label=(t,x,y)=>drawText(ctx,t,x,y,18,'#999188','500');const value=(t,x,y,s=28)=>drawText(ctx,t,x,y,s,'#29241f','600');
  label('订单日期',90,340);value($('pDate').textContent,90,382);label('拍摄时间',570,340);value($('pTime').textContent,570,382);
  label('拍摄地点',90,475);value($('pLocation').textContent,90,520,30);label('拍摄时长',90,610);value($('pDuration').textContent,90,652);label('拍摄人数',570,610);value($('pPeople').textContent,570,652);
  roundRect(ctx,90,735,900,210,6,'#e9dfd0');label('拍摄费用',135,795);value($('pFee').textContent,135,850,34);label('已付定金',405,795);value($('pDeposit').textContent,405,850,34);label('待付尾款',700,795);value($('pBalance').textContent,700,850,42);ctx.fillStyle='#a84e32';ctx.fillRect(700,884,190,4);
  ctx.fillStyle='#d9d0c5';ctx.fillRect(90,1020,900,2);drawText(ctx,'备注',90,1080,18,'#a84e32','600');ctx.font='500 22px Microsoft YaHei';ctx.fillStyle='#6f6860';wrap(ctx,$('pNotes').textContent,180,1080,780,36,5);
  drawText(ctx,'THANK YOU FOR YOUR TRUST',90,1330,15,'#aaa29a','500');ctx.fillStyle='#d9d0c5';ctx.fillRect(365,1324,320,2);drawText(ctx,'期待与你一起记录美好',990,1330,19,'#777067','600','Microsoft YaHei','right');
  const a=document.createElement('a');a.download=`拍摄订单_${$('orderDate').value||'未填写'}.png`;a.href=c.toDataURL('image/png');a.click();showToast('订单图片已保存');
});
try{
  OrderStore.ensureSeed();
  const editId=new URLSearchParams(location.search).get('edit');
  const editingOrder=editId?OrderStore.get(editId):null;
  const saved=JSON.parse(localStorage.getItem('photoOrder'));
  if(saved?.shootTime&&!saved.shootStart)saved.shootStart=saved.shootTime;
  if(saved?.notes==='请提前 10 分钟到达，建议准备浅色服装。')saved.notes=sample.notes;
  if(saved&&!('balance' in saved))saved.balance=saved.fee||'50';
  if(editingOrder){editingOrderId=editingOrder.id;setValues(editingOrder);$('saveCalendarBtn').innerHTML='<span>✓</span> 更新日历订单'}
  else setValues(saved||sample);
}catch{setValues(sample)}
