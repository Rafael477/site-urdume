from pathlib import Path
import re
import unittest

APP_ROOT = Path(__file__).resolve().parent.parent
DOCS_HTML = APP_ROOT / 'documentacao.html'
INDEX_HTML = APP_ROOT / 'index.html'


class DocsHtmlTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = DOCS_HTML.read_text(encoding='utf-8')
        cls.index = INDEX_HTML.read_text(encoding='utf-8')

    def test_exibe_prerequisitos_e_ferramentas_sem_sugerir_parceria(self):
        for req in ['Git', 'Node.js (LTS)', 'Python 3', 'Claude Code', 'Codex', 'Grok Build', 'Antigravity']:
            self.assertIn(req, self.html)
        self.assertIn('não há parceria oficial', self.html)

    def test_exibe_primeiros_passos_numerados(self):
        for step in ['01', '02', '03', '04']:
            self.assertIn(f'<span class="step-num">{step}</span>', self.html)
        self.assertIn('tools/central.html', self.html)

    def test_nao_usa_framework_para_se_referir_ao_urdume(self):
        lower = self.html.lower()
        self.assertIsNone(re.search(r'urdume.{0,30}framework', lower))
        self.assertIn('scaffold', lower)

    def test_exibe_aviso_celular_e_campo_copiavel(self):
        self.assertIn('Está no celular? O pacote é para usar no computador.', self.html)
        self.assertIn('id="package-url-input"', self.html)
        self.assertIn('id="copy-url-btn"', self.html)
        self.assertIn('readonly', self.html)
        self.assertIn('id="mobile-package-alert"', self.html)
        self.assertIn('hidden', self.html.split('id="mobile-package-alert"', 1)[1].split('>', 1)[0])

    def test_exibe_estante_com_manual_e_livro_guia(self):
        self.assertIn('Manual do Urdume', self.html)
        self.assertIn('Manual indisponível no momento', self.html)
        self.assertIn('Vibe Coding Sensato: guIA do Desenvolvedor Moderno', self.html)
        self.assertIn('Pacote temporariamente indisponível', self.html)
        self.assertNotIn('releases/download', self.html)
        self.assertNotIn('/archive/', self.html)

    def test_livro_guia_aparece_em_breve_sem_link_quebrado(self):
        self.assertIn('Em breve (PDF em revisão)', self.html)
        self.assertIn('disabled aria-disabled="true"', self.html)

    def test_navegacao_conecta_inicio_e_documentacao(self):
        self.assertIn('href="documentacao.html"', self.index)
        self.assertIn('href="index.html"', self.html)

    def test_nao_usa_cdns_externos(self):
        for item in ['cdn.tailwindcss.com', 'fonts.googleapis.com', 'fonts.gstatic.com']:
            self.assertNotIn(item, self.html)


if __name__ == '__main__':
    unittest.main()
