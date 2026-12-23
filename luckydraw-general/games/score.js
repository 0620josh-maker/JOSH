/* 조별 누적 점수 공유 장부. 모든 게임이 자기 점수를 여기에 적고, 화면 우측 점수판은 모든 게임의 합을 보여줍니다.
   같은 브라우저(허브 PC와 발표 창)의 localStorage를 쓰므로 별도 통신이 필요 없습니다. 조 이름으로 합산합니다. */
(function(){
'use strict';
var P='lk.sc.';
window.LKS={
  /* 이 게임의 조별 점수를 기록 */
  set:function(room,id,names,sc){
    if(!room||!id||!names)return;
    try{localStorage.setItem(P+room+'.'+id,JSON.stringify({n:names,s:sc}))}catch(e){}
  },
  /* 다른 게임들의 점수 합 (names 순서대로) */
  others:function(room,id,names){
    var out=(names||[]).map(function(){return 0});
    if(!room)return out;
    try{
      for(var i=0;i<localStorage.length;i++){
        var k=localStorage.key(i);
        if(k.indexOf(P+room+'.')!==0||k===P+room+'.'+id)continue;
        var o=JSON.parse(localStorage.getItem(k));if(!o||!o.n||!o.s)continue;
        o.n.forEach(function(n,j){var t=names.indexOf(n);if(t>=0)out[t]+=(+o.s[j]||0)});
      }
    }catch(e){}
    return out;
  },
  /* 다른 창에서 점수가 바뀌면 호출 */
  watch:function(cb){
    window.addEventListener('storage',function(e){if(e.key&&e.key.indexOf(P)===0)cb()});
  }
};
})();
