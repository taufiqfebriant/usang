import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Navigate, createFileRoute } from "@tanstack/react-router";
import { AccessLayout } from "@/components/access-layout";
import { SessionState } from "@/components/session-state";
import { Button } from "@/components/ui/button";
import { auth, sessionOptions } from "@/lib/session";

export const Route = createFileRoute("/")({ component: Workspace });

function Workspace() {
  const queryClient = useQueryClient();
  const session = useQuery(sessionOptions);
  const signOut = useMutation({
    mutationFn: async () => {
      const { error } = await auth.signOut();
      if (error) {
        throw new Error("Sign-out failed.");
      }
    },
    onSuccess: async () => {
      await queryClient.cancelQueries({ queryKey: sessionOptions.queryKey });
      queryClient.setQueryData(sessionOptions.queryKey, null);
    },
  });

  if (session.data === null) {
    return <Navigate to="/login" replace />;
  }

  return (
    <AccessLayout>
      {session.isPending || session.isError ? (
        <SessionState failed={session.isError} retry={() => void session.refetch()} />
      ) : (
        <div className="access-form">
          <h1>Workspace</h1>
          <p className="intro">
            Signed in as <strong className="account-email">{session.data.email}</strong>
          </p>
          {signOut.isError && <p role="alert">Could not sign out. Try again.</p>}
          <Button variant="outline" disabled={signOut.isPending} onClick={() => signOut.mutate()}>
            {signOut.isPending ? "Signing out…" : "Sign out"}
          </Button>
        </div>
      )}
    </AccessLayout>
  );
}
