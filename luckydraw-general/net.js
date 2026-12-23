/* 실시간 통신: 공개 MQTT 브로커 2곳에 동시에 연결(한쪽이 막혀도 동작).
   ?mock 이면 같은 브라우저 내 BroadcastChannel (로컬 테스트용), ?broker=ws://host:port 이면 그 브로커만 사용(테스트용) */
window.Net=(function(){
  var BROKERS=['wss://broker.hivemq.com:8884/mqtt','wss://broker.emqx.io:8084/mqtt'];
  function rid(n){var a=new Uint8Array(n),s='',k='abcdefghjkmnpqrstuvwxyz23456789';crypto.getRandomValues(a);for(var i=0;i<n;i++)s+=k[a[i]%k.length];return s}
  function open(room,handler,status){
    var prefix='lkqz/v2/'+room+'/';
    var mock=/[?&]mock\b/.test(location.search);
    if(mock){
      var bc=new BroadcastChannel('qzmock-'+room),RK='qzmock-ret-'+room;
      bc.onmessage=function(e){var m=e.data;try{handler(m.t,m.o)}catch(x){}};
      setTimeout(function(){status('on');try{var r=JSON.parse(localStorage.getItem(RK)||'{}');Object.keys(r).forEach(function(t){handler(t,r[t])})}catch(e){}},50);
      return{pub:function(t,o,retain){
        if(retain){try{var r=JSON.parse(localStorage.getItem(RK)||'{}');r[t]=o;localStorage.setItem(RK,JSON.stringify(r))}catch(e){}}
        bc.postMessage({t:t,o:o})},close:function(){bc.close()},id:rid(8),info:function(){return'mock'}};
    }
    var qb=(location.search.match(/[?&]broker=([^&]+)/)||[])[1];
    var urls=qb?decodeURIComponent(qb).split(','):BROKERS;
    var cls=[],seen={},seenQ=[],lastTs={},closed=false,queue=[],cur='';
    function anyOk(){return cls.some(function(c){return c.ok})}
    function upd(){
      var n=cls.filter(function(c){return c.ok}).length,s=n?'on':(typeof mqtt==='undefined'?'lib':'connecting');
      var key=s+n;if(key===cur)return;cur=key;
      if(n)queue.splice(0).forEach(function(q){q()});
      try{status(s,n,cls.length)}catch(e){}
    }
    function onMsg(t,m){
      try{
        var s=m.toString();if(!s)return;
        var w=JSON.parse(s),rel=t.slice(prefix.length);
        if(w&&w.i&&w.d!==undefined){
          if(seen[w.i])return;seen[w.i]=1;seenQ.push(w.i);if(seenQ.length>800){delete seen[seenQ.shift()]}
          if(w.r&&w.ts){if(lastTs[rel]&&w.ts<lastTs[rel])return;lastTs[rel]=w.ts}   // 상태(retained) 메시지만: 늦게 도착한 오래된 것은 무시
          handler(rel,w.d);
        }
      }catch(e){}
    }
    function mk(url){
      var c={ok:false,cl:null};
      if(typeof mqtt==='undefined'){return c}
      c.cl=mqtt.connect(url,{clientId:'qz'+rid(10),clean:true,keepalive:30,reconnectPeriod:3000,connectTimeout:10000});
      c.cl.on('connect',function(){c.ok=true;c.cl.subscribe(prefix+'#',{qos:1});upd()});
      c.cl.on('close',function(){c.ok=false;upd()});
      c.cl.on('error',function(){});
      c.cl.on('message',onMsg);
      return c;
    }
    urls.forEach(function(u){cls.push(mk(u))});
    upd();
    var cnt=0;
    return{
      pub:function(t,o,retain,q1){
        var f=function(){
          var w=JSON.stringify({i:rid(6)+(cnt++),ts:Date.now(),r:retain?1:0,d:o});
          cls.forEach(function(c){if(c.ok){try{c.cl.publish(prefix+t,w,{qos:q1?1:0,retain:!!retain})}catch(e){}}});
        };
        if(anyOk())f();else queue.push(f);
      },
      close:function(){closed=true;cls.forEach(function(c){try{c.cl&&c.cl.end(true)}catch(e){}})},
      id:rid(8),
      info:function(){return cls.filter(function(c){return c.ok}).length+'/'+cls.length}
    };
  }
  return{open:open,rid:rid};
})();
