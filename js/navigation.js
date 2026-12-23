
// ==============================
// Mobile Navigation
// ==============================

const menuToggle = document.querySelector(".menu-toggle");
const siteLinks = document.querySelector(".site-links");

if (menuToggle && siteLinks) {

    // Open and Close Menu
    menuToggle.addEventListener("click", () => {

        const isOpen = siteLinks.classList.toggle("open");

        menuToggle.setAttribute("aria-expanded", isOpen);

        menuToggle.textContent = isOpen ? "×" : "☰";

    });

    // Close Menu After Clicking a Link
    siteLinks.querySelectorAll("a").forEach(link => {

        link.addEventListener("click", () => {

            siteLinks.classList.remove("open");

            menuToggle.setAttribute("aria-expanded", "false");

            menuToggle.textContent = "☰";

        });

    });

}


// ==============================
// Automatic Active Navigation
// ==============================

// Get Current Page Name
const currentPage =
    window.location.pathname.split("/").pop() || "index.html";

// Find All Navigation Links
const navigationLinks = document.querySelectorAll(".site-links a");

navigationLinks.forEach(link => {

    const linkPage = link.getAttribute("href");

    // Ignore External Links
    if (!linkPage || linkPage.startsWith("http")) {
        return;
    }

    // Check Current Page
    if (linkPage === currentPage) {

        link.classList.add("active");

        link.setAttribute("aria-current", "page");

    } else {

        link.classList.remove("active");

        link.removeAttribute("aria-current");

    }

});
