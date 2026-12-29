import { describe, expect, test } from 'bun:test';
import { checkTokens, definedNames, usedNames } from './check-tokens';

const tokens = ':root {\n    --hg-color-text: #202526;\n    --hg-space-2_5: 0.625rem;\n}\n';

describe('definedNames', () => {
    test('reads custom property names, including underscores', () => {
        expect(definedNames(tokens)).toEqual(['--hg-color-text', '--hg-space-2_5']);
    });
});

describe('usedNames', () => {
    test('finds names in var() and in prose', () => {
        expect(usedNames('color: var(--hg-color-text); see `--hg-space-2_5`.')).toEqual(['--hg-color-text', '--hg-space-2_5']);
    });

    test('ignores a bare prefix such as --hg-line-<role>', () => {
        expect(usedNames('Line heights are --hg-line-<role>.')).toEqual([]);
    });
});

describe('checkTokens', () => {
    test('passes when every name is defined', () => {
        expect(checkTokens(tokens, [{ path: 'a.html', text: 'var(--hg-color-text)' }])).toEqual([]);
    });

    test('reports an undefined name once per file', () => {
        const problems = checkTokens(tokens, [{ path: 'a.html', text: 'var(--hg-duration-150) var(--hg-duration-150)' }]);
        expect(problems).toEqual([{ file: 'a.html', message: '--hg-duration-150 is not defined in tokens.css' }]);
    });

    test('reports a duplicate definition', () => {
        const problems = checkTokens(tokens + ':root { --hg-color-text: #000; }', []);
        expect(problems).toEqual([{ file: 'tokens.css', message: '--hg-color-text is defined twice' }]);
    });
});