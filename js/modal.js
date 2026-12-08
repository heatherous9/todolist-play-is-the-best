const questCreateDialog = document.querySelector("#quest-create-dialog");
const detailDialog = document.querySelector("#quest-detail-dialog");
const rewardDialog = document.querySelector("#quest-reward-dialog");
const deleteDialog = document.querySelector("#quest-delete-dialog");
const repeatDialog = document.querySelector("#quest-repeat-dialog");
const repeatDeleteDialog = document.querySelector(
  "#quest-repeat-delete-dialog",
);

// 버튼 눌렀을 때 각 모달 켜지게
const modalOpen = [
  ["[data-open-quest]", questCreateDialog],
  ["[data-open-quest-detail]", detailDialog],
  ["[data-open-quest-reward]", rewardDialog],
  ["[data-open-quest-delete]", deleteDialog],
  ["[data-open-quest-repeat]", repeatDialog],
  ["[data-open-quest-repeat-delete]", repeatDeleteDialog],
];

modalOpen.forEach(([selector, modal]) => {
  if (!modal) return;

  document.querySelectorAll(selector).forEach((button) => {
    button.addEventListener("click", () => {
      modal.showModal();
    });
  });
});

// 퀘스트 등록 모달에서 처음엔 반복해제상태로 두기
document.querySelectorAll("[data-open-quest]").forEach((button) => {
  button.addEventListener("click", () => {
    questCreateDialog.querySelector("#repeat").checked = false;
  });
});

// 닫기 버튼 눌렀을 때, 바깥부분 눌렀을 때 꺼지게
[
  questCreateDialog,
  detailDialog,
  rewardDialog,
  deleteDialog,
  repeatDialog,
  repeatDeleteDialog,
].forEach((modal) => {
  if (!modal) return;

  modal.querySelectorAll("[data-close-quest]").forEach((button) => {
    button.addEventListener("click", () => modal.close());
  });

  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      modal.close();
    }
  });
});

const questCreateForm = document.getElementById("quest-create-form");
const questStatusPicker = questCreateForm.querySelector(".quest-status-picker");
const questStatusInput = questCreateForm.querySelector('[name="status"]');
const questStatusText = document.getElementById("quest-status-text");

// 제목 길이 갱신
const questTitleInput = questCreateForm?.querySelector("#quest-title");
const questTitleCount = questCreateForm?.querySelector("#quest-title-count");
questTitleInput?.addEventListener("input", () => {
  questTitleCount.textContent = questTitleInput.value.length;
});

// 상태 버튼을 누르면 값 바뀌게
if (questCreateForm) {
  questStatusPicker
    .querySelectorAll("button[data-status]")
    .forEach((button) => {
      button.addEventListener("click", () => {
        questStatusInput.value = button.dataset.status;
        questStatusText.textContent = button.textContent.trim();
        questStatusPicker.open = false;
      });
    });

  questCreateForm.addEventListener("submit", (event) => {
    // 폼을 제출할 때 페이지가 새로고침되지 않게함
    event.preventDefault();
    console.log("등록 실행됨");

    const formData = new FormData(questCreateForm);
    const title = (formData.get("title") || "").trim();

    // 제목에 공백만 입력했을 때 리턴
    if (!title) {
      showToast("퀘스트 제목을 입력해 주세요.", "error", questCreateDialog);
      document.getElementById("quest-title").focus();
      return;
    }

    const questStatus = formData.get("status") || "todo";
    const timestamp = new Date().toISOString();
    const repeat = formData.has("repeat");
    const endDate = formData.get("date") || null;

    if (!endDate) {
      showToast("수행 날짜를 선택해 주세요.", "error", questCreateDialog);
      questCreateForm.querySelector('[name="date"]').focus();
      return;
    }

    // 폼에 입력한 값으로 퀘스트 객체 하나 만들기
    const todos = loadTodos();
    const editQuestId = questCreateForm.dataset.editQuestId;
    const editIndex = todos.findIndex(
      (item) => String(item.id) === editQuestId,
    );
    const previousTodo = todos[editIndex];

    if (editQuestId && !previousTodo) {
      showToast("이미 삭제된 퀘스트예요.", "error", questCreateDialog);
      return;
    }

    const todo = {
      ...previousTodo,
      id: previousTodo?.id ?? crypto.randomUUID(),
      title,
      description: formData.get("description") || "",
      category: formData.get("category") || previousTodo?.category || "공부",
      priority: formData.get("priority") || "medium",
      questStatus,
      createdAt: previousTodo?.createdAt ?? timestamp,
      updatedAt: timestamp,
      completedAt:
        questStatus === "done"
          ? (previousTodo?.completedAt ?? timestamp)
          : null,
      repeat,
      endDate,
    };

    if (editQuestId) {
      todos[editIndex] = todo;
    } else {
      todos.push(todo);
    }

    saveTodos(todos);

    // 다음 등록할 땐 입력값 초기화시키기
    questCreateForm.reset();
    questStatusInput.value = "todo";
    questStatusText.textContent = "진행 예정";
    questStatusPicker.open = false;
    document.getElementById("quest-title-count").textContent = "0";

    questCreateForm.closest("dialog").close();
    showToast(
      editQuestId ? "퀘스트를 수정했어요." : "새로운 퀘스트가 등록되었습니다!",
      "success",
    );
    // 등록창에서 수행 날짜를 바꿨으면 달력도 그날로 이동
    document.dispatchEvent(
      new CustomEvent("quests:changed", { detail: { endDate } }),
    );
  });
}

// 상세보기모달 이벤트

detailDialog?.addEventListener("click", (event) => {
  const button = event.target.closest(
    ".quest-status-options button[data-status], [data-clear-quest]",
  );
  if (!button) return;

  const isClearButton = button.hasAttribute("data-clear-quest");
  const nextStatus = isClearButton ? "done" : button.dataset.status;

  const todos = loadTodos();
  const todo = todos.find(
    (item) => String(item.id) === detailDialog.dataset.questId,
  );
  if (!todo) return;

  // 상태 메뉴에서 선택했을 때만 메뉴를 접어요.
  if (!isClearButton) {
    const picker = button.closest("details");
    picker.open = false;
    picker.querySelector("summary").focus();
  }

  if (todo.questStatus === nextStatus) {
    if (isClearButton) detailDialog.close();
    return;
  }

  updateQuestStatus(todo, nextStatus);
  const timestamp = todo.updatedAt;
  saveTodos(todos);

  if (isClearButton) {
    detailDialog.close();
    showToast("퀘스트를 클리어했어요!", "success");
  } else {
    const statusLabel = questDetailStatusLabels[nextStatus];
    detailDialog.dataset.questStatus = nextStatus;
    detailDialog.querySelector(".quest-detail-status-tag").textContent =
      statusLabel;
    detailDialog.querySelector("#detail-quest-status-text").textContent =
      statusLabel;

    const [, , , updated, completed] = detailDialog.querySelectorAll(
      ".quest-detail-info dd",
    );
    const formattedTime = new Date(timestamp).toLocaleString("ko-KR");
    updated.textContent = formattedTime;
    completed.textContent = todo.completedAt ? formattedTime : "미완료";

    if (nextStatus === "done") {
      showToast("퀘스트를 클리어했어요!", "success", detailDialog);
    }
  }

  document.dispatchEvent(new Event("quests:changed"));
});

const questDetailStatusLabels = {
  todo: "진행 예정",
  inProgress: "진행 중",
  done: "완료",
};

const questDetailRankLabels = {
  high: "S등급 높음",
  medium: "A등급 보통",
  low: "B등급 낮음",
};

function openQuestDetail(todo) {
  if (!detailDialog) return;

  const statusLabel = questDetailStatusLabels[todo.questStatus];

  detailDialog.querySelector(".quest-detail-name").textContent = todo.title;
  detailDialog.querySelector(".quest-detail-description").textContent =
    todo.description || "상세 내용이 없어요.";
  detailDialog.querySelector(".quest-detail-priority").textContent =
    questDetailRankLabels[todo.priority];
  detailDialog.querySelector(".quest-detail-category").textContent =
    todo.category;
  detailDialog.querySelector(".quest-detail-status-tag").textContent =
    statusLabel;
  detailDialog.querySelector("#detail-quest-status-text").textContent =
    statusLabel;

  const [date, repeat, created, updated, completed] =
    detailDialog.querySelectorAll(".quest-detail-info dd");

  date.textContent = todo.endDate || "미지정";
  repeat.textContent = todo.repeat ? "예" : "아니요";
  created.textContent = new Date(todo.createdAt).toLocaleString("ko-KR");
  updated.textContent = new Date(todo.updatedAt).toLocaleString("ko-KR");
  completed.textContent = todo.completedAt
    ? new Date(todo.completedAt).toLocaleString("ko-KR")
    : "미완료";

  detailDialog.dataset.questId = todo.id;
  detailDialog.dataset.priority = todo.priority;
  detailDialog.dataset.questStatus = todo.questStatus;
  detailDialog.showModal();
}

// 카테고리
const categoryDialog = document.querySelector("#quest-create-dialog");
if (categoryDialog) {
  const categoryList = categoryDialog.querySelector(".quest-category-list");
  const categoryInput = categoryDialog.querySelector("#new-category");
  const categoryAddButton = categoryDialog.querySelector("[data-add-category]");
  const categoryCount = categoryDialog.querySelector("#quest-category-count");
  const categoryTemplate = document.querySelector("#quest-category-template");

  function updateCategoryCount() {
    const radios = categoryList.querySelectorAll('input[name="category"]');
    categoryCount.textContent = radios.length;
  }

  categoryAddButton.addEventListener("click", () => {
    const name = categoryInput.value.trim();
    const radios = categoryList.querySelectorAll('input[name="category"]');

    if (!name) {
      showToast("카테고리 이름을 입력해 주세요.", "error", questCreateDialog);
      return;
    }

    if (radios.length >= 12) {
      showToast(
        "카테고리는 최대 12개까지 추가할 수 있어요.",
        "error",
        questCreateDialog,
      );
      return;
    }

    if ([...radios].some((radio) => radio.value === name)) {
      showToast("이미 있는 카테고리예요.", "error", questCreateDialog);
      return;
    }
    appendCategory(name);
    saveCategoryList();
    showToast(`‘${name}’ 카테고리를 추가했어요.`, "success", questCreateDialog);
    categoryInput.value = "";
    updateCategoryCount();
  });

  function appendCategory(name) {
    const item = categoryTemplate.content.firstElementChild.cloneNode(true);
    item.querySelector('input[name="category"]').value = name;
    item.querySelector(".quest-category-name").textContent = name;

    const removeButton = item.querySelector("[data-remove-category]");
    removeButton.dataset.removeCategory = name;
    removeButton.setAttribute("aria-label", `${name} 카테고리 삭제`);

    categoryList.append(item);
  }

  function saveCategoryList() {
    const names = Array.from(
      categoryList.querySelectorAll("[data-remove-category]"),
      (button) => button.dataset.removeCategory,
    );

    saveCustomCategories(names);
  }

  categoryList.addEventListener("click", (event) => {
    const removeButton = event.target.closest("[data-remove-category]");
    if (!removeButton) return;

    const item = removeButton.parentElement;
    const wasSelected = item.querySelector('input[name="category"]').checked;
    item.remove();
    saveCategoryList();
    showToast("카테고리를 삭제했어요.", "error", questCreateDialog);

    if (wasSelected) {
      categoryList.querySelector('input[name="category"]').checked = true;
    }

    updateCategoryCount();
  });
  loadCustomCategories().forEach(appendCategory);
  updateCategoryCount();
}

// 토스트 함수
const toastTimers = new WeakMap();

function showToast(message, type = "info", container = document.body) {
  let toast = container.querySelector(":scope > .app-toast");

  if (!toast) {
    toast = document.createElement("p");
    toast.className = "app-toast";
    container.append(toast);

    if (container instanceof HTMLDialogElement) {
      container.addEventListener("close", () => {
        clearTimeout(toastTimers.get(container));
        toast.hidden = true;
      });
    }
  }

  clearTimeout(toastTimers.get(container));
  toast.dataset.type = type;
  toast.setAttribute("role", type === "error" ? "alert" : "status");
  toast.hidden = false;
  toast.textContent = message;

  toastTimers.set(
    container,
    setTimeout(() => {
      toast.hidden = true;
    }, 2500),
  );
}

// 퀘스트 삭제하기
const confirmQuestDelete = deleteDialog?.querySelector("button.abandon");

confirmQuestDelete?.addEventListener("click", () => {
  const questId = detailDialog?.dataset.questId;
  if (!questId) return;

  const todos = loadTodos();
  const target = todos.find((todo) => String(todo.id) === questId);
  if (!target) return;

  // 반복 원본 삭제시 다음 퀘스트를 생성할 기준이 사라짐
  // 원본은 반복 규칙으로만 남기고 개별 퀘스트는 삭제
  if (target.repeat && !target.repeatSourceId) {
    target.repeatRuleOnly = true;
    saveTodos(todos);
  } else {
    saveTodos(todos.filter((todo) => todo !== target));
  }

  deleteDialog.close();
  detailDialog.close();

  document.dispatchEvent(new Event("quests:changed"));
  showToast("퀘스트를 포기했습니다.", "error");
});

// 수정하기
const questEditButton = detailDialog?.querySelector("[data-edit-quest]");

questEditButton?.addEventListener("click", () => {
  const questId = detailDialog.dataset.questId;
  const todo = loadTodos().find((item) => String(item.id) === questId);
  if (!todo || !questCreateForm) return;

  // 폼이 저장할때 어떤 퀘스트를 수정 중인지 id를 기억함
  questCreateForm.dataset.editQuestId = todo.id;

  const fields = questCreateForm.elements;
  fields.namedItem("title").value = todo.title;
  fields.namedItem("description").value = todo.description ?? "";
  fields.namedItem("date").value = todo.endDate ?? "";
  fields.namedItem("repeat").checked = Boolean(todo.repeat);
  fields.namedItem("priority").value = todo.priority;

  questCreateForm.querySelectorAll('[name="category"]').forEach((radio) => {
    radio.checked = radio.value === todo.category;
  });

  const status = todo.questStatus ?? "todo";
  questCreateForm.querySelector('[name="status"]').value = status;
  questCreateForm.querySelector("#quest-status-text").textContent =
    questDetailStatusLabels[status];
  questCreateForm.querySelector("#quest-title-count").textContent =
    todo.title.length;

  document.getElementById("quest-create-title").textContent = "퀘스트 수정";
  questCreateForm.querySelector('[type="submit"]').textContent = "저장하기";

  detailDialog.close();
  questCreateDialog.showModal();
});

// 수정창 닫으면 초기화
questCreateDialog?.addEventListener("close", () => {
  if (!questCreateForm?.dataset.editQuestId) return;

  delete questCreateForm.dataset.editQuestId;
  questCreateForm.reset();
  questCreateForm.querySelector('[name="status"]').value = "todo";
  questCreateForm.querySelector("#quest-status-text").textContent = "진행 예정";
  questCreateForm.querySelector("#quest-title-count").textContent = "0";

  document.getElementById("quest-create-title").textContent =
    "새로운 퀘스트 등록";
  questCreateForm.querySelector('[type="submit"]').textContent = "등록하기";
});
