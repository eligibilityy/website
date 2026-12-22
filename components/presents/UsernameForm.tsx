"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useMorph } from "@/components/PageTransition";
import { buttonStyles } from "./styles";

export function UsernameForm() {
  const morph = useMorph();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const username = String(new FormData(event.currentTarget).get("username"))
      .trim()
      .replace(/^(https?:\/\/)?(www\.)?github\.com\//i, "")
      .replace(/^@|\/.*$/g, "");

    if (!/^[\w-]+$/.test(username)) {
      setError(true);
      return;
    }
    setError(false);
    startTransition(() => morph(`/presents/${username}`));
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      aria-busy={pending}
      className="flex flex-col gap-2"
    >
      <label htmlFor="username" className="text-gray-12">
        GitHub username
      </label>
      <div className="flex gap-2">
        <input
          id="username"
          name="username"
          placeholder="octocat"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          aria-invalid={error}
          aria-describedby={error ? "username-error" : undefined}
          onChange={() => setError(false)}
          className="w-full max-w-60 min-w-0 rounded-full bg-gray-3 px-4 py-1.5 text-base text-gray-12 outline-offset-2 placeholder:text-gray-9 focus-visible:outline-2 focus-visible:outline-white sm:text-sm"
        />
        <button
          type="submit"
          disabled={pending}
          className={`${buttonStyles} min-w-30`}
        >
          {pending ? "Wrapping" : "Wrap my year"}
        </button>
      </div>
      {error && (
        <p id="username-error" role="alert" className="text-xs text-[#ff9592]">
          Enter a GitHub username using letters, numbers and hyphens
        </p>
      )}
    </form>
  );
}
