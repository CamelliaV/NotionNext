const ARCHIVE_NOTICE_TEXT =
  '历史归档文章，内容可能已经过时，请结合当前情况自行甄别。'

/**
 * Adds an archive callout before the first existing callout in article order.
 * If the article has no callout, the notice is placed at the article start.
 */
export function addArchiveNoticeBeforeFirstCallout(recordMap, rootPageId) {
  const blocks = recordMap?.block
  if (!blocks || !blocks[rootPageId]?.value) return recordMap

  const location = findFirstCallout(blocks, rootPageId, new Set([rootPageId]))
  const parentId = location?.parentId ?? rootPageId
  const parentEntry = blocks[parentId]
  const parentBlock = parentEntry?.value
  if (!parentBlock) return recordMap

  const content = Array.isArray(parentBlock.content) ? parentBlock.content : []
  const targetIndex = location ? content.indexOf(location.blockId) : 0
  const insertionIndex = targetIndex >= 0 ? targetIndex : 0
  const noticeBlockId = getUniqueBlockId(blocks)

  const noticeBlock = {
    id: noticeBlockId,
    type: 'callout',
    parent_id: parentBlock.id,
    properties: {
      title: [[ARCHIVE_NOTICE_TEXT, []]]
    },
    format: {
      block_color: 'yellow_background',
      page_icon: '⚠️'
    },
    content: []
  }

  return {
    ...recordMap,
    block: {
      ...blocks,
      [noticeBlockId]: { role: 'reader', value: noticeBlock },
      [parentId]: {
        ...parentEntry,
        value: {
          ...parentBlock,
          content: [
            ...content.slice(0, insertionIndex),
            noticeBlockId,
            ...content.slice(insertionIndex)
          ]
        }
      }
    }
  }
}

function findFirstCallout(blocks, parentId, visited) {
  const parentBlock = blocks[parentId]?.value
  for (const childId of parentBlock?.content || []) {
    if (visited.has(childId)) continue

    const childBlock = blocks[childId]?.value
    if (!childBlock) continue
    visited.add(childId)

    if (childBlock.type === 'callout') return { parentId, blockId: childId }

    const nestedCallout = findFirstCallout(blocks, childId, visited)
    if (nestedCallout) return nestedCallout
  }
  return null
}

function getUniqueBlockId(blocks) {
  let sequence = 1
  let id
  do {
    id = `ffffffff-ffff-4fff-8fff-${sequence.toString(16).padStart(12, '0')}`
    sequence++
  } while (blocks[id])
  return id
}
