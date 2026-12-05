const $=id=>document.getElementById(id);
let candles=[];
function makeData(){
  const tf=$("timeframe").value;
  const seed={ "1m":1.0842,"5m":1.0915,"15m":1.1024,"1h":1.0768,"4h":1.1210 }[tf];
  let p=seed; candles=[];
  for(let i=0;i<48;i++){
    const drift=Math.sin(i*.42)*.00012+(Math.random()-.49)*.00032;
    const open=p, close=p+drift, high=Math.max(open,close)+Math.random()*.00018, low=Math.min(open,close)-Math.random()*.00018;
    candles.push({open,close,high,low}); p=close;
  }
  render();
}
function ema(values,period){let k=2/(period+1),v=values[0];for(let i=1;i<values.length;i++)v=values[i]*k+v*(1-k);return v}
function rsi(values,period=14){let gains=0,losses=0;for(let i=values.length-period;i<values.length;i++){let d=values[i]-values[i-1];if(d>0)gains+=d;else losses-=d}if(losses===0)return 100;let rs=(gains/period)/(losses/period);return 100-100/(1+rs)}
function render(){
 const closes=candles.map(c=>c.close), last=closes.at(-1), e9=ema(closes,9),e21=ema(closes,21),rv=rsi(closes);
 $("price").textContent=last.toFixed(5);$("ema9").textContent=e9.toFixed(5);$("ema21").textContent=e21.toFixed(5);$("rsi").textContent=rv.toFixed(1);
 const bullish=e9>e21&&rv>50,bearish=e9<e21&&rv<50;
 const t=$("trend");t.textContent=bullish?"BULLISH":bearish?"BEARISH":"WAIT";t.className="status "+(bullish?"bull":bearish?"bear":"wait");
 $("trendNote").textContent=bullish?"Demo indicators lean upward":bearish?"Demo indicators lean downward":"Indicators are mixed";
 $("support").textContent=Math.min(...candles.slice(-12).map(c=>c.low)).toFixed(5);
 $("resistance").textContent=Math.max(...candles.slice(-12).map(c=>c.high)).toFixed(5);
 $("change").textContent="Sample data · not live";
 drawChart();
}
function drawChart(){
 const canvas=$("chart"),rect=canvas.getBoundingClientRect(),dpr=window.devicePixelRatio||1;
 canvas.width=rect.width*dpr;canvas.height=rect.height*dpr;
 const ctx=canvas.getContext("2d");ctx.scale(dpr,dpr);
 const w=rect.width,h=rect.height,pad=12;
 const min=Math.min(...candles.map(c=>c.low)),max=Math.max(...candles.map(c=>c.high)),range=max-min||1;
 const y=v=>h-pad-(v-min)/range*(h-pad*2),step=(w-pad*2)/candles.length;
 ctx.strokeStyle="#263449";ctx.lineWidth=1;
 for(let i=0;i<4;i++){let yy=pad+i*(h-pad*2)/3;ctx.beginPath();ctx.moveTo(0,yy);ctx.lineTo(w,yy);ctx.stroke()}
 candles.forEach((c,i)=>{let x=pad+i*step+step/2,up=c.close>=c.open;ctx.strokeStyle=up?"#4ade80":"#fb7185";ctx.fillStyle=ctx.strokeStyle;ctx.beginPath();ctx.moveTo(x,y(c.high));ctx.lineTo(x,y(c.low));ctx.stroke();let top=Math.min(y(c.open),y(c.close)),bh=Math.max(2,Math.abs(y(c.open)-y(c.close)));ctx.fillRect(x-step*.28,top,step*.56,bh)});
}
$("refresh").addEventListener("click",makeData);$("timeframe").addEventListener("change",makeData);
function timer(){let seconds=60-(Math.floor(Date.now()/1000)%60);$("timer").textContent="00:"+String(seconds).padStart(2,"0")}
setInterval(timer,250);timer();makeData();window.addEventListener("resize",drawChart);