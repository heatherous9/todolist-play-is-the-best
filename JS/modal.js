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

//마이페이지 반복 퀘스트 관리 모달
// 매일 반복 퀘스트 관리 모달
const repeatBtn = document.querySelector(".repeat");
const questModal = document.querySelector("#quest-modal");
const closeModal = document.querySelector("#closeModal");

// 모달 열기
repeatBtn.addEventListener("click", () => {
  questModal.showModal();
});

// 모달 닫기
closeModal.addEventListener("click", () => {
  questModal.close();
});

// 모달 바깥 클릭 시 닫기
questModal.addEventListener("click", (e) => {
  if (e.target === questModal) {
    questModal.close();
  }
});
