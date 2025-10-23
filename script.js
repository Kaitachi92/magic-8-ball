// Sistema de Viés de Decisão Inteligente
class DecisionMaker {
    constructor() {
        this.baseProbability = 50; // Probabilidade inicial de 50%
        
        // Sistema de Cooldown Cósmico
        this.ultimaConsulta = {
            perguntaCompleta: '',
            resultado: null,
            timestamp: 0
        };
        this.cooldownTempo = 30000; // 30 segundos
        
        this.initializeElements();
        this.setupEventListeners();
        this.initializeBiasSystem();
        this.initializeAstralDiary();
    }

    initializeElements() {
        this.questionInput = document.getElementById('question');
        this.optionAInput = document.getElementById('optionA');
        this.optionBInput = document.getElementById('optionB');
        this.decideBtn = document.getElementById('decideBtn');
        this.btnText = document.querySelector('.btn-text');
        this.btnLoader = document.querySelector('.btn-loader');
        this.magicBall = document.getElementById('magicBall');
        this.answerDisplay = document.getElementById('answerDisplay');
        this.answerText = document.getElementById('answerText');
        this.answerReason = document.getElementById('answerReason');
        this.resultSection = document.getElementById('resultSection');
        this.biasDetected = document.getElementById('biasDetected');
        this.newDecisionBtn = document.getElementById('newDecisionBtn');
        
        // Elementos do Diário Astral
        this.toggleDiaryBtn = document.getElementById('toggleDiary');
        this.clearHistoryBtn = document.getElementById('clearHistory');
        this.diaryPanel = document.getElementById('diaryPanel');
        this.historyList = document.getElementById('historyList');
        
        // Elemento do botão de compartilhar (novo posicionamento)
        this.shareBtn = document.getElementById('shareBtn');
    }

    setupEventListeners() {
        this.decideBtn.addEventListener('click', () => this.makeDecision());
        this.magicBall.addEventListener('click', () => this.makeDecision());
        this.newDecisionBtn.addEventListener('click', () => this.resetForm());
        
        // Validação em tempo real
        [this.questionInput, this.optionAInput, this.optionBInput].forEach(input => {
            input.addEventListener('input', () => this.validateInputs());
        });
        
        // Enter para decidir
        document.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && this.isFormValid()) {
                this.makeDecision();
            }
        });

        // Hover effects na bola
        this.magicBall.addEventListener('mouseenter', () => {
            if (this.isFormValid() && !this.magicBall.classList.contains('shaking')) {
                this.magicBall.style.cursor = 'pointer';
            }
        });

        // Event listeners do Diário Astral
        this.toggleDiaryBtn.addEventListener('click', () => this.toggleDiary());
        this.clearHistoryBtn.addEventListener('click', () => this.clearHistory());
        
        // Event listener do botão de compartilhar
        this.shareBtn.addEventListener('click', () => this.shareProphecy());
    }

    initializeBiasSystem() {
        // Sistema de palavras-chave e viés
        this.biasKeywords = {
            // Viés de Fome/Comida - favorece opções rápidas/delivery
            food: {
                keywords: ['comer', 'fome', 'jantar', 'almoçar', 'pizza', 'comida', 'hambúrguer', 'delivery', 'ifood', 'restaurante', 'café', 'lanche', 'pedir'],
                weight: 20,
                category: 'food',
                name: 'Detector de Fome'
            },
            
            // Viés de Clima/Conforto - favorece ficar em casa
            comfort: {
                keywords: ['frio', 'chuva', 'neve', 'casa', 'cama', 'preguiça', 'cansado', 'relaxar', 'descansar', 'netflix', 'série', 'filme'],
                weight: 20,
                category: 'comfort',
                name: 'Detector de Conforto'
            },
            
            // Viés Econômico - favorece opção mais barata (opção B)
            economy: {
                keywords: ['dinheiro', 'caro', 'barato', 'economizar', 'gastar', 'preço', 'conta', 'desconto', 'promoção', 'grátis', 'custo'],
                weight: -15, // Peso negativo favorece opção B
                category: 'economy',
                name: 'Detector Econômico'
            },
            
            // Viés de Exercício/Atividade - favorece opções ativas (opção B)
            activity: {
                keywords: ['exercício', 'andar', 'correr', 'caminhada', 'academia', 'esporte', 'ativo', 'saudável', 'fitness', 'treino'],
                weight: -10, // Peso negativo favorece opção B
                category: 'activity',
                name: 'Detector de Atividade'
            },
            
            // Viés de Urgência/Pressa - favorece opções rápidas
            urgency: {
                keywords: ['rápido', 'urgente', 'pressa', 'atrasado', 'agora', 'já', 'imediato', 'tempo', 'minutos', 'segundos'],
                weight: 25,
                category: 'urgency',
                name: 'Detector de Urgência'
            },
            
            // Viés Social - favorece interação social
            social: {
                keywords: ['amigos', 'família', 'pessoas', 'sozinho', 'companhia', 'festa', 'encontro', 'social', 'conversar'],
                weight: 15,
                category: 'social',
                name: 'Detector Social'
            },
            
            // Viés de Praticidade - favorece opções práticas
            practical: {
                keywords: ['prático', 'fácil', 'simples', 'conveniente', 'perto', 'próximo', 'acessível', 'disponível'],
                weight: 12,
                category: 'practical',
                name: 'Detector de Praticidade'
            }
        };

        // Frases místicas para cada categoria de viés
        this.biasResponses = {
            food: [
                "🍕 O sistema detectou um nível crítico de fome. O corpo precisa de combustível, e rápido!",
                "🥘 As forças nutricionais sussurram: é hora de se alimentar adequadamente!",
                "🍔 Os espíritos da fome clamam por atenção. Prioridade máxima: comida!",
                "🌮 Energias digestivas em alerta vermelho. Ação imediata necessária!"
            ],
            comfort: [
                "🏠 As energias cósmicas favorecem o conforto. Seu bem-estar é prioridade!",
                "☔ A análise astral indica: momento perfeito para o aconchego!",
                "🛋️ Os ventos do destino sussurram: relaxamento é a chave!",
                "🔥 As forças universais sugerem: escolha o caminho mais acolhedor!"
            ],
            economy: [
                "💰 Seu futuro eu te agradece! As estrelas da economia se alinham!",
                "🏦 Os espíritos financeiros aprovam: poupança é sabedoria ancestral!",
                "💎 A magia das moedas sussurra: esta escolha beneficia seu destino!",
                "🪙 Forças econômicas em harmonia. O universo recompensa a prudência!"
            ],
            activity: [
                "🏃 Os deuses do movimento aprovam! Seu corpo agradece a atividade!",
                "💪 Energias vitais se alinham: movimento é essência da vida!",
                "🚴 Forças físicas recomendam: escolha o caminho mais dinâmico!",
                "🏋️ Espíritos da vitalidade sussurram: exercitar-se liberta a alma!"
            ],
            urgency: [
                "⚡ O tempo cósmico detecta urgência! Velocidade máxima requerida!",
                "⏰ Forças temporais se agitam. Cada momento é precioso!",
                "🚀 Energias da pressa se manifestam: ação imediata é destino!",
                "⏱️ O universo acelera: rapidez é a palavra de ordem divina!"
            ],
            social: [
                "👥 Espíritos sociais sussurram: conexões humanas nutrem a alma!",
                "🤝 Energias de união se manifestam: interação é bênção cósmica!",
                "🎭 Forças relacionais aprovam: laços humanos são sagrados!",
                "💫 Vibrações sociais se alinham: momentos compartilhados são mágicos!"
            ],
            practical: [
                "🎯 Mestres da simplicidade aprovam: praticidade é sabedoria pura!",
                "🔧 Espíritos eficientes sussurram: o caminho direto é iluminado!",
                "⚙️ Forças da lógica se manifestam: simplicidade vence o caos!",
                "🛠️ Energias práticas se alinham: conveniência é dom divino!"
            ],
            default: [
                "🔮 As forças místicas revelaram a resposta! Destino cumprido!",
                "✨ Energias cósmicas processaram sua consulta. O futuro se revela!",
                "🌟 Espíritos ancestrais sussurraram a verdade. Sabedoria revelada!",
                "🎭 O véu do mistério se desfaz. A escolha certa emerge das sombras!"
            ]
        };
    }

    validateInputs() {
        const isValid = this.isFormValid();
        this.decideBtn.disabled = !isValid;
        this.decideBtn.style.opacity = isValid ? '1' : '0.6';
    }

    isFormValid() {
        return this.questionInput.value.trim() && 
               this.optionAInput.value.trim() && 
               this.optionBInput.value.trim();
    }

    async makeDecision() {
        if (!this.isFormValid()) {
            this.showMysticError('🔮 As forças cósmicas precisam de mais informações...');
            return;
        }

        // Verificação do Sistema de Cooldown Cósmico
        const perguntaAtual = this.questionInput.value.toLowerCase().trim();
        const opcaoA = this.optionAInput.value.trim();
        const opcaoB = this.optionBInput.value.trim();
        const perguntaCompleta = `${perguntaAtual}|${opcaoA}|${opcaoB}`;
        const tempoAtual = Date.now();

        // Se for a mesma pergunta E dentro do cooldown
        if (perguntaCompleta === this.ultimaConsulta.perguntaCompleta && 
            (tempoAtual - this.ultimaConsulta.timestamp) < this.cooldownTempo) {
            
            // Exibe resultado anterior com mensagem de estabilidade cósmica
            this.showStableResult(this.ultimaConsulta.resultado);
            return;
        }

        // Inicia animação de carregamento mágica
        this.showLoading();

        // Simula processamento "mágico" mais longo para efeito dramático
        await this.delay(3000);

        // Processa a decisão
        const result = this.processDecision();
        
        // Atualiza o cache da última consulta
        this.ultimaConsulta = {
            perguntaCompleta,
            resultado: result,
            timestamp: tempoAtual
        };
        
        // Exibe resultado
        this.showResult(result);
    }

    showLoading() {
        this.decideBtn.disabled = true;
        this.btnText.style.display = 'none';
        this.btnLoader.style.display = 'inline';
        
        // Adiciona animação de sacudir à bola
        this.magicBall.classList.add('shaking', 'glowing');
        
        // Limpa resposta anterior
        this.answerText.textContent = '';
        this.answerReason.textContent = '';
        this.answerText.classList.remove('show');
        this.answerReason.classList.remove('show');
    }

    hideLoading() {
        this.decideBtn.disabled = false;
        this.btnText.style.display = 'inline';
        this.btnLoader.style.display = 'none';
        
        // Remove animações da bola
        setTimeout(() => {
            this.magicBall.classList.remove('shaking', 'glowing');
        }, 1000);
    }

    processDecision() {
        const question = this.questionInput.value.toLowerCase();
        const optionA = this.optionAInput.value.trim();
        const optionB = this.optionBInput.value.trim();

        // Análise de viés
        const biasAnalysis = this.analyzeBias(question);
        
        // Cálculo da probabilidade ajustada
        let adjustedProbability = this.baseProbability + biasAnalysis.totalWeight;
        
        // Garante que a probabilidade fique entre 10% e 90%
        adjustedProbability = Math.max(10, Math.min(90, adjustedProbability));

        // Geração do resultado
        const randomValue = Math.random() * 100;
        const winner = randomValue < adjustedProbability ? 'A' : 'B';
        
        return {
            winner,
            winnerText: winner === 'A' ? optionA : optionB,
            probability: adjustedProbability,
            biasDetected: biasAnalysis.detectedBiases,
            mainBias: biasAnalysis.mainBias,
            explanation: this.generateExplanation(biasAnalysis.mainBias, winner)
        };
    }

    analyzeBias(question) {
        const detectedBiases = [];
        let totalWeight = 0;
        let strongestBias = null;
        let strongestWeight = 0;

        // Análise de cada categoria de viés
        Object.entries(this.biasKeywords).forEach(([category, bias]) => {
            const matchedKeywords = bias.keywords.filter(keyword => 
                question.includes(keyword)
            );

            if (matchedKeywords.length > 0) {
                const biasStrength = matchedKeywords.length * Math.abs(bias.weight);
                
                detectedBiases.push({
                    category,
                    name: bias.name,
                    matchedKeywords,
                    weight: bias.weight,
                    strength: biasStrength
                });

                totalWeight += bias.weight;

                if (biasStrength > strongestWeight) {
                    strongestWeight = biasStrength;
                    strongestBias = category;
                }
            }
        });

        return {
            detectedBiases,
            totalWeight,
            mainBias: strongestBias || 'default'
        };
    }

    generateExplanation(mainBias, winner) {
        const responses = this.biasResponses[mainBias] || this.biasResponses.default;
        return responses[Math.floor(Math.random() * responses.length)];
    }

    showResult(result) {
        this.hideLoading();
        
        // Salva a consulta no Diário Astral
        this.saveConsultation(
            this.questionInput.value,
            this.optionAInput.value,
            this.optionBInput.value,
            result
        );
        
        // Aguarda um pouco antes de mostrar o resultado (efeito dramático)
        setTimeout(() => {
            // Preenche a resposta na janela da bola
            this.answerText.textContent = result.winnerText;
            this.answerReason.textContent = this.getShortenedExplanation(result.explanation);
            
            // Ajuste dinâmico do tamanho da fonte
            this.adjustFontSize(this.answerText);
            this.adjustFontSize(this.answerReason);
            
            // Animação de aparição da resposta
            setTimeout(() => {
                this.answerText.classList.add('show');
                setTimeout(() => {
                    this.answerReason.classList.add('show');
                }, 300);
            }, 200);
            
            // Mostra informações de viés detectado
            if (result.biasDetected.length > 0) {
                const biasInfo = result.biasDetected.map(bias => 
                    `${bias.name}: ${bias.matchedKeywords.join(', ')}`
                ).join(' • ');
                this.biasDetected.textContent = `🔮 Energias detectadas: ${biasInfo}`;
            } else {
                this.biasDetected.textContent = '⚡ Decisão baseada em forças neutras do universo';
            }

            // Mostra seção de resultado
            this.resultSection.style.display = 'block';
            
            // Mostra botão de compartilhar após um pequeno delay
            setTimeout(() => {
                this.shareBtn.style.display = 'flex';
                this.shareBtn.classList.add('show');
            }, 500);
            
        }, 1200); // Aguarda a animação da bola terminar
    }

    showStableResult(result) {
        // Não mostra loading para resultado estável
        // Vai direto para a exibição com mensagem de estabilidade cósmica
        
        // Limpa resposta anterior visualmente
        this.answerText.classList.remove('show');
        this.answerReason.classList.remove('show');
        
        setTimeout(() => {
            // Preenche com o resultado anterior
            this.answerText.textContent = result.winnerText;
            
            // Mensagens místicas para estabilidade
            const mensagensEstabilidade = [
                '🔮 A sabedoria do Oráculo é estável',
                '⏳ As forças cósmicas já se manifestaram',
                '✨ A profecia permanece inalterada',
                '🌟 O destino já foi revelado',
                '🎭 O universo mantém sua resposta'
            ];
            
            const mensagemAleatoria = mensagensEstabilidade[Math.floor(Math.random() * mensagensEstabilidade.length)];
            this.answerReason.textContent = mensagemAleatoria;
            
            // Ajuste dinâmico do tamanho da fonte
            this.adjustFontSize(this.answerText);
            this.adjustFontSize(this.answerReason);
            
            // Animação mais rápida para resultado estável
            setTimeout(() => {
                this.answerText.classList.add('show');
                setTimeout(() => {
                    this.answerReason.classList.add('show');
                }, 150);
            }, 100);
            
            // Mostra informações de viés detectado (da consulta anterior)
            if (result.biasDetected.length > 0) {
                const biasInfo = result.biasDetected.map(bias => 
                    `${bias.name}: ${bias.matchedKeywords.join(', ')}`
                ).join(' • ');
                this.biasDetected.textContent = `⚡ Energias estáveis: ${biasInfo}`;
            } else {
                this.biasDetected.textContent = '🔮 Forças cósmicas em equilíbrio permanente';
            }

            // Mostra seção de resultado
            this.resultSection.style.display = 'block';
            
            // Mostra botão de compartilhar
            setTimeout(() => {
                this.shareBtn.style.display = 'flex';
                this.shareBtn.classList.add('show');
            }, 300);
            
        }, 200);
    }

    getShortenedExplanation(fullExplanation) {
        // Versão mais curta para caber na janela da bola
        const shortVersions = {
            'O sistema detectou um nível crítico de fome': 'Fome detectada!',
            'Análise climática indica': 'Clima favorece!',
            'Seu futuro eu te agradece': 'Economia inteligente!',
            'Detector de movimento ativado': 'Movimento é vida!',
            'Cronômetro interno detecta': 'Tempo é crucial!',
            'Detector social ativado': 'Conexão humana!',
            'Sensor de praticidade': 'Simplicidade vence!',
            'Análise completa realizada': 'Decisão otimizada!'
        };

        for (const [key, short] of Object.entries(shortVersions)) {
            if (fullExplanation.includes(key)) {
                return short;
            }
        }
        
        return 'Resposta revelada!';
    }

    typeWriter(element, text) {
        element.textContent = '';
        element.classList.add('typing-effect');
        
        let i = 0;
        const timer = setInterval(() => {
            if (i < text.length) {
                element.textContent += text.charAt(i);
                i++;
            } else {
                clearInterval(timer);
                element.classList.remove('typing-effect');
            }
        }, 30);
    }

    resetForm() {
        // Limpa os campos
        this.questionInput.value = '';
        this.optionAInput.value = '';
        this.optionBInput.value = '';
        
        // Limpa a bola
        this.answerText.textContent = '';
        this.answerReason.textContent = '';
        this.answerText.classList.remove('show');
        this.answerReason.classList.remove('show');
        
        // Esconde botão de compartilhar
        this.shareBtn.style.display = 'none';
        this.shareBtn.classList.remove('show');
        
        // Esconde resultado
        this.resultSection.style.display = 'none';
        
        // Remove animações da bola
        this.magicBall.classList.remove('shaking', 'glowing');
        
        // Reativa botão
        this.validateInputs();
        
        // Foca no primeiro campo
        this.questionInput.focus();
        
        // Scroll para o topo
        document.querySelector('.container').scrollIntoView({ behavior: 'smooth' });
    }

    showMysticError(message) {
        // Cria notificação mística de erro temporária
        const error = document.createElement('div');
        error.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(135deg, #1e3a8a, #3730a3);
            color: #e2e8f0;
            padding: 15px 25px;
            border-radius: 15px;
            border: 1px solid rgba(96, 165, 250, 0.3);
            box-shadow: 0 4px 20px rgba(30, 58, 138, 0.4);
            backdrop-filter: blur(10px);
            z-index: 1000;
            animation: slideInRight 0.3s ease-out;
            font-size: 0.9em;
        `;
        error.textContent = message;
        document.body.appendChild(error);

        setTimeout(() => {
            error.style.animation = 'slideOutRight 0.3s ease-out';
            setTimeout(() => error.remove(), 300);
        }, 3000);
    }

    // ===== SISTEMA DE DIÁRIO ASTRAL =====
    
    initializeAstralDiary() {
        this.STORAGE_KEY = 'magicBallHistory';
        this.MAX_HISTORY_ITEMS = 10;
        this.diaryVisible = false;
        this.lastConsultation = null; // Para armazenar a última consulta para compartilhamento
        
        this.loadHistory();
        this.updateDiaryDisplay();
    }

    toggleDiary() {
        this.diaryVisible = !this.diaryVisible;
        const panel = this.diaryPanel;
        const btn = this.toggleDiaryBtn;
        const clearBtn = this.clearHistoryBtn;
        
        if (this.diaryVisible) {
            panel.style.display = 'block';
            panel.classList.add('show');
            btn.querySelector('.diary-text').textContent = 'Ocultar Histórico';
            btn.querySelector('.diary-icon').textContent = '🙈';
            clearBtn.style.display = 'flex';
            
            // Atualiza display quando abre
            this.updateDiaryDisplay();
            
            // Scroll suave para o diário
            setTimeout(() => {
                panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }, 300);
        } else {
            panel.classList.remove('show');
            setTimeout(() => {
                panel.style.display = 'none';
            }, 500);
            btn.querySelector('.diary-text').textContent = 'Revelar Histórico';
            btn.querySelector('.diary-icon').textContent = '👁️';
            clearBtn.style.display = 'none';
        }
    }

    saveConsultation(question, optionA, optionB, result) {
        const consultation = {
            id: Date.now(),
            timestamp: new Date().toLocaleString('pt-BR'),
            question: question.trim(),
            optionA: optionA.trim(),
            optionB: optionB.trim(),
            winner: result.winner,
            winnerText: result.winnerText,
            explanation: result.explanation,
            biasDetected: result.biasDetected,
            mainBias: result.mainBias
        };

        // Armazena a última consulta para compartilhamento
        this.lastConsultation = consultation;

        let history = this.getStoredHistory();
        
        // Adiciona no início da lista
        history.unshift(consultation);
        
        // Mantém apenas os últimos itens
        if (history.length > this.MAX_HISTORY_ITEMS) {
            history = history.slice(0, this.MAX_HISTORY_ITEMS);
        }
        
        this.saveHistory(history);
        
        // Atualiza o display se o diário estiver visível
        if (this.diaryVisible) {
            this.updateDiaryDisplay();
        }
        
        // Adiciona badge de nova consulta no botão
        this.showNewConsultationBadge();
    }

    getStoredHistory() {
        try {
            const stored = localStorage.getItem(this.STORAGE_KEY);
            return stored ? JSON.parse(stored) : [];
        } catch (error) {
            console.warn('Erro ao carregar histórico astral:', error);
            return [];
        }
    }

    saveHistory(history) {
        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(history));
        } catch (error) {
            console.warn('Erro ao salvar no diário astral:', error);
        }
    }

    loadHistory() {
        this.consultationHistory = this.getStoredHistory();
    }

    updateDiaryDisplay() {
        const history = this.getStoredHistory();
        const container = this.historyList;
        
        if (history.length === 0) {
            container.innerHTML = `
                <div class="empty-history">
                    <div class="empty-icon">🔮</div>
                    <p>Nenhuma consulta registrada nos anais astrais...</p>
                    <p class="empty-subtitle">Faça sua primeira consulta para começar o registro místico!</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = '';
        
        history.forEach((consultation, index) => {
            const item = this.createHistoryItem(consultation, index === 0);
            container.appendChild(item);
        });
    }

    createHistoryItem(consultation, isLatest = false) {
        const item = document.createElement('div');
        item.className = 'history-item';
        
        const biasInfo = consultation.biasDetected.length > 0 
            ? consultation.biasDetected.map(bias => bias.name).join(', ')
            : 'Forças Neutras do Universo';
            
        const winnerEmoji = consultation.winner === 'A' ? '🎯' : '⭐';
        
        item.innerHTML = `
            <div class="history-question">
                ❓ "${consultation.question}"
                ${isLatest ? '<span class="new-consultation-badge">NOVA</span>' : ''}
            </div>
            <div class="history-answer">
                ${winnerEmoji} ${consultation.winnerText}
            </div>
            <div class="history-forces">
                🔮 Forças detectadas: ${biasInfo}
            </div>
            <div class="history-timestamp">
                📅 ${consultation.timestamp}
            </div>
        `;
        
        // Remove badge após 3 segundos
        if (isLatest) {
            setTimeout(() => {
                const badge = item.querySelector('.new-consultation-badge');
                if (badge) {
                    badge.style.animation = 'fadeOut 0.5s ease-out';
                    setTimeout(() => badge.remove(), 500);
                }
            }, 3000);
        }
        
        return item;
    }

    clearHistory() {
        if (confirm('🔮 Deseja realmente purificar todos os registros astrais? Esta ação não pode ser desfeita!')) {
            localStorage.removeItem(this.STORAGE_KEY);
            this.consultationHistory = [];
            this.updateDiaryDisplay();
            this.showMysticMessage('✨ Registros astrais purificados com sucesso!', 'success');
        }
    }

    showNewConsultationBadge() {
        const btn = this.toggleDiaryBtn;
        const existingBadge = btn.querySelector('.new-consultation-badge');
        
        if (!existingBadge && !this.diaryVisible) {
            const badge = document.createElement('span');
            badge.className = 'new-consultation-badge';
            badge.textContent = 'NOVA';
            badge.style.position = 'absolute';
            badge.style.top = '-8px';
            badge.style.right = '-8px';
            
            btn.style.position = 'relative';
            btn.appendChild(badge);
            
            // Remove badge quando o diário for aberto
            const removeBadge = () => {
                if (this.diaryVisible && badge.parentNode) {
                    badge.style.animation = 'fadeOut 0.5s ease-out';
                    setTimeout(() => {
                        if (badge.parentNode) badge.remove();
                    }, 500);
                }
            };
            
            // Observer para remover quando diário for aberto
            const observer = new MutationObserver(removeBadge);
            observer.observe(this.diaryPanel, { 
                attributes: true, 
                attributeFilter: ['style', 'class'] 
            });
            
            // Auto-remove após 10 segundos
            setTimeout(() => {
                if (badge.parentNode) {
                    badge.style.animation = 'fadeOut 0.5s ease-out';
                    setTimeout(() => {
                        if (badge.parentNode) badge.remove();
                    }, 500);
                }
                observer.disconnect();
            }, 10000);
        }
    }

    showMysticMessage(message, type = 'info') {
        const messageEl = document.createElement('div');
        const colors = {
            success: 'linear-gradient(135deg, #22c55e, #16a34a)',
            error: 'linear-gradient(135deg, #ef4444, #dc2626)',
            info: 'linear-gradient(135deg, #1e3a8a, #3730a3)'
        };
        
        messageEl.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${colors[type]};
            color: #e2e8f0;
            padding: 15px 25px;
            border-radius: 15px;
            border: 1px solid rgba(255, 255, 255, 0.2);
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
            backdrop-filter: blur(10px);
            z-index: 1000;
            animation: slideInRight 0.3s ease-out;
            font-size: 0.9em;
            max-width: 300px;
        `;
        messageEl.textContent = message;
        document.body.appendChild(messageEl);

        setTimeout(() => {
            messageEl.style.animation = 'slideOutRight 0.3s ease-out';
            setTimeout(() => messageEl.remove(), 300);
        }, 3000);
    }

    // ===== SISTEMA DE COMPARTILHAMENTO DE PROFECIA =====
    
    async shareProphecy() {
        if (!this.lastConsultation) {
            this.showMysticMessage('🔮 Nenhuma profecia disponível para compartilhar!', 'error');
            return;
        }

        // Animação do botão
        this.shareBtn.classList.add('sharing');
        
        // Gera a mensagem épica
        const shareMessage = this.generateShareMessage(this.lastConsultation);
        
        try {
            // Tenta usar Web Share API primeiro (mobile/navegadores modernos)
            if (this.canUseWebShare()) {
                await this.shareViaWebAPI(shareMessage);
            } else {
                // Fallback para clipboard
                await this.shareViaClipboard(shareMessage);
            }
        } catch (error) {
            console.warn('Erro ao compartilhar profecia:', error);
            this.showMysticMessage('⚡ Falha nas energias cósmicas ao compartilhar!', 'error');
        }
        
        // Remove animação
        setTimeout(() => {
            this.shareBtn.classList.remove('sharing');
        }, 600);
    }

    generateShareMessage(consultation) {
        const biasNames = consultation.biasDetected.length > 0 
            ? consultation.biasDetected.map(bias => bias.name).join(' + ')
            : 'Forças Neutras do Universo';
            
        const winnerEmoji = consultation.winner === 'A' ? '🎯' : '⭐';
        
        // Versão mais curta da explicação para compartilhamento
        const shortExplanation = this.getShortExplanationForShare(consultation.explanation);
        
        const messages = [
            `🔮 Oráculo Cósmico revelou: Consultei "${consultation.question}" e as forças sussurraram: ${winnerEmoji} ${consultation.winnerText.toUpperCase()}! ✨ ${shortExplanation} Profecias via Magic 8-Ball Místico.`,
            
            `⚡ PROFECIA CÓSMICA ⚡ Perguntei "${consultation.question}" ao Oráculo e recebi: ${winnerEmoji} ${consultation.winnerText.toUpperCase()}! 🌟 ${biasNames} foram detectados pelas forças universais. Destino revelado!`,
            
            `🌙 Magic 8-Ball Astral speaks: "${consultation.question}" → ${winnerEmoji} ${consultation.winnerText.toUpperCase()}! 🔥 ${shortExplanation} As energias nunca mentem... ✨`,
            
            `🎭 CONSULTA MÍSTICA: "${consultation.question}" 🔮 RESPOSTA: ${winnerEmoji} ${consultation.winnerText.toUpperCase()} 🌟 FORÇAS: ${biasNames} ⚡ O universo decidiu por mim!`
        ];
        
        // Escolhe mensagem aleatória para variety
        return messages[Math.floor(Math.random() * messages.length)];
    }

    getShortExplanationForShare(fullExplanation) {
        const shortVersions = {
            'fome': '🍕 Energias nutricionais em ação!',
            'clima': '☔ Forças climáticas se manifestaram!', 
            'economia': '💰 Deuses das finanças aprovaram!',
            'movimento': '🏃 Espíritos da vitalidade sussurraram!',
            'tempo': '⏰ Cronômetros cósmicos aceleraram!',
            'social': '👥 Energias de conexão se alinharam!',
            'prático': '🎯 Mestres da eficiência falaram!',
            'default': '✨ Mistérios universais revelados!'
        };

        const explanation = fullExplanation.toLowerCase();
        
        for (const [key, short] of Object.entries(shortVersions)) {
            if (explanation.includes(key)) {
                return short;
            }
        }
        
        return shortVersions.default;
    }

    canUseWebShare() {
        return 'navigator' in window && 
               'share' in navigator && 
               typeof navigator.share === 'function';
    }

    async shareViaWebAPI(message) {
        await navigator.share({
            title: '🔮 Profecia do Magic 8-Ball Cósmico',
            text: message,
            url: window.location.href
        });
        
        this.showMysticMessage('✨ Profecia compartilhada com as forças cósmicas!', 'success');
    }

    async shareViaClipboard(message) {
        try {
            await navigator.clipboard.writeText(message);
            this.showMysticMessage('📋 Profecia copiada para área mágica de transferência!', 'success');
        } catch (clipboardError) {
            // Fallback para método manual se clipboard também falhar
            this.fallbackCopyToClipboard(message);
        }
    }

    fallbackCopyToClipboard(message) {
        const textArea = document.createElement('textarea');
        textArea.value = message;
        textArea.style.position = 'fixed';
        textArea.style.opacity = '0';
        document.body.appendChild(textArea);
        
        try {
            textArea.select();
            document.execCommand('copy');
            this.showMysticMessage('📋 Profecia copiada pelos métodos ancestrais!', 'success');
        } catch (error) {
            this.showMysticMessage('⚠️ Falha ao copiar! Energias bloqueadas pelo navegador.', 'error');
        } finally {
            document.body.removeChild(textArea);
        }
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    adjustFontSize(element) {
        const text = element.textContent;
        const length = text.length;
        
        // Remove classes anteriores
        element.classList.remove('long', 'very-long');
        
        // Aplica classes baseadas no comprimento
        if (length > 60) {
            element.classList.add('very-long');
        } else if (length > 35) {
            element.classList.add('long');
        }
        
        // Truncar texto muito longo para respostas principais
        if (element.classList.contains('answer-text') && length > 85) {
            element.textContent = text.substring(0, 82) + '...';
        }
        
        // Truncar razões muito longas
        if (element.classList.contains('answer-reason') && length > 120) {
            element.textContent = text.substring(0, 117) + '...';
        }
    }
}

// Inicialização quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', () => {
    new DecisionMaker();
});

// Adiciona animações CSS extras via JavaScript
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);