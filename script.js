const API_KEY = "7c5fbe5e51164636a6f76b22124fc78d"; // Cadastre-se no newsapi.org e coloque sua chave
const BASE_URL = "https://newsapi.org/v2/everything?q=";

const newsContainer = document.getElementById("news-container");
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const topicsContainer = document.getElementById("topics");

// Função para buscar notícias
async function fetchNews(query = "tecnologia") {
  newsContainer.innerHTML = "<p>Carregando notícias...</p>";

  try {
    const response = await fetch(`${BASE_URL}${query}&language=pt&apiKey=${API_KEY}`);
    const data = await response.json();

    if (data.articles.length === 0) {
      newsContainer.innerHTML = "<p>Nenhuma notícia encontrada.</p>";
      return;
    }

    newsContainer.innerHTML = data.articles.map(article => `
      <div class="news-card">
        <img src="${article.urlToImage || 'https://via.placeholder.com/400x200'}" alt="Imagem da notícia">
        <div class="news-content">
          <h2>${article.title}</h2>
          <p>${article.description || "Sem descrição disponível."}</p>
          <a href="${article.url}" target="_blank">Ler mais →</a>
        </div>
      </div>
    `).join("");

  } catch (error) {
    newsContainer.innerHTML = "<p>Erro ao carregar as notícias 😕</p>";
    console.error(error);
  }
}

// Buscar padrão ao carregar
fetchNews();

// Evento de busca
searchBtn.addEventListener("click", () => {
  const query = searchInput.value.trim();
  if (query) fetchNews(query);
});

// Enter no input ativa a busca
searchInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    const query = searchInput.value.trim();
    if (query) fetchNews(query);
  }
});

// Substitua o trecho que adicionava listeners a cada botão por este (delegação)
topicsContainer.addEventListener("click", (e) => {
  const btn = e.target.closest(".topic-btn");
  if (!btn) return;
  if (btn.id === "allTopicsBtn") {
    setActiveTopic(null);
    fetchAndRenderAllTopics();
    return;
  }
  const topic = btn.dataset.topic;
  setActiveTopic(topic);
  fetchAndRenderSingle(topic);
});

// Atualiza setActiveTopic para buscar botões dinamicamente
function setActiveTopic(topic) {
  const buttons = topicsContainer.querySelectorAll(".topic-btn");
  buttons.forEach(b => {
    if (b.dataset.topic === topic) b.classList.add("active");
    else b.classList.remove("active");
  });
  if (!topic) buttons.forEach(b => b.classList.remove("active"));
}

// Função para buscar e renderizar todos os tópicos
async function fetchAndRenderAllTopics() {
  const response = await fetch(`${BASE_URL}all&language=pt&apiKey=${API_KEY}`);
  const data = await response.json();

  if (data.articles.length === 0) {
    newsContainer.innerHTML = "<p>Nenhuma notícia encontrada.</p>";
    return;
  }

  newsContainer.innerHTML = data.articles.map(article => `
    <div class="news-card">
      <img src="${article.urlToImage || 'https://via.placeholder.com/400x200'}" alt="Imagem da notícia">
      <div class="news-content">
        <h2>${article.title}</h2>
        <p>${article.description || "Sem descrição disponível."}</p>
        <a href="${article.url}" target="_blank">Ler mais →</a>
      </div>
    </div>
  `).join("");

  // Atualiza o estado dos botões
  const buttons = topicsContainer.querySelectorAll(".topic-btn");
  buttons.forEach(b => {
    if (b.dataset.topic === "all") b.classList.add("active");
    else b.classList.remove("active");
  });
}

// Função para buscar e renderizar um único tópico
async function fetchAndRenderSingle(topic) {
  const response = await fetch(`${BASE_URL}${topic}&language=pt&apiKey=${API_KEY}`);
  const data = await response.json();

  if (data.articles.length === 0) {
    newsContainer.innerHTML = "<p>Nenhuma notícia encontrada.</p>";
    return;
  }

  newsContainer.innerHTML = data.articles.map(article => `
    <div class="news-card">
      <img src="${article.urlToImage || 'https://via.placeholder.com/400x200'}" alt="Imagem da notícia">
      <div class="news-content">
        <h2>${article.title}</h2>
        <p>${article.description || "Sem descrição disponível."}</p>
        <a href="${article.url}" target="_blank">Ler mais →</a>
      </div>
    </div>
  `).join("");

  // Atualiza o estado dos botões
  const buttons = topicsContainer.querySelectorAll(".topic-btn");
  buttons.forEach(b => {
    if (b.dataset.topic === topic) b.classList.add("active");
    else b.classList.remove("active");
  });
}

function updateDate() {
  const el = document.getElementById('current-date');
  if (!el) return;
  const now = new Date();
  const formatted = now.toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });
  el.textContent = formatted.charAt(0).toUpperCase() + formatted.slice(1);
  el.setAttribute('datetime', now.toISOString().slice(0,10));
}
updateDate();

// Render de cards (retorna HTML) — agora com botões de joinha/negativo e estado salvo
function storageKey(url){ return 'news_reaction_' + encodeURIComponent(url); }
function getStored(url){ 
  try { return JSON.parse(localStorage.getItem(storageKey(url))) || {likes:0,dislikes:0,choice:null}; }
  catch(e){ return {likes:0,dislikes:0,choice:null}; }
}
function saveStored(url,obj){ localStorage.setItem(storageKey(url), JSON.stringify(obj)); }

function renderCardsHTML(articles) {
  if (!articles || articles.length === 0) {
    return `<p>Nenhuma notícia encontrada.</p>`;
  }
  return articles.map(article => {
    const key = article.url || ('u_' + Math.random().toString(36).slice(2));
    const s = getStored(key);
    return `
      <div class="news-card" data-url="${key}">
        <img src="${article.urlToImage || 'https://via.placeholder.com/400x200'}" alt="Imagem da notícia">
        <div class="news-content">
          <h2>${article.title}</h2>
          <p>${article.description || "Sem descrição disponível."}</p>

          <div class="news-actions">
            <button class="reaction-btn like-btn ${s.choice==='like' ? 'active' : ''}" data-url="${key}" aria-pressed="${s.choice==='like'}">👍 <span class="reaction-count like-count">${s.likes}</span></button>

            <button class="reaction-btn dislike-btn ${s.choice==='dislike' ? 'active' : ''}" data-url="${key}" aria-pressed="${s.choice==='dislike'}">👎 <span class="reaction-count dislike-count">${s.dislikes}</span></button>

            <a href="${article.url}" target="_blank" class="read-link">Ler mais →</a>
          </div>
        </div>
      </div>
    `;
  }).join("");
}

// Delegação: tratar clique em joinha/negativo
newsContainer.addEventListener('click', (e) => {
  const btn = e.target.closest('.reaction-btn');
  if (!btn) return;
  const key = btn.dataset.url;
  const card = btn.closest('.news-card');
  const likeBtn = card.querySelector('.like-btn');
  const dislikeBtn = card.querySelector('.dislike-btn');
  const data = getStored(key);

  if (btn.classList.contains('like-btn')) {
    if (data.choice === 'like') {
      data.likes = Math.max(0, data.likes - 1);
      data.choice = null;
    } else {
      data.likes++;
      if (data.choice === 'dislike') data.dislikes = Math.max(0, data.dislikes - 1);
      data.choice = 'like';
    }
  } else {
    if (data.choice === 'dislike') {
      data.dislikes = Math.max(0, data.dislikes - 1);
      data.choice = null;
    } else {
      data.dislikes++;
      if (data.choice === 'like') data.likes = Math.max(0, data.likes - 1);
      data.choice = 'dislike';
    }
  }

  saveStored(key, data);

  likeBtn.classList.toggle('active', data.choice === 'like');
  dislikeBtn.classList.toggle('active', data.choice === 'dislike');
  likeBtn.setAttribute('aria-pressed', data.choice === 'like');
  dislikeBtn.setAttribute('aria-pressed', data.choice === 'dislike');

  card.querySelector('.like-count').textContent = data.likes;
  card.querySelector('.dislike-count').textContent = data.dislikes;
});

