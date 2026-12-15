import { useCallback, useState } from "react";
import { useClerk, useUser as useClerkUser } from "@clerk/clerk-react";
import { useConvexAuth } from "convex/react";

export function useUser() {
  const { user, isLoaded } = useClerkUser();
  return {
    user: user
      ? {
          id: user.id,
          name: user.fullName ?? user.firstName ?? undefined,
          email: user.primaryEmailAddress?.emailAddress ?? undefined,
        }
      : null,
    isLoading: !isLoaded,
  };
}

export function useAuth() {
  const { openSignIn, signOut, loaded: clerkLoaded } = useClerk();
  const { isAuthenticated, isLoading: convexLoading } = useConvexAuth();
  const [error, setError] = useState<Error | null>(null);
  const [isActionLoading, setIsActionLoading] = useState(false);

  const signin = useCallback(async () => {
    setError(null);
    setIsActionLoading(true);
    try {
      await openSignIn({
        fallbackRedirectUrl: "/auth/callback",
      });
    } catch (err) {
      const e = err instanceof Error ? err : new Error(String(err));
      setError(e);
      throw e;
    } finally {
      setIsActionLoading(false);
    }
  }, [openSignIn]);

  const signout = useCallback(async () => {
    setError(null);
    setIsActionLoading(true);
    try {
      await signOut({ redirectUrl: "/" });
    } catch (err) {
      const e = err instanceof Error ? err : new Error(String(err));
      setError(e);
      throw e;
    } finally {
      setIsActionLoading(false);
    }
  }, [signOut]);

  return {
    isAuthenticated,
    isLoading: !clerkLoaded || convexLoading || isActionLoading,
    signin,
    signout,
    error,
  };
}
