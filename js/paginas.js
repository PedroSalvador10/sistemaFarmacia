document.addEventListener('DOMContentLoaded', () => {
  const pagina = document.body.dataset.pagina;

  if (pagina === 'home') iniciarHome();
  if (pagina === 'catalogo') iniciarCatalogo();
  if (pagina === 'medicamento') iniciarMedicamento();
  if (pagina === 'estoque') iniciarEstoque();
  if (pagina === 'vendas') iniciarVendas();
  if (pagina === 'dosagem') iniciarDosagem();
  if (pagina === 'receita') iniciarReceita();
  if (pagina === 'contato') iniciarContato();
});

// Resumo das vendas e do estoque.
function iniciarHome() {
  const medicamentos = carregarMedicamentos();
  const totalVendas = carregarVendasDia();
  const produtosBaixo = medicamentos.filter((m) => m.estoque < m.minimo);

  document.getElementById('resumo-vendas').textContent = formatarMoeda(totalVendas);
  document.getElementById('resumo-produtos').textContent = medicamentos.length;
  document.getElementById('resumo-baixo').textContent = produtosBaixo.length;

  const boxAviso = document.getElementById('aviso-estoque');
  if (produtosBaixo.length > 0) {
    const nomes = produtosBaixo.map((m) => m.nome).join(', ');
    boxAviso.className = 'aviso';
    boxAviso.innerHTML = `
      <strong>Atenção:</strong> ${nomes} abaixo do estoque mínimo cadastrado.
      <p><a class="botao" href="estoque.html">Consultar a tabela de estoque</a></p>
    `;
  } else {
    boxAviso.className = 'mensagem-sucesso';
    boxAviso.textContent = 'Todos os produtos estão com estoque normal.';
  }

  renderizarGraficoEstoque('grafico-estoque', medicamentos);
}

// Busca, filtro e adição ao carrinho.
function iniciarCatalogo() {
  const medicamentos = carregarMedicamentos();
  const grade = document.getElementById('grade-produtos');
  const campoBusca = document.getElementById('campo-busca');
  const filtroSituacao = document.getElementById('filtro-situacao');

  function renderizarLista() {
    const termo = campoBusca.value.toLowerCase().trim();
    const situacao = filtroSituacao.value;

    const filtrados = medicamentos.filter((med) => {
      const bateTexto =
        med.nome.toLowerCase().includes(termo) ||
        med.principioAtivo.toLowerCase().includes(termo) ||
        med.tipo.toLowerCase().includes(termo);

      const estaBaixo = med.estoque < med.minimo;
      const bateSituacao =
        situacao === 'todos' ||
        (situacao === 'baixo' && estaBaixo) ||
        (situacao === 'normal' && !estaBaixo);

      return bateTexto && bateSituacao;
    });

    if (filtrados.length === 0) {
      grade.innerHTML = '<p class="aviso">Nenhum produto encontrado para o filtro informado.</p>';
      return;
    }

    grade.innerHTML = filtrados
      .map((med) => {
        const estaBaixo = med.estoque < med.minimo;
        return `
          <article class="produto">
            <img src="${med.imagem}" alt="${med.nome}" loading="lazy">
            <h3>${med.nome}</h3>
            <p>${med.tipo}</p>
            <p><strong>Apresentação:</strong> ${med.apresentacao}</p>
            <p><strong>Preço:</strong> ${formatarMoeda(med.preco)}</p>
            <p><strong>Estoque:</strong> ${med.estoque} unidades</p>
            <span class="etiqueta ${estaBaixo ? 'baixo' : 'normal'}">
              ${med.estoque === 0 ? 'Indisponível' : (estaBaixo ? 'Estoque baixo' : 'Disponível')}
            </span>
            <label for="qtd-${med.id}">Quantidade</label>
            <input class="campo-quantidade" type="number" id="qtd-${med.id}" min="1" step="1" value="1">
            <div class="acoes-card">
              <a class="botao" href="medicamento.html?id=${med.id}">Ver ficha</a>
              <button type="button" class="botao-secundario btn-add-venda" data-id="${med.id}" ${med.estoque === 0 ? 'disabled' : ''}>
                Adicionar
              </button>
            </div>
            <p id="retorno-${med.id}" aria-live="polite"></p>
          </article>
        `;
      })
      .join('');

    grade.querySelectorAll('.btn-add-venda').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.id);
        const quantidade = Number(document.getElementById('qtd-' + id).value);
        const retorno = document.getElementById('retorno-' + id);
        const erro = adicionarAoCarrinho(id, quantidade);
        retorno.className = erro ? 'baixo' : 'normal';
        retorno.textContent = erro || 'Produto adicionado ao carrinho.';
      });
    });
  }

  campoBusca.addEventListener('input', renderizarLista);
  filtroSituacao.addEventListener('change', renderizarLista);
  renderizarLista();
}

// Ficha do produto selecionado.
function iniciarMedicamento() {
  const medicamentos = carregarMedicamentos();
  const params = new URLSearchParams(window.location.search);
  const id = Number(params.get('id'));
  const med = medicamentos.find((m) => m.id === id);
  const container = document.getElementById('ficha-dinamica');
  if (!med) {
    container.innerHTML = '<h3>Medicamento não encontrado</h3><a href="catalogo.html">Voltar ao catálogo</a>';
    return;
  }
  const estaBaixo = med.estoque < med.minimo;
  container.innerHTML = `
    <h3>${med.nome}</h3>
    <div class="ficha-conteudo">
      <img src="${med.imagem}" alt="${med.nome}">
      <div>
        <p><strong>Princípio ativo:</strong> ${med.principioAtivo}</p>
        <p><strong>Tipo:</strong> ${med.tipo}</p>
        <p><strong>Apresentação:</strong> ${med.apresentacao}</p>
        <p><strong>Preço:</strong> ${formatarMoeda(med.preco)}</p>
        <p>
          <strong>Quantidade em estoque:</strong> ${med.estoque} unidades
          <span class="etiqueta ${estaBaixo ? 'baixo' : 'normal'}">
            ${estaBaixo ? 'Baixo' : 'Normal'}
          </span>
        </p>
        <p><strong>Validade:</strong> ${med.validade}</p>
        <p><strong>Informação geral:</strong> ${med.informacaoGeral}</p>
        <p><strong>Dispensação:</strong> ${med.dispensacao}</p>
        <label for="qtd-ficha">Quantidade</label>
        <input class="campo-quantidade" type="number" id="qtd-ficha" min="1" step="1" value="1">
        <div class="acoes-card">
          <button type="button" id="btn-ficha-venda" ${med.estoque === 0 ? 'disabled' : ''}>Adicionar ao carrinho</button>
          <a class="botao botao-secundario" href="catalogo.html">Voltar ao catálogo</a>
        </div>
        <p id="retorno-ficha" aria-live="polite"></p>
      </div>
    </div>
  `;

  document.getElementById('btn-ficha-venda').addEventListener('click', () => {
    const quantidade = Number(document.getElementById('qtd-ficha').value);
    const retorno = document.getElementById('retorno-ficha');
    const erro = adicionarAoCarrinho(med.id, quantidade);
    retorno.className = erro ? 'baixo' : 'normal';
    retorno.textContent = erro || 'Produto adicionado ao carrinho.';
  });
}

// Entrada e saída de produtos.
function iniciarEstoque() {
  let medicamentos = carregarMedicamentos();
  const tbody = document.getElementById('tabela-estoque-corpo');
  const selectProduto = document.getElementById('produto');
  const selectMovimento = document.getElementById('movimento');
  const inputQtd = document.getElementById('quantidade');
  const form = document.getElementById('form-estoque');
  const feedback = document.getElementById('feedback-estoque');

  function atualizarTela() {
    tbody.innerHTML = medicamentos
      .map((med) => {
        const estaBaixo = med.estoque < med.minimo;
        return `
          <tr>
            <th scope="row">${med.nome}</th>
            <td>${med.estoque}</td>
            <td>${med.minimo}</td>
            <td>${med.validade}</td>
            <td class="${estaBaixo ? 'baixo' : 'normal'}">
              ${estaBaixo ? 'Baixo' : 'Normal'}
            </td>
          </tr>
        `;
      })
      .join('');

    const selecionadoAtual = selectProduto.value;
    selectProduto.innerHTML = medicamentos
      .map((med) => `<option value="${med.id}">${med.nome} (Saldo: ${med.estoque})</option>`)
      .join('');
    if (selecionadoAtual) selectProduto.value = selecionadoAtual;

    let total = 0;
    for (let i = 0; i < medicamentos.length; i++) total += medicamentos[i].estoque;
    document.getElementById('total-estoque').textContent = 'Total de unidades em estoque: ' + total;
    document.getElementById('ultima-movimentacao').textContent = localStorage.getItem('farmabra_js_movimento') || 'Nenhuma movimentação registrada.';
    renderizarGraficoEstoque('grafico-estoque', medicamentos);
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = Number(selectProduto.value);
    const tipo = selectMovimento.value;
    const qtd = Number(inputQtd.value);

    if (!qtd || qtd <= 0 || !Number.isInteger(qtd)) {
      feedback.className = 'mensagem-erro';
      feedback.textContent = 'Informe uma quantidade inteira maior que zero.';
      return;
    }

    medicamentos = carregarMedicamentos();
    const med = medicamentos.find((m) => m.id === id);
    if (!med) {
      feedback.className = 'mensagem-erro';
      feedback.textContent = 'Selecione um produto válido.';
      return;
    }
    if (tipo === 'saida' && qtd > med.estoque) {
      feedback.className = 'mensagem-erro';
      feedback.textContent = `Saída bloqueada: saldo atual de ${med.nome} é de apenas ${med.estoque} unidades.`;
      return;
    }

    med.estoque = tipo === 'entrada' ? med.estoque + qtd : med.estoque - qtd;
    salvarMedicamentos(medicamentos);

    feedback.className = 'mensagem-sucesso';
    feedback.textContent = `${tipo === 'entrada' ? 'Entrada' : 'Saída'} de ${qtd} un. registrada para ${med.nome}. Novo saldo: ${med.estoque}.`;
    localStorage.setItem('farmabra_js_movimento', 'Última movimentação: ' + feedback.textContent);
    inputQtd.value = '';
    atualizarTela();
  });

  atualizarTela();
}

// Carrinho, fechamento e comprovante.
function iniciarVendas() {
  let medicamentos = carregarMedicamentos();
  let carrinho = carregarCarrinho();

  const selectProduto = document.getElementById('produto-venda');
  const formAdicionar = document.getElementById('form-adicionar-venda');
  const listaItens = document.getElementById('lista-itens-venda');
  const avisoReceita = document.getElementById('aviso-receita-venda');
  const totalEl = document.getElementById('total-venda-valor');
  const formFechar = document.getElementById('form-fechar-venda');
  const erroEl = document.getElementById('erro-venda');
  const comprovanteEl = document.getElementById('comprovante-venda');
  const feedbackAdicionar = document.getElementById('feedback-adicionar');
  const btnEsvaziar = document.getElementById('btn-esvaziar');

  function mostrarComprovante() {
    const salvo = localStorage.getItem('farmabra_js_comprovante');
    if (!salvo) return;
    comprovanteEl.hidden = false;
    comprovanteEl.innerHTML = salvo + '<button type="button" class="no-print" id="btn-imprimir-venda">Imprimir comprovante</button>';
    document.getElementById('btn-imprimir-venda').addEventListener('click', () => window.print());
  }

  function popularSelect() {
    selectProduto.innerHTML = medicamentos
      .map(
        (m) => `<option value="${m.id}">${m.nome} — ${formatarMoeda(m.preco)} (Estoque: ${m.estoque})</option>`
      )
      .join('');
  }

  function atualizarCarrinho() {
    const detalhados = carrinho
      .map((item) => {
        const med = medicamentos.find((m) => m.id === item.id);
        return med ? { ...med, quantidade: item.quantidade } : null;
      })
      .filter(Boolean);

    if (detalhados.length === 0) {
      listaItens.innerHTML = '<p class="nota">Nenhum produto no carrinho no momento.</p>';
    } else {
      listaItens.innerHTML = detalhados
        .map(
          (item) => `
          <div class="linha-venda">
            <span><strong>${item.nome}</strong>${item.exigeReceita ? ' (Exige receita)' : ''}</span>
            <div class="controle-quantidade no-print">
              <button type="button" class="botao-secundario btn-diminuir" data-id="${item.id}" aria-label="Diminuir ${item.nome}">−</button>
              <span>${item.quantidade} un.</span>
              <button type="button" class="botao-secundario btn-aumentar" data-id="${item.id}" aria-label="Aumentar ${item.nome}" ${item.quantidade >= item.estoque ? 'disabled' : ''}>+</button>
            </div>
            <strong>${formatarMoeda(item.preco * item.quantidade)}</strong>
            <button type="button" class="botao-perigo btn-remover" data-id="${item.id}">Remover</button>
          </div>
        `
        )
        .join('');

      listaItens.querySelectorAll('.btn-remover').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = Number(btn.dataset.id);
          carrinho = carrinho.filter((i) => i.id !== id);
          salvarCarrinho(carrinho);
          atualizarCarrinho();
        });
      });
    }

    listaItens.querySelectorAll('.btn-aumentar').forEach((btn) => {
      btn.addEventListener('click', () => {
        const erro = adicionarAoCarrinho(Number(btn.dataset.id), 1);
        feedbackAdicionar.className = erro ? 'mensagem-erro' : '';
        feedbackAdicionar.textContent = erro;
        carrinho = carregarCarrinho();
        atualizarCarrinho();
      });
    });
    listaItens.querySelectorAll('.btn-diminuir').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.id);
        const item = carrinho.find((i) => i.id === id);
        if (item.quantidade > 1) item.quantidade--;
        else carrinho = carrinho.filter((i) => i.id !== id);
        salvarCarrinho(carrinho);
        atualizarCarrinho();
      });
    });
    btnEsvaziar.disabled = detalhados.length === 0;
    atualizarResumoCarrinho();
    const total = detalhados.reduce((acc, i) => acc + i.preco * i.quantidade, 0);
    totalEl.textContent = formatarMoeda(total);

    const precisaReceita = detalhados.some((i) => i.exigeReceita);
    avisoReceita.hidden = !precisaReceita;
  }

  formAdicionar.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = Number(selectProduto.value);
    const quantidade = Number(document.getElementById('qtd-venda').value);
    const erro = adicionarAoCarrinho(id, quantidade);
    feedbackAdicionar.className = erro ? 'mensagem-erro' : 'mensagem-sucesso';
    feedbackAdicionar.textContent = erro || 'Produto adicionado ao carrinho.';
    carrinho = carregarCarrinho();
    erroEl.textContent = '';
    erroEl.className = '';
    atualizarCarrinho();
  });

  btnEsvaziar.addEventListener('click', () => {
    carrinho = [];
    salvarCarrinho(carrinho);
    feedbackAdicionar.textContent = '';
    feedbackAdicionar.className = '';
    erroEl.textContent = '';
    erroEl.className = '';
    atualizarCarrinho();
  });

  formFechar.addEventListener('submit', (e) => {
    e.preventDefault();
    erroEl.textContent = '';
    erroEl.className = '';
    medicamentos = carregarMedicamentos();
    carrinho = carregarCarrinho();

    const detalhados = carrinho
      .map((item) => {
        const med = medicamentos.find((m) => m.id === item.id);
        return med ? { ...med, quantidade: item.quantidade } : null;
      })
      .filter(Boolean);

    if (detalhados.length === 0) {
      erroEl.className = 'mensagem-erro';
      erroEl.textContent = 'Adicione ao menos um produto antes de finalizar a venda.';
      return;
    }

    const pagamento = document.getElementById('pagamento').value;
    const conferencia = document.getElementById('conferencia').value;
    const precisaReceita = detalhados.some((i) => i.exigeReceita);

    if (precisaReceita && conferencia !== 'Receita conferida') {
      erroEl.className = 'mensagem-erro';
      erroEl.textContent = 'Há medicamentos que exigem receita. Marque "Receita conferida" para concluir.';
      return;
    }

    for (const item of detalhados) {
      if (item.quantidade > item.estoque) {
        erroEl.className = 'mensagem-erro';
        erroEl.textContent = `Estoque insuficiente para ${item.nome} (disponível: ${item.estoque}).`;
        return;
      }
    }

    detalhados.forEach((item) => {
      const med = medicamentos.find((m) => m.id === item.id);
      if (med) med.estoque -= item.quantidade;
    });
    // Desconta o estoque e registra o valor da venda.
    salvarMedicamentos(medicamentos);

    const total = detalhados.reduce((acc, i) => acc + i.preco * i.quantidade, 0);
    salvarVendasDia(carregarVendasDia() + total);
    localStorage.setItem('farmabra_js_movimento', 'Última movimentação: baixa de estoque por venda simulada.');

    const comprovante = `
      <h3>Comprovante de Venda (Fictício) — FARMABRÁ</h3>
      <p><strong>Data/Hora:</strong> ${new Date().toLocaleString('pt-BR')}</p>
      <p><strong>Forma de pagamento:</strong> ${pagamento}</p>
      <p><strong>Receita:</strong> ${conferencia}</p>
      <ul>
        ${detalhados
          .map((i) => `<li>${i.nome} — ${i.quantidade}x (${formatarMoeda(i.preco * i.quantidade)})</li>`)
          .join('')}
      </ul>
      <p class="total-venda"><strong>Total pago:</strong> ${formatarMoeda(total)}</p>
      <p class="nota">Documento fictício gerado apenas para fins didáticos.</p>
    `;

    localStorage.setItem('farmabra_js_comprovante', comprovante);
    mostrarComprovante();
    carrinho = [];
    salvarCarrinho(carrinho);
    feedbackAdicionar.textContent = '';
    feedbackAdicionar.className = '';
    formFechar.reset();
    popularSelect();
    atualizarCarrinho();
  });

  popularSelect();
  atualizarCarrinho();
  mostrarComprovante();
}

// Cálculo didático da dose informada.
function iniciarDosagem() {
  const form = document.getElementById('form-dosagem');
  const erroEl = document.getElementById('erro-dosagem');
  const resultadoEl = document.getElementById('resultado-dosagem');
  form.addEventListener('reset', () => {
    erroEl.textContent = '';
    erroEl.className = '';
    resultadoEl.hidden = true;
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    erroEl.textContent = '';
    erroEl.className = '';

    const dose = Number(document.getElementById('dose').value);
    const peso = Number(document.getElementById('peso').value);
    const freq = Number(document.getElementById('frequencia').value);

    if (!Number.isFinite(dose * peso) || dose <= 0 || peso <= 0 || !Number.isInteger(freq) || freq <= 0 || freq > 4) {
      erroEl.className = 'mensagem-erro';
      erroEl.textContent = 'Informe dose e peso maiores que zero e uma frequência de 1 a 4 vezes ao dia.';
      resultadoEl.hidden = true;
      return;
    }

    const doseDiaria = (dose * peso).toFixed(1);
    const doseTomada = ((dose * peso) / freq).toFixed(1);
    const intervalo = (24 / freq).toFixed(1).replace('.0', '');

    resultadoEl.hidden = false;
    resultadoEl.innerHTML = `
      <h3>Resultado da Simulação</h3>
      <p><strong>Resultado diário da simulação:</strong> ${doseDiaria} mg/dia</p>
      <p><strong>Dose por tomada (${freq}x ao dia):</strong> ${doseTomada} mg (intervalo matemático: ${intervalo} h)</p>
      <p class="aviso">Cálculo meramente ilustrativo e didático. Não substitui orientação profissional.</p>
    `;
  });
}

// Validação e impressão do modelo didático.
function iniciarReceita() {
  const form = document.getElementById('form-receita');
  const erroEl = document.getElementById('erro-receita');
  const receitaEl = document.getElementById('receita-gerada');
  form.addEventListener('reset', () => {
    erroEl.textContent = '';
    erroEl.className = '';
    receitaEl.hidden = true;
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    erroEl.textContent = '';
    erroEl.className = '';

    const paciente = document.getElementById('paciente').value.trim();
    const medico = document.getElementById('medico').value.trim();
    const crm = document.getElementById('crm').value.trim();
    const medicamento = document.getElementById('medicamento').value.trim();
    const dosagem = document.getElementById('dosagem').value.trim() || 'Não informada';
    const posologia = document.getElementById('posologia').value.trim() || 'Não informada';

    if (!paciente || !medico || !crm || !medicamento) {
      erroEl.className = 'mensagem-erro';
      erroEl.textContent = 'Preencha todos os campos obrigatórios: Paciente, Médico, CRM e Medicamento.';
      receitaEl.hidden = true;
      return;
    }

    receitaEl.hidden = false;
    receitaEl.innerHTML = `
      <h3>Receita Médica (Modelo Didático) — FARMABRÁ</h3>
      <p><strong>Data:</strong> ${new Date().toLocaleDateString('pt-BR')}</p>
      <p><strong>Paciente:</strong> <span id="prev-paciente"></span></p>
      <p><strong>Médico:</strong> <span id="prev-medico"></span> (<span id="prev-crm"></span>)</p>
      <hr>
      <p><strong>Medicamento:</strong> <span id="prev-medicamento"></span></p>
      <p><strong>Dosagem:</strong> <span id="prev-dosagem"></span></p>
      <p><strong>Posologia:</strong> <span id="prev-posologia"></span></p>
      <p class="nota">Documento fictício gerado para fins acadêmicos.</p>
      <button type="button" class="no-print" id="btn-imprimir-receita">Imprimir receita</button>
    `;

    document.getElementById('prev-paciente').textContent = paciente;
    document.getElementById('prev-medico').textContent = medico;
    document.getElementById('prev-crm').textContent = crm;
    document.getElementById('prev-medicamento').textContent = medicamento;
    document.getElementById('prev-dosagem').textContent = dosagem;
    document.getElementById('prev-posologia').textContent = posologia;
    document.getElementById('btn-imprimir-receita').addEventListener('click', () => {
      window.print();
    });
  });
}

// Validação do contato e contador de caracteres.
function iniciarContato() {
  const form = document.getElementById('form-contato');
  const feedback = document.getElementById('feedback-contato');
  const campoMensagem = document.getElementById('mensagem');
  const contador = document.getElementById('contador');
  campoMensagem.addEventListener('input', () => {
    const restante = 300 - campoMensagem.value.length;
    contador.textContent = 'Restam ' + restante + ' caracteres.';
    contador.className = restante < 10 ? 'nota baixo' : 'nota';
  });
  form.addEventListener('reset', () => {
    contador.textContent = 'Restam 300 caracteres.';
    contador.className = 'nota';
    feedback.textContent = '';
    feedback.className = '';
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const nome = document.getElementById('nome').value.trim();
    const email = document.getElementById('email').value.trim();
    const mensagem = document.getElementById('mensagem').value.trim();

    if (!nome || !email || !mensagem) {
      feedback.className = 'mensagem-erro';
      feedback.textContent = 'Preencha nome, e-mail e mensagem antes de enviar.';
      return;
    }

    if (!email.includes('@') || !document.getElementById('email').checkValidity()) {
      feedback.className = 'mensagem-erro';
      feedback.textContent = 'Informe um endereço de e-mail válido.';
      return;
    }

    feedback.className = 'mensagem-sucesso';
    feedback.textContent = `Mensagem conferida, ${nome}. Nenhum envio real foi realizado.`;
  });
}
