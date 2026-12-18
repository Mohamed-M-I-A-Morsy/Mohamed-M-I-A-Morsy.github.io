'use strict';
const select = selector => document.querySelector(selector);
select('#year').textContent = new Date().getFullYear();

const menu = select('.menu-button');
if (menu) {
  const navigation = select('.navlinks');
  function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    navigation.classList.toggle('open', open);
  }
  menu.hidden = false;
  menu.closest('nav').classList.add('enhanced');
  menu.addEventListener('click', event => {
    const open = !navigation.classList.contains('open');
    setMenu(open);
    if (open && event.detail === 0) navigation.querySelector('a').focus();
  });
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && navigation.classList.contains('open')) {
      setMenu(false);
      menu.focus();
    }
  });
  document.addEventListener('focusin', event => {
    if (!navigation.contains(event.target) && event.target !== menu) setMenu(false);
  });

  const model = select('.model');
  const assemble = select('.assemble');
  assemble.hidden = false;
  assemble.addEventListener('click', () => {
    const closed = model.classList.toggle('is-assembled');
    assemble.querySelector('span').textContent = closed ? 'Explode view' : 'Assemble';
  });

  const layouts = select('.switch');
  layouts.hidden = false;
  const buttons = layouts.querySelectorAll('button');
  buttons.forEach((button, index) => {
    button.addEventListener('click', () => {
      select('.work-grid').classList.toggle('list', index === 1);
      buttons.forEach(option => option.setAttribute('aria-pressed',String(option === button)));
    });
  });

  const crest = select('.dal img');
  function fallback() {
    crest.hidden = true;
    crest.nextElementSibling.hidden = false;
  }
  crest.addEventListener('error', fallback);
  if (crest.complete && !crest.naturalWidth) fallback();
}

const video = select('.lead-media video');
if (video && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  video.play().catch(() => {}); // Native controls stay usable if playback is blocked.
}

const gallery = select('.viewer');
if (gallery && typeof gallery.showModal === 'function') {
  const links = [...document.querySelectorAll('a.enlarge')];
  const images = [...new Map(links.map(anchor => [anchor.href, anchor])).values()];
  const original = gallery.querySelector('a');
  const display = gallery.querySelector('img');
  const caption = gallery.querySelector('p');
  let position = 0;
  function show(n) {
    position = (n + images.length) % images.length;
    const anchor = images[position];
    const image = anchor.querySelector('img');
    display.alt = image.alt;
    display.src = original.href = anchor.href;
    const title = anchor.closest('figure').querySelector('figcaption :is(b,strong)');
    caption.textContent = (position + 1) + ' / ' + images.length + '  ·  ' + (title?.textContent || image.alt);
  }
  links.forEach(anchor => {
    const index = images.findIndex(item => item.href === anchor.href);
    anchor.setAttribute('aria-haspopup','dialog');
    anchor.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      show(index);
      gallery.showModal();
    });
  });
  gallery.querySelector('.dismiss').addEventListener('click', () => gallery.close());
  gallery.querySelector('.previous').addEventListener('click', () => show(position - 1));
  gallery.querySelector('.following').addEventListener('click', () => show(position + 1));
  gallery.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') show(position - 1);
    if (event.key === 'ArrowRight') show(position + 1);
  });
  gallery.addEventListener('click', event => {
    if (event.target === gallery) gallery.close();
  });
}
