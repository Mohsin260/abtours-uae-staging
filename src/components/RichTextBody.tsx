import Link from 'next/link'
import React from 'react'

interface LexicalTextNode {
  type?: string
  text?: unknown
  format?: unknown
  children?: unknown
  tag?: unknown
  listType?: unknown
  url?: unknown
  fields?: {
    url?: unknown
    newTab?: unknown
    linkType?: unknown
  }
  [k: string]: unknown
}

interface LexicalRootShape {
  root?: {
    children?: LexicalTextNode[]
  }
}

const IS_BOLD = 1
const IS_ITALIC = 2

function renderChildren(nodes: unknown, keyPrefix: string): React.ReactNode {
  if (!Array.isArray(nodes)) return null
  return nodes.map((child, idx) => {
    if (!child || typeof child !== 'object') return null
    return renderNode(child as LexicalTextNode, `${keyPrefix}-${idx}`)
  })
}

function renderNode(node: LexicalTextNode, key: string): React.ReactNode {
  const type = node.type

  if (type === 'text') {
    const text = typeof node.text === 'string' ? node.text : ''
    if (!text) return null
    const fmt = typeof node.format === 'number' ? node.format : 0
    let el: React.ReactNode = text
    if ((fmt & IS_ITALIC) !== 0) {
      el = <em>{el}</em>
    }
    if ((fmt & IS_BOLD) !== 0) {
      el = <strong>{el}</strong>
    }
    return <React.Fragment key={key}>{el}</React.Fragment>
  }

  if (type === 'linebreak') {
    return <br key={key} />
  }

  if (type === 'paragraph') {
    const children = renderChildren(node.children, key)
    if (!children) return null
    return <p key={key}>{children}</p>
  }

  if (type === 'heading') {
    const children = renderChildren(node.children, key)
    if (!children) return null
    if (node.tag === 'h3') return <h3 key={key}>{children}</h3>
    if (node.tag === 'h4') return <h4 key={key}>{children}</h4>
    return <h2 key={key}>{children}</h2>
  }

  if (type === 'list') {
    const children = renderChildren(node.children, key)
    if (!children) return null
    if (node.listType === 'number') return <ol key={key}>{children}</ol>
    return <ul key={key}>{children}</ul>
  }

  if (type === 'listitem') {
    const children = renderChildren(node.children, key)
    if (!children) return null
    return <li key={key}>{children}</li>
  }

  if (type === 'link' || type === 'autolink') {
    const children = renderChildren(node.children, key)
    const rawUrl =
      typeof node.fields?.url === 'string'
        ? node.fields.url
        : typeof node.url === 'string'
          ? node.url
          : ''
    if (!rawUrl) {
      return <React.Fragment key={key}>{children}</React.Fragment>
    }
    const isExternal =
      Boolean(node.fields?.newTab) ||
      /^(https?:)?\/\//i.test(rawUrl) ||
      rawUrl.startsWith('mailto:') ||
      rawUrl.startsWith('tel:')
    if (isExternal) {
      return (
        <a key={key} href={rawUrl} target="_blank" rel="noopener noreferrer">
          {children}
        </a>
      )
    }
    return (
      <Link key={key} href={rawUrl}>
        {children}
      </Link>
    )
  }

  if (Array.isArray(node.children)) {
    return <React.Fragment key={key}>{renderChildren(node.children, key)}</React.Fragment>
  }

  return null
}

export function RichTextBody({
  value,
  fallbackParagraphs,
  className = 'prose',
}: {
  value?: unknown
  fallbackParagraphs?: string[]
  className?: string
}) {
  const rootChildren =
    value && typeof value === 'object' ? (value as LexicalRootShape).root?.children : undefined

  if (Array.isArray(rootChildren) && rootChildren.length > 0) {
    return <div className={className}>{renderChildren(rootChildren, 'rt')}</div>
  }

  if (fallbackParagraphs && fallbackParagraphs.length > 0) {
    return (
      <div className={className}>
        {fallbackParagraphs.map((p, idx) => (
          <p key={idx}>{p}</p>
        ))}
      </div>
    )
  }

  return null
}
