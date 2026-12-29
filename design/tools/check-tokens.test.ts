import { describe, expect, test } from 'bun:test';
import { checkCss, validateTokens } from './check-tokens';

const colorToken = (value: unknown = { colorSpace: 'srgb', components: [1, 0, 0], hex: '#ff0000' }) => ({
    $value: value,
    $type: 'color',
});

describe('validateTokens', () => {
    test('accepts valid DTCG values', () => {
        const doc = {
            color: { primary: colorToken() },
            font: {
                body: { $value: ['Lato', 'Helvetica Neue', 'sans-serif'], $type: 'fontFamily' },
            },
            shadow: {
                md: {
                    $value: [
                        {
                            color: { colorSpace: 'srgb', components: [0, 0, 0], alpha: 0.1, hex: '#000000' },
                            offsetX: { value: 0, unit: 'px' },
                            offsetY: { value: 4, unit: 'px' },
                            blur: { value: 6, unit: 'px' },
                            spread: { value: -1, unit: 'px' },
                        },
                    ],
                    $type: 'shadow',
                },
            },
            motion: {
                ease: { $value: [0.4, 0, 0.2, 1], $type: 'cubicBezier' },
                fast: { $value: { value: 150, unit: 'ms' }, $type: 'duration' },
            },
            type: {
                line: { $value: 1.5, $type: 'number' },
                weight: { $value: 700, $type: 'fontWeight' },
            },
        };
        expect(validateTokens(doc)).toEqual([]);
    });

    test('rejects a token with $type string', () => {
        const failures = validateTokens({
            aspect: { video: { $value: '16 / 9', $type: 'string' } },
        });
        expect(failures.some((failure) => failure.includes('invalid $type "string"'))).toBe(true);
    });

    test('rejects a shadow given as a CSS string', () => {
        const failures = validateTokens({
            shadow: {
                md: {
                    $value: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                    $type: 'shadow',
                },
            },
        });
        expect(failures.some((failure) => failure.includes('shadow object'))).toBe(true);
    });

    test('rejects a dimension given as a CSS string', () => {
        const failures = validateTokens({
            space: { 4: { $value: '1rem', $type: 'dimension' } },
        });
        expect(failures.some((failure) => failure.includes('dimension value must be an object'))).toBe(true);
    });

    test('rejects a comma-separated font stack in a single fontFamily string', () => {
        const failures = validateTokens({
            font: {
                body: { $value: '"Lato", "Helvetica Neue", sans-serif', $type: 'fontFamily' },
            },
        });
        expect(failures.some((failure) => failure.includes('not a single font name'))).toBe(true);
    });

    test('rejects a cubicBezier with an x coordinate outside [0, 1]', () => {
        const failures = validateTokens({
            motion: { ease: { $value: [1.2, 0, 0.2, 1], $type: 'cubicBezier' } },
        });
        expect(failures.some((failure) => failure.includes('x coordinate must be in [0, 1]'))).toBe(true);
    });

    test('rejects a broken alias', () => {
        const failures = validateTokens({
            color: { text: { $value: '{color.missing}', $type: 'color' } },
        });
        expect(failures.some((failure) => failure.includes('broken alias'))).toBe(true);
    });

    test('rejects a name that contains a period', () => {
        const failures = validateTokens({
            space: { '0.5': { $value: { value: 0.125, unit: 'rem' }, $type: 'dimension' } },
        });
        expect(failures.some((failure) => failure.includes('invalid token or group name'))).toBe(true);
    });
});

describe('checkCss', () => {
    const doc = {
        color: {
            primary: {
                $value: { colorSpace: 'srgb', components: [1, 0, 0], hex: '#ff0000' },
                $type: 'color',
                $extensions: { 'org.hobokengrace': { cssVar: '--hg-color-primary' } },
            },
        },
    };

    test('accepts matching CSS custom properties', () => {
        expect(checkCss(doc, ':root { --hg-color-primary: #ff0000; }')).toEqual([]);
    });

    test('rejects a CSS value that does not match the JSON token', () => {
        const failures = checkCss(doc, ':root { --hg-color-primary: #00ff00; }');
        expect(failures.some((failure) => failure.includes('CSS mismatch for --hg-color-primary'))).toBe(true);
    });

    test('rejects a CSS token missing from JSON and a JSON cssVar missing from CSS', () => {
        const failures = checkCss(doc, ':root { --hg-space-4: 1rem; }');
        expect(failures.some((failure) => failure.includes('has no JSON token with cssVar --hg-space-4'))).toBe(true);
        expect(failures.some((failure) => failure.includes('does not define it'))).toBe(true);
    });
});
