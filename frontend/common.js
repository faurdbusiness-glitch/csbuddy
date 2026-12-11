const navLinks = document.querySelectorAll(".nav-link");
const csbuddynav = document.getElementById("csbuddynav");
const loginBtn = document.getElementById("loginBtn");
let refsOk = false;

window.addEventListener("DOMContentLoaded", () => {
    document.body.classList.add("loading");
    setTimeout(() => {
        document.body.classList.remove("loading");
        document.getElementById("loader").style.display = "none";
    }, 900);
});


function init() {
    if (navLinks && csbuddynav && loginBtn) {
        refsOk = true;
    }
    else { console.error("Invalid references") }
};

init();


const API_URL = "http://localhost:8000";

function getUser() {
    return JSON.parse(localStorage.getItem("user"));
}

function saveUser(user) {
    localStorage.setItem("user", JSON.stringify(user));
}

function updateLoginBtn() {
    const user = getUser();

    if (user) {
        loginBtn.style.display = "none";
        renderAccountMenu(user);
    }
    else {
        loginBtn.style.display = "";
        loginBtn.textContent = "Bejelentkezés";
        loginBtn.title = "";
        removeAccountMenu();
    }
}

function logout() {
    localStorage.removeItem("user");
    closeAccountDropdown();
    updateLoginBtn();
    showToast("Sikeresen kijelentkeztél");
}

function onLoginBtnClick() {
    openLogin("login");
}

function createAvatar(user, size) {
    const avatar = document.createElement("span");
    avatar.classList.add("account-avatar");
    avatar.style.width = size + "px";
    avatar.style.height = size + "px";
    avatar.style.fontSize = Math.round(size * 0.45) + "px";

    if (user.avatar) {
        const img = document.createElement("img");
        img.src = user.avatar;
        img.alt = user.username;
        avatar.appendChild(img);
    }
    else {
        avatar.textContent = user.username.charAt(0).toUpperCase();
    }

    return avatar;
}

function renderAccountMenu(user) {
    removeAccountMenu();

    const nav = loginBtn.parentElement;

    const wrapper = document.createElement("div");
    wrapper.id = "accountMenu";
    wrapper.classList.add("account-menu");

    const accountBtn = document.createElement("button");
    accountBtn.type = "button";
    accountBtn.id = "accountBtn";
    accountBtn.classList.add("account-btn");
    accountBtn.appendChild(createAvatar(user, 34));

    const name = document.createElement("span");
    name.classList.add("account-name");
    name.textContent = user.username;
    accountBtn.appendChild(name);

    const caret = document.createElement("span");
    caret.classList.add("account-caret");
    caret.textContent = "▾";
    accountBtn.appendChild(caret);

    const dropdown = document.createElement("div");
    dropdown.id = "accountDropdown";
    dropdown.classList.add("account-dropdown");

    const head = document.createElement("div");
    head.classList.add("account-dropdown-head");
    head.appendChild(createAvatar(user, 44));

    const info = document.createElement("div");
    const infoName = document.createElement("p");
    infoName.classList.add("account-dropdown-name");
    infoName.textContent = user.username;
    const infoEmail = document.createElement("p");
    infoEmail.classList.add("account-dropdown-email");
    infoEmail.textContent = user.email;
    info.appendChild(infoName);
    info.appendChild(infoEmail);
    head.appendChild(info);

    const settingsBtn = document.createElement("button");
    settingsBtn.type = "button";
    settingsBtn.classList.add("account-dropdown-item");
    settingsBtn.textContent = "⚙ Beállítások";

    const logoutBtn = document.createElement("button");
    logoutBtn.type = "button";
    logoutBtn.classList.add("account-dropdown-item", "logout");
    logoutBtn.textContent = "⎋ Kijelentkezés";

    dropdown.appendChild(head);
    dropdown.appendChild(settingsBtn);
    dropdown.appendChild(logoutBtn);

    wrapper.appendChild(accountBtn);
    wrapper.appendChild(dropdown);
    nav.appendChild(wrapper);

    accountBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        dropdown.classList.toggle("open");
    });

    settingsBtn.addEventListener("click", function () {
        closeAccountDropdown();
        openSettings();
    });

    logoutBtn.addEventListener("click", function () {
        if (confirm("Biztosan ki szeretnél jelentkezni?")) {
            logout();
        }
    });
}

function removeAccountMenu() {
    const menu = document.getElementById("accountMenu");

    if (menu) {
        menu.remove();
    }
}

function closeAccountDropdown() {
    const dropdown = document.getElementById("accountDropdown");

    if (dropdown) {
        dropdown.classList.remove("open");
    }
}

document.addEventListener("click", function (e) {
    const menu = document.getElementById("accountMenu");

    if (menu && !menu.contains(e.target)) {
        closeAccountDropdown();
    }
});

function showToast(text) {
    const oldToast = document.getElementById("toast");

    if (oldToast) {
        oldToast.remove();
    }

    const toast = document.createElement("div");
    toast.id = "toast";
    toast.classList.add("toast");
    toast.textContent = text;
    document.body.appendChild(toast);

    setTimeout(function () {
        toast.classList.add("show");
    }, 10);

    setTimeout(function () {
        toast.classList.remove("show");
        setTimeout(function () {
            toast.remove();
        }, 300);
    }, 3000);
}

function openLogin(mode) {
    closeLogin();

    const isRegister = mode === "register";

    const overlay = document.createElement("div");
    overlay.id = "loginOverlay";
    overlay.classList.add("login-overlay");

    let usernameField = "";

    if (isRegister) {
        usernameField = `
            <label class="login-label" for="loginUsername">Felhasználónév</label>
            <input type="text" id="loginUsername" class="login-input" placeholder="felhasznalonev">
        `;
    }

    overlay.innerHTML = `
        <div class="login-box">
            <button type="button" id="closeLoginBtn" class="login-close">×</button>

            <h2>${isRegister ? "Regisztráció" : "Bejelentkezés"}</h2>

            ${usernameField}

            <label class="login-label" for="loginEmail">E-mail</label>
            <input type="email" id="loginEmail" class="login-input" placeholder="pelda@email.hu">

            <label class="login-label" for="loginPassword">Jelszó</label>
            <input type="password" id="loginPassword" class="login-input" placeholder="••••••••">

            <p id="loginMessage" class="login-message"></p>

            <button type="button" id="loginSubmit" class="login-submit">${isRegister ? "Regisztráció" : "Bejelentkezés"}</button>

            <p class="login-switch">${isRegister ? "Van már fiókod?" : "Nincs még fiókod?"} <a href="#" id="loginSwitch">${isRegister ? "Bejelentkezés" : "Regisztráció"}</a></p>
        </div>
    `;

    document.body.appendChild(overlay);

    document.getElementById("closeLoginBtn").addEventListener("click", closeLogin);

    document.getElementById("loginSwitch").addEventListener("click", function (e) {
        e.preventDefault();
        openLogin(isRegister ? "login" : "register");
    });

    document.getElementById("loginSubmit").addEventListener("click", function () {
        if (isRegister) {
            register();
        }
        else {
            login();
        }
    });

    overlay.addEventListener("click", function (e) {
        if (e.target === overlay) {
            closeLogin();
        }
    });
}

function closeLogin() {
    const overlay = document.getElementById("loginOverlay");

    if (overlay) {
        overlay.remove();
    }
}

function showLoginMessage(text, success) {
    const message = document.getElementById("loginMessage");

    if (!message) {
        return;
    }

    message.textContent = text;

    if (success) {
        message.classList.add("success");
    }
    else {
        message.classList.remove("success");
    }
}

function sendAuth(endpoint, body) {
    const submitBtn = document.getElementById("loginSubmit");
    submitBtn.disabled = true;

    fetch(API_URL + "/" + endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
    })
        .then(function (res) {
            return res.json();
        })
        .then(function (data) {
            submitBtn.disabled = false;

            if (!data.ok) {
                showLoginMessage(data.message, false);
                return;
            }

            saveUser(data.user);
            updateLoginBtn();
            closeLogin();
            showToast("Szia, " + data.user.username + "!");
        })
        .catch(function (err) {
            console.log(err);
            submitBtn.disabled = false;
            showLoginMessage("Nem sikerült elérni a szervert", false);
        });
}

function login() {
    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    if (email === "" || password === "") {
        showLoginMessage("Add meg az e-mail címet és a jelszót!", false);
        return;
    }

    sendAuth("login.php", { email: email, password: password });
}

function register() {
    const username = document.getElementById("loginUsername").value.trim();
    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    if (username === "" || email === "" || password === "") {
        showLoginMessage("Minden mezőt ki kell tölteni!", false);
        return;
    }

    if (password.length < 6) {
        showLoginMessage("A jelszónak legalább 6 karakterből kell állnia!", false);
        return;
    }

    sendAuth("register.php", { username: username, email: email, password: password });
}

function openSettings() {
    const user = getUser();

    if (!user) {
        return;
    }

    closeLogin();

    let newAvatar = user.avatar || null;

    const overlay = document.createElement("div");
    overlay.id = "loginOverlay";
    overlay.classList.add("login-overlay");

    overlay.innerHTML = `
        <div class="login-box settings-box">
            <button type="button" id="closeLoginBtn" class="login-close">×</button>

            <h2>Beállítások</h2>

            <div class="settings-avatar-row">
                <div id="settingsAvatar"></div>
                <div class="settings-avatar-buttons">
                    <label for="avatarInput" class="settings-small-btn">Profilkép módosítása</label>
                    <input type="file" id="avatarInput" accept="image/png, image/jpeg, image/webp" hidden>
                    <button type="button" id="avatarRemove" class="settings-small-btn secondary">Kép törlése</button>
                </div>
            </div>

            <label class="login-label" for="settingsUsername">Felhasználónév</label>
            <input type="text" id="settingsUsername" class="login-input">

            <label class="login-label" for="settingsEmail">E-mail</label>
            <input type="email" id="settingsEmail" class="login-input">

            <label class="login-label" for="settingsNewPassword">Új jelszó</label>
            <input type="password" id="settingsNewPassword" class="login-input" placeholder="Hagyd üresen, ha nem változik">

            <label class="login-label" for="settingsCurrentPassword">Jelenlegi jelszó</label>
            <input type="password" id="settingsCurrentPassword" class="login-input" placeholder="••••••••">

            <p id="loginMessage" class="login-message"></p>

            <button type="button" id="loginSubmit" class="login-submit">Mentés</button>
        </div>
    `;

    document.body.appendChild(overlay);

    document.getElementById("settingsUsername").value = user.username;
    document.getElementById("settingsEmail").value = user.email;

    function refreshPreview() {
        const holder = document.getElementById("settingsAvatar");
        holder.innerHTML = "";
        holder.appendChild(createAvatar({ username: document.getElementById("settingsUsername").value || user.username, avatar: newAvatar }, 84));
    }

    refreshPreview();

    document.getElementById("closeLoginBtn").addEventListener("click", closeLogin);

    overlay.addEventListener("click", function (e) {
        if (e.target === overlay) {
            closeLogin();
        }
    });

    document.getElementById("avatarInput").addEventListener("change", function () {
        const file = this.files[0];

        if (!file) {
            return;
        }

        if (!file.type.startsWith("image/")) {
            showLoginMessage("Csak képet tölthetsz fel!", false);
            return;
        }

        resizeImage(file, 256, function (dataUrl) {
            newAvatar = dataUrl;
            refreshPreview();
            showLoginMessage("", false);
        });
    });

    document.getElementById("avatarRemove").addEventListener("click", function () {
        newAvatar = null;
        document.getElementById("avatarInput").value = "";
        refreshPreview();
    });

    document.getElementById("loginSubmit").addEventListener("click", function () {
        saveSettings(user, newAvatar);
    });
}

function resizeImage(file, size, callback) {
    const reader = new FileReader();

    reader.onload = function (e) {
        const img = new Image();

        img.onload = function () {
            const canvas = document.createElement("canvas");
            canvas.width = size;
            canvas.height = size;

            const side = Math.min(img.width, img.height);
            const sx = (img.width - side) / 2;
            const sy = (img.height - side) / 2;

            canvas.getContext("2d").drawImage(img, sx, sy, side, side, 0, 0, size, size);
            callback(canvas.toDataURL("image/jpeg", 0.85));
        };

        img.onerror = function () {
            showLoginMessage("Nem sikerült beolvasni a képet", false);
        };

        img.src = e.target.result;
    };

    reader.readAsDataURL(file);
}

function saveSettings(user, avatar) {
    const username = document.getElementById("settingsUsername").value.trim();
    const email = document.getElementById("settingsEmail").value.trim();
    const newPassword = document.getElementById("settingsNewPassword").value;
    const currentPassword = document.getElementById("settingsCurrentPassword").value;

    if (username === "" || email === "") {
        showLoginMessage("A felhasználónév és az e-mail nem lehet üres!", false);
        return;
    }

    if (newPassword !== "" && newPassword.length < 6) {
        showLoginMessage("Az új jelszónak legalább 6 karakterből kell állnia!", false);
        return;
    }

    if (currentPassword === "") {
        showLoginMessage("A mentéshez add meg a jelenlegi jelszavad!", false);
        return;
    }

    const submitBtn = document.getElementById("loginSubmit");
    submitBtn.disabled = true;

    fetch(API_URL + "/profil.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            id: user.id,
            currentPassword: currentPassword,
            username: username,
            email: email,
            newPassword: newPassword,
            avatar: avatar
        })
    })
        .then(function (res) {
            return res.json();
        })
        .then(function (data) {
            submitBtn.disabled = false;

            if (!data.ok) {
                showLoginMessage(data.message, false);
                return;
            }

            saveUser(data.user);
            updateLoginBtn();
            closeLogin();
            showToast("A beállítások elmentve");
        })
        .catch(function (err) {
            console.log(err);
            submitBtn.disabled = false;
            showLoginMessage("Nem sikerült elérni a szervert", false);
        });
}

loginBtn.addEventListener("click", onLoginBtnClick);
updateLoginBtn();


function createTorna() { }
