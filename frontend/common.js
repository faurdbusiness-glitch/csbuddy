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

function updateLoginBtn() {
    const user = getUser();

    if (user) {
        loginBtn.textContent = user.username;
        loginBtn.title = "Kijelentkezés";
    }
    else {
        loginBtn.textContent = "Bejelentkezés";
        loginBtn.title = "";
    }
}

function logout() {
    localStorage.removeItem("user");
    updateLoginBtn();
}

function onLoginBtnClick() {
    if (getUser()) {
        if (confirm("Biztosan ki szeretnél jelentkezni?")) {
            logout();
        }
        return;
    }

    openLogin("login");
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

            localStorage.setItem("user", JSON.stringify(data.user));
            updateLoginBtn();
            closeLogin();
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

loginBtn.addEventListener("click", onLoginBtnClick);
updateLoginBtn();


function createTorna() { }