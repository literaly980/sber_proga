"use client";

import { useEffect, useMemo, useState } from "react";
import * as Tabs from "@radix-ui/react-tabs";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useSupabase } from "@/hooks/useSupabase";
import { toast } from "@/lib/toast";

const EmailSchema = z.string().email("Некорректный email");

const SignInSchema = z.object({
  email: EmailSchema,
  password: z.string().min(6, "Минимум 6 символов"),
});

const SignUpSchema = z
  .object({
    email: EmailSchema,
    password: z.string().min(6, "Минимум 6 символов"),
    confirmPassword: z.string().min(6, "Минимум 6 символов"),
  })
  .refine((v) => v.password === v.confirmPassword, {
    message: "Пароли не совпадают",
    path: ["confirmPassword"],
  });

const ResetSchema = z.object({
  email: EmailSchema,
});

type SignInValues = z.infer<typeof SignInSchema>;
type SignUpValues = z.infer<typeof SignUpSchema>;
type ResetValues = z.infer<typeof ResetSchema>;

export default function AuthPage() {
  const supabase = useSupabase();
  const router = useRouter();
  const search = useSearchParams();
  const next = useMemo(() => search.get("next") || "/messages", [search]);
  const [tab, setTab] = useState<"signin" | "signup" | "reset">("signin");

  const isDemo = !supabase;

  const signInForm = useForm<SignInValues>({
    resolver: zodResolver(SignInSchema),
    defaultValues: { email: "", password: "" },
  });
  const signUpForm = useForm<SignUpValues>({
    resolver: zodResolver(SignUpSchema),
    defaultValues: { email: "", password: "", confirmPassword: "" },
  });
  const resetForm = useForm<ResetValues>({
    resolver: zodResolver(ResetSchema),
    defaultValues: { email: "" },
  });

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) router.replace("/messages");
    });
  }, [router, supabase]);

  if (isDemo) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-[var(--background)] text-[var(--foreground)]">
        <div className="w-full max-w-[520px] glass-card rounded-3xl border border-zinc-200 dark:border-zinc-800 p-8">
          <div className="text-2xl font-black tracking-tight">Сбер Наставник</div>
          <div className="text-sm text-zinc-500 dark:text-zinc-400 mt-2">
            Supabase не настроен на этом ноутбуке. Для демо можно продолжить без регистрации.
          </div>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              onClick={() => router.replace("/mentor")}
              className="md-button sber-gradient-bg text-white justify-center"
            >
              Открыть наставника
            </button>
            <button
              onClick={() => router.replace("/messages")}
              className="md-button bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 justify-center"
            >
              Открыть сообщения (демо)
            </button>
          </div>

          <div className="mt-6 text-xs text-zinc-500">
            Если нужен полноценный вход/регистрация, добавь в `.env.local`:
            <div className="mt-2 font-mono text-[11px] bg-zinc-100 dark:bg-zinc-800 rounded-2xl p-3">
              NEXT_PUBLIC_SUPABASE_URL=...
              <br />
              NEXT_PUBLIC_SUPABASE_ANON_KEY=...
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-[var(--background)] text-[var(--foreground)]">
      <div className="w-full max-w-[440px]">
        <div className="text-center mb-6">
          <div className="text-2xl font-black tracking-tight">Сбер Наставник</div>
          <div className="text-sm text-zinc-500 dark:text-zinc-400">Вход, регистрация и восстановление</div>
        </div>

        <div className="glass-card rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden">
          <Tabs.Root value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
            <Tabs.List className="grid grid-cols-3 bg-zinc-50/70 dark:bg-zinc-900/60 border-b border-zinc-200 dark:border-zinc-800">
              <Tabs.Trigger value="signin" className="py-3 text-sm font-bold data-[state=active]:text-sber-green">
                Вход
              </Tabs.Trigger>
              <Tabs.Trigger value="signup" className="py-3 text-sm font-bold data-[state=active]:text-sber-green">
                Регистрация
              </Tabs.Trigger>
              <Tabs.Trigger value="reset" className="py-3 text-sm font-bold data-[state=active]:text-sber-green">
                Сброс
              </Tabs.Trigger>
            </Tabs.List>

            <div className="p-6">
              <Tabs.Content value="signin">
                <form
                  className="space-y-4"
                  onSubmit={signInForm.handleSubmit(async (values) => {
                    if (!supabase) return;
                    const { error } = await supabase.auth.signInWithPassword(values);
                    if (error) {
                      toast("error", error.message);
                      return;
                    }
                    toast("success", "Вы вошли в аккаунт");
                    router.replace(next);
                  })}
                >
                  <Field label="Email" error={signInForm.formState.errors.email?.message}>
                    <input
                      type="email"
                      className="w-full rounded-xl bg-zinc-100 dark:bg-zinc-800 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-sber-green/30"
                      {...signInForm.register("email")}
                    />
                  </Field>
                  <Field label="Пароль" error={signInForm.formState.errors.password?.message}>
                    <input
                      type="password"
                      className="w-full rounded-xl bg-zinc-100 dark:bg-zinc-800 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-sber-green/30"
                      {...signInForm.register("password")}
                    />
                  </Field>
                  <button
                    type="submit"
                    className="w-full md-button sber-gradient-bg text-white justify-center"
                  >
                    Войти
                  </button>
                </form>
              </Tabs.Content>

              <Tabs.Content value="signup">
                <form
                  className="space-y-4"
                  onSubmit={signUpForm.handleSubmit(async (values) => {
                    if (!supabase) return;
                    const { error, data } = await supabase.auth.signUp({
                      email: values.email,
                      password: values.password,
                    });
                    if (error) {
                      toast("error", error.message);
                      return;
                    }
                    if (!data.user) {
                      toast("success", "Проверь почту для подтверждения регистрации");
                      return;
                    }
                    toast("success", "Аккаунт создан");
                    router.replace("/onboarding/theme");
                  })}
                >
                  <Field label="Email" error={signUpForm.formState.errors.email?.message}>
                    <input
                      type="email"
                      className="w-full rounded-xl bg-zinc-100 dark:bg-zinc-800 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-sber-green/30"
                      {...signUpForm.register("email")}
                    />
                  </Field>
                  <Field label="Пароль" error={signUpForm.formState.errors.password?.message}>
                    <input
                      type="password"
                      className="w-full rounded-xl bg-zinc-100 dark:bg-zinc-800 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-sber-green/30"
                      {...signUpForm.register("password")}
                    />
                  </Field>
                  <Field label="Повтор пароля" error={signUpForm.formState.errors.confirmPassword?.message}>
                    <input
                      type="password"
                      className="w-full rounded-xl bg-zinc-100 dark:bg-zinc-800 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-sber-green/30"
                      {...signUpForm.register("confirmPassword")}
                    />
                  </Field>
                  <button type="submit" className="w-full md-button sber-gradient-bg text-white justify-center">
                    Создать аккаунт
                  </button>
                </form>
              </Tabs.Content>

              <Tabs.Content value="reset">
                <form
                  className="space-y-4"
                  onSubmit={resetForm.handleSubmit(async (values) => {
                    if (!supabase) return;
                    const { error } = await supabase.auth.resetPasswordForEmail(values.email);
                    if (error) {
                      toast("error", error.message);
                      return;
                    }
                    toast("success", "Письмо для сброса отправлено");
                    setTab("signin");
                  })}
                >
                  <Field label="Email" error={resetForm.formState.errors.email?.message}>
                    <input
                      type="email"
                      className="w-full rounded-xl bg-zinc-100 dark:bg-zinc-800 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-sber-green/30"
                      {...resetForm.register("email")}
                    />
                  </Field>
                  <button type="submit" className="w-full md-button bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 justify-center">
                    Отправить ссылку
                  </button>
                </form>
              </Tabs.Content>
            </div>
          </Tabs.Root>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="text-sm font-bold">{label}</label>
        {error ? <span className="text-xs font-semibold text-red-500">{error}</span> : null}
      </div>
      {children}
    </div>
  );
}
