#!/usr/bin/env python3
"""Valida data/versions.json e os enderecos publicos de download antes da publicacao."""

from __future__ import annotations

import argparse
import json
import re
import sys
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any, Callable

SEMVER_RE = re.compile(r'^\d+\.\d+\.\d+$')
DATE_RE = re.compile(r'^\d{4}-\d{2}-\d{2}$')
PACKAGE_RE = re.compile(
    r'^https://github\.com/[^/]+/[^/]+/releases/download/v\d+\.\d+\.\d+/urdume-v\d+_\d+_\d+\.zip$'
)
DEFAULT_VERSIONS_PATH = Path(__file__).resolve().parent.parent / 'data' / 'versions.json'


def validate_versions_payload(payload: Any) -> tuple[list[dict[str, Any]], list[str]]:
    errors: list[str] = []
    valid: list[dict[str, Any]] = []

    if not isinstance(payload, dict) or not isinstance(payload.get('versoes'), list):
        return [], ['Arquivo de versoes precisa conter a lista "versoes".']

    for idx, entry in enumerate(payload['versoes'], start=1):
        if not isinstance(entry, dict):
            errors.append(f'Entrada {idx}: formato invalido (esperado objeto).')
            continue

        numero = entry.get('numero')
        data = entry.get('data')
        pacote = entry.get('pacote')
        manual = entry.get('manual')

        if not isinstance(numero, str) or not SEMVER_RE.match(numero.strip()):
            errors.append(f'Entrada {idx}: numero ausente, invalido ou marcado como "Nao lancado" ({numero!r}).')
            continue

        if not isinstance(data, str) or not DATE_RE.match(data.strip()):
            errors.append(f'Versao {numero}: data ausente ou fora do formato AAAA-MM-DD ({data!r}).')
            continue

        if pacote is not None and (
            not isinstance(pacote, str)
            or '/archive/' in pacote.lower()
            or not PACKAGE_RE.match(pacote.strip())
        ):
            errors.append(f'Versao {numero}: URL de pacote invalida ({pacote!r}).')
            continue

        if manual is not None and (not isinstance(manual, str) or not manual.startswith('https://')):
            errors.append(f'Versao {numero}: URL de manual invalida ({manual!r}).')
            continue

        valid.append(entry)

    if not valid and not errors:
        errors.append('Nenhuma versao lancada encontrada em "versoes".')

    return valid, errors


def check_public_url(url: str, timeout: float = 10.0) -> tuple[bool, str]:
    req = urllib.request.Request(url, method='HEAD', headers={'User-Agent': 'urdume-site-check/1.0'})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            final_url = resp.geturl()
            status = getattr(resp, 'status', resp.getcode())
            if '/login' in final_url or 'github.com/login' in final_url:
                return False, f'redirecionou para login ({final_url})'
            if 200 <= status < 400:
                return True, f'HTTP {status}'
            return False, f'HTTP {status}'
    except urllib.error.HTTPError as exc:
        if exc.code == 405:
            req_get = urllib.request.Request(url, method='GET', headers={'User-Agent': 'urdume-site-check/1.0'})
            try:
                with urllib.request.urlopen(req_get, timeout=timeout) as resp:
                    final_url = resp.geturl()
                    if '/login' in final_url:
                        return False, f'redirecionou para login ({final_url})'
                    return True, f'HTTP {resp.getcode()}'
            except Exception as inner_exc:
                return False, f'erro HTTP ({inner_exc})'
        return False, f'HTTP {exc.code}'
    except Exception as exc:
        return False, f'falha de conexao ({exc})'


def validate_site(
    versions_path: Path = DEFAULT_VERSIONS_PATH,
    check_links: bool = False,
    url_checker: Callable[[str], tuple[bool, str]] = check_public_url,
) -> tuple[int, list[str]]:
    messages: list[str] = []
    if not versions_path.is_file():
        return 1, [f'ERRO: arquivo nao encontrado: {versions_path}']

    try:
        payload = json.loads(versions_path.read_text(encoding='utf-8'))
    except json.JSONDecodeError as exc:
        return 1, [f'ERRO: JSON invalido em {versions_path}: {exc}']

    valid, schema_errors = validate_versions_payload(payload)
    for err in schema_errors:
        messages.append(f'ERRO: {err}')

    if schema_errors or not valid:
        return 1, messages

    messages.append(f'OK: {len(valid)} versao(oes) valida(s) em {versions_path.name}.')

    if check_links:
        link_errors = 0
        seen: set[str] = set()
        for entry in valid:
            urls = [entry['pacote']] if entry.get('pacote') else []
            if entry.get('manual'):
                urls.append(entry['manual'])
            for url in urls:
                if url in seen:
                    continue
                seen.add(url)
                ok, detail = url_checker(url)
                if ok:
                    messages.append(f'OK: {url} ({detail})')
                else:
                    link_errors += 1
                    messages.append(f'ERRO: link inacessivel sem login: {url} ({detail})')
        if link_errors:
            return 1, messages

    return 0, messages


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description='Valida o arquivo de versoes e os links de download.')
    parser.add_argument('--versions', type=Path, default=DEFAULT_VERSIONS_PATH)
    parser.add_argument('--check-links', action='store_true')
    args = parser.parse_args(argv)

    code, messages = validate_site(args.versions, check_links=args.check_links)
    for line in messages:
        print(line)
    return code


if __name__ == '__main__':
    sys.exit(main())
