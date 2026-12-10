// Preenche o site com o conteúdo de /api/conteudo.

// --- Animação de entrada (fade in com stagger) ---
const observer = new IntersectionObserver(
  (entradas) => {
    entradas.forEach((entrada) => {
      if (entrada.isIntersecting) {
        entrada.target.classList.add('is-visible');
        observer.unobserve(entrada.target);
      }
    });
  },
  { threshold: 0.15, rootMargin: '0px 0px -8% 0px' }
);

function ativarAnimacoes() {
  // Divide títulos em palavras (só quando ainda não foram divididos)
  document.querySelectorAll('[data-split]').forEach((el) => {
    if (el.children.length || !el.textContent.trim()) return;
    const texto = el.textContent.trim();
    el.setAttribute('aria-label', texto);
    el.textContent = '';
    texto.split(/\s+/).forEach((palavra, i, lista) => {
      const span = document.createElement('span');
      span.className = 'word';
      span.setAttribute('aria-hidden', 'true');
      span.style.setProperty('--delay', `${i * 0.06}s`);
      span.textContent = palavra;
      el.appendChild(span);
      if (i < lista.length - 1) el.appendChild(document.createTextNode(' '));
    });
  });

  document.querySelectorAll('[data-reveal]:not(.is-visible)').forEach((el) => observer.observe(el));
}

// --- Utilidades ---
const formatarPreco = (valor) => 'R$ ' + Number(valor).toFixed(2).replace('.', ',');

function preencher(id, texto) {
  document.getElementById(id).textContent = texto ?? '';
}

function criar(tag, classe, texto) {
  const el = document.createElement(tag);
  if (classe) el.className = classe;
  if (texto !== undefined) el.textContent = texto;
  return el;
}

// --- Seções ---
function preencherHero(h) {
  preencher('hero-eyebrow', h.eyebrow);
  preencher('hero-titulo', h.titulo);
  preencher('hero-destaque', h.destaque);
  preencher('hero-texto', h.texto);
  preencher('hero-btn1', h.botaoPrimario);
  preencher('hero-btn2', h.botaoSecundario);
  document.getElementById('hero-img').src = h.imagem;

  const selos = document.getElementById('hero-selos');
  selos.innerHTML = '';
  h.selos.forEach((texto) => selos.appendChild(criar('li', '', texto)));
}

function cardProduto(item, indice) {
  const card = criar('article', 'card');
  card.setAttribute('data-reveal', '');
  card.style.setProperty('--delay', `${indice * 0.08}s`);

  const figura = criar('div', 'card-img');
  const img = document.createElement('img');
  img.src = item.imagem;
  img.alt = item.nome;
  figura.appendChild(img);
  if (item.selo) figura.appendChild(criar('span', 'selo-card', item.selo));

  const rodape = criar('div', 'card-rodape');
  rodape.append(criar('span', 'preco', formatarPreco(item.preco)));
  rodape.append(criar('button', 'btn-add', 'Adicionar +'));

  card.append(figura, criar('h3', '', item.nome), criar('p', '', item.descricao), rodape);
  return card;
}

let filtroAtual = 'Todos';

function renderGrade(dados) {
  const grade = document.getElementById('grade');
  grade.innerHTML = '';
  const itens = dados.cardapio.filter(
    (item) => item.ativo && (filtroAtual === 'Todos' || item.categoria === filtroAtual)
  );
  itens.forEach((item, i) => grade.appendChild(cardProduto(item, i)));
  ativarAnimacoes();
}

function renderFiltros(dados) {
  const box = document.getElementById('filtros');
  box.innerHTML = '';
  ['Todos', ...dados.categorias].forEach((nome) => {
    const botao = criar('button', 'filtro' + (nome === filtroAtual ? ' ativo' : ''), nome);
    botao.addEventListener('click', () => {
      filtroAtual = nome;
      renderFiltros(dados);
      renderGrade(dados);
    });
    box.appendChild(botao);
  });
}

function preencherFestas(f) {
  preencher('festas-titulo', f.titulo);
  preencher('festas-texto', f.texto);
  const blocos = document.getElementById('festas-blocos');
  blocos.innerHTML = '';
  f.blocos.forEach((bloco, i) => {
    const div = criar('div', 'bloco');
    div.setAttribute('data-reveal', '');
    div.style.setProperty('--delay', `${i * 0.1}s`);
    div.append(criar('h3', '', bloco.titulo), criar('p', '', bloco.texto));
    blocos.appendChild(div);
  });
}

function preencherEntrega(info) {
  const colunas = document.getElementById('entrega-colunas');
  colunas.innerHTML = '';
  const itens = [
    {
      titulo: 'Entrega',
      linhas: [`Taxa de ${formatarPreco(info.taxaEntrega)}`, `Entregamos em até ${info.distanciaMaxKm} km do ateliê.`],
    },
    {
      titulo: 'Retirada',
      linhas: ['Retirada no ateliê, sem taxa.', info.endereco],
    },
    {
      titulo: 'Pagamento',
      linhas: [info.pagamento],
    },
  ];
  itens.forEach((item, i) => {
    const col = criar('div', 'coluna');
    col.setAttribute('data-reveal', '');
    col.style.setProperty('--delay', `${i * 0.1}s`);
    col.appendChild(criar('h3', '', item.titulo));
    item.linhas.forEach((linha) => col.appendChild(criar('p', '', linha)));
    colunas.appendChild(col);
  });

  preencher('rodape-slogan', info.slogan);
  preencher('rodape-horario', info.horario);
  preencher('rodape-endereco', info.endereco);
}

// --- Início ---
async function iniciar() {
  const resposta = await fetch('/api/conteudo');
  const dados = await resposta.json();

  preencherHero(dados.hero);
  renderFiltros(dados);
  renderGrade(dados);
  preencherFestas(dados.festas);
  preencherEntrega(dados.info);
  ativarAnimacoes();
}

iniciar().catch((erro) => {
  console.error('Não foi possível carregar o conteúdo:', erro);
});
