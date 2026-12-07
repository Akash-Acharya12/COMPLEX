import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { MeshoptSimplifier } from '../node_modules/three/examples/jsm/libs/meshopt_simplifier.module.js';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'public', 'models', 'anatomy');
const DRACO_OUT = path.join(ROOT, 'public', 'draco');
const BASE_URL = 'https://body-atlas-3d.imlistack.workers.dev/models';

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(DRACO_OUT, { recursive: true });

// 1. Copy local DRACO decoder files
const dracoSrc = path.join(ROOT, 'node_modules', 'three', 'examples', 'jsm', 'libs', 'draco', 'gltf');
for (const file of ['draco_decoder.js', 'draco_decoder.wasm', 'draco_wasm_wrapper.js']) {
  const srcPath = path.join(dracoSrc, file);
  if (fs.existsSync(srcPath)) {
    fs.copyFileSync(srcPath, path.join(DRACO_OUT, file));
  }
}

// 2. Download Xbot.glb (MIT Three.js rigged humanoid with idle/walk/run animation clips)
async function downloadXbot() {
  const target = path.join(OUT_DIR, 'xbot-rigged.glb');
  if (fs.existsSync(target) && fs.statSync(target).size > 100000) {
    console.log('xbot-rigged.glb already present.');
    return;
  }
  console.log('Downloading xbot-rigged.glb...');
  const res = await fetch('https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/models/gltf/Xbot.glb');
  if (!res.ok) throw new Error('Failed to download Xbot.glb');
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(target, buf);
  console.log('Saved xbot-rigged.glb:', buf.length, 'bytes');
}

async function fetchJson(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`HTTP ${r.status} for ${url}`);
  return r.json();
}

async function fetchChunkBuffer(chunk) {
  const url = `https://body-atlas-3d.imlistack.workers.dev${chunk.gzip || chunk.url}`;
  const r = await fetch(url);
  if (!r.ok) throw new Error(`HTTP ${r.status} for ${url}`);
  let buf = Buffer.from(await r.arrayBuffer());
  if (buf[0] === 0x1f && buf[1] === 0x8b) {
    buf = zlib.gunzipSync(buf);
  }
  return buf;
}

function buildConceptReverseMap(atlas) {
  const partToConcepts = new Map();
  for (const c of Object.values(atlas.concepts || {})) {
    const cname = (c.name || '').toLowerCase();
    for (const el of c.elements || []) {
      let arr = partToConcepts.get(el);
      if (!arr) {
        arr = [];
        partToConcepts.set(el, arr);
      }
      arr.push(cname);
    }
  }
  return partToConcepts;
}

function classifyPart(p, conceptNames) {
  const name = (p.name || '').toLowerCase();
  const sys = p.system;
  const allNames = [name, ...(conceptNames || [])];
  const has = (rx) => allNames.some((n) => rx.test(n));

  const [[minX, minY], [maxX, maxY]] = p.bounds;
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;

  // Exclude reproductive/pregnancy for general anatomical wellness presentation
  if (sys === 'reproductive' || sys === 'pregnancy') return null;

  // Skin surface
  if (sys === 'integumentary' && (has(/^skin$/) || has(/^skin of body$/))) {
    return 'skin_surface';
  }
  if (sys === 'integumentary') return null;

  // Brain (strictly inside cranial vault cy >= 1.48)
  if (
    cy >= 1.48 &&
    (sys === 'nervous' || sys === 'cardiac') &&
    (has(/^brain$/) ||
      has(/cerebr|cerebell|brainstem|forebrain|midbrain|pons|medulla|thalam|cortex|gyrus|hippocampus|amygdala|ventricle|foramen/))
  ) {
    return 'organ_brain';
  }

  // Heart (strictly thoracic cy between 1.15 and 1.45, cardiac system)
  if (sys === 'cardiac' && cy >= 1.15 && cy <= 1.45) {
    return 'organ_heart';
  }

  // Trachea & primary bronchi (cy between 1.24 and 1.47)
  if (
    sys === 'respiratory' &&
    cy >= 1.22 &&
    cy <= 1.49 &&
    has(/trachea|main bronchus|carina|larynx/)
  ) {
    return 'organ_trachea';
  }

  // Lungs (cy between 1.12 and 1.44, excluding nasal/pharynx above 1.45)
  if (
    sys === 'respiratory' &&
    cy >= 1.12 &&
    cy <= 1.44 &&
    (has(/lung/) || has(/bronchopulmonary segment/) || has(/bronchial tree/))
  ) {
    return 'organ_lungs';
  }
  if (sys === 'respiratory') return null;

  // Spinal cord (cy between 0.85 and 1.54)
  if (
    sys === 'nervous' &&
    cy >= 0.85 &&
    cy <= 1.54 &&
    has(/spinal cord|central canal|cauda equina/)
  ) {
    return 'organ_spinal_cord';
  }

  // Peripheral nerves
  if (sys === 'nervous') {
    if (cy >= 1.52) return 'organ_brain';
    return 'nerves_peripheral';
  }

  // Digestive organs (strict Y bands & specific order so pancreas isn't captured by hepatopancreatic concepts)
  if (sys === 'digestive') {
    if (cy >= 0.98 && cy <= 1.20 && has(/^pancreas$|parenchyma of pancreas|pancreatic duct|tail of pancreas|body of pancreas|head of pancreas|uncinate process/)) {
      return 'organ_pancreas';
    }
    if (cy >= 1.04 && cy <= 1.32 && has(/liver|hepatic|gallbladder|biliary/)) {
      return 'organ_liver';
    }
    if (cy >= 1.00 && cy <= 1.28 && has(/stomach|gastric/) && !has(/spleen|liver/)) {
      return 'organ_stomach';
    }
    if (cy >= 0.98 && cy <= 1.20 && has(/pancreas|pancreatic/)) {
      return 'organ_pancreas';
    }
    if (cy >= 0.88 && cy <= 1.20 && has(/small intestine|duodenum|jejunum|ileum|mesentery/)) {
      return 'organ_small_intestine';
    }
    if (cy >= 0.74 && cy <= 1.18 && has(/large intestine|colon|cecum|rectum|sigmoid|appendix|taenia/)) {
      return 'organ_large_intestine';
    }
    return null;
  }

  // Spleen (strictly spleen, exclude thymus/distant nodes)
  if (sys === 'lymphatic' && has(/spleen/) && cy >= 1.00 && cy <= 1.26) {
    return 'organ_spleen';
  }
  if (sys === 'lymphatic') return null;

  // Urinary
  if (sys === 'urinary') {
    if (has(/urinary bladder/) && cy <= 0.96) return 'organ_urinary_bladder';
    if (has(/kidney|renal|ureter/) && cy >= 0.84 && cy <= 1.22) return 'organ_kidneys';
    return null;
  }

  // Cardiovascular vessels
  if (sys === 'arterial') return 'vessels_arterial';
  if (sys === 'venous') return 'vessels_venous';

  // Left/Right side classification
  // In BodyParts3D Y-up front-facing (+Z):
  // Anatomical Right is -X (viewer's left), Anatomical Left is +X (viewer's right)
  const side = cx < 0 ? 'right' : 'left';

  if (sys === 'muscular' || sys === 'connective') {
    if (cy > 1.42) return `muscle_${side}_head_neck`;
    if (cy > 0.85) {
      if (Math.abs(cx) > 0.165) return `muscle_${side}_upper_limb`;
      return `muscle_${side}_torso`;
    }
    if (cy > 0.58 && Math.abs(cx) > 0.21) return `muscle_${side}_upper_limb`;
    return `muscle_${side}_lower_limb`;
  }

  if (sys === 'skeletal') {
    if (cy > 1.46) return 'bone_cranium';
    if (has(/vertebra|sacrum|coccyx|spine|intervertebral/) || (Math.abs(cx) < 0.045 && cy > 0.78 && cy < 1.48 && !has(/sternum/))) {
      return 'bone_spine';
    }
    if (cy > 0.98) {
      if (Math.abs(cx) > 0.165 && !has(/clavicle|scapula|rib|sternum/)) {
        return `bone_${side}_upper_limb`;
      }
      return `bone_${side}_thorax`;
    }
    if (cy > 0.72) {
      if (Math.abs(cx) > 0.19) return `bone_${side}_upper_limb`;
      return `bone_${side}_pelvis`;
    }
    if (cy > 0.58 && Math.abs(cx) > 0.21) return `bone_${side}_upper_limb`;
    return `bone_${side}_lower_limb`;
  }

  return null;
}

const BUCKET_COLORS = {
  skin_surface: [0.89, 0.85, 0.79, 1.0],
  organ_brain: [0.46, 0.62, 0.69, 1.0],
  organ_spinal_cord: [0.55, 0.72, 0.79, 1.0],
  nerves_peripheral: [0.76, 0.67, 0.42, 1.0],
  organ_heart: [0.68, 0.34, 0.32, 1.0],
  vessels_arterial: [0.74, 0.32, 0.29, 1.0],
  vessels_venous: [0.34, 0.51, 0.62, 1.0],
  organ_lungs: [0.46, 0.64, 0.63, 1.0],
  organ_trachea: [0.58, 0.73, 0.72, 1.0],
  organ_liver: [0.55, 0.33, 0.27, 1.0],
  organ_stomach: [0.71, 0.54, 0.41, 1.0],
  organ_pancreas: [0.78, 0.66, 0.43, 1.0],
  organ_spleen: [0.51, 0.31, 0.38, 1.0],
  organ_kidneys: [0.58, 0.36, 0.31, 1.0],
  organ_small_intestine: [0.76, 0.59, 0.46, 1.0],
  organ_large_intestine: [0.63, 0.48, 0.36, 1.0],
  organ_urinary_bladder: [0.74, 0.61, 0.42, 1.0],
  muscle_default: [0.71, 0.38, 0.32, 1.0],
  bone_default: [0.86, 0.81, 0.71, 1.0],
};

function getColorForBucket(bucket) {
  if (BUCKET_COLORS[bucket]) return BUCKET_COLORS[bucket];
  if (bucket.startsWith('muscle_')) return BUCKET_COLORS.muscle_default;
  if (bucket.startsWith('bone_')) return BUCKET_COLORS.bone_default;
  return [0.75, 0.75, 0.75, 1.0];
}

function getMaxTris(bucket) {
  if (bucket === 'skin_surface') return 11000;
  if (bucket.includes('torso')) return 14000;
  if (bucket.startsWith('muscle_')) return 6500;
  if (bucket === 'bone_cranium' || bucket === 'bone_spine') return 9000;
  if (bucket.startsWith('bone_')) return 4500;
  if (bucket.startsWith('vessels_')) return 11000;
  if (bucket === 'nerves_peripheral') return 8000;
  if (bucket === 'organ_brain') return 12000;
  if (bucket === 'organ_heart' || bucket === 'organ_lungs') return 9000;
  return 5500;
}

function compactAndSimplify(positions, normals, indices, maxTris) {
  const indexArr = new Uint32Array(indices);
  let finalIndices = indexArr;
  const currentTris = indexArr.length / 3;

  if (currentTris > maxTris && indexArr.length >= 600) {
    const targetCount = Math.max(300, maxTris * 3);
    try {
      const [simplified] = MeshoptSimplifier.simplify(
        indexArr,
        positions,
        3,
        targetCount,
        0.025
      );
      if (simplified && simplified.length >= 3) {
        finalIndices = simplified;
      }
    } catch {
      // keep original
    }
  }

  const remap = new Int32Array(positions.length / 3).fill(-1);
  let nextVert = 0;
  for (let i = 0; i < finalIndices.length; i++) {
    const v = finalIndices[i];
    if (remap[v] === -1) remap[v] = nextVert++;
  }

  const outPos = new Float32Array(nextVert * 3);
  const outNorm = new Float32Array(nextVert * 3);
  const outIdx = new Uint32Array(finalIndices.length);

  for (let oldV = 0; oldV < remap.length; oldV++) {
    const newV = remap[oldV];
    if (newV === -1) continue;
    outPos[newV * 3] = positions[oldV * 3];
    outPos[newV * 3 + 1] = positions[oldV * 3 + 1];
    outPos[newV * 3 + 2] = positions[oldV * 3 + 2];

    const nx = normals[oldV * 3];
    const ny = normals[oldV * 3 + 1];
    const nz = normals[oldV * 3 + 2];
    const mag = Math.hypot(nx, ny, nz) || 1;
    outNorm[newV * 3] = nx / mag;
    outNorm[newV * 3 + 1] = ny / mag;
    outNorm[newV * 3 + 2] = nz / mag;
  }

  for (let i = 0; i < finalIndices.length; i++) {
    outIdx[i] = remap[finalIndices[i]];
  }

  return { positions: outPos, normals: outNorm, indices: outIdx };
}

function packGlb(meshesList) {
  const bufferChunks = [];
  let byteOffset = 0;
  const bufferViews = [];
  const accessors = [];
  const gltfMeshes = [];
  const gltfNodes = [];
  const materials = [];

  const pad4 = (buf) => {
    const rem = buf.length % 4;
    if (rem === 0) return buf;
    return Buffer.concat([buf, Buffer.alloc(4 - rem)]);
  };

  for (let i = 0; i < meshesList.length; i++) {
    const item = meshesList[i];
    const { name, positions, normals, indices, color } = item;

    let minX = Infinity, minY = Infinity, minZ = Infinity;
    let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
    for (let v = 0; v < positions.length; v += 3) {
      const x = positions[v], y = positions[v + 1], z = positions[v + 2];
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
      if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
    }

    const posBuf = pad4(Buffer.from(positions.buffer, positions.byteOffset, positions.byteLength));
    const normBuf = pad4(Buffer.from(normals.buffer, normals.byteOffset, normals.byteLength));

    const vertCount = positions.length / 3;
    const useUint16 = vertCount < 65535;
    const idxTyped = useUint16 ? new Uint16Array(indices) : indices;
    const idxBuf = pad4(Buffer.from(idxTyped.buffer, idxTyped.byteOffset, idxTyped.byteLength));

    const bvPos = bufferViews.length;
    bufferViews.push({ buffer: 0, byteOffset, byteLength: positions.byteLength, target: 34962 });
    bufferChunks.push(posBuf);
    byteOffset += posBuf.length;

    const bvNorm = bufferViews.length;
    bufferViews.push({ buffer: 0, byteOffset, byteLength: normals.byteLength, target: 34962 });
    bufferChunks.push(normBuf);
    byteOffset += normBuf.length;

    const bvIdx = bufferViews.length;
    bufferViews.push({ buffer: 0, byteOffset, byteLength: idxTyped.byteLength, target: 34963 });
    bufferChunks.push(idxBuf);
    byteOffset += idxBuf.length;

    const accPos = accessors.length;
    accessors.push({
      bufferView: bvPos,
      componentType: 5126,
      count: vertCount,
      type: 'VEC3',
      min: [minX, minY, minZ],
      max: [maxX, maxY, maxZ],
    });

    const accNorm = accessors.length;
    accessors.push({
      bufferView: bvNorm,
      componentType: 5126,
      count: vertCount,
      type: 'VEC3',
    });

    const accIdx = accessors.length;
    accessors.push({
      bufferView: bvIdx,
      componentType: useUint16 ? 5123 : 5125,
      count: idxTyped.length,
      type: 'SCALAR',
    });

    const matIdx = materials.length;
    materials.push({
      name: `mat_${name}`,
      pbrMetallicRoughness: {
        baseColorFactor: color,
        metallicFactor: 0.04,
        roughnessFactor: name === 'skin_surface' ? 0.55 : name.startsWith('bone_') ? 0.62 : 0.45,
      },
    });

    const meshIdx = gltfMeshes.length;
    gltfMeshes.push({
      name,
      primitives: [
        {
          attributes: { POSITION: accPos, NORMAL: accNorm },
          indices: accIdx,
          material: matIdx,
        },
      ],
    });

    gltfNodes.push({ name, mesh: meshIdx });
  }

  const binBuffer = Buffer.concat(bufferChunks);
  const gltfJson = {
    asset: { version: '2.0', generator: 'SVASTHA Anatomy GLB Builder' },
    scene: 0,
    scenes: [{ nodes: gltfNodes.map((_, idx) => idx) }],
    nodes: gltfNodes,
    meshes: gltfMeshes,
    materials,
    accessors,
    bufferViews,
    buffers: [{ byteLength: binBuffer.length }],
  };

  let jsonBuf = Buffer.from(JSON.stringify(gltfJson), 'utf8');
  const jRem = jsonBuf.length % 4;
  if (jRem !== 0) {
    jsonBuf = Buffer.concat([jsonBuf, Buffer.alloc(4 - jRem, 0x20)]);
  }

  const totalLen = 12 + 8 + jsonBuf.length + 8 + binBuffer.length;
  const header = Buffer.alloc(12);
  header.write('glTF', 0, 4, 'ascii');
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(totalLen, 8);

  const jsonChunkHdr = Buffer.alloc(8);
  jsonChunkHdr.writeUInt32LE(jsonBuf.length, 0);
  jsonChunkHdr.write('JSON', 4, 4, 'ascii');

  const binChunkHdr = Buffer.alloc(8);
  binChunkHdr.writeUInt32LE(binBuffer.length, 0);
  binChunkHdr.write('BIN\0', 4, 4, 'ascii');

  return Buffer.concat([header, jsonChunkHdr, jsonBuf, binChunkHdr, binBuffer]);
}

async function extractBuckets(atlasFile) {
  console.log(`\nExtracting ${atlasFile}...`);
  const atlas = await fetchJson(`${BASE_URL}/${atlasFile}`);
  const partToConcepts = buildConceptReverseMap(atlas);

  const buckets = new Map();
  const byChunk = atlas.chunks.map(() => []);
  for (const p of atlas.parts) {
    const bucket = classifyPart(p, partToConcepts.get(p.id));
    if (!bucket) continue;
    byChunk[p.chunk].push({ part: p, bucket });
    if (!buckets.has(bucket)) {
      buckets.set(bucket, { posChunks: [], normChunks: [], idxChunks: [], vertOffset: 0, totalVerts: 0, totalIdx: 0 });
    }
  }

  for (let i = 0; i < atlas.chunks.length; i += 4) {
    const slice = atlas.chunks.slice(i, i + 4);
    const buffers = await Promise.all(slice.map((c) => fetchChunkBuffer(c)));
    for (let j = 0; j < slice.length; j++) {
      const ci = i + j;
      const chunkBuf = buffers[j];
      const ab = chunkBuf.buffer.slice(chunkBuf.byteOffset, chunkBuf.byteOffset + chunkBuf.byteLength);

      for (const { part: p, bucket } of byChunk[ci]) {
        const b = buckets.get(bucket);
        const pos = new Float32Array(ab, p.positions, p.vertexCount * 3);
        const normI16 = new Int16Array(ab, p.normals, p.vertexCount * 3);
        const normF32 = new Float32Array(p.vertexCount * 3);
        for (let k = 0; k < normI16.length; k++) {
          normF32[k] = normI16[k] / 32767;
        }
        const idx = new Uint32Array(ab, p.indices, p.indexCount);
        const shiftedIdx = new Uint32Array(p.indexCount);
        for (let k = 0; k < idx.length; k++) {
          shiftedIdx[k] = idx[k] + b.vertOffset;
        }
        b.posChunks.push(pos);
        b.normChunks.push(normF32);
        b.idxChunks.push(shiftedIdx);
        b.vertOffset += p.vertexCount;
        b.totalVerts += p.vertexCount;
        b.totalIdx += p.indexCount;
      }
    }
  }

  const meshMap = new Map();
  for (const [name, b] of buckets.entries()) {
    if (b.totalIdx === 0) continue;
    const mergedPos = new Float32Array(b.totalVerts * 3);
    const mergedNorm = new Float32Array(b.totalVerts * 3);
    const mergedIdx = new Uint32Array(b.totalIdx);

    let vp = 0;
    for (const c of b.posChunks) { mergedPos.set(c, vp); vp += c.length; }
    let vn = 0;
    for (const c of b.normChunks) { mergedNorm.set(c, vn); vn += c.length; }
    let vi = 0;
    for (const c of b.idxChunks) { mergedIdx.set(c, vi); vi += c.length; }

    const simplified = compactAndSimplify(mergedPos, mergedNorm, mergedIdx, getMaxTris(name));
    meshMap.set(name, {
      name,
      ...simplified,
      color: getColorForBucket(name),
    });
  }
  return meshMap;
}

function shiftPositionsY(mesh, deltaY, scaleXZ = 1.0) {
  const pos = new Float32Array(mesh.positions.length);
  for (let i = 0; i < mesh.positions.length; i += 3) {
    pos[i] = mesh.positions[i] * scaleXZ;
    pos[i + 1] = mesh.positions[i + 1] + deltaY;
    pos[i + 2] = mesh.positions[i + 2] * scaleXZ;
  }
  return { ...mesh, positions: pos };
}

async function main() {
  await MeshoptSimplifier.ready;
  await downloadXbot();

  const maleMap = await extractBuckets('atlas.json');
  const femaleMap = await extractBuckets('atlas-female.json');

  // Supplement male lung parenchyma & full spinal cord cleanly from female reference (aligned +0.045m Y into male thorax/canal)
  // because BodyParts3D 4.0 only exports bronchial tree & central canal for those two structures.
  if (femaleMap.has('organ_lungs')) {
    maleMap.set('organ_lungs', shiftPositionsY(femaleMap.get('organ_lungs'), 0.045, 0.98));
  }
  if (femaleMap.has('organ_spinal_cord')) {
    maleMap.set('organ_spinal_cord', shiftPositionsY(femaleMap.get('organ_spinal_cord'), 0.045, 1.0));
  }

  for (const [label, map, outName] of [
    ['Male', maleMap, 'male-anatomy.glb'],
    ['Female', femaleMap, 'female-anatomy.glb'],
  ]) {
    const meshesList = Array.from(map.values());
    let totalTris = 0;
    for (const m of meshesList) {
      totalTris += m.indices.length / 3;
    }
    const glb = packGlb(meshesList);
    fs.writeFileSync(path.join(OUT_DIR, outName), glb);
    console.log(`${label} -> ${outName}: ${(glb.length / 1024 / 1024).toFixed(2)} MB (${meshesList.length} meshes, ${Math.round(totalTris)} tris)`);
  }

  // Remove legacy z-anatomy-body.glb if present so public stays lean
  const oldZ = path.join(OUT_DIR, 'z-anatomy-body.glb');
  if (fs.existsSync(oldZ)) {
    fs.unlinkSync(oldZ);
    console.log('Removed superseded z-anatomy-body.glb');
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
