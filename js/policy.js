const btnRegister = document.querySelector("#btn-register");
const btnLogin = document.querySelector("#btn-login");
const headerLogo = document.querySelector(".header-logo");
const header = document.querySelector(".header");
const btnPrivacy = document.querySelector("#btn-privacy");
const btnPayment = document.querySelector("#btn-payment");
const priContent = document.querySelector("#pri-content");
const payContent = document.querySelector("#pay-content");
const dropdown = document.querySelector("#dropdown");
const userBtn = document.querySelector("#user-btn");
const headerBtns = document.querySelector("#header-buttons");
const userElement = document.querySelector("#user");
const logout = document.querySelector("#logout");

let currentUser = JSON.parse(localStorage.getItem("currentUser")) || null;

btnRegister.addEventListener("click", function () {
  window.location.href = "../pages/register.html";
});

btnLogin.addEventListener("click", function () {
  window.location.href = "../pages/log_in.html";
});

headerLogo.addEventListener("click", function () {
  window.location.href = "../pages/homepages.html";
});

window.addEventListener("scroll", function () {
  if (this.window.scrollY > 50) {
    header.style.backgroundColor = "rgba(0,0,0,0.8)";
  } else {
    header.style.backgroundColor = "#0b0d13";
  }
});

btnPrivacy.addEventListener("click", function () {
  btnPrivacy.classList.add("active");
  btnPayment.classList.remove("active");
  priContent.classList.remove("hidden");
  payContent.classList.add("hidden");
});

btnPayment.addEventListener("click", function () {
  btnPrivacy.classList.remove("active");
  btnPayment.classList.add("active");
  priContent.classList.add("hidden");
  payContent.classList.remove("hidden");
});


userBtn.addEventListener("click", function(){
  dropdown.classList.toggle("hidden");
})

if(currentUser) {
  headerBtns.classList.add("hidden");
  userElement.classList.remove("hidden");
}

function renderUser() {
  const htmls = `
  <button id="user-btn" class="user-btn cursor-pt">
                <i class="fa-solid fa-user">&#160;</i>${currentUser.firstName} ${currentUser.secondName}&#160;
                <i class="fa-solid fa-caret-down"></i>
              </button>
              <div id="dropdown" class="dropdown hidden">
                <a class="cursor-pt hover-cl-red" href="../pages/user_manager.html">Thông tin cá nhân</a>
                <p id="logout" class="cursor-pt hover-cl-red" href="#">Đăng xuất</p>
              </div>
  `
userBtn.innerHTML = htmls;
}
renderUser();

logout.addEventListener("click", function(){
  headerBtns.classList.remove("hidden");
  userBtn.classList.add("hidden");
  dropdown.classList.add("hidden");
  localStorage.removeItem("currentUser");
})