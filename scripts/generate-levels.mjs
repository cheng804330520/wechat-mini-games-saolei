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

// Human Logic Tier Grader (T1..T6): simulates human deduction without guessing
function gradeLogicTier(regions) {
  const n = regions.length
  const state = Array.from({ length: n }, () => new Array(n).fill(0)) // 0=open, 1=X, 2=pet
  let maxTier = 1

  const placePet = (r, c) => {
    state[r][c] = 2
    const reg = regions[r][c]
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (i === r && j === c) continue
        if (state[i][j] === 0) {
          if (i === r || j === c || regions[i][j] === reg || (Math.abs(i - r) <= 1 && Math.abs(j - c) <= 1)) {
            state[i][j] = 1
          }
        }
      }
    }
  }

  for (let step = 0; step < n * n; step++) {
    let progress = false
    // T1: Single remaining open cell in any region, row, or col
    for (let reg = 0; reg < n; reg++) {
      const open = []
      let hasPet = false
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          if (regions[r][c] !== reg) continue
          if (state[r][c] === 2) hasPet = true
          else if (state[r][c] === 0) open.push([r, c])
        }
      }
      if (!hasPet && open.length === 1) {
        placePet(open[0][0], open[0][1])
        progress = true
        break
      }
    }
    if (progress) continue

    // T2: Single remaining open cell in any row or column
    for (let r = 0; r < n && !progress; r++) {
      const open = []
      let hasPet = false
      for (let c = 0; c < n; c++) {
        if (state[r][c] === 2) hasPet = true
        else if (state[r][c] === 0) open.push([r, c])
      }
      if (!hasPet && open.length === 1) {
        maxTier = Math.max(maxTier, 2)
        placePet(open[0][0], open[0][1])
        progress = true
      }
    }
    if (progress) continue

    for (let c = 0; c < n && !progress; c++) {
      const open = []
      let hasPet = false
      for (let r = 0; r < n; r++) {
        if (state[r][c] === 2) hasPet = true
        else if (state[r][c] === 0) open.push([r, c])
      }
      if (!hasPet && open.length === 1) {
        maxTier = Math.max(maxTier, 2)
        placePet(open[0][0], open[0][1])
        progress = true
      }
    }
    if (progress) continue

    // T3: Region locked in a single row or column -> eliminate other cells in that row/col
    for (let reg = 0; reg < n && !progress; reg++) {
      const open = []
      let hasPet = false
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          if (regions[r][c] !== reg) continue
          if (state[r][c] === 2) hasPet = true
          else if (state[r][c] === 0) open.push([r, c])
        }
      }
      if (hasPet || open.length < 2) continue
      const sameRow = open.every(([r]) => r === open[0][0])
      const sameCol = open.every(([, c]) => c === open[0][1])
      if (sameRow) {
        const rr = open[0][0]
        for (let c = 0; c < n; c++) {
          if (regions[rr][c] !== reg && state[rr][c] === 0) {
            state[rr][c] = 1
            maxTier = Math.max(maxTier, 3)
            progress = true
          }
        }
      } else if (sameCol) {
        const cc = open[0][1]
        for (let r = 0; r < n; r++) {
          if (regions[r][cc] !== reg && state[r][cc] === 0) {
            state[r][cc] = 1
            maxTier = Math.max(maxTier, 3)
            progress = true
          }
        }
      }
    }
    if (progress) continue

    // T4: Shared neighbor elimination (cell adjacent to ALL open cells of a region)
    for (let reg = 0; reg < n && !progress; reg++) {
      const open = []
      let hasPet = false
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          if (regions[r][c] !== reg) continue
          if (state[r][c] === 2) hasPet = true
          else if (state[r][c] === 0) open.push([r, c])
        }
      }
      if (hasPet || open.length < 2) continue
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          if (state[r][c] !== 0 || regions[r][c] === reg) continue
          if (open.every(([or, oc]) => Math.abs(or - r) <= 1 && Math.abs(oc - c) <= 1)) {
            state[r][c] = 1
            maxTier = Math.max(maxTier, 4)
            progress = true
          }
        }
      }
    }
    if (!progress) break
  }

  let pets = 0
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (state[r][c] === 2) pets++
  return pets === n ? maxTier : 5
}

function generateUniqueLevel(id, n, seed, options = {}) {
  let attempt = 0
  while (attempt < 400) {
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
      const logicTier = gradeLogicTier(regions)
      if (options.maxTier && logicTier > options.maxTier) {
        attempt++
        continue
      }
      return {
        id,
        size: n,
        seed: curSeed,
        relax: !!options.relax,
        logicTier,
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

// Wave difficulty curve for levels 1..500 (strict T1-T2 for L1-15, T3 for L16-40, T4-T5 for L41+)
function getLevelSpec(id) {
  // Levels 5..15: 4x4 -> 5x5 -> 6x6, strictly maxTier: 2, relax every 3 levels
  if (id <= 15) {
    const isRelax = id % 3 === 0
    if (isRelax) return { size: id <= 9 ? 5 : 5, relax: true, forceSingle: true, maxTier: 2 }
    return { size: id <= 8 ? 5 : 6, relax: false, forceSingle: true, maxTier: 2 }
  }
  // Levels 16..40: 6x6 -> 7x7, maxTier: 3, relax every 3 levels
  if (id <= 40) {
    const isRelax = id % 3 === 0
    if (isRelax) return { size: 6, relax: true, forceSingle: true, maxTier: 2 }
    return { size: id <= 25 ? 6 : 7, relax: false, maxTier: 3 }
  }
  // Levels 41..500: 7x7 -> 8x8, relax every 4 levels
  const isRelax = id % 4 === 0
  return isRelax
    ? { size: 7, relax: true, forceSingle: true, maxTier: 3 }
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
