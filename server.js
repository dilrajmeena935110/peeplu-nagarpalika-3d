
const express=require('express'),http=require('http'),{WebSocketServer,WebSocket}=require('ws'),crypto=require('crypto');
const app=express(),server=http.createServer(app),wss=new WebSocketServer({server,maxPayload:8192});
app.use('/three',express.static(require('path').join(__dirname,'node_modules/three/build')));
app.use(express.static('public'));
const rooms=new Map();
function send(ws,obj){if(ws.readyState===WebSocket.OPEN)ws.send(JSON.stringify(obj))}
function broadcast(room,obj,except){for(const c of room.values())if(c.ws!==except)send(c.ws,obj)}
wss.on('connection',ws=>{
 let room=null,id=null,entry=null,rate=0,last=Date.now();
 ws.on('message',raw=>{try{
  let now=Date.now();if(now-last>1000){rate=0;last=now}if(++rate>80)return;
  const m=JSON.parse(raw);
  if(m.type==='join'&&!room){
   let code=String(m.room||'').toUpperCase();if(!/^[A-Z0-9]{6,16}$/.test(code))return send(ws,{type:'error',message:'Room code 6–16 letters/numbers'});
   if(!rooms.has(code))rooms.set(code,new Map());room=rooms.get(code);
   if(room.size>=8){room=null;return send(ws,{type:'error',message:'Room full'});}
   id=crypto.randomUUID();entry={ws,id,name:String(m.name||'Player').slice(0,20),avatar:Math.max(0,Math.min(3,Number(m.avatar)||0)),x:0,z:0,rot:0};
   send(ws,{type:'welcome',id,players:[...room.values()].map(({ws,...p})=>p)});
   room.set(id,entry);broadcast(room,{type:'join',player:{id,name:entry.name,avatar:entry.avatar,x:0,z:0,rot:0}},ws);
  }else if(room&&m.type==='move'){
   if(![m.x,m.z,m.rot].every(Number.isFinite))return;
   entry.x=Math.max(-70,Math.min(70,m.x));entry.z=Math.max(-70,Math.min(70,m.z));entry.rot=m.rot;
   broadcast(room,{type:'move',id,x:entry.x,z:entry.z,rot:entry.rot},ws);
  }else if(room&&m.type==='signal'&&room.has(m.to)){
   send(room.get(m.to).ws,{type:'signal',from:id,data:m.data});
  }
 }catch(e){}});
 ws.on('close',()=>{if(room&&id){room.delete(id);broadcast(room,{type:'leave',id});for(const [k,v] of rooms)if(v===room&&!v.size)rooms.delete(k);}});
});
server.listen(process.env.PORT||3000,'0.0.0.0',()=>console.log('Peeplu server listening on port '+(process.env.PORT||3000)));
