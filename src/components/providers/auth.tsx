import { ClerkProvider } from "@clerk/clerk-react";

const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

if (!publishableKey) {
  console.warn("Missing VITE_CLERK_PUBLISHABLE_KEY in environment");
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider
      publishableKey={publishableKey ?? ""}
      afterSignInUrl="/auth/callback"
      afterSignUpUrl="/auth/callback"
    >
      {children}
    </ClerkProvider>
  );
}
