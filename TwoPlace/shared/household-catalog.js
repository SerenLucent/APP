// Dimensions are floor cells, before 90-degree rotation. No render-time guesses.
const householdIndoor=['home','upperFloor','momoRoom','kukiRoom'],householdBedrooms=['upperFloor','momoRoom','kukiRoom'];
const householdEntries=[
 ['gardenSwing','살랑 정원 그네',240,[4,3],['yard','garden'],'rest'],
 ['gardenFountain','물방울 정원 분수',260,[3,3],['yard','garden'],'watch'],
 ['campTent','별밤 캠핑 텐트',220,[3,3],['yard','garden'],'rest'],
 ['firePit','도란도란 모닥불 화로',140,[2,2],['yard','garden'],'light'],
 ['piano','크림 업라이트 피아노',280,[3,2],householdIndoor,'music'],
 ['aquarium','반짝 물고기 수조장',180,[3,1],householdIndoor,'watch'],
 ['bathStool','동글 목욕 의자',25,[2,2],['shower'],'rest'],
 ['bathToilet','크림 도자기 변기',100,[2,3],['toilet'],'tidy'],
 ['bathBasin','물방울 세면대',110,[4,2],['toilet','shower'],'tidy'],
 ['bathHamper','라탄 수건 바구니',40,[2,2],['toilet','shower'],'tidy'],
 ['bathMat','보송 욕실 발매트',20,[3,2],['toilet','shower'],'rest'],
 ['premiumTV','시네마 대형 스마트 TV',600,[4,1],['home','upperFloor'],'cinema'],
 ['premiumFridge','양문형 스마트 냉장고',500,[3,2],['home','upperFloor'],'refrigerate'],
 ['premiumWasher','프리미엄 드럼 세탁기',400,[2,2],['home','upperFloor'],'laundry'],
 ['armchair','폭신한 독서 의자',75,[2,2],householdIndoor,'rest'],['ottoman','동글 패브릭 풋스툴',30,[1,1],householdIndoor,'rest'],
 ['diningchair','원목 식탁 의자',35,[1,1],['home','upperFloor'],'rest'],['diningtable','둘이 쓰는 식탁',120,[3,2],['home','upperFloor'],'tea'],
 ['coffeeTable','서랍 소파 테이블',60,[2,1],['home','upperFloor'],'tidy'],['tvstand','라탄 거실장',100,[3,1],['home','upperFloor'],'tidy'],
 ['television','아날로그 TV 세트',100,[2,1],['home','upperFloor'],'watch'],['recordplayer','턴테이블 수납장',100,[2,1],householdIndoor,'watch'],
 ['coffeestation','홈카페 커피장',110,[2,1],['home','upperFloor'],'tea'],['fridge','크림색 냉장고',140,[2,2],['home','upperFloor'],'tidy'],
 ['kitchencounter','원목 조리대',90,[2,1],['home','upperFloor'],'tidy'],['stove','오븐 가스레인지',130,[2,2],['home','upperFloor'],'watch'],
 ['sinkunit','접시 있는 싱크대',110,[2,1],['home','upperFloor'],'tidy'],['dishrack','그릇 수납 선반',65,[2,1],['home','upperFloor'],'tidy'],
 ['pantry','유리문 식료품장',110,[2,1],['home','upperFloor'],'tidy'],['shoeCabinet','현관 신발장',70,[2,1],['home','upperFloor'],'tidy'],
 ['coatRack','우드 코트 행거',45,[1,1],householdIndoor,'dress'],['laundryBasket','담요 빨래 바구니',35,[1,1],householdIndoor,'tidy'],
 ['washingMachine','드럼 세탁기',95,[2,2],['home','upperFloor'],'watch'],['towelCabinet','수건 정리장',75,[2,1],householdIndoor,'tidy'],
 ['vanity','거울 화장대',120,[2,1],householdBedrooms,'dress'],['mirrorStand','둥근 전신 거울',55,[1,1],householdBedrooms,'dress'],
 ['bookCart','책과 머그 트롤리',55,[1,1],householdIndoor,'read'],['sewingDesk','재봉 작업대',120,[2,2],householdBedrooms,'study'],
 ['catTower','친구들의 놀이 타워',110,[2,2],householdIndoor,'play'],['wateringCan','물뿌리개와 화분',30,[1,1],['yard','garden'],'water'],
 ['birdbath','정원 물 받침',55,[1,1],['yard','garden'],'watch'],['greenhouse','작은 온실 선반',150,[3,2],['yard','garden'],'water'],
 ['barbecue','바비큐 그릴',110,[2,2],['yard','garden'],'watch'],['picnicTable','정원 피크닉 테이블',140,[3,3],['yard','garden'],'tea'],
 ['pottedTree','레몬 나무 화분',90,[2,2],['yard','garden','home','upperFloor'],'water'],['flowerCart','꽃 수레',110,[2,2],['yard','garden'],'water']
];
const premiumDescriptions={gardenSwing:'꽃무늬 지붕과 두 개의 방석이 있는 정원 그네 · 앉아 쉬기',gardenFountain:'두 단의 물받이와 물방울이 반짝이는 정원 분수',campTent:'별 장식과 포근한 입구가 있는 캠핑 텐트 · 앞에서 쉬기',firePit:'둥근 돌과 장작을 모은 화로 · 누르면 불 켜기/끄기',piano:'원목 몸체와 흑백 건반이 있는 업라이트 피아노 · 건반 연주',aquarium:'작은 물고기와 수초, 수납장을 함께 둔 수조 · 물고기 구경',premiumTV:'600 하트 · 화면을 켜고 함께 영화 보는 대형 TV',premiumFridge:'500 하트 · 문을 열어 시원한 간식을 꺼내요',premiumWasher:'400 하트 · 빨래를 넣으면 드럼이 돌아가요'};
export const HOUSEHOLD_PRODUCTS=householdEntries.map(([id,name,price,footprint,spaces,action])=>({id,name,price,footprint,spaces,action,type:'furniture',symbol:'⌂',description:premiumDescriptions[id]||'네 방향으로 배치하는 우리 집 세간살이'}));
export const TABLETOP_PRODUCTS=[
 ['mealPlate','따뜻한 한 끼',20],['toastPlate','토스트 브런치',15],['fruitPlate','과일 접시',15],['cakePlate','딸기 케이크',25],['teaSet','둘의 찻잔',20],['soupBowl','따뜻한 수프',15]
].map(([id,name,price])=>({id,name,price,type:'furniture',symbol:'◡',surface:'dining',footprint:[.65,.65],spaces:['home','upperFloor','yard','garden'],description:'식탁 상판에만 올리는 음식 장식'}));
export function isTabletop(product){return TABLETOP_PRODUCTS.some(p=>p.id===product);}
