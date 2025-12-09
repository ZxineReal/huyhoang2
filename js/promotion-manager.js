document.addEventListener('DOMContentLoaded', () => {
    let promotions = JSON.parse(localStorage.getItem('promotions')) || [];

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

    modal.style.display = 'none';
    deleteModal.style.display = 'none';

    const addButton = document.querySelector('.add-button');
    let editIndex = null;
    let deleteIndex = null;
    let imageDataToSave = null;

    const promotionsPerPage = 5;
    let currentPage = 1;

    function filterPromotions() {
        const search = searchInput ? searchInput.value.toLowerCase() : '';
        return promotions.filter(promotion => {
            const matchesSearch = search ? 
                (promotion.id.toLowerCase().includes(search) || 
                 promotion.name.toLowerCase().includes(search) || 
                 (promotion.content || '').toLowerCase().includes(search)) : true;
            return matchesSearch;
        });
    }

    function renderPromotions() {
        const filteredPromotions = filterPromotions();
        const tbody = document.querySelector('.movie-table tbody');
        const pagination = document.querySelector('.pagination');
        tbody.innerHTML = '';
        const totalPages = Math.ceil(filteredPromotions.length / promotionsPerPage);
        const startIndex = (currentPage - 1) * promotionsPerPage;
        const endIndex = startIndex + promotionsPerPage;
        const paginatedPromotions = filteredPromotions.slice(startIndex, endIndex);

        paginatedPromotions.forEach((promotion, index) => {
            const imageCell = promotion.imageData
                ? `<img src="${promotion.imageData}" alt="Promotion Image" class="movie-image">`
                : `<span class="no-image">-</span>`;
            const contentCell = promotion.content || '-';
            const row = `
                <tr>
                    <td>${startIndex + index + 1}</td>
                    <td>${promotion.id}</td>
                    <td>${promotion.name}</td>
                    <td>${contentCell}</td>
                    <td>${imageCell}</td>
                    <td>${promotion.selectedDate}</td>
                    <td class="actions">
                        <img width="14px" src="../assets/icons/edit.png" alt="Edit" class="edit-btn" data-index="${promotions.indexOf(promotion)}">
                        <img width="12px" src="../assets/icons/bin.png" alt="Delete" class="delete-btn" data-index="${promotions.indexOf(promotion)}">
                    </td>
                </tr>
            `;
            tbody.insertAdjacentHTML('beforeend', row);
        });

        let paginationHTML = '';
        if (currentPage !== 1) {
            paginationHTML += `<button id="prevBtn">Previous</button>`;
        }
        paginationHTML += Array.from({ length: totalPages }, (_, i) => `
            <button class="${currentPage === i + 1 ? 'active' : ''}" data-page="${i + 1}">${i + 1}</button>
        `).join('');
        if (currentPage !== totalPages) {
            paginationHTML += `<button id="nextBtn">Next</button>`;
        }
        pagination.innerHTML = paginationHTML;

        saveToLocalStorage();
        attachEventListeners();
        attachPaginationListeners();
    }

    function saveToLocalStorage() {
        try {
            localStorage.setItem('promotions', JSON.stringify(promotions));
        } catch (e) {
            console.error('Lỗi khi lưu vào localStorage:', e);
            alert('Không thể lưu dữ liệu. Vui lòng kiểm tra bộ nhớ trình duyệt.');
        }
    }

    function clearErrors() {
        document.getElementById('movieIdError').textContent = '';
        document.getElementById('promotionNameError').textContent = '';
        document.getElementById('promotionContentError').textContent = '';
        document.getElementById('selectedDateError').textContent = '';
        document.getElementById('movieFileError').textContent = '';
    }

    function validateField(field, errorElement, fieldName) {
        if (!field.value.trim()) {
            errorElement.textContent = `${fieldName} không được để trống`;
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
        modalTitle.textContent = 'Thêm Khuyến Mãi';
        submitBtn.textContent = 'Lưu';
        movieForm.reset();
        movieIdInput.value = `PM${String(promotions.length + 1).padStart(3, '0')}`;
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
        promotions.splice(deleteIndex, 1);
        const totalPages = Math.ceil(filterPromotions().length / promotionsPerPage);
        if (currentPage > 1 && filterPromotions().length % promotionsPerPage === 0) {
            currentPage--;
        } else if (currentPage > totalPages) {
            currentPage = 1;
        }
        renderPromotions();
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
        const promotionName = document.getElementById('promotionName');
        const promotionContent = document.getElementById('promotionContent');
        const selectedDate = document.getElementById('selectedDate');
        const movieFile = document.getElementById('movieFile').files[0];

        let hasError = false;

        if (!validateField(movieId, document.getElementById('movieIdError'), 'ID')) {
            hasError = true;
        }
        if (!validateField(promotionName, document.getElementById('promotionNameError'), 'Tên khuyến mãi')) {
            hasError = true;
        }
        if (!validateField(promotionContent, document.getElementById('promotionContentError'), 'Nội dung khuyến mãi')) {
            hasError = true;
        }
        if (!validateField(selectedDate, document.getElementById('selectedDateError'), 'Ngày áp dụng')) {
            hasError = true;
        }

        if (hasError) {
            return;
        }

        const promotion = {
            id: movieId.value.trim(),
            name: promotionName.value.trim(),
            content: promotionContent.value.trim() || '',
            selectedDate: selectedDate.value,
            updatedAt: new Date().toISOString(),
            fileName: movieFile ? movieFile.name : (editIndex !== null ? promotions[editIndex].fileName : ''),
            imageData: imageDataToSave || (editIndex !== null ? promotions[editIndex].imageData : '')
        };

        if (editIndex !== null) {
            promotions.splice(editIndex, 1);
            promotions.unshift(promotion);
        } else {
            promotions.unshift(promotion);
        }

        renderPromotions();
        modal.style.display = 'none';
        movieForm.reset();
        imageDataToSave = null;
    });

    if (searchInput) {
        searchInput.addEventListener('input', () => {
            currentPage = 1;
            renderPromotions();
        });
    }

    function attachEventListeners() {
        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                editIndex = parseInt(e.target.dataset.index);
                const promotion = promotions[editIndex];
                document.getElementById('movieId').value = promotion.id;
                document.getElementById('promotionName').value = promotion.name;
                document.getElementById('promotionContent').value = promotion.content || '';
                document.getElementById('selectedDate').value = promotion.selectedDate;
                imageDataToSave = promotion.imageData;
                modal.style.display = 'flex';
                modalTitle.textContent = 'Sửa Khuyến Mãi';
                submitBtn.textContent = 'Cập Nhật';
                clearErrors();
            });
        });

        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                deleteIndex = parseInt(e.target.dataset.index);
                deleteMovieName.textContent = promotions[deleteIndex].name || promotions[deleteIndex].id;
                deleteModal.style.display = 'flex';
            });
        });
    }

    function attachPaginationListeners() {
        document.getElementById('prevBtn')?.addEventListener('click', () => {
            if (currentPage > 1) {
                currentPage--;
                renderPromotions();
            }
        });

        document.getElementById('nextBtn')?.addEventListener('click', () => {
            const totalPages = Math.ceil(filterPromotions().length / promotionsPerPage);
            if (currentPage < totalPages) {
                currentPage++;
                renderPromotions();
            }
        });

        document.querySelectorAll('.pagination button[data-page]').forEach(btn => {
            btn.addEventListener('click', () => {
                currentPage = parseInt(btn.dataset.page);
                renderPromotions();
            });
        });
    }

    renderPromotions();
});