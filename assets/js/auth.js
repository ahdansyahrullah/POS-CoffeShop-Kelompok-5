/* Auth guard untuk POS Coffeshop */
const AUTH_KEY = "kopiKitaAuth";

const AUTH_USERS = [
  { username: "admin", password: "admin123", name: "Admin", role: "Administrator" },
  { username: "kasir", password: "kasir123", name: "Kasir", role: "Kasir" }
];

function getAuthData() {
  try {
    const rawData = localStorage.getItem(AUTH_KEY) || sessionStorage.getItem(AUTH_KEY);
    return rawData ? JSON.parse(rawData) : null;
  } catch (error) {
    localStorage.removeItem(AUTH_KEY);
    sessionStorage.removeItem(AUTH_KEY);
    return null;
  }
}

function isLoggedIn() {
  const auth = getAuthData();
  return Boolean(auth && auth.username && auth.loginAt);
}

function isInPagesFolder() {
  return window.location.pathname.includes("/pages/");
}

function isLoginPage() {
  return window.location.pathname.toLowerCase().endsWith("/login.html") ||
         window.location.pathname.toLowerCase().endsWith("login.html");
}

function getLoginPath() {
  return isInPagesFolder() ? "../login.html" : "./login.html";
}

function getHomePath() {
  return isInPagesFolder() ? "../index.html" : "./index.html";
}

function protectPage() {
  const loggedIn = isLoggedIn();

  // Kalau sudah login lalu membuka login.html, kirim ke halaman utama.
  if (isLoginPage() && loggedIn) {
    window.location.replace("./index.html");
    return;
  }

  // Kalau belum login dan membuka halaman selain login.html, paksa ke login.
  if (!isLoginPage() && !loggedIn) {
    window.location.replace(getLoginPath());
  }
}

function saveAuth(user, remember) {
  const payload = {
    username: user.username,
    name: user.name,
    role: user.role,
    loginAt: new Date().toISOString()
  };

  if (remember) {
    localStorage.setItem(AUTH_KEY, JSON.stringify(payload));
    sessionStorage.removeItem(AUTH_KEY);
  } else {
    sessionStorage.setItem(AUTH_KEY, JSON.stringify(payload));
    localStorage.removeItem(AUTH_KEY);
  }
}

function logout(event) {
  if (event) event.preventDefault();

  localStorage.removeItem(AUTH_KEY);
  sessionStorage.removeItem(AUTH_KEY);

  window.location.replace(getLoginPath());
}

function renderAuthUser() {
  const auth = getAuthData();
  const nameTarget = document.getElementById("authUserName");
  const roleTarget = document.getElementById("authUserRole");

  if (nameTarget && auth) {
    nameTarget.textContent = auth.name || auth.username || "User";
  }

  if (roleTarget && auth) {
    roleTarget.textContent = auth.role || "User";
  }
}

// Biar fungsi bisa dipanggil dari file JS lain dan dari tombol HTML.
window.AUTH_USERS = AUTH_USERS;
window.getAuthData = getAuthData;
window.isLoggedIn = isLoggedIn;
window.saveAuth = saveAuth;
window.logout = logout;
window.renderAuthUser = renderAuthUser;

// Event delegation: logout tetap jalan walaupun navbar dimuat belakangan lewat fetch().
document.addEventListener("click", function (event) {
  const logoutButton = event.target.closest("#logoutBtn");
  if (logoutButton) {
    logout(event);
  }
});

protectPage();
