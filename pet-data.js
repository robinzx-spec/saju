/*!
 * SAJU. — pet-data.js  (v1.3 · Pet Saju 🐾)
 * ---------------------------------------------------------------------------
 * Content for the Pet Saju mode — every string is written twice (English and
 * Korean). Nothing here is veterinary or medical advice: it is a playful
 * translation of the pet's five-element chart for fun and reflection.
 *
 * Export: window.PetSajuData
 *   species    → dog / cat labels + fallback names
 *   persona    → [species][element] { name, tagline, text, keywords }
 *   fortune2027→ [species][element] one-line 2027 Fire Goat (丁未) reading
 *   mood2027   → [element] short mood word
 *   care       → [species][element] { walk, play, rest, treat } caretaker tips
 *   careTitles → [species] { walk, play, rest, treat } tile titles
 *   stemVibe   → [0..9] one-line vibe for the birth-day stem (일간)
 * ---------------------------------------------------------------------------
 */
(function (root) {
  "use strict";

  var species = {
    dog: {
      en: "Dog", ko: "강아지", enLong: "Dog", koLong: "강아지",
      defaultName: { en: "Mystery Dog", ko: "이름 모를 댕댕이" }
    },
    cat: {
      en: "Cat", ko: "고양이", enLong: "Cat", koLong: "고양이",
      defaultName: { en: "Mystery Cat", ko: "이름 모를 냥이" }
    }
  };

  var persona = {
    dog: {
      wood: {
        name: { en: "The Trail Scout", ko: "산책 탐험가" },
        tagline: {
          en: "Born to sniff every tree on the block — twice.",
          ko: "동네 나무마다 한 번씩은 더 냄새 맡아야 하는 아이."
        },
        text: {
          en: "Wood is growing energy: curious, sociable, always one smell ahead. Your dog makes friends at the park, checks every bush like it is hiding a secret, and lights up around other dogs and kids. Roots matter too — steady rules and room to roam help them grow tall. Offer new trails and a little patience.",
          ko: "목 기운은 쑥쑥 자라는 에너지입니다. 호기심 많고 사교적이며, 늘 한 냄새 앞서 나가요. 공원에 가면 친구를 만들고, 덤불마다 비밀이라도 든 듯 살피며, 다른 강아지와 아이들을 보면 눈이 반짝입니다. 뿌리도 중요해요. 한결같은 규칙과 맘껏 돌아다닐 공간이 있으면 가장 잘 자랍니다. 새 산책로와 조금의 기다림을 건네 보세요."
        },
        keywords: { en: ["Curious", "Sociable", "Grows fast"], ko: ["호기심", "사교왕", "쑥쑥"] }
      },
      fire: {
        name: { en: "The Shadow Sitter", ko: "집사 스토커" },
        tagline: {
          en: "Pure sunshine with a tail — where you go, the party follows.",
          ko: "꼬리에 태양을 달고 다니는 아이 — 집사가 가는 곳이 곧 축제."
        },
        text: {
          en: "Fire is the spark in your dog’s chest: they greet you like you have been gone for a year (it was ten minutes) and would happily sprint at every doorbell. Energy comes in bright bursts, then a dramatic flop onto the nearest lap. They love loudly and forgive quickly — just give them a job to do and a stage to do it on.",
          ko: "화 기운은 댕댕이 가슴속의 작은 불꽃입니다. 십 분만 나갔다 들어와도 일 년 만에 본 것처럼 반기고, 초인종만 울려도 전속력으로 달려갑니다. 에너지는 반짝 쏟아졌다가 가장 가까운 무릎 위에 드라마틱하게 폴 하고 눕습니다. 사랑을 크게 하고 미움은 금방 잊어요. 해 줄 일 하나와 박수쳐 줄 무대만 주세요."
        },
        keywords: { en: ["Sunny", "Loyal", "Zoomie-powered"], ko: ["햇살", "충성", "질주 본능"] }
      },
      earth: {
        name: { en: "The Snack Keeper", ko: "간식 지킴이" },
        tagline: {
          en: "Keeper of the sofa, treasurer of every treat.",
          ko: "소파의 주인, 모든 간식의 회계 담당."
        },
        text: {
          en: "Steady, food-motivated and deeply devoted to routine. Your dog knows exactly what time it is — especially if a treat is part of it — and guards the softest spot in the house like a small, furry landlord. They don’t need grand adventures; they want you beside them, same walk, same sofa, same bowl. Calm rituals are how they feel loved.",
          ko: "차분하고 간식에 진심이며, 늘 같은 루틴을 사랑합니다. 우리 댕댕이는 시간을 정확히 알아요 — 특히 간식이 걸린 시간은요. 그리고 집에서 가장 푹신한 자리를 작고 복슬복슬한 집주인처럼 지켜냅니다. 대단한 모험이 아니라 곁에 있는 집사, 같은 산책길, 같은 소파, 같은 밥그릇이면 충분해요. 차분한 하루의 반복이 이 아이에게는 사랑입니다."
        },
        keywords: { en: ["Steady", "Treat-wise", "Homebody"], ko: ["든든", "간식 박사", "집순이"] }
      },
      metal: {
        name: { en: "The Little Knight", ko: "꼬마 기사" },
        tagline: {
          en: "Neatly groomed, sharp-eared, and firmly on guard.",
          ko: "단정한 털, 쫑긋한 귀, 한자리를 지키는 파수꾼."
        },
        text: {
          en: "Metal is precision: your dog likes a tidy routine, clear rules and a clean bed. They take their job — watching the front door, supervising the mail — very seriously, and can be a little selective about new people and dogs. They show affection with quiet, gentlemanly devotion rather than slobbery chaos. With this noble heart, praise goes further than snacks.",
          ko: "금 기운은 정확함입니다. 우리 댕댕이는 단정한 루틴, 분명한 규칙, 깨끗한 잠자리를 좋아합니다. 현관을 지키고 우편물을 감독하는 일을 아주 진지하게 여기며, 새 사람과 새 강아지에게는 조금 까다로울 수 있어요. 침 흘리며 폭발하는 애정보다 조용하고 신사적인 헌신으로 마음을 보여 줍니다. 이 고귀한 가슴에는 간식보다 칭찬이 더 잘 통합니다."
        },
        keywords: { en: ["Neat", "Vigilant", "Dignified"], ko: ["단정", "경계", "품격"] }
      },
      water: {
        name: { en: "The Quiet Heart", ko: "마음 읽는 아이" },
        tagline: {
          en: "Sits close, listens closer — knows your mood before you do.",
          ko: "가까이 앉고, 더 가까이 듣습니다 — 집사 기분을 먼저 알아요."
        },
        text: {
          en: "Water is deep feeling. Your dog reads the room like a book: they lean on you on hard days, grow cautious around loud strangers, and bond hard with one or two favourite people. They love gentle, quiet time — a slow sniff-walk, a soft blanket, a hand resting on their back. Their devotion is a quiet tide, and it never really leaves.",
          ko: "수 기운은 깊은 마음입니다. 우리 댕댕이는 방 안의 공기를 책 읽듯 읽어요. 힘든 날엔 기대 오고, 시끄러운 낯선 사람 앞에서는 조심스러워지며, 한두 명의 가장 좋아하는 사람과는 깊이 이어집니다. 천천히 냄새 맡는 산책, 부드러운 담요, 등에 올린 손 — 조용한 시간을 사랑합니다. 이 아이의 헌신은 조용한 물결이고, 결코 멀어지지 않습니다."
        },
        keywords: { en: ["Empathic", "Gentle", "Deep-hearted"], ko: ["공감", "온순", "깊은 마음"] }
      }
    },
    cat: {
      wood: {
        name: { en: "The Curious Climber", ko: "호기심 정글 탐험가" },
        tagline: {
          en: "Every box is a new planet, every shelf a mountain.",
          ko: "박스는 새 행성, 선반은 산맥인 아이."
        },
        text: {
          en: "Wood cats are alert, agile explorers with a hunter’s patience. They need vertical territory — cat trees, shelves, stacked boxes — and a daily hunt-and-chase game to keep that growing mind busy. They bond through shared adventures rather than constant petting, and they show love by bringing their treasures to your feet.",
          ko: "목 기운 냥이는 촉이 날카롭고 날렵한 탐험가예요. 사냥꾼의 인내심도 타고났습니다. 캣타워·선반·박스 탑처럼 위로 올라갈 영역이 꼭 필요하고, 매일 한 번은 쫓고 잡는 놀이로 쑥쑥 자라는 두뇌를 채워 주세요. 끊임없이 쓰다듬기보다 함께 노는 시간으로 정이 쌓이고, 보물을 발 앞에 가져다 놓는 것이 사랑의 표시입니다."
        },
        keywords: { en: ["Explorer", "Agile", "Independent"], ko: ["탐험가", "날렵", "쿨한 애정"] }
      },
      fire: {
        name: { en: "The Sunbeam Diva", ko: "햇살 위의 스타" },
        tagline: {
          en: "A one-cat show — warm to the room, warming to exactly one human.",
          ko: "온 집안의 주인공 — 방 전체를 따뜻하게, 그리고 딱 한 사람만 더 뜨겁게."
        },
        text: {
          en: "Your cat burns bright: first to investigate the guest, first to claim the highest shelf and the warmest lap. They talk a lot, carry their tail high, and want affection on their own fiery timetable. Leave them a sunlit window and a few minutes of full attention every evening — that is their version of applause.",
          ko: "우리 냥이는 타고난 무대 체질이에요. 손님이 오면 제일 먼저 다가가 살피고, 가장 높은 선반과 가장 따뜻한 무릎을 먼저 차지합니다. 말도 많고 꼬리도 높이 세우며, 애정은 자기만의 뜨거운 시간표대로 원해요. 햇빛 드는 창가와 저녁 몇 분의 온전한 관심 — 그게 이 아이에게는 박수입니다."
        },
        keywords: { en: ["Radiant", "Expressive", "Centre-stage"], ko: ["빛나는", "표정 부자", "주인공"] }
      },
      earth: {
        name: { en: "The Sofa Fairy", ko: "소파 요정" },
        tagline: {
          en: "Ruler of cozy places — slightly round, endlessly comforting.",
          ko: "포근한 곳의 지배자 — 살짝 통통하고, 끝없이 편안한."
        },
        text: {
          en: "Earth is the cat that makes any room feel like home. They nap in exactly the spot you wanted, appear the second a snack wrapper crinkles, and claim your lap with solemn, well-deserved ceremony. Change unsettles them, so keep meals and bedtime steady — their quiet warmth is the living heartbeat of your home.",
          ko: "우리 냥이는 어느 방이든 집처럼 만들어 주는 고양이입니다. 마침 집사가 앉고 싶던 바로 그 자리에서 자고, 과자봉지 소리만 나도 순간 나타나며, 당연하다는 듯 엄숙하게 무릎을 차지합니다. 변화에는 예민하니 식사와 잠자리 시간을 꼭꼭 지켜 주세요. 이 아이의 조용한 온기는 바로 집안의 심장 박동입니다."
        },
        keywords: { en: ["Cozy", "Routine-loving", "Gentle"], ko: ["포근", "루틴 지키미", "다정"] }
      },
      metal: {
        name: { en: "The Velvet Critic", ko: "벨벳 심사위원" },
        tagline: {
          en: "Faultless taste, spotless fur, and strong opinions about your schedule.",
          ko: "완벽한 취향, 티끌 없는 털, 그리고 집사 일정에 대한 단호한 의견."
        },
        text: {
          en: "Your metal cat is elegant, particular and quietly hilarious. They inspect every new object with a critic’s pause, keep themselves immaculate, and show affection in careful, deliberate doses. Noise and chaos are their enemies — give them a calm, ordered corner, a scratching post that meets their standards, and respect the tail when it says “no thanks.”",
          ko: "금 기운 냥이는 우아하고 까다로우며, 조용히 웃기는 아이예요. 새 물건은 심사위원처럼 한참 들여다본 뒤 결정하고, 스스로를 늘 반짝이게 돌보며, 애정은 신중하고 조금씩 건넵니다. 소음과 혼란이 적이니, 조용하고 정돈된 구석과 자기 기준을 만족시킬 스크래처를 주고, 꼬리가 ‘사양’이라고 말할 땐 존중해 주세요."
        },
        keywords: { en: ["Elegant", "Accurate", "Discerning"], ko: ["우아", "정확", "까다로움"] }
      },
      water: {
        name: { en: "The Midnight Philosopher", ko: "새벽의 철학자" },
        tagline: {
          en: "Silent paws, deep thoughts, and 3 a.m. moonlit zoomies.",
          ko: "소리 없는 발, 깊은 생각, 그리고 새벽 세 시의 달빛 질주."
        },
        text: {
          en: "Water cats are dreamy, watchful and full of hidden feelings. They observe from a quiet corner, hide when the house gets loud, and choose one safe human to follow from room to room in near silence. They love flowing water, soft hiding spots and slow blinks. Patience earns their trust — once given, it is a lifelong secret bond.",
          ko: "수 기운 냥이는 몽글몽글하고 관찰이 많으며, 마음을 숨겨 두는 듯해요. 조용한 구석에서 세상을 바라보다가 집안이 시끄러우면 숨고, 한 명의 안전한 사람을 골라 거의 소리 없이 방마다 따라다닙니다. 흐르는 물, 포근한 숨숨집, 천천히 눈 깜빡여 주기를 좋아해요. 기다려 주면 마음을 열고, 한 번 얻은 신뢰는 평생의 비밀 약속이 됩니다."
        },
        keywords: { en: ["Dreamy", "Intuitive", "Shy-sweet"], ko: ["몽환", "직감", "수줍 애정"] }
      }
    }
  };

  /* 2027 丁未 (Fire Goat) — one-line pet fortune per species × strongest element */
  var fortune2027 = {
    dog: {
      wood: {
        en: "2027 kindles your dog’s curiosity — new trails to sniff, new parks, and room to grow.",
        ko: "2027년 불이 댕댕이의 호기심을 지펴요. 새 산책로, 새 공원, 그리고 한 뼘 더 자랄 자리."
      },
      fire: {
        en: "Goat year gathers around your dog’s flame — more lap-time audiences and the year’s best zoomies.",
        ko: "붉은 양의 해가 댕댕이의 불꽃 곁에 모입니다. 무릎 위 관객과 올해 최고의 질주가 기다려요."
      },
      earth: {
        en: "Fire feeds Earth in 2027 — a warm, snack-rich year for your steady sofa keeper.",
        ko: "2027년 불이 흙을 데웁니다. 소파를 지키는 든든한 아이에게 간식 냄새 가득한 따뜻한 한 해."
      },
      metal: {
        en: "2027’s Fire tempers your dog’s Metal — confident little parades and much-deserved praise.",
        ko: "2027년 불이 댕댕이의 금을 단련합니다. 자신감 넘치는 작은 행진과 마땅히 받을 칭찬이 가득한 해."
      },
      water: {
        en: "2027 warms your dog’s Water — guard quiet naps, slow sniff-walks and gentle evenings.",
        ko: "2027년 불이 댕댕이의 물을 조금 데웁니다. 조용한 낮잠과 천천히 냄새 맡는 산책, 부드러운 저녁을 꼭 지켜 주세요."
      }
    },
    cat: {
      wood: {
        en: "2027 kindles your cat’s curiosity — new boxes, higher shelves, and a little more room to grow.",
        ko: "2027년 불이 냥이의 호기심을 지펴요. 새 박스, 더 높은 선반, 한 뼘 더 자랄 자리."
      },
      fire: {
        en: "Goat year gathers around your cat’s flame — sunbeam audiences and the year’s best midnight zoomies.",
        ko: "붉은 양의 해가 냥이의 불꽃 곁에 모입니다. 햇살 객석과 올해 최고의 한밤중 질주가 기다려요."
      },
      earth: {
        en: "Fire feeds Earth in 2027 — a warm, treat-rich year for your cozy sofa fairy.",
        ko: "2027년 불이 흙을 데웁니다. 포근한 소파 요정에게 간식 냄새 가득한 따뜻한 한 해."
      },
      metal: {
        en: "2027’s Fire tempers your cat’s Metal — glossy-fur days, admiring glances and well-earned applause.",
        ko: "2027년 불이 냥이의 금을 단련합니다. 윤기 나는 털, 감탄하는 시선, 마땅히 받을 박수가 가득한 해."
      },
      water: {
        en: "2027 warms your cat’s Water — guard quiet hiding spots, slow blinks and moonlit naps.",
        ko: "2027년 불이 냥이의 물을 조금 데웁니다. 조용한 숨숨집, 천천히 눈 깜빡이기, 달빛 낮잠을 꼭 지켜 주세요."
      }
    }
  };

  var mood2027 = {
    wood: { en: "Growing", ko: "쑥쑥" },
    fire: { en: "Glowing", ko: "반짝반짝" },
    earth: { en: "Snacking", ko: "냠냠" },
    metal: { en: "Shining", ko: "반들반들" },
    water: { en: "Dreaming", ko: "몽글몽글" }
  };

  /* Caretaker notes — 4 tiles per species × element */
  var careTitles = {
    dog: {
      walk: { en: "Walk", ko: "산책" },
      play: { en: "Play", ko: "놀이" },
      rest: { en: "Rest", ko: "휴식" },
      treat: { en: "Treat mood", ko: "간식 무드" }
    },
    cat: {
      walk: { en: "Window safari", ko: "창밖 산책" },
      play: { en: "Play", ko: "놀이" },
      rest: { en: "Rest", ko: "휴식" },
      treat: { en: "Treat mood", ko: "간식 무드" }
    }
  };

  var care = {
    dog: {
      wood: {
        walk: {
          en: "A new route every week — let them sniff one whole block for ten minutes. It’s their newspaper.",
          ko: "매주 새 길로. 한 블록을 십 분씩 맘껏 냄새 맡게 해 주세요. 그게 아이의 신문이에요."
        },
        play: {
          en: "Fetch and tug are great; hide-and-seek makes their brain sprout.",
          ko: "공놀이와 줄다리기가 좋아요. 숨바꼭질은 두뇌를 쑥쑥 자라게 합니다."
        },
        rest: {
          en: "After play, a chew toy and one open window to watch the world.",
          ko: "놀고 난 뒤엔 씹을 장난감과 세상을 바라볼 열린 창문 한 곳."
        },
        treat: {
          en: "Crunchy green-smelling treats or a carrot stick — hide a few tiny pieces for a treasure hunt.",
          ko: "아삭하고 풀 냄새 나는 간식, 당근 한 조각 — 작게 잘라 곳곳에 숨겨 보물찾기."
        }
      },
      fire: {
        walk: {
          en: "Short, brisk and lively — finish before they overheat and always bring water.",
          ko: "짧고 경쾌하게, 과열되기 전에 마무리하고 물을 꼭 챙기세요."
        },
        play: {
          en: "Sprint games, frisbee and silly praise — give them a job and a stage.",
          ko: "전력 질주, 프리스비, 과장된 칭찬 — 해 줄 일과 무대를 주세요."
        },
        rest: {
          en: "A shaded, quiet mat with a chew; teach an “off switch” after play.",
          ko: "그늘진 조용한 매트와 씹을 거리; 놀이 뒤엔 쉬는 법도 가르쳐 주세요."
        },
        treat: {
          en: "Frozen treats or a stuffed toy to cool that furnace — one at a time.",
          ko: "얼린 간식이나 속을 채운 장난감으로 불꽃 식히기 — 하나씩요."
        }
      },
      earth: {
        walk: {
          en: "Same time, same route to start — let them stop and check “their” spots.",
          ko: "시작은 늘 같은 시간, 같은 길로 — 자기만의 냄새 자리를 확인하게 해 주세요."
        },
        play: {
          en: "Snuffle mats and treat puzzles make them happiest.",
          ko: "노즈워크 매트와 간식 퍼즐이 제일 행복해요."
        },
        rest: {
          en: "A fixed nap spot — the softest one, with a sunny view.",
          ko: "늘 그 자리 낮잠 자리 — 가장 푹신하고 햇살이 보이는 곳."
        },
        treat: {
          en: "A steady snack schedule, small portions, and a crunchy bite after lunch.",
          ko: "정해진 간식 시간표, 조금씩, 점심 뒤엔 아삭한 한 입."
        }
      },
      metal: {
        walk: {
          en: "A tidy, calm walk with clear rules — heel, stop, praise. They love the routine.",
          ko: "규칙이 분명한 단정한 산책 — 옆에 서기, 멈추기, 칭찬. 루틴을 사랑합니다."
        },
        play: {
          en: "Tricks and precision games: sit, wait, fetch-then-wait. Praise beats snacks.",
          ko: "트릭과 정확한 놀이: 앉기, 기다리기, 공 가져와 멈추기. 간식보다 칭찬이 더 잘 통해요."
        },
        rest: {
          en: "A clean, quiet corner of their own — undisturbed.",
          ko: "깨끗하고 조용한 자기만의 구석 — 방해받지 않게."
        },
        treat: {
          en: "Neat little snacks that don’t crumble, followed by a brushing session.",
          ko: "부스러기 안 나는 단정한 간식, 간식 뒤엔 브러싱 타임."
        }
      },
      water: {
        walk: {
          en: "Slow, quiet sniff-walks away from crowds — let them lead.",
          ko: "사람 많은 곳을 피해 천천히 조용히 냄새 맡으며 — 아이가 앞장서게."
        },
        play: {
          en: "Gentle fetch, soft tug, and long cuddle breaks.",
          ko: "부드러운 공놀이, 은근한 줄다리기, 그리고 길게 안아 주기."
        },
        rest: {
          en: "A quiet dim corner, a soft blanket, and your scent nearby.",
          ko: "조용하고 어두운 구석, 부드러운 담요, 가까이에 집사 냄새."
        },
        treat: {
          en: "Soft, moist treats and a warm drink of water after quiet time.",
          ko: "부드럽고 촉촉한 간식, 조용히 쉰 뒤 미지근한 물 한 모금."
        }
      }
    },
    cat: {
      wood: {
        walk: {
          en: "A perch by a birdy window or a safe catio moment — let them watch, pounce and track.",
          ko: "새가 보이는 창가 자리나 안전한 캣타워 산책 — 바라보고, 덮치고, 따라가게."
        },
        play: {
          en: "Wand toys that dart and hide; end every session with a catch.",
          ko: "사냥감처럼 숨고 달아나는 낚싯대 놀이; 매번 한 번은 잡게 해 주세요."
        },
        rest: {
          en: "A high shelf and one new box to explore each week.",
          ko: "높은 선반과 매주 새 박스 하나."
        },
        treat: {
          en: "Meaty bites hidden in a puzzle toy — the hunt is the treat.",
          ko: "퍼즐 장난감에 숨긴 고기 간식 — 찾는 과정이 곧 간식."
        }
      },
      fire: {
        walk: {
          en: "A sunny window seat — plus a short harness stroll only if they genuinely enjoy it.",
          ko: "햇살 드는 창가 자리 — 하네스 산책은 아이가 정말 좋아할 때만 짧게."
        },
        play: {
          en: "Laser-and-dash, feather chases and a tall cat tree for dramatic landings.",
          ko: "레이저 추격, 깃털 사냥, 드라마틱한 착지를 위한 높은 캣타워."
        },
        rest: {
          en: "Warm sunbeam patches and a lap that stays put for ten minutes.",
          ko: "따뜻한 햇볕 자리와 십 분쯤 꼼짝 않는 무릎."
        },
        treat: {
          en: "A little lickable treat on your finger — after the performance, of course.",
          ko: "손가락에 짜 주는 소량의 츄르 — 물론 공연이 끝난 뒤에."
        }
      },
      earth: {
        walk: {
          en: "The same window perch every morning; add one new box a month, not more.",
          ko: "매일 아침 늘 같은 창가 자리; 새 박스는 한 달에 하나만."
        },
        play: {
          en: "Slow, short chasing with a plush mouse — then let them win and eat.",
          ko: "봉제 쥐로 느긋하고 짧게 쫓기 놀이 — 이기게 하고 먹게 해 주세요."
        },
        rest: {
          en: "Fixed meal and nap times; the softest bed in the warmest spot.",
          ko: "정해진 식사·낮잠 시간; 가장 따뜻한 자리의 가장 푹신한 침대."
        },
        treat: {
          en: "A small, regular snack from the same bowl, at the same hour.",
          ko: "같은 시간, 같은 그릇에 조금씩 규칙적으로."
        }
      },
      metal: {
        walk: {
          en: "An immaculate window ledge with a tidy view — grooming sessions count as bonding.",
          ko: "반짝이는 창가 턱과 정돈된 전망 — 브러싱 시간도 애정 표현이에요."
        },
        play: {
          en: "Puzzle feeders and precision paw games; let them win elegantly.",
          ko: "퍼즐 급식기와 정교한 앞발 놀이; 우아하게 이기게 해 주세요."
        },
        rest: {
          en: "A quiet, orderly corner that no one bumps into.",
          ko: "아무도 부딪히지 않는 조용하고 정돈된 구석."
        },
        treat: {
          en: "Single-ingredient, tidy bites — placed on a clean little dish.",
          ko: "부스러기 적은 단일 원료 간식 — 깨끗한 작은 접시에."
        }
      },
      water: {
        walk: {
          en: "A quiet window with rain sounds or a flowing fountain to watch — calm is the outing.",
          ko: "빗소리 들리는 조용한 창가, 흐르는 분수형 정수기 바라보기 — 차분함이 곧 산책."
        },
        play: {
          en: "Slow feather-wand play in a dim room; never loud, never sudden.",
          ko: "어둑한 방에서 느린 깃털 놀이; 크거나 갑작스럽게 하지 않기."
        },
        rest: {
          en: "A covered hiding nook and slow blinks across the room.",
          ko: "덮인 숨숨집, 그리고 방 건너편에서 천천히 눈 깜빡여 주기."
        },
        treat: {
          en: "Soft mousse on a spoon — a quiet treat by the fountain.",
          ko: "숟가락에 부드러운 무스 간식 — 정수기 옆에서 조용히."
        }
      }
    }
  };

  /* Birth-day stem (일간) — a one-line flavour for the day pillar */
  var stemVibe = [
    { en: "Born on a 甲 Yang-Wood day — the tall-tree heart: slow to grow, hard to move, always reaching for the sunny side.", ko: "갑(甲) 양의 나무 날 — 큰 나무의 마음: 천천히 자라고, 쉽게 흔들리지 않으며, 늘 햇살 쪽으로 손을 뻗어요." },
    { en: "Born on a 乙 Yin-Wood day — the wild-vine heart: flexible, affectionate, happiest draped around you.", ko: "을(乙) 음의 나무 날 — 덩굴의 마음: 유연하고 애정 깊으며, 집사에게 기대 있을 때 가장 편안해요." },
    { en: "Born on a 丙 Yang-Fire day — the midday-sun heart: big, bright, impossible to miss.", ko: "병(丙) 양의 불 날 — 한낮의 태양: 크고 밝아서 지나치기 어려운 존재." },
    { en: "Born on a 丁 Yin-Fire day — the lantern heart: warm in small circles, quietly glowing for one person.", ko: "정(丁) 음의 불 날 — 등불의 마음: 작은 무리에서는 따뜻하고, 한 사람 곁에서 조용히 빛나요." },
    { en: "Born on a 戊 Yang-Earth day — the mountain heart: unmovable on the sofa, dependable through any storm.", ko: "무(戊) 양의 흙 날 — 산의 마음: 소파 위에선 꼼짝 않고, 어떤 날씨에도 든든해요." },
    { en: "Born on a 己 Yin-Earth day — the garden heart: nurturing, routine-loving and soft around the edges.", ko: "기(己) 음의 흙 날 — 텃밭의 마음: 잘 키워 주고 루틴을 사랑하며, 모서리가 부드러워요." },
    { en: "Born on a 庚 Yang-Metal day — the sword heart: direct, brave and honest about what it wants.", ko: "경(庚) 양의 금 날 — 칼의 마음: 직진, 용감하고, 원하는 것을 솔직하게 보여 줘요." },
    { en: "Born on a 辛 Yin-Metal day — the jewel heart: refined tastes and a shiny coat to match.", ko: "신(辛) 음의 금 날 — 보석의 마음: 세련된 취향, 그리고 그에 걸맞은 윤기 나는 털." },
    { en: "Born on a 壬 Yang-Water day — the ocean heart: playful depth and a big appetite for life (and snacks).", ko: "임(壬) 양의 수 날 — 바다의 마음: 깊은 애정, 그리고 인생(과 간식)에 대한 큰 욕심." },
    { en: "Born on a 癸 Yin-Water day — the morning-dew heart: gentle, sensitive, quietly sparkling at dawn.", ko: "계(癸) 음의 수 날 — 아침 이슬의 마음: 부드럽고 섬세하며, 새벽에 조용히 반짝여요." }
  ];

  root.PetSajuData = {
    species: species,
    persona: persona,
    fortune2027: fortune2027,
    mood2027: mood2027,
    careTitles: careTitles,
    care: care,
    stemVibe: stemVibe
  };
})(typeof self !== "undefined" ? self : this);
