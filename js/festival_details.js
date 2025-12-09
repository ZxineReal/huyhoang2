const btnRegister = document.querySelector("#btn-register");
const btnLogin = document.querySelector("#btn-login");
const headerLogo = document.querySelector(".header-logo");
const headerBtns = document.querySelector("#header-buttons");
const userElement = document.querySelector("#user");
const newsDetails = document.querySelector("#news-details");

let currentUser = JSON.parse(localStorage.getItem("currentUser")) || null;
let currentFestival = JSON.parse(localStorage.getItem("currentFestival")) || null;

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
            <i class="fa-solid fa-user"> </i>${currentUser.firstName} ${currentUser.secondName} 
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

function renderNewsDetails() {
    if (!currentFestival) return;
    newsDetails.innerHTML = "";

    const htmls = `
        <h2 class="new-title">${currentFestival.name || 'Tên lễ hội không xác định'}</h2>
        <p class="new-content">${currentFestival.content || 'Nội dung không có'}</p>
        <img src="${currentFestival.imageData || '../assets/images/fes-banner-2.png'}" alt="${currentFestival.name || 'Hình ảnh lễ hội'}">
    `;
    newsDetails.innerHTML = htmls;
}

renderNewsDetails();