import { Button } from "@/components/ui/button";

export function SessionState({ failed, retry }: { failed?: boolean; retry?: () => void }) {
  if (!failed) {
    return <p role="status">Checking your session…</p>;
  }

  return (
    <div className="access-form">
      <h1>Could not check your session</h1>
      <p className="intro">Check your connection and try again.</p>
      <Button onClick={retry}>Try again</Button>
    </div>
  );
}
