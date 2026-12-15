import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth as useClerkAuth } from "@clerk/clerk-react";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api.js";
import { Spinner } from "@/components/ui/spinner.tsx";
import { Button } from "@/components/ui/button.tsx";

export default function AuthCallback() {
  const navigate = useNavigate();
  const { isLoaded: clerkLoaded, isSignedIn } = useClerkAuth();
  const { isAuthenticated: isConvexAuthenticated, isLoading: convexLoading } = useConvexAuth();
  const updateCurrentUser = useMutation(api.users.updateCurrentUser);
  const currentUser = useQuery(
    api.users.getCurrentUser,
    isConvexAuthenticated ? {} : "skip",
  );

  const syncedRef = useRef(false);
  const [error, setError] = useState<string | null>(null);
  const [retryTick, setRetryTick] = useState(0);

  useEffect(() => {
    syncedRef.current = false;
  }, [retryTick]);

  useEffect(() => {
    if (!clerkLoaded || convexLoading) return;

    if (!isSignedIn) {
      void navigate("/", { replace: true });
      return;
    }

    if (!isConvexAuthenticated) return;

    if (!syncedRef.current) {
      syncedRef.current = true;
      setError(null);
      void updateCurrentUser().catch((err) => {
        setError(err instanceof Error ? err.message : "Failed to sync account");
      });
    }
  }, [
    clerkLoaded,
    convexLoading,
    isSignedIn,
    isConvexAuthenticated,
    updateCurrentUser,
    retryTick,
    navigate,
  ]);

  useEffect(() => {
    if (!isConvexAuthenticated || !currentUser) return;

    const role = currentUser.role;
    if (role === "admin") {
      void navigate("/admin", { replace: true });
    } else if (role === "writer") {
      void navigate("/writer", { replace: true });
    } else {
      void navigate("/dashboard", { replace: true });
    }
  }, [isConvexAuthenticated, currentUser, navigate]);

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-svh gap-6 px-4">
        <div className="flex flex-col items-center gap-2 text-center">
          <p className="text-destructive font-medium">Something went wrong</p>
          <p className="text-sm text-muted-foreground max-w-md">{error}</p>
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={() => void navigate("/", { replace: true })}>
            Return home
          </Button>
          <Button onClick={() => setRetryTick((n) => n + 1)}>Try again</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-svh gap-4">
      <Spinner className="size-8" />
      <p className="text-sm text-muted-foreground">Signing you in…</p>
    </div>
  );
}
