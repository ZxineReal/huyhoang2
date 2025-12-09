// Phạm vi khai báo các biến cục bộ
const btnRegister = document.querySelector("#btn-register");
const btnLogin = document.querySelector("#btn-login");
const headerLogo = document.querySelector(".header-logo");
const header = document.querySelector(".header");
const headerBtns = document.querySelector("#header-buttons");
const userElement = document.querySelector("#user");
const showingMovieList = document.querySelector("#movies-showing");
const upcomingMovieList = document.querySelector("#movies-upcoming");
const eventList = document.querySelector("#events-list");
const promosList = document.querySelector("#promos-list");
const festivalList = document.querySelector("#festival-list");
const bannerSlider = document.getElementById("banner-slider");

// Phạm vi khai báo các biến toàn cục
let adminLocal = JSON.parse(localStorage.getItem("admin")) || null;
let currentUser = JSON.parse(localStorage.getItem("currentUser")) || null;
let movies = JSON.parse(localStorage.getItem("movies")) || null;
let news = JSON.parse(localStorage.getItem("events")) || [];
let promotions = JSON.parse(localStorage.getItem("promotions")) || [];
let festivals = JSON.parse(localStorage.getItem("festivals")) || [];

// Xóa các biến current khi quay lại 
localStorage.removeItem("currentNews");
localStorage.removeItem("currentPromos");
localStorage.removeItem("currentFestival");
localStorage.removeItem("currentMovie");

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

// Tạo tài khoản admin
function createAdminAcc() {
  const admin = {
    name: "admin",
    email: "admin@example.com",
    password: "admin123",
  };

  if (!adminLocal) {
    localStorage.setItem("admin", JSON.stringify(admin));
  }
}
createAdminAcc();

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
    window.location.reload();
  });
}
renderUser();

// Hàm render phim
function renderMovie() {
  movies = JSON.parse(localStorage.getItem("movies")) || [];
  showingMovieList.innerHTML = "";
  upcomingMovieList.innerHTML = "";

  movies.slice(0, 16).forEach((movie) => {
    const htmls = `
      <div onclick="movieDetails('${movie.id}')" class="movie">
        <img src="${movie.imageData}" alt=""/>
        <div class="des">
          <p>${movie.genre}</p>
          <p>${movie.releaseDate || "Chưa rõ"}</p>
        </div>
        <p class="movie-name">${movie.name}</p>
      </div>
    `;
    if (movie.status == "Đang Chiếu") {
      showingMovieList.innerHTML += htmls;
    } else if (movie.status == "Sắp chiếu") {
      upcomingMovieList.innerHTML += htmls;
    }
  });
}
renderMovie();

// Hàm click vào movie
function movieDetails(id) {
  const currentMovie = movies.find((movie) => movie.id === id);
  if (currentMovie) {
    localStorage.setItem("currentMovie", JSON.stringify(currentMovie));
    window.location.href = "../pages/choose_ticket.html";
  }
}

// Hàm render sự kiện (tin tức)
function renderNews() {
  news = JSON.parse(localStorage.getItem("events")) || [];
  eventList.innerHTML = "";
  news.slice(0, 3).forEach((news) => {
    const htmls = `
    <div onclick="newsDetails('${news.id}')" class="event">
      <img src="${news.imageData}" alt="" />
      <div class="date">${news.selectedDate}</div>
      <p class="title">
        ${news.name}
      </p>
    </div>
    `;
    eventList.innerHTML += htmls;
  });
}
renderNews();

// Hàm chuyển hướng sang trang chi tiết sự kiện (tin tức)
function newsDetails(id) {
  const currentNews = news.find((news) => news.id === id);
  if (currentNews) {
    localStorage.setItem("currentNews", JSON.stringify(currentNews));
    window.location.href = "../pages/news-details.html";
  }
}

// Hàm render khuyến mãi
function renderPromos() {
  promotions = JSON.parse(localStorage.getItem("promotions")) || [];
  promosList.innerHTML = "";
  promotions.slice(0, 3).forEach((promo) => {
    const htmls = `
    <div onclick="promosDetails('${promo.id}')" class="promo">
      <img src="${promo.imageData}" alt="" />
      <div class="date">${promo.selectedDate}</div>
      <p class="title">
        ${promo.name}
      </p>
    </div>
    `;
    promosList.innerHTML += htmls;
  });
}
renderPromos();

// Hàm chuyển hướng sang trang chi tiết khuyến mãi
function promosDetails(id) {
  const currentPromos = promotions.find((promo) => promo.id === id);
  if (currentPromos) {
    localStorage.setItem("currentPromos", JSON.stringify(currentPromos));
    window.location.href = "../pages/promotions-details.html";
  }
}

// Hàm render liên hoan phim
function renderFestival() {
  festivals = JSON.parse(localStorage.getItem("festivals")) || [];
  festivalList.innerHTML = "";
  festivals.slice(0, 3).forEach((fes) => {
    const htmls = `
    <div onclick="festivalDetails('${fes.id}')" class="fes-banner">
      <img src="${fes.imageData}" alt="" />
    </div>
    `;
    festivalList.innerHTML += htmls;
  });
}

renderFestival();

// Hàm chuyển hướng sang trang chi tiết liên hoan phim
function festivalDetails(id) {
  const currentFestival = festivals.find((fes) => fes.id === id);
  if (currentFestival) {
    localStorage.setItem("currentFestival", JSON.stringify(currentFestival));
    window.location.href = "../pages/festival_details.html";
  }
}

// Hàm render banner
function renderBannerSlider() {
  festivals = JSON.parse(localStorage.getItem("festivals")) || [];
  bannerSlider.innerHTML = "";

  festivals.forEach((fes, index) => {
    const img = document.createElement("img");
    img.src = fes.imageData;
    img.className = "slide";
    if (index === 0) img.classList.add("active");
    
    img.addEventListener("click", function () {
      localStorage.setItem("currentFestival", JSON.stringify(fes));
      window.location.href = "../pages/festival_details.html";
    });

    bannerSlider.appendChild(img);
  });

  const slides = bannerSlider.querySelectorAll(".slide");
  let currentSlide = 0;

  setInterval(() => {
    slides[currentSlide].classList.remove("active");
    currentSlide = (currentSlide + 1) % slides.length;
    slides[currentSlide].classList.add("active");
  }, 5000);
}

renderBannerSlider();
