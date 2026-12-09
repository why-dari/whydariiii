async function readData(file) {
  const response = await fetch(file);
  if (!response.ok) throw new Error(`Не удалось загрузить ${file}`);
  return response.json();
}

function makeLink(label, url) {
  const link = document.createElement('a');
  link.href = url;
  link.textContent = label;
  return link;
}

async function renderCatalog(status) {
  const products = await readData('catalog.json');
  const template = document.querySelector('#product-template');
  const categories = new Map(
    Array.from(document.querySelectorAll('[data-category]'), grid => [grid.dataset.category, grid])
  );

  for (const product of products) {
    const card = template.content.cloneNode(true);
    const photo = card.querySelector('img');
    photo.src = product.photo;
    photo.alt = product.name;
    card.querySelector('h3').textContent = product.name;
    card.querySelector('p').textContent = product.description;
    card.querySelector('strong').textContent = product.price;
    const link = card.querySelector('a');
    link.href = 'order.html?' + new URLSearchParams({ product: product.id });
    link.setAttribute('aria-label', 'Выбрать: ' + product.name);
    categories.get(product.category).append(card);
  }

  status.hidden = true;
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}

async function setupOrder(form) {
  const products = await readData('catalog.json');
  const select = form.elements.product;
  const requested = new URLSearchParams(location.search).get('product');

  for (const product of products) {
    select.add(new Option(product.name, product.name, false, product.id === requested));
  }

  form.querySelector('button').disabled = false;
  document.querySelector('#form-status').hidden = true;
  form.addEventListener('submit', () => {
    form.elements.customer_name.value = form.elements.customer_name.value.trim();
  });
}

function personCard(person) {
  const card = document.querySelector('#person-template').content.cloneNode(true);
  const photo = card.querySelector('img');
  photo.src = person.photo;
  photo.alt = person.name;
  card.querySelector('.person-role').textContent = person.role;
  card.querySelector('h3').textContent = person.name;
  const detail = card.querySelector('.person-detail');
  detail.hidden = !person.detail;
  detail.textContent = person.detail || '';
  const email = card.querySelector('.email');
  email.href = 'mailto:' + person.email;
  email.textContent = person.email;
  const links = card.querySelector('.person-links');
  for (const { label, url } of person.links) links.append(makeLink(label, url));
  return card;
}

async function renderProfile(status) {
  const { student, programme, staff } = await readData('profile.json');
  document.querySelector('#student-card').append(personCard(student));
  const programmeTitle = document.createElement('h3');
  programmeTitle.textContent = programme.name;
  const description = document.createElement('p');
  description.textContent = programme.description;
  document.querySelector('#programme-details').append(
    programmeTitle, description, makeLink('Официальная страница программы', programme.url)
  );
  document.querySelector('#staff-cards').append(...staff.map(personCard));
  status.hidden = true;
}

async function start() {
  const catalog = document.querySelector('#catalog-status');
  const order = document.querySelector('#order-form');
  const profile = document.querySelector('#profile-status');

  try {
    if (catalog) await renderCatalog(catalog);
    if (order) await setupOrder(order);
    if (profile) await renderProfile(profile);
  } catch (error) {
    console.error(error);
    const status = catalog || profile || document.querySelector('#form-status');
    if (status) {
      status.hidden = false;
      status.textContent = 'Не удалось загрузить данные. Обновите страницу. При локальном запуске откройте сайт через HTTP-сервер.';
    }
  }
}

start();
