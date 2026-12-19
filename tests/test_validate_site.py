import json
from pathlib import Path
import tempfile
import unittest

import sys

APP_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(APP_ROOT / 'scripts'))

import validate_site  # noqa: E402


class ValidateSiteTests(unittest.TestCase):
    def test_rejeita_nao_lancado_e_versoes_incompletas(self):
        payload = {
            'versoes': [
                {
                    'numero': 'Não lançado',
                    'data': '2026-12-20',
                    'pacote': 'https://github.com/gustavoguanabara/urdume/releases/download/v6.2.0/urdume-v6_2_0.zip',
                },
                {
                    'numero': '6.1.0',
                    'data': '',
                    'pacote': 'https://github.com/gustavoguanabara/urdume/releases/download/v6.1.0/urdume-v6_1_0.zip',
                },
                {
                    'numero': '6.0.0',
                    'data': '2026-12-10',
                    'pacote': 'https://github.com/gustavoguanabara/urdume/archive/refs/tags/v6.0.0.zip',
                },
            ]
        }
        valid, errors = validate_site.validate_versions_payload(payload)
        self.assertEqual(valid, [])
        self.assertEqual(len(errors), 3)

    def test_bloqueia_link_que_falha_ou_exige_login(self):
        code, messages = validate_site.validate_site(
            APP_ROOT / 'data' / 'versions.json',
            check_links=True,
            url_checker=lambda url: (
                (False, 'redirecionou para login') if url.endswith('.zip') else (False, 'HTTP 404')
            ),
        )
        self.assertEqual(code, 1)
        joined = '\n'.join(messages)
        self.assertIn('link inacessivel sem login', joined)
        self.assertIn('redirecionou para login', joined)
        self.assertIn('HTTP 404', joined)

    def test_aprova_arquivo_valido_com_links_publicos(self):
        code, messages = validate_site.validate_site(
            APP_ROOT / 'data' / 'versions.json',
            check_links=True,
            url_checker=lambda url: (True, 'HTTP 200'),
        )
        self.assertEqual(code, 0)
        self.assertTrue(any('OK:' in msg for msg in messages))

    def test_rejeita_json_invalido(self):
        with tempfile.TemporaryDirectory() as tmp:
            bad = Path(tmp) / 'versions.json'
            bad.write_text('{broken', encoding='utf-8')
            code, messages = validate_site.validate_site(bad)
            self.assertEqual(code, 1)
            self.assertIn('JSON invalido', messages[0])


if __name__ == '__main__':
    unittest.main()
