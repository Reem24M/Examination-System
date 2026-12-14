const homeBtn = document.getElementById("homeBtn");

homeBtn.addEventListener("click", () => {
    window.location.replace("../../index.html");
});

// Detect Back / Forward navigation
window.addEventListener("pageshow", function (event) {
    if (event.persisted) {
        window.location.reload();
    }
});

// Detect browser history navigation
window.addEventListener("popstate", function () {
    window.location.reload();
});