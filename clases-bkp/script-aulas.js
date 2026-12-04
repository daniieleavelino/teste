// --- LÓGICA DO MENU MOBILE ---
const toggleButton = document.querySelector('.menu-toggle');
const menu = document.querySelector('.menu');

if (toggleButton && menu) {
  toggleButton.addEventListener('click', () => {
    const isExpanded = toggleButton.getAttribute('aria-expanded') === 'true';
    toggleButton.setAttribute('aria-expanded', String(!isExpanded));
    menu.classList.toggle('is-open');
  });

  document.addEventListener('click', (event) => {
    const clickedInsideMenu = menu.contains(event.target);
    const clickedToggle = toggleButton.contains(event.target);

    if (!clickedInsideMenu && !clickedToggle) {
      menu.classList.remove('is-open');
      toggleButton.setAttribute('aria-expanded', 'false');
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      menu.classList.remove('is-open');
      toggleButton.setAttribute('aria-expanded', 'false');
    }
  });

  menu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      menu.classList.remove('is-open');
      toggleButton.setAttribute('aria-expanded', 'false');
    });
  });
}

// --- LÓGICA DO FORMULÁRIO (FORMSPREE) ---
const contactForm = document.querySelector('#contact-form');
const formFeedback = document.querySelector('#form-feedback');

if (contactForm && formFeedback) {
  contactForm.addEventListener('submit', async (event) => {
    event.preventDefault(); // Impede o redirecionamento da página

    const formData = new FormData(contactForm);

    // Feedback visual imediato (Status de carregamento)
    formFeedback.textContent = 'Enviando sua solicitação...';
    formFeedback.style.color = '#C8A04A'; // Cor Dourada da sua marca

    try {
      // Envia os dados para a URL que está no atributo 'action' do seu HTML
      const response = await fetch(contactForm.action, {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'application/json'
        }
      });

      if (response.ok) {
        // SUCESSO
        formFeedback.textContent = 'Enviado. Em breve a equipe LinQ entrará em contato.';
        formFeedback.style.color = '#1F4E5F'; // Azul Petróleo da sua marca
        contactForm.reset(); // Limpa os campos do formulário
      } else {
        // ERRO VINDO DO SERVIDOR
        const data = await response.json();
        if (Object.hasOwn(data, 'errors')) {
          formFeedback.textContent = data['errors'].map(error => error['message']).join(", ");
        } else {
          throw new Error();
        }
      }
    } catch (error) {
      // ERRO DE CONEXÃO OU GERAL
      formFeedback.textContent = 'Oops! Ocorreu um problema ao enviar. Tente novamente mais tarde.';
      formFeedback.style.color = '#B22222'; // Vermelho para erro
    }
  });
}

// --- ATUALIZAÇÃO DO ANO NO FOOTER ---
const yearSpan = document.querySelector('#year');
if (yearSpan) {
  yearSpan.textContent = new Date().getFullYear();
}

(() => {
  const moduleResources = {
    A1: {
      1: {
        activities: [{ label: 'Los artículos', href: 'a1-atividade1.html' }],
        materials: [{ label: 'Lista de Profesiones', href: 'documentos-linq-aulas/A1/Listade_Profesiones.pdf' }]
      },
      2: {
        activities: [{ label: '¿El o La?', href: 'a1-atividade2.html' }],
        materials: [{ label: 'Sustantivos Heterogenéricos', href: 'documentos-linq-aulas/A1/Sustantivos_Heterogenericos.pdf' }]
      }
    }
  };

  const moduleGrid = document.querySelector('.module-resource-grid[data-level]');
  if (moduleGrid) {
    const level = moduleGrid.dataset.level;
    const modules = Array.from({ length: 9 }, (_, index) => index + 1);

    for (const moduleNumber of modules) {
      const link = document.createElement('a');
      link.className = 'card module-resource-card';
      link.href = `material-modulo.html?nivel=${encodeURIComponent(level)}&modulo=${moduleNumber}`;
      link.setAttribute('aria-label', `Acceder a actividades y material complementario del módulo ${moduleNumber} del nivel ${level}`);

      const content = document.createElement('div');
      const title = document.createElement('h3');
      title.textContent = `Módulo ${moduleNumber}`;
      const description = document.createElement('p');
      description.textContent = 'Acceder a actividades y material complementario del módulo';
      content.append(title, description);

      const arrow = document.createElement('span');
      arrow.className = 'module-resource-arrow';
      arrow.setAttribute('aria-hidden', 'true');
      arrow.innerHTML = '<svg viewBox="0 0 32 24" focusable="false"><path d="M2 12h26M20 4l8 8-8 8"/></svg>';

      link.append(content, arrow);
      moduleGrid.append(link);
    }
  }

  const resourcePage = document.querySelector('[data-module-resource-page]');
  if (!resourcePage) return;

  const params = new URLSearchParams(window.location.search);
  const requestedLevel = params.get('nivel')?.toUpperCase();
  const moduleNumber = Number(params.get('modulo'));
  const validLevels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  const level = validLevels.includes(requestedLevel) ? requestedLevel : null;
  const isValidModule = Number.isInteger(moduleNumber) && moduleNumber >= 1 && moduleNumber <= 9;
  const title = document.querySelector('#page-title');
  const backLinks = document.querySelectorAll('[data-level-back-link]');
  const activities = document.querySelector('#module-activities');
  const materials = document.querySelector('#module-materials');
  const content = level && isValidModule ? moduleResources[level]?.[moduleNumber] : null;

  if (!level || !isValidModule) {
    title.textContent = 'Módulo no disponible';
    resourcePage.querySelector('.learning-heading .lead').textContent = 'No se encontró el módulo solicitado.';
    backLinks.forEach((link) => {
      link.href = 'inicio.html';
    });
    return;
  }

  document.title = `Módulo ${moduleNumber} | Nivel ${level} | Entorno de aprendizaje LinQ`;
  title.textContent = `Módulo ${moduleNumber} — Nivel ${level}`;
  backLinks.forEach((link) => {
    link.href = `${level.toLowerCase()}.html`;
    link.textContent = `Volver al nivel ${level}`;
  });

  const renderResourceList = (container, resources) => {
    const list = document.createElement('ol');
    list.className = 'resource-list';
    for (const resource of resources) {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = resource.href;
      if (resource.href.endsWith('.pdf')) {
        link.textContent = `${resource.label} - PDF`;
        link.target = '_blank';
        link.rel = 'noopener';
      } else {
        link.textContent = resource.label;
      }
      item.append(link);
      list.append(item);
    }
    container.append(list);
  };

  renderResourceList(activities, content?.activities ?? []);
  renderResourceList(materials, content?.materials ?? []);
})();

const cookieBanner = document.getElementById('cookie-banner');
const acceptBtn = document.getElementById('accept-cookies');
const rejectBtn = document.getElementById('reject-cookies');


//COOKIES
if (cookieBanner && acceptBtn && rejectBtn) {
    // Mostra o banner se o usuário ainda não aceitou
    if (!localStorage.getItem('cookies-aceitos')) {
        setTimeout(() => {
            cookieBanner.style.display = 'block';
        }, 2000);
    }

    acceptBtn.addEventListener('click', () => {
        localStorage.setItem('cookies-aceitos', 'true');
        cookieBanner.style.display = 'none';
    });

    rejectBtn.addEventListener('click', () => {
        cookieBanner.style.display = 'none';
    });
}