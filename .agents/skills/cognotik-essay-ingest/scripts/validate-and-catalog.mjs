#!/usr/bin/env node
/**
 * validate-and-catalog.mjs
 *
 * Validates one or all articles/<slug>/essay.json files against
 * schema/essay-ingest.schema.json, checks internal ID/graph consistency,
 * updates catalog/index.json, and syncs schema_feedback.deficiencies into
 * catalog/schema-deficiencies.jsonl.
 *
 * Usage:
 *   node .agents/skills/cognotik-essay-ingest/scripts/validate-and-catalog.mjs \
 *     [--article articles/<slug>] \
 *     [--articles-root articles] \
 *     [--schema schema/essay-ingest.schema.json] \
 *     [--catalog-dir catalog]
 */

import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

function getArg(flag, fallback = undefined) {
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && idx + 1 < process.argv.length) return process.argv[idx + 1];
  return fallback;
}

if (process.argv.includes('--help') || process.argv.includes('-h')) {
  console.log(`Usage:
  node validate-and-catalog.mjs [--article articles/<slug>] [--articles-root articles] [--schema schema/essay-ingest.schema.json] [--catalog-dir catalog]`);
  process.exit(0);
}

const articleArg = getArg('--article');
const articlesRoot = path.resolve(getArg('--articles-root', 'articles'));
const schemaPath = path.resolve(getArg('--schema', 'schema/essay-ingest.schema.json'));
const catalogDir = path.resolve(getArg('--catalog-dir', 'catalog'));

if (!fs.existsSync(schemaPath)) {
  console.error(`Error: Schema not found: ${schemaPath}`);
  process.exit(1);
}

const rootSchema = JSON.parse(fs.readFileSync(schemaPath, 'utf8'));

function resolveRef(ref) {
  if (!ref.startsWith('#/')) throw new Error(`Unsupported $ref: ${ref}`);
  const parts = ref.slice(2).split('/');
  let cur = rootSchema;
  for (const part of parts) cur = cur[part];
  return cur;
}

function matchesType(value, type) {
  if (type === 'null') return value === null;
  if (type === 'array') return Array.isArray(value);
  if (type === 'object') return typeof value === 'object' && value !== null && !Array.isArray(value);
  if (type === 'integer') return typeof value === 'number' && Number.isInteger(value);
  if (type === 'number') return typeof value === 'number' && Number.isFinite(value);
  if (type === 'string') return typeof value === 'string';
  if (type === 'boolean') return typeof value === 'boolean';
  return false;
}

function validateSchema(value, schema, loc, errors) {
  if (!schema || typeof schema !== 'object') return;
  if (schema.$ref) {
    validateSchema(value, resolveRef(schema.$ref), loc, errors);
    return;
  }
  if (schema.oneOf) {
    let passed = 0;
    for (const sub of schema.oneOf) {
      const subErrs = [];
      validateSchema(value, sub, loc, subErrs);
      if (subErrs.length === 0) passed++;
    }
    if (passed !== 1) {
      errors.push(`${loc}: must match exactly one schema in oneOf (matched ${passed})`);
    }
    return;
  }
  if (schema.type) {
    const allowed = Array.isArray(schema.type) ? schema.type : [schema.type];
    if (!allowed.some((t) => matchesType(value, t))) {
      errors.push(`${loc}: expected type ${allowed.join('|')}, got ${value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value}`);
      return;
    }
  }
  if (schema.const !== undefined && value !== schema.const) {
    errors.push(`${loc}: expected constant ${JSON.stringify(schema.const)}, got ${JSON.stringify(value)}`);
  }
  if (schema.enum && !schema.enum.includes(value)) {
    errors.push(`${loc}: value ${JSON.stringify(value)} not in enum [${schema.enum.join(', ')}]`);
  }
  if (typeof value === 'string') {
    if (schema.minLength !== undefined && value.length < schema.minLength) {
      errors.push(`${loc}: string length ${value.length} < minLength ${schema.minLength}`);
    }
    if (schema.pattern && !new RegExp(schema.pattern).test(value)) {
      errors.push(`${loc}: string ${JSON.stringify(value)} does not match pattern ${schema.pattern}`);
    }
  }
  if (typeof value === 'number') {
    if (schema.minimum !== undefined && value < schema.minimum) {
      errors.push(`${loc}: number ${value} < minimum ${schema.minimum}`);
    }
    if (schema.maximum !== undefined && value > schema.maximum) {
      errors.push(`${loc}: number ${value} > maximum ${schema.maximum}`);
    }
  }
  if (Array.isArray(value) && schema.items) {
    value.forEach((item, idx) => validateSchema(item, schema.items, `${loc}[${idx}]`, errors));
  }
  if (matchesType(value, 'object')) {
    if (schema.required) {
      for (const req of schema.required) {
        if (!(req in value)) errors.push(`${loc}: missing required property '${req}'`);
      }
    }
    const props = schema.properties || {};
    for (const [k, v] of Object.entries(value)) {
      if (k in props) {
        validateSchema(v, props[k], `${loc}.${k}`, errors);
      } else if (schema.additionalProperties === false) {
        errors.push(`${loc}: unexpected property '${k}'`);
      }
    }
  }
}

function validateArticle(articleDir) {
  const dirName = path.basename(articleDir);
  const jsonPath = path.join(articleDir, 'essay.json');
  const errors = [];
  const warnings = [];

  if (!fs.existsSync(jsonPath)) {
    return { slug: dirName, ok: false, errors: [`Missing ${jsonPath}`], warnings, data: null };
  }

  let data;
  try {
    data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  } catch (err) {
    return { slug: dirName, ok: false, errors: [`Invalid JSON: ${err.message}`], warnings, data: null };
  }

  validateSchema(data, rootSchema, '$', errors);

  if (data.slug && data.slug !== dirName) {
    errors.push(`$.slug (${data.slug}) does not match directory name (${dirName})`);
  }

  // Unique IDs & graph integrity
  const nodeIds = new Set(['THESIS']);
  for (const [field, items] of [
    ['points', data.points || []],
    ['counterpoints', data.counterpoints || []],
    ['examples', data.examples || []],
    ['claims', data.claims || []],
    ['formal_results', data.formal_results || []],
    ['open_problems', data.open_problems || []],
  ]) {
    const seen = new Set();
    for (const item of items) {
      if (!item?.id) continue;
      if (seen.has(item.id)) errors.push(`$.${field}: duplicate id '${item.id}'`);
      seen.add(item.id);
      nodeIds.add(item.id);
    }
  }

  for (const [idx, edge] of (data.argument_graph || []).entries()) {
    if (edge?.from && !nodeIds.has(edge.from)) {
      warnings.push(`$.argument_graph[${idx}].from references unknown node '${edge.from}'`);
    }
    if (edge?.to && !nodeIds.has(edge.to)) {
      warnings.push(`$.argument_graph[${idx}].to references unknown node '${edge.to}'`);
    }
  }

  if (typeof data.abstract === 'string' && data.abstract.startsWith('TODO:')) {
    warnings.push('$.abstract still contains TODO placeholder');
  }
  if (data.thesis?.statement && data.thesis.statement.startsWith('TODO:')) {
    warnings.push('$.thesis.statement still contains TODO placeholder');
  }
  if (
    data.schema_feedback &&
    data.schema_feedback.fit_rating !== 'clean' &&
    (data.schema_feedback.deficiencies || []).length === 0 &&
    (data.schema_feedback.unmapped_elements || []).length === 0
  ) {
    warnings.push(
      `$.schema_feedback.fit_rating is '${data.schema_feedback.fit_rating}' but no deficiencies or unmapped_elements were recorded`
    );
  }

  return {
    slug: data.slug || dirName,
    articleDir,
    ok: errors.length === 0,
    errors,
    warnings,
    data,
  };
}

function collectArticleDirs() {
  if (articleArg) {
    const target = path.resolve(articleArg);
    if (!fs.existsSync(target)) {
      console.error(`Error: Article directory not found: ${target}`);
      process.exit(1);
    }
    return [target];
  }
  if (!fs.existsSync(articlesRoot)) return [];
  return fs
    .readdirSync(articlesRoot, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !e.name.startsWith('.'))
    .map((e) => path.join(articlesRoot, e.name))
    .sort();
}

const targetDirs = collectArticleDirs();
const results = targetDirs.map(validateArticle);
const failed = results.filter((r) => !r.ok);

// Rebuild catalog from all valid articles in articlesRoot when all targets pass
if (failed.length === 0 && fs.existsSync(articlesRoot)) {
  const allDirs = fs
    .readdirSync(articlesRoot, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !e.name.startsWith('.'))
    .map((e) => path.join(articlesRoot, e.name))
    .sort();
  const allValid = allDirs.map(validateArticle).filter((r) => r.ok && r.data);

  fs.mkdirSync(catalogDir, { recursive: true });

  const topicIndex = {};
  const tagIndex = {};
  const entries = allValid.map(({ data, articleDir }) => {
    for (const t of data.topics || []) {
      topicIndex[t] = topicIndex[t] || [];
      if (!topicIndex[t].includes(data.slug)) topicIndex[t].push(data.slug);
    }
    for (const tag of data.tags || []) {
      const key = tag.toLowerCase();
      tagIndex[key] = tagIndex[key] || [];
      if (!tagIndex[key].includes(data.slug)) tagIndex[key].push(data.slug);
    }
    return {
      slug: data.slug,
      title: data.title,
      subtitle: data.subtitle ?? null,
      one_line_summary: data.one_line_summary || data.abstract,
      type: data.classification.type,
      mode: data.classification.mode,
      lifecycle: data.classification.lifecycle,
      topics: data.topics || [],
      tags: data.tags || [],
      word_count: data.source?.word_count ?? 0,
      counts: {
        points: (data.points || []).length,
        counterpoints: (data.counterpoints || []).length,
        examples: (data.examples || []).length,
        claims: (data.claims || []).length,
        citations: (data.citations || []).length,
      },
      schema_fit: data.schema_feedback?.fit_rating || 'clean',
      deficiency_count: (data.schema_feedback?.deficiencies || []).length,
      article_dir: path.relative(process.cwd(), articleDir),
      ingested_at: data.source?.ingested_at ?? null,
    };
  });

  const catalogObj = {
    schema_version: '1.1.0',
    updated_at: new Date().toISOString(),
    article_count: entries.length,
    articles: entries,
    topic_index: Object.fromEntries(Object.entries(topicIndex).sort()),
    tag_index: Object.fromEntries(Object.entries(tagIndex).sort()),
  };
  fs.writeFileSync(path.join(catalogDir, 'index.json'), JSON.stringify(catalogObj, null, 2) + '\n', 'utf8');

  // Sync deduplicated schema deficiencies into catalog/schema-deficiencies.jsonl
  const defPath = path.join(catalogDir, 'schema-deficiencies.jsonl');
  const existingLines = fs.existsSync(defPath)
    ? fs
        .readFileSync(defPath, 'utf8')
        .split('\n')
        .filter(Boolean)
        .map((l) => JSON.parse(l))
    : [];
  const keyOf = (rec) => `${rec.slug}::${rec.field_path}::${rec.description}`;
  const merged = new Map(existingLines.map((rec) => [keyOf(rec), rec]));

  for (const { data } of allValid) {
    for (const d of data.schema_feedback?.deficiencies || []) {
      const rec = {
        slug: data.slug,
        schema_version: data.schema_version,
        recorded_at: new Date().toISOString(),
        ...d,
      };
      merged.set(keyOf(rec), rec);
    }
  }
  const jsonl = [...merged.values()].map((r) => JSON.stringify(r)).join('\n');
  fs.writeFileSync(defPath, jsonl ? jsonl + '\n' : '', 'utf8');
}

const summary = {
  ok: failed.length === 0,
  checked: results.length,
  failed: failed.length,
  results: results.map((r) => ({
    slug: r.slug,
    ok: r.ok,
    errors: r.errors,
    warnings: r.warnings,
  })),
};
console.log(JSON.stringify(summary, null, 2));
if (failed.length > 0) process.exit(1);
