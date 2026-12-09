(function () {
    'use strict';

    /* Theme toggle -------------------------------------------------------- */
    var root = document.documentElement;
    var toggle = document.getElementById('theme-toggle');
    var stored = localStorage.getItem('theme');
    if (stored === 'light' || stored === 'dark') {
        root.setAttribute('data-theme', stored);
    }

    function currentTheme() {
        var explicit = root.getAttribute('data-theme');
        if (explicit) return explicit;
        return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }

    if (toggle) {
        toggle.addEventListener('click', function () {
            var next = currentTheme() === 'dark' ? 'light' : 'dark';
            root.setAttribute('data-theme', next);
            localStorage.setItem('theme', next);
        });
    }

    /* Mobile nav: close menu after a link is tapped ----------------------- */
    var navToggle = document.getElementById('nav-toggle');
    document.querySelectorAll('nav a').forEach(function (link) {
        link.addEventListener('click', function () {
            if (navToggle) navToggle.checked = false;
        });
    });

    /* Scroll reveal --------------------------------------------------------- */
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var revealEls = document.querySelectorAll('.reveal');
    if (reduceMotion || !('IntersectionObserver' in window)) {
        revealEls.forEach(function (el) { el.classList.add('visible'); });
    } else {
        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
        revealEls.forEach(function (el) { observer.observe(el); });
    }

    /* Hero background: alternate fish-robot and IPMC videos ---------------- */
    var heroVideos = document.querySelectorAll('.hero-video');
    var hero = document.querySelector('header.hero');
    var VIDEO_ONLY_MS = 4000;   /* how long each clip is shown without the overlay */
    var overlayTimer = null;
    function showVideoOnly() {
        if (!hero) return;
        hero.classList.add('show-video');
        clearTimeout(overlayTimer);
        overlayTimer = setTimeout(function () {
            hero.classList.remove('show-video');
        }, VIDEO_ONLY_MS);
    }
    if (heroVideos.length > 1 && !reduceMotion) {
        var current = 0;
        showVideoOnly();
        heroVideos.forEach(function (video, i) {
            video.addEventListener('ended', function () {
                if (i !== current) return;
                var next = (current + 1) % heroVideos.length;
                var nextVideo = heroVideos[next];
                nextVideo.currentTime = 0;
                var p = nextVideo.play();
                if (p && p.catch) p.catch(function () {});
                nextVideo.classList.add('is-active');
                video.classList.remove('is-active');
                current = next;
                showVideoOnly();
            });
        });
    } else if (heroVideos.length && reduceMotion) {
        heroVideos[0].pause();   /* show the still poster only */
    }

    /* Active nav link on scroll --------------------------------------------- */
    var sections = document.querySelectorAll('main .section[id]');
    var navLinks = document.querySelectorAll('nav a[href^="#"]');
    if (sections.length && navLinks.length && 'IntersectionObserver' in window) {
        var navObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                var id = entry.target.getAttribute('id');
                var link = document.querySelector('nav a[href="#' + id + '"]');
                if (!link) return;
                if (entry.isIntersecting) {
                    navLinks.forEach(function (l) { l.classList.remove('active'); });
                    link.classList.add('active');
                }
            });
        }, { rootMargin: '-45% 0px -50% 0px' });
        sections.forEach(function (section) { navObserver.observe(section); });
    }
})();
