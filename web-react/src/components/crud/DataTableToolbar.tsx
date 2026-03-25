import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

type Props = {
  search: string
  onSearchChange: (value: string) => void
  onCreate?: () => void
}

export function DataTableToolbar({
  search,
  onSearchChange,
  onCreate,
}: Props) {
  return (
    <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
      <div className="w-full md:max-w-md">
        <Input
          placeholder="Buscar..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      {onCreate && <Button onClick={onCreate}>Novo</Button>}
    </div>
  )
}
