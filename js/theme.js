const themeToggle = document.getElementById("themeToggle");

let isSwitching = false;

/* Get saved theme */
function getSavedTheme() {
    return localStorage.getItem("theme") || "light";
}

/* Apply theme */
function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);

    if (themeToggle) {
        const label = theme === "dark"
            ? "Switch to light mode"
            : "Switch to dark mode";

        themeToggle.setAttribute("aria-label", label);
        themeToggle.setAttribute("title", label);
    }
}

/* Initial theme */
applyTheme(getSavedTheme());

/* Soft Paper Morph Theme Transition */
async function toggleTheme() {
    if (isSwitching || !themeToggle) return;

    isSwitching = true;

    const currentTheme =
        document.documentElement.getAttribute("data-theme") || "light";

    const newTheme = currentTheme === "dark" ? "light" : "dark";

    try {
        if (document.startViewTransition) {
            const transition = document.startViewTransition(() => {
                applyTheme(newTheme);
            });

            await transition.finished;
        } else {
            applyTheme(newTheme);
        }
    } finally {
        isSwitching = false;
    }
}

/* Click Event */
themeToggle?.addEventListener("click", toggleTheme);