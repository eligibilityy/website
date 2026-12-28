"use client";

import { useEffect, useId, useReducer, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { TextRoll } from "@/components/TextRoll";
import { PhoneCheckIcon } from "./PhoneCheckIcon";
import { ringSpring, ringSweep, row, slot, swap, sweepDelay } from "./variants";

const CODE = "252628";
const LENGTH = CODE.length;
const PHONE_NUMBER = "+63 917 123 4567";
const ERROR = "That code doesn't match.";
const VERIFIED = "Phone number verified";
const CHECK_MS = 1100;
const RESENT_MS = 2000;

const EMPTY = "\u2007";

const CELL_GAP = 5;
const CELL_SHAPE = "aspect-square rounded-[34%] border-[1.5px]";
const CELL_WIDTH = `calc((100% - ${(LENGTH - 1) * CELL_GAP}px) / ${LENGTH})`;
const ringX = (index: number) =>
  `calc(${index * 100}% + ${index * CELL_GAP}px)`;

const BORDER = {
  idle: "var(--gray-8)",
  accent: "var(--gray-12)",
  error: "#e5484d",
  cell: "var(--gray-6)",
};

const LINK =
  "rounded-sm font-medium text-gray-12 outline-offset-4 transition-colors duration-150 ease-out hover:text-gray-11 focus-visible:outline-2 focus-visible:outline-gray-12";

type Status = "typing" | "checking" | "error" | "verified";
type State = { status: Status; value: string; resent: boolean };
type Action =
  | { type: "input"; text: string }
  | { type: "checked" }
  | { type: "resend" }
  | { type: "resendSettled" }
  | { type: "restart" };

const initialState: State = { status: "typing", value: "", resent: false };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "input": {
      if (state.status === "checking" || state.status === "verified")
        return state;
      const value = action.text.replace(/\D/g, "").slice(0, LENGTH);
      if (value === state.value) return state;
      return {
        ...state,
        value,
        status: value.length === LENGTH ? "checking" : "typing",
      };
    }
    case "checked":
      return state.value === CODE
        ? { ...state, status: "verified" }
        : { ...state, status: "error", value: "" };
    case "resend":
      return { status: "typing", value: "", resent: true };
    case "resendSettled":
      return { ...state, resent: false };
    case "restart":
      return initialState;
    default: {
      const unhandled: never = action;
      return unhandled;
    }
  }
}

function announcement({ status, resent }: State) {
  if (status === "checking") return "Checking code";
  if (status === "error") return ERROR;
  if (status === "verified") return VERIFIED;
  if (resent) return "New code sent";
  return "";
}

export function OtpInput() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const id = useId();

  const { status, value, resent } = state;
  const checking = status === "checking";
  const error = status === "error";
  const verified = status === "verified";
  const locked = checking || verified;
  const active = Math.min(value.length, LENGTH - 1);

  useEffect(() => {
    if (!checking) return;
    const timer = setTimeout(() => dispatch({ type: "checked" }), CHECK_MS);
    return () => clearTimeout(timer);
  }, [checking]);

  useEffect(() => {
    if (!resent) return;
    const timer = setTimeout(
      () => dispatch({ type: "resendSettled" }),
      RESENT_MS,
    );
    return () => clearTimeout(timer);
  }, [resent]);

  return (
    <MotionConfig reducedMotion="user">
      <figure className="my-8">
        <div className="flex h-[380px] flex-col items-center justify-center overflow-hidden rounded-xl bg-gray-2 px-3 py-16">
          <span role="status" className="sr-only">
            {announcement(state)}
          </span>

          <div className="w-full max-w-[360px] rounded-3xl bg-gray-4 p-1">
            <div className="flex h-13 items-center justify-between px-4">
              <p
                id={`${id}-number`}
                className="text-base text-gray-12 tabular-nums"
              >
                {PHONE_NUMBER}
              </p>
              <PhoneCheckIcon
                checked={verified}
                className="size-6 text-gray-12"
              />
            </div>

            <div className="rounded-[20px] bg-gray-2 p-4">
              <label
                htmlFor={`${id}-input`}
                className="block font-medium text-gray-12"
              >
                <TextRoll>
                  {verified ? VERIFIED : "Enter your verification code"}
                </TextRoll>
              </label>
              <div id={`${id}-hint`} className="relative">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.p key={verified ? "verified" : "enter"} {...swap}>
                    {verified
                      ? "Thanks for confirming it’s you."
                      : "We texted a 6-digit code to this number."}
                  </motion.p>
                </AnimatePresence>
              </div>

              <motion.div
                variants={row}
                initial={false}
                animate={error ? "shake" : "rest"}
                className="relative mt-3.5"
              >
                <div aria-hidden>
                  <div
                    className="grid grid-cols-6"
                    style={{ columnGap: CELL_GAP }}
                  >
                    {Array.from({ length: LENGTH }, (_, i) => (
                      <Cell
                        key={i}
                        char={value[i]}
                        dimmed={checking}
                        lit={locked}
                        delay={error ? sweepDelay(i, LENGTH) : 0}
                      />
                    ))}
                  </div>
                  <motion.span
                    className={`absolute top-0 left-0 ${CELL_SHAPE}`}
                    style={{
                      width: CELL_WIDTH,
                      borderColor: error
                        ? BORDER.error
                        : focused
                          ? BORDER.accent
                          : BORDER.idle,
                      transition: `border-color ${error ? 0 : 0.15}s ease-out`,
                    }}
                    initial={false}
                    animate={{
                      x: ringX(active),
                      opacity: locked ? 0 : 1,
                    }}
                    transition={{
                      x: error ? ringSweep : ringSpring,
                      opacity: { duration: 0.1 },
                    }}
                  />
                </div>

                <input
                  ref={inputRef}
                  id={`${id}-input`}
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  aria-describedby={
                    error ? `${id}-error` : `${id}-hint ${id}-number`
                  }
                  aria-invalid={error}
                  readOnly={locked}
                  value={value}
                  onChange={(event) =>
                    dispatch({ type: "input", text: event.target.value })
                  }
                  onFocus={() => setFocused(true)}
                  onBlur={() => setFocused(false)}
                  onSelect={({ currentTarget: input }) => {
                    const end = input.value.length;
                    if (
                      input.selectionStart !== end ||
                      input.selectionEnd !== end
                    )
                      input.setSelectionRange(end, end);
                  }}
                  className="absolute inset-0 size-full cursor-text bg-transparent text-base text-transparent caret-transparent outline-none"
                />
              </motion.div>

              <AnimatePresence initial={false}>
                {(checking || error) && (
                  <motion.div key="slot" {...slot} className="overflow-hidden">
                    <div className="relative grid h-9 items-end justify-items-center">
                      <AnimatePresence mode="popLayout" initial={false}>
                        {checking ? (
                          <motion.span key="spinner" {...swap}>
                            <Spinner />
                          </motion.span>
                        ) : (
                          <motion.p
                            key="error"
                            id={`${id}-error`}
                            className="text-danger"
                            {...swap}
                          >
                            {ERROR}
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="relative mt-4 w-full text-center">
            <AnimatePresence mode="popLayout" initial={false}>
              {verified ? (
                <motion.p key="restart" {...swap}>
                  <button
                    type="button"
                    onClick={() => {
                      dispatch({ type: "restart" });
                      inputRef.current?.focus({ preventScroll: true });
                    }}
                    className={LINK}
                  >
                    Start over
                  </button>
                </motion.p>
              ) : (
                <motion.p key="resend" {...swap}>
                  Didn’t get a text?{" "}
                  <button
                    type="button"
                    aria-disabled={resent}
                    onClick={() => {
                      if (!resent) dispatch({ type: "resend" });
                    }}
                    className={`${LINK} aria-disabled:cursor-default aria-disabled:text-gray-11`}
                  >
                    <TextRoll>{resent ? "Resent" : "Resend"}</TextRoll>
                  </button>
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </div>
        <figcaption className="mt-3 text-center text-xs text-gray-9">
          The code is{" "}
          <span className="font-medium text-gray-11 tabular-nums">{CODE}</span>.
          Try a wrong one first.
        </figcaption>
      </figure>
    </MotionConfig>
  );
}

function Spinner() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      aria-hidden
      className="size-5 animate-spin text-gray-12 [animation-duration:0.7s]"
    >
      <circle cx="10" cy="10" r="8" opacity={0.25} />
      <path d="M10 2a8 8 0 0 1 8 8" />
    </svg>
  );
}

function Cell({
  char,
  dimmed,
  lit,
  delay,
}: {
  char: string | undefined;
  dimmed: boolean;
  lit: boolean;
  delay: number;
}) {
  return (
    <span
      style={{
        borderColor: lit ? BORDER.accent : BORDER.cell,
        transition: `border-color 0.2s ease-out ${delay}s`,
      }}
      className={`relative text-base tabular-nums ${CELL_SHAPE}`}
    >
      <motion.span
        initial={false}
        animate={{ opacity: char === undefined ? 1 : 0 }}
        transition={{ duration: 0.15, delay }}
        className="absolute inset-0 grid place-items-center text-gray-7"
      >
        0
      </motion.span>
      <span
        className={`absolute inset-0 grid place-items-center transition-colors duration-200 ease-out ${
          dimmed ? "text-gray-9" : "text-gray-12"
        }`}
      >
        <TextRoll delay={delay}>{char ?? EMPTY}</TextRoll>
      </span>
    </span>
  );
}
