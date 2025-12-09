document.addEventListener("DOMContentLoaded", () => {
    let admin = JSON.parse(localStorage.getItem("admin")) || {
        name: "Admin",
        email: "admin@example.com",
        password: "admin123",
    };

    const profileForm = document.getElementById("profileForm");
    const adminName = document.getElementById("adminName");
    const adminEmail = document.getElementById("adminEmail");
    const adminPassword = document.getElementById("adminPassword");
    const logoutButton = document.querySelector(".logout-button");
    const changePasswordButton = document.querySelector(".change-password-button");

    const logoutModal = document.getElementById("logoutModal");
    const saveModal = document.getElementById("saveModal");
    const changePasswordModal = document.getElementById("changePasswordModal");
    const changePasswordForm = document.getElementById("changePasswordForm");
    const oldPassword = document.getElementById("oldPassword");
    const newPassword = document.getElementById("newPassword");
    const confirmNewPassword = document.getElementById("confirmNewPassword");

    logoutModal.style.display = 'none';
    saveModal.style.display = 'none';
    changePasswordModal.style.display = 'none';

    adminName.value = admin.name;
    adminEmail.value = admin.email;
    adminPassword.value = admin.password;

    function clearProfileErrors() {
        document.getElementById('adminNameError').textContent = '';
        document.getElementById('adminEmailError').textContent = '';
        document.getElementById('adminPasswordError').textContent = '';
    }

    function clearPasswordErrors() {
        document.getElementById('oldPasswordError').textContent = '';
        document.getElementById('newPasswordError').textContent = '';
        document.getElementById('confirmNewPasswordError').textContent = '';
    }

    profileForm.addEventListener("submit", (e) => {
        e.preventDefault();
        clearProfileErrors();

        const name = adminName.value.trim();
        const email = adminEmail.value.trim();
        const password = adminPassword.value;

        let hasError = false;

        if (!name) {
            document.getElementById('adminNameError').textContent = 'Tên không được để trống';
            hasError = true;
        }
        if (!email) {
            document.getElementById('adminEmailError').textContent = 'Email không được để trống';
            hasError = true;
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            document.getElementById('adminEmailError').textContent = 'Email không hợp lệ';
            hasError = true;
        }
        if (!password) {
            document.getElementById('adminPasswordError').textContent = 'Mật khẩu không được để trống';
            hasError = true;
        } else if (password.length < 6) {
            document.getElementById('adminPasswordError').textContent = 'Mật khẩu phải có ít nhất 6 ký tự';
            hasError = true;
        }

        if (hasError) {
            return;
        }

        admin = { name, email, password };
        localStorage.setItem("admin", JSON.stringify(admin));
        saveModal.style.display = 'flex';
    });

    changePasswordButton.addEventListener("click", () => {
        changePasswordModal.style.display = 'flex';
        changePasswordForm.reset();
        clearPasswordErrors();
    });

    changePasswordForm.addEventListener("submit", (e) => {
        e.preventDefault();
        clearPasswordErrors();

        const oldPass = oldPassword.value;
        const newPass = newPassword.value;
        const confirmNewPass = confirmNewPassword.value;

        let hasError = false;

        if (!oldPass) {
            document.getElementById('oldPasswordError').textContent = 'Mật khẩu cũ không được để trống';
            hasError = true;
        } else if (oldPass !== admin.password) {
            document.getElementById('oldPasswordError').textContent = 'Mật khẩu cũ không đúng';
            hasError = true;
        }

        if (!newPass) {
            document.getElementById('newPasswordError').textContent = 'Mật khẩu mới không được để trống';
            hasError = true;
        } else if (newPass.length < 6) {
            document.getElementById('newPasswordError').textContent = 'Mật khẩu mới phải có ít nhất 6 ký tự';
            hasError = true;
        }

        if (!confirmNewPass) {
            document.getElementById('confirmNewPasswordError').textContent = 'Xác nhận mật khẩu không được để trống';
            hasError = true;
        } else if (newPass !== confirmNewPass) {
            document.getElementById('confirmNewPasswordError').textContent = 'Xác nhận mật khẩu không khớp';
            hasError = true;
        }

        if (hasError) {
            return;
        }

        admin.password = newPass;
        adminPassword.value = newPass;
        localStorage.setItem("admin", JSON.stringify(admin));
        changePasswordModal.style.display = 'none';
        saveModal.style.display = 'flex';
    });

    logoutButton.addEventListener("click", () => {
        logoutModal.style.display = 'flex';
    });

    document.querySelector(".logout-close").addEventListener("click", () => {
        logoutModal.style.display = 'none';
    });

    document.getElementById("cancelLogout").addEventListener("click", () => {
        logoutModal.style.display = 'none';
    });

    document.getElementById("confirmLogout").addEventListener("click", () => {
        logoutModal.style.display = 'none';
        window.location.href = "../pages/log_in.html";
    });

    document.querySelector(".save-close").addEventListener("click", () => {
        saveModal.style.display = 'none';
    });

    document.getElementById("confirmSave").addEventListener("click", () => {
        saveModal.style.display = 'none';
    });

    document.querySelector(".change-password-close").addEventListener("click", () => {
        changePasswordModal.style.display = 'none';
        clearPasswordErrors();
    });

    window.addEventListener("click", (e) => {
        if (e.target === logoutModal) {
            logoutModal.style.display = 'none';
        } else if (e.target === saveModal) {
            saveModal.style.display = 'none';
        } else if (e.target === changePasswordModal) {
            changePasswordModal.style.display = 'none';
            clearPasswordErrors();
        }
    });

    adminName.addEventListener('input', () => {
        document.getElementById('adminNameError').textContent = '';
    });

    adminEmail.addEventListener('input', () => {
        document.getElementById('adminEmailError').textContent = '';
    });

    adminPassword.addEventListener('input', () => {
        document.getElementById('adminPasswordError').textContent = '';
    });

    oldPassword.addEventListener('input', () => {
        document.getElementById('oldPasswordError').textContent = '';
    });

    newPassword.addEventListener('input', () => {
        document.getElementById('newPasswordError').textContent = '';
    });

    confirmNewPassword.addEventListener('input', () => {
        document.getElementById('confirmNewPasswordError').textContent = '';
    });
});