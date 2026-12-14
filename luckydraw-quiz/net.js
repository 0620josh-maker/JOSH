/* 실시간 통신: 공개 MQTT 브로커(WebSocket). ?mock 이면 같은 브라우저 내 BroadcastChannel (로컬 테스트용) */
window.Net=(function(){
  var BROKERS=['wss://broker.hivemq.com:8884/mqtt','wss://broker.emqx.io:8084/mqtt','wss://test.mosquitto.org:8081/mqtt'];
  function rid(n){var a=new Uint8Array(n),s='',k='abcdefghjkmnpqrstuvwxyz23456789';crypto.getRandomValues(a);for(var i=0;i<n;i++)s+=k[a[i]%k.length];return s}
  function open(room,handler,status){
    var prefix='lkqz/v1/'+room+'/';
    var mock=/[?&]mock\b/.test(location.search);
    if(mock){
      var bc=new BroadcastChannel('qzmock-'+room),RK='qzmock-ret-'+room;
      bc.onmessage=function(e){var m=e.data;try{handler(m.t,m.o)}catch(x){}};
      setTimeout(function(){status('on');try{var r=JSON.parse(localStorage.getItem(RK)||'{}');Object.keys(r).forEach(function(t){handler(t,r[t])})}catch(e){}},50);
      return{pub:function(t,o,retain){
        if(retain){try{var r=JSON.parse(localStorage.getItem(RK)||'{}');r[t]=o;localStorage.setItem(RK,JSON.stringify(r))}catch(e){}}
        bc.postMessage({t:t,o:o})},close:function(){bc.close()},id:rid(8)};
    }
    var cl=null,bi=0,closed=false,ok=false,timer=null,queue=[];
    function connect(){
      if(closed)return;
      if(typeof mqtt==='undefined'){status('lib');return}
      status('connecting');ok=false;
      try{cl&&cl.end(true)}catch(e){}
      cl=mqtt.connect(BROKERS[bi%BROKERS.length],{clientId:'qz'+rid(10),clean:true,keepalive:30,reconnectPeriod:2500,connectTimeout:8000});
      cl.on('connect',function(){ok=true;clearTimeout(timer);cl.subscribe(prefix+'#',{qos:1});status('on');queue.splice(0).forEach(function(q){q()})});
      cl.on('close',function(){if(ok){ok=false;status('off')}});
      cl.on('message',function(t,m){try{var s=m.toString();handler(t.slice(prefix.length),s?JSON.parse(s):null)}catch(e){}});
      clearTimeout(timer);timer=setTimeout(function(){if(!ok&&!closed){bi++;connect()}},10000);
    }
    connect();
    return{pub:function(t,o,retain,q1){
      var f=function(){try{cl.publish(prefix+t,o===null?'':JSON.stringify(o),{qos:q1?1:0,retain:!!retain})}catch(e){}};
      if(ok)f();else queue.push(f)},
      close:function(){closed=true;try{cl.end(true)}catch(e){}},id:rid(8)};
  }
  return{open:open,rid:rid};
})();
