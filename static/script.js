// script.js

document.addEventListener("DOMContentLoaded", function () {
    // Highlight active menu link based on current URL
    const navLinks = document.querySelectorAll('.navbar-nav .nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function () {
            navLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
        });
    });

    // Smooth scroll for anchor links (if you add any later)
    const anchorLinks = document.querySelectorAll('a[href^="#"]');
    anchorLinks.forEach(link => {
        link.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    // Search button click logging
    const searchForm = document.querySelector('form[role="search"]');
    searchForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const query = this.querySelector('input').value;
        alert("You searched for: " + query);
    });
});
