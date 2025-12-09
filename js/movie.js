document.addEventListener('DOMContentLoaded', () => {
    let movies = JSON.parse(localStorage.getItem('movies')) || [];

    const genreMap = {
        'Sci-Fi': 'Khoa học viễn tưởng',
        'Romance': 'Lãng mạn',
        'Action': 'Hành động',
        'Drama': 'Chính kịch',
        'Comedy': 'Hài',
        'Khoa học viễn tưởng': 'Khoa học viễn tưởng',
        'Lãng mạn': 'Lãng mạn',
        'Hành động': 'Hành động',
        'Chính kịch': 'Chính kịch',
        'Hài': 'Hài'
    };

    movies = movies.map(movie => ({
        ...movie,
        genre: genreMap[movie.genre] || movie.genre
    }));

    const modal = document.getElementById('movieModal');
    const closeBtn = document.querySelector('#movieModal .close');
    const movieForm = document.getElementById('movieForm');
    const modalTitle = document.getElementById('modalTitle');
    const submitBtn = document.getElementById('submitBtn');
    const movieIdInput = document.getElementById('movieId');

    const deleteModal = document.getElementById('deleteModal');
    const deleteCloseBtn = document.querySelector('#deleteModal .delete-close');
    const deleteMovieName = document.getElementById('deleteMovieName');
    const confirmDeleteBtn = document.getElementById('confirmDelete');
    const cancelDeleteBtn = document.getElementById('cancelDelete');

    const searchInput = document.querySelector('.controls input');
    const genreFilter = document.querySelector('.controls select:nth-child(1)');

    modal.style.display = 'none';
    deleteModal.style.display = 'none';

    const addButton = document.querySelector('.add-button');
    let editIndex = null;
    let deleteIndex = null;
    let imageDataToSave = null;

    const moviesPerPage = 5;
    let currentPage = 1;

    function filterMovies() {
        const genre = genreFilter.value;
        const search = searchInput.value.toLowerCase();

        return movies.filter(movie => {
            const matchesGenre = genre && genre !== 'Tất cả thể loại' ? movie.genre === genre : true;
            const matchesSearch = search ? movie.name.toLowerCase().includes(search) : true;
            return matchesGenre && matchesSearch;
        });
    }

    function renderMovies() {
        const filteredMovies = filterMovies();
        const tbody = document.querySelector('.movie-table tbody');
        const pagination = document.querySelector('.pagination');
        tbody.innerHTML = '';
        const totalPages = Math.ceil(filteredMovies.length / moviesPerPage);
        const startIndex = (currentPage - 1) * moviesPerPage;
        const endIndex = startIndex + moviesPerPage;
        const paginatedMovies = filteredMovies.slice(startIndex, endIndex);

        paginatedMovies.forEach((movie, index) => {
            const statusClass = movie.status === 'Đang Chiếu' ? 'dang-chieu' : 'luu-tru';
            const imageCell = movie.imageData
                ? `<img src="${movie.imageData}" alt="${movie.name}" class="movie-image">`
                : `<span class="no-image">-</span>`;
            const descriptionCell = movie.description || '-';
            const originCell = movie.origin || '-';
            const durationCell = movie.duration ? `${movie.duration} phút` : '-';
            const ageRatingCell = movie.ageRating || '-';
            const releaseDateCell = movie.releaseDate || '-';
            const row = `
                <tr>
                    <td>${startIndex + index + 1}</td>
                    <td>${movie.id}</td>
                    <td class="movie-name">${movie.name}</td>
                    <td>${movie.genre}</td>
                    <td>${descriptionCell}</td>
                    <td>${originCell}</td>
                    <td>${durationCell}</td>
                    <td>${ageRatingCell}</td>
                    <td>${imageCell}</td>
                    <td>${releaseDateCell}</td>
                    <td><span class="status ${statusClass}">${movie.status}</span></td>
                    <td class="actions">
                        <img width="14px" src="../assets/icons/edit.png" alt="Sửa" class="edit-btn" data-index="${movies.indexOf(movie)}">
                        <img width="12px" src="../assets/icons/bin.png" alt="Xóa" class="delete-btn" data-index="${movies.indexOf(movie)}">
                    </td>
                </tr>
            `;
            tbody.insertAdjacentHTML('beforeend', row);
        });

        let paginationHTML = '';
        if (currentPage !== 1) {
            paginationHTML += `<button id="prevBtn">Trước</button>`;
        }
        paginationHTML += Array.from({ length: totalPages }, (_, i) => `
            <button class="${currentPage === i + 1 ? 'active' : ''}" data-page="${i + 1}">${i + 1}</button>
        `).join('');
        if (currentPage !== totalPages && totalPages > 0) {
            paginationHTML += `<button id="nextBtn">Sau</button>`;
        }
        pagination.innerHTML = paginationHTML;

        localStorage.setItem('movies', JSON.stringify(movies));
        attachEventListeners();
        attachPaginationListeners();
    }

    function clearErrors() {
        document.getElementById('movieIdError').textContent = '';
        document.getElementById('movieNameError').textContent = '';
        document.getElementById('genreError').textContent = '';
        document.getElementById('descriptionError').textContent = '';
        document.getElementById('originError').textContent = '';
        document.getElementById('durationError').textContent = '';
        document.getElementById('ageRatingError').textContent = '';
        document.getElementById('releaseDateError').textContent = '';
        document.getElementById('statusError').textContent = '';
        document.getElementById('movieFileError').textContent = '';
    }

    function validateField(field, errorElement, fieldName) {
        if (!field.value.trim()) {
            errorElement.textContent = `${fieldName} không được để trống`;
            return false;
        }
        return true;
    }

    function validateNumberField(field, errorElement, fieldName) {
        const value = parseInt(field.value);
        if (!field.value || isNaN(value) || value <= 0) {
            errorElement.textContent = `${fieldName} phải là số dương`;
            return false;
        }
        return true;
    }

    function handleFileSelect(file, callback) {
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                callback(e.target.result);
            };
            reader.onerror = () => {
                document.getElementById('movieFileError').textContent = 'Lỗi khi đọc file';
            };
            reader.readAsDataURL(file);
        } else {
            callback(null);
        }
    }

    addButton.addEventListener('click', () => {
        modal.style.display = 'flex';
        modalTitle.textContent = 'Thêm Phim';
        submitBtn.textContent = 'Lưu';
        movieForm.reset();
        movieIdInput.value = `MV${String(movies.length + 1).padStart(3, '0')}`;
        imageDataToSave = null;
        clearErrors();
        editIndex = null;
    });

    closeBtn.addEventListener('click', () => {
        modal.style.display = 'none';
        clearErrors();
    });

    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
            clearErrors();
        } else if (e.target === deleteModal) {
            deleteModal.style.display = 'none';
        }
    });

    deleteCloseBtn.addEventListener('click', () => {
        deleteModal.style.display = 'none';
    });

    cancelDeleteBtn.addEventListener('click', () => {
        deleteModal.style.display = 'none';
    });

    confirmDeleteBtn.addEventListener('click', () => {
        movies.splice(deleteIndex, 1);
        const totalPages = Math.ceil(filterMovies().length / moviesPerPage);
        if (currentPage > totalPages && totalPages > 0) {
            currentPage = totalPages;
        } else if (currentPage > 1 && filterMovies().length % moviesPerPage === 0) {
            currentPage--;
        }
        renderMovies();
        deleteModal.style.display = 'none';
    });

    document.getElementById('movieFile').addEventListener('change', (e) => {
        const file = e.target.files[0];
        const errorElement = document.getElementById('movieFileError');
        if (file && !file.type.startsWith('image/')) {
            errorElement.textContent = 'Vui lòng chọn file hình ảnh (.jpg, .jpeg, .png)';
            return;
        }
        handleFileSelect(file, (data) => {
            imageDataToSave = data;
            errorElement.textContent = '';
        });
    });

    movieForm.addEventListener('submit', (e) => {
        e.preventDefault();
        clearErrors();

        const movieId = document.getElementById('movieId');
        const movieName = document.getElementById('movieName');
        const genre = document.getElementById('genre');
        const description = document.getElementById('description');
        const origin = document.getElementById('origin');
        const duration = document.getElementById('duration');
        const ageRating = document.getElementById('ageRating');
        const releaseDate = document.getElementById('releaseDate');
        const status = document.getElementById('status');
        const movieFile = document.getElementById('movieFile').files[0];

        let hasError = false;

        if (!validateField(movieId, document.getElementById('movieIdError'), 'ID')) {
            hasError = true;
        }
        if (!validateField(movieName, document.getElementById('movieNameError'), 'Tên phim')) {
            hasError = true;
        }
        if (!validateField(genre, document.getElementById('genreError'), 'Thể loại')) {
            hasError = true;
        }
        if (!description.value.trim()) {
            document.getElementById('descriptionError').textContent = 'Mô tả không được để trống';
            hasError = true;
        }
        if (!validateField(origin, document.getElementById('originError'), 'Xuất xứ')) {
            hasError = true;
        }
        if (!validateNumberField(duration, document.getElementById('durationError'), 'Thời lượng')) {
            hasError = true;
        }
        if (!validateField(ageRating, document.getElementById('ageRatingError'), 'Độ tuổi')) {
            hasError = true;
        }
        if (!validateField(releaseDate, document.getElementById('releaseDateError'), 'Ngày khởi chiếu')) {
            hasError = true;
        }
        if (!validateField(status, document.getElementById('statusError'), 'Trạng thái')) {
            hasError = true;
        }

        if (hasError) {
            return;
        }

        const movie = {
            id: movieId.value.trim(),
            name: movieName.value.trim(),
            genre: genre.value,
            description: description.value.trim(),
            origin: origin.value.trim(),
            duration: parseInt(duration.value),
            ageRating: ageRating.value,
            releaseDate: releaseDate.value,
            status: status.value,
            updatedAt: new Date().toISOString(),
            fileName: movieFile ? movieFile.name : (editIndex !== null ? movies[editIndex].fileName : ''),
            imageData: imageDataToSave || (editIndex !== null ? movies[editIndex].imageData : '')
        };

        if (editIndex !== null) {
            movies[editIndex] = movie;
        } else {
            movies.push(movie);
        }

        localStorage.setItem('movies', JSON.stringify(movies));
        renderMovies();
        modal.style.display = 'none';
        movieForm.reset();
        imageDataToSave = null;
    });

    searchInput.addEventListener('input', () => {
        currentPage = 1;
        renderMovies();
    });

    genreFilter.addEventListener('change', () => {
        currentPage = 1;
        renderMovies();
    });

    function attachEventListeners() {
        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                editIndex = parseInt(e.target.dataset.index);
                const movie = movies[editIndex];
                document.getElementById('movieId').value = movie.id;
                document.getElementById('movieName').value = movie.name;
                document.getElementById('genre').value = movie.genre;
                document.getElementById('description').value = movie.description || '';
                document.getElementById('origin').value = movie.origin || '';
                document.getElementById('duration').value = movie.duration || '';
                document.getElementById('ageRating').value = movie.ageRating || '';
                document.getElementById('releaseDate').value = movie.releaseDate || '';
                document.getElementById('status').value = movie.status;
                imageDataToSave = movie.imageData;
                modal.style.display = 'flex';
                modalTitle.textContent = 'Sửa Phim';
                submitBtn.textContent = 'Cập Nhật';
                clearErrors();
            });
        });

        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                deleteIndex = parseInt(e.target.dataset.index);
                deleteMovieName.textContent = movies[deleteIndex].name;
                deleteModal.style.display = 'flex';
            });
        });
    }

    function attachPaginationListeners() {
        document.getElementById('prevBtn')?.addEventListener('click', () => {
            if (currentPage > 1) {
                currentPage--;
                renderMovies();
            }
        });

        document.getElementById('nextBtn')?.addEventListener('click', () => {
            const totalPages = Math.ceil(filterMovies().length / moviesPerPage);
            if (currentPage < totalPages) {
                currentPage++;
                renderMovies();
            }
        });

        document.querySelectorAll('.pagination button[data-page]').forEach(btn => {
            btn.addEventListener('click', () => {
                currentPage = parseInt(btn.dataset.page);
                renderMovies();
            });
        });
    }

    renderMovies();
});