/**
 * 夢境電影院 6 幕劇本與偵探身體線索 + 第 2 週情緒溫度計分析資料
 * 日後可直接在此擴充更多關卡
 */
export const SCENARIOS = [
  {
    id: 1,
    shortTitle: '第 1 幕：打翻早餐',
    title: '第 1 幕：打翻早餐',
    story:
      '一早萊莉起得很慢，吃早餐時不小心把牛奶打翻在衣服上，媽媽一直催促她出門，她氣呼呼地上學去了。',
    clues: '身體熱熱的、眉頭皺起來、心跳加快',
    validEmotions: ['怒怒', '阿焦'],
    explanation:
      '牛奶打翻讓人覺得很生氣（<span style="color:#B91C1C"><ruby>怒<rt>ㄋㄨˋ</rt></ruby><ruby>怒<rt>ㄋㄨˋ</rt></ruby></span>），媽媽一直催快遲到了又讓人好緊張（<span style="color:#C2410C"><ruby>阿<rt>ㄚ</rt></ruby><ruby>焦<rt>ㄐㄧㄠ</rt></ruby></span>）！',
    thermometer: {
      suggestedEmotion: '怒怒',
      suggestedLevel: 3,
      bodySignal: '身體熱熱的、眉頭皺起來、心跳加快、說話語氣變急',
      levelReason:
        '牛奶打翻又一直被催促，讓<span style="color:#B91C1C"><ruby>怒<rt>ㄋㄨˋ</rt></ruby><ruby>怒<rt>ㄋㄨˋ</rt></ruby></span>和<span style="color:#C2410C"><ruby>阿<rt>ㄚ</rt></ruby><ruby>焦<rt>ㄐㄧㄠ</rt></ruby></span>衝上 3 分「黃燈警告線」；雖然氣呼呼的，但還沒摔東西或罵人，正是踩煞車的好時機！',
    },
  },
  {
    id: 2,
    shortTitle: '第 2 幕：遲到被罰',
    title: '第 2 幕：遲到被罰',
    story:
      '萊莉晚到學校遲到 20 分鐘！老師生氣地讓她罰站，今天早上都不准下課，萊莉在後面站著哭泣。',
    clues: '眼淚流出來、拳頭握緊、身體發抖怕被罵',
    validEmotions: ['怒怒', '憂憂', '驚驚'],
    explanation:
      '被罰站不能下課好難過（<span style="color:#1D4ED8"><ruby>憂<rt>ㄧㄡ</rt></ruby><ruby>憂<rt>ㄧㄡ</rt></ruby></span>）、生氣自己早上動作慢（<span style="color:#B91C1C"><ruby>怒<rt>ㄋㄨˋ</rt></ruby><ruby>怒<rt>ㄋㄨˋ</rt></ruby></span>），也有點害怕老師生氣（<span style="color:#6D28D9"><ruby>驚<rt>ㄐㄧㄥ</rt></ruby><ruby>驚<rt>ㄐㄧㄥ</rt></ruby></span>）！',
    thermometer: {
      suggestedEmotion: '憂憂',
      suggestedLevel: 4,
      bodySignal: '眼淚停不下來、雙手緊握拳頭、身體緊繃發抖',
      levelReason:
        '遲到又被罰站不能下課，<span style="color:#1D4ED8"><ruby>憂<rt>ㄧㄡ</rt></ruby><ruby>憂<rt>ㄧㄡ</rt></ruby></span>與<span style="color:#B91C1C"><ruby>怒<rt>ㄋㄨˋ</rt></ruby><ruby>怒<rt>ㄋㄨˋ</rt></ruby></span>一起衝到 4 分「紅燈預警」，眼淚直流、身體也緊繃到快控制不住了。',
    },
  },
  {
    id: 3,
    shortTitle: '第 3 幕：上台分享',
    title: '第 3 幕：上台分享',
    story:
      '社會課時，老師突然點名萊莉上台分享溜冰比賽經驗，但她完全沒有準備，看著大家手心冒汗、心跳加速。',
    clues: '手心冒汗、心跳砰砰跳、臉紅紅想躲起來',
    validEmotions: ['阿羞', '驚驚'],
    explanation:
      '被全班盯著看覺得害羞臉紅（<span style="color:#BE185D"><ruby>阿<rt>ㄚ</rt></ruby><ruby>羞<rt>ㄒㄧㄡ</rt></ruby></span>），突然被叫上台沒準備又讓人好緊張害怕（<span style="color:#6D28D9"><ruby>驚<rt>ㄐㄧㄥ</rt></ruby><ruby>驚<rt>ㄐㄧㄥ</rt></ruby></span>）！',
    thermometer: {
      suggestedEmotion: '驚驚',
      suggestedLevel: 4,
      bodySignal: '手心冒冷汗、心跳砰砰跳得很快、臉頰紅熱想躲起來',
      levelReason:
        '沒準備突然被叫上台，全班盯著看讓<span style="color:#6D28D9"><ruby>驚<rt>ㄐㄧㄥ</rt></ruby><ruby>驚<rt>ㄐㄧㄥ</rt></ruby></span>與<span style="color:#BE185D"><ruby>阿<rt>ㄚ</rt></ruby><ruby>羞<rt>ㄒㄧㄡ</rt></ruby></span>飆到 4 分高強度，心臟砰砰跳、腳都快發抖了！',
    },
  },
  {
    id: 4,
    shortTitle: '第 4 幕：萊莉的勇氣',
    title: '第 4 幕：萊莉的勇氣',
    story:
      '下課時老師走過來說：「雖然你今天遲到，但你剛剛有努力地上台分享，沒有逃避，老師覺得你很棒哦。」萊莉聽了之後嘴角微微上揚。',
    clues: '臉頰有點熱熱的、嘴角忍不住往上揚',
    validEmotions: ['阿羞', '樂樂'],
    explanation:
      '被老師稱讚既有點不好意思（<span style="color:#BE185D"><ruby>阿<rt>ㄚ</rt></ruby><ruby>羞<rt>ㄒㄧㄡ</rt></ruby></span>），心裡又覺得超級開心、有成就感（<span style="color:#B45309"><ruby>樂<rt>ㄌㄜˋ</rt></ruby><ruby>樂<rt>ㄌㄜˋ</rt></ruby></span>）！',
    thermometer: {
      suggestedEmotion: '樂樂',
      suggestedLevel: 2,
      bodySignal: '臉頰微微發熱、嘴角忍不住往上揚、呼吸平穩舒服',
      levelReason:
        '被老師溫柔鼓勵後，<span style="color:#B45309"><ruby>樂<rt>ㄌㄜˋ</rt></ruby><ruby>樂<rt>ㄌㄜˋ</rt></ruby></span>和<span style="color:#BE185D"><ruby>阿<rt>ㄚ</rt></ruby><ruby>羞<rt>ㄒㄧㄡ</rt></ruby></span>帶來剛剛好、溫暖舒服的 2 分好心情，沒有過度激動。',
    },
  },
  {
    id: 5,
    shortTitle: '第 5 幕：與朋友吵架',
    title: '第 5 幕：與朋友吵架',
    story:
      '喬丹最近買了一雙新的溜冰鞋，萊莉想借來穿看看但喬丹不肯，兩個人吵了起來，喬丹大聲說：「這是我的東西，你才是不講理的人！」萊莉聽了很難過。',
    clues: '好想要那雙鞋、胸口氣噗噗、心裡酸酸想哭',
    validEmotions: ['怒怒', '阿慕', '憂憂'],
    explanation:
      '好想要朋友的新鞋（<span style="color:#0F766E"><ruby>阿<rt>ㄚ</rt></ruby><ruby>慕<rt>ㄇㄨˋ</rt></ruby></span>），借不到吵架氣噗噗（<span style="color:#B91C1C"><ruby>怒<rt>ㄋㄨˋ</rt></ruby><ruby>怒<rt>ㄋㄨˋ</rt></ruby></span>），被好朋友大聲罵又覺得好難過（<span style="color:#1D4ED8"><ruby>憂<rt>ㄧㄡ</rt></ruby><ruby>憂<rt>ㄧㄡ</rt></ruby></span>）！',
    thermometer: {
      suggestedEmotion: '怒怒',
      suggestedLevel: 5,
      bodySignal: '胸口像火燒、大聲回嘴吵架、眼淚衝出來、全身緊繃',
      levelReason:
        '好想要卻被拒絕還大吵一架，<span style="color:#B91C1C"><ruby>怒<rt>ㄋㄨˋ</rt></ruby><ruby>怒<rt>ㄋㄨˋ</rt></ruby></span>直接衝上 5 分「爆發紅區」！這時候大腦會失去冷靜，最需要按暫停先降溫。',
    },
  },
  {
    id: 6,
    shortTitle: '第 6 幕：媽媽的關心',
    title: '第 6 幕：媽媽的關心',
    story:
      '萊莉放學回家，媽媽問她今天還順利嗎？萊莉說：「今天發生很多事情，我覺得有點累。」一邊吃著晚餐一邊跟媽媽分享，心情好多了。',
    clues: '肩膀原本軟趴趴沒力氣，說完話後身體變輕鬆了',
    validEmotions: ['阿廢', '樂樂'],
    explanation:
      '一整天發生好多事覺得累累無力（<span style="color:#4338CA"><ruby>阿<rt>ㄚ</rt></ruby><ruby>廢<rt>ㄈㄟˋ</rt></ruby></span>），把心裡話說給媽媽聽之後，心情變輕鬆快樂了（<span style="color:#B45309"><ruby>樂<rt>ㄌㄜˋ</rt></ruby><ruby>樂<rt>ㄌㄜˋ</rt></ruby></span>）！',
    thermometer: {
      suggestedEmotion: '樂樂',
      suggestedLevel: 1,
      bodySignal: '肩膀放鬆下來、呼吸變深變慢、能好好說話分享心情',
      levelReason:
        '把煩惱跟媽媽說出來並得到關心，壓力慢慢退去，回到最平穩舒服、能好好溝通的 1 分狀態！',
    },
  },
];
