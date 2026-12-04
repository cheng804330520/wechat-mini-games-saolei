// Resolve static asset URLs safely for both WeChat Mini Program and H5 subpaths

export function staticAsset(relPath: string): string {
  const clean = relPath.replace(/^\/+/, '')
  // #ifdef MP-WEIXIN
  return `/static/${clean}`
  // #endif
  // #ifdef H5
  return `./static/${clean}`
  // #endif
}
