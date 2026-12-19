from pathlib import Path
import re
import unittest

APP_ROOT = Path(__file__).resolve().parent.parent
PUBLIC_PAGES = [
    'index.html',
    'recursos.html',
    'documentacao.html',
    'versoes.html',
    'faq.html',
    'sobre.html',
]
ALL_NEW_PAGES = ['recursos.html', 'faq.html', 'sobre.html', '404.html']


class InnerPagesTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.pages = {
            name: (APP_ROOT / name).read_text(encoding='utf-8')
            for name in PUBLIC_PAGES + ['404.html']
        }

    def test_recursos_exibe_quatro_ferramentas_sem_esconder_no_html(self):
        html = self.pages['recursos.html']
        for panel_id, label in [
            ('panel-planejar', 'Planejar'),
            ('panel-acompanhar', 'Acompanhar'),
            ('panel-assistir', 'Assistir'),
            ('panel-aprender', 'Aprender'),
        ]:
            marker = f'id="{panel_id}" class="tab-panel" role="tabpanel"'
            self.assertIn(marker, html)
            self.assertNotIn(f'{marker} hidden', html)
            self.assertIn(f'<h3>{label}</h3>', html)

    def test_recursos_possui_capturas_claro_escuro_com_alt(self):
        html = self.pages['recursos.html']
        for name in [
            'captura-planejador',
            'captura-central',
            'captura-assistir',
            'captura-arvore-aprendizado',
        ]:
            for suffix in ['', '-dark']:
                rel = f'assets/images/{name}{suffix}.webp'
                self.assertIn(f'src="{rel}"', html)
                self.assertTrue((APP_ROOT / rel).is_file(), f'imagem ausente: {rel}')
        self.assertGreaterEqual(html.count('class="capture-img capture-img-light"'), 4)
        self.assertGreaterEqual(html.count('class="capture-img capture-img-dark"'), 4)
        self.assertNotIn('class="image-placeholder"', html)

    def test_navegacao_conecta_todas_as_paginas_publicas(self):
        expected_links = [
            'href="index.html"',
            'href="recursos.html"',
            'href="documentacao.html"',
            'href="versoes.html"',
            'href="faq.html"',
            'href="sobre.html"',
        ]
        for page_name in PUBLIC_PAGES:
            html = self.pages[page_name]
            nav_block = html.split('<nav class="main-nav"', 1)[1].split('</nav>', 1)[0]
            for link in expected_links:
                self.assertIn(link, nav_block, f'{link} ausente na navegacao de {page_name}')

    def test_sobre_apresenta_autoria_historia_curso_e_licenca(self):
        html = self.pages['sobre.html']
        for expected in [
            'Gustavo Guanabara',
            'Curso em Vídeo',
            'A história do nome',
            "you're doomed",
            'Vibe coding sensato',
            'Licença Apache 2.0',
            'LICENSE',
            'NOTICE',
            'Nome e símbolo',
        ]:
            self.assertIn(expected, html)

    def test_faq_cobre_quatro_duvidas_recorrentes(self):
        faq = self.pages['faq.html']
        for question in [
            'O que é o Urdume e para que serve?',
            'Como começar e o que instalar primeiro?',
            'Qual arquivo ou versão baixar?',
            'É gratuito? Com quais ferramentas funciona?',
        ]:
            self.assertIn(question, faq)
        self.assertGreaterEqual(faq.count('<details class="faq-item"'), 4)
        index = self.pages['index.html']
        self.assertIn('id="faq-resumo"', index)
        self.assertIn('href="faq.html"', index)

    def test_faq_possui_foco_visivel_nao_cortado(self):
        pages_css = (APP_ROOT / 'css' / 'pages.css').read_text(encoding='utf-8')
        self.assertIn('.faq-question:focus-visible', pages_css)
        self.assertIn('outline-offset: -3px;', pages_css)

    def test_paginas_internas_nao_usam_framework_para_o_urdume(self):
        bad_patterns = [
            r'urdume.{0,30}framework',
            r'um framework artesanal',
            r'framework que organiza',
        ]
        for page_name in ALL_NEW_PAGES:
            lower = self.pages[page_name].lower()
            for pattern in bad_patterns:
                self.assertIsNone(
                    re.search(pattern, lower),
                    f'Padrao proibido ({pattern}) em {page_name}',
                )
            for cdn in ['cdn.tailwindcss.com', 'fonts.googleapis.com', 'fonts.gstatic.com']:
                self.assertNotIn(cdn, self.pages[page_name], f'CDN proibido ({cdn}) em {page_name}')

    def test_pagina_404_tem_mensagem_bem_humorada_e_volta_ao_inicio(self):
        html = self.pages['404.html']
        self.assertIn('Esse fio se soltou do tear', html)
        self.assertIn('Voltar para o início', html)
        self.assertIn('href="index.html"', html)
        self.assertIn('name="robots" content="noindex"', html)

    def test_paginas_publicas_possuem_metadados_de_compartilhamento(self):
        required = [
            'property="og:title"',
            'property="og:description"',
            'property="og:type" content="website"',
            'property="og:url"',
            'property="og:image" content="https://urdume.dev/assets/logo.png"',
            'name="twitter:card" content="summary"',
        ]
        for page_name in PUBLIC_PAGES:
            html = self.pages[page_name]
            for tag in required:
                self.assertIn(tag, html, f'Metadado ausente ({tag}) em {page_name}')


if __name__ == '__main__':
    unittest.main()
