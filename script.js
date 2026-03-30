// Estrutura de dados usando localStorage como simulação de CSV
class PokepuntosApp {
    constructor() {
        this.TIPOS_POKEMON = ['agua', 'fogo', 'planta'];
        this.EVOLUOES_POR_TIPO = {
            agua: { 1: 'Squirtle', 2: 'Wartortle', 3: 'Blastoise' },
            fogo: { 1: 'Charmander', 2: 'Charmeleon', 3: 'Charizard' },
            planta: { 1: 'Bulbasaur', 2: 'Ivysaur', 3: 'Venusaur' }
        };
        this.PONTOS_POR_EVOLUCAO = 100;
        this.atividadeAtual = null;
        
        this.inicializarApp();
    }

    inicializarApp() {
        this.carregarDados();
        this.configurarEventos();
        this.atualizarCodigoFormulario();
        this.atualizarUI();
    }

    // ========== DADOS ==========
    carregarDados() {
        if (!localStorage.getItem('alunos')) {
            localStorage.setItem('alunos', JSON.stringify([]));
        }
    }

    obterAlunos() {
        return JSON.parse(localStorage.getItem('alunos') || '[]');
    }

    salvarAlunos(alunos) {
        localStorage.setItem('alunos', JSON.stringify(alunos));
    }

    obterAtividadesAluno(codigoAluno) {
        const chave = `atividades_${codigoAluno}`;
        return JSON.parse(localStorage.getItem(chave) || '[]');
    }

    salvarAtividadesAluno(codigoAluno, atividades) {
        const chave = `atividades_${codigoAluno}`;
        localStorage.setItem(chave, JSON.stringify(atividades));
    }

    // ========== CRUD ALUNOS ==========
    obterProximoCodigo() {
        const alunos = this.obterAlunos();
        if (alunos.length === 0) {
            return 1;
        }
        // Encontrar o código máximo atual e adicionar 1
        const codigosNumericos = alunos.map(a => parseInt(a.codigo)).filter(c => !isNaN(c));
        return Math.max(...codigosNumericos) + 1;
    }

    cadastrarAluno(codigo, nome, tipoPokemon) {
        const alunos = this.obterAlunos();
        
        // Validar se código já existe
        if (alunos.some(a => a.codigo === codigo)) {
            alert('Erro: Aluno com este código já existe!');
            return false;
        }

        alunos.push({
            codigo,
            nome,
            tipo_pokemon: tipoPokemon
        });

        this.salvarAlunos(alunos);
        this.salvarAtividadesAluno(codigo, []);
        
        return true;
    }

    // ========== CRUD ATIVIDADES ==========
    adicionarAtividade(codigoAluno, nomeAtividade, pontuacaoMaxima, pontosAdquiridos) {
        const atividades = this.obterAtividadesAluno(codigoAluno);
        
        atividades.push({
            nome: nomeAtividade,
            pontuacao_maxima: parseInt(pontuacaoMaxima),
            pontos_adquiridos: parseInt(pontosAdquiridos)
        });

        this.salvarAtividadesAluno(codigoAluno, atividades);
        return true;
    }

    // ========== CÁLCULOS ==========
    obterPontosTotal(codigoAluno) {
        const atividades = this.obterAtividadesAluno(codigoAluno);
        return atividades.reduce((total, a) => total + a.pontos_adquiridos, 0);
    }

    obterNivelPokemon(pontos) {
        // Cada 100 pontos = 1 evolução
        return Math.floor(pontos / this.PONTOS_POR_EVOLUCAO) + 1;
    }

    obterNomePokemonAtual(tipoPokemon, pontos) {
        const nivel = Math.min(this.obterNivelPokemon(pontos), 3);
        return this.EVOLUOES_POR_TIPO[tipoPokemon][nivel];
    }

    obterImagemPokemon(tipoPokemon, pontos) {
        const nivel = Math.min(this.obterNivelPokemon(pontos), 3);
        return `src/${tipoPokemon}/${nivel}.png`;
    }

    // ========== UI ==========
    configurarEventos() {
        // Tabs
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.mudarTab(e.target.dataset.tab));
        });

        // Formulário de cadastro
        document.getElementById('form-cadastro').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleCadastroPessoal();
        });

        // Formulário de atividades
        document.getElementById('form-atividade').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleIniciarAtividade();
        });

        // Botão Nova Atividade
        document.getElementById('btn-nova-atividade').addEventListener('click', () => {
            this.voltarFormularioAtividade();
        });

        // Botão Salvar Registros
        document.getElementById('btn-salvar-registros').addEventListener('click', () => {
            this.handleSalvarRegistrosAtividade();
        });

        // Botão Reiniciar Sistema
        document.getElementById('btn-reiniciar').addEventListener('click', () => {
            this.reiniciarSistema();
        });

        // Botão Exportar Dados
        document.getElementById('btn-exportar').addEventListener('click', () => {
            this.exportarDadosCSV();
        });
    }

    mudarTab(tabName) {
        // Remover active de todos
        document.querySelectorAll('.tab-content').forEach(tab => {
            tab.classList.remove('active');
        });
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });

        // Adicionar active na aba selecionada
        document.getElementById(tabName).classList.add('active');
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

        // Atualizar conteúdo específico da aba
        if (tabName === 'atividades') {
            this.voltarFormularioAtividade();
        } else if (tabName === 'ranking') {
            this.atualizarRankingGeral();
        } else if (tabName === 'tipos') {
            this.atualizarRankingPorTipo();
        }
    }

    handleCadastroPessoal() {
        const nome = document.getElementById('nome').value.trim();
        const tipoPokemon = document.querySelector('input[name="tipo_pokemon"]:checked').value;

        if (!nome || !tipoPokemon) {
            alert('Por favor, preencha todos os campos!');
            return;
        }

        // Gerar código automaticamente
        const codigo = String(this.obterProximoCodigo());

        if (this.cadastrarAluno(codigo, nome, tipoPokemon)) {
            alert(`Aluno ${nome} cadastrado com sucesso!\nCódigo: ${codigo}`);
            document.getElementById('form-cadastro').reset();
            // Atualizar o código no formulário
            this.atualizarCodigoFormulario();
            this.atualizarUI();
        }
    }

    atualizarCodigoFormulario() {
        const proximoCodigo = this.obterProximoCodigo();
        document.getElementById('codigo').value = proximoCodigo;
    }

    handleIniciarAtividade() {
        const nomeAtividade = document.getElementById('nome-atividade').value.trim();
        const pontuacaoMaxima = document.getElementById('pontuacao-maxima').value;

        if (!nomeAtividade || !pontuacaoMaxima) {
            alert('Por favor, preencha todos os campos!');
            return;
        }

        // Armazenar dados da atividade atual
        this.atividadeAtual = {
            nome: nomeAtividade,
            pontuacao_maxima: parseInt(pontuacaoMaxima)
        };

        // Exibir informações e lista de alunos
        document.getElementById('nome-atividade-display').textContent = nomeAtividade;
        document.getElementById('pontuacao-maxima-display').textContent = pontuacaoMaxima;
        
        document.getElementById('form-atividade').style.display = 'none';
        document.getElementById('info-atividade').style.display = 'block';
        
        this.exibirAlunosParaRegistro();
    }

    exibirAlunosParaRegistro() {
        const alunos = this.obterAlunos();
        const container = document.getElementById('lista-alunos-registros');

        if (alunos.length === 0) {
            container.innerHTML = '<p>Nenhum aluno cadastrado ainda.</p>';
            return;
        }

        container.innerHTML = '';
        alunos.forEach(aluno => {
            const item = document.createElement('div');
            item.className = 'aluno-registro-item';
            
            item.innerHTML = `
                <div class="aluno-registro-info">
                    <div class="aluno-registro-nome">${aluno.nome}</div>
                    <div class="aluno-registro-tipo">Tipo: ${aluno.tipo_pokemon}</div>
                </div>
                <div class="aluno-registro-input">
                    <input 
                        type="number" 
                        data-codigo="${aluno.codigo}" 
                        class="pontos-input" 
                        placeholder="Pontos"
                        min="0"
                        max="${this.atividadeAtual.pontuacao_maxima}"
                    >
                    <span class="aluno-registro-pontos">/ ${this.atividadeAtual.pontuacao_maxima}</span>
                </div>
            `;
            container.appendChild(item);
        });

        document.getElementById('alunos-registros').style.display = 'block';
    }

    handleSalvarRegistrosAtividade() {
        const inputs = document.querySelectorAll('.pontos-input');
        let alunosCorrigidos = 0;

        inputs.forEach(input => {
            const codigoAluno = input.dataset.codigo;
            const pontos = input.value.trim();

            // Validar se preencheu ou deixou vazio
            if (pontos === '') {
                // Se não preencheu, considerar como 0
                input.value = '0';
            }

            const pontosNum = parseInt(input.value);
            
            if (pontosNum > this.atividadeAtual.pontuacao_maxima) {
                alert(`Aluno ${codigoAluno}: pontos não pode exceder ${this.atividadeAtual.pontuacao_maxima}`);
                return;
            }

            // Adicionar atividade para este aluno
            this.adicionarAtividade(
                codigoAluno, 
                this.atividadeAtual.nome,
                this.atividadeAtual.pontuacao_maxima,
                pontosNum
            );
            alunosCorrigidos++;
        });

        alert(`Atividade registrada para ${alunosCorrigidos} aluno(s)!`);
        this.voltarFormularioAtividade();
        this.atualizarUI();
    }

    voltarFormularioAtividade() {
        document.getElementById('form-atividade').reset();
        document.getElementById('form-atividade').style.display = 'block';
        document.getElementById('info-atividade').style.display = 'none';
        document.getElementById('alunos-registros').style.display = 'none';
        this.atividadeAtual = null;
    }

    atualizarRankingGeral() {
        const alunos = this.obterAlunos();
        const container = document.getElementById('ranking-geral');

        if (alunos.length === 0) {
            container.innerHTML = '<p>Nenhum aluno cadastrado ainda.</p>';
            return;
        }

        // Ranking de pontos
        const ranking = alunos.map(aluno => {
            const pontosTotal = this.obterPontosTotal(aluno.codigo);
            const pokemon = this.obterNomePokemonAtual(aluno.tipo_pokemon, pontosTotal);
            const atividades = this.obterAtividadesAluno(aluno.codigo);
            return {
                ...aluno,
                pontos: pontosTotal,
                pokemon_atual: pokemon,
                imagem: this.obterImagemPokemon(aluno.tipo_pokemon, pontosTotal),
                atividades: atividades
            };
        }).sort((a, b) => b.pontos - a.pontos);

        container.innerHTML = '';
        ranking.forEach((aluno, index) => {
            const posicao = index + 1;
            const item = document.createElement('div');
            
            let classePosicao = '';
            if (posicao === 1) classePosicao = 'ranking-item primeiro ranking-primeiro';
            else if (posicao === 2) classePosicao = 'ranking-item segundo ranking-segundo';
            else if (posicao === 3) classePosicao = 'ranking-item terceiro ranking-terceiro';
            else classePosicao = 'ranking-item';

            item.className = classePosicao;
            
            // Gerar lista de atividades
            let atividadesHTML = '';
            if (aluno.atividades && aluno.atividades.length > 0) {
                atividadesHTML = '<div class="ranking-expandivel">';
                aluno.atividades.forEach(atividade => {
                    const percentual = (atividade.pontos_adquiridos / atividade.pontuacao_maxima * 100).toFixed(1);
                    atividadesHTML += `
                        <div class="ranking-atividade">
                            <span class="atividade-nome">${atividade.nome}</span>
                            <span class="atividade-pontos">${atividade.pontos_adquiridos}/${atividade.pontuacao_maxima} (${percentual}%)</span>
                        </div>
                    `;
                });
                atividadesHTML += '</div>';
            } else {
                atividadesHTML = '<div class="ranking-expandivel"><p class="sem-atividades">Nenhuma atividade registrada</p></div>';
            }

            item.innerHTML = `
                <div class="ranking-header">
                    <div class="ranking-posicao">${posicao}º</div>
                    <img src="${aluno.imagem}" alt="${aluno.pokemon_atual}" class="ranking-pokemon-imagem" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22100%22 height=%22100%22><rect fill=%22%23f0f0f0%22 width=%22100%22 height=%22100%22/><text x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22 dy=%22.3em%22 font-family=%22Arial%22 font-size=%2220%22>${aluno.pokemon_atual.substring(0, 1)}</text></svg>'">
                    <div class="ranking-info">
                        <div class="ranking-nome">${aluno.nome}</div>
                        <div class="ranking-pokemon">${aluno.pokemon_atual} (${aluno.tipo_pokemon})</div>
                    </div>
                    <div class="ranking-pontos">${aluno.pontos} pts</div>
                </div>
                ${atividadesHTML}
            `;
            container.appendChild(item);
        });
    }

    atualizarRankingPorTipo() {
        const alunos = this.obterAlunos();
        const container = document.getElementById('ranking-tipos');

        if (alunos.length === 0) {
            container.innerHTML = '<p>Nenhum aluno cadastrado ainda.</p>';
            return;
        }

        container.innerHTML = '';

        this.TIPOS_POKEMON.forEach(tipo => {
            const alunosPorTipo = alunos.filter(a => a.tipo_pokemon === tipo).map(aluno => {
                const pontosTotal = this.obterPontosTotal(aluno.codigo);
                const pokemon = this.obterNomePokemonAtual(aluno.tipo_pokemon, pontosTotal);
                const atividades = this.obterAtividadesAluno(aluno.codigo);
                return {
                    ...aluno,
                    pontos: pontosTotal,
                    pokemon_atual: pokemon,
                    imagem: this.obterImagemPokemon(aluno.tipo_pokemon, pontosTotal),
                    atividades: atividades
                };
            }).sort((a, b) => b.pontos - a.pontos);

            if (alunosPorTipo.length === 0) return;

            const grupoDiv = document.createElement('div');
            grupoDiv.className = 'tipo-ranking-group';

            const titulo = document.createElement('div');
            titulo.className = 'tipo-ranking-titulo';
            
            const badgeClass = `tipo-badge ${tipo}`;
            titulo.innerHTML = `
                <h3>Ranking - ${tipo.charAt(0).toUpperCase() + tipo.slice(1)}</h3>
                <span class="${badgeClass}">${alunosPorTipo.length} aluno(s)</span>
            `;
            grupoDiv.appendChild(titulo);

            const itemsDiv = document.createElement('div');
            itemsDiv.className = 'tipo-ranking-items';

            alunosPorTipo.forEach((aluno, index) => {
                const posicao = index + 1;
                const item = document.createElement('div');
                
                let classePosicao = '';
                if (posicao === 1) classePosicao = 'ranking-item primeiro ranking-primeiro';
                else if (posicao === 2) classePosicao = 'ranking-item segundo ranking-segundo';
                else if (posicao === 3) classePosicao = 'ranking-item terceiro ranking-terceiro';
                else classePosicao = 'ranking-item';

                item.className = classePosicao;
                
                // Gerar lista de atividades
                let atividadesHTML = '';
                if (aluno.atividades && aluno.atividades.length > 0) {
                    atividadesHTML = '<div class="ranking-expandivel">';
                    aluno.atividades.forEach(atividade => {
                        const percentual = (atividade.pontos_adquiridos / atividade.pontuacao_maxima * 100).toFixed(1);
                        atividadesHTML += `
                            <div class="ranking-atividade">
                                <span class="atividade-nome">${atividade.nome}</span>
                                <span class="atividade-pontos">${atividade.pontos_adquiridos}/${atividade.pontuacao_maxima} (${percentual}%)</span>
                            </div>
                        `;
                    });
                    atividadesHTML += '</div>';
                } else {
                    atividadesHTML = '<div class="ranking-expandivel"><p class="sem-atividades">Nenhuma atividade registrada</p></div>';
                }

                item.innerHTML = `
                    <div class="ranking-header">
                        <div class="ranking-posicao">${posicao}º</div>
                        <img src="${aluno.imagem}" alt="${aluno.pokemon_atual}" class="ranking-pokemon-imagem" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22100%22 height=%22100%22><rect fill=%22%23f0f0f0%22 width=%22100%22 height=%22100%22/><text x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22 dy=%22.3em%22 font-family=%22Arial%22 font-size=%2220%22>${aluno.pokemon_atual.substring(0, 1)}</text></svg>'">
                        <div class="ranking-info">
                            <div class="ranking-nome">${aluno.nome}</div>
                            <div class="ranking-pokemon">${aluno.pokemon_atual}</div>
                        </div>
                        <div class="ranking-pontos">${aluno.pontos} pts</div>
                    </div>
                    ${atividadesHTML}
                `;
                itemsDiv.appendChild(item);
            });

            grupoDiv.appendChild(itemsDiv);
            container.appendChild(grupoDiv);
        });
    }

    atualizarUI() {
        // Atualizar dados quando necessário
    }

    reiniciarSistema() {
        const confirmacao = confirm(
            '⚠️ ATENÇÃO!\n\nVocê está prestes a apagar TODOS os dados:\n' +
            '- Alunos cadastrados\n- Atividades registradas\n- Pontos e evolução\n\n' +
            'Esta ação é irreversível!\n\n' +
            'Tem certeza que deseja continuar?'
        );

        if (confirmacao) {
            // Limpar localStorage
            localStorage.clear();
            
            // Recarregar a página
            location.reload();
        }
    }

    exportarDadosCSV() {
        const alunos = this.obterAlunos();
        
        if (alunos.length === 0) {
            alert('Nenhum aluno cadastrado para exportar!');
            return;
        }

        // Criar CSV com informações de alunos e atividades
        let csvContent = "Codigo,Nome,Tipo Pokemon,Pontuacao Total,Pokemon Atual\n";
        
        alunos.forEach(aluno => {
            const pontosTotal = this.obterPontosTotal(aluno.codigo);
            const pokemon = this.obterNomePokemonAtual(aluno.tipo_pokemon, pontosTotal);
            csvContent += `${aluno.codigo},"${aluno.nome}",${aluno.tipo_pokemon},${pontosTotal},"${pokemon}"\n`;
        });

        // Adicionar seção de atividades
        csvContent += "\n\nDETALHE DE ATIVIDADES\n";
        csvContent += "Codigo do Aluno,Nome do Aluno,Nome da Atividade,Pontuacao Maxima,Pontos Adquiridos\n";
        
        alunos.forEach(aluno => {
            const atividades = this.obterAtividadesAluno(aluno.codigo);
            atividades.forEach(atividade => {
                csvContent += `${aluno.codigo},"${aluno.nome}","${atividade.nome}",${atividade.pontuacao_maxima},${atividade.pontos_adquiridos}\n`;
            });
        });

        // Criar blob e download
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        
        link.setAttribute('href', url);
        link.setAttribute('download', `pokepontos_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        alert('Dados exportados com sucesso!');
    }
}

// Inicializar app quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    window.app = new PokepuntosApp();
});
