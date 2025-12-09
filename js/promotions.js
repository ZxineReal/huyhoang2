// Phạm vi khai báo các biến cục bộ
const btnRegister = document.querySelector("#btn-register");
const btnLogin = document.querySelector("#btn-login");
const headerLogo = document.querySelector(".header-logo");
const headerBtns = document.querySelector("#header-buttons");
const userElement = document.querySelector("#user");
const promosList = document.querySelector("#promos-list");

// Phạm vi khai báo các biến toàn cục
let currentUser = JSON.parse(localStorage.getItem("currentUser")) || null;
let promos = JSON.parse(localStorage.getItem("promotions")) || [];


// Sự kiện click vào nút đăng ký
btnRegister.addEventListener("click", function () {
  window.location.href = "../pages/register.html";
});

// Sự kiện click vào nút đăng nhập
btnLogin.addEventListener("click", function () {
  window.location.href = "../pages/log_in.html";
});

// Sự kiện click vào logo
headerLogo.addEventListener("click", function () {
  window.location.href = "../pages/homepages.html";
});

// Kiểm tra đã đăng nhập hay chưa
if (currentUser) {
  headerBtns.classList.add("hidden");
  userElement.classList.remove("hidden");
} else {
  headerBtns.classList.remove("hidden");
  userElement.classList.add("hidden");
}

// Hàm render user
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
    window.location.reload(); // Reload lại trang để cập nhật
  });
}
renderUser();

function renderPromos() {
  promos = JSON.parse(localStorage.getItem("promotions")) || [];
  console.log(promos);
  
  promosList.innerHTML = "";
  promos.forEach((promo) => {
    const htmls = `
    <div onclick="promoDetails('${promo.id}')" class="promos">
      <div class="img-container">
        <img src="${promo.imageData}" alt="" />
      </div>
      <div class="promos-info">
        <p class="promos-date">${promo.selectedDate}</p>
        <h3>
          ${promo.name}
        </h3>
      </div>
    </div>
    `;
    promosList.innerHTML += htmls;
  });
}

renderPromos();

function promoDetails(id) {
  const currentPromos = promos.find((promos) => promos.id === id);
  if (currentPromos) {
    localStorage.setItem("currentPromos", JSON.stringify(currentPromos));
    window.location.href = "../pages/promotions-details.html";
  }
}
