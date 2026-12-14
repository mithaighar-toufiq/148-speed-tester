
"use strict";
var $=function(id){return document.getElementById(id)};
var KEY="tousi148",histData=[];
var PASSAGES=[
"The quick brown fox jumps over the lazy dog while the morning sun rises over the quiet hills and the river bends through the valley below.",
"Good tools disappear into the work. A sharp knife, a steady hand, and a clear plan will carry a small workshop further than any fancy machine.",
"She packed her bag before dawn, checked the map twice, and set out along the coastal road where the wind smelled of salt and rain.",
"Learning to type fast is mostly learning to type calmly. Accuracy first, rhythm second, and speed arrives quietly on its own schedule.",
"In a small town at the edge of the desert, the library stayed open late, and anyone could borrow a book, a chair, and an hour of silence."];
var passage="",typeStart=null,typeTimer=null,typeDone=false;
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function typingStats(target,typed,elapsedSec){var correct=0;
 for(var i=0;i<typed.length&&i<target.length;i++)if(typed[i]===target[i])correct++;
 var acc=typed.length?Math.round(correct/typed.length*100):100;
 var mins=Math.max(elapsedSec,0.1)/60;
 var wpm=Math.round((correct/5)/mins);
 return{wpm:wpm,accuracy:acc,correct:correct,typed:typed.length}}
function reactionStats(list){if(!list.length)return{best:null,avg:null,last:null};
 return{best:Math.min.apply(null,list),avg:Math.round(list.reduce(function(a,b){return a+b},0)/list.length),
  last:list[list.length-1]}}
function saveHist(){try{localStorage.setItem(KEY,JSON.stringify(histData.slice(0,30)))}catch(e){}}
function addHist(kind,value,label){histData.unshift({when:new Date().toLocaleString(),kind:kind,value:value,label:label});
 saveHist();renderHist()}
function renderPassage(){var typed=$("typed").value;
 $("passage").innerHTML=passage.split("").map(function(ch,i){
  var cls=i<typed.length?(typed[i]===ch?"ok":"bad"):(i===typed.length?"cur":"");
  return '<span class="'+cls+'">'+esc(ch)+"</span>"}).join("")}
function newPassage(){passage=PASSAGES[Math.floor(Math.random()*PASSAGES.length)];
 typeStart=null;typeDone=false;clearInterval(typeTimer);
 $("typed").value="";$("typed").disabled=false;$("typeMsg").textContent="";
 $("wpm").textContent="0";$("acc").textContent="100%";
 $("timeLeft").textContent=$("duration").value+"s";renderPassage()}
function finishTyping(reason){if(typeDone||!typeStart)return;typeDone=true;clearInterval(typeTimer);
 var elapsed=(Date.now()-typeStart)/1000;
 var s=typingStats(passage,$("typed").value,elapsed);
 $("typed").disabled=true;$("wpm").textContent=s.wpm;$("acc").textContent=s.accuracy+"%";
 $("timeLeft").textContent="0s";
 $("typeMsg").style.color="#1e8e4f";
 $("typeMsg").textContent="Done ("+reason+"): "+s.wpm+" WPM at "+s.accuracy+"% accuracy. Saved to history.";
 addHist("Typing",s.wpm,s.wpm+" WPM · "+s.accuracy+"% acc")}
$("typed").addEventListener("input",function(){if(typeDone)return;
 if(this.value.length>passage.length)this.value=this.value.slice(0,passage.length);
 if(!typeStart&&this.value.length){typeStart=Date.now();
  var dur=parseInt($("duration").value,10);
  typeTimer=setInterval(function(){var left=dur-(Date.now()-typeStart)/1000;
   $("timeLeft").textContent=Math.max(0,Math.ceil(left))+"s";
   var s=typingStats(passage,$("typed").value,(Date.now()-typeStart)/1000);
   $("wpm").textContent=s.wpm;$("acc").textContent=s.accuracy+"%";
   if(left<=0)finishTyping("time up")},200)}
 renderPassage();
 if(this.value.length>=passage.length)finishTyping("passage complete")});
$("newPassage").addEventListener("click",newPassage);
$("duration").addEventListener("change",newPassage);
$("finishType").addEventListener("click",function(){
 if(!typeStart){$("typeMsg").style.color="#b3261e";
  $("typeMsg").textContent="Type at least one character first — the timer has not started.";return}
 finishTyping("finished early")});
/* Reaction */
var reactState="idle",reactTimer=null,reactT0=0,reactions=[];
$("reactBox").addEventListener("click",function(){var box=this;
 if(reactState==="idle"||reactState==="done"){reactState="waiting";
  box.className="wait";box.innerHTML="Wait for green…<small>do not click yet</small>";
  reactTimer=setTimeout(function(){reactState="go";reactT0=performance.now();
   box.className="go";box.innerHTML="CLICK!<small>as fast as you can</small>"},900+Math.random()*2600)}
 else if(reactState==="waiting"){clearTimeout(reactTimer);reactState="idle";
  box.className="";box.innerHTML="Too soon!<small>Click to try again</small>"}
 else if(reactState==="go"){var ms=Math.round(performance.now()-reactT0);
  reactions.push(ms);reactState="done";box.className="";
  box.innerHTML=ms+" ms<small>Click to go again</small>";
  var s=reactionStats(reactions);
  $("reactLast").textContent=s.last;$("reactBest").textContent=s.best;$("reactAvg").textContent=s.avg;
  addHist("Reaction",ms,ms+" ms")}});
 /* Simulated download */
var dlTimer=null;
$("dlBtn").addEventListener("click",function(){if(dlTimer)return;
 var t=0,target=18+Math.random()*85,cur=0;this.disabled=true;
 $("dlStatus").textContent="Simulating download… (no data is being transferred)";
 dlTimer=setInterval(function(){t+=0.2;
  cur+=(target-cur)*0.14+(Math.random()*6-3);cur=Math.max(0,cur);
  $("mbps").textContent=cur.toFixed(1);
  $("dlBar").style.width=Math.min(100,t/6*100)+"%";
  if(t>=6){clearInterval(dlTimer);dlTimer=null;$("dlBtn").disabled=false;
   $("mbps").textContent=target.toFixed(1);$("dlBar").style.width="100%";
   $("dlStatus").textContent="Simulated result: "+target.toFixed(1)+" Mbps. This is invented — not your real connection speed.";
   addHist("Simulated download",Math.round(target),target.toFixed(1)+" Mbps (simulated)")}},200)});
function renderHist(){drawChart();
 if(!histData.length){$("histWrap").innerHTML='<div class="empty">No results yet. Finish a typing, reaction, or simulated download test and it will be saved here.</div>';return}
 $("histWrap").innerHTML="<table><tr><th>When</th><th>Test</th><th>Result</th></tr>"
 +histData.slice(0,12).map(function(h){return"<tr><td>"+esc(h.when)+"</td><td>"+esc(h.kind)+"</td><td>"+esc(h.label)+"</td></tr>"}).join("")+"</table>"}
function drawChart(){var cv=$("chart"),ctx=cv.getContext("2d"),W=cv.width,H=cv.height;
 ctx.clearRect(0,0,W,H);ctx.fillStyle="#f4f6f8";ctx.fillRect(0,0,W,H);
 var typing=histData.filter(function(h){return h.kind==="Typing"}).slice(0,12).reverse();
 ctx.fillStyle="#5d7282";ctx.font="13px Arial";ctx.textAlign="left";
 ctx.fillText("Typing WPM history",10,20);
 if(!typing.length){ctx.fillText("No typing results yet — the chart will appear here.",10,48);return}
 var max=Math.max.apply(null,typing.map(function(h){return h.value}).concat([40]));
 var bw=Math.min(38,(W-40)/typing.length-8);
 typing.forEach(function(h,i){var bh=(H-70)*h.value/max,x=24+i*(bw+8),y=H-34-bh;
  ctx.fillStyle="#ffb703";ctx.fillRect(x,y,bw,bh);
  ctx.fillStyle="#17242e";ctx.textAlign="center";ctx.fillText(h.value,x+bw/2,y-5)});
 ctx.strokeStyle="#b9c9d6";ctx.beginPath();ctx.moveTo(14,H-34);ctx.lineTo(W-10,H-34);ctx.stroke()}
$("clearHist").addEventListener("click",function(){histData=[];reactions=[];saveHist();renderHist();
 $("reactLast").textContent="—";$("reactBest").textContent="—";$("reactAvg").textContent="—"});
try{histData=JSON.parse(localStorage.getItem(KEY)||"[]")}catch(e){histData=[]}
if(!Array.isArray(histData))histData=[];
newPassage();renderHist();
window.APP={typingStats:typingStats,reactionStats:reactionStats,PASSAGES:PASSAGES,
 getHistory:function(){return histData}};
