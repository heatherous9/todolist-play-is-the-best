const QUEST_STORAGE_KEY = "play-quest-todos";

// 저장한 배열읽고 빈배열 반환
function loadTodos(throughDate = new Date()) {
  const savedTodos = localStorage.getItem(QUEST_STORAGE_KEY);
  const todos = JSON.parse(savedTodos ?? "[]");

  if (addDueRepeatQuests(todos, throughDate)) {
    saveTodos(todos);
  }

  return todos;
}

// 문자열로 바꿔서 저장
function saveTodos(todos) {
  localStorage.setItem(QUEST_STORAGE_KEY, JSON.stringify(todos));
}

// 카드 이동과 상세창에서 같은 규칙으로 상태를 바꿔요. 완료를 취소하면 완료 시각도 지워요.
function updateQuestStatus(todo, nextStatus) {
  todo.questStatus = nextStatus;
  todo.updatedAt = new Date().toISOString();
  todo.completedAt = nextStatus === "done" ? todo.updatedAt : null;
}

// 보상 저장
const REWARD_STORAGE_KEY = "play-quest-reward";

function loadReward() {
  return localStorage.getItem(REWARD_STORAGE_KEY) ?? "자유시간";
}

function saveReward(reward) {
  localStorage.setItem(REWARD_STORAGE_KEY, reward);
}

// 추가한 카테고리 저장
const CUSTOM_CATEGORY_KEY = "play-quest-custom-categories";

function loadCustomCategories() {
  return JSON.parse(localStorage.getItem(CUSTOM_CATEGORY_KEY) ?? "[]");
}

function saveCustomCategories(categories) {
  localStorage.setItem(CUSTOM_CATEGORY_KEY, JSON.stringify(categories));
}

// 반복퀘스트 생성 저장
const repeatDateFormatter = new Intl.DateTimeFormat("sv-SE");

function isRepeatSource(todo) {
  return todo.repeat && todo.endDate && !todo.repeatSourceId;
}

function addDueRepeatQuests(todos, throughDate) {
  const timestamp = new Date().toISOString();
  const throughDay = repeatDateFormatter.format(throughDate);
  let changed = false;

  // 처음 등록한 퀘스트 하나를 기준으로 이후 퀘스트를 만듦
  const sources = todos.filter(isRepeatSource);

  for (const source of sources) {
    const { repeatGeneratedThrough, repeatRuleOnly, ...questFields } = source; // 새로 생성하는 퀘스트에는 원본의 숨김 설정을 복사하지 않음
    const lastDate = repeatGeneratedThrough ?? source.endDate;
    const date = new Date(`${lastDate}T12:00:00`);

    if (Number.isNaN(date.getTime())) continue;

    // 수행날짜의 다음날부터 반복퀘스트 생성
    date.setDate(date.getDate() + 1);

    for (
      let day = repeatDateFormatter.format(date);
      day <= throughDay;
      day = repeatDateFormatter.format(date)
    ) {
      todos.push({
        ...questFields,
        id: crypto.randomUUID(),
        endDate: day,
        questStatus: "todo",
        createdAt: timestamp,
        updatedAt: timestamp,
        completedAt: null,
        repeatSourceId: source.id,
      });

      source.repeatGeneratedThrough = day;
      changed = true;
      date.setDate(date.getDate() + 1);
    }
  }

  return changed;
}

// 반복 규칙으로만 남긴 원본은 목록과 통계에서 제외
// 저장할 때는 반복 규칙이 사라지지 않도록 전체 목록 사용
function loadVisibleTodos(todos = loadTodos()) {
  return todos.filter((todo) => !todo.repeatRuleOnly);
}

function stopRepeat(id) {
  // 확인하는 사이에 다른 탭에서 바꿨을수도 있으니깐 다시 읽어오기
  const todos = loadTodos();
  const source = todos.find(
    (todo) => String(todo.id) === id && isRepeatSource(todo),
  );
  if (!source) return;

  // 같은 제목이 있을수도 있으니깐 원본 아이디로 찾아서 반복만 끄기
  for (const todo of todos) {
    if (todo === source || todo.repeatSourceId === source.id) {
      todo.repeat = false;
    }
  }

  // 원본은 이미 지웠고 반복 규칙만 남겨뒀으면 이제 규칙도 지워주기
  if (source.repeatRuleOnly) {
    saveTodos(todos.filter((todo) => todo !== source));
  } else {
    saveTodos(todos);
  }
}

// 장기 프로젝트는 마감일과 상관없이 등록할때 체크한 경우만 오늘 달성률에 포함
function isTodayQuest(todo, today) {
  if (todo.startDate) return todo.includeToday;
  return todo.endDate === today;
}
