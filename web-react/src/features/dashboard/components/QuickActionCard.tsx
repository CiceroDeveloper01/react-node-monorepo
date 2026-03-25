import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";

type QuickActionCardProps = {
  title: string;
  description: string;
  href: string;
  icon: ReactNode;
};

export function QuickActionCard({ title, description, href, icon }: QuickActionCardProps) {
  return (
    <Link to={href}>
      <Card className="transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md">
        <CardContent className="flex items-start gap-3 pt-5">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
            {icon}
          </span>
          <div>
            <p className="text-sm font-semibold text-slate-900">{title}</p>
            <p className="mt-0.5 text-xs text-slate-600">{description}</p>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
