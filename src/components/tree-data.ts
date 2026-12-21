import { computed, ref, watch, type Ref } from 'vue'
import type { SelectKey } from './select/types'
import type { TreeSelectOption } from './tree-select/types'

export interface TreeRow {
  option: TreeSelectOption
  level: number
  parent: TreeRow | null
  disabled: boolean
  hasChildren: boolean
  index: number
}

export function buildTreeRows(options: readonly TreeSelectOption[], disabledLevels: readonly number[]): TreeRow[] {
  const rows: TreeRow[] = []
  const levels = new Set(disabledLevels)
  const pending: { option: TreeSelectOption; parent: TreeRow | null }[] =
    options.map(option => ({ option, parent: null })).reverse()
  while (pending.length) {
    const { option, parent } = pending.pop()!
    const level = (parent?.level ?? 0) + 1
    const children = option.children ?? []
    const row = {
      option, level, parent, index: rows.length,
      disabled: Boolean(option.disabled) || levels.has(level),
      hasChildren: children.length > 0,
    }
    rows.push(row)
    for (let i = children.length - 1; i >= 0; i--) {
      pending.push({ option: children[i], parent: row })
    }
  }
  return rows
}

function matchTreeRows(rows: readonly TreeRow[], term: string) {
  const direct: TreeRow[] = []
  const path: TreeRow[] = []
  const branches = new Set<SelectKey>()
  // 倒序补齐路径。父节点即使已在路径上，也可能自己命中关键词。
  for (let i = rows.length - 1; i >= 0; i--) {
    const row = rows[i]
    if (row.option.label.toLocaleLowerCase().includes(term)) direct.push(row)
    else if (!branches.has(row.option.value)) continue
    path.push(row)
    if (row.parent) branches.add(row.parent.option.value)
  }
  return { direct: direct.reverse(), path: path.reverse(), branches }
}

function visibleTreeRows(rows: readonly TreeRow[], expanded: ReadonlySet<SelectKey>) {
  const openBranches = new Set<TreeRow>()
  return rows.filter(row => {
    if (row.parent && !openBranches.has(row.parent)) return false
    if (row.hasChildren && expanded.has(row.option.value)) openBranches.add(row)
    return true
  })
}

export function useTreeFilter(
  rows: Readonly<Ref<TreeRow[]>>, expanded: Ref<Set<SelectKey>>, filterable: () => boolean,
) {
  const query = ref('')
  const folded = ref(new Set<SelectKey>())
  watch(query, () => folded.value.clear(), { flush: 'sync' })
  watch(filterable, enabled => { if (!enabled) query.value = '' })

  const matches = computed(() => {
    const term = filterable() && query.value.trim().toLocaleLowerCase()
    return term ? matchTreeRows(rows.value, term) : undefined
  })
  const filtering = computed(() => !!matches.value)
  const directMatches = computed(() => matches.value?.direct)
  // 搜索时只折叠命中路径，清空关键词后恢复搜索前的展开状态。
  const openBranches = computed(() => matches.value
    ? new Set([...matches.value.branches].filter(key => !folded.value.has(key)))
    : expanded.value)
  const visible = computed(() => visibleTreeRows(matches.value?.path ?? rows.value, openBranches.value))
  function isBranch(row: TreeRow) {
    return matches.value?.branches.has(row.option.value) ?? row.hasChildren
  }
  function toggleBranch(key: SelectKey) {
    const keys = filtering.value ? folded.value : expanded.value
    if (keys.has(key)) keys.delete(key)
    else keys.add(key)
  }
  return { query, filtering, directMatches, openBranches, visible, isBranch, toggleBranch }
}
