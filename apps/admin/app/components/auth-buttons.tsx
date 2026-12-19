"use client";

import { signInWithGoogle, signOut } from "@sidequest/auth/client";
import { useRouter } from "next/navigation";

type AuthButtonsProps = {
  signedIn: boolean;
};

export function AuthButtons({ signedIn }: AuthButtonsProps) {
  const router = useRouter();

  if (!signedIn) {
    return (
      <button
        type="button"
        className="rounded-md bg-slate-900 px-3 py-1.5 text-sm font-medium text-white"
        onClick={() => signInWithGoogle()}
      >
        Sign in with Google
      </button>
    );
  }

  return (
    <button
      type="button"
      className="rounded-md border border-slate-300 px-3 py-1.5 text-sm"
      onClick={async () => {
        await signOut();
        router.refresh();
      }}
    >
      Sign out
    </button>
  );
}
