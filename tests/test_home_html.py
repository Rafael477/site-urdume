from pathlib import Path
import re
import unittest

APP_ROOT = Path(__file__).resolve().parent.parent
INDEX_HTML = APP_ROOT / 'index.html'
FONTS_DIR = APP_ROOT / 'assets' / 'fonts'


class HomeHtmlTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = INDEX_HTML.read_text(encoding='utf-8')

    def test_exibe_frase_principal_explicacao_e_botao_para_comecar(self):
        self.assertIn('O fio que segura a vibe.', self.html)
        self.assertIn('Começar agora', self.html)
        self.assertIn('v6.1.0 · ver versões', self.html)
        self.assertIn('Vida longa e próspera', self.html)

    def test_nao_usa_framework_para_se_referir_ao_urdume(self):
        bad_patterns = [
            r'urdume.{0,30}framework',
            r'um framework artesanal',
            r'framework que organiza',
        ]
        lower = self.html.lower()
        for pattern in bad_patterns:
            self.assertIsNone(re.search(pattern, lower), f'Padrao proibido encontrado: {pattern}')
        self.assertIn('scaffold', lower)

    def test_texto_completo_da_conversa_esta_presente_no_html(self):
        self.assertIn('1 · O pedido', self.html)
        self.assertIn('2 · A especificação (urdume)', self.html)
        self.assertIn('3 · O código (trama)', self.html)
        self.assertIn('Ler texto completo', self.html)

    def test_exibe_as_seis_etapas_do_metodo_na_ordem_correta(self):
        stages = ['Por quê', 'O quê', 'Regras', 'Como', 'Visual', 'Construção']
        positions = []
        for stage in stages:
            marker = f'<span class="stage-title">{stage}</span>'
            pos = self.html.find(marker)
            self.assertGreater(pos, -1, f'Etapa ausente: {stage}')
            positions.append(pos)
        self.assertEqual(positions, sorted(positions), 'As 6 etapas estao fora de ordem')

    def test_nao_exibe_link_de_planejador_online(self):
        hero_section = self.html.split('<section class="hero">', 1)[1].split('</section>', 1)[0]
        self.assertNotIn('Conhecer o planejador', self.html)
        self.assertNotIn('Abre fora de urdume.dev (GitHub)', hero_section)

    def test_nao_hospeda_planejador_interno_em_app(self):
        self.assertFalse((APP_ROOT / 'planejador.html').exists())
        self.assertFalse((APP_ROOT / 'planejamento.html').exists())

    def test_nao_usa_cdns_externos_de_estilos_ou_fontes(self):
        forbidden = [
            'cdn.tailwindcss.com',
            'fonts.googleapis.com',
            'fonts.gstatic.com',
            'data:image/png;base64,',
        ]
        for item in forbidden:
            self.assertNotIn(item, self.html, f'Recurso externo ou inline proibido: {item}')

    def test_fontes_locais_possuem_licencas(self):
        expected_licenses = {
            'barlow-condensed': 'OFL.txt',
            'lora': 'OFL.txt',
            'source-code-pro': 'OFL.txt',
            'material-symbols-outlined': 'LICENSE.txt',
        }
        for folder, license_name in expected_licenses.items():
            self.assertTrue((FONTS_DIR / folder / license_name).is_file())
            self.assertTrue((FONTS_DIR / folder / 'fontes.css').is_file())

    def test_terminal_acompanha_tema_claro_e_escuro(self):
        tokens = (APP_ROOT / 'css' / 'tokens.css').read_text(encoding='utf-8')
        self.assertIn('--cor-terminal-fundo: #e6e2dc;', tokens)
        self.assertIn('--cor-terminal-fundo: #31302c;', tokens)

    def test_peso_inicial_da_pagina_fica_abaixo_de_1_5_mb(self):
        files = [
            INDEX_HTML,
            APP_ROOT / 'css' / 'tokens.css',
            APP_ROOT / 'css' / 'base.css',
            APP_ROOT / 'css' / 'home.css',
            APP_ROOT / 'js' / 'main.js',
            APP_ROOT / 'js' / 'theme.js',
            APP_ROOT / 'js' / 'motion.js',
            APP_ROOT / 'assets' / 'favicon.png',
            APP_ROOT / 'assets' / 'logo-header.png',
        ]
        for folder in FONTS_DIR.iterdir():
            if folder.is_dir():
                files.extend(folder.glob('*.woff2'))
                files.append(folder / 'fontes.css')

        total_bytes = sum(path.stat().st_size for path in files if path.is_file())
        self.assertLessEqual(total_bytes, 1_500_000, f'Peso inicial acima do limite: {total_bytes} bytes')


if __name__ == '__main__':
    unittest.main()
