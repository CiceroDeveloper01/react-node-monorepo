import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

type Props = {
  search: string;
  onSearchChange: (value: string) => void;
  onCreate: () => void;
};

export function CategoriesToolbar({
  search,
  onSearchChange,
  onCreate,
}: Props) {
  return (
    <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
      <div className="w-full md:max-w-sm">
        <Input
          placeholder="Buscar categoria..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      <Button onClick={onCreate}>Nova categoria</Button>
    </div>
  );
}