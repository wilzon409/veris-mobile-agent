import assert from 'node:assert/strict';
import test from 'node:test';

import {
  DEVELOPMENT_GROWTH_MODEL_IDS,
  createInitialModelCatalog,
  getDevelopmentGrowthModels,
  mergeModelCatalog,
} from '../services/modelCatalog.ts';

test('development growth collection contains local memory-capable agent models', () => {
  const models = createInitialModelCatalog();
  const collection = getDevelopmentGrowthModels(models);

  assert.equal(collection.length, DEVELOPMENT_GROWTH_MODEL_IDS.length);
  assert.ok(collection.length >= 4);

  for (const model of collection) {
    assert.equal(model.source, 'local');
    assert.equal(model.isDownloaded, false);
    assert.equal(model.isMappedToNPU, false);
    assert.ok(model.agentCapabilities?.includes('llm_memory'));
    assert.ok(
      model.agentCapabilities?.some(capability =>
        ['agent_tools', 'growth', 'quality', 'code'].includes(capability),
      ),
    );
  }
});

test('initial model catalog has stable unique ids', () => {
  const models = createInitialModelCatalog();
  const ids = models.map(model => model.id);

  assert.equal(new Set(ids).size, ids.length);
});

test('catalog merge keeps existing records and adds missing seeded models', () => {
  const existing = [
    {
      id: 'custom-local',
      name: 'Owner Local Fine Tune',
      repo: 'local-file/owner.gguf',
      size: '3 GB',
      downloads: 'local',
      isDownloaded: true,
      isMappedToNPU: true,
      quantization: 'Custom',
      format: 'GGUF' as const,
      source: 'local' as const,
      agentCapabilities: ['llm_memory'],
    },
  ];

  const merged = mergeModelCatalog(existing);
  const ids = merged.map(model => model.id);

  assert.ok(ids.includes('custom-local'));
  for (const id of DEVELOPMENT_GROWTH_MODEL_IDS) {
    assert.ok(ids.includes(id));
  }
  assert.equal(new Set(ids).size, ids.length);
});
