// Maths in answers: LaTeX the model writes renders as KaTeX instead of raw source, in every delimiter style the
// model uses, while money in prose is never mistaken for maths.
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Markdown, normalizeMath } from '../Markdown';

const render = (text: string) => renderToStaticMarkup(<Markdown text={text} />);

describe('maths rendering', () => {
  it('renders $$ ... $$ inline', () => {
    const html = render('The price is $$x^2 + 1$$ today.');
    expect(html).toContain('class="katex"');
    expect(html).not.toContain('language-math');
  });

  it('renders a $$ ... $$ block as a formula, not a code block', () => {
    const html = render('$$\\frac{100}{1.10}$$');
    expect(html).toContain('class="katex"');
    expect(html).not.toContain('<pre');
  });

  it('renders \\[ ... \\] display maths', () => {
    const html = render('\\[ \\text{Spot} = \\frac{100}{1.10} \\]');
    expect(html).toContain('class="katex"');
    expect(html).not.toContain('katex-error');
  });

  it('renders \\( ... \\) inline maths', () => {
    const html = render('Use \\(r = \\frac{100}{1.10}\\) here.');
    expect(html).toContain('class="katex"');
    expect(html).not.toContain('katex-error');
  });

  it('renders a bare [ ... ] block holding LaTeX, dollar amount inside and all', () => {
    const html = render('[ \\text{Spot price} = \\frac{100}{1.10} = $90.91 ]');
    expect(html).toContain('class="katex"');
    expect(html).not.toContain('katex-error');
  });

  it('never turns money in prose into maths', () => {
    const html = render('Wants $5 to $6k a month, about $70,000 a year.');
    expect(html).not.toContain('katex');
    expect(html).toContain('$5 to $6k a month');
  });
});

describe('normalizeMath', () => {
  it('leaves ordinary bracketed text alone', () => {
    expect(normalizeMath('[see page 3 for the table]')).toBe('[see page 3 for the table]');
  });

  it('leaves text without maths byte for byte', () => {
    const text = 'Plain answer.\n\nTwo paragraphs, one with $5 in it.';
    expect(normalizeMath(text)).toBe(text);
  });
});
