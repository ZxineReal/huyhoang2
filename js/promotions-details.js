// Phạm vi khai báo các biến cục bộ
const btnRegister = document.querySelector("#btn-register");
const btnLogin = document.querySelector("#btn-login");
const headerLogo = document.querySelector(".header-logo");
const headerBtns = document.querySelector("#header-buttons");
const userElement = document.querySelector("#user");
const promosDetails = document.querySelector("#promotions-details");

let currentUser = JSON.parse(localStorage.getItem("currentUser")) || null;
let currentPromotion = JSON.parse(localStorage.getItem("currentPromos")) || null;

btnRegister.addEventListener("click", function () {
  window.location.href = "../pages/register.html";
});

btnLogin.addEventListener("click", function () {
  window.location.href = "../pages/log_in.html";
});

headerLogo.addEventListener("click", function () {
  window.location.href = "../pages/homepages.html";
});

if (currentUser) {
  headerBtns.classList.add("hidden");
  userElement.classList.remove("hidden");
} else {
  headerBtns.classList.remove("hidden");
  userElement.classList.add("hidden");
}

function renderUser() {
  if (!currentUser) return;

  const htmls = `
      <button id="user-btn" class="user-btn cursor-pt">
        <i class="fa-solid fa-user">&#160;</i>${currentUser.firstName} ${currentUser.secondName}&#160;
        <i class="fa-solid fa-caret-down"></i>
      </button>
      <div id="dropdown" class="dropdown hidden">
        <a class="cursor-pt hover-cl-red" href="../pages/user_manager.html">Thông tin cá nhân</a>
        <p id="logout" class="cursor-pt hover-cl-red">Đăng xuất</p>
      </div>
    `;
  userElement.innerHTML = htmls;

  const userBtnNew = document.querySelector("#user-btn");
  const dropdownNew = document.querySelector("#dropdown");
  const logoutNew = document.querySelector("#logout");

  userBtnNew.addEventListener("click", function () {
    dropdownNew.classList.toggle("hidden");
  });

  logoutNew.addEventListener("click", function () {
    localStorage.removeItem("currentUser");
    headerBtns.classList.remove("hidden");
    userElement.classList.add("hidden");
    dropdownNew.classList.add("hidden");
    window.location.reload(); 
  });
}
renderUser();

function renderPromosDetails() {
  if (!currentPromotion) return;
  promosDetails.innerHTML = "";

  const htmls = `
    <h2 class="new-title">${currentPromotion.name}</h2>
    <p class="new-content">
        ${currentPromotion.content}
    </p>
    <img src="${currentPromotion.imageData}" alt="">
    `;
    promosDetails.innerHTML = htmls;
}

renderPromosDetails();
