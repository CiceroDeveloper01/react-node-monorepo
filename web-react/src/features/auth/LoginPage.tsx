import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { isAxiosError } from "axios";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAuth } from "./context";
import { getDefaultRouteForUser } from "./access";
import { loginSchema, type LoginFormValues } from "./schemas";

type LocationState = {
  from?: string;
};

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, login, user } = useAuth();
  const redirectTo = (location.state as LocationState | null)?.from || getDefaultRouteForUser(user);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "admin@admin.com",
      password: "admin",
    },
    mode: "onChange",
  });

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  function handleSubmit() {
    form.handleSubmit(async (values) => {
      try {
        const session = await login(values);
        toast.success("Login realizado com sucesso");
        navigate((location.state as LocationState | null)?.from || getDefaultRouteForUser(session.user), {
          replace: true,
        });
      } catch (error) {
        if (isAxiosError(error) && error.response?.status === 429) {
          return;
        }

        toast.error("Não foi possível autenticar");
      }
    })();
  }

  return (
    <section className="grid min-h-screen place-items-center bg-slate-100/70 px-4 py-8">
      <div className="w-full max-w-md">
        <Card className="overflow-hidden">
          <CardHeader className="space-y-2 border-b border-slate-100 bg-slate-50/80">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-sm font-bold text-white">
              ERP
            </div>
            <CardTitle className="text-2xl">Login</CardTitle>
            <CardDescription>
              Entre para acessar o dashboard administrativo.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5 pt-5">
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
              Admin inicial: <strong>admin@admin.com</strong> / <strong>admin</strong>
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">E-mail</label>
              <Input type="email" {...form.register("email")} />
              {form.formState.errors.email ? (
                <p className="text-xs text-red-500">{form.formState.errors.email.message}</p>
              ) : null}
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Senha</label>
              <Input type="password" {...form.register("password")} />
              {form.formState.errors.password ? (
                <p className="text-xs text-red-500">{form.formState.errors.password.message}</p>
              ) : null}
            </div>

            <Button
              className="w-full"
              onClick={handleSubmit}
              disabled={!form.formState.isValid || form.formState.isSubmitting}
            >
              {form.formState.isSubmitting ? "Entrando..." : "Entrar"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
