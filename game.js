
const canvas = document.getElementById("world");
const ctx = canvas.getContext("2d");
const $ = id => document.getElementById(id);

let W=0,H=0;
function resize(){
 W=canvas.width=innerWidth*devicePixelRatio;
 H=canvas.height=innerHeight*devicePixelRatio;
}
addEventListener("resize",resize);
resize();

const game={
 x:0,y:0,age:12,money:150,health:100,hunger:100,thirst:100,
 brain:80,grade:7,day:1,daysPlayed:0,vehicle:null,
 confiscatedUntil:0,police:false,weaponInventory:["Oyuncak koleksiyon"],
 family:{Anne:50,Baba:50,Abla:50,Elif:0},
 elifDays:0,elifTalkToday:false,elifNumber:false,
 elifStatus:"Yabancı",allowanceToday:false,allowanceWho:"",
 fatherTalk:false,motherTalk:false,sisterTalk:false,
 makeupQuest:false,makeupDelivery:false,makeupReward:0,
 settings:"Joystick",books:0,tests:0,review:0,
 school:false,home:false,bed:false,examResult:0,
 foodLog:[],bikeOwned:false,carOwned:false,
 quest:"Mahalleni keşfet"
};

const students=[
 ["Yiğit Ömer",100],["Asım",80],["Umut",60],["Kayra",65],
 ["Utku",70],["Enes",75],["Ahmoşe",60],["Muaz",60],
 ["Ako",95],["Kağan",85],["Kaşhan",75],["Emrullah",80],
 ["Cihangir",70],["Mami",70],["Eren",70],["Yaser",70],
 ["Yağız",99],["Yusuf Emin",90],["Ensar",50],["Salih",55],
 ["Çeçen",40]
];

const teachers=[
 ["Hasan Hoca","Sosyal"],["Şule Hoca","Matematik"],
 ["Emine D. Hoca","İngilizce"],["Emine A. Hoca","Din"],
 ["Onur Hoca","Beden"],["Derya Hoca","Türkçe"],
 ["Tuğba Hoca","Fen"],["Zeynep","Arapça"],
 ["Yasemin Hoca","Peygamberimizin Hayatı"],
 ["Nergiz Hoca","Kur'an-ı Kerim"]
];

const buildings=[
 {x:0,y:0,w:170,h:110,c:"#d6b18a",name:"Ev"},
 {x:250,y:80,w:270,h:190,c:"#e1d2b4",name:"Serdivan Anadolu İmam Hatip Ortaokulu"},
 {x:-240,y:150,w:100,h:100,c:"#b88d69",name:"Kantin"},
 {x:500,y:-180,w:140,h:120,c:"#c2b18c",name:"Market"},
 {x:-400,y:-250,w:220,h:180,c:"#c3b08a",name:"Köy"}
];

let trees=[];
for(let i=0;i<100;i++){
 trees.push({x:Math.random()*1800-900,y:Math.random()*1800-900});
}

let npcs=[
 {name:"Anne",x:35,y:30,type:"family"},
 {name:"Baba",x:-35,y:30,type:"family"},
 {name:"Abla",x:0,y:-35,type:"family"},
 {name:"Elif",x:300,y:350,type:"elif"}
];

students.forEach((s,i)=>npcs.push({
 name:s[0],x:330+(i%6)*40,y:340+Math.floor(i/6)*45,type:"student"
}));

teachers.forEach((s,i)=>npcs.push({
 name:s[0],x:250+i*20,y:200,type:"teacher",subject:s[1]
}));

let time=0,loading=true;
setTimeout(()=>{
 $("loading").style.display="none";
 $("game").style.display="block";
 loading=false;
},2000);

function message(t){
 $("message").textContent=t;
 $("message").style.display="block";
 clearTimeout(message.timer);
 message.timer=setTimeout(()=>$("message").style.display="none",2600);
}

function updateHUD(){
 $("money").textContent=game.money;
 $("age").textContent=game.age;
 $("brain").textContent=game.brain;
 $("healthText").textContent=Math.round(game.health);
 $("foodText").textContent=Math.round(game.hunger);
 $("waterText").textContent=Math.round(game.thirst);
 $("health").style.width=game.health+"%";
 $("food").style.width=game.hunger+"%";
 $("water").style.width=game.thirst+"%";
}

function drawWorld(){
 ctx.setTransform(1,0,0,1,0,0);
 ctx.clearRect(0,0,W,H);
 let scale=devicePixelRatio;
 ctx.scale(scale,scale);
 let sw=innerWidth,sh=innerHeight;
 let camX=game.x-sw/2,camY=game.y-sh/2;

 ctx.fillStyle="#60894b";ctx.fillRect(0,0,sw,sh);

 // yollar
 ctx.fillStyle="#8c8978";
 ctx.fillRect(-camX-100,-camY+50,2000,90);
 ctx.fillRect(-camX+100,-camY-600,100,1800);

 // köy tarlaları
 for(let i=0;i<12;i++){
  ctx.fillStyle=i%2?"#6f9c4d":"#789d51";
  ctx.fillRect(i*230-camX-900,-camY-600,180,2000);
 }

 // ağaçlar
 trees.forEach(t=>{
  let x=t.x-camX,y=t.y-camY;
  if(x<-60||x>sw+60||y<-60||y>sh+60)return;
  ctx.fillStyle="#60432d";ctx.fillRect(x-5,y,10,20);
  ctx.fillStyle="#235d31";ctx.beginPath();
  ctx.arc(x,y-10,22,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#387b42";ctx.beginPath();
  ctx.arc(x-7,y-17,14,0,Math.PI*2);ctx.fill();
 });

 buildings.forEach(b=>{
  let x=b.x-camX,y=b.y-camY;
  ctx.fillStyle="#0003";ctx.fillRect(x+10,y+10,b.w,b.h);
  ctx.fillStyle=b.c;ctx.fillRect(x,y,b.w,b.h);
  ctx.fillStyle="#75523b";
  ctx.fillRect(x+b.w/2-20,y+b.h-40,40,40);
  ctx.fillStyle="#b44935";
  ctx.fillRect(x-5,y-15,b.w+10,20);
  ctx.fillStyle="#fff";
  ctx.font="bold 12px Arial";
  ctx.fillText(b.name,x+5,y+b.h+18);
 });

 // okul tabelası
 let school=buildings[1];
 ctx.fillStyle="#173c28";
 ctx.fillRect(school.x-camX+35,school.y-camY-55,200,35);
 ctx.fillStyle="white";
 ctx.font="bold 11px Arial";
 ctx.fillText("Serdivan Anadolu İmam Hatip",school.x-camX+40,school.y-camY-41);
 ctx.fillText("Ortaokulu",school.x-camX+40,school.y-camY-27);

 // kişiler
 npcs.forEach(n=>{
  let x=n.x-camX,y=n.y-camY;
  if(Math.abs(x-sw/2)>500||Math.abs(y-sh/2)>500)return;
  ctx.fillStyle="#0003";ctx.beginPath();ctx.ellipse(x,y+15,12,5,0,0,7);ctx.fill();
  ctx.fillStyle=n.name==="Yiğit"?"#c22":"#dbb28c";
  ctx.beginPath();ctx.arc(x,y-7,8,0,Math.PI*2);ctx.fill();
  ctx.fillStyle=n.type==="teacher"?"#244a75":"#333";
  ctx.fillRect(x-8,y,16,22);
  ctx.fillStyle="#fff";ctx.font="11px Arial";ctx.textAlign="center";
  ctx.fillText(n.name,x,y-24);
 });

 // oyuncu
 let px=sw/2,py=sh/2;
 ctx.fillStyle="#0004";ctx.beginPath();ctx.ellipse(px,py+16,14,6,0,0,7);ctx.fill();
 ctx.fillStyle="#d5a17b";ctx.beginPath();ctx.arc(px,py-8,9,0,7);ctx.fill();
 ctx.fillStyle="#c62424";ctx.fillRect(px-10,py,20,23);
 ctx.fillStyle="#111";ctx.fillRect(px-10,py+23,8,16);
 ctx.fillRect(px+2,py+23,8,16);

 // motor/bisiklet görünümü
 if(game.vehicle){
  ctx.fillStyle=game.vehicle.color||"#222";
  ctx.fillRect(px-24,py-20,48,40);
  ctx.fillStyle="#111";
  ctx.beginPath();ctx.arc(px-20,py+18,10,0,7);ctx.fill();
  ctx.beginPath();ctx.arc(px+20,py+18,10,0,7);ctx.fill();
 }
}

function render(){
 if(!loading){
  drawWorld();
  time++;
  if(time%500===0){
   game.hunger=Math.max(0,game.hunger-3);
   game.thirst=Math.max(0,game.thirst-4);
   if(game.health<100)game.health++;
   if(game.hunger===0||game.thirst===0)game.health-=1;
   updateHUD();
   if(game.health<=0)faint();
  }
 }
 requestAnimationFrame(render);
}
render();

let dx=0,dy=0;
function move(){
 game.x+=dx*(game.vehicle?3:2);
 game.y+=dy*(game.vehicle?3:2);
}

const stick=$("stick"),knob=$("knob");
stick.addEventListener("pointerdown",e=>{
 stick.setPointerCapture(e.pointerId);
 joystick(e);
});
stick.addEventListener("pointermove",e=>{
 if(e.buttons)joystick(e);
});
stick.addEventListener("pointerup",()=>{
 dx=dy=0;knob.style.left="32px";knob.style.top="32px";
});
function joystick(e){
 let r=stick.getBoundingClientRect();
 let x=e.clientX-r.left-r.width/2;
 let y=e.clientY-r.top-r.height/2;
 let d=Math.min(40,Math.hypot(x,y));
 let a=Math.atan2(y,x);
 x=Math.cos(a)*d;y=Math.sin(a)*d;
 knob.style.left=32+x+"px";knob.style.top=32+y+"px";
 dx=x/40;dy=y/40;
 move();
}

$("run").onclick=()=>{game.x+=dx*30;game.y+=dy*30;};

function nearby(){
 return npcs.find(n=>Math.hypot(n.x-game.x,n.y-game.y)<85);
}

$("interact").onclick=()=>{
 let n=nearby();
 if(n)talk(n);
 else openPanel("Etkileşim",[
  ["Kantini aç",canteen],
  ["Motor galerisi",garage],
  ["Mini görevler",quests],
  ["Okul",schoolMenu],
  ["Eve git",homeMenu]
 ]);
};

$("action").onclick=()=>{
 let n=nearby();
 if(n)talk(n);
 else message("Yakında konuşabileceğin biri yok.");
};

function talk(n){
 if(n.name==="Anne")familyTalk("Anne");
 else if(n.name==="Baba")familyTalk("Baba");
 else if(n.name==="Abla")familyTalk("Abla");
 else if(n.name==="Elif")elifTalk();
 else if(n.type==="teacher")openPanel(n.name,[
  ["Ders hakkında konuş",()=>message(n.subject+" dersi hakkında konuştun.")],
  ["Konu tekrarı",()=>{game.brain+=2;message("Öğrenmen arttı.");updateHUD();}]
 ]);
 else message(n.name+" ile sohbet ettin.");
}

function familyTalk(who){
 let rel=game.family[who];
 openPanel(who,[
  ["Sohbet et",()=>{
   game.family[who]=Math.min(100,rel+5);
   if(who==="Baba")game.fatherTalk=true;
   if(who==="Anne")game.motherTalk=true;
   if(who==="Abla")game.sisterTalk=true;
   message(who+" ile ilişkin arttı.");
   familyMenu(who);
  }],
  ["30 TL harçlık iste",()=>allowance(who)],
  ["İlişki seviyesini gör",()=>message("İlişki: "+relationship(rel))]
 ]);
}

function allowance(who){
 if(who==="Abla"){message("Param yok, sen bana ver.");return;}
 if(game.allowanceToday){
  if(game.allowanceWho===who)message("Bugün harçlığını zaten aldın.");
  else message(who+" dedi ki: "+game.allowanceWho+" sana zaten harçlık verdi, o yeter.");
  return;
 }
 if(who==="Baba"&&!game.fatherTalk&&game.family.Baba<25){
  message("Baban seninle ilgilenmediğini düşünüyor. Harçlık vermiyor.");
  game.family.Baba-=2;return;
 }
 game.money+=30;game.allowanceToday=true;game.allowanceWho=who;
 message(who+" sana 30 TL verdi.");
}

function relationship(v){
 if(v<20)return "Yabancı";
 if(v<45)return "Tanıdık";
 if(v<70)return "Arkadaş";
 if(v<90)return "Kardeş";
 return "Çok Yakın";
}

function elifTalk(){
 if(game.elifStatus==="Yabancı"){
  openPanel("Elif",[
   ["Selam ver",()=>{game.family.Elif+=3;message("Elif seni tanımaya başladı.");}],
   ["Görevler",quests]
  ]);
 }else{
  openPanel("Elif ❤️",[
   ["Sohbet et",()=>{game.family.Elif+=5;message("Elif ile sohbet ettin.");}],
   ["Telefon numarası",()=>{
    if(game.elifStatus==="Arkadaş"){
     game.elifNumber=true;message("Elif'in numarasını aldın!");
    }else message("Önce arkadaş olmalısınız.");
   }]
  ]);
 }
 if(game.family.Elif>=15&&game.elifDays>=3)game.elifStatus="Arkadaş";
 if(game.family.Elif>=50)game.elifStatus="Sevgili";
 if(game.family.Elif>=80)game.elifStatus="Ciddi";
}

function quests(){
 openPanel("Mini Görevler",[
  ["Elif ile 3 gün sohbet et",()=>{
   game.elifDays++;
   game.family.Elif+=5;
   message("Elif görevi: "+game.elifDays+"/3 gün");
   if(game.elifDays>=3){game.elifStatus="Arkadaş";message("Artık Elif ile arkadaşsınız!");}
  }],
  ["Abla'nın makyaj paketini teslim et",()=>{
   if(!game.makeupQuest){message("Abla henüz paket istemedi.");return;}
   if(game.makeupDelivery){message("Paket teslim edildi.");return;}
   game.money+=game.makeupReward;
   game.makeupDelivery=true;
   message("Teslimat tamamlandı! "+game.makeupReward+" TL kazandın.");
  }],
  ["Mahallede dolaş",()=>{game.money+=5;message("Keşif ödülü: 5 TL");}],
  ["Görev defterini kapat",()=>closePanel()]
 ]);
}

function canteen(){
 openPanel("Okul Kantini",[
  ["Tost - fiyatı ayarlanacak",()=>buyFood("Tost",20,10,5)],
  ["Ayran - fiyatı ayarlanacak",()=>buyFood("Ayran",10,0,20)],
  ["Balık (boy uzatır)",()=>buyFood("Balık",25,25,10)],
  ["Çorba",()=>buyFood("Çorba",15,20,10)]
 ]);
}
function buyFood(name,price,hunger,thirst){
 if(game.money<price){message("Yeterli paran yok.");return;}
 game.money-=price;
 game.hunger=Math.min(100,game.hunger+hunger);
 game.thirst=Math.min(100,game.thirst+thirst);
 game.foodLog.push(name);
 message(name+" yedin. "+(name==="Balık"?"Boy gelişimine katkı sağladı.":""));
 updateHUD();
}

function garage(){
 openPanel("Araç Galerisi",[
  ["Bisiklet - 100 TL",()=>buyVehicle("Bisiklet",100,"#4c8bce")],
  ["Volta - 700 TL",()=>buyVehicle("Volta",700,"#d5d5d5")],
  ["CG - 1200 TL",()=>buyVehicle("CG",1200,"#222")],
  ["Sport motor - 5000 TL",()=>buyVehicle("Sport",5000,"#d22")],
  ["Motor sür",ride]
 ]);
}
function buyVehicle(name,price,color){
 if(game.money<price){message("Paran yetmiyor.");return;}
 game.money-=price;
 game.vehicle={name,color};
 game.bikeOwned=true;
 message(name+" satın alındı.");
 updateHUD();
}
function ride(){
 if(!game.vehicle){message("Önce araç almalısın.");return;}
 if(game.age<14){message("Motor sürmek için 14 yaşına gelmelisin.");return;}
 if(game.age<16){
  game.police=true;
  message("Ehliyetin yok! Polis seni takip ediyor!");
 }
}

$("gas").onclick=()=>{game.x+=10;game.y-=2;};
$("brake").onclick=()=>{game.x-=2;};
$("left").onclick=()=>game.x-=10;
$("right").onclick=()=>game.x+=10;

function faint(){
 game.health=50;game.hunger=50;game.thirst=50;
 game.x=0;game.y=0;game.vehicle=null;
 message("Bayıldın... Anne seni yatağında çorba içirerek uyandırdı.");
 updateHUD();
}

function homeMenu(){
 openPanel("Ev",[
  ["Kitap oku",()=>{game.brain+=3;game.hunger-=3;message("Kitap okuyarak zekanı geliştirdin.");updateHUD();}],
  ["Test çöz",()=>{game.brain+=4;game.tests++;message("Test çözdün. Zekan arttı.");updateHUD();}],
  ["Konu tekrarı",()=>{game.brain+=3;game.review++;message("Konu tekrarı yaptın.");updateHUD();}],
  ["Dinlen",()=>{game.health=100;game.hunger=100;game.thirst=100;message("Dinlendin.");updateHUD();}],
  ["Aile sohbeti",()=>openPanel("Aile",[
   ["Anne",()=>familyTalk("Anne")],
   ["Baba",()=>familyTalk("Baba")],
   ["Abla",()=>familyTalk("Abla")]
  ])]
 ]);
}

function schoolMenu(){
 openPanel("Okul",[
  ["Öğretmenler",()=>openPanel("Öğretmenler",teachers.map(t=>[t[0]+" - "+t[1],()=>message(t[0]+" ile konuştun.")]))],
  ["Sınıf ortalamaları",()=>openPanel("Sınıf",students.map(s=>[s[0]+" : "+s[1],()=>{}]))],
  ["Simüle sınav",exam]
 ]);
}
function exam(){
 let result=Math.min(100,Math.round(game.brain+game.tests*2+game.review*2));
 game.examResult=result;
 message("Sınav simülasyonu: "+result+" puan!");
 openPanel("Sınav Sonucu",[
  ["Notun: "+result,()=>{}],
  ["Sınıf ortalaması: "+students.reduce((a,s)=>a+s[1],0)/students.length,()=>{}]
 ]);
}

function settings(){
 openPanel("Ayarlar",[
  ["Yön Tuşları",()=>{game.settings="Yön Tuşları";message("Yön Tuşları seçildi.");}],
  ["Direksiyon",()=>{game.settings="Direksiyon";message("Direksiyon seçildi.");}],
  ["Joystick",()=>{game.settings="Joystick";message("Joystick seçildi.");}],
  ["Yaş atla (test)",()=>{game.age++;message("Yaşın "+game.age+" oldu.");}],
  ["İlişki defteri",()=>openPanel("İlişkiler",Object.entries(game.family).map(([k,v])=>[k+": "+relationship(v)+" ("+v+")",()=>{}]))]
 ]);
}

function openPanel(title,items){
 $("panelTitle").textContent=title;
 $("panelContent").innerHTML="";
 items.forEach(([label,fn])=>{
  let b=document.createElement("button");
  b.textContent=label;
  b.onclick=fn;
  $("panelContent").appendChild(b);
 });
 $("panel").classList.remove("hidden");
}
function closePanel(){$("panel").classList.add("hidden");}
$("menuBtn").onclick=settings;

// polis kontrolü
setInterval(()=>{
 if(game.police&&game.age<16&&game.vehicle){
  if(Math.random()<0.25){
   message("Polis seni yakaladı! Motoruna 3 gün el konuldu.");
   game.vehicle=null;
   game.confiscatedUntil=game.day+3;
   game.police=false;
  }
 }
},5000);

// gün sistemi
setInterval(()=>{
 game.day++;
 game.allowanceToday=false;
 game.allowanceWho="";
 game.elifTalkToday=false;
 if(game.day%7===0){
  game.makeupQuest=true;
  game.makeupDelivery=false;
  let dist=Math.random();
  game.makeupReward=dist<0.33?10:dist<0.66?30:50;
  message("Abla makyaj malzemesi sipariş etti! Paket görevini kontrol et.");
 }
 if(game.day%365===0){
  game.age++;
  let fish=game.foodLog.includes("Balık");
  message("Yaşın büyüdü! Beslenmene göre gelişimin değişti. "+(fish?"Balık tüketimi boy gelişimine katkı sağladı.":""));
 }
},60000);

// etkileşim butonu
$("interact").textContent="ETKİLEŞİM";
updateHUD();
