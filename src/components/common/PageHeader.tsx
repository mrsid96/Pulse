import { Link } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface PageHeaderProps {
  title: string
  subtitle?: string
  backTo?: string
  backLabel?: string
}

export function PageHeader({ title, subtitle, backTo = '/profile', backLabel = 'Back' }: PageHeaderProps) {
  return (
    <div className="space-y-1">
      <Link to={backTo}>
        <Button variant="ghost" size="sm" className="-ml-2 mb-2 h-9 gap-1 px-2">
          <ChevronLeft className="h-4 w-4" />
          {backLabel}
        </Button>
      </Link>
      <h1 className="text-2xl font-bold">{title}</h1>
      {subtitle && <p className="text-muted-foreground">{subtitle}</p>}
    </div>
  )
}
