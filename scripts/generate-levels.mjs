import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')

function mulberry32(seed) {
  let a = seed >>> 0
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function shuffle(arr, rng) {
  const a = arr.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// Generate a valid non-adjacent queen placement for N x N
function generatePlacement(n, rng) {
  const cols = new Array(n).fill(-1)
  const usedCol = new Array(n).fill(false)

  function backtrack(r) {
    if (r === n) return true
    const order = shuffle([...Array(n).keys()], rng)
    for (const c of order) {
      if (usedCol[c]) continue
      if (r > 0 && Math.abs(cols[r - 1] - c) <= 1) continue
      cols[r] = c
      usedCol[c] = true
      if (backtrack(r + 1)) return true
      usedCol[c] = false
      cols[r] = -1
    }
    return false
  }
  backtrack(0)
  return cols.map((c, r) => [r, c])
}

// Find up to 2 solutions and return them
function findSolutions(regions, limit = 2) {
  const n = regions.length
  const usedCol = new Array(n).fill(false)
  const usedReg = new Array(n).fill(false)
  const cols = new Array(n).fill(-1)
  const sols = []

  function dfs(r) {
    if (sols.length >= limit) return
    if (r === n) {
      sols.push(cols.map((c, row) => [row, c]))
      return
    }
    for (let c = 0; c < n; c++) {
      if (usedCol[c]) continue
      if (r > 0 && Math.abs(cols[r - 1] - c) <= 1) continue
      const reg = regions[r][c]
      if (usedReg[reg]) continue
      cols[r] = c
      usedCol[c] = true
      usedReg[reg] = true
      dfs(r + 1)
      usedReg[reg] = false
      usedCol[c] = false
      cols[r] = -1
    }
  }
  dfs(0)
  return sols
}

function countSolutions(regions, limit = 2) {
  return findSolutions(regions, limit).length
}

function refineToUnique(regions, solution, rng, options = {}) {
  const n = regions.length
  const solSet = new Set(solution.map(([r, c]) => `${r},${c}`))
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]]
  const lockRegs = new Set(options.lockRegs || [])

  for (let iter = 0; iter < 60; iter++) {
    const sols = findSolutions(regions, 2)
    if (sols.length === 1) {
      if (options.noSingle) {
        const counts = new Array(n).fill(0)
        for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) counts[regions[r][c]]++
        if (counts.some((v) => v <= 1)) return null
      }
      return regions
    }
    if (sols.length === 0) return null

    // Pick the alternate solution that differs from target solution
    const alt = sols.find((s) => s.some(([r, c]) => !solSet.has(`${r},${c}`)))
    if (!alt) return regions

    // Diff cells in alt that are not in solution
    const diffCells = shuffle(alt.filter(([r, c]) => !solSet.has(`${r},${c}`)), rng)
    let changed = false

    for (const [r, c] of diffCells) {
      const oldReg = regions[r][c]
      if (lockRegs.has(oldReg)) continue
      const neighborRegs = shuffle(
        [...new Set(
          dirs
            .map(([dr, dc]) => [r + dr, c + dc])
            .filter(([nr, nc]) => nr >= 0 && nr < n && nc >= 0 && nc < n)
            .map(([nr, nc]) => regions[nr][nc])
            .filter((reg) => reg !== oldReg && !lockRegs.has(reg))
        )],
        rng
      )
      for (const newReg of neighborRegs) {
        regions[r][c] = newReg
        if (isAllConnected(regions)) {
          changed = true
          break
        }
        regions[r][c] = oldReg
      }
      if (changed) break
    }
    if (!changed) break
  }
  return countSolutions(regions, 2) === 1 ? regions : null
}

function isAllConnected(regions) {
  const n = regions.length
  const cellsByReg = Array.from({ length: n }, () => [])
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      cellsByReg[regions[r][c]].push([r, c])
    }
  }
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]]
  for (let reg = 0; reg < n; reg++) {
    const cells = cellsByReg[reg]
    if (cells.length === 0) return false
    const set = new Set(cells.map(([r, c]) => `${r},${c}`))
    const visited = new Set()
    const queue = [cells[0]]
    visited.add(`${cells[0][0]},${cells[0][1]}`)
    while (queue.length) {
      const [cr, cc] = queue.shift()
      for (const [dr, dc] of dirs) {
        const nr = cr + dr
        const nc = cc + dc
        const key = `${nr},${nc}`
        if (set.has(key) && !visited.has(key)) {
          visited.add(key)
          queue.push([nr, nc])
        }
      }
    }
    if (visited.size !== cells.length) return false
  }
  return true
}

function growRegions(n, solution, rng, options = {}) {
  const regions = Array.from({ length: n }, () => new Array(n).fill(-1))
  const regSizes = new Array(n).fill(0)
  const lockedRegs = new Set()

  // Seed each region at its solution cell
  solution.forEach(([r, c], idx) => {
    regions[r][c] = idx
    regSizes[idx] = 1
  })

  // Optional: force a single-cell region for relax/tutorial levels
  if (options.forceSingle) {
    const pick = Math.floor(rng() * n)
    lockedRegs.add(pick)
  }

  // Optional: force specific pre-assigned cells
  if (options.presetCells) {
    for (const [r, c, reg] of options.presetCells) {
      regions[r][c] = reg
      regSizes[reg]++
    }
    if (options.lockRegs) {
      for (const lr of options.lockRegs) lockedRegs.add(lr)
    }
  }

  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]]
  let remaining = n * n - regSizes.reduce((a, b) => a + b, 0)

  let guard = 0
  while (remaining > 0 && guard < 2000) {
    guard++
    const candidates = []
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (regions[r][c] !== -1) continue
        const neighborRegs = []
        for (const [dr, dc] of dirs) {
          const nr = r + dr
          const nc = c + dc
          if (nr >= 0 && nr < n && nc >= 0 && nc < n) {
            const reg = regions[nr][nc]
            if (reg !== -1 && !lockedRegs.has(reg)) {
              neighborRegs.push(reg)
            }
          }
        }
        if (neighborRegs.length > 0) {
          candidates.push([r, c, neighborRegs])
        }
      }
    }
    if (candidates.length === 0) {
      // Fallback: unlock a locked region if stuck
      lockedRegs.clear()
      continue
    }
    const [r, c, neighborRegs] = candidates[Math.floor(rng() * candidates.length)]
    // Prefer smaller regions slightly for balanced shapes
    neighborRegs.sort((a, b) => regSizes[a] - regSizes[b])
    const chosen = rng() < 0.65 ? neighborRegs[0] : neighborRegs[Math.floor(rng() * neighborRegs.length)]
    regions[r][c] = chosen
    regSizes[chosen]++
    remaining--
  }

  // If noSingle is requested, ensure no region has size 1
  if (options.noSingle) {
    for (let reg = 0; reg < n; reg++) {
      if (regSizes[reg] === 1) return null
    }
  }

  return regions
}

function generateUniqueLevel(id, n, seed, options = {}) {
  let attempt = 0
  while (attempt < 200) {
    const curSeed = seed + attempt * 7919
    const rng = mulberry32(curSeed)
    const solution = options.fixedSolution || generatePlacement(n, rng)
    const rawRegions = growRegions(n, solution, rng, { ...options, noSingle: false })
    if (!rawRegions || !isAllConnected(rawRegions)) {
      attempt++
      continue
    }
    const regions = refineToUnique(rawRegions, solution, rng, options)
    if (regions && isAllConnected(regions) && countSolutions(regions, 2) === 1) {
      return {
        id,
        size: n,
        seed: curSeed,
        relax: !!options.relax,
        regions,
        solution
      }
    }
    attempt++
  }
  throw new Error(`Failed to generate unique level ${id} (size=${n})`)
}

// Hand-crafted & verified tutorial levels 1..4
function buildLevel1() {
  // 4x4: solution [(0,1),(1,3),(2,0),(3,2)]
  // Region 0 (green): (0,0),(0,1),(1,0),(1,1) -> step 4 safe cell (0,1)
  // Region 1 (yellow): (2,0) -> step 1 single cell
  // Region 2 (blue): (3,0),(3,1),(3,2) -> step 3 unique cell (3,2)
  // Region 3 (orange): rest -> player finishes (1,3)
  const regions = [
    [0, 0, 3, 3],
    [0, 0, 3, 3],
    [1, 3, 3, 3],
    [2, 2, 2, 3]
  ]
  const solution = [[0, 1], [1, 3], [2, 0], [3, 2]]
  if (!isAllConnected(regions) || countSolutions(regions, 2) !== 1) {
    throw new Error('Level 1 failed verification')
  }
  return { id: 1, size: 4, seed: 10001, relax: false, regions, solution }
}

function buildLevel2() {
  // 5x5 with single cell breakthrough
  return generateUniqueLevel(2, 5, 20002, { forceSingle: true, relax: false })
}

function buildLevel3() {
  // 5x5 no single cell, region 0 locked to col 0: (0,0),(1,0)
  const fixedSolution = [[0, 0], [1, 2], [2, 4], [3, 1], [4, 3]]
  return generateUniqueLevel(3, 5, 30003, {
    fixedSolution,
    presetCells: [[1, 0, 0]],
    lockRegs: [0],
    noSingle: true,
    relax: false
  })
}

function buildLevel4() {
  // 6x6 no single cell, region 0 locked to row 0: (0,4),(0,5)
  const fixedSolution = [[0, 4], [1, 1], [2, 3], [3, 5], [4, 2], [5, 0]]
  return generateUniqueLevel(4, 6, 40004, {
    fixedSolution,
    presetCells: [[0, 5, 0]],
    lockRegs: [0],
    noSingle: true,
    relax: false
  })
}

// Wave difficulty curve for levels 1..500
function getLevelSpec(id) {
  if (id === 5) return { size: 5, relax: true, forceSingle: true }
  if (id === 6) return { size: 7, relax: false, noSingle: true }
  if (id === 7) return { size: 6, relax: false, noSingle: false }
  if (id === 8) return { size: 6, relax: true, forceSingle: true }
  if (id === 9) return { size: 7, relax: false, noSingle: true }
  if (id === 10) return { size: 8, relax: false, noSingle: true }

  // Every 4th level is a relax breather level (size - 1 or single-cell breakthrough)
  const isRelax = id % 4 === 0
  if (id <= 20) {
    return isRelax
      ? { size: 6, relax: true, forceSingle: true }
      : { size: id % 2 === 0 ? 7 : 6, relax: false, noSingle: id >= 12 }
  }
  if (id <= 60) {
    return isRelax
      ? { size: 6, relax: true, forceSingle: true }
      : { size: id % 3 === 0 ? 8 : 7, relax: false, noSingle: true }
  }
  // 61..500: wave between 7x7 and 8x8 with relax breather every 4 levels
  return isRelax
    ? { size: 7, relax: true, forceSingle: true }
    : { size: id % 2 === 0 ? 8 : 7, relax: false, noSingle: true }
}

function main() {
  const allLevels = []
  allLevels.push(buildLevel1())
  allLevels.push(buildLevel2())
  allLevels.push(buildLevel3())
  allLevels.push(buildLevel4())

  for (let id = 5; id <= 500; id++) {
    const spec = getLevelSpec(id)
    const lv = generateUniqueLevel(id, spec.size, id * 104729 + 31337, spec)
    allLevels.push(lv)
    if (id % 100 === 0) {
      console.log(`Generated ${id}/500 levels...`)
    }
  }

  const dataDir = path.join(ROOT, 'src', 'data')
  const subDir = path.join(ROOT, 'src', 'subpackages', 'levels')
  fs.mkdirSync(dataDir, { recursive: true })
  fs.mkdirSync(subDir, { recursive: true })

  // Pack 1 (1..100) in main package
  fs.writeFileSync(
    path.join(dataDir, 'pack_001.json'),
    JSON.stringify(allLevels.slice(0, 100)),
    'utf-8'
  )

  // Packs 2..5 (101..500) in subpackages/levels/
  for (let p = 2; p <= 5; p++) {
    const start = (p - 1) * 100
    const end = p * 100
    fs.writeFileSync(
      path.join(subDir, `pack_00${p}.json`),
      JSON.stringify(allLevels.slice(start, end)),
      'utf-8'
    )
  }

  const pack1Size = fs.statSync(path.join(dataDir, 'pack_001.json')).size
  console.log(`Done! pack_001.json = ${(pack1Size / 1024).toFixed(1)} KB`)
}

main()
