#!/usr/bin/env bun
/**
 * Validate design/tokens.json against the DTCG 2025.10 format and check that
 * design/tokens.css has the same tokens and values.
 *
 * Run with Bun from the hq repo:
 *   bun design/tools/check-tokens.ts
 *   bun design/tools/check-tokens.ts <tokens.json> [tokens.css]
 *
 * Dependency-free. Exits 1 with a readable list of failures, or 0 with a
 * one-line pass summary.
 */

import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

type Json = any;

const KNOWN_TYPES = [
    'color',
    'dimension',
    'fontFamily',
    'fontWeight',
    'duration',
    'cubicBezier',
    'number',
    'strokeStyle',
    'border',
    'transition',
    'shadow',
    'gradient',
    'typography',
] as const;

const FONT_WEIGHT_KEYWORDS = new Set([
    'thin',
    'hairline',
    'extra-light',
    'ultra-light',
    'light',
    'normal',
    'regular',
    'book',
    'medium',
    'semi-bold',
    'demi-bold',
    'bold',
    'extra-bold',
    'ultra-bold',
    'black',
    'heavy',
    'extra-black',
    'ultra-black',
]);

const STROKE_STYLES = new Set([
    'solid',
    'dashed',
    'dotted',
    'double',
    'groove',
    'ridge',
    'outset',
    'inset',
]);

const TOKEN_PROPERTIES = new Set([
    '$value',
    '$ref',
    '$type',
    '$description',
    '$extensions',
    '$deprecated',
]);

const GROUP_PROPERTIES = new Set([
    '$type',
    '$description',
    '$extensions',
    '$deprecated',
    '$extends',
    '$ref',
]);

type ComponentRange = { min: number; max: number; maxExclusive?: boolean };

const UNBOUNDED = { min: -Infinity, max: Infinity };
const UNIT_RANGE = { min: 0, max: 1 };
const PERCENT_RANGE = { min: 0, max: 100 };
const HUE_RANGE = { min: 0, max: 360, maxExclusive: true };

const COLOR_SPACES: Record<string, ComponentRange[]> = {
    srgb: [UNIT_RANGE, UNIT_RANGE, UNIT_RANGE],
    'srgb-linear': [UNIT_RANGE, UNIT_RANGE, UNIT_RANGE],
    hsl: [HUE_RANGE, PERCENT_RANGE, PERCENT_RANGE],
    hwb: [HUE_RANGE, PERCENT_RANGE, PERCENT_RANGE],
    lab: [PERCENT_RANGE, UNBOUNDED, UNBOUNDED],
    lch: [PERCENT_RANGE, { min: 0, max: Infinity }, HUE_RANGE],
    oklab: [UNIT_RANGE, UNBOUNDED, UNBOUNDED],
    oklch: [UNIT_RANGE, { min: 0, max: Infinity }, HUE_RANGE],
    'display-p3': [UNIT_RANGE, UNIT_RANGE, UNIT_RANGE],
    'a98-rgb': [UNIT_RANGE, UNIT_RANGE, UNIT_RANGE],
    'prophoto-rgb': [UNIT_RANGE, UNIT_RANGE, UNIT_RANGE],
    rec2020: [UNIT_RANGE, UNIT_RANGE, UNIT_RANGE],
    'xyz-d65': [UNIT_RANGE, UNIT_RANGE, UNIT_RANGE],
    'xyz-d50': [UNIT_RANGE, UNIT_RANGE, UNIT_RANGE],
};

export interface IndexedToken {
    path: string;
    token: Json;
    groupType?: string;
}

export interface TokenCollection {
    tokens: Map<string, IndexedToken>;
    failures: string[];
}

interface ValidationContext {
    label: string;
    tokens: Map<string, IndexedToken>;
    failures: string[];
}

function isPlainObject(value: unknown): value is Record<string, Json> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function show(value: unknown): string {
    if (typeof value === 'string') {
        const text = value.length > 70 ? `${value.slice(0, 67)}...` : value;
        return JSON.stringify(text);
    }
    if (Array.isArray(value)) return `array(${value.length})`;
    if (value === null) return 'null';
    if (typeof value === 'object') return 'object';
    return String(value);
}

function isAliasString(value: unknown): value is string {
    return typeof value === 'string' && /^\{[^{}]*\}$/.test(value);
}

function aliasPath(value: string): string {
    return value.slice(1, -1);
}

function isTokenObject(value: Record<string, Json>, root: Json): boolean {
    if ('$value' in value) return true;
    if (!('$ref' in value) || !Object.keys(value).every((key) => key.startsWith('$'))) return false;
    if (typeof value.$ref !== 'string') return true;
    if (value.$ref.includes('/$value')) return true;
    const resolved = resolveJsonPointer(root, value.$ref);
    // A $ref-only object pointing at a group is a group extension ($extends).
    if (resolved.found && isPlainObject(resolved.value) && !('$value' in resolved.value)) return false;
    return true;
}

function resolveJsonPointer(root: Json, pointer: string): { found: boolean; value?: Json } {
    if (pointer === '#') return { found: true, value: root };
    if (!pointer.startsWith('#/')) return { found: false };
    let current: Json = root;
    for (const raw of pointer.slice(2).split('/')) {
        const part = raw.replace(/~1/g, '/').replace(/~0/g, '~');
        if (Array.isArray(current)) {
            if (!/^(0|[1-9]\d*)$/.test(part)) return { found: false };
            const index = Number(part);
            if (index >= current.length) return { found: false };
            current = current[index];
        } else if (isPlainObject(current)) {
            if (!(part in current)) return { found: false };
            current = current[part];
        } else {
            return { found: false };
        }
    }
    return { found: true, value: current };
}

// Map a token-level JSON Pointer ("#/group/token" or "#/group/token/$value")
// to its token path. Property-level pointers (e.g. "#/group/token/$value/components/0")
// return undefined and rely on an explicit $type.
function pointerTokenPath(pointer: string): string | undefined {
    if (!pointer.startsWith('#/')) return undefined;
    const parts = pointer
        .slice(2)
        .split('/')
        .map((part) => part.replace(/~1/g, '/').replace(/~0/g, '~'));
    if (parts[parts.length - 1] === '$value') parts.pop();
    if (parts.length === 0 || parts.includes('$value')) return undefined;
    return parts.join('.');
}

function checkName(name: string): string | undefined {
    if (name.startsWith('$')) return 'names must not start with "$"';
    if (name.includes('.')) return 'names must not contain "."';
    if (name.includes('{') || name.includes('}')) return 'names must not contain "{" or "}"';
    return undefined;
}

/**
 * Walk tokens.json, collect tokens with their inherited group type, and check
 * structural rules that apply to both tokens and groups.
 */
export function collectTokens(doc: unknown, label = 'tokens.json'): TokenCollection {
    const tokens = new Map<string, IndexedToken>();
    const failures: string[] = [];

    if (!isPlainObject(doc)) {
        failures.push(`${label}: root must be a JSON object of token groups`);
        return { tokens, failures };
    }

    const visitGroup = (
        node: Record<string, Json>,
        pathParts: string[],
        inheritedType: string | undefined,
    ) => {
        const groupPath = pathParts.length === 0 ? '(root)' : pathParts.join('.');
        let groupType = inheritedType;

        // Read group properties first so token type inheritance does not depend
        // on key order in the JSON object.
        for (const key of Object.keys(node)) {
            // $root is a reserved token name inside a group, not a group property.
            if (!key.startsWith('$') || key === '$root') continue;
            const value = node[key];
            if (key === '$type') {
                if (typeof value !== 'string' || !(KNOWN_TYPES as readonly string[]).includes(value)) {
                    failures.push(
                        `${label}: group ${groupPath}: invalid group $type ${show(value)}; ` +
                            `DTCG 2025.10 has no such type`,
                    );
                } else {
                    groupType = value;
                }
            } else if (key === '$description') {
                if (typeof value !== 'string') {
                    failures.push(`${label}: group ${groupPath}: $description must be a string (got ${show(value)})`);
                }
            } else if (key === '$deprecated') {
                if (typeof value !== 'boolean' && typeof value !== 'string') {
                    failures.push(
                        `${label}: group ${groupPath}: $deprecated must be a boolean or a string (got ${show(value)})`,
                    );
                }
            } else if (key === '$ref') {
                if (typeof value !== 'string' || !value.startsWith('#')) {
                    failures.push(
                        `${label}: group ${groupPath}: $ref must be a JSON pointer string starting with "#" ` +
                            `(got ${show(value)})`,
                    );
                } else if (!resolveJsonPointer(doc, value).found) {
                    failures.push(
                        `${label}: group ${groupPath}: broken $ref ${JSON.stringify(value)}: no document target`,
                    );
                }
            } else if (!GROUP_PROPERTIES.has(key)) {
                failures.push(
                    `${label}: group ${groupPath}: unknown reserved property ${key} ` +
                        '(names must not start with "$")',
                );
            }
        }

        for (const key of Object.keys(node)) {
            if (key.startsWith('$') && key !== '$root') continue;
            const value = node[key];

            if (key === '$root') {
                if (!isPlainObject(value) || !isTokenObject(value, doc)) {
                    failures.push(`${label}: group ${groupPath}: $root must be a token object with $value or $ref`);
                    continue;
                }
                const childParts = [...pathParts, key];
                tokens.set(childParts.join('.'), {
                    path: childParts.join('.'),
                    token: value,
                    groupType,
                });
                continue;
            }

            const nameError = checkName(key);
            if (nameError) {
                failures.push(`${label}: group ${groupPath}: invalid token or group name ${JSON.stringify(key)}: ${nameError}`);
            }

            if (!isPlainObject(value)) {
                failures.push(`${label}: ${[...pathParts, key].join('.')}: must be a token or group object`);
                continue;
            }

            const childParts = [...pathParts, key];
            if (isTokenObject(value, doc)) {
                tokens.set(childParts.join('.'), {
                    path: childParts.join('.'),
                    token: value,
                    groupType,
                });
            } else {
                visitGroup(value, childParts, groupType);
            }
        }
    };

    visitGroup(doc, [], undefined);
    return { tokens, failures };
}

function tokenType(
    entry: IndexedToken,
    tokens: Map<string, IndexedToken>,
    seen = new Set<string>(),
): string | undefined {
    const own = entry.token.$type;
    if (typeof own === 'string') return own;
    const value = entry.token.$value;
    if (isAliasString(value)) {
        const targetPath = aliasPath(value);
        if (seen.has(entry.path)) return undefined;
        seen.add(entry.path);
        const target = tokens.get(targetPath);
        return target ? tokenType(target, tokens, seen) : undefined;
    }
    if (typeof entry.token.$ref === 'string') {
        const targetPath = pointerTokenPath(entry.token.$ref);
        if (!targetPath) return undefined;
        if (seen.has(entry.path)) return undefined;
        seen.add(entry.path);
        const target = tokens.get(targetPath);
        return target ? tokenType(target, tokens, seen) : undefined;
    }
    return entry.groupType;
}

function validateTokenCollection(collection: TokenCollection, doc: unknown, label: string): string[] {
    const { tokens, failures } = collection;
    const ctx: ValidationContext = { label, tokens, failures };

    const fail = (at: string, message: string) => {
        failures.push(`${at}: ${message}`);
    };

    const checkReference = (
        value: string,
        expectedType: string,
        at: string,
    ) => {
        const targetPath = aliasPath(value);
        if (targetPath.length === 0) {
            fail(at, `broken alias ${JSON.stringify(value)}: empty reference`);
            return;
        }
        const target = tokens.get(targetPath);
        if (!target) {
            fail(at, `broken alias ${JSON.stringify(value)}: no token at "${targetPath}"`);
            return;
        }
        const targetType = tokenType(target, tokens);
        if (targetType !== undefined && targetType !== expectedType) {
            fail(
                at,
                `alias ${JSON.stringify(value)} resolves to $type "${targetType}", expected "${expectedType}"`,
            );
        }
    };

    const checkFontName = (name: string, at: string, index?: number) => {
        const where = index === undefined ? at : `${at}[${index}]`;
        if (typeof name !== 'string') {
            fail(where, `fontFamily entries must be strings (got ${show(name)})`);
            return;
        }
        if (name.trim().length === 0) {
            fail(where, 'fontFamily entries must not be empty');
            return;
        }
        if (name.includes(',') || name.includes('"') || name.includes("'")) {
            fail(
                where,
                `fontFamily entry ${show(name)} is not a single font name; ` +
                    'use an array of font names for a stack',
            );
        }
    };

    const validateColor = (value: Json, at: string) => {
        if (isAliasString(value)) {
            checkReference(value, 'color', at);
            return;
        }
        if (!isPlainObject(value)) {
            fail(at, `color value must be an object with colorSpace and components (got ${show(value)})`);
            return;
        }
        const allowed = new Set(['colorSpace', 'components', 'alpha', 'hex']);
        for (const key of Object.keys(value)) {
            if (!allowed.has(key)) fail(at, `unexpected color property "${key}"`);
        }
        if (typeof value.colorSpace !== 'string') {
            fail(at, 'color.colorSpace is required and must be a string');
            return;
        }
        const ranges = COLOR_SPACES[value.colorSpace];
        if (!ranges) {
            fail(at, `unsupported colorSpace ${show(value.colorSpace)}`);
            return;
        }
        if (!Array.isArray(value.components)) {
            fail(at, 'color.components is required and must be an array');
            return;
        }
        if (value.components.length !== 3) {
            fail(at, `color.components must have 3 entries for ${value.colorSpace} (got ${value.components.length})`);
        } else {
            value.components.forEach((component: Json, index: number) => {
                if (component === 'none') return;
                if (typeof component !== 'number' || !Number.isFinite(component)) {
                    fail(`${at}.components[${index}]`, `color component must be a number or "none" (got ${show(component)})`);
                    return;
                }
                const range = ranges[index];
                const under = component < range.min;
                const over = range.maxExclusive ? component >= range.max : component > range.max;
                if (under || over) {
                    const maxText = range.maxExclusive ? `< ${range.max}` : `<= ${range.max}`;
                    fail(
                        `${at}.components[${index}]`,
                        `color component ${component} is out of range (${range.min} <= value ${maxText})`,
                    );
                }
            });
        }
        if (value.alpha !== undefined) {
            if (typeof value.alpha !== 'number' || !Number.isFinite(value.alpha) || value.alpha < 0 || value.alpha > 1) {
                fail(`${at}.alpha`, `color.alpha must be a number between 0 and 1 (got ${show(value.alpha)})`);
            }
        }
        if (value.hex !== undefined) {
            if (typeof value.hex !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(value.hex)) {
                fail(`${at}.hex`, `color.hex must be a 6-digit CSS hex color (got ${show(value.hex)})`);
            }
        }
        if (
            value.colorSpace === 'srgb' &&
            Array.isArray(value.components) &&
            value.components.length === 3 &&
            value.components.every((c: Json) => typeof c === 'number') &&
            typeof value.hex === 'string' &&
            /^#[0-9a-fA-F]{6}$/.test(value.hex)
        ) {
            const fromComponents =
                '#' +
                value.components
                    .map((c: number) => Math.round(c * 255).toString(16).padStart(2, '0'))
                    .join('');
            if (fromComponents !== value.hex.toLowerCase()) {
                fail(
                    `${at}.hex`,
                    `color.hex ${value.hex} does not match sRGB components (expected ${fromComponents})`,
                );
            }
        }
    };

    const validateDimension = (value: Json, at: string) => {
        if (isAliasString(value)) {
            checkReference(value, 'dimension', at);
            return;
        }
        if (!isPlainObject(value)) {
            fail(at, `dimension value must be an object { "value": number, "unit": "px" | "rem" } (got ${show(value)})`);
            return;
        }
        const allowed = new Set(['value', 'unit']);
        for (const key of Object.keys(value)) {
            if (!allowed.has(key)) fail(at, `unexpected dimension property "${key}"`);
        }
        if (typeof value.value !== 'number' || !Number.isFinite(value.value)) {
            fail(`${at}.value`, `dimension.value must be a number (got ${show(value.value)})`);
        }
        if (value.unit !== 'px' && value.unit !== 'rem') {
            fail(`${at}.unit`, `dimension.unit must be "px" or "rem" (got ${show(value.unit)})`);
        }
    };

    const validateDuration = (value: Json, at: string) => {
        if (isAliasString(value)) {
            checkReference(value, 'duration', at);
            return;
        }
        if (!isPlainObject(value)) {
            fail(at, `duration value must be an object { "value": number, "unit": "ms" | "s" } (got ${show(value)})`);
            return;
        }
        const allowed = new Set(['value', 'unit']);
        for (const key of Object.keys(value)) {
            if (!allowed.has(key)) fail(at, `unexpected duration property "${key}"`);
        }
        if (typeof value.value !== 'number' || !Number.isFinite(value.value)) {
            fail(`${at}.value`, `duration.value must be a number (got ${show(value.value)})`);
        }
        if (value.unit !== 'ms' && value.unit !== 's') {
            fail(`${at}.unit`, `duration.unit must be "ms" or "s" (got ${show(value.unit)})`);
        }
    };

    const validateFontFamily = (value: Json, at: string) => {
        if (isAliasString(value)) {
            checkReference(value, 'fontFamily', at);
            return;
        }
        if (typeof value === 'string') {
            checkFontName(value, at);
            return;
        }
        if (Array.isArray(value)) {
            if (value.length === 0) {
                fail(at, 'fontFamily array must contain at least one font name');
                return;
            }
            value.forEach((name, index) => checkFontName(name, at, index));
            return;
        }
        fail(at, `fontFamily value must be a font name string or an array of font names (got ${show(value)})`);
    };

    const validateFontWeight = (value: Json, at: string) => {
        if (isAliasString(value)) {
            checkReference(value, 'fontWeight', at);
            return;
        }
        if (typeof value === 'number') {
            if (!Number.isFinite(value) || value < 1 || value > 1000) {
                fail(at, `fontWeight number must be in the range [1, 1000] (got ${value})`);
            }
            return;
        }
        if (typeof value === 'string') {
            if (!FONT_WEIGHT_KEYWORDS.has(value)) {
                fail(at, `invalid fontWeight keyword ${show(value)}`);
            }
            return;
        }
        fail(at, `fontWeight value must be a number 1-1000 or a spec keyword (got ${show(value)})`);
    };

    const validateCubicBezier = (value: Json, at: string) => {
        if (isAliasString(value)) {
            checkReference(value, 'cubicBezier', at);
            return;
        }
        if (!Array.isArray(value) || value.length !== 4) {
            fail(at, `cubicBezier value must be an array of 4 numbers (got ${show(value)})`);
            return;
        }
        value.forEach((coordinate, index) => {
            if (typeof coordinate !== 'number' || !Number.isFinite(coordinate)) {
                fail(`${at}[${index}]`, `cubicBezier coordinate must be a number (got ${show(coordinate)})`);
                return;
            }
            if ((index === 0 || index === 2) && (coordinate < 0 || coordinate > 1)) {
                fail(`${at}[${index}]`, `cubicBezier x coordinate must be in [0, 1] (got ${coordinate})`);
            }
        });
    };

    const validateNumber = (value: Json, at: string) => {
        if (isAliasString(value)) {
            checkReference(value, 'number', at);
            return;
        }
        if (typeof value !== 'number' || !Number.isFinite(value)) {
            fail(at, `number value must be a JSON number (got ${show(value)})`);
        }
    };

    const validateStrokeStyle = (value: Json, at: string) => {
        if (isAliasString(value)) {
            checkReference(value, 'strokeStyle', at);
            return;
        }
        if (typeof value === 'string') {
            if (!STROKE_STYLES.has(value)) {
                fail(at, `invalid strokeStyle keyword ${show(value)}`);
            }
            return;
        }
        if (!isPlainObject(value)) {
            fail(at, `strokeStyle value must be a keyword or a { dashArray, lineCap } object (got ${show(value)})`);
            return;
        }
        const allowed = new Set(['dashArray', 'lineCap']);
        for (const key of Object.keys(value)) {
            if (!allowed.has(key)) fail(at, `unexpected strokeStyle property "${key}"`);
        }
        if (!Array.isArray(value.dashArray)) {
            fail(`${at}.dashArray`, 'strokeStyle.dashArray must be an array of dimensions');
        } else {
            value.dashArray.forEach((item: Json, index: number) => validateDimension(item, `${at}.dashArray[${index}]`));
        }
        if (!['round', 'butt', 'square'].includes(value.lineCap)) {
            fail(`${at}.lineCap`, `strokeStyle.lineCap must be "round", "butt", or "square" (got ${show(value.lineCap)})`);
        }
    };

    const validateShadowObject = (value: Json, at: string) => {
        if (isAliasString(value)) {
            checkReference(value, 'shadow', at);
            return;
        }
        if (!isPlainObject(value)) {
            fail(at, `shadow object must be an object with color, offsetX, offsetY, blur, and spread (got ${show(value)})`);
            return;
        }
        const allowed = new Set(['color', 'offsetX', 'offsetY', 'blur', 'spread', 'inset']);
        for (const key of Object.keys(value)) {
            if (!allowed.has(key)) fail(at, `unexpected shadow property "${key}"`);
        }
        for (const key of ['color', 'offsetX', 'offsetY', 'blur', 'spread']) {
            if (!(key in value)) fail(at, `shadow.${key} is required`);
        }
        if ('color' in value) validateColor(value.color, `${at}.color`);
        for (const key of ['offsetX', 'offsetY', 'blur', 'spread']) {
            if (key in value) validateDimension(value[key], `${at}.${key}`);
        }
        if (value.inset !== undefined && typeof value.inset !== 'boolean') {
            fail(`${at}.inset`, `shadow.inset must be a boolean (got ${show(value.inset)})`);
        }
    };

    const validateShadow = (value: Json, at: string) => {
        if (isAliasString(value)) {
            checkReference(value, 'shadow', at);
            return;
        }
        if (Array.isArray(value)) {
            if (value.length === 0) return; // empty shadow list renders as CSS none
            value.forEach((layer, index) => validateShadowObject(layer, `${at}[${index}]`));
            return;
        }
        validateShadowObject(value, at);
    };

    const validateBorder = (value: Json, at: string) => {
        if (isAliasString(value)) {
            checkReference(value, 'border', at);
            return;
        }
        if (!isPlainObject(value)) {
            fail(at, `border value must be an object with color, width, and style (got ${show(value)})`);
            return;
        }
        const allowed = new Set(['color', 'width', 'style']);
        for (const key of Object.keys(value)) {
            if (!allowed.has(key)) fail(at, `unexpected border property "${key}"`);
        }
        for (const key of ['color', 'width', 'style']) {
            if (!(key in value)) fail(at, `border.${key} is required`);
        }
        if ('color' in value) validateColor(value.color, `${at}.color`);
        if ('width' in value) validateDimension(value.width, `${at}.width`);
        if ('style' in value) validateStrokeStyle(value.style, `${at}.style`);
    };

    const validateTransition = (value: Json, at: string) => {
        if (isAliasString(value)) {
            checkReference(value, 'transition', at);
            return;
        }
        if (!isPlainObject(value)) {
            fail(at, `transition value must be an object with duration, delay, and timingFunction (got ${show(value)})`);
            return;
        }
        const allowed = new Set(['duration', 'delay', 'timingFunction']);
        for (const key of Object.keys(value)) {
            if (!allowed.has(key)) fail(at, `unexpected transition property "${key}"`);
        }
        for (const key of ['duration', 'delay', 'timingFunction']) {
            if (!(key in value)) fail(at, `transition.${key} is required`);
        }
        if ('duration' in value) validateDuration(value.duration, `${at}.duration`);
        if ('delay' in value) validateDuration(value.delay, `${at}.delay`);
        if ('timingFunction' in value) validateCubicBezier(value.timingFunction, `${at}.timingFunction`);
    };

    const validateGradient = (value: Json, at: string) => {
        if (isAliasString(value)) {
            checkReference(value, 'gradient', at);
            return;
        }
        if (!Array.isArray(value)) {
            fail(at, `gradient value must be an array of color stops (got ${show(value)})`);
            return;
        }
        value.forEach((stop, index) => {
            const stopAt = `${at}[${index}]`;
            if (isAliasString(stop)) {
                checkReference(stop, 'color', stopAt);
                return;
            }
            if (!isPlainObject(stop)) {
                fail(stopAt, `gradient stop must be an object with color and position (got ${show(stop)})`);
                return;
            }
            const allowed = new Set(['color', 'position']);
            for (const key of Object.keys(stop)) {
                if (!allowed.has(key)) fail(stopAt, `unexpected gradient stop property "${key}"`);
            }
            if (!('color' in stop)) fail(stopAt, 'gradient stop.color is required');
            if (!('position' in stop)) fail(stopAt, 'gradient stop.position is required');
            if ('color' in stop) validateColor(stop.color, `${stopAt}.color`);
            if ('position' in stop) validateNumber(stop.position, `${stopAt}.position`);
        });
    };

    const validateTypography = (value: Json, at: string) => {
        if (isAliasString(value)) {
            checkReference(value, 'typography', at);
            return;
        }
        if (!isPlainObject(value)) {
            fail(
                at,
                'typography value must be an object with fontFamily, fontSize, fontWeight, letterSpacing, and lineHeight ' +
                    `(got ${show(value)})`,
            );
            return;
        }
        const allowed = new Set(['fontFamily', 'fontSize', 'fontWeight', 'letterSpacing', 'lineHeight']);
        for (const key of Object.keys(value)) {
            if (!allowed.has(key)) fail(at, `unexpected typography property "${key}"`);
        }
        for (const key of ['fontFamily', 'fontSize', 'fontWeight', 'letterSpacing', 'lineHeight']) {
            if (!(key in value)) fail(at, `typography.${key} is required`);
        }
        if ('fontFamily' in value) validateFontFamily(value.fontFamily, `${at}.fontFamily`);
        if ('fontSize' in value) validateDimension(value.fontSize, `${at}.fontSize`);
        if ('fontWeight' in value) validateFontWeight(value.fontWeight, `${at}.fontWeight`);
        if ('letterSpacing' in value) validateDimension(value.letterSpacing, `${at}.letterSpacing`);
        if ('lineHeight' in value) validateNumber(value.lineHeight, `${at}.lineHeight`);
    };

    const validators: Record<string, (value: Json, at: string) => void> = {
        color: validateColor,
        dimension: validateDimension,
        duration: validateDuration,
        fontFamily: validateFontFamily,
        fontWeight: validateFontWeight,
        cubicBezier: validateCubicBezier,
        number: validateNumber,
        strokeStyle: validateStrokeStyle,
        shadow: validateShadow,
        border: validateBorder,
        transition: validateTransition,
        gradient: validateGradient,
        typography: validateTypography,
    };

    for (const entry of tokens.values()) {
        const at = `${label}: ${entry.path}`;
        const { token } = entry;

        for (const key of Object.keys(token)) {
            if (key.startsWith('$')) {
                if (!TOKEN_PROPERTIES.has(key)) fail(at, `unknown token property "${key}"`);
            } else {
                fail(at, `token objects must not contain non-reserved property "${key}"`);
            }
        }

        if ('$description' in token && typeof token.$description !== 'string') {
            fail(at, `$description must be a string (got ${show(token.$description)})`);
        }
        if (
            '$deprecated' in token &&
            typeof token.$deprecated !== 'boolean' &&
            typeof token.$deprecated !== 'string'
        ) {
            fail(at, `$deprecated must be a boolean or a string (got ${show(token.$deprecated)})`);
        }

        const isRefToken = '$ref' in token && !('$value' in token);
        if (isRefToken) {
            if (typeof token.$ref !== 'string' || !token.$ref.startsWith('#')) {
                fail(at, `$ref must be a JSON pointer string starting with "#" (got ${show(token.$ref)})`);
            } else if (!resolveJsonPointer(doc, token.$ref).found) {
                fail(at, `broken $ref ${JSON.stringify(token.$ref)}: no document target`);
            }
        }

        const ownType = token.$type;
        if (ownType !== undefined) {
            if (typeof ownType !== 'string') {
                fail(at, `$type must be a string (got ${show(ownType)})`);
            } else if (!(KNOWN_TYPES as readonly string[]).includes(ownType)) {
                fail(
                    at,
                    `invalid $type ${JSON.stringify(ownType)}: DTCG 2025.10 has no such type ` +
                        `(allowed: ${KNOWN_TYPES.join(', ')})`,
                );
            }
        }

        let type: string | undefined = typeof ownType === 'string' ? ownType : undefined;
        if (type === undefined) {
            if (isRefToken && typeof token.$ref === 'string') {
                const targetPath = pointerTokenPath(token.$ref);
                if (targetPath) {
                    const target = tokens.get(targetPath);
                    if (target) type = tokenType(target, tokens);
                }
                if (type === undefined && token.$ref.startsWith('#')) {
                    const resolved = resolveJsonPointer(doc, token.$ref);
                    if (resolved.found && isPlainObject(resolved.value) && typeof resolved.value.$type === 'string') {
                        type = resolved.value.$type;
                    }
                }
            } else if (isAliasString(token.$value)) {
                const targetPath = aliasPath(token.$value);
                const target = tokens.get(targetPath);
                if (target) type = tokenType(target, tokens);
            } else {
                type = entry.groupType;
            }
        }

        if (type === undefined) {
            fail(at, 'missing $type (no token $type, alias target type, or inherited group $type)');
            continue;
        }

        if (!(KNOWN_TYPES as readonly string[]).includes(type)) continue;
        if (isRefToken) {
            // JSON Pointer alias: the target is validated where it is defined;
            // there is no local $value shape to validate here.
            continue;
        }
        validators[type](token.$value, `${at}: $value`);
    }

    // Detect circular aliases on token values.
    for (const entry of tokens.values()) {
        const seen = new Set<string>();
        let current: IndexedToken | undefined = entry;
        while (current) {
            const value = current.token.$value;
            if (!isAliasString(value)) break;
            const targetPath = aliasPath(value);
            if (seen.has(targetPath)) {
                fail(`${label}: ${entry.path}`, `circular alias chain through ${JSON.stringify(value)}`);
                break;
            }
            seen.add(current.path);
            current = tokens.get(targetPath);
        }
    }

    return [...new Set(failures)];
}

/**
 * Validate every token in tokens.json. Returns a readable list of failures.
 */
export function validateTokens(doc: unknown, label = 'tokens.json'): string[] {
    return validateTokenCollection(collectTokens(doc, label), doc, label);
}

function stripCssComments(css: string): string {
    return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

function compactCss(value: string): string {
    return value
        .trim()
        .toLowerCase()
        .replace(/\s+/g, '')
        .replace(/(^|[^0-9.])0(?:px|rem)(?![a-z])/g, (_match, before: string) => `${before}0`);
}

function renderColorCss(color: Json): string | undefined {
    if (!isPlainObject(color)) return undefined;
    if (!Array.isArray(color.components) || color.components.length < 3) return undefined;
    const rgb = color.components.slice(0, 3).map((component: Json) => {
        if (typeof component !== 'number') return NaN;
        return Math.round(component * 255);
    });
    if (rgb.some((value: number) => Number.isNaN(value))) return undefined;
    const alpha = color.alpha === undefined ? 1 : color.alpha;
    if (typeof alpha !== 'number') return undefined;
    if (alpha !== 1) {
        return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
    }
    if (typeof color.hex === 'string') return color.hex.toLowerCase();
    if (color.colorSpace !== 'srgb') return undefined;
    return (
        '#' +
        rgb
            .map((value: number) => Math.min(255, Math.max(0, value)).toString(16).padStart(2, '0'))
            .join('')
    );
}

function renderDimensionCss(dimension: Json): string | undefined {
    if (!isPlainObject(dimension)) return undefined;
    if (typeof dimension.value !== 'number' || typeof dimension.unit !== 'string') return undefined;
    return `${dimension.value}${dimension.unit}`;
}

function renderDurationCss(duration: Json): string | undefined {
    if (!isPlainObject(duration)) return undefined;
    if (typeof duration.value !== 'number' || typeof duration.unit !== 'string') return undefined;
    return `${duration.value}${duration.unit}`;
}

function renderCubicBezierCss(curve: Json): string | undefined {
    if (!Array.isArray(curve) || curve.length !== 4) return undefined;
    if (!curve.every((value: Json) => typeof value === 'number')) return undefined;
    return `cubic-bezier(${curve.join(', ')})`;
}

function renderShadowObjectCss(layer: Json): string | undefined {
    if (!isPlainObject(layer)) return undefined;
    const color = renderColorCss(layer.color);
    const offsetX = renderDimensionCss(layer.offsetX);
    const offsetY = renderDimensionCss(layer.offsetY);
    const blur = renderDimensionCss(layer.blur);
    const spread = renderDimensionCss(layer.spread);
    if (!color || !offsetX || !offsetY || !blur || !spread) return undefined;
    const inset = layer.inset === true ? 'inset ' : '';
    return `${inset}${offsetX} ${offsetY} ${blur} ${spread} ${color}`;
}

function renderShadowCss(shadow: Json): string | undefined {
    if (Array.isArray(shadow)) {
        if (shadow.length === 0) return 'none';
        const layers: string[] = [];
        for (const layer of shadow) {
            const rendered = renderShadowObjectCss(layer);
            if (!rendered) return undefined;
            layers.push(rendered);
        }
        return layers.join(', ');
    }
    return renderShadowObjectCss(shadow);
}

function parseCssFontStack(value: string): string[] {
    return value.split(',').map((part) => {
        let name = part.trim();
        if (
            name.length >= 2 &&
            ((name.startsWith('"') && name.endsWith('"')) || (name.startsWith("'") && name.endsWith("'")))
        ) {
            name = name.slice(1, -1);
        }
        return name;
    });
}

function resolveTokenValue(
    entry: IndexedToken,
    tokens: Map<string, IndexedToken>,
    seen = new Set<string>(),
): Json {
    const value = entry.token.$value;
    if (isAliasString(value)) {
        if (seen.has(entry.path)) return undefined;
        seen.add(entry.path);
        const target = tokens.get(aliasPath(value));
        return target ? resolveTokenValue(target, tokens, seen) : undefined;
    }
    if (value !== undefined) return value;
    if (typeof entry.token.$ref === 'string') {
        const targetPath = pointerTokenPath(entry.token.$ref);
        if (!targetPath || seen.has(entry.path)) return undefined;
        seen.add(entry.path);
        const target = tokens.get(targetPath);
        return target ? resolveTokenValue(target, tokens, seen) : undefined;
    }
    return undefined;
}

function extensionFor(entry: IndexedToken): Json {
    const extensions = entry.token.$extensions;
    if (!isPlainObject(extensions)) return undefined;
    return extensions['org.hobokengrace'];
}

function expectedCssForToken(
    entry: IndexedToken,
    tokens: Map<string, IndexedToken>,
): { css?: string; fontFamily?: string[]; type?: string; error?: string } {
    const type = tokenType(entry, tokens);
    if (!type) return { error: 'missing or invalid $type' };
    const value = resolveTokenValue(entry, tokens);
    if (value === undefined) return { type, error: 'broken or circular alias' };

    switch (type) {
        case 'color': {
            const css = renderColorCss(value);
            return css ? { type, css } : { type, error: 'invalid color $value shape' };
        }
        case 'dimension': {
            const css = renderDimensionCss(value);
            return css ? { type, css } : { type, error: 'invalid dimension $value shape' };
        }
        case 'duration': {
            const css = renderDurationCss(value);
            return css ? { type, css } : { type, error: 'invalid duration $value shape' };
        }
        case 'cubicBezier': {
            const css = renderCubicBezierCss(value);
            return css ? { type, css } : { type, error: 'invalid cubicBezier $value shape' };
        }
        case 'fontFamily': {
            if (typeof value === 'string') return { type, fontFamily: [value] };
            if (Array.isArray(value) && value.every((name: Json) => typeof name === 'string')) {
                return { type, fontFamily: value };
            }
            return { type, error: 'invalid fontFamily $value shape' };
        }
        case 'fontWeight':
        case 'number': {
            if (typeof value !== 'number') return { type, error: `invalid ${type} $value shape` };
            if (type === 'number') {
                const ext = extensionFor(entry);
                if (ext && typeof ext.cssValue === 'string') {
                    const ratioMatch = /^\s*(-?\d+(?:\.\d+)?)\s*\/\s*(-?\d+(?:\.\d+)?)\s*$/.exec(ext.cssValue);
                    let expectedNumber: number | undefined;
                    if (ratioMatch) {
                        const numerator = Number(ratioMatch[1]);
                        const denominator = Number(ratioMatch[2]);
                        if (denominator !== 0) expectedNumber = numerator / denominator;
                    } else {
                        const trimmed = ext.cssValue.trim();
                        if (trimmed !== '') {
                            const parsed = Number(trimmed);
                            if (Number.isFinite(parsed)) expectedNumber = parsed;
                        }
                    }
                    if (
                        expectedNumber === undefined ||
                        !Number.isFinite(expectedNumber) ||
                        Math.abs(value - expectedNumber) > 1e-9
                    ) {
                        return {
                            type,
                            error:
                                `extension cssValue ${JSON.stringify(ext.cssValue)} does not match ` +
                                `the number value ${value}`,
                        };
                    }
                    return { type, css: ext.cssValue };
                }
            }
            return { type, css: String(value) };
        }
        case 'shadow': {
            const css = renderShadowCss(value);
            return css ? { type, css } : { type, error: 'invalid shadow $value shape' };
        }
        default:
            return { type, error: `CSS comparison is not implemented for $type "${type}"` };
    }
}

function cssValuesEquivalent(
    type: string,
    value: Json,
    expectedCss: string | undefined,
    expectedFontFamily: string[] | undefined,
    actualCss: string,
): boolean {
    if (type === 'fontFamily' && expectedFontFamily) {
        const actual = parseCssFontStack(actualCss);
        return (
            actual.length === expectedFontFamily.length &&
            actual.every((name, index) => name === expectedFontFamily[index])
        );
    }
    if (expectedCss === undefined) return false;
    if (type === 'dimension' && isPlainObject(value) && value.value === 0) {
        return /^0(?:px|rem)?$/i.test(actualCss.trim());
    }
    return compactCss(expectedCss) === compactCss(actualCss);
}

function collectCssProperties(cssText: string, failures: string[]): Map<string, string> {
    const cssLabel = 'tokens.css';
    const cssProps = new Map<string, string>();
    const cleanCss = stripCssComments(cssText);
    const declRe = /(--hg-[A-Za-z0-9_-]+)\s*:\s*([^;]+);/g;
    for (const match of cleanCss.matchAll(declRe)) {
        const name = match[1];
        const value = match[2].trim();
        if (cssProps.has(name)) {
            failures.push(`${cssLabel}: duplicate custom property ${name}`);
        }
        cssProps.set(name, value);
    }
    return cssProps;
}

/**
 * Check that every --hg-* custom property in tokens.css has a JSON token with
 * an equivalent value, and that every token has a cssVar in tokens.css.
 */
function checkCssCollection(
    collection: TokenCollection,
    cssText: string,
    label: string,
): { failures: string[]; cssCount: number } {
    const { tokens, failures } = collection;
    const extensions = new Map<string, string>();
    const cssLabel = 'tokens.css';
    const cssProps = collectCssProperties(cssText, failures);

    for (const entry of tokens.values()) {
        const ext = extensionFor(entry);
        if (ext === undefined) {
            failures.push(`${label}: ${entry.path}: missing $extensions["org.hobokengrace"].cssVar`);
            continue;
        }
        if (!isPlainObject(ext)) {
            failures.push(`${label}: ${entry.path}: $extensions["org.hobokengrace"] must be an object`);
            continue;
        }
        if (ext.cssVar === undefined) {
            failures.push(`${label}: ${entry.path}: missing $extensions["org.hobokengrace"].cssVar`);
            continue;
        }
        if (typeof ext.cssVar !== 'string' || !ext.cssVar.startsWith('--hg-')) {
            failures.push(
                `${label}: ${entry.path}: extension cssVar must be a --hg-* custom property name (got ${show(ext.cssVar)})`,
            );
            continue;
        }
        if (extensions.has(ext.cssVar)) {
            failures.push(
                `${label}: duplicate cssVar ${ext.cssVar} on ${extensions.get(ext.cssVar)} and ${entry.path}`,
            );
        } else {
            extensions.set(ext.cssVar, entry.path);
        }

        if (!cssProps.has(ext.cssVar)) {
            failures.push(
                `${label}: ${entry.path} declares cssVar ${ext.cssVar} but ${cssLabel} does not define it`,
            );
        }
    }

    for (const [name, cssValue] of cssProps) {
        const tokenPath = extensions.get(name);
        if (!tokenPath) {
            failures.push(`${cssLabel}: ${name} has no JSON token with cssVar ${name}`);
            continue;
        }
        const entry = tokens.get(tokenPath)!;
        const expected = expectedCssForToken(entry, tokens);
        if (expected.error) {
            failures.push(
                `${label}: ${entry.path}: cannot check CSS value for ${name}: ${expected.error}`,
            );
            continue;
        }
        const value = resolveTokenValue(entry, tokens);
        if (
            !cssValuesEquivalent(
                expected.type ?? '',
                value,
                expected.css,
                expected.fontFamily,
                cssValue,
            )
        ) {
            const expectedText =
                expected.type === 'fontFamily'
                    ? `font stack ${JSON.stringify(expected.fontFamily)}`
                    : `"${expected.css}"`;
            failures.push(
                `${label}: CSS mismatch for ${name}: token ${entry.path} expects ${expectedText}, ` +
                    `${cssLabel} has "${cssValue}"`,
            );
        }
    }

    return { failures: [...new Set(failures)], cssCount: cssProps.size };
}

export function checkCss(doc: unknown, cssText: string, label = 'tokens.json'): string[] {
    return checkCssCollection(collectTokens(doc, label), cssText, label).failures;
}

export interface CheckResult {
    failures: string[];
    tokenCount: number;
    cssCount: number;
}

export function validateAll(doc: unknown, cssText: string, label = 'tokens.json'): CheckResult {
    const collection = collectTokens(doc, label);
    const tokenFailures = validateTokenCollection(
        { tokens: collection.tokens, failures: [...collection.failures] },
        doc,
        label,
    );
    const cssResult = checkCssCollection(
        { tokens: collection.tokens, failures: [...collection.failures] },
        cssText,
        label,
    );
    return {
        failures: [...new Set([...tokenFailures, ...cssResult.failures])],
        tokenCount: collection.tokens.size,
        cssCount: cssResult.cssCount,
    };
}

function main() {
    const args = process.argv.slice(2);
    const designDir = resolve(import.meta.dir, '..');
    const defaultTokens = join(designDir, 'tokens.json');
    const defaultCss = join(designDir, 'tokens.css');
    const tokensPath = args[0] ? resolve(args[0]) : defaultTokens;
    const cssPath = args[1] ? resolve(args[1]) : defaultCss;
    const label = tokensPath.split('/').pop() ?? 'tokens.json';
    const cssLabel = cssPath.split('/').pop() ?? 'tokens.css';

    let doc: unknown;
    try {
        doc = JSON.parse(readFileSync(tokensPath, 'utf8'));
    } catch (error) {
        console.error(`${label}: cannot read or parse JSON: ${(error as Error).message}`);
        process.exit(1);
    }

    let cssText: string;
    try {
        cssText = readFileSync(cssPath, 'utf8');
    } catch (error) {
        console.error(`${cssLabel}: cannot read CSS: ${(error as Error).message}`);
        process.exit(1);
    }

    const result = validateAll(doc, cssText, label);
    if (result.failures.length > 0) {
        console.error(`token check failed: ${result.failures.length} failure(s)`);
        for (const failure of result.failures) {
            console.error(`- ${failure}`);
        }
        process.exit(1);
    }

    console.log(
        `token check passed: ${result.tokenCount} tokens in ${label} match DTCG 2025.10 and ` +
            `${result.cssCount} CSS custom properties in ${cssLabel}.`,
    );
}

if (import.meta.main) {
    main();
}
