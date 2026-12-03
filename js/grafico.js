let instanciaGrafico = null;

// Gráfico de estoque atual e mínimo com Chart.js.
function renderizarGraficoEstoque(canvasId, medicamentos) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  if (typeof Chart === 'undefined') {
    canvas.hidden = true;
    document.getElementById('grafico-aviso').hidden = false;
    return;
  }

  if (instanciaGrafico) {
    instanciaGrafico.destroy();
  }

  const nomes = medicamentos.map((m) => m.id === 6 ? 'AAS' : m.nome.split(' ')[0]);
  const quantidades = medicamentos.map((m) => m.estoque);
  const minimos = medicamentos.map((m) => m.minimo);

  const coresBarras = medicamentos.map((m) =>
    m.estoque < m.minimo ? 'rgba(161, 43, 43, 0.8)' : 'rgba(36, 114, 91, 0.85)'
  );

  instanciaGrafico = new Chart(canvas.getContext('2d'), {
    type: 'bar',
    data: {
      labels: nomes,
      datasets: [
        {
          label: 'Estoque atual',
          data: quantidades,
          backgroundColor: coresBarras,
          borderRadius: 4,
        },
        {
          label: 'Estoque mínimo',
          data: minimos,
          backgroundColor: 'rgba(199, 156, 86, 0.75)',
          borderRadius: 4,
        },
      ],
    },
    options: {
      responsive: true,
      plugins: {
        legend: { position: 'top' },
        title: {
          display: true,
          text: 'Estoque Atual vs. Estoque Mínimo',
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: { stepSize: 2 },
        },
      },
    },
  });
}
