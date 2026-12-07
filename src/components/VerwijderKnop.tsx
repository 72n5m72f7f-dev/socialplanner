"use client";

import { verwijderPost } from "@/app/(app)/acties";

export default function VerwijderKnop({ postId }: { postId: string }) {
  return (
    <form
      action={verwijderPost.bind(null, postId)}
      onSubmit={(e) => {
        if (!confirm("Weet je zeker dat je deze post wilt verwijderen?")) e.preventDefault();
      }}
    >
      <button className="text-xs text-red-600 hover:underline">Post verwijderen</button>
    </form>
  );
}
