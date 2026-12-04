const dialog = document.querySelector("#quest-create-dialog");

// 퀘스트 등록버튼 눌렀을 때 퀘스트등록모달 켜지게
document.querySelectorAll("[data-open-quest]").forEach((button) => {
  button.addEventListener("click", () => {
    dialog.querySelector("#repeat").checked = false;
    dialog.showModal();
  });
});
// 닫기 버튼 눌렀을 때 퀘스트등록모달 꺼지게
dialog.querySelectorAll("[data-close-quest]").forEach((button) => {
  button.addEventListener("click", () => dialog.close());
});
// 모달 바깥부분 눌렀을 때 퀘스트등록모달 꺼지게
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) {
    dialog.close();
  }
});
