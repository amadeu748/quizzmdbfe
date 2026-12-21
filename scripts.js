let perguntas = [];
let indiceAtual = 0;
let pontuacao = 0;

// Busca as perguntas na API
async function carregarQuiz() {
  try {
    const resposta = await fetch("https://apiquizmongodb.vercel.app/api/perguntas");
    perguntas = await resposta.json();
    exibirPergunta();
  } catch (erro) {
    document.getElementById("pergunta").innerText = "Erro ao carregar API.";
    console.error(erro);
  }
}

function exibirPergunta() {
  if (indiceAtual >= perguntas.length) {
    function exibirTelaFinal() {
      document.getElementById("quiz-container").innerHTML = `
        <h2>Fim do Quiz!</h2>
        <p>Sua pontuação final: <strong>${pontuacao}</strong> de ${perguntas.length}</p>
        
        <div id="form-ranking">          
          <div class="campo">
            <input type="text" id="nome-jogador" placeholder="Digite seu nome" class="input-moderno" />
          </div>

          <button class="restart" onclick="salvarPontuacao()">Salvar no Ranking</button>
        </div>
        
        <h3>Top 10 Jogadores</h3>
        <ol id="lista-ranking">Carregando ranking...</ol>
        <button class="restart" onclick="location.reload()">Jogar Novamente</button>
      `;
      carregarRanking();
    }

    exibirTelaFinal();
  }

  const atual = perguntas[indiceAtual];
  document.getElementById("pergunta").innerText = atual.pergunta;

  const divOpcoes = document.getElementById("opcoes");
  divOpcoes.innerHTML = "";

  atual.opcoes.forEach((opcao, index) => {
    const botao = document.createElement("button");
    botao.className = "opcao";
    botao.innerText = opcao;
    botao.onclick = () => verificarResposta(index);
    divOpcoes.appendChild(botao);
  });
}

function verificarResposta(indiceEscolhido) {
  if (indiceEscolhido === perguntas[indiceAtual].correta) {
    pontuacao++;
    document.getElementById("placar").innerText = `Pontuação: ${pontuacao}`;
  }
  indiceAtual++;
  exibirPergunta();
}

// --- NOVAS FUNÇÕES DE RANKING ---

async function salvarPontuacao() {
  const inputNome = document.getElementById("nome-jogador");
  const nome = inputNome.value.trim();

  if (!nome) return alert("Por favor, digite seu nome.");

  try {
    await fetch("https://apiquizmongodb.vercel.app/api/ranking", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nome, pontuacao }),
    });

    // Remove o formulário após salvar e atualiza a lista
    document.getElementById("form-ranking").innerHTML =
      "<p>Pontuação salva com sucesso!</p>";
    carregarRanking();
  } catch (erro) {
    alert("Erro ao salvar pontuação.");
  }
}

async function carregarRanking() {
  try {
    const resposta = await fetch("https://apiquizmongodb.vercel.app/api/ranking");
    const ranking = await resposta.json();
    const lista = document.getElementById("lista-ranking");

    lista.innerHTML = ranking
      .map(
        (item) =>
          `<li><strong>${item.nome}</strong> — ${item.pontuacao} pts</li>`,
      )
      .join("");
  } catch (erro) {
    document.getElementById("lista-ranking").innerText =
      "Erro ao carregar ranking.";
  }
}

carregarQuiz();
