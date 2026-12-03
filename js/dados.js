// Cadastro inicial dos medicamentos.
const MEDICAMENTOS_INICIAIS = [
  {
    id: 1,
    nome: 'Dipirona 500 mg',
    principioAtivo: 'Dipirona monoidratada',
    tipo: 'Genérico',
    apresentacao: '20 comprimidos',
    preco: 12.9,
    estoque: 20,
    minimo: 8,
    validade: '12/2027',
    imagem: 'img/dipirona.jpg',
    informacaoGeral: 'Analgésico e antitérmico.',
    dispensacao: 'Venda livre — consultar a embalagem e orientação farmacêutica.',
    exigeReceita: false,
  },
  {
    id: 2,
    nome: 'Paracetamol 500 mg',
    principioAtivo: 'Paracetamol',
    tipo: 'Referência / genérico',
    apresentacao: '20 comprimidos',
    preco: 10.5,
    estoque: 14,
    minimo: 10,
    validade: '09/2027',
    imagem: 'img/paracetamol.jpg',
    informacaoGeral: 'Analgésico e antitérmico.',
    dispensacao: 'Venda livre — consultar a embalagem e orientação farmacêutica.',
    exigeReceita: false,
  },
  {
    id: 3,
    nome: 'Ibuprofeno 200 mg',
    principioAtivo: 'Ibuprofeno',
    tipo: 'Genérico',
    apresentacao: '20 comprimidos',
    preco: 16.9,
    estoque: 6,
    minimo: 8,
    validade: '04/2027',
    imagem: 'img/ibuprofeno.jpg',
    informacaoGeral: 'Medicamento anti-inflamatório.',
    dispensacao: 'Consultar a embalagem e orientação farmacêutica.',
    exigeReceita: false,
  },
  {
    id: 4,
    nome: 'Omeprazol 20 mg',
    principioAtivo: 'Omeprazol',
    tipo: 'Genérico',
    apresentacao: '30 cápsulas',
    preco: 19.5,
    estoque: 9,
    minimo: 10,
    validade: '07/2027',
    imagem: 'img/omeprazol.jpg',
    informacaoGeral: 'Medicamento utilizado para reduzir a acidez do estômago.',
    dispensacao: 'Exige prescrição médica — conferir receita antes da venda.',
    exigeReceita: true,
  },
  {
    id: 5,
    nome: 'Vitamina C 500 mg',
    principioAtivo: 'Ácido ascórbico',
    tipo: 'Suplemento',
    apresentacao: '30 comprimidos',
    preco: 14.0,
    estoque: 12,
    minimo: 8,
    validade: '11/2027',
    imagem: 'img/vitamina-c.jpg',
    informacaoGeral: 'Suplemento contendo ácido ascórbico.',
    dispensacao: 'Não se aplica; conferir a rotulagem.',
    exigeReceita: false,
  },
  {
    id: 6,
    nome: 'Ácido acetilsalicílico 500 mg',
    principioAtivo: 'Ácido acetilsalicílico',
    tipo: 'Referência / genérico',
    apresentacao: '20 comprimidos',
    preco: 8.9,
    estoque: 4,
    minimo: 6,
    validade: '08/2027',
    imagem: 'img/aas.jpg',
    informacaoGeral: 'Analgésico, antitérmico e anti-inflamatório.',
    dispensacao: 'Exige atenção/orientação — conferir se há recomendação médica.',
    exigeReceita: true,
  },
];

// Leitura e gravação dos dados no navegador.
function carregarMedicamentos() {
  const salvo = localStorage.getItem('farmabra_js_medicamentos');
  return salvo ? JSON.parse(salvo) : MEDICAMENTOS_INICIAIS.map((m) => ({ ...m }));
}

function salvarMedicamentos(lista) {
  localStorage.setItem('farmabra_js_medicamentos', JSON.stringify(lista));
}

function carregarCarrinho() {
  const salvo = localStorage.getItem('farmabra_js_carrinho');
  if (salvo) {
    return JSON.parse(salvo);
  }
  return [];
}

function salvarCarrinho(carrinho) {
  localStorage.setItem('farmabra_js_carrinho', JSON.stringify(carrinho));
}

function carregarVendasDia() {
  const salvo = localStorage.getItem('farmabra_js_vendas_dia');
  const data = localStorage.getItem('farmabra_js_data_venda');
  if (data !== new Date().toDateString()) return 0;
  return salvo ? Number(salvo) : 0;
}

function salvarVendasDia(valor) {
  localStorage.setItem('farmabra_js_vendas_dia', String(valor));
  localStorage.setItem('farmabra_js_data_venda', new Date().toDateString());
}

// Valida a quantidade antes de adicionar ao carrinho.
function adicionarAoCarrinho(id, quantidade) {
  const medicamentos = carregarMedicamentos();
  const carrinho = carregarCarrinho();
  const med = medicamentos.find((m) => m.id === id);
  const item = carrinho.find((i) => i.id === id);
  const atual = item ? item.quantidade : 0;

  if (!Number.isInteger(quantidade) || quantidade <= 0) {
    return 'Informe uma quantidade inteira maior que zero.';
  }
  if (!med || atual + quantidade > med.estoque) {
    return 'Quantidade indisponível. Saldo livre: ' + (med ? Math.max(0, med.estoque - atual) : 0) + '.';
  }
  if (item) {
    item.quantidade += quantidade;
  } else {
    carrinho.push({ id: id, quantidade: quantidade });
  }
  salvarCarrinho(carrinho);
  atualizarResumoCarrinho();
  return '';
}

// Atualiza os valores e o contador do carrinho.
function atualizarResumoCarrinho() {
  const medicamentos = carregarMedicamentos();
  const carrinho = carregarCarrinho();
  let quantidade = 0;
  let total = 0;
  for (let i = 0; i < carrinho.length; i++) {
    const med = medicamentos.find((m) => m.id === carrinho[i].id);
    if (med) {
      quantidade += carrinho[i].quantidade;
      total += med.preco * carrinho[i].quantidade;
    }
  }
  const link = document.getElementById('link-vendas');
  const resumo = document.getElementById('resumo-carrinho');
  if (link) link.textContent = 'Vendas (' + quantidade + ')';
  if (resumo) resumo.textContent = 'Carrinho: ' + quantidade + ' unidade(s) — ' + formatarMoeda(total);
}

function formatarMoeda(valor) {
  return valor.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

// Menu responsivo e tema salvo.
document.addEventListener('DOMContentLoaded', () => {
  atualizarResumoCarrinho();
  const btnTema = document.getElementById('btn-tema');
  const btnMenu = document.getElementById('btn-menu');
  const navPrincipal = document.getElementById('nav-principal');

  const temaSalvo = localStorage.getItem('farmabra_js_tema');
  if (temaSalvo === 'escuro') {
    document.body.classList.add('tema-escuro');
    if (btnTema) btnTema.textContent = 'Modo Claro';
  }

  if (btnTema) {
    btnTema.addEventListener('click', () => {
      const escuro = document.body.classList.toggle('tema-escuro');
      localStorage.setItem('farmabra_js_tema', escuro ? 'escuro' : 'claro');
      btnTema.textContent = escuro ? 'Modo Claro' : 'Modo Escuro';
    });
  }

  if (btnMenu && navPrincipal) {
    btnMenu.addEventListener('click', () => {
      const aberto = navPrincipal.classList.toggle('aberto');
      btnMenu.setAttribute('aria-expanded', String(aberto));
      btnMenu.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
      btnMenu.textContent = aberto ? 'Fechar ✕' : 'Menu ☰';
    });
  }
});

window.addEventListener('pageshow', (e) => {
  if (e.persisted) window.location.reload();
});
