document.addEventListener('DOMContentLoaded', () => {
    const festivalList = document.getElementById('festivalList');
    let festivals = JSON.parse(localStorage.getItem('festivals')) || [];

    function renderFestivals() {
        festivalList.innerHTML = ''; 

        festivals.forEach(festival => {
            const festivalItem = document.createElement('div');
            festivalItem.className = 'festival-item';
            festivalItem.innerHTML = `
                <img src="${festival.imageData || '../assets/images/fes-banner-2.png'}" alt="${festival.name || 'Festival Item'}" />
                <div class="item-info">
                    <h3>${festival.name || 'Tên lễ hội không xác định'}</h3>
                    <p class="date">Thời gian: ${festival.date || 'Ngày không xác định'}</p>
                    <p class="description">${festival.content || 'Mô tả không có'}</p>
                </div>
            `;
            festivalList.appendChild(festivalItem);

            festivalItem.addEventListener('click', () => {
                localStorage.setItem('currentFestival', JSON.stringify(festival));
                window.location.href = '../pages/festival_details.html';
            });
        });
    }

    renderFestivals();

    window.addEventListener('storage', () => {
        festivals = JSON.parse(localStorage.getItem('festivals')) || [];
        renderFestivals();
    });

    const btnRegister = document.querySelector("#btn-register");
    const btnLogin = document.querySelector("#btn-login");
    const headerLogo = document.querySelector(".header-logo");
    const header = document.querySelector(".header");
    const headerBtns = document.querySelector("#header-buttons");
    const userElement = document.querySelector("#user");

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
});