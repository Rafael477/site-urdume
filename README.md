<p align="center"><img src="assets/logo.png" alt="Logo do Urdume" width="160"></p>

# Site oficial do Urdume (urdume.dev)

Porta de entrada clara e acessível do Urdume para curiosos, alunos e usuários atuais, sem exigir familiaridade com o GitHub. O site explica o projeto em linguagem simples, orienta os primeiros passos, mantém o histórico de versões atualizado e reúne os downloads gratuitos do pacote e dos ebooks.

**Acesso:** [https://vibecodersensato.github.io/site-urdume/](https://vibecodersensato.github.io/site-urdume/)

## Para quem é

- **Curioso ou aluno iniciante:** entende em segundos o que é o Urdume, confere o que precisa instalar antes e segue os primeiros passos para começar no computador.
- **Usuário atual do Urdume:** acompanha as novidades de cada versão, consulta dúvidas frequentes ou documentação resumida e baixa o pacote e o manual certos.
- **Mantenedor:** publica novas versões com atualização rápida e conferência prévia de que todos os endereços de download abrem sem login.

## Funcionalidades

- **Página inicial acessível:** apresenta o Urdume em linguagem simples, com termos técnicos explicados na primeira ocorrência, abertura com ondas animadas, logo 3D interativa com brilho dinâmico e moldura editorial.
- **Conversa demonstrativa:** mostra um pedido virando especificação e depois código em até 20 segundos, com controles de pausar, continuar, repetir e ler o texto completo.
- **Seis etapas no tear:** percorre *Por quê*, *O quê*, *Regras*, *Como*, *Visual* e *Construção* em um tear interativo de cinco fios verticais, ativável por clique, toque, hover ou rolagem central.
- **Tema claro e escuro:** segue a preferência do aparelho na primeira visita e salva a escolha apenas no navegador, adaptando logos, capturas reais e painel de conversa demonstrativa.
- **Controle de movimento:** botões compactos de ícone no cabeçalho para pausar/retomar todas as animações e alternar tema em qualquer tela, com respeito imediato à preferência de menos movimento do aparelho.
- **Fontes e ícones locais:** tipografia condensada, serifada, monoespaçada e ícones em arquivos `woff2` servidos pelo próprio site, sem depender de servidores externos.
- **Documentação e downloads:** destaque do pacote oficial `urdume-v6_1_0.zip` com aviso e cópia de endereço para quem está no celular, pré-requisitos, primeiros passos numerados e estante de ebooks com capas oficiais em 3D e brilho interativo.
- **Histórico de versões e publicação segura:** página de versões com linha do tempo vertical, ordenação numérica, busca por palavra, destaque da última versão na página inicial a partir de `data/versions.json` e validação automática de links públicos antes do deploy no GitHub Pages.
- **Recursos e demonstração da Central:** página dedicada apresentando *Planejar*, *Acompanhar*, *Assistir* e *Aprender* em abas navegáveis por mouse e teclado, com capturas reais (claro/escuro) e galeria ampliada com zoom animado.
- **FAQ, Sobre, Erro 404 e prévia social:** perguntas frequentes expansíveis por clique ou teclado (com resumo de 3 dúvidas na página inicial), página institucional com cartão e foto do autor, história do nome, curso e licença Apache 2.0, página 404 bem-humorada, rodapé renovado e metadados Open Graph/`twitter:card` nas 6 páginas públicas.

## Tecnologias

- HTML5, CSS3 e JavaScript (ES2022) puros
- GitHub Pages (hospedagem estática com HTTPS)
- Python 3 (`unittest` e script de validação pré-publicação)
- Node.js LTS (`node --test`)
- SVG, imagens WebP/AVIF e fontes livres em `woff2` auto-hospedadas

## Estrutura do projeto

    assets/            # logos claro/escuro, ícone, fontes locais em woff2 e images/ (capturas, capas e foto)
    css/               # tokens visuais e folhas de estilo responsivas
    data/              # arquivo único de versões (versions.json)
    js/                # tema, movimento, logo e capas 3D, galeria com zoom, downloads e versões
    scripts/           # validador pré-publicação (schema e links públicos)
    tests/             # testes automatizados em Python e Node.js
    404.html           # página de erro para endereços inexistentes
    documentacao.html  # pré-requisitos, primeiros passos, pacote e estante de ebooks
    faq.html           # perguntas frequentes
    index.html         # página inicial
    recursos.html      # recursos e demonstração interativa da Central
    sobre.html         # autoria, história do nome, curso e licença
    versoes.html       # histórico de versões e busca

## Como rodar

### Pré-requisitos

- Git, Python 3 e Node.js (versão LTS)

### Comandos

| Ação | Comando |
|---|---|
| Instalar dependências | Não se aplica |
| Rodar em desenvolvimento | `python3 -m http.server 8000` |
| Build | Não se aplica |
| Testes | `python3 -m unittest discover -s tests && node --test tests/*.test.mjs` |
| Lint | `npx prettier --check .` |

## Versão atual

1.1.1. O histórico completo está em [CHANGELOG.md](CHANGELOG.md).

## Este projeto foi criado com Urdume

<a href="https://github.com/gustavoguanabara/urdume"><picture><source media="(prefers-color-scheme: dark)" srcset="urdume/imgs/urdume-flat-light.png"><img src="urdume/imgs/urdume-flat-dark.png" width="80" align="left" alt="Símbolo do Urdume"></picture></a>

Este projeto foi especificado e construído com o **Urdume**, uma estrutura para criar software conversando com agentes de IA, com a especificação antes do código. O Urdume foi criado pelo professor Gustavo Guanabara, do Curso em Vídeo. [Conheça o Urdume](https://github.com/gustavoguanabara/urdume).

<br clear="left">
