import { addArchiveNoticeBeforeFirstCallout } from '@/lib/utils/notionArchiveNotice'

describe('addArchiveNoticeBeforeFirstCallout', () => {
  it('inserts the notice before the first callout in nested article order', () => {
    const recordMap = {
      block: {
        page: {
          value: { id: 'page', type: 'page', content: ['intro', 'section', 'later'] }
        },
        intro: { value: { id: 'intro', type: 'paragraph', content: [] } },
        section: {
          value: {
            id: 'section',
            type: 'toggle',
            content: ['section-text', 'first-callout']
          }
        },
        'section-text': {
          value: { id: 'section-text', type: 'paragraph', content: [] }
        },
        'first-callout': {
          value: { id: 'first-callout', type: 'callout', content: [] }
        },
        later: { value: { id: 'later', type: 'callout', content: [] } }
      }
    }

    const result = addArchiveNoticeBeforeFirstCallout(recordMap, 'page')
    const nestedContent = result.block.section.value.content
    const noticeId = nestedContent[1]

    expect(nestedContent[2]).toBe('first-callout')
    expect(result.block.page.value.content).toEqual(['intro', 'section', 'later'])
    expect(recordMap.block.section.value.content).toEqual([
      'section-text',
      'first-callout'
    ])
    expect(result.block[noticeId].value).toMatchObject({
      id: noticeId,
      type: 'callout',
      format: { block_color: 'yellow_background' }
    })
    expect(result.block[noticeId].value.properties.title[0][0]).toContain(
      '历史归档文章'
    )
  })

  it('places the notice first when the article has no callout', () => {
    const recordMap = {
      block: {
        page: { value: { id: 'page', type: 'page', content: ['intro'] } },
        intro: { value: { id: 'intro', type: 'paragraph', content: [] } }
      }
    }

    const result = addArchiveNoticeBeforeFirstCallout(recordMap, 'page')

    expect(result.block.page.value.content[0]).not.toBe('intro')
    expect(result.block[result.block.page.value.content[0]].value.type).toBe(
      'callout'
    )
    expect(recordMap.block.page.value.content).toEqual(['intro'])
  })
})
