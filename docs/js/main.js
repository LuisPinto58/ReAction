// Enables the scroll-reveal styles (the page still works without JS)
document.documentElement.classList.add('js');

// Mobile menu: the CSS shows the nav when the button is expanded
const menuButton = document.querySelector('body > header button');

menuButton.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!isOpen));
});

document.querySelectorAll('#menu a').forEach(link => {
  link.addEventListener('click', () => menuButton.setAttribute('aria-expanded', 'false'));
});

// Fade sections in as they scroll into view
const sections = document.querySelectorAll('main > section:not(.hero)');

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

sections.forEach(section => observer.observe(section));
