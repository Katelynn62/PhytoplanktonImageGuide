// Build the gallery first, then initialize Isotope so its positions are correct.
(async function () {
  const grid = document.querySelector('.grid');
  try {
    const response = await fetch('phytoplankton.json');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const database = await response.json();
    const organisms = database.organisms || [];

    const fragment = document.createDocumentFragment();
    for (const organism of organisms) {
      for (const photo of organism.images || []) {
        const figure = document.createElement('figure');
        figure.className = ['item', ...(organism.taxa || []), ...(organism.morphology || [])].join(' ');
        const link = document.createElement('a');
        link.className = 'popup-link';
        link.href = `organism.html?id=${encodeURIComponent(organism.id)}`;
        const img = document.createElement('img');
        img.src = photo.src;
        img.alt = photo.alt && photo.alt !== 'No Image' ? photo.alt : organism.scientific_name;
        img.loading = 'lazy';
        const caption = document.createElement('figcaption');
        caption.textContent = photo.gallery_caption || organism.scientific_name;
        link.append(img, caption);
        figure.append(link);
        fragment.append(figure);
      }
    }
    grid.append(fragment);

    let searchText = '';
    const selected = { taxa: '', morphology: '' };
    const $grid = $('.grid').isotope({
      itemSelector: '.item',
      layoutMode: 'fitRows',
      filter: function () {
        const $item = $(this);
        const matchesSearch = this.textContent.toLowerCase().includes(searchText);
        const matchesTaxa = !selected.taxa || $item.is(selected.taxa);
        const matchesMorphology = !selected.morphology || $item.is(selected.morphology);
        return matchesSearch && matchesTaxa && matchesMorphology;
      }
    });

    // Image loading can change dimensions; recalculate the layout.
    grid.querySelectorAll('img').forEach(img => {
      img.addEventListener('load', () => $grid.isotope('layout'));
      img.addEventListener('error', () => $grid.isotope('layout'));
    });

    document.querySelectorAll('.filters .button-group').forEach(group => {
      group.addEventListener('click', event => {
        const button = event.target.closest('button[data-filter]');
        if (!button) return;
        group.querySelectorAll('button').forEach(b => b.classList.remove('is-checked'));
        button.classList.add('is-checked');
        selected[group.dataset.filterGroup] = button.dataset.filter;
        $grid.isotope();
      });
    });

    let searchDelay;
    document.querySelector('.quicksearch').addEventListener('input', event => {
      clearTimeout(searchDelay);
      searchDelay = setTimeout(() => {
        searchText = event.target.value.trim().toLowerCase();
        $grid.isotope();
      }, 100);
    });

    grid.addEventListener('click', event => {
      const link = event.target.closest('a.popup-link');
      if (!link) return;
      event.preventDefault();
      window.open(link.href, 'phytoplanktonPopup',
        'width=800,height=600,toolbar=no,menubar=no,scrollbars=yes,resizable=yes');
    });
  } catch (error) {
    console.error('Could not load phytoplankton data:', error);
    grid.textContent = 'Could not load phytoplankton.json. Run the website through a local web server.';
  }
})();
