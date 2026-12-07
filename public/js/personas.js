// Persona boards, word for word from the Figma page "Persona × UI | 11/24"
// (KO frames 837:3 and 837:1294, EN frames 840:2 and 840:1301). Edit Figma first, then copy here.

export const PERSONAS = {
  seonhyeok: {
    photo: '/img/persona/seonhyeok-400.webp',
    badge: { ko: '주 페르소나 (손님)', en: 'Primary persona (Diner)' },
    name: { ko: '선혁', en: 'Seonhyeok' },
    age: 25,
    bio: {
      ko: '선혁은 흑백요리사를 본 뒤로 셰프들을 찾아보는 게 취미가 됐는데, 셰프마다 요리 스타일, 대표 메뉴, 일했던 식당까지 하나하나 외우다 보니 나중엔 어떤 셰프가 어느 식당 출신인지도 다 알게 됐다. 좋아하는 식당 출신 셰프가 새로 가게를 냈다는 얘기를 듣고 다른 지역까지 찾아간 적도 있었다. 그런데 셰프 정보는 줄줄이 외우고 맛집들을 찾아다니면서도, 정작 여자친구와의 기념일은 자주 깜빡해서 당일에야 급하게 식당을 찾는 일이 많았다.',
      en: "Seonhyeok got hooked on looking up chefs after watching Culinary Class Wars. He memorized each chef's cooking style, signature dishes, and the restaurants they had worked at, until he knew which chef came from which kitchen. He once traveled to another city because a chef from a restaurant he loved had opened a new place. Yet for someone who could recite chef résumés and kept hunting down restaurants, he often forgot anniversaries with his girlfriend and ended up scrambling for a table on the day itself.",
    },
    scale: {
      title: { ko: 'Food level', en: 'Food level' },
      hint: { ko: '얼마나 깊이 찾아보는가', en: 'How deep he digs' },
      numbered: true,
      at: 4,
      items: [
        { ko: '따로 찾아보지 않고 가까운 곳이나 아는 프랜차이즈를 고름', en: 'Picks somewhere nearby or a familiar franchise without looking anything up' },
        { ko: '평점과 리뷰를 찾아봄', en: 'Checks ratings and reviews' },
        { ko: '맛집 유튜버나 방송에 나온 가게까지 찾아봄', en: 'Goes as far as places from food YouTubers or TV' },
        { ko: '그 가게 셰프의 경력까지 따져 봄', en: "Goes as far as checking the chef's career at that place" },
        { ko: '좋아하는 셰프와 더불어 같은 식당 출신 셰프들의 가게까지 찾아다님', en: 'Seeks out his favorite chefs, and chefs from the same kitchens' },
      ],
    },
    groups: [
      {
        label: { ko: '좋아하는 셰프의 가게를 찾아다니는 선혁만의 모습', en: 'What sets Seonhyeok apart: seeking out places by the chefs he likes' },
        behavior: [
          { ko: '새 가게는 맛집 리뷰보다 셰프 소식을 보고 알게 되는 경우가 많은데, 좋아하는 식당 출신 셰프가 새로 가게를 냈다는 소식이 들리면 찾아서 저장해 둔다.', en: 'He finds most new places through news about chefs rather than food reviews, and whenever he hears that a chef from a restaurant he loves has opened a place, he looks it up and saves it.', tags: ['ENT-07'] },
          { ko: '마음에 드는 셰프가 생기면 나무위키나 네이버 인물정보에서 약력을 찾아 어느 식당에서 일했는지, 어떤 과정을 거쳐 지금 가게를 차렸는지까지 다 읽고, 그 셰프가 나온 방송과 유튜브도 찾아보면서 요리하는 장면은 몇 번씩 돌려 본다.', en: "When a chef catches his interest, he reads their bio on Namuwiki or Naver's people search, from where they have worked to how they ended up opening their current place, and tracks down every TV show and YouTube video they appear in, replaying the cooking scenes again and again." },
          { ko: '셰프마다 요리 스타일, 대표 메뉴, 일했던 식당을 정리하려고 아카이빙 사이트까지 직접 만들었는데, 그러다 보니 어떤 셰프가 어느 식당 출신인지도 외우게 됐다.', en: "He even built his own archive site to organize each chef's cooking style, signature dishes, and past restaurants, and along the way he memorized which chef came from which kitchen." },
        ],
        goals: [
          { k: 'Life goal', ko: '좋아하는 셰프가 일했던 식당부터 새로 낸 가게까지, 그 셰프의 요리는 빠짐없이 다 먹어 보고 싶다.', en: 'I want to eat every dish my favorite chefs make, from the restaurants they worked at to the places they open next.' },
          { k: 'End goal', ko: '좋아하는 식당 출신 셰프가 어디에 가게를 냈는지, 여기저기 뒤지지 않고 한곳에서 보고 알고 정하고 싶다.', en: 'I want to see where chefs from restaurants I love have opened places, all in one spot instead of digging around, and decide from there.' },
          { k: 'Experience goal', ko: '가게를 고를 때 "이 정보가 맞나" 의심하지 않고, 확신을 갖고 가고 싶다.', en: 'I want to choose a place with confidence, without wondering whether the information is right.' },
        ],
        pains: [
          { ko: '셰프가 나온 유튜브를 보다가 가게가 나오면 어디인지 알려고 더보기란과 댓글을 뒤졌고, 가게 이름이 안 나온 영상은 간판이 비치는 장면을 멈춰 놓고 지도의 거리뷰를 뒤져 가며 찾았다.', en: "When a place showed up in a chef's YouTube video, he dug through the description and comments to figure out where it was, and when a video didn't name the place, he paused on a shot of the sign and searched street view to find it." },
          { ko: '셰프 이름으로 검색하면 셰프 본인 가게와 방송 기사만 나와서, 그 식당 출신 셰프가 차린 가게는 이름을 이미 알고 있어야 겨우 찾을 수 있었다.', en: "Searching a chef's name only brought up that chef's own restaurant and TV articles, so he could only find places opened by chefs from the same kitchen if he already knew their names." },
          { ko: '셰프가 어느 식당 출신인지는 가게마다 적어 두는 곳이 달랐다. 인스타 소개에 쓴 집도 있고 가게 앞 홍보물에만 붙여 둔 집이나 네이버 플레이스에 적어 둔 집도 있어서, 아는 가게 하나를 확인하는 데도 여러 곳을 뒤져야 했다.', en: "Every place listed its chef's background somewhere different. Some put it in their Instagram bio, some only on a poster out front, and some on Naver Place, so even checking one place he knew meant digging through several." },
          { ko: '가게 소개에는 "OO 출신"이라고만 적혀 있어서, 그 셰프한테 직접 배운 건지 같은 식당에 잠깐 있었던 건지는 알 수가 없었다.', en: 'Place intros only said "from OO," so he couldn\'t tell whether the chef had trained directly under someone or had just spent a short time in the same kitchen.' },
        ],
      },
      {
        label: { ko: '맛집을 찾아다니는 사람이라면 흔히 겪는 모습', en: 'What most people who hunt for good food run into' },
        behavior: [
          { ko: '네이버 지도에 300곳 넘게 저장해 두고, 폴더도 "흑백요리사 셰프", "데이트용", "혼밥", "가 보고 싶은 곳"처럼 열 개 넘게 나눠 쓴다.', en: 'He has over 300 places saved on Naver Map, split into more than ten folders like "Culinary Class Wars chefs," "Dates," "Eating alone," and "Want to go."', tags: ['INF-03', 'ENT-02'] },
          { ko: '또간집, 먹을텐데 같은 맛집 유튜브는 새 영상이 올라오면 바로 보고, 릴스 맛집 계정도 유명한 것은 다 팔로우한다.', en: 'He watches new videos from food YouTube channels like Ttoganjip and Meogeultende as soon as they come out, and follows every well-known food Reels account.' },
          { ko: '다녀온 곳은 직접 만든 아카이빙 사이트에 후기를 남기고, 그래서인지 친구들은 밥 먹으러 어디 갈지 정할 때 늘 선혁에게 물어본다.', en: "He writes reviews of places he's been to on his own archive site, which may be why friends always ask him where to go." },
          { ko: '평점은 어느 정도 이상인지만 확인하고 나서 사진을 보는데, 위생이 안 좋아 보이거나 바이럴 냄새가 나는 곳은 거른다.', en: 'He only checks that a rating is above a certain level, then looks at the photos and skips places that look unsanitary or smell like viral marketing.', tags: ['ENT-02'] },
          { ko: '맛있는 음식에는 돈을 아끼지 않고, 데이트 때는 맛과 분위기가 둘 다 좋은 곳을 고르려고 한다.', en: 'He never holds back on good food, and on dates he tries to pick places that are good on both food and atmosphere.' },
        ],
        goals: [
          { k: 'Life goal', ko: '저장만 해 두고 못 가 본 가게가 쌓이지 않게 가고 싶은 데는 미루지 않고 가 보고, 다녀온 곳은 내 사이트에 기록으로 쌓아 두고 싶다.', en: "I don't want saved places to pile up unvisited, so I want to go to the ones I like without putting it off, and keep a record of every place I've been on my site." },
          { k: 'End goal', ko: '밖에 있다가 배고플 때, 저장해 둔 가게 중 근처에서 갈 수 있는 데로 바로 가고 싶다.', en: 'When I get hungry while out, I want to head straight to a saved place nearby that I can get into.' },
          { k: 'Experience goal', ko: '급하게 찾은 날에도 티 내지 않고, 원래 준비해 둔 것처럼 데려가고 싶다.', en: 'Even on days I find a place last minute, I want to take her there like I had planned it all along.' },
        ],
        pains: [
          { ko: '영상에서 본 집은 네이버 지도에 따로 저장했는데, 몇 달 뒤 폴더를 열었을 때는 어느 유튜버가 거기서 뭘 먹었는지 기억이 안 났다.', en: "He saved places from videos separately on Naver Map, but when he opened the folder months later, he couldn't remember which YouTuber had eaten what there.", tags: ['INF-03'] },
          { ko: '가 보고 싶어서 저장해 둔 집인데, 근처에 갔을 때는 생각이 안 나서 그냥 지나친 적이 많았다.', en: "He saved places because he wanted to go, but often walked right past them because they didn't come to mind when he was nearby." },
          { ko: '예약 방법도 가게마다 달라서 어디는 네이버 예약, 어디는 캐치테이블, 어디는 전화 예약이라 앱을 왔다 갔다 해야 했는데, 막상 들어가 보면 당일 예약은 전화로 문의하라고 돼 있었고 전화를 걸면 받지 않았다.', en: 'Every place booked differently, Naver Booking here, CatchTable there, by phone somewhere else, so he had to jump between apps, and once he got in, same-day booking usually said to call, and when he called, no one picked up.', tags: ['ENT-04'], board: { ko: '워크숍 보드 D', en: 'Workshop board D' } },
          { ko: '여자친구와의 200일을 당일 오후 4시에야 떠올린 날, "흑백요리사 셰프" 폴더에서 세 곳을 골라 전화를 돌렸지만 한 곳은 받지 않았고, 한 곳은 번호가 없었고, 한 곳은 이미 예약이 끝나 있었다.', en: 'On their 200th day together he only remembered at 4 p.m. He picked three places from his "Culinary Class Wars chefs" folder and called around, but one didn\'t answer, one had no number listed, and one was already fully booked.' },
        ],
      },
    ],
    useTitle: { ko: '선혁의 예상 사용 장면', en: "Seonhyeok's expected use" },
    scenes: [
      {
        id: 'video-map',
        title: { ko: '영상 속 가게와 메뉴 지도', en: 'A map of places and dishes from videos' },
        pains: { ko: '불편 1, 5, 6', en: 'Pain points 1, 5, 6' },
        text: { ko: '좋아하는 셰프와 유튜버를 등록해 두니, 영상에 나온 가게가 메뉴와 함께 지도에 핀으로 꽂혔다. 간판을 멈춰 놓고 거리뷰를 뒤질 필요가 없었고, 핀을 누르면 그 메뉴가 나온 영상 구간부터 다시 볼 수 있어서 몇 달 전에 저장한 집도 왜 저장했는지 바로 떠올랐다. 근처를 지나갈 때는 저장해 둔 가게가 지도에 먼저 보여서 그냥 지나치지 않았다.', en: 'Once he added his favorite chefs and YouTubers, places from their videos were pinned on the map along with the dishes. He no longer had to pause on a sign and search street view, and tapping a pin played the video from the moment that dish appeared, so even places saved months ago came back to him right away. When he walked nearby, his saved places showed up on the map first, so he didn\'t pass them by.' },
        board: { ko: '워크숍 보드 A', en: 'Workshop board A' },
        steps: [
          { id: 'map', label: { ko: '지도', en: 'Map' } },
          { id: 'map-pin', label: { ko: '핀 누름', en: 'Pin' } },
          { id: 'place-video', label: { ko: '장소 상세', en: 'Place' } },
        ],
      },
      {
        id: 'lineage',
        title: { ko: '셰프 출신과 출처', en: 'Chef backgrounds and sources' },
        pains: { ko: '불편 2, 3, 4', en: 'Pain points 2, 3, 4' },
        text: { ko: '지도에서 "A 레스토랑 출신"을 누르니 거기서 일했던 셰프들의 가게만 핀으로 떴고, 성수에 있는 열두 석짜리 프렌치 비스트로처럼 이름도 몰랐던 가게를 거기서 처음 알게 됐다. 가게마다 셰프가 어디 출신인지 적혀 있었고, 그게 기사에 나온 얘기인지 가게가 인스타에 직접 쓴 건지도 같이 나와 있어서 인스타랑 네이버 플레이스를 따로 뒤질 일이 없었다.', en: 'When he tapped "From Restaurant A" on the map, only places by chefs who had worked there showed up as pins, and he found places he had never heard of, like a twelve-seat French bistro in Seongsu. Each place showed where its chef came from, along with whether that came from a news article or the place\'s own Instagram, so he didn\'t have to dig through Instagram and Naver Place separately.' },
        steps: [
          { id: 'origin', label: { ko: '셰프 출신', en: 'Trained at' } },
          { id: 'origin-a', label: { ko: 'A 레스토랑', en: 'Restaurant A' } },
          { id: 'origin-pin', label: { ko: '핀 누름', en: 'Pin' } },
          { id: 'place-song', label: { ko: '장소 상세', en: 'Place' } },
        ],
      },
      {
        id: 'ask',
        title: { ko: '한 번에 자리 묻기', en: 'Ask several places at once' },
        pains: { ko: '불편 7, 8', en: 'Pain points 7, 8' },
        text: { ko: '200일 당일 오후, 저장해 둔 가게 세 곳을 골라 "2명, 오늘 7시"로 한 번에 예약을 문의했다. 두 곳에서 그 시간에 자리가 있다고 답했고, 그중 한 곳을 예약해서 여자친구와 함께 마치 원래 준비해 둔 곳인 것처럼 데려갈 수 있었다.', en: 'On the afternoon of their 200th day, he picked three saved places and asked them all at once: "2 people, 7 tonight." Two replied they had a table at that time, he booked one, and he could take his girlfriend there as if he had planned it all along.' },
        board: { ko: '워크숍 보드 A, C', en: 'Workshop boards A, C' },
        steps: [
          { id: 'book-when', label: { ko: '조건', en: 'When' } },
          { id: 'book-one', label: { ko: '고르기', en: 'Pick' } },
          { id: 'book-three', label: { ko: '3곳', en: '3 places' } },
          { id: 'book-wait', label: { ko: '답 오는 중', en: 'Replies' } },
          { id: 'book-pick', label: { ko: '하나 고르기', en: 'Choose' } },
          { id: 'book-done', label: { ko: '확정', en: 'Booked' } },
        ],
      },
      {
        // Figma v9 패스 D, B and A (frames 1464:2, 1461:14, 1435:2), added on 2026-12-08 with the pass.
        id: 'pass',
        title: { ko: '셰프 소식과 패스', en: 'Chef updates and Pass' },
        text: { ko: '홈에서 송 셰프가 팔로워에게 먼저 보낸 가을 메뉴 소식을 보고, 그 화면에서 바로 예약 요청으로 넘어갔다. 셰프 다섯 명을 팔로우한 뒤 한 명을 더 추가하려고 하자, 월 3,000원 패스로 셰프를 무제한 팔로우할 수 있다는 안내가 나왔다.', en: 'On Home he saw the autumn menu Chef Song had sent to his followers first, and went straight from it to a table request. With five chefs followed, adding one more brought up Pass: unlimited chefs for ₩3,000 a month.' },
        steps: [
          { id: 'home-news', label: { ko: '홈 셰프 소식', en: 'Home updates' } },
          { id: 'news', label: { ko: '셰프 소식', en: 'Update' } },
          { id: 'pass-offer', label: { ko: '팔로우 한도', en: 'Follow limit' } },
        ],
      },
    ],
  },

  song: {
    photo: '/img/persona/song-400.webp',
    badge: { ko: '주 페르소나 (점주)', en: 'Primary persona (Owner)' },
    name: { ko: '송 사장', en: 'Chef Song' },
    age: 35,
    bio: {
      ko: '송 사장은 르 꼬르동 블루를 나와 미쉐린 2스타 프렌치 레스토랑인 A 레스토랑에서 6년을 일하며 수셰프까지 올랐다. 1년 반 전에 독립해 성수 골목에 열두 석짜리 프렌치 비스트로를 열었고, 코스는 A 레스토랑에서 배운 요리에 자기 스타일을 더해 냈다. 경력은 누가 봐도 화려했지만, 그걸 알아봐 주는 손님은 생각보다 적었다.',
      en: 'Chef Song graduated from Le Cordon Bleu and spent six years at Restaurant A, a two-Michelin-star French restaurant, working his way up to sous chef. A year and a half ago he went out on his own and opened a twelve-seat French bistro on a side street in Seongsu, serving courses built on what he learned at Restaurant A with his own style added. Anyone could see his background was impressive, but fewer guests noticed it than he expected.',
    },
    scale: {
      title: { ko: '어떤 가게가 가장 이득을 보나', en: 'Which restaurants gain the most' },
      hint: null,
      numbered: false,
      at: 2,
      items: [
        { ko: '프랜차이즈나 체인점', en: 'Franchises and chains' },
        { ko: '동네 개인 식당', en: 'Independent neighborhood places' },
        { ko: '이름난 식당에서 일했지만, 새 가게 이름은 아직 덜 알려진 곳', en: 'Chef came from a renowned restaurant, but the new place is still little known' },
        { ko: '이름난 파인다이닝', en: 'Renowned fine dining' },
        { ko: '미쉐린 상위권, 예약이 늘 꽉 찬 곳', en: 'Top Michelin spots, always fully booked' },
      ],
    },
    groups: [
      {
        label: { ko: '이름난 식당 출신 사장이라서 겪는 모습', en: 'What he runs into because he came from a renowned restaurant' },
        behavior: [
          { ko: '독립하고도 재료 손질과 플레이팅은 A 레스토랑에서 하던 대로 한다.', en: 'Even after going independent, he preps ingredients and plates the way he did at Restaurant A.' },
          { ko: 'A 레스토랑 출신이라는 걸 손님들이 알아봐 주길 바라서, 인스타 소개랑 네이버 소개 맨 위에 적고 가게 앞 메뉴판에도 넣어 뒀다.', en: 'He wants guests to know he came from Restaurant A, so he has put it at the top of his Instagram bio and his Naver listing, and on the menu board out front.' },
          { ko: '가게 손님은 인스타나 입소문을 타고 오는 경우가 많다. 가끔은 A 레스토랑 단골이 소문을 듣고 찾아와 "여기 계셨어요?" 하고 반가워한다. 만족한 손님은 친구를 데려와 다시 오는데, 그게 가장 좋은 홍보다.', en: 'Many guests find the bistro through Instagram or word of mouth. Now and then a Restaurant A regular hears about it, comes in, and says, "So this is where you went!" Happy guests come back with friends, and that works better than any promotion.', tags: ['OWN-04', 'OWN-01'] },
        ],
        goals: [
          { k: 'Life goal', ko: '배운 요리를 내 이름을 걸고 오래 하고 싶다.', en: 'I want to keep cooking what I learned, under my own name, for a long time.' },
          { k: 'End goal', ko: 'A 레스토랑 요리를 좋아하던 사람들이 내가 새로 연 가게도 찾아오면 좋겠다.', en: 'I hope people who loved Restaurant A’s food will find my new place too.' },
          { k: 'Experience goal', ko: '광고비를 들이거나 따로 애쓰지 않아도, 내 경력이 자연스럽게 알려지면 좋겠다.', en: 'I hope my background gets around on its own, without paying for ads or going out of my way.' },
        ],
        pains: [
          { ko: '경력은 인스타랑 네이버 소개에 적어 뒀지만, 가게 이름을 알고 들어와야 보이는 거라 그걸 보고 찾아왔다는 손님보다 와서 코스를 먹어 보고 나서야 "혹시 어디서 일하셨어요?" 하고 묻는 손님이 더 많았다.', en: 'His background was on Instagram and Naver, but people only saw it if they already knew the bistro’s name, so more guests asked "Where did you work before?" after finishing the course than came because they had read it.' },
          { ko: '공들여 만들면 알아봐 주는 사람이 늘 것이라고 생각했지만, 인스타 팔로워는 대부분 예전 동료와 단골이라 게시물을 올려도 새 손님은 좀처럼 늘지 않았다.', en: 'He thought more people would notice if he put real care into the food, but most of his Instagram followers were former coworkers and regulars, so his posts rarely brought in new guests.' },
          { ko: '체험단이나 광고 제안이 계속 왔지만 열두 석짜리 가게에는 버거운 돈이라 거절했고, 인스타에 게시물을 올리는 것 말고는 A 레스토랑을 좋아하는 손님들한테 우리 가게를 알릴 방법이 따로 없었다.', en: 'Offers for sponsored reviews and ads kept coming, but they cost too much for a twelve-seat bistro, so he turned them down. Apart from posting on Instagram, he had no way to reach guests who loved Restaurant A.' },
          { ko: 'A 레스토랑을 좋아하던 손님들조차 송 사장 가게가 있는 줄 몰랐고, 그런 손님이 우연히 들어와 "진작 알았으면 왔을 텐데" 할 때마다 아쉬웠다.', en: 'Even guests who loved Restaurant A didn’t know his bistro existed, and it stung every time one wandered in and said, "I’d have come sooner if I’d known."' },
        ],
      },
      {
        label: { ko: '작은 가게 사장이라면 흔히 겪는 모습', en: 'What most small restaurant owners run into' },
        behavior: [
          { ko: '제일 자주 들어오는 문의는 예약이고, 매장 자리 상황을 확인한 뒤 바로 답한다.', en: 'Most inquiries are about reservations, and he answers right after checking which tables are free.', tags: ['OWN-04'] },
          { ko: '낮은 후기가 달리면 지적한 부분대로 조리를 고치거나 재료 거래처를 바꾼다.', en: 'When a low review comes in, he fixes the cooking it points to or switches suppliers.', tags: ['OWN-01'] },
          { ko: '네이버 스마트플레이스로 영업시간과 메뉴를 관리하고, 예약은 네이버 예약과 전화, 인스타 DM으로 받는다.', en: 'He manages his hours and menu on Naver SmartPlace, and takes bookings through Naver Booking, phone, and Instagram DM.' },
        ],
        goals: [
          { k: 'End goal', ko: '노쇼로 빈 테이블이 생기면 손해를 보지 않게 어떻게든 그 자리를 채우고 싶다.', en: 'When a no-show leaves a table empty, I want to fill it somehow so I don’t lose the money.' },
          { k: 'Experience goal', ko: '예약 문의는 늘 쓰던 DM처럼 익숙한 방식으로, 요리하다가도 쉽고 빠르게 답하고 싶다.', en: 'I want to answer booking inquiries quickly and easily, in a way as familiar as the DMs I already use, even mid-service.' },
        ],
        pains: [
          { ko: '열두 석이라 2인 노쇼 하나만 나도 그날 매출이 크게 빠졌는데, 네이버 예약은 손님이 우리 가게를 찾아 들어와야 잡히는 거라 당일 빈자리를 채우는 데는 별 소용이 없었다.', en: 'With only twelve seats, a single two-person no-show cut deep into the day’s sales, and Naver Booking only worked when guests looked up his bistro themselves, so it did little to fill same-day gaps.' },
        ],
      },
    ],
    useTitle: { ko: '송 사장의 예상 사용 장면', en: 'Chef Song’s expected use' },
    scenes: [
      {
        id: 'lineage-owner',
        title: { ko: '셰프 출신과 출처', en: 'Chef backgrounds and sources' },
        pains: { ko: '불편 1, 2, 3, 4', en: 'Pain points 1, 2, 3, 4' },
        text: { ko: '앱에서 "A 레스토랑 출신"을 누른 손님들이 송 사장의 비스트로를 처음 알게 됐다. 가게에는 "A 레스토랑 출신"이 붙어 있었고, 출처로 송 사장이 직접 쓴 가게 소개가 같이 나와 있었다. A 레스토랑 단골이던 손님들도 그렇게 가게를 찾아왔고, "A 레스토랑에 계셨던 거 보고 왔어요"라는 손님이 하나둘 생겼다.', en: 'Guests who tapped "From Restaurant A" in the app found Chef Song\'s bistro for the first time. The bistro was labeled "From Restaurant A," with the intro he wrote himself shown as the source. Restaurant A regulars found it the same way, and one by one, guests started saying, "We saw you used to be at Restaurant A."' },
        steps: [
          { id: 'origin-a', label: { ko: 'A 레스토랑 출신', en: 'From Restaurant A' } },
          { id: 'origin-pin', label: { ko: '핀 누름', en: 'Pin' } },
          { id: 'place-song', label: { ko: '장소 상세', en: 'Place' } },
        ],
      },
      {
        id: 'ask-owner',
        title: { ko: '한 번에 자리 묻기', en: 'Ask several places at once' },
        pains: { ko: '불편 5', en: 'Pain point 5' },
        text: { ko: '노쇼가 난 날, "2명, 오늘 7시" 문의가 DM으로 들어왔다. 송 사장이 "자리 있어요"를 바로 눌렀고, 그 손님이 7시로 예약해서 비었던 테이블이 찼다.', en: 'On a day with a no-show, an inquiry for "2 people, 7 tonight" came in as a DM. He tapped "Table free" right away, and the guest booked for 7, filling the empty table.' },
        board: { ko: '워크숍 보드 A, D', en: 'Workshop boards A, D' },
        steps: [
          { id: 'owner-dm', label: { ko: 'DM으로 받음', en: 'DM' } },
          { id: 'owner-dm-yes', label: { ko: '자리 있어요', en: 'Table free' } },
        ],
      },
      {
        // Not on the Figma board: the owner-side start the team agreed on (owners write a few career lines and can
        // see the places that branched off the same kitchen before they join).
        id: 'career-owner',
        title: { ko: '내 이력 쓰기', en: 'Writing his own career' },
        pains: { ko: '불편 1, 3, 4', en: 'Pain points 1, 3, 4' },
        text: { ko: '송 사장은 A 레스토랑에서 일한 6년을 이력 한 줄로 남기고, 그 이력이 네이버 소개에도 적혀 있다고 출처를 골랐다. 저장하기 전에도 A 레스토랑 출신 셰프들이 연 가게가 이미 몇 곳 올라와 있는지 볼 수 있어서, 이력을 남기면 어떤 손님에게 가게가 보일지 미리 알 수 있었다.', en: 'Chef Song wrote his six years at Restaurant A as one line and picked his Naver intro as the source. Even before saving, he could see how many places opened by Restaurant A alumni were already listed, so he knew which guests would find his bistro once he added his career.' },
        steps: [
          { id: 'owner-profile', label: { ko: '이력 쓰기', en: 'Career' } },
          { id: 'origin-map', label: { ko: '지도에서 보기', en: 'On the map' } },
        ],
      },
      {
        // Figma v9 패스 C and 알림 (frames 1436:66, 1464:186), added on 2026-12-08 with the pass. Owners pay nothing.
        id: 'news-owner',
        title: { ko: '소식 보내기', en: 'Sending an update' },
        text: { ko: '가을 메뉴를 시작하는 날, 송 사장은 사진 한 장과 몇 줄로 소식을 써서 팔로워 86명에게 먼저 보냈다. 팔로워의 잠금 화면에 바로 알림이 떴고, 알림을 누르면 소식과 예약 요청 버튼이 같이 보였다.', en: 'On the day his autumn menu started, Chef Song wrote a short update with one photo and sent it to his 86 followers first. It showed up on their lock screens right away, and tapping it opened the update with a button to request a table.' },
        steps: [
          { id: 'owner-news', label: { ko: '소식 쓰기', en: 'Write' } },
          { id: 'alert', label: { ko: '팔로워 알림', en: 'Notification' } },
        ],
      },
    ],
  },
};
