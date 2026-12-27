import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (module, locale) => new Map(readFileSync(new URL(`../../apps/shared/localization/catalogs/${module}/${locale}.tsv`, import.meta.url), 'utf8')
  .split('\n').filter(Boolean).map((line) => line.split('\t')));

describe('PullTurn brand in displayed catalog strings', () => {
  it.each(['pt-BR', 'en', 'es'])('names the product PullTurn in %s titles, header and footer', (locale) => {
    const panel = read('panel', locale);
    for (const key of ['panel.document.title', 'panel.brand.home', 'panel.footer.brand']) {
      expect(panel.get(key), key).toContain('PullTurn');
      expect(panel.get(key), key).not.toMatch(/Fila Local|Local Queue|Cola local/i);
    }
    expect(read('overlay', locale).get('overlay.document.title')).toBe('PullTurn');
  });
});
