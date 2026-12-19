# Site oficial do Urdume (urdume.dev)

Porta de entrada clara e acessível do Urdume para curiosos, alunos e usuários atuais, sem exigir familiaridade com o GitHub. O site explica o projeto em linguagem simples, orienta os primeiros passos, mantém o histórico de versões atualizado e reúne os downloads gratuitos do pacote e dos ebooks.

## Para quem é

- **Curioso ou aluno iniciante:** entende em segundos o que é o Urdume, confere o que precisa instalar antes e segue os primeiros passos para começar no computador.
- **Usuário atual do Urdume:** acompanha as novidades de cada versão, consulta dúvidas frequentes ou documentação resumida e baixa o pacote e o manual certos.
- **Mantenedor:** publica novas versões com atualização rápida e conferência prévia de que todos os endereços de download abrem sem login.

## Tecnologias

- HTML5, CSS3 e JavaScript (ES2022) puros
- GitHub Pages (hospedagem estática com HTTPS)
- Python 3 (`unittest` e script de validação pré-publicação)
- Node.js LTS (`node --test`)
- SVG, imagens WebP/AVIF e fontes livres em `woff2` auto-hospedadas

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

## Este projeto foi criado com Urdume

<a href="https://github.com/gustavoguanabara/urdume"><picture><source media="(prefers-color-scheme: dark)" srcset="urdume/imgs/urdume-flat-light.png"><img src="urdume/imgs/urdume-flat-dark.png" width="80" align="left" alt="Símbolo do Urdume"></picture></a>

Este projeto foi especificado e construído com o **Urdume**, uma estrutura para criar software conversando com agentes de IA, com a especificação antes do código. O Urdume foi criado pelo professor Gustavo Guanabara, do Curso em Vídeo. [Conheça o Urdume](https://github.com/gustavoguanabara/urdume).

<br clear="left">
