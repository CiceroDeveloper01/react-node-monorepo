import { Button } from "@/components/ui/button";

type RowActionsProps<T> = {
  item: T;
  onEdit?: (item: T) => void;
  onDelete?: (item: T) => void;
  onDetails?: (item: T) => void;
};

export function RowActions<T>({
  item,
  onEdit,
  onDelete,
  onDetails,
}: RowActionsProps<T>) {
  return (
    <div className="flex items-center justify-center gap-1">
      {onDetails && (
        <Button variant="ghost" size="sm" onClick={() => onDetails(item)}>
          Detalhes
        </Button>
      )}

      {onEdit && (
        <Button variant="outline" size="sm" onClick={() => onEdit(item)}>
          Editar
        </Button>
      )}

      {onDelete && (
        <Button variant="ghost" size="sm" className="text-red-600 hover:bg-red-50 hover:text-red-700" onClick={() => onDelete(item)}>
          Excluir
        </Button>
      )}
    </div>
  );
}
