/* “How Korean Are You?” quiz — ported from korean-culture-book/quiz-app
   (10 questions, EN/KO, best score kept in localStorage, progress in sessionStorage).
   PROMO note: the result-screen Kindle CTA says FREE Dec 21–23 (PST) for the
   “Let’s Eat Sometime” Means Goodbye launch promotion; after Dec 24, 2026 KST
   revert bookCta.en/ko to the regular $4.99 line. */
(function(){
  'use strict';

  var LETTERS = ['A','B','C','D'];
  var N = 10;

  var ICON = {
    arrow: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13"/><path d="M13 6l6 6-6 6"/></svg>',
    check: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 12.5l5 5 10-11"/></svg>',
    cross: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    replay: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.5-5.8"/><path d="M4 4v5h5"/></svg>',
    ext: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7"/><path d="M8 7h9v9"/></svg>'
  };

  /* ---------- the ten questions (from the book's rules #1 #3 #10 #11 #22 #24 #26 #28 #44 #46) ---------- */
  var QUIZ = [
    {
      rule: 1,
      part: { en: 'Food & Drink', ko: '음식과 술자리' },
      q: {
        en: 'Your new Korean colleague walks you to the elevator after a great meeting, smiles warmly and says, “Let’s eat sometime!” What did they just mean?',
        ko: '미팅을 멋지게 마치고, 새로 만난 한국 동료가 엘리베이터까지 배웅하며 다정하게 말합니다. “언제 밥 한번 먹자고요!” 무슨 뜻일까요?'
      },
      opts: [
        { en: 'A real dinner invitation — pull out your calendar', ko: '진짜 저녁 약속 — 달력부터 꺼내 본다' },
        { en: 'A warm goodbye — “I like you. Stay in touch.”', ko: '날짜 없는 따뜻한 작별 인사 — “좋아요. 연락해요.”' },
        { en: 'A hint that you owe them a meal next', ko: '다음엔 네가 한턱 내라는 뜻' },
        { en: 'An invitation to the next team dinner', ko: '다음 팀 회식에 오라는 초대' }
      ],
      a: 1,
      ex: {
        en: [
          'It’s eonje bap hanbeon meokja — “when, let’s eat rice once.” No day, no time, no restaurant: that missing detail is the signal.',
          'Pull out your calendar and you’ve taken a goodbye literally. The perfect reply is the same energy: “Yes, let’s! Stay in touch!”'
        ],
        ko: [
          '‘언제 밥 한번 먹자’에는 날짜도, 시간도, 식당도 없습니다. 그 빠진 디테일이 바로 신호예요.',
          '달력을 꺼내면 작별 인사를 곧이곧대로 받아들인 것. “그래요, 연락해요!”라고 같은 온도로 받아 주면 됩니다.'
        ]
      },
      ph: {
        hangul: '언제 밥 한번 먹자',
        roman: 'eonje bap hanbeon meokja',
        lit: { en: '“When, let’s eat rice once.”', ko: '“언제, 밥 한 번 먹자.”' },
        real: { en: '“I like you. Goodbye for now.”', ko: '“호감이에요. 오늘은 여기서 따뜻하게 안녕.”' }
      }
    },
    {
      rule: 3,
      part: { en: 'Food & Drink', ko: '음식과 술자리' },
      q: {
        en: 'It’s Friday hoesik and your soju glass is empty. Is it OK to pour yourself a shot?',
        ko: '금요일 회식, 소주잔이 비었습니다. 스스로 따라 마셔도 될까요?'
      },
      opts: [
        { en: 'Sure — it’s your glass', ko: '당연하죠 — 내 잔은 내가 따르는 거죠' },
        { en: 'No — pour your neighbor’s glass first, and they’ll pour yours back', ko: '아니요 — 옆 사람 잔을 먼저 채우면, 그쪽이 다시 따라 줍니다' },
        { en: 'No — only the server may pour', ko: '아니요 — 서버만 술을 따를 수 있어요' },
        { en: 'Sure — but only after shouting “jjan!”', ko: '네 — “짠!” 하고 건배사를 외친 뒤에만' }
      ],
      a: 1,
      ex: {
        en: [
          'Pouring your own is jajak — at a group dinner it quietly announces, “nobody here is looking after me.” Your glass is everyone else’s job.',
          'So use the silent trade: fill your neighbor’s glass. Nine times out of ten, the bottle boomerangs right back to you.'
        ],
        ko: [
          '자기 잔은 자작 — 회식 자리에서 “아무도 날 챙겨 주지 않네”라고 말하는 셈입니다. 잔은 서로 채워 주는 거예요.',
          '조용한 거래를 써 보세요. 옆 사람 잔을 채우면 열에 아홉은 그 소주병을 그대로 돌려준답니다.'
        ]
      },
      ph: {
        hangul: '자작',
        roman: 'jajak',
        lit: { en: '“Self-pouring.”', ko: '“스스로 따른다.”' },
        real: { en: '“Nobody’s looking after me.” Avoid at group dinners.', ko: '“아무도 날 챙겨 주지 않는다.” 회식에서는 금지.' }
      }
    },
    {
      rule: 10,
      part: { en: 'Cafés & Delivery', ko: '카페와 배달' },
      q: {
        en: 'In a Seoul café, the only free table holds just a MacBook and an iPhone — nobody is sitting there. Why?',
        ko: '서울 카페, 유일하게 비어 있는 테이블 위에 맥북과 아이폰만 덩그러니 놓여 있습니다. 왜일까요?'
      },
      opts: [
        { en: 'The owner rushed off and forgot them', ko: '주인이 급히 나가며 두고 간 것' },
        { en: 'It’s a seat reservation — jari matgi', ko: '자리 맡기 — 이미 주인이 있는 자리' },
        { en: 'The café puts out laptops as decor', ko: '카페가 분위기용으로 놓아 둔 소품' },
        { en: 'A warning from the café about theft', ko: '도난주의를 알리는 카페 측 안내' }
      ],
      a: 1,
      ex: {
        en: [
          'A laptop says taken, not steal me. The ranking goes: tissue pack (weak) < tumbler (respectable) < laptop (official) < laptop plus open textbook (basically a property deed).',
          'It works because a packed café has a dozen witnesses. But a laptop only buys a bathroom break — passport, wallet and phone still go with you.'
        ],
        ko: [
          '노트북은 ‘가져가세요’가 아니라 ‘주인 있음’ 표시입니다. 휴지뭉치(약함) < 텀블러(제법) < 노트북(공식) < 펼친 책까지(사실상 등기권).',
          '만원 카페엔 목격자가 열 명 넘게 있으니 통하는 거죠. 다만 화장실까지가 한계 — 여권·지갑·휴대폰은 꼭 챙기세요.'
        ]
      },
      ph: {
        hangul: '자리 맡기',
        roman: 'jari matgi',
        lit: { en: '“Holding a seat.”', ko: '“자리를 맡다.”' },
        real: { en: 'The quiet competitive sport of busy cafés.', ko: '붐비는 카페의 조용한 경쟁 종목.' }
      }
    },
    {
      rule: 11,
      part: { en: 'Cafés & Delivery', ko: '카페와 배달' },
      q: {
        en: 'Minus 10°C, wind cutting through your coat. What is the Korean commuter next to you holding?',
        ko: '영하 10도의 한파, 코트를 뚫는 바람. 옆에 선 한국인 통근자의 손에 들린 음료는?'
      },
      opts: [
        { en: 'A hot Americano — “tteu-a”', ko: '뜨거운 아메리카노 — “뜨아”' },
        { en: 'An iced Americano — “a-a”', ko: '아이스 아메리카노 — “아아”' },
        { en: 'Hot barley tea in a thermos', ko: '보온병에 담긴 따뜻한 보리차' },
        { en: 'A hot sweet-potato latte', ko: '따끈한 고구마 라테' }
      ],
      a: 1,
      ex: {
        en: [
          'Eoljuga — “iced Americano, even if I freeze to death.” Even in winter, Starbucks Korea said about 61% of the drinks it sold were iced.',
          'Subways are hot, offices are hot, the padded coat is thick — and an iced coffee can be finished in five minutes. Ppalli-ppalli, even in a cup.'
        ],
        ko: [
          '얼죽아 — ‘얼어 죽어도 아이스 아메리카노’. 스타벅스 코리아에 따르면 겨울에도 판매 음료의 약 61%가 아이스였습니다.',
          '지하철도 사무실도 덥고, 패딩은 두껍고, 아이스는 5분이면 다 마시니까요. 컵 한 잔에도 빨리빨리.'
        ]
      },
      ph: {
        hangul: '얼죽아',
        roman: 'eoljuga',
        lit: { en: '“Freeze-die-iced Americano.”', ko: '“얼어 죽어도 아이스 아메리카노.”' },
        real: { en: '“Iced, even if I freeze to death.” A lifestyle.', ko: '“얼어 죽어도 아이스.” 하나의 생활 방식.' }
      }
    },
    {
      rule: 22,
      part: { en: 'Talk Like a Korean', ko: '한국인의 말투' },
      q: {
        en: 'The little yellow “1” beside your KakaoTalk message has just vanished. Still no reply. What happened?',
        ko: '카카오톡 메시지 옆의 노란 숫자 ‘1’이 사라졌습니다. 그런데 답장은 아직 없어요. 무슨 뜻일까요?'
      },
      opts: [
        { en: 'They blocked you', ko: '상대가 나를 차단했다' },
        { en: 'The message never sent', ko: '메시지 전송에 실패했다' },
        { en: 'They read it — and haven’t replied yet', ko: '상대가 읽었다 — 아직 답장 전이다' },
        { en: 'The “1” is a one-hour reply timer', ko: '‘1’은 1시간 답장 타이머다' }
      ],
      a: 2,
      ex: {
        en: [
          'The “1” counts who hasn’t opened the chat yet. When it vanishes, they’ve read your message — no “seen” label, just 1 or gone.',
          'Read but unanswered is ilkssip, “read-and-ignore.” Don’t count minutes, though: a lingering 1 usually means busy, not rude.'
        ],
        ko: [
          '‘1’은 아직 채팅방을 열지 않은 사람의 수. 사라졌다면 상대가 읽은 겁니다. ‘읽음’ 표시 대신 1이 있거나, 없거나.',
          '읽고도 답하지 않은 건 읽씹. 그래도 분 단위로 세지 마세요. 오래 남은 1은 무례가 아니라 바쁘다는 뜻일 때가 많아요.'
        ]
      },
      ph: {
        hangul: '읽씹',
        roman: 'ilkssip',
        lit: { en: '“Read-chew” — read and ignore.', ko: '“읽고 씹다” — 읽고 무시하기.' },
        real: { en: '“I saw it. I’m not answering.”', ko: '“봤어요. 지금은 답 안 할래요.”' }
      }
    },
    {
      rule: 24,
      part: { en: 'Talk Like a Korean', ko: '한국인의 말투' },
      q: {
        en: 'Your boss replies to your message. Which is the colder brush-off: “ㅋㅋ” or “ㅋ”?',
        ko: '상사에게 메시지를 보냈더니 답장이 왔습니다. 더 차가운 거절·거리감은 어느 쪽일까요: “ㅋㅋ”일까요, “ㅋ”일까요?'
      },
      opts: [
        { en: '“ㅋ” — one lonely k is flat and cold', ko: '“ㅋ” — 외로운 k 하나는 싸늘합니다' },
        { en: '“ㅋㅋ” — two is already a cold “k”', ko: '“ㅋㅋ” — 두 글자도 이미 차가운 “ㅋ”' },
        { en: 'Neither — both just mean “haha”', ko: '둘 다 그냥 “하하”라는 뜻' },
        { en: 'Neither — laughing at your boss is rude', ko: '상사에게 웃음 표시는 무례해서 둘 다 안 됩니다' }
      ],
      a: 0,
      ex: {
        en: [
          'ㅋ is a volume knob: one is flat and sarcastic — the Korean “k.” with a period. Two is a polite “ok,” four is “okay!”',
          'The safe default is ㅋㅋㅋ or ㅋㅋㅋㅋ. Never send a lonely ㅋ unless you mean to sound unimpressed.'
        ],
        ko: [
          'ㅋ은 음량 조절기입니다. 하나는 담담하고 비꼬는 느낌 — 마침표 찍은 “ㅋ.”과 같아요. 둘은 정중한 “ㅇㅋ”, 넷은 “좋아요!”',
          '안전한 기본값은 ㅋㅋㅋ, ㅋㅋㅋㅋ. 무관심을 표현할 게 아니면 외로운 ㅋ 하나는 절대 보내지 마세요.'
        ]
      },
      ph: {
        hangul: 'ㅋㅋㅋ',
        roman: 'keukeukeu',
        lit: { en: 'The “k” laugh.', ko: '‘ㅋ’ 소리 웃음.' },
        real: { en: '“Haha!” — scaled by length.', ko: '“하하!” — 길이에 따라 음량이 달라진다.' }
      }
    },
    {
      rule: 26,
      part: { en: 'Talk Like a Korean', ko: '한국인의 말투' },
      q: {
        en: 'A work colleague you barely know is getting married, and you can’t go. What’s the standard wedding cash (축의금)?',
        ko: '친하지 않은 직장 동료가 결혼합니다. 갈 수가 없어요. 축의금은 얼마가 국룰일까요?'
      },
      opts: [
        { en: '10,000 won', ko: '1만 원' },
        { en: '50,000 won', ko: '5만 원' },
        { en: '100,000 won', ko: '10만 원' },
        { en: '200,000 won', ko: '20만 원' }
      ],
      a: 1,
      ex: {
        en: [
          'The formula: gamyeon sip, an gamyeon o — “10 if you go, 5 if you don’t,” in 10,000-won units. Not attending? 50,000 won by transfer.',
          'Attending and eating? 100,000 won is the safe baseline. Close friends give more — and yes, the ledger gets remembered.'
        ],
        ko: [
          '공식은 ‘가면 10, 안 가면 5’ — 1만 원 단위로, 가서 먹으면 10만 원, 안 가면 5만 원(계좌이체).',
          '친한 사이나 가족이라면 더 얹습니다. 그리고 그 장부는 나중에 그대로 돌아옵니다.'
        ]
      },
      ph: {
        hangul: '가면 10, 안 가면 5',
        roman: 'gamyeon sip, an gamyeon o',
        lit: { en: '“If you go, 10; if not, 5.”', ko: '“가면 10, 안 가면 5.”' },
        real: { en: 'The unofficial wedding-cash formula, in 10,000-won units.', ko: '1만 원 단위 축의금 비공식 공식.' }
      }
    },
    {
      rule: 28,
      part: { en: 'City Rules', ko: '도시의 규칙' },
      q: {
        en: 'Rush hour on Line 2, packed car — and one seat sits empty, bright pink. Can you take it?',
        ko: '만원 지하철 2호선, 눈앞에 비어 있는 새빨간 핑크색 좌석! 앉아도 될까요?'
      },
      opts: [
        { en: 'Yes — pink is the lucky seat', ko: '네 — 행운의 분홍 좌석일 뿐' },
        { en: 'Yes — if nobody’s watching', ko: '네 — 아무도 안 볼 때만' },
        { en: 'No — it’s a pregnancy-care seat; leave it empty', ko: '아니요 — 임산부 배려석입니다. 비워 둬야 해요' },
        { en: 'Only if you’re over 65', ko: '65세 이상만 앉을 수 있습니다' }
      ],
      a: 2,
      ex: {
        en: [
          'It’s an imsanbu baeryeoseok, a pregnancy-care seat. It stays empty because early pregnancy doesn’t show — and an empty seat spares someone from having to ask.',
          'Spot a small pink pregnancy badge on a bag? Offer your seat with a gesture, no questions — and never ask whether someone is pregnant.'
        ],
        ko: [
          '임산부 배려석입니다. 초기 임신은 겉으로 티가 안 나서, 자리를 비워 두면 누구도 눈치로 부탁하지 않아도 되니까요.',
          '가방에 작은 분홍색 임산부 배지가 보이면 조용히 자리를 내어 주세요. 묻지 말고, 임신했냐고 직접 묻는 일은 절대 금지!'
        ]
      },
      ph: {
        hangul: '임산부 배려석',
        roman: 'imsanbu baeryeoseok',
        lit: { en: '“Pregnancy-care seat.”', ko: '“임산부 배려석.”' },
        real: { en: 'The pink seat. Leave it empty.', ko: '분홍 좌석. 비워 두세요.' }
      }
    },
    {
      rule: 44,
      part: { en: 'Spooky & Lucky', ko: '미신과 행운' },
      q: {
        en: 'You’re signing a birthday card, and the only pen on the table is red. Your Korean friend gasps. Why?',
        ko: '생일 카드에 사인하려는데, 눈에 보이는 펜이 빨간 펜뿐입니다. 한국인 친구가 화들짝 놀랍니다. 왜일까요?'
      },
      opts: [
        { en: 'Red ink smudges on card stock', ko: '빨간 잉크는 카드지에 번지기 쉽다' },
        { en: 'Red is for the names of the dead — it’s like wishing them gone', ko: '빨간 펜은 죽은 사람의 이름에 쓴다 — 안 좋은 뜻이 된다' },
        { en: 'Red signatures are for teachers only', ko: '빨간 사인은 선생님만 쓰는 것' },
        { en: 'Birthday cards in Korea are always blue', ko: '한국 생일 카드는 원래 파란색' }
      ],
      a: 1,
      ex: {
        en: [
          'Never write a living person’s name in red — red ink belongs to the names of the dead. Even Koreans who swear they don’t believe it won’t do it.',
          'Red for corrections, hearts and dates is fine. It’s the name itself that gives people a chill — when in doubt, switch to blue or black.'
        ],
        ko: [
          '살아 있는 사람의 이름은 빨간 펜으로 쓰지 않습니다. 빨간 이름은 죽은 이의 이름 — 안 좋은 뜻이 된다는 속설이에요.',
          '믿지 않는다고 말하면서도 아무도 하지 않습니다. 밑줄·하트·날짜 표시는 괜찮고, 이름만 검정이나 파랑으로 바꾸면 됩니다.'
        ]
      },
      ph: {
        hangul: '빨간색 이름',
        roman: 'ppalgansaek ireum',
        lit: { en: '“Red name.”', ko: '“빨간 이름.”' },
        real: { en: 'A small curse, by accident.', ko: '무심코 거는 작은 저주.' }
      }
    },
    {
      rule: 46,
      part: { en: 'Spooky & Lucky', ko: '미신과 행운' },
      q: {
        en: 'It’s the morning of the big exam — the Suneung. Which soup does a Korean student absolutely refuse to eat?',
        ko: '중요한 시험 당일 아침, 수능. 한국 학생이 절대 먹지 않는 국은?'
      },
      opts: [
        { en: 'Doenjang-guk — soybean paste soup', ko: '된장국' },
        { en: 'Miyeok-guk — seaweed soup', ko: '미역국' },
        { en: 'Samgye-tang — ginseng chicken soup', ko: '삼계탕' },
        { en: 'Tteok-guk — rice cake soup', ko: '떡국' }
      ],
      a: 1,
      ex: {
        en: [
          'Seaweed is slippery: miyeokguk-eul meokda, “to eat seaweed soup,” is a real idiom for failing the exam. You’d “slip” and go down.',
          'The flip side: sticky yeot taffy and glutinous rice cakes are lucky gifts — so you stick to your dream school. Save the soup for after.'
        ],
        ko: [
          '미역은 미끄러워서 ‘미역국을 먹다’가 곧 ‘시험에 떨어지다’라는 관용구가 됐습니다. 미끄러지면 안 되니까요.',
          '반대로 찰진 엿과 찹쌀떡은 ‘붙으라’는 뜻의 행운 간식. 미역국은 시험이 끝난 뒤에 먹어요.'
        ]
      },
      ph: {
        hangul: '미역국을 먹다',
        roman: 'miyeokguk-eul meokda',
        lit: { en: '“To eat seaweed soup.”', ko: '“미역국을 먹다.”' },
        real: { en: 'To fail an exam.', ko: '시험에 떨어지다.' }
      }
    }
  ];

  var TIERS = [
    {
      max: 4,
      name: { en: 'Seoul Tourist 😅', ko: '서울 관광객 😅' },
      desc: {
        en: 'Palace? Checked. Bibimbap? Checked. Unwritten rules? You walked straight into every one. The good news: this book fixes that in one flight.',
        ko: '궁궐? 봤고. 비빔밥? 먹었고. 불문율? 전부 밟았네요. 다행히 이 책 한 권이면 비행기 한 번에 해결됩니다.'
      }
    },
    {
      max: 7,
      name: { en: 'Nunchi Apprentice 👀', ko: '눈치 견습생 👀' },
      desc: {
        en: 'You read the room more often than not — just don’t send a lonely “ㅋ” to the group chat yet.',
        ko: '눈치는 꽤 늘었습니다. 그래도 단톡방에 외로운 ‘ㅋ’ 하나는 아직 보내지 마세요.'
      }
    },
    {
      max: 10,
      name: { en: 'Certified Korean Insider 🏆', ko: '공인 한국인 인사이더 🏆' },
      desc: {
        en: 'You read the room like a local. Korea would nod approvingly — and probably pour you a glass.',
        ko: '분위기를 현지인처럼 읽습니다. 한국인들이 고개를 끄덕이며 잔을 따라 드릴 겁니다.'
      }
    }
  ];

  var STR = {
    en: {
      top: 'THE UNWRITTEN RULES QUIZ',
      kicker: 'CULTURE QUIZ · 10 QUESTIONS',
      titleHtml: 'How <em>Korean</em><br>Are You?',
      deck: 'Ten everyday moments in Seoul — an elevator goodbye, a café table, a pink subway seat. Pick the move a local would make.',
      meta: ['10 questions', 'about 2 minutes', 'no guidebook needed'],
      start: 'Start the quiz',
      howTitle: 'How it works',
      steps: ['Read the scene.', 'Pick the move a local would make.', 'Get the rule, the reason, and the Korean phrase.'],
      credit: 'From the book “Let’s Eat Sometime” Means Goodbye — 50 Unwritten Rules of Everyday Korea No Guidebook Will Tell You, by Levenspiel ESP.',
      best: function(n){ return '🏆 Personal best: ' + n + ' / 10'; },
      qcount: function(i){ return 'Question ' + (i < 10 ? '0' + i : i) + ' / 10'; },
      ruleTag: function(q){ return 'Rule #' + q.rule + ' · ' + q.part.en; },
      progressLabel: 'Quiz progress',
      qLabel: function(i){ return 'Question ' + i; },
      srCorrect: 'correct',
      srWrong: 'wrong',
      verdictOk: 'Correct — that’s the local move.',
      verdictNo: function(l){ return 'Not quite — locals would pick ' + l + '.'; },
      phraseHead: 'Korean phrase',
      litLabel: 'Literally',
      realLabel: 'Really means',
      next: 'Next question',
      lastNext: 'See my result',
      resultKicker: 'Quiz complete',
      scoreAria: function(s){ return 'Your score: ' + s + ' out of 10.'; },
      bestNew: 'New personal best!',
      bestSame: function(n){ return 'Personal best · ' + n + ' / 10'; },
      tallyAria: function(c, w){ return c + ' correct, ' + w + ' missed.'; },
      missedLabel: 'Missed:',
      missedNone: 'Perfect run — 10 out of 10.',
      ruleNo: function(n){ return 'Rule #' + n; },
      bookKicker: 'The book behind this quiz',
      bookTitleHtml: '“Let’s Eat Sometime” <em>Means Goodbye</em>',
      bookSub: '50 Unwritten Rules of Everyday Korea No Guidebook Will Tell You',
      bookAuthor: 'Levenspiel ESP',
      bookDesc: 'Fifty short, funny chapters decode the rules Koreans carry in their heads — The Trap, What’s Actually Happening, How to Play It, Korean Phrase, and The Fine Print. From the café laptop to the pink subway seat, every rule comes with its language, its history and the exception that bends it.',
      bookCta: '🎁 Get it FREE on Kindle (Dec 21–23 PST)',
      bookCtaPb: 'Get the Paperback ($12.99)',
      coverAlt: 'Book cover: “Let’s Eat Sometime” Means Goodbye, by Levenspiel ESP',
      again: 'Play again',
      shareKicker: 'Share my score',
      shareBtn: 'Share my score — copy text & link',
      shareDone: 'Copied — paste it on X, Instagram or KakaoTalk.',
      shareFail: 'Press and hold the card above to copy it.',
      moreKicker: 'More books by Levenspiel ESP',
      moreCta: 'Loved the quiz? Explore more books by Levenspiel ESP',
      moreAllBtn: 'See all books & details',
      fpTitle: 'Levenspiel Family Pass',
      fpLine: 'One Question Sunday & all books in one hub',
      fpBtn: 'Open the Family Pass →'
    },
    ko: {
      top: '한국인 불문율 퀴즈',
      kicker: '컬처 퀴즈 · 10문항',
      titleHtml: '당신은 얼마나<br><em>한국인</em>일까요?',
      deck: '서울의 흔한 열 장면 — 엘리베이터 작별 인사, 카페 테이블, 지하철 분홍 좌석. 현지인이라면 고를 선택을 골라 보세요.',
      meta: ['10문항', '약 2분', '가이드북은 필요 없어요'],
      start: '퀴즈 시작하기',
      howTitle: '이렇게 진행됩니다',
      steps: ['장면을 읽고', '현지인의 선택을 고르고', '규칙과 이유, 한국어 표현까지 확인'],
      credit: '책 《“Let’s Eat Sometime” Means Goodbye》 — 어떤 가이드북도 알려 주지 않는 매일의 한국, 50가지 불문율(Levenspiel ESP)에서 출제했습니다.',
      best: function(n){ return '🏆 개인 최고 기록: ' + n + ' / 10'; },
      qcount: function(i){ return '문제 ' + (i < 10 ? '0' + i : i) + ' / 10'; },
      ruleTag: function(q){ return '규칙 #' + q.rule + ' · ' + q.part.ko; },
      progressLabel: '퀴즈 진행 상황',
      qLabel: function(i){ return i + '번 문제'; },
      srCorrect: '정답',
      srWrong: '오답',
      verdictOk: '정답 — 현지인이라면 이 선택!',
      verdictNo: function(l){ return '아쉽네요 — 현지인이라면 ' + l + '.'; },
      phraseHead: '한국어 표현',
      litLabel: '직역',
      realLabel: '속뜻',
      next: '다음 문제',
      lastNext: '결과 보기',
      resultKicker: '퀴즈 완료',
      scoreAria: function(s){ return '10점 만점에 ' + s + '점입니다.'; },
      bestNew: '신기록!',
      bestSame: function(n){ return '최고 기록 · ' + n + ' / 10'; },
      tallyAria: function(c, w){ return '정답 ' + c + '개, 오답 ' + w + '개.'; },
      missedLabel: '틀린 규칙:',
      missedNone: '만점 — 10문제 모두 정답!',
      ruleNo: function(n){ return '규칙 #' + n; },
      bookKicker: '이 퀴즈의 원작',
      bookTitleHtml: '“Let’s Eat Sometime” <em>Means Goodbye</em>',
      bookSub: '50 Unwritten Rules of Everyday Korea No Guidebook Will Tell You',
      bookAuthor: 'Levenspiel ESP',
      bookDesc: '짧고 유쾌한 50개 챕터가 한국인의 머릿속 규칙을 풀어냅니다 — 함정, 진짜 무슨 일, 실전 매뉴얼, 한국어 한마디, 세부 조항. 카페 노트북부터 지하철 분홍 좌석까지, 모든 규칙에 언어와 역사, 그리고 예외가 담겨 있어요.',
      bookCta: '🎁 Kindle에서 무료로 받기 (12월 21–23 PST)',
      bookCtaPb: '페이퍼백 보기 ($12.99)',
      coverAlt: '책 표지: “Let’s Eat Sometime” Means Goodbye (Levenspiel ESP)',
      again: '다시 풀기',
      shareKicker: '내 점수 공유하기',
      shareBtn: '공유하기 — 텍스트·링크 복사',
      shareDone: '복사됐어요 — X, 인스타그램, 카카오톡에 붙여 넣으세요.',
      shareFail: '위 카드를 길게 눌러 복사해 주세요.',
      moreKicker: 'Levenspiel ESP의 다른 책',
      moreCta: '퀴즈, 재미있으셨나요? Levenspiel ESP의 다른 책도 둘러보세요',
      moreAllBtn: '전체 책 보기',
      fpTitle: 'Levenspiel Family Pass',
      fpLine: '원 퀘스천 선데이 & 모든 책을 한곳에',
      fpBtn: '패밀리 패스 열기 →'
    }
  };

  /* ---------- storage ----------
     best score (shared record) -> localStorage, one key per language.
     play draft (current question, answers, language choice) -> sessionStorage, device-local,
     so a view-only link visitor never opens in the middle of someone else's run. */
  var SKEY = 'kq_progress_v1';
  var BKEY = 'kq_best_';

  function loadSession(){
    try{
      var raw = sessionStorage.getItem(SKEY);
      if(!raw) return null;
      var o = JSON.parse(raw);
      if(!o || typeof o !== 'object') return null;
      return o;
    }catch(e){ return null; }
  }
  function saveSession(){
    try{
      sessionStorage.setItem(SKEY, JSON.stringify({
        lang: state.lang, screen: state.screen, index: state.index,
        answers: state.answers, newBest: state.newBest
      }));
    }catch(e){}
  }
  function getBest(lang){
    try{
      var v = localStorage.getItem(BKEY + lang);
      if(v === null || v === undefined) return null;
      var n = parseInt(v, 10);
      return isNaN(n) ? null : n;
    }catch(e){ return null; }
  }
  function setBest(lang, n){
    try{ localStorage.setItem(BKEY + lang, String(n)); }catch(e){}
  }

  /* ---------- state ---------- */
  var saved = loadSession();
  var state = {
    lang: (saved && saved.lang === 'ko') ? 'ko' : 'en',
    screen: 'intro',
    index: 0,
    answers: [],
    newBest: false
  };
  (function initFromSaved(){
    var i;
    state.answers = [];
    for(i = 0; i < N; i++){
      var a = saved && Array.isArray(saved.answers) ? saved.answers[i] : null;
      state.answers.push((typeof a === 'number' && a >= 0 && a < 4 && Math.floor(a) === a) ? a : null);
    }
    if(saved && (saved.screen === 'intro' || saved.screen === 'quiz' || saved.screen === 'result')){
      state.screen = saved.screen;
    }
    if(saved && typeof saved.index === 'number' && isFinite(saved.index)){
      state.index = Math.min(N - 1, Math.max(0, Math.floor(saved.index)));
    }
    state.newBest = !!(saved && saved.newBest);
    if(state.screen === 'result' && state.answers.indexOf(null) !== -1){
      state.screen = 'quiz';
      state.index = state.answers.indexOf(null);
    }
  })();

  function esc(s){
    return String(s).replace(/[&<>"]/g, function(c){
      return c === '&' ? '&amp;' : c === '<' ? '&lt;' : c === '>' ? '&gt;' : '&quot;';
    });
  }
  function metaHTML(){
    return '<p class="meta">' + STR[state.lang].meta.map(function(m){
      return esc(m).replace(/ /g, '&nbsp;');
    }).join(' <span class="sep">·</span> ') + '</p>';
  }
  function scoreNow(){
    var s = 0, i;
    for(i = 0; i < N; i++){ if(state.answers[i] === QUIZ[i].a) s++; }
    return s;
  }
  function tierFor(score){
    for(var i = 0; i < TIERS.length; i++){ if(score <= TIERS[i].max) return TIERS[i]; }
    return TIERS[TIERS.length - 1];
  }

  var stage = document.getElementById('stage');
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- pieces ---------- */
  function segsHTML(){
    var t = STR[state.lang];
    var out = '<ol class="segs" aria-label="' + esc(t.progressLabel) + '">';
    for(var i = 0; i < N; i++){
      var a = state.answers[i];
      var cls = '';
      var sr = '';
      if(a !== null){
        if(a === QUIZ[i].a){ cls = 'ok'; sr = ' — ' + t.srCorrect; }
        else { cls = 'no'; sr = ' — ' + t.srWrong; }
      } else if(i === state.index){
        cls = 'cur';
      }
      out += '<li class="' + cls + '"><span class="sr">' + esc(t.qLabel(i + 1) + sr) + '</span></li>';
    }
    return out + '</ol>';
  }

  function optionsHTML(q, ans){
    var out = '';
    for(var i = 0; i < q.opts.length; i++){
      var cls = 'opt';
      var mark = '';
      if(ans !== null){
        if(i === q.a){ cls += ' correct'; mark = ICON.check; }
        else if(i === ans){ cls += ' wrong'; mark = ICON.cross; }
        else { cls += ' dim'; }
      }
      out += '<button type="button" class="' + cls + '" data-i="' + i + '"' + (ans !== null ? ' disabled' : '') + '>'
           + '<span class="opt-key" aria-hidden="true">' + LETTERS[i] + '</span>'
           + '<span class="opt-text">' + esc(q.opts[i][state.lang]) + '</span>'
           + '<span class="opt-mark" aria-hidden="true">' + mark + '</span>'
           + '</button>';
    }
    return out;
  }

  function revealHTML(q, ans){
    var t = STR[state.lang];
    var ok = ans === q.a;
    var verdict = ok ? t.verdictOk : t.verdictNo(LETTERS[q.a]);
    var nextLabel = state.index < N - 1 ? t.next : t.lastNext;
    var ex = q.ex[state.lang].map(function(line){ return '<p>' + esc(line) + '</p>'; }).join('');
    return '<div class="reveal-body">'
      + '<div class="verdict ' + (ok ? 'ok' : 'no') + '">'
      +   '<span class="v-ic" aria-hidden="true">' + (ok ? ICON.check : ICON.cross) + '</span>'
      +   '<span class="v-text">' + esc(verdict) + '</span>'
      + '</div>'
      + '<div class="explain">' + ex + '</div>'
      + '<aside class="phrase" aria-label="' + esc(t.phraseHead) + '">'
      +   '<div class="phrase-top">'
      +     '<span class="phrase-label">' + esc(t.phraseHead) + '</span>'
      +     '<span class="stamp" aria-hidden="true">짠!</span>'
      +   '</div>'
      +   '<p class="phrase-hangul" lang="ko">' + esc(q.ph.hangul) + '</p>'
      +   '<p class="phrase-roman">' + esc(q.ph.roman) + '</p>'
      +   '<dl class="phrase-mean">'
      +     '<div><dt>' + esc(t.litLabel) + '</dt><dd>' + esc(q.ph.lit[state.lang]) + '</dd></div>'
      +     '<div><dt>' + esc(t.realLabel) + '</dt><dd class="real">' + esc(q.ph.real[state.lang]) + '</dd></div>'
      +   '</dl>'
      + '</aside>'
      + '<button type="button" class="btn btn-primary next-btn" id="nextBtn">'
      +   '<span>' + esc(nextLabel) + '</span>' + ICON.arrow
      + '</button>'
      + '</div>';
  }

  function screenIntroHTML(){
    var t = STR[state.lang];
    var best = getBest(state.lang);
    var bestLine = best === null ? '' : '<p class="best-line">' + esc(t.best(best)) + '</p>';
    var steps = '';
    for(var i = 0; i < t.steps.length; i++){
      steps += '<li><span class="step-n">0' + (i + 1) + '</span><span class="step-t">' + esc(t.steps[i]) + '</span></li>';
    }
    return '<section class="screen intro" aria-label="' + esc(t.kicker) + '">'
      + '<div class="kq-hero">'
      +   '<p class="kicker">' + esc(t.kicker) + '</p>'
      +   '<p class="wordmark">' + t.titleHtml + '</p>'
      +   '<p class="deck">' + esc(t.deck) + '</p>'
      +   metaHTML()
      +   bestLine
      + '</div>'
      + '<div class="how">'
      +   '<h2 class="how-title">' + esc(t.howTitle) + '</h2>'
      +   '<ol class="steps">' + steps + '</ol>'
      + '</div>'
      + '<button type="button" class="btn btn-primary btn-start" id="startBtn">'
      +   '<span>' + esc(t.start) + '</span>' + ICON.arrow
      + '</button>'
      + '<p class="credit">' + esc(t.credit) + '</p>'
      + '</section>';
  }

  function screenQuizHTML(){
    var t = STR[state.lang];
    var q = QUIZ[state.index];
    var ans = state.answers[state.index];
    var answered = ans !== null;
    return '<section class="screen quiz" aria-labelledby="qtext">'
      + '<div class="qhead">'
      +   '<p class="qcount">' + esc(t.qcount(state.index + 1)) + '</p>'
      +   segsHTML()
      + '</div>'
      + '<p class="ruletag">' + esc(t.ruleTag(q)) + '</p>'
      + '<h2 class="qtext" id="qtext" tabindex="-1">' + esc(q.q[state.lang]) + '</h2>'
      + '<div class="opts" role="group" aria-labelledby="qtext">' + optionsHTML(q, ans) + '</div>'
      + '<div class="reveal' + (answered ? ' open' : '') + '" id="reveal" aria-live="polite">'
      +   '<div class="reveal-in">' + (answered ? revealHTML(q, ans) : '') + '</div>'
      + '</div>'
      + '</section>';
  }

  /* ---------- result-screen book promo (added for the QR site) ---------- */
  var MORE_BOOKS = [
    { img: 'assets/books/ai-for-seniors.jpg', w: 400, h: 600,
      alt: 'Book cover: AI for Seniors Made Easy (Large Print)',
      title: 'AI for Seniors Made Easy', price: 'Kindle $9.99 · Paperback $16.99',
      url: 'https://www.amazon.com/dp/B0HX2TK5V9?utm_source=lets_eat&utm_medium=quiz_result&utm_campaign=more_books_ai_seniors' },
    { img: 'assets/books/did-we-really-1960s.jpg', w: 400, h: 600,
      alt: 'Book cover: Did We Really Do That?! — The 1960s (Large Print)',
      title: 'Did We Really Do That?! — The 1960s', price: 'Kindle $4.99 · Paperback $12.99',
      url: 'https://www.amazon.com/dp/B0HX3JWT6Y?utm_source=lets_eat&utm_medium=quiz_result&utm_campaign=more_books_1960s' },
    { img: 'assets/books/kpop-inc.jpg', w: 400, h: 320,
      alt: 'Book cover: Soft Power Case Study : K-POP INC.',
      title: 'Soft Power Case Study : K-POP INC.', price: 'Kindle $4.99 · Paperback $9.99',
      url: 'https://www.amazon.com/dp/B0FR4BPQ6M?utm_source=lets_eat&utm_medium=quiz_result&utm_campaign=more_books_kpop' }
  ];
  function resultMoreStrip(){
    var t = STR[state.lang];
    return '<div class="kq-more-strip">'
      + '<p class="kq-more-strip-t">' + esc(t.moreCta) + '</p>'
      + '<a class="kq-more-strip-btn" href="#more-books">' + esc(t.moreAllBtn) + ' <span aria-hidden="true">↓</span></a>'
      + '</div>';
  }
  function resultMoreHTML(){
    var t = STR[state.lang];
    var cards = '';
    for(var i = 0; i < MORE_BOOKS.length; i++){
      var b = MORE_BOOKS[i];
      cards += '<li><a class="kq-book" href="' + b.url + '" target="_blank" rel="noopener">'
        + '<img src="' + b.img + '" alt="' + esc(b.alt) + '" loading="lazy" width="' + b.w + '" height="' + b.h + '">'
        + '<span class="kq-book-t"><b>' + esc(b.title) + '</b><em>' + esc(b.price) + '</em></span>'
        + '<span class="kq-book-go" aria-hidden="true">Amazon ↗</span>'
        + '</a></li>';
    }
    return '<section class="kq-more" aria-labelledby="kqMoreTitle">'
      + '<p class="kq-more-kicker">' + esc(t.moreKicker) + '</p>'
      + '<h3 class="kq-more-title" id="kqMoreTitle">' + esc(t.moreCta) + '</h3>'
      + '<ul class="kq-books">' + cards + '</ul>'
      + '<div class="kq-more-actions">'
      +   '<a class="kq-more-btn" href="#more-books">' + esc(t.moreAllBtn) + ' <span aria-hidden="true">↓</span></a>'
      + '</div>'
      + '<div class="kq-fp">'
      +   '<div><p class="kq-fp-k">' + esc(t.fpTitle) + '</p>'
      +   '<p class="kq-fp-t">' + esc(t.fpLine) + '</p></div>'
      +   '<a class="kq-fp-go" href="https://levenspiel-esp.vercel.app/?utm_source=lets_eat&amp;utm_medium=quiz_result&amp;utm_campaign=family_pass" target="_blank" rel="noopener">' + esc(t.fpBtn) + '</a>'
      + '</div>'
      + '</section>';
  }

  function screenResultHTML(){
    var L = state.lang, t = STR[L];
    var score = scoreNow();
    var tier = tierFor(score);
    var best = getBest(L);
    var missed = [];
    var i;
    for(i = 0; i < N; i++){ if(state.answers[i] !== QUIZ[i].a) missed.push(QUIZ[i].rule); }
    var bestLine = '';
    if(best !== null){
      bestLine = state.newBest
        ? '<p class="best-line new">🏆 ' + esc(t.bestNew) + '</p>'
        : '<p class="best-line">' + esc(t.bestSame(best)) + '</p>';
    }
    var missedLine = missed.length === 0
      ? '<p class="missed done">' + esc(t.missedNone) + '</p>'
      : '<p class="missed">' + esc(t.missedLabel) + ' ' + missed.map(function(n){ return esc(t.ruleNo(n)); }).join(', ') + '</p>';
    var tally = '';
    for(i = 0; i < N; i++){
      var ok = state.answers[i] === QUIZ[i].a;
      tally += '<span class="tk ' + (ok ? 'ok' : 'no') + '" aria-hidden="true">' + (i + 1) + '</span>';
    }
    return '<section class="screen result" aria-labelledby="tierName">'
      + '<p class="kicker">' + esc(t.resultKicker) + '</p>'
      + '<div class="score-wrap">'
      +   '<p class="score" aria-hidden="true"><span class="score-num" id="scoreNum">0</span><span class="score-den">/10</span></p>'
      +   '<span class="sr">' + esc(t.scoreAria(score)) + '</span>'
      + '</div>'
      + '<h2 class="tier-name" id="tierName">' + esc(tier.name[L]) + '</h2>'
      + '<p class="tier-desc">' + esc(tier.desc[L]) + '</p>'
      + '<div class="tally" role="img" aria-label="' + esc(t.tallyAria(score, N - score)) + '">' + tally + '</div>'
      + missedLine
      + bestLine
      + resultMoreStrip()
      + '<section class="book">'
      +   '<img class="book-cover" src="assets/cover.jpg" width="1600" height="2560" alt="' + esc(t.coverAlt) + '">'
      +   '<div class="book-info">'
      +     '<p class="book-kicker">' + esc(t.bookKicker) + '</p>'
      +     '<h3 class="book-title">' + t.bookTitleHtml + '</h3>'
      +     '<p class="book-sub">' + esc(t.bookSub) + '</p>'
      +     '<p class="book-author">' + esc(t.bookAuthor) + '</p>'
      +     '<p class="book-desc">' + esc(t.bookDesc) + '</p>'
      +     '<div class="book-ctas">'
      +       '<a class="book-cta" href="https://www.amazon.com/dp/B0HWWM6YM4" target="_blank" rel="noopener">' + esc(t.bookCta) + ICON.ext + '</a>'
      +       '<a class="book-cta book-cta-pb" href="https://www.amazon.com/dp/B0HWYZDF8V" target="_blank" rel="noopener">' + esc(t.bookCtaPb) + ICON.ext + '</a>'
      +     '</div>'
      +   '</div>'
      + '</section>'
      + '<div class="result-actions">'
      +   '<button type="button" class="btn btn-primary" id="againBtn">' + ICON.replay + '<span>' + esc(t.again) + '</span></button>'
      + '</div>'
      + '<div class="share-box">'
      +   '<p class="share-kicker">' + esc(t.shareKicker) + '</p>'
      +   '<pre class="share-card" id="shareCard" tabindex="0">' + esc(shareText(score, tier)) + '</pre>'
      +   '<button type="button" class="btn btn-share" id="shareBtn"><span>' + esc(t.shareBtn) + '</span></button>'
      +   '<p class="share-done" id="shareDone" role="status" aria-live="polite"></p>'
      + '</div>'
      + resultMoreHTML()
      + '</section>';
  }

  /* ---------- chrome ---------- */
  function renderChrome(){
    var t = STR[state.lang];
    var kqRoot = document.getElementById('kq');
    if (kqRoot) { kqRoot.setAttribute('lang', state.lang); }
    var topEl = document.getElementById('topText');
    if(topEl) topEl.textContent = t.top;
    var btns = document.querySelectorAll('.lang-btn');
    for(var i = 0; i < btns.length; i++){
      btns[i].setAttribute('aria-pressed', btns[i].getAttribute('data-lang') === state.lang ? 'true' : 'false');
    }
    var rail = document.getElementById('rail');
    if(rail){
      var best = getBest(state.lang);
      rail.innerHTML = '<p class="kicker">' + esc(t.kicker) + '</p>'
        + '<p class="rail-title">' + t.titleHtml + '</p>'
        + '<p class="rail-deck">' + esc(t.deck) + '</p>'
        + metaHTML()
        + (best === null ? '' : '<p class="best-line">' + esc(t.best(best)) + '</p>')
        + '<figure class="rail-orn" aria-hidden="true"><svg viewBox="0 0 360 220" focusable="false"><use href="#orn"></use></svg></figure>'
        + '<p class="rail-credit">' + esc(t.credit) + '</p>';
    }
  }

  function animateScore(target){
    var el = document.getElementById('scoreNum');
    if(!el) return;
    if(reduceMotion){ el.textContent = String(target); return; }
    var dur = 650, t0 = null;
    el.textContent = '0';
    function step(now){
      if(t0 === null) t0 = now;
      var p = Math.min(1, (now - t0) / dur);
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(e * target));
      if(p < 1) requestAnimationFrame(step);
      else el.textContent = String(target);
    }
    requestAnimationFrame(step);
  }

  function render(){
    renderChrome();
    if(state.screen === 'intro'){
      stage.innerHTML = screenIntroHTML();
    } else if(state.screen === 'quiz'){
      stage.innerHTML = screenQuizHTML();
    } else {
      stage.innerHTML = screenResultHTML();
      animateScore(scoreNow());
    }
  }

  /* ---------- actions ---------- */
  function scrollTop(smooth){
    try{
      window.scrollTo({top: 0, behavior: (smooth && !reduceMotion) ? 'smooth' : 'auto'});
    }catch(e){ window.scrollTo(0, 0); }
  }
  function focusQuestion(){
    var q = document.getElementById('qtext');
    if(!q) return;
    try{ q.focus({preventScroll: true}); }catch(e){ q.focus(); }
  }

  function startQuiz(){
    state.screen = 'quiz';
    state.index = 0;
    state.answers = [];
    for(var i = 0; i < N; i++) state.answers.push(null);
    state.newBest = false;
    saveSession();
    render();
    scrollTop(false);
    focusQuestion();
  }

  function choose(i){
    if(state.screen !== 'quiz') return;
    if(state.answers[state.index] !== null) return;
    var q = QUIZ[state.index];
    if(i < 0 || i >= q.opts.length) return;
    state.answers[state.index] = i;
    saveSession();

    var btns = stage.querySelectorAll('.opt');
    for(var k = 0; k < btns.length; k++){
      var b = btns[k];
      b.disabled = true;
      var mark = b.querySelector('.opt-mark');
      if(k === q.a){ b.classList.add('correct'); mark.innerHTML = ICON.check; }
      else if(k === i){ b.classList.add('wrong'); mark.innerHTML = ICON.cross; }
      else { b.classList.add('dim'); }
    }
    var segEl = stage.querySelector('.segs');
    if(segEl) segEl.outerHTML = segsHTML();

    var rv = document.getElementById('reveal');
    if(!rv) return;
    rv.querySelector('.reveal-in').innerHTML = revealHTML(q, i);
    requestAnimationFrame(function(){
      requestAnimationFrame(function(){ rv.classList.add('open'); });
    });
    function revealScroll(){
      try{ rv.scrollIntoView({behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest'}); }
      catch(e){ try{ rv.scrollIntoView(false); }catch(e2){} }
    }
    setTimeout(revealScroll, 240);
    setTimeout(revealScroll, 640);
    setTimeout(function(){
      var v = rv.querySelector('.verdict');
      if(v){
        v.setAttribute('tabindex', '-1');
        try{ v.focus({preventScroll: true}); }catch(e){ try{ v.focus(); }catch(e2){} }
      }
    }, 400);
  }

  function goNext(){
    if(state.answers[state.index] === null) return;
    if(state.index < N - 1){
      state.index += 1;
      state.screen = 'quiz';
      saveSession();
      render();
      scrollTop(true);
      focusQuestion();
    } else {
      finishQuiz();
    }
  }

  function finishQuiz(){
    var score = scoreNow();
    var prev = getBest(state.lang);
    if(prev === null || score > prev){
      setBest(state.lang, score);
      state.newBest = true;
    } else {
      state.newBest = false;
    }
    state.screen = 'result';
    saveSession();
    render();
    scrollTop(true);
  }

  /* ---------- share card ---------- */
  function shareText(score, tier){
    var L = state.lang;
    if(L === 'ko'){
      return '한국인 불문율 퀴즈 — 10문제 중 ' + score + '점 · ' + tier.name.ko + '\n'
        + '《“Let’s Eat Sometime” Means Goodbye》 Levenspiel ESP\n'
        + '나도 풀어 보기: https://lets-eat-sometime.vercel.app/#quiz';
    }
    return 'How Korean Are You? I scored ' + score + '/10 — ' + tier.name.en + '\n'
      + '“Let’s Eat Sometime” Means Goodbye — 50 Unwritten Rules of Everyday Korea (Levenspiel ESP)\n'
      + 'Take the quiz: https://lets-eat-sometime.vercel.app/#quiz';
  }
  function copyShare(){
    var el = document.getElementById('shareCard');
    if(!el) return;
    var text = el.textContent;
    var done = document.getElementById('shareDone');
    var t = STR[state.lang];
    function ok(){ if(done) done.textContent = t.shareDone; }
    function fail(){ if(done) done.textContent = t.shareFail; }
    function fallback(){
      try{
        var ta = document.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', '');
        ta.style.position = 'fixed'; ta.style.top = '-1000px'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        var good = document.execCommand('copy');
        document.body.removeChild(ta);
        if(good) ok(); else fail();
      }catch(e){ fail(); }
    }
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(ok, fallback);
    } else { fallback(); }
  }

  /* ---------- events ---------- */
  stage.addEventListener('click', function(e){
    var t = e.target;
    var opt = t.closest ? t.closest('.opt') : null;
    if(opt){
      if(!opt.disabled) choose(parseInt(opt.getAttribute('data-i'), 10));
      return;
    }
    if(t.closest && t.closest('#nextBtn')){ goNext(); return; }
    if(t.closest && t.closest('#startBtn')){ startQuiz(); return; }
    if(t.closest && t.closest('#againBtn')){ startQuiz(); return; }
    if(t.closest && t.closest('#shareBtn')){ copyShare(); return; }
  });

  var langBtns = document.querySelectorAll('.lang-btn');
  for(var li = 0; li < langBtns.length; li++){
    (function(btn){
      btn.addEventListener('click', function(){
        var l = btn.getAttribute('data-lang');
        if(l === state.lang) return;
        state.lang = l;
        saveSession();
        render();
      });
    })(langBtns[li]);
  }

  render();
})();
