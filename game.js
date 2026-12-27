(() => {
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const overlay = document.getElementById("overlay");
  const title = document.getElementById("overlay-title");
  const copy = document.getElementById("overlay-copy");
  const kicker = document.getElementById("overlay-kicker");
  const icon = document.getElementById("overlay-icon");
  const startButton = document.getElementById("start-button");
  const scoreEl = document.getElementById("score");
  const bestEl = document.getElementById("best");
  const statusEl = document.getElementById("game-status");
  const noteEl = document.getElementById("difficulty-note");
  const SIZE = 20;
  const CELL = canvas.width / SIZE;
  const speeds = { easy: 175, normal: 120, hard: 78 };
  const notes = { easy: "A relaxed pace. Find your rhythm.", normal: "A little pressure. Stay focused.", hard: "No room for hesitation." };
  let difficulty = "easy", snake, direction, nextDirection, food, score, best = 0, timer = null, state = "ready";
  try { best = Number(localStorage.getItem("slc-snake-best")) || 0; } catch (_) {}
  bestEl.textContent = String(best).padStart(3, "0");

  function reset() {
    snake = [{x:9,y:10},{x:8,y:10},{x:7,y:10}];
    direction = {x:1,y:0}; nextDirection = {x:1,y:0};
    score = 0; scoreEl.textContent = "000"; placeFood(); draw();
  }
  function placeFood() {
    do { food = {x:Math.floor(Math.random()*SIZE),y:Math.floor(Math.random()*SIZE)}; }
    while (snake.some(p => p.x === food.x && p.y === food.y));
  }
  function draw() {
    ctx.fillStyle = "#0b120f"; ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.strokeStyle = "rgba(139,170,143,.075)"; ctx.lineWidth = 1;
    for(let i=0;i<=SIZE;i++){ctx.beginPath();ctx.moveTo(i*CELL,0);ctx.lineTo(i*CELL,canvas.height);ctx.stroke();ctx.beginPath();ctx.moveTo(0,i*CELL);ctx.lineTo(canvas.width,i*CELL);ctx.stroke();}
    ctx.save(); ctx.shadowColor = "#ffc76b"; ctx.shadowBlur = 20; ctx.fillStyle="#ffc76b";
    ctx.beginPath(); ctx.arc((food.x+.5)*CELL,(food.y+.5)*CELL,CELL*.24,0,Math.PI*2); ctx.fill(); ctx.restore();
    snake.forEach((p,i)=>{const inset=i===0?2.5:3.5;ctx.fillStyle=i===0?"#c9ff8b":i<3?"#9bdc65":"#72b64b";roundRect(ctx,p.x*CELL+inset,p.y*CELL+inset,CELL-inset*2,CELL-inset*2,5);});
    const head=snake[0];ctx.fillStyle="#20351b";const eyeSize=3.2;
    if(direction.x!==0){ctx.fillRect((head.x+.5)*CELL+direction.x*5-2,(head.y+.5)*CELL-5,eyeSize,eyeSize);ctx.fillRect((head.x+.5)*CELL+direction.x*5-2,(head.y+.5)*CELL+2,eyeSize,eyeSize);}
    else{ctx.fillRect((head.x+.5)*CELL-5,(head.y+.5)*CELL+direction.y*5-2,eyeSize,eyeSize);ctx.fillRect((head.x+.5)*CELL+2,(head.y+.5)*CELL+direction.y*5-2,eyeSize,eyeSize);}
  }
  function roundRect(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r);c.fill();}
  function showOverlay(k,t,c,i,b){kicker.textContent=k;title.textContent=t;copy.textContent=c;icon.textContent=i;startButton.innerHTML=b;overlay.classList.remove("hidden");}
  function hideOverlay(){overlay.classList.add("hidden");}
  function start(){if(state==="running")return;if(state==="ready"||state==="over")reset();state="running";statusEl.textContent="● IN PROGRESS";hideOverlay();clearInterval(timer);timer=setInterval(tick,speeds[difficulty]);}
  function pause(){if(state!=="running")return;state="paused";clearInterval(timer);statusEl.textContent="PAUSED";showOverlay("TAKE A BREATHER","Game paused","Your run is safe. Pick up where you left off when you're ready.","Ⅱ","Resume game <span>↗</span>");}
  function end(){state="over";clearInterval(timer);statusEl.textContent="RUN COMPLETE";showOverlay("RUN COMPLETE","Nice run.","You scored "+score+" points. Every round is a chance to beat your best.","↗","Play again <span>↗</span>");}
  function tick(){direction=nextDirection;const head={x:snake[0].x+direction.x,y:snake[0].y+direction.y};const eating=head.x===food.x&&head.y===food.y;const body=eating?snake:snake.slice(0,-1);
    if(head.x<0||head.x>=SIZE||head.y<0||head.y>=SIZE||body.some(p=>p.x===head.x&&p.y===head.y)){end();return;}
    snake.unshift(head);if(eating){score+=10;scoreEl.textContent=String(score).padStart(3,"0");if(score>best){best=score;bestEl.textContent=String(best).padStart(3,"0");try{localStorage.setItem("slc-snake-best",String(best));}catch(_){}}placeFood();}else snake.pop();draw();
  }
  function setDirection(name){const dirs={up:{x:0,y:-1},down:{x:0,y:1},left:{x:-1,y:0},right:{x:1,y:0}};const d=dirs[name];if(!d)return;if(d.x===-direction.x&&d.y===-direction.y)return;nextDirection=d;if(state==="ready")start();}
  document.addEventListener("keydown",e=>{const keys={ArrowUp:"up",w:"up",ArrowDown:"down",s:"down",ArrowLeft:"left",a:"left",ArrowRight:"right",d:"right"};if(keys[e.key]){e.preventDefault();setDirection(keys[e.key]);}if(e.code==="Space"){e.preventDefault();if(state==="running")pause();else start();}if(e.key.toLowerCase()==="r"){e.preventDefault();clearInterval(timer);state="ready";reset();statusEl.textContent="READY WHEN YOU ARE";showOverlay("SLC ARCADE / 001","Ready to play?","Collect the glowing dots. Avoid the walls and your own tail.","↗","Start game <span>↗</span>");}});
  startButton.addEventListener("click",start);
  document.getElementById("restart-button").addEventListener("click",()=>{clearInterval(timer);state="ready";reset();statusEl.textContent="READY WHEN YOU ARE";showOverlay("FRESH START","Ready to play?","A clean slate. Go make this one count.","↗","Start game <span>↗</span>");});
  document.querySelectorAll(".difficulty").forEach(btn=>btn.addEventListener("click",()=>{if(state==="running")pause();difficulty=btn.dataset.level;document.querySelectorAll(".difficulty").forEach(b=>b.classList.toggle("active",b===btn));noteEl.textContent=notes[difficulty];if(state==="paused")statusEl.textContent="PAUSED";}));
  document.querySelectorAll("[data-dir]").forEach(btn=>btn.addEventListener("click",()=>setDirection(btn.dataset.dir)));
  reset();
})();