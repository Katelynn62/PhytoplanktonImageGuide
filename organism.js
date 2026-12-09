(async function () {
  const target = document.querySelector('#organism-profile');
  const id = new URLSearchParams(location.search).get('id');
  if (!id) { target.textContent = 'No organism was selected.'; return; }
  try {
    const response = await fetch('phytoplankton.json');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const database = await response.json();
    const organism = (database.organisms || []).find(item => item.id === id);
    if (!organism) { target.textContent = 'Organism not found.'; return; }
    document.title = `${organism.scientific_name} | Vermont Limnology`;
    target.replaceChildren();
    const heading = document.createElement('h1');
    heading.textContent = organism.scientific_name;
    target.append(heading);

    const details = organism.details || {};
    const pictures = details.images?.length ? details.images : organism.images || [];
    for (const photo of pictures) {
      const figure = document.createElement('figure');
      const img = document.createElement('img');
      img.src = photo.src;
      img.alt = photo.alt || organism.scientific_name;
      figure.append(img);
      const credit = photo.caption || photo.gallery_caption;
      if (credit) {
        const caption = document.createElement('figcaption');
        caption.textContent = credit;
        figure.append(caption);
      }
      target.append(figure);
    }

    function field(label, value) {
      if (value == null || value === '' || (Array.isArray(value) && !value.length)) return;
      const p = document.createElement('p');
      const strong = document.createElement('strong');
      strong.textContent = `${label}: `;
      p.append(strong, document.createTextNode(Array.isArray(value) ? value.join('; ') : String(value)));
      target.append(p);
    }
    field('Description', details.description);
    const taxonomy = details.taxonomy || {};
    for (const key of ['phylum', 'class', 'order', 'family', 'genus']) {
      field(key[0].toUpperCase() + key.slice(1), taxonomy[key]);
    }
    field('References', details.references);
    field('Functional groups', details.functional_groups);
    field('Vermont Lakes', details.vermont_lakes);
    if (!organism.details) field('Details', 'Additional information has not yet been added.');
  } catch (error) {
    console.error(error);
    target.textContent = 'Could not load organism data. Run the website through a local web server.';
  }
})();
