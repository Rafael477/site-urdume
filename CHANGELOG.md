# Histórico de versões

Todas as mudanças relevantes deste projeto são registradas aqui.

## [Não lançado]

### Adicionado

- Página inicial responsiva com abertura em ondas, conversa demonstrativa (pausar, continuar, repetir e ler texto completo) e tear interativo com as seis etapas do método.
- Alternância entre tema claro e escuro (salva apenas no aparelho), incluindo o painel da conversa demonstrativa.
- Controle global para pausar ou retomar todas as animações e suporte automático à preferência de menos movimento do aparelho.
- Logos, ícone do navegador e fontes/ícones locais em formato `woff2`, sem requisições a servidores externos.
- Testes automatizados de lógica e de verificação da página inicial.
- Página de Documentação com pacote oficial (`urdume-v6_1_0.zip`), aviso e cópia de endereço para celular (com fallback selecionável), pré-requisitos, primeiros passos numerados e estante de ebooks (manual em PDF e livro *guIA* marcado como em breve).
- Página de Versões (`versoes.html`) com linha do tempo vertical, ordenação numérica, busca por palavra, aviso de estado vazio, destaque da última versão na página inicial e atualização dinâmica a partir de `data/versions.json` (com fallback para os lançamentos no GitHub).
- Script de validação pré-publicação (`scripts/validate_site.py`) e workflow do GitHub Actions (`.github/workflows/deploy.yml`) que bloqueia a publicação se houver erro nos testes, versão inválida ou link de download inacessível sem login.

## [0.1.0] - 2026-12-19

Início do projeto.
