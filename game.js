const state={money:2500000,day:1,base:85000,rep:50,server:1,capacity:100,staff:[],blocked:new Set(),known:{'example.com':false,'wikipedia.org':false,'telegram.org':false,'vk.com':true,'yandex.ru':true,'government.ru':true,'school.edu.ru':true,'news.example':false},orders:[]};
const fmt=n=>'₽ '+Math.round(n).toLocaleString('ru-RU');
const $=id=>document.getElementById(id);
function log(msg){const d=document.createElement('div');d.className='logline';d.innerHTML='<time>День '+state.day+'</time>'+msg;$('log').prepend(d)}
function expenses(){return state.staff.reduce((s,x)=>s+x.cost,0)+5000*state.server+2000*state.server}
function net(){return state.base+Math.floor(state.blocked.size*1800)-expenses()}
function render(){
 $('money').textContent=fmt(state.money);$('income').textContent=fmt(Math.max(0,net()));$('blockedCount').textContent=state.blocked.size;$('day').textContent=state.day;
 $('rep').textContent=state.rep+' / 100';$('repBar').style.width=state.rep+'%';$('capacity').textContent=state.capacity;$('staffCount').textContent=state.staff.length;
 $('baseIncome').textContent=fmt(state.base);$('expenses').textContent=fmt(expenses());$('net').textContent=fmt(net());
 $('serverLevel').textContent='Уровень '+state.server;$('serverPower').textContent=state.capacity;$('serverDesc').textContent='Кластер уровня '+state.server+' · '+state.capacity+' единиц';$('powerBar').style.width=Math.min(100,state.capacity/5)+'%';
 $('serverCost').textContent=fmt(serverCost());$('nextCost').textContent=fmt(serverCost());$('electricity').textContent=fmt(5000*state.server)+'/день';$('depreciation').textContent=fmt(2000*state.server)+'/день';
 $('staffList').innerHTML=state.staff.length?state.staff.map(x=>`<div class="item"><div><b>${x.name}</b><small>${x.desc}</small></div><span class="pill">${fmt(x.cost)}/день</span></div>`).join(''):'<p class="muted">Пока никого нет. Нанимай сотрудников, чтобы автоматизировать заявки.</p>';
 $('bigProject').disabled=state.money<25000000||state.capacity<500;
}
function showPage(id){document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active',p.id===id));document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('active',t.dataset.page===id))}
document.querySelectorAll('.tab').forEach(t=>t.addEventListener('click',()=>showPage(t.dataset.page)));
function serverCost(){return Math.round(180000*Math.pow(1.75,state.server-1))}
function upgradeServer(){let c=serverCost();if(state.money<c)return alert('Не хватает средств.');state.money-=c;state.server++;state.capacity+=100;log('Установлен новый серверный модуль. Мощность сети увеличена.');render()}
function hire(type){let data={junior:{name:'Младший специалист',desc:'До 2 игровых заявок за день',cost:8000,price:35000},engineer:{name:'Сетевой инженер',desc:'+15 к мощности сети',cost:12000,price:90000},manager:{name:'Руководитель отдела',desc:'+1 заявка в день и +5 репутации',cost:18000,price:150000}}[type];if(state.money<data.price)return alert('Не хватает средств.');state.money-=data.price;state.staff.push(data);if(type==='engineer')state.capacity+=15;if(type==='manager')state.rep=Math.min(100,state.rep+5);log('Нанят сотрудник: '+data.name+'.');render()}
function normalize(raw){let s=raw.trim().toLowerCase();if(!s)return '';try{if(!s.includes('://'))s='https://'+s;return new URL(s).hostname.replace(/^www\./,'')}catch(e){return raw.trim().toLowerCase().replace(/^https?:\/\//,'').split('/')[0]}}
function classify(host){if(state.known[host]!==undefined)return state.known[host];let tld=host.split('.').pop();return ['ru','рф','su'].includes(tld)}
function openSite(){
 let host=normalize($('urlInput').value);if(!host)return;let local=classify(host),isBlocked=state.blocked.has(host);
 $('addressBar').textContent='https://'+host;
 $('classify').innerHTML=`<span class="pill ${local?'green':'red'}">${local?'Условно российский домен':'Условно зарубежный домен'}</span> <span class="muted">${host}</span>`;
 $('browserButtons').innerHTML='';
 if(isBlocked){$('browserBody').innerHTML='<div class="blocked"><div class="shield">🛡️</div><strong>Доступ ограничен</strong><p>По решению игрового Роскомнадзора доступ к этому ресурсу ограничен.</p><small>Код уведомления: GAME-'+host.length+'-'+state.day+'</small></div>';return}
 $('browserBody').innerHTML=`<div style="font-size:12px;color:#687992">ДЕМОНСТРАЦИОННАЯ СТРАНИЦА</div><div class="site-title">${host}</div><p>Это макет страницы сайта внутри симулятора. Настоящий сайт не загружается.</p><p style="color:#64748b">Статус: доступен в игровом браузере.</p>`;
 if(!local){let b=document.createElement('button');b.className='danger';b.textContent='Заблокировать в игре';b.onclick=()=>blockSite(host);$('browserButtons').appendChild(b)}
 else {$('browserButtons').innerHTML='<span class="pill green">Блокировка недоступна для условно российского домена</span>'}
}
function blockSite(host){if(state.blocked.has(host))return;if(state.capacity<20){alert('Недостаточно мощности сети. Улучши серверы.');return}state.blocked.add(host);state.rep=Math.max(0,state.rep-1);log('В игровом реестре добавлен домен <b>'+host+'</b>.');openSite();render()}
function nextDay(){let before=net();state.money+=before;state.day++;let processed=0;state.staff.forEach(s=>{if(s.name==='Младший специалист')processed+=2;if(s.name==='Руководитель отдела')processed+=1});processed=Math.min(processed,Math.floor(state.capacity/50));let candidates=Object.keys(state.known).filter(h=>!state.known[h]&&!state.blocked.has(h));for(let i=0;i<Math.min(processed,candidates.length);i++){state.blocked.add(candidates[i]);log('Автоматический отдел обработал игровую заявку: <b>'+candidates[i]+'</b>.')}if(processed)state.rep=Math.min(100,state.rep+Math.min(2,processed));log('Начислен дневной финансовый результат: <b>'+fmt(before)+'</b>.');render()}
function bigBlock(){if(state.money<25000000||state.capacity<500)return;state.money-=25000000;state.blocked.add('telegram.org');state.rep=Math.max(0,state.rep-12);log('Запущен сюжетный проект «Мессенджер-Х». В игровом мире крупный сервис добавлен в реестр ограничений.');$('urlInput').value='telegram.org';openSite();render()}
function makeOrders(){let arr=[['Проверка домена','Проведи проверку любого зарубежного домена во встроенном браузере.',25000],['Развитие инфраструктуры','Улучши серверный кластер хотя бы один раз.',40000],['Набор команды','Найми первого сотрудника.',30000]];$('orderList').innerHTML=arr.map((o,i)=>`<div class="item"><div><b>${o[0]}</b><small>${o[1]}</small></div><span class="pill">Награда ${fmt(o[2])}</span></div>`).join('')+'<p class="muted">Заявки обновляются по мере развития симуляции. Основной доход начисляется каждый игровой день.</p>'}
makeOrders();log('Центр управления открыт. Начальный бюджет зачислен.');render();
