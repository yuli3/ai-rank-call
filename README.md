# 그 1위, 어디서요?

가게로 “AI 검색 1위로 만들어 드려요”라는 광고 전화가 왔을 때, **통화를 끊기 전에** 여는 화면이에요.
전화 건 사람이 자랑한 “성공 사례 가게”를 GenRank의 4주 기록과 그 자리에서 대조하고, 나온 횟수에 맞는 되물을 문장을 만들어요. 말하기 어려우면 휴대폰이 대신 소리 내어 읽어요.

바로 써 보기: **https://tools.oiyo.net/ko/ai-rank-call/** · 시연 영상: https://youtu.be/lDnclO9zPM8 · 출처: [GenRank.com](https://www.genrank.com/ko-kr)

| 들은 말 고르기 | 성공 사례 가게 대조 | 우리 동네 답 | AI 6곳의 표 | 인터넷이 끊겼을 때 |
|---|---|---|---|---|
| ![들은 말을 고르는 첫 화면](docs/1-heard.png) | ![가게 이름을 적고 4주 기록과 대조한 화면](docs/2-claim.png) | ![부산 서면 카페 쪽 첫 화면](docs/3-place.png) | ![AI 6곳이 먼저 말한 카페 표](docs/4-board.png) | ![인터넷이 끊겨도 읽을 문장이 나온 화면](docs/5-offline.png) |

휴대폰 폭 390에서 찍은 실제 화면이에요.

## 누가, 언제 쓰나요

혼자 일하는 카페나 미용실 사장님이 손님을 받다가 광고 전화를 받은 순간이에요. 그래서 첫 화면이 검색창도 순위표도 아니고 “방금 뭐라고 하던가요?”예요.

1. 들은 말을 눌러요. 되물을 문장이 큰 글씨로 나와요.
2. “○○ 가게도 저희가 1위로 만들었어요”라고 하면 그 이름을 적어요. 예: “모모스커피 영도”는 4주 답 22번 가운데 3번만 먼저 나왔어요.
3. 문장을 읽거나, 휴대폰이 대신 말하게 하거나, 문자로 보내요.
4. 우리 동네 쪽을 저장하고 월요일 알림을 달력에 넣어요. 새 주의 답으로 바뀌면 다시 봐요.

## 자료에서 찾은 것 (2026-12-27 주까지 4주)

- 동네와 업종마다 AI 6곳에 똑같이 묻고 1,457번 견줬더니 **모든 AI가 같은 가게부터 말한 건 1번**이었어요.
- 한 AI만 봐도 4주 내내 같은 가게부터 말한 경우는 1,809번 가운데 339번(19%)이었어요. “이번 달 1위”를 사도 다음 달까지 간다는 보장이 없다는 뜻이에요.

세는 코드는 [`monthFacts`](src/lib/ai-rank-call/facts.mjs)이고, 자료가 바뀌면 화면 숫자도 같이 바뀌어요.

## 코드 보는 순서

| 파일 | 하는 일 |
|---|---|
| [`scripts/sync-ai-rank-call.mjs`](scripts/sync-ai-rank-call.mjs) | **GenRank API를 부르는 곳.** 한도와 오류를 처리하고 `week.json`을 만들어요 |
| [`.github/workflows/sync-ai-rank-call.yml`](.github/workflows/sync-ai-rank-call.yml) | 매주 월요일 07:00에 새 주를 받아 저장해요 |
| [`src/data/ai-rank-call/week.json`](src/data/ai-rank-call/week.json) | 저장된 4주 자료. 주마다 어느 AI가 어느 가게를 먼저 말했는지 |
| [`src/lib/ai-rank-call/facts.mjs`](src/lib/ai-rank-call/facts.mjs) | 숫자 세기, 가게 찾기, 되물을 문장 (시험 [`facts.test.mjs`](src/lib/ai-rank-call/facts.test.mjs)) |
| [`src/components/ai-rank-call/Claim.astro`](src/components/ai-rank-call/Claim.astro) | 성공 사례 가게 대조와 느림·오류·없음 안내 |
| [`src/pages/ko/ai-rank-call/[place].astro`](src/pages/ko/ai-rank-call/%5Bplace%5D.astro) | 동네·업종마다 한 쪽. GenRank의 같은 동네·업종 쪽을 연결 |

```
GenRank API v2 → sync 스크립트(매주) → week.json → 미리 만든 HTML 370쪽
                                              └→ shops.json → 기기 안에서 가게 이름 대조
```

## 쓰는 GenRank API

| 경로 | 쓰임 |
|---|---|
| `GET /api/v2/regions` | 재는 동네와 공개된 업종 |
| `GET /api/v2/models?scope=regional` | AI 6곳 이름 |
| `GET /api/v2/questions/results?slugs=…&region_id=…` | 이번 주 답에 나온 가게와 인용한 사이트 |
| `GET /api/v2/questions/{slug}/history?region_id=…&weeks=4` | 주마다 AI가 가장 먼저 말한 가게 |

순위표를 옮겨 싣지 않아요. AI마다 가장 먼저 말한 가게 하나와 우리가 센 숫자만 쓰고, 표 옆에 GenRank의 해당 쪽을 연결해요.

## 실행

```bash
npm ci
npm test          # 숫자 세기와 가게 찾기 시험
npm run dev       # http://localhost:4321/ko/ai-rank-call/
GENRANK_API_KEY=발급받은키 npm run sync   # 새 주 받기. 전체는 15분쯤, 시험은 -- --limit 3
```

키는 GitHub Actions 비밀값에만 있어요. 브라우저로 보내지 않고, 이 저장소에도 없어요. 방문자가 많아도 API를 더 부르지 않아요.
받은 곳이 받으려던 수나 앞 주 자료의 80%보다 적으면 앞 주 자료를 그대로 둬요.

공개 화면은 [tools-oiyo](https://github.com/yuli3/tools-oiyo) 저장소의 도구 가운데 하나로 배포돼요. 이 저장소는 그 가운데 이 작품만 떼어 혼자 실행되게 담았어요.

## 검색에서 바로 열리는 쪽

- 동네·업종마다 주소가 따로 있어요. 예: [부산 서면 카페](https://tools.oiyo.net/ko/ai-rank-call/cafes-busan-seomyeon/), [부산 카페](https://tools.oiyo.net/ko/ai-rank-call/cafes-busan/)
- 표와 문장이 처음 받는 HTML에 들어 있어요. 자바스크립트를 꺼도 읽혀요.
- 쪽마다 제목, 설명, 대표 주소, 공유 그림이 달라요([`Frame.astro`](src/components/ai-rank-call/Frame.astro)). 예: “부산 서면 카페 AI 1위는 어디일까요? 이번 주 AI 6곳의 답”

## 자료가 없거나 느릴 때

| 상황 | 화면에 나오는 말 | 보는 법 |
|---|---|---|
| AI가 가게를 말하지 않음 | 표에 “말한 가게 없음” | 네이버 AI 탭의 지난주 칸 |
| 아직 재지 않는 동네·업종 | “이 동네의 이 업종은 아직 재지 않아요” | 자료에 없는 짝을 고르기 |
| 여는 데 3초가 넘음 | “여는 데 오래 걸려요. 되물을 말은 지금도 읽을 수 있어요” | 개발자 도구에서 네트워크를 느리게 |
| 인터넷이 끊김 | “인터넷이 끊겨 있어요” | 비행기 모드에서 버튼 누르기 |
| 대조할 기록을 못 받음 | “기록을 받지 못했어요. 버튼을 다시 눌러 주세요”와 지금 읽을 문장 | 개발자 도구에서 `shops.json` 막기 |
| 대조할 기록에 없는 가게 | “지난 4주 기록에서 가장 먼저 나온 적이 없어요” | 없는 이름 적기 |
| API 오류나 한도로 새 주를 못 받음 | 앞 주 답과 “새 자료를 아직 못 받아서 이 주의 답을 보여 드려요” | 기기 날짜를 열흘 뒤로 |
| 자료가 하나도 없음 | “이번 주 자료를 준비하고 있어요” | `week.json`의 `places`를 비우고 실행 |

## 숫자를 세는 방법

- “가장 먼저 말한 가게”: 그 주 그 AI의 답에서 순서가 1번인 이름.
- “모든 AI가 같은 가게부터 말한 경우”: AI 4곳 이상이 가게를 말한 동네·업종만 세요.
- “4주 내내 같은 가게부터 말한 경우”: 4주 모두 가게를 말한 AI와 동네·업종의 짝만 세요.
- “성공 사례 가게” 대조: 적은 이름에서 띄어쓰기와 기호를 빼고, 그 글자가 들어간 가게를 찾아요. 횟수는 AI마다, 주마다 가장 먼저 나온 때만 세요. 적은 이름은 기기 밖으로 보내지 않아요.
- “지난주와 같은 가게부터 말한 AI”: 두 주 모두 가게를 말한 AI만 세요.
- 가게 이름은 적힌 글자 그대로 견줘요. 띄어쓰기와 “본점”, 괄호를 빼고 다시 세어도(2026-12-27 주) 모든 AI가 같은 가게부터 말한 경우는 0가지였고, 지난주와 같은 비율은 47%에서 48%로 바뀌는 정도였어요.
- 동네 이름은 AI에게 실제로 물어본 말을 써요. 예를 들어 행정구역 “서구” 대신 “대전 둔산”이에요.

## AI가 맡은 일

기획, 코드, 문장, 화면 점검을 Claude Code가 했고 사람이 방향을 정하고 공개를 승인했어요. 화면에 나오는 숫자는 AI가 쓴 글이 아니라 API 응답을 `facts.mjs`로 센 값이에요.

가게 이름은 AI 답변에 나온 것일 뿐, 광고 전화와 아무 관계가 없어요. 이 화면은 특정 업체가 사기라고 판단하지 않아요.
