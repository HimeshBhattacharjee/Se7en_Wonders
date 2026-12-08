const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.site-nav');
const mobileLayout = window.matchMedia('(max-width: 48rem)');
const navLinks = [...navigation.querySelectorAll('a')];
const sections = navLinks.map((link) => document.querySelector(link.hash));

function setMenu(open) {
    navigation.hidden = mobileLayout.matches && !open;
    menuButton.setAttribute('aria-expanded', String(mobileLayout.matches && open));
}

function syncMenu() {
    menuButton.hidden = !mobileLayout.matches;
    setMenu(mobileLayout.matches && navigation.contains(document.activeElement));
}

menuButton.addEventListener('click', () => setMenu(navigation.hidden));
mobileLayout.addEventListener('change', syncMenu);
syncMenu();

document.querySelector('.site-header').addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        menuButton.focus();
    }
});

navigation.addEventListener('click', (event) => {
    const link = event.target.closest('a');
    if (link && mobileLayout.matches) {
        setMenu(false);
        document.querySelector(link.hash).focus({ preventScroll: true });
    }
});

// Follow the reading position, including short sections near the bottom of the page.
let framePending = false;
function updateCurrentSection() {
    if (framePending) return;
    framePending = true;
    requestAnimationFrame(() => {
        framePending = false;
        const readingLine = Math.min(160, window.innerHeight / 4);
        let active = sections[0];
        for (const section of sections) {
            if (section.getBoundingClientRect().top <= readingLine) active = section;
        }
        const page = document.documentElement;
        if (window.scrollY > 0 && window.scrollY + window.innerHeight >= page.scrollHeight - 2) {
            active = sections[sections.length - 1];
        }
        navLinks.forEach((link, index) => {
            if (sections[index] === active) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
        });
    });
}

window.addEventListener('scroll', updateCurrentSection, { passive: true });
window.addEventListener('resize', updateCurrentSection);
updateCurrentSection();

// The visible placeholder and credit link remain available when an image fails.
document.querySelectorAll('.hero-image, .exhibit-photo img').forEach((image) => {
    const showFallback = () => {
        image.classList.add('is-unavailable');
        if (image.parentElement.classList.contains('exhibit-photo')) {
            image.parentElement.querySelector('.image-fallback').hidden = false;
        }
    };
    image.addEventListener('error', showFallback);
    if (image.complete && image.naturalWidth === 0) showFallback();
});

if ('IntersectionObserver' in window && window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    const entrance = new IntersectionObserver((entries) => {
        entries.forEach(({ target, isIntersecting }) => {
            if (isIntersecting) {
                target.classList.add('has-entered');
                entrance.unobserve(target);
            }
        });
    }, { threshold: 0.1 });
    document.querySelectorAll('.exhibit').forEach((exhibit) => entrance.observe(exhibit));
}
