import { Link } from '@/i18n/navigation'

interface RelatedTool {
  id: string
  href: string
  title: string
  description: string
}

interface RelatedToolsProps {
  title: string
  tools: RelatedTool[]
}

export default function RelatedTools({ title, tools }: RelatedToolsProps) {
  if (tools.length === 0) return null

  return (
    <div className="mt-10">
      <h2 className="text-base font-semibold text-text-main">{title}</h2>
      <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tools.map((tool) => (
          <Link
            key={tool.id}
            href={tool.href}
            className="group block rounded-md border border-line-strong p-4 transition-colors hover:border-acid/50 hover:bg-acid-hover"
          >
            <h3 className="text-sm font-medium text-text-sub group-hover:text-acid">
              {tool.title}
            </h3>
            <p className="mt-1 text-sm text-mist">{tool.description}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
