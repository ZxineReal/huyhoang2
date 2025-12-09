// Phạm vi khai báo các biến cục bộ
const btnRegister = document.querySelector("#btn-register");
const btnLogin = document.querySelector("#btn-login");
const headerLogo = document.querySelector(".header-logo");
const header = document.querySelector(".header");
const headerBtns = document.querySelector("#header-buttons");
const userElement = document.querySelector("#user");
const movieList = document.querySelector("#movie-list");
const dateList = document.querySelector("#date-container");

let currentUser = JSON.parse(localStorage.getItem("currentUser")) || null;
let movies = JSON.parse(localStorage.getItem("movies")) || [];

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

// Hàm render lịch chiếu
function renderDate() {
  dateList.innerHTML = "";
  const uniqueDates = new Set(); // Kiểm tra trùng lặp

  movies.forEach((movie) => {
    // Chỉ render ra lịch đối với phim đang chiếu
    if (
      movie.status === "Đang Chiếu" &&
      movie.showTime &&
      Array.isArray(movie.showTime)
    ) {
      movie.showTime.forEach((show) => {
        if (show.selectedDates && Array.isArray(show.selectedDates)) {
          show.selectedDates.forEach((date) => {
            // Kiểm tra nếu ngày chưa tồn tại
            if (!uniqueDates.has(date)) {
              uniqueDates.add(date);
              const htmls = `
                <button onclick="setDate('${date}')">${date}</button>
              `;
              dateList.innerHTML += htmls;
            }
          });
        }
      });
    }
  });
}

// Khi chọn ngày cụ thể
function setDate(selectedDate) {
  // Xóa class 'active' khỏi tất cả các nút ngày
  const allDateButtons = document.querySelectorAll("#date-container button");
  allDateButtons.forEach((btn) => btn.classList.remove("active"));

  // Thêm class 'active' cho nút ngày được click
  const clickedBtn = Array.from(allDateButtons).find(
    (btn) => btn.textContent === selectedDate
  );
  if (clickedBtn) {
    clickedBtn.classList.add("active");
  }

  // Render phim theo ngày được chọn
  renderMovie(selectedDate);
}

// Hàm render phim theo ngày
function renderMovie(date) {
  movies = JSON.parse(localStorage.getItem("movies")) || [];
  movieList.innerHTML = "";

  movies.forEach((movie) => {
    if (movie.status === "Đang Chiếu" && movie.showTime) {
      const matchedShowTimes = movie.showTime.filter(
        (show) =>
          show.selectedDates &&
          show.selectedDates.includes(date)
      );

      if (matchedShowTimes.length > 0) {
        let timeButtons = "";
        
        matchedShowTimes.forEach((show) => {
          show.times.forEach((time) => {
            timeButtons += `<button onclick="movieDetails('${movie.id}')" class="time-btn">${time} - ${show.theater}</button>`;
          });
        });

        const htmls = `
          <div onclick="movieDetails('${movie.id}')" class="card">
            <div class="card-img">
              <img src="${movie.imageData}" alt="">
            </div>
            <div class="card-info">
              <div class="card-title">
                <p class="name">${movie.genre}</p>
                <p class="type">2D</p>
              </div>
              <h3>${movie.name}</h3>
              <p>Xuất xứ: ${movie.origin}</p>
              <p class="date">Khởi chiếu: ${movie.releaseDate}</p>
              <p class="age">${movie.ageRating}</p>
              <h4>Lịch chiếu</h4>
              <div class="time-container">${timeButtons}</div>
            </div>
          </div>
        `;
        movieList.innerHTML += htmls;
      }
    }
  });
}

renderDate();

// Hàm chuyển hướng sang trang chi tiết phim (chọn vé)
function movieDetails(id) {
  const currentMovie = movies.find((movie) => movie.id === id);
  if (currentMovie) {
    localStorage.setItem("currentMovie", JSON.stringify(currentMovie));
    window.location.href = "../pages/choose_ticket.html";
  }
}
