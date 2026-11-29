import { useForm } from "@tanstack/react-form";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Navigate, createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { AccessLayout } from "@/components/access-layout";
import { SessionState } from "@/components/session-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { auth, sessionOptions } from "@/lib/session";

export const Route = createFileRoute("/login")({ component: Login });

const credentials = z.object({
  email: z.string().trim().pipe(z.email("Enter a valid email address.")),
  password: z.string().min(1, "Enter your password.").max(128, "Use at most 128 characters."),
});

function Login() {
  const queryClient = useQueryClient();
  const session = useQuery(sessionOptions);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [formError, setFormError] = useState("");
  const form = useForm({
    defaultValues: { email: "", password: "" },
    validators: { onSubmit: credentials },
    onSubmit: async ({ value }) => {
      try {
        const { error } = await auth.signIn.email(credentials.parse(value));
        if (error?.status === 401) {
          setFormError("Check your email and password, then try again.");
        } else if (error?.status === 429) {
          setFormError("Too many attempts. Wait a moment and try again.");
        } else if (error) {
          setFormError("Could not sign in. Try again.");
        } else {
          await queryClient.invalidateQueries({ queryKey: sessionOptions.queryKey });
        }
      } catch {
        setFormError("Could not sign in. Check your connection and try again.");
      }
    },
  });

  if (session.data) {
    return <Navigate to="/" replace />;
  }

  return (
    <AccessLayout>
      {session.isPending || session.isError ? (
        <SessionState failed={session.isError} retry={() => void session.refetch()} />
      ) : (
        <div className="access-form">
          <h1>Sign in</h1>
          <p className="intro">Use your workspace email and password.</p>
          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              if (form.state.isSubmitting) {
                return;
              }
              setFormError("");
              void form.handleSubmit();
            }}
          >
            <form.Field name="email">
              {(field) => {
                const error = field.state.meta.errors[0]?.message;
                return (
                  <div className="field">
                    <label htmlFor={field.name}>Email address</label>
                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) => field.handleChange(event.target.value)}
                      aria-invalid={!!error}
                      aria-describedby={error ? "email-error" : undefined}
                      type="email"
                      autoComplete="username"
                      placeholder="you@example.com"
                      required
                    />
                    {error && (
                      <p id="email-error" role="alert">
                        {error}
                      </p>
                    )}
                  </div>
                );
              }}
            </form.Field>
            <form.Field name="password">
              {(field) => {
                const error = field.state.meta.errors[0]?.message;
                return (
                  <div className="field">
                    <label htmlFor={field.name}>Password</label>
                    <div className="password-field">
                      <Input
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(event) => field.handleChange(event.target.value)}
                        aria-invalid={!!error}
                        aria-describedby={error ? "password-error" : undefined}
                        type={passwordVisible ? "text" : "password"}
                        autoComplete="current-password"
                        className="pr-18"
                        maxLength={128}
                        required
                      />
                      <Button
                        className="password-toggle"
                        variant="outline"
                        type="button"
                        aria-controls={field.name}
                        aria-label={passwordVisible ? "Hide password" : "Show password"}
                        onClick={() => setPasswordVisible(!passwordVisible)}
                      >
                        {passwordVisible ? "Hide" : "Show"}
                      </Button>
                    </div>
                    {error && (
                      <p id="password-error" role="alert">
                        {error}
                      </p>
                    )}
                  </div>
                );
              }}
            </form.Field>
            {formError && <p role="alert">{formError}</p>}
            <form.Subscribe selector={(state) => state.isSubmitting}>
              {(isSubmitting) => (
                <Button type="submit" disabled={isSubmitting} className="w-full">
                  {isSubmitting ? "Signing in…" : "Sign in"}
                </Button>
              )}
            </form.Subscribe>
          </form>
        </div>
      )}
    </AccessLayout>
  );
}
