import { useQuery } from "convex/react";
import { useConvexAuth } from "convex/react";
import { api } from "@/convex/_generated/api.js";

export function useIsAdmin() {
  const { isAuthenticated } = useConvexAuth();
  const user = useQuery(api.users.getCurrentUser, isAuthenticated ? {} : "skip");
  return {
    user,
    isAdmin: user?.role === "admin",
    isLoading: isAuthenticated && user === undefined,
  };
}
