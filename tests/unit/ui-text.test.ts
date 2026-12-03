import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { UI_TEXT, ui } from '@/lib/ui-text';

describe('interface text dictionary', () => {
  it('has text in both languages for every entry', () => {
    // Each language may use a different subset of the values (numbers are formatted per locale), so only presence is checked.
    const empty = Object.entries(UI_TEXT).filter(([, [pt, en]]) => !pt.trim() !== !en.trim()).map(([key]) => key);
    expect(empty).toEqual([]);
  });

  it('returns the requested language and fills values in order', () => {
    const [key] = Object.entries(UI_TEXT).find(([, [pt]]) => pt.includes('{1}')) ?? [];
    expect(key).toBeDefined();
    const values = Array.from({ length: 10 }, (_, index) => `v${index}`);
    expect(ui(key as keyof typeof UI_TEXT, false, values)).not.toMatch(/\{\d+\}/);
    expect(ui(key as keyof typeof UI_TEXT, false, values)).toBe(UI_TEXT[key as keyof typeof UI_TEXT][0].replace(/\{(\d+)\}/g, (_, index: string) => `v${index}`));
  });

  it('keeps no inline pt/en text pairs in app, components or lib', () => {
    const files = execSync('git ls-files -co --exclude-standard app components lib', { encoding: 'utf8' }).split('\n').filter((file) => /\.tsx?$/.test(file) && !file.endsWith('.d.ts') && file !== 'lib/ui-text.ts');
    const english = /^(en|isEn|english|!pt|pt|isPt|locale === 'en'|locale === 'pt-BR'|locale !== 'en')$/;
    const isText = (node: ts.Node) => ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node) || ts.isTemplateExpression(node);
    // Language tags and number formats are code, not interface text.
    const isCode = (node: ts.Node) => (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) && /^[a-z]{2,3}(-[A-Za-z]{2,4})?$/.test(node.text);
    const found: string[] = [];
    for (const file of files) {
      const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
      const visit = (node: ts.Node) => {
        if (ts.isConditionalExpression(node) && english.test(node.condition.getText(source).trim()) && isText(node.whenTrue) && isText(node.whenFalse) && !(isCode(node.whenTrue) && isCode(node.whenFalse))) found.push(`${file}:${source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1}`);
        ts.forEachChild(node, visit);
      };
      visit(source);
    }
    expect(found).toEqual([]);
  });
});
