export default function TypingArea({
  quote,
  typed,
  inputRef,
  finished,
  running,
  onChange,
}) {
  return (
    <main className="w-full max-w-5xl">
      <section
        className="rounded-2xl border border-[#e2b714]/15 bg-[#323437]/60 p-6 shadow-2xl shadow-black/10 sm:p-8"
        aria-label="Typing passage"
      >
        <p
          className="break-words text-xl leading-relaxed tracking-wide sm:text-2xl"
          aria-live="polite"
        >
          {quote ? (
            [...quote].map((char, index) => {
              let status = "text-[#777a7c]";
              if (index < typed.length) {
                status =
                  typed[index] === char
                    ? "text-[#75bc67]"
                    : "rounded-sm bg-[#ca4754]/15 text-[#ed6673]";
              }
              return (
                <span className={status} key={`${index}-${char}`}>
                  {char}
                </span>
              );
            })
          ) : (
            <span className="text-sm">Loading passageâ€¦</span>
          )}
        </p>
      </section>

      <label className="sr-only" htmlFor="typing-input">
        Type the passage shown above
      </label>
      <textarea
        ref={inputRef}
        id="typing-input"
        className="mt-5 h-36 w-full resize-none rounded-xl border-2 border-[#3e4246] bg-[#323437] p-4 text-base text-[#d1d0c5] outline-none transition focus:border-[#e2b714] focus:shadow-[0_0_0_3px_rgba(226,183,20,0.08)] disabled:opacity-55 sm:text-lg"
        placeholder="Start typing here"
        value={typed}
        onChange={onChange}
        onKeyDown={(event) => {
          if (
            ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(
              event.key,
            )
          ) {
            event.preventDefault();
          }
        }}
        disabled={finished || !quote}
        autoFocus
        spellCheck="false"
        autoCapitalize="off"
        autoComplete="off"
      />
      <div className="mt-3 flex items-center justify-between text-sm text-[#777a7c]">
        <span>
          {running
            ? "Test in progress"
            : finished
              ? "Test complete"
              : "Choose a duration and start typing"}
        </span>
        <span>
          {typed.length} / {quote.length}
        </span>
      </div>
    </main>
  );
}
