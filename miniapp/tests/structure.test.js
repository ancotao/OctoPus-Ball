import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const miniappRoot = path.resolve(process.cwd(), 'miniapp');
const appJson = JSON.parse(
  fs.readFileSync(path.join(miniappRoot, 'app.json'), 'utf8'),
);

describe('miniapp structure', () => {
  it('contains required mini program root files', () => {
    ['app.json', 'app.js', 'app.wxss', 'project.config.json', 'sitemap.json'].forEach((file) => {
      expect(fs.existsSync(path.join(miniappRoot, file))).toBe(true);
    });
  });

  it('has js/json/wxml/wxss files for every declared page', () => {
    appJson.pages.forEach((pagePath) => {
      ['.js', '.json', '.wxml', '.wxss'].forEach((ext) => {
        expect(fs.existsSync(path.join(miniappRoot, `${pagePath}${ext}`))).toBe(true);
      });
    });
  });
});
