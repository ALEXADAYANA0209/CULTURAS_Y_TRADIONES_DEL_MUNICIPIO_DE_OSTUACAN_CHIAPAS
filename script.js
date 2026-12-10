(() => {
  const toggle = document.getElementById('menu-toggle');
  const sidebar = document.getElementById('sidebar');
  const search = document.getElementById('site-search');
  const status = document.getElementById('search-status');
  const links = [...document.querySelectorAll('#toc a')];
  const sections = links.map(link => document.querySelector(link.getAttribute('href'))).filter(Boolean);

  toggle.addEventListener('click', () => {
    const open = sidebar.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });

  links.forEach(link => link.addEventListener('click', () => {
    sidebar.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  }));

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        links.forEach(link => link.classList.toggle('active', link.hash === `#${entry.target.id}`));
      }
    });
  }, { rootMargin: '-22% 0px -68% 0px' });
  sections.forEach(section => observer.observe(section));

  let marks = [];
  function clearMarks() {
    marks.forEach(mark => {
      const parent = mark.parentNode;
      if (parent) parent.replaceChild(document.createTextNode(mark.textContent), mark);
      if (parent) parent.normalize();
    });
    marks = [];
  }
  function runSearch() {
    clearMarks();
    const term = search.value.trim();
    if (!term) { status.textContent = 'Escribe una palabra para buscar.'; status.classList.add('show'); setTimeout(() => status.classList.remove('show'), 1800); return; }
    const walker = document.createTreeWalker(document.querySelector('.article'), NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue.trim() || node.parentElement.closest('script, style, mark, a')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'gi');
    let count = 0, first = null;
    nodes.forEach(node => {
      if (!regex.test(node.nodeValue)) { regex.lastIndex = 0; return; }
      regex.lastIndex = 0;
      const fragment = document.createDocumentFragment();
      let last = 0, match;
      while ((match = regex.exec(node.nodeValue))) {
        fragment.append(document.createTextNode(node.nodeValue.slice(last, match.index)));
        const mark = document.createElement('mark');
        mark.className = 'search-hit'; mark.textContent = match[0];
        fragment.append(mark); marks.push(mark); count++; if (!first) first = mark;
        last = match.index + match[0].length;
      }
      fragment.append(document.createTextNode(node.nodeValue.slice(last)));
      node.parentNode.replaceChild(fragment, node);
    });
    status.textContent = count ? `${count} coincidencia${count === 1 ? '' : 's'} encontrada${count === 1 ? '' : 's'}.` : 'No se encontraron coincidencias.';
    status.classList.add('show'); setTimeout(() => status.classList.remove('show'), 2300);
    if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  search.addEventListener('keydown', event => { if (event.key === 'Enter') runSearch(); });
  search.addEventListener('search', () => { if (!search.value) clearMarks(); });

  document.querySelectorAll('.photo-carousel').forEach(carousel => {
    const track = carousel.querySelector('.carousel-track');
    const previous = carousel.querySelector('.carousel-prev');
    const next = carousel.querySelector('.carousel-next');
    const step = () => {
      const slide = track.querySelector('.carousel-slide');
      return slide ? slide.getBoundingClientRect().width + 10 : track.clientWidth;
    };
    previous?.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
    next?.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
  });
})();
