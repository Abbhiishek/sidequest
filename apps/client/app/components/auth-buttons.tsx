import { signInWithGoogle, signOut } from "@sidequest/auth/client";
import { useRevalidator } from "react-router";

type AuthButtonsProps = {
  user: { name: string; image: string | null } | null;
};

export function AuthButtons({ user }: AuthButtonsProps) {
  const revalidator = useRevalidator();

  if (!user) {
    return (
      <button
        type="button"
        className="rounded-md bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-900"
        onClick={() => signInWithGoogle()}
      >
        Sign in with Google
      </button>
    );
  }

  return (
    <div className="flex items-center gap-3 text-sm">
      <span>{user.name}</span>
      <button
        type="button"
        className="rounded-md border border-slate-700 px-3 py-1.5"
        onClick={async () => {
          await signOut();
          await revalidator.revalidate();
        }}
      >
        Sign out
      </button>
    </div>
  );
}
