import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type FormDialogFactoryProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;

  title: string;
  description?: string;

  children: ReactNode;

  onSubmit: () => void;
  onCancel?: () => void;

  submitLabel?: string;
  cancelLabel?: string;

  loading?: boolean;
  disableSubmit?: boolean;
};

export function FormDialogFactory({
  open,
  onOpenChange,
  title,
  description,
  children,
  onSubmit,
  onCancel,
  submitLabel = "Salvar",
  cancelLabel = "Cancelar",
  loading = false,
  disableSubmit = false,
}: FormDialogFactoryProps) {
  function handleCancel() {
    if (onCancel) {
      onCancel();
    }
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description ? (
            <p className="text-sm text-slate-500">{description}</p>
          ) : null}
        </DialogHeader>

        <div className="space-y-4">{children}</div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={handleCancel}
            disabled={loading}
          >
            {cancelLabel}
          </Button>

          <Button
            type="button"
            onClick={onSubmit}
            disabled={loading || disableSubmit}
          >
            {loading ? "Salvando..." : submitLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}