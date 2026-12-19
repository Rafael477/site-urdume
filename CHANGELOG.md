# Histórico de versões

Todas as mudanças relevantes deste projeto são registradas aqui.

## [1.1.1] - 2026-12-19

### Alterado

- Cabeçalhos de abertura (subtítulo, título e descrição) padronizados em **Documentação**, **Versões**, **FAQ** e **Sobre** com o mesmo modelo visual de **Recursos**.
- Na página de **Documentação**, a seção **Estante de ebooks** foi movida para o topo, logo abaixo do título principal e antes da área de download do pacote `.zip`.

### Corrigido

- Selos de versão (`.pill-badge`) padronizados na folha de estilo compartilhada, corrigindo a exibição do destaque da última versão na página inicial.
- Removidas regras CSS duplicadas e classes antigas de abertura nas folhas de estilo internas (`-145` linhas).

## [1.1.0] - 2026-12-19

### Adicionado

- Capturas reais em WebP (nos modos claro e escuro) das quatro ferramentas da Central (*Planejar*, *Acompanhar*, *Assistir* e *Aprender*), exibidas automaticamente conforme o tema escolhido na página inicial e em Recursos.
- Logo 3D interativa ao lado do grande título **URDUME** na abertura do site, com brilho traseiro verde-jade dinâmico que acompanha o movimento do mouse ou do dedo (respeitando menos movimento e o botão de pausar animações).
- Galeria ampliada com animação de zoom (lightbox) ao clicar em qualquer captura na página de Recursos, com navegação circular por botões, setas do teclado, deslize lateral no celular e tecla `Esc`.
- Capas oficiais em WebP dos ebooks (*Manual do Urdume v6.1.0* e *Vibe Coding Sensato: guIA do Desenvolvedor Moderno*) na estante da Documentação, com efeito 3D, brilho traseiro dinâmico e reflexo sobre a capa.
- Fios interativos no tear da seção **Como o tecido ganha forma**: passar o mouse ou tocar em qualquer faixa ativa o cartão correspondente, com destaque visual ampliado para a etapa ativa.
- Cartão de destaque do criador com retrato otimizado na página Sobre e atalhos para o Curso em Vídeo e o GitHub.

### Alterado

- Rodapé redesenhado em todas as páginas, com borda verde-jade, grade responsiva de três colunas, crédito ao autor e selo **Vida longa e próspera 🖖**.
- Botões de pausar animações e alternar tema convertidos em controles compactos apenas com ícones em todos os tamanhos de tela, mantendo rótulos acessíveis e dicas ao passar o mouse.

### Corrigido

- Logos clara e escura estavam invertidas em relação ao fundo da página; corrigidas para manter alto contraste tanto no modo claro quanto no escuro em todas as páginas.
- Espaçamento superior excessivo no modo smartphone e quebra do menu no cabeçalho corrigidos, com título e logo 3D lado a lado e navegação horizontal em linha única.
- Gatilho de rolagem da seção **Como o tecido ganha forma** ajustado para ativar as etapas perto do centro vertical da tela, em vez da borda inferior.

## [1.0.0] - 2026-12-19

### Adicionado

- Página inicial responsiva com abertura em ondas, conversa demonstrativa (pausar, continuar, repetir e ler texto completo) e tear interativo com as seis etapas do método.
- Alternância entre tema claro e escuro (salva apenas no aparelho), incluindo o painel da conversa demonstrativa.
- Controle global para pausar ou retomar todas as animações e suporte automático à preferência de menos movimento do aparelho.
- Logos, ícone do navegador e fontes/ícones locais em formato `woff2`, sem requisições a servidores externos.
- Testes automatizados de lógica e de verificação de todas as páginas em Python (`unittest`) e Node.js (`node --test`).
- Página de Documentação com pacote oficial (`urdume-v6_1_0.zip`), aviso e cópia de endereço para celular (com fallback selecionável), pré-requisitos, primeiros passos numerados e estante de ebooks (manual em PDF e livro *guIA* marcado como em breve).
- Página de Versões (`versoes.html`) com linha do tempo vertical, ordenação numérica, busca por palavra, aviso de estado vazio, destaque da última versão na página inicial e atualização dinâmica a partir de `data/versions.json` (com fallback para os lançamentos no GitHub).
- Script de validação pré-publicação (`scripts/validate_site.py`) e workflow do GitHub Actions (`.github/workflows/deploy.yml`) que bloqueia a publicação se houver erro nos testes, versão inválida ou link de download inacessível sem login.
- Página de Recursos (`recursos.html`) com demonstração interativa e acessível por teclado das quatro abas da Central (*Planejar*, *Acompanhar*, *Assistir* e *Aprender*), mantendo todos os painéis legíveis mesmo sem JavaScript.
- Páginas internas de Perguntas frequentes (`faq.html`, com acordeão nativo em `<details>`/`<summary>` e foco visível), Sobre (`sobre.html`, com autoria, história do nome, curso, licença Apache 2.0 e regra de uso da marca) e Erro 404 (`404.html`).
- Navegação completa conectando as 6 páginas públicas no menu e no rodapé, resumo de 3 perguntas frequentes na página inicial e metadados Open Graph/`twitter:card` próprios em todas as páginas públicas.

### Corrigido

- Botão global de movimento agora volta a ficar sincronizado ao retomar a conversa demonstrativa localmente.
- Painel da conversa demonstrativa agora acompanha os temas claro e escuro corretamente.
- Contorno de foco de teclado invisível nas perguntas frequentes (`<summary>`), que era cortado pela moldura do item; corrigido com contorno interno de alto contraste e destaque de fundo.

## [0.1.0] - 2026-12-19

Início do projeto.
