import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { getDefaultRouteForUser } from "./access";

export function AccessDeniedPage() {
  const { user } = useAuth();

  return (
    <section className="grid min-h-screen place-items-center bg-slate-100/70 px-4 py-8">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl">Acesso negado</CardTitle>
          <CardDescription>
            Seu usuário não possui permissão para acessar esta área.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Link to={getDefaultRouteForUser(user)} className="block">
            <Button className="w-full">Voltar</Button>
          </Link>
        </CardContent>
      </Card>
    </section>
  );
}
