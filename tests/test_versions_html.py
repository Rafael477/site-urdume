import json
from pathlib import Path
import unittest

APP_ROOT = Path(__file__).resolve().parent.parent
VERSOES_HTML = APP_ROOT / 'versoes.html'
INDEX_HTML = APP_ROOT / 'index.html'
DOCS_HTML = APP_ROOT / 'documentacao.html'
DEPLOY_YML = APP_ROOT / '.github' / 'workflows' / 'deploy.yml'


class VersionsHtmlTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.versoes = VERSOES_HTML.read_text(encoding='utf-8')
        cls.index = INDEX_HTML.read_text(encoding='utf-8')
        cls.docs = DOCS_HTML.read_text(encoding='utf-8')
        cls.versions_json = json.loads((APP_ROOT / 'data' / 'versions.json').read_text(encoding='utf-8'))

    def test_inicio_possui_destaque_de_novidades_da_ultima_versao(self):
        self.assertIn('Novidades da última versão', self.index)
        self.assertIn('id="latest-release-card"', self.index)
        self.assertIn('href="versoes.html"', self.index)
        self.assertIn('href="versoes.html"', self.docs)

    def test_fallbacks_apontam_para_informacao_local_de_disponibilidade(self):
        self.assertIn('href="documentacao.html#pacote"', self.versoes)
        self.assertIn('href="documentacao.html#pacote"', self.index)
        self.assertIn('id="versions-error"', self.versoes)

    def test_versoes_html_possui_busca_estado_vazio_e_zero_cdns(self):
        self.assertIn('id="versions-search"', self.versoes)
        self.assertIn('id="versions-empty"', self.versoes)
        self.assertIn('Ver todas as versões', self.versoes)
        for item in ['cdn.tailwindcss.com', 'fonts.googleapis.com', 'fonts.gstatic.com']:
            self.assertNotIn(item, self.versoes)

    def test_versions_json_contem_6_1_0_real(self):
        self.assertEqual(self.versions_json['versoes'][0]['numero'], '6.1.0')
        self.assertEqual(self.versions_json['versoes'][0]['data'], '2026-12-18')
        self.assertIsNone(self.versions_json['versoes'][0]['pacote'])
        self.assertIsNone(self.versions_json['versoes'][0]['manual'])
        self.assertNotIn('releases/download', self.docs)
        self.assertIn('Download indisponível no momento', self.docs)

    def test_workflow_valida_testes_e_links_antes_do_deploy(self):
        yml = DEPLOY_YML.read_text(encoding='utf-8')
        self.assertIn('python3 -m unittest discover -s tests', yml)
        self.assertIn('node --test tests/*.test.mjs', yml)
        self.assertIn('python3 scripts/validate_site.py --check-links', yml)
        self.assertIn('needs: validate', yml)


if __name__ == '__main__':
    unittest.main()
