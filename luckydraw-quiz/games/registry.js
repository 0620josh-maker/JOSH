/* 조별게임 목록. 새 게임은 여기에 한 줄 추가하고 games/ 폴더에 진행자 페이지와 휴대폰 페이지를 만듭니다. (games/README.md 참고) */
window.GAMES=[
  {id:'award',name:'올해의 CMO상',icon:'🏆',desc:'개인상 5개 → 팀상 2개 순서로 휴대폰 투표를 받고, 득표 TOP 3를 발표합니다. 개인상은 본인에게, 팀상은 소속팀에 투표할 수 없어요.',
   admin:'games/award.html',screen:'games/award.html?view=screen',play:'games/award-play.html'},
  {id:'zoom',name:'27년의 히트상품! 나야나!',icon:'🔍',desc:'확대된 제품 이미지가 5단계로 점점 넓어집니다. 가장 먼저 정답 버튼을 누른 조가 구두로 답하고, 진행자가 인정하면 점수(10→2점)를 얻습니다.',
   admin:'games/zoom.html',screen:'games/zoom.html?view=screen',play:'games/zoom-play.html'},
  {id:'quiz',name:'인물퀴즈',icon:'🧑‍🎤',desc:'힌트 5개가 하나씩 열리고, 빨리 맞힐수록 높은 점수(10→2점). 조에서 1명이 응답하면 조 응답 마감.',
   admin:'games/quiz.html',screen:'games/quiz.html?view=screen',play:'games/quiz-play.html'}
];
