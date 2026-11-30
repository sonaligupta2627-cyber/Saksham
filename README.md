# Saksham — a voice-only booth for bank slips

A voice-first prototype for people who cannot read or write. A person steps up to the booth and
speaks in simple Hindi. The machine fills a **pay-in (deposit) slip** or a **withdrawal slip**
for them, reads the important details back, and shows a print-ready copy. They only sign or give a
thumbprint at the counter.

Built for the *India Runs on Voice* hackathon (Civic services track).

## Run it (one command)

```
docker compose up
```

Then open **http://localhost:3000** in **Google Chrome** and allow the microphone when asked.

- No API keys are needed. Listening uses Chrome's built-in speech recognition. Speaking uses recorded clips in `app/audio/` (made once with `bash make-audio.sh` on a Mac); if a clip is missing, Chrome's own voice is used instead.
- No `.env` file is needed. See `.env.example` (it lists no variables).

## What you will see

A real booth has a sensor and a passbook slot. A web page has neither, so they are **simulated**.
Open the small **Presenter** tab (bottom-left, or press **P**) to use them.

1. Press **A** (person arrives). The machine says "Namaste".
2. It asks: *put money in, or take money out?* The person answers in a normal sentence.
   The chosen task stays at the top of the screen until the end.
3. It asks the person to place the passbook in the slot. Press **B** (passbook placed).
4. It says the details were found and asks: *is your name Sunita Devi?* If not, the person says their name.
5. It asks for the amount, shows it in big digits, and asks if that is right.
6. It shows the finished slip, "prints" it, hands the passbook back, and sends the person to the counter.
7. Press **L** (person leaves) at any time to reset.

The machine asks "yes or no" questions the simple way ("हाँ या ना से बताइए"), but accepts many ways of agreeing ("haan", "ho", "theek hai").
At any step the person can change their mind in a full sentence, for example *"yes that is my name, but I want to take money out now"*,
or say "go back".

**Name check.** The machine asks "Is your name X?". If the person says no and gives another name, it compares the two loosely
(Pramila and Parmila count as the same). If they do not match, the machine says so, and the person can ask "what name is in the passbook?".
From the second mismatch a keyboard opens beside the voice. After three mismatches the machine sends the person to the counter.

**When it does not understand**
- 1st try: "I did not understand. Could you say that again?" and the touch buttons appear.
- 2nd try: it shows large buttons under the microphone (or a number pad for amounts,
  or a keyboard along the bottom of the screen for the name). It keeps listening for voice too.
- Silence for 8 seconds: it repeats the question and shows the same buttons.

No microphone? Type what the person would say into the presenter panel (for example `jama karana`,
`haan`, `paanch sau tees`).

## Files

- `make-audio.sh` — records the spoken sentences (macOS only, run once).
- `app/app.js` — the whole conversation. Every spoken line is in one list at the top (`L`).
- `app/index.html`, `app/style.css` — the screen.
- `docker-compose.yml` — serves the app on port 3000.

## Honest limits

- Hindi works in Chrome. **Marwari has not been tested** and may be understood poorly.
- The machine finds key words in a sentence. It does not understand free speech the way a language model would.
- Sensor, passbook reading and printing are simulated. Only sample (fake) customers are used.
- The slips are modelled on typical bank slips, not copied from one bank. Aadhaar and mobile number on the withdrawal slip are **assumed** to come from the bank's own records (sample values here); a real pilot must check how often they exist.
- The name check is a light check, not security. The thumbprint or signature at the counter is the real check.
- Nothing is stored after the session ends.
