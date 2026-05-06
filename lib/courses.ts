/**
 * Canonical course catalog used by the academy routes.
 *
 * The new routes consume this file directly:
 *   /academy/courses                                   — list
 *   /academy/courses/[slug]                            — overview
 *   /academy/courses/[slug]/lessons/[lessonSlug]       — lesson runtime
 *
 * lib/courseContent.ts and lib/modules5-8.ts are kept as legacy reference
 * material; they aren't wired into the new routes.
 */

export interface QuizQuestion {
  id: string;
  question: string;
  choices: string[];
  correctIndex: number;
  explanation: string;
}

export interface Lesson {
  slug: string;
  title: string;
  summary: string;
  /** Plain text with `## ` headers, blank-line paragraphs, and `- ` bullets. */
  body: string;
  reflectionPrompt: string;
  exercise: string;
  quiz: QuizQuestion[];
  /** Used for "X min" labels in lists. */
  estimatedMinutes: number;
}

export interface Course {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  /** Short emoji or icon name for the card. */
  emoji: string;
  /** Coarse difficulty marker. */
  level: "Beginner" | "Intermediate" | "All levels";
  tier: "free" | "premium";
  lessons: Lesson[];
}

const stoicism: Course = {
  slug: "digital-stoicism",
  title: "Digital Stoicism",
  subtitle: "Ancient Wisdom for Modern Distraction",
  description:
    "Five short lessons on applying Stoic practice — voluntary discomfort, the dichotomy of control, premeditatio malorum, journaling, and the view from above — to phones, feeds, and focus.",
  emoji: "🏛️",
  level: "Beginner",
  tier: "free",
  lessons: [
    {
      slug: "dichotomy-of-control",
      title: "The Dichotomy of Control",
      summary:
        "Why most digital anxiety comes from trying to control things you can't, and how to redirect attention to what you actually own.",
      estimatedMinutes: 8,
      body: `## What Epictetus actually said

Epictetus opened the Enchiridion with one sentence that still cuts: "Some things are up to us; some things are not."

What's up to you: your attention, your judgments, your actions, your willingness to begin again after a slip.

What's not up to you: the algorithm, what your friends post, who replies to you, whether a stranger likes your photo.

## Why your phone is engineered around the wrong half

The attention economy is a multibillion-dollar industry built around making you care about the half of life you cannot control. Notifications, comments, view counts, ratios — all of these are designed to grab the part of your psychology that flinches at things outside your power.

The Stoic move isn't to stop caring. It's to stop spending your attention on things you cannot change.

## A practical translation

When you feel the urge to check, pause and ask: "Is the thing I'm about to check up to me?"

- An unread message from a person you love? Yes — your reply is up to you.
- A view count? No.
- A heated comment thread? No.
- Your own deep work session? Yes.

The yes-list is small. That's the point.

## Before next lesson

Pick one feed (Instagram, X, TikTok, YouTube, doesn't matter) and notice how much of what it shows you is about things outside your control. Don't fix it yet. Just notice.`,
      reflectionPrompt:
        "Name three things on your phone that consistently pull at attention but live entirely outside your control. What changes if you simply let them stay outside your control?",
      exercise:
        "For 24 hours, before opening any social app, say one sentence aloud (or in your head): 'Is what I'm about to look at up to me?' Count how many times the answer is 'no'.",
      quiz: [
        {
          id: "q1",
          question: "What is the central distinction Epictetus draws in the Enchiridion?",
          choices: [
            "Pleasure vs. pain",
            "What is up to us vs. what is not",
            "Public vs. private",
            "Body vs. mind",
          ],
          correctIndex: 1,
          explanation:
            "Epictetus opens with: 'Some things are up to us; some things are not.' That distinction is the foundation of Stoic practice.",
        },
        {
          id: "q2",
          question: "Which of these is up to you, in the Stoic sense?",
          choices: [
            "How many likes your post gets",
            "Whether a friend replies to your message",
            "Your decision to put the phone down",
            "Whether a video goes viral",
          ],
          correctIndex: 2,
          explanation:
            "Your own action — putting the phone down — is the only one of these you actually control.",
        },
        {
          id: "q3",
          question: "Why does the lesson call attention 'engineered around the wrong half'?",
          choices: [
            "Because phones cause migraines",
            "Because the attention economy maximizes engagement with things outside your control",
            "Because Stoics dislike technology",
            "Because all social media is bad",
          ],
          correctIndex: 1,
          explanation:
            "The lesson's point is structural, not moral: the apps profit from keeping your attention on things you cannot change.",
        },
      ],
    },
    {
      slug: "voluntary-discomfort",
      title: "Voluntary Discomfort",
      summary:
        "How tiny, chosen difficulty rewires your tolerance for boredom — the same boredom your phone is solving for you.",
      estimatedMinutes: 10,
      body: `## The strange habit of rich Stoics

Seneca, who could afford anything, regularly slept on a hard floor and ate peasant food for a few days at a time. Marcus Aurelius, the most powerful man alive, made a practice of imagining poverty.

This wasn't masochism. It was training.

## What they were training

Two muscles you cannot build any other way:

1. **Tolerance for discomfort.** When you have rehearsed not having something, losing it stops being terrifying.
2. **Awareness of what is sufficient.** When you eat peasant food on purpose for three days, ordinary food tastes extraordinary.

Both muscles are exactly the ones a phone-saturated life atrophies.

## Why this is a digital wellness lesson

Your phone exists to remove every micro-discomfort: the boredom of a bus stop, the awkward five seconds of an elevator ride, the silence between thoughts. None of those discomforts is dangerous. But your nervous system, never asked to sit with them, slowly forgets how.

When you finally do sit with one — say, in a forced moment offline — you feel an itch that was never that strong before phones. The itch isn't the discomfort. The itch is the *unfamiliarity* of discomfort.

## A 7-day micro-practice

Pick one of these and do it daily for a week:

- Stand in a queue without checking your phone.
- Wait for an elevator looking only at the wall.
- Walk to the next room without grabbing the device.
- Eat one meal slowly, with no screen and no music.

You are not being a monk. You are reminding your nervous system that discomfort is survivable.

## What this is not

This is not about hating your phone, hating yourself, or earning suffering points. The Stoics were practical: they trained because untrained muscles fail under load. That's all.`,
      reflectionPrompt:
        "What is the smallest discomfort your phone solves for you most often? What would happen if you let it go unsolved tomorrow, just once?",
      exercise:
        "Tomorrow, identify one moment of waiting (queue, elevator, kettle boiling). Do not reach for your phone. Stand there. That is the entire exercise.",
      quiz: [
        {
          id: "q1",
          question: "What were Seneca's bouts of voluntary discomfort actually training?",
          choices: [
            "Athletic performance",
            "Tolerance for discomfort and awareness of sufficiency",
            "Punishment for sin",
            "Public reputation for toughness",
          ],
          correctIndex: 1,
          explanation:
            "The lesson frames it as training two muscles: discomfort tolerance and the recognition of what is enough.",
        },
        {
          id: "q2",
          question: "Why does the lesson say modern phones are relevant to this Stoic practice?",
          choices: [
            "Because phones cause physical pain",
            "Because phones eliminate every micro-discomfort, atrophying tolerance",
            "Because Stoics predicted smartphones",
            "Because notifications are addictive",
          ],
          correctIndex: 1,
          explanation:
            "The argument is that the nervous system loses tolerance for boredom because phones never let it appear.",
        },
        {
          id: "q3",
          question: "What is the suggested 7-day micro-practice?",
          choices: [
            "Quit social media entirely",
            "Spend a week in a monastery",
            "Pick one small daily moment and resist using the phone",
            "Sleep on the floor",
          ],
          correctIndex: 2,
          explanation:
            "The exercise scales the Stoic practice down to a single deliberately-uncomfortable moment per day.",
        },
      ],
    },
    {
      slug: "premeditatio-malorum",
      title: "Premeditatio Malorum",
      summary:
        "Pre-imagining the worst, on purpose — and why it builds calmer mornings, quieter evenings, and saner choices about screens.",
      estimatedMinutes: 8,
      body: `## A counterintuitive practice

The Stoics had a daily ritual called *premeditatio malorum* — the pre-meditation of evils. Each morning, you'd briefly imagine the things that could go wrong: a difficult person, an annoying interruption, a setback, even loss.

It sounds gloomy. In practice, people who try it for a week report the opposite: lower morning anxiety, fewer overreactions, more gratitude for what's still intact.

## Why it works

Most of our distress comes from being ambushed by the gap between expectation and reality. When the bus is late and you'd assumed it would be on time, the lateness *and* the surprise both cost you.

If you'd already privately rehearsed "the bus might be late today," reality lands softly. You're not pretending to be happy about it; you've simply pre-paid the surprise.

## Phones, screens, and the ambush

Most digital relapses come from ambush. You sat down to write. You picked up the phone "for one second" because you were sure you wouldn't get pulled in. Forty-five minutes later, here you are.

Premeditatio for screens looks like this:

> "When I sit down to write at 9am, I will probably feel an urge to check my phone within 10 minutes. The urge will feel important. It will feel like I just remembered something I have to do. I will recognize that as the urge, not as a real reminder."

Now the urge can't ambush you. You named it before it arrived.

## A 60-second morning practice

Before opening any app tomorrow morning:

1. Name one thing that is likely to pull at your attention today (a person, an app, a worry).
2. Imagine it happening.
3. Decide, calmly, what you'll do when it does.

That's it. The whole practice fits between brushing your teeth and putting on shoes.

## A small warning

Don't grind this into anxiety. Pre-meditation is *brief* and ends with a chosen response. If you find yourself spiraling, you've passed the line — return to ordinary breath and start the day.`,
      reflectionPrompt:
        "What's the most predictable digital ambush in your week? Describe it as if you already know it's coming — because you do.",
      exercise:
        "Tomorrow morning, before unlocking your phone, name one urge you expect to feel today and pre-decide your response. Write the response down on paper if you can.",
      quiz: [
        {
          id: "q1",
          question: "What does 'premeditatio malorum' translate to?",
          choices: [
            "Premeditation of pleasures",
            "Pre-meditation of evils",
            "Memorial of the dead",
            "Morning prayer",
          ],
          correctIndex: 1,
          explanation:
            "Premeditatio malorum literally means the pre-meditation of evils — imagining what might go wrong before it does.",
        },
        {
          id: "q2",
          question: "According to the lesson, why does pre-imagining the worst calm the mind?",
          choices: [
            "Because pessimism is correct",
            "Because it reduces the gap between expectation and reality",
            "Because Stoics enjoyed suffering",
            "Because it predicts the future accurately",
          ],
          correctIndex: 1,
          explanation:
            "The mechanism is closing the expectation-reality gap, so reality lands without the extra cost of surprise.",
        },
        {
          id: "q3",
          question: "How does the lesson apply premeditatio to phone use?",
          choices: [
            "By suggesting people quit phones entirely",
            "By recommending you imagine future technology",
            "By naming likely urges in advance so they can't ambush you",
            "By having you write a journal at night",
          ],
          correctIndex: 2,
          explanation:
            "Naming an urge before it arrives strips it of its ambush quality, making it easier to choose your response.",
        },
      ],
    },
    {
      slug: "stoic-journaling",
      title: "Stoic Journaling",
      summary:
        "Marcus Aurelius wrote Meditations to himself, not to us. Why writing privately at the end of the day rebuilds attention.",
      estimatedMinutes: 9,
      body: `## A book that wasn't a book

Meditations was Marcus Aurelius's private journal. He never intended for anyone to read it. The most powerful man in the Roman world spent a few minutes most evenings writing himself short notes — reminders, corrections, observations.

It wasn't poetry. It wasn't theology. It was a practice.

## What journaling actually does

Done well, an evening journal:

- Compresses the day into something the mind can actually digest.
- Names what was hard, so it stops looping.
- Names what went well, so you don't move past it.
- Identifies one thing to do differently tomorrow.

Notice that list does not include "describe your feelings in detail" or "process your trauma." Stoic journaling is more like a mechanic's logbook than a therapist's couch.

## Why this matters for digital wellness

Without a daily landing pad, every screen-saturated day flows into the next one with no boundary. Your mind never closes the day. So your phone becomes the night-shift janitor: at 11pm you're scrolling because nothing has been concluded.

A 5-minute journal is the conclusion.

## The 4-line evening journal

You don't need a leather Moleskine. A note app, a scrap of paper, the back of a receipt — anything works. Four lines:

1. **What did I do today that I'm glad about?**
2. **What did I do that I'd quietly redo if I could?**
3. **What pulled at my attention more than it deserved?**
4. **What's the one thing I want to protect tomorrow?**

That's the entire practice.

## A note on honesty

The point of a private journal is that nobody else reads it — including, eventually, you. Don't perform. Don't write what you'd want a future biographer to find. The honesty is the practice.`,
      reflectionPrompt:
        "What's the smallest journaling habit you could keep for 30 days, even on hard days? Describe the absolute floor — the version that survives travel, sickness, and chaos.",
      exercise:
        "Tonight, before sleeping, write four lines using the prompts above. If you skip a day this week, do not catch up. Just begin again the next day.",
      quiz: [
        {
          id: "q1",
          question: "What was Meditations originally written as?",
          choices: [
            "A speech to the Roman Senate",
            "A private journal Marcus Aurelius wrote to himself",
            "A philosophy textbook",
            "A letter to his son",
          ],
          correctIndex: 1,
          explanation:
            "Meditations was Marcus's private practice. He never intended for it to be published.",
        },
        {
          id: "q2",
          question: "Which of these is closest to the lesson's view of Stoic journaling?",
          choices: [
            "A long poetic essay each night",
            "A mechanic's logbook for the day",
            "A trauma processing tool",
            "A daily prayer",
          ],
          correctIndex: 1,
          explanation:
            "The lesson explicitly contrasts a logbook with a therapy session — it's a practical tool, not catharsis.",
        },
        {
          id: "q3",
          question: "What's the lesson's connection between journaling and screen use?",
          choices: [
            "Journaling prevents screen addiction",
            "Without a daily landing pad, the phone becomes a substitute for closing the day",
            "Pen and paper are healthier than screens",
            "Journaling improves typing speed",
          ],
          correctIndex: 1,
          explanation:
            "The lesson frames journaling as the missing 'conclusion' of the day, which evening scrolling otherwise tries to fill.",
        },
      ],
    },
    {
      slug: "view-from-above",
      title: "The View from Above",
      summary:
        "Marcus Aurelius's mental practice of zooming out — and why a once-a-day zoom is one of the cheapest defences against compulsive scrolling.",
      estimatedMinutes: 7,
      body: `## A 1,800-year-old technique

Marcus Aurelius repeatedly used a mental move he never gave a name. Modern Stoics call it *the view from above*.

The practice: in your mind's eye, rise above your current location. See the building. See the city. See the country. See the planet, slowly turning. From there, briefly observe your own life — your worries, your phone, the comment thread you were just refreshing — as one small thing in a much larger picture.

Then come back.

## Why it's not escapism

Done badly, this becomes nihilism: "nothing matters, so why bother." Done well, it does the opposite — it returns you to your life with a clear sense of which things actually matter and which were just loud.

A trash comment on Instagram does not survive the trip from low orbit. Most viral arguments don't either. The people you love do. Your health does. The kind of person you're becoming does.

## Phones are a low-altitude device

Phones live at zero altitude — face-pressed-against-the-ground close. Everything looks enormous because nothing else is in the frame.

The view from above is the corrective lens.

## A 90-second practice

You can do this on a walk, in bed, or stuck in traffic:

1. Close your eyes (if you're not driving).
2. Imagine yourself slowly rising. Building. Neighborhood. City. Country. Earth from space.
3. Look at the version of yourself you just left behind. Look at your day. Look at the phone in your pocket.
4. Decide what would matter from up there. Make a small note of it.
5. Slowly come back.

## What to expect

The first time, this can feel cheesy. Do it three times anyway. By the fourth, most people stop noticing the cheesiness and start noticing how strong the recalibration actually is.`,
      reflectionPrompt:
        "From the view from above, what's one thing you are currently treating as urgent that probably isn't? What's one thing you are treating as small that probably isn't?",
      exercise:
        "Once today, for 90 seconds, run the view-from-above practice. Then write a single sentence about what changed in your sense of priority.",
      quiz: [
        {
          id: "q1",
          question: "What is 'the view from above' in Stoic practice?",
          choices: [
            "An astrology technique",
            "Mentally zooming out from your life to see it in a wider frame",
            "A breathing exercise",
            "A type of meditation involving chanting",
          ],
          correctIndex: 1,
          explanation:
            "It's a perspective-shifting visualization Marcus Aurelius used repeatedly throughout Meditations.",
        },
        {
          id: "q2",
          question: "How does the lesson distinguish 'view from above' from nihilism?",
          choices: [
            "By insisting nothing matters",
            "By using it to clarify what does matter, not to dismiss everything",
            "By limiting it to religious contexts",
            "By tying it to screen time",
          ],
          correctIndex: 1,
          explanation:
            "The lesson is explicit: done well, the practice clarifies priorities rather than nullifying them.",
        },
        {
          id: "q3",
          question: "Why does the lesson call phones a 'low-altitude device'?",
          choices: [
            "Because they're physically small",
            "Because their screen is close to your face",
            "Because they make small things look enormous by removing context",
            "Because they have GPS",
          ],
          correctIndex: 2,
          explanation:
            "The metaphor is about framing: phones strip context, so trivial things appear large. The view from above restores context.",
        },
      ],
    },
  ],
};

const ubuntu: Course = {
  slug: "ubuntu-and-community",
  title: "Ubuntu and Community",
  subtitle: "Rebuilding Real Connection",
  description:
    "Five lessons drawing on Ubuntu philosophy and modern loneliness research. We are because we are — and the path out of compulsive feeds runs through real people, not better algorithms.",
  emoji: "🌍",
  level: "Beginner",
  tier: "free",
  lessons: [
    {
      slug: "umuntu-ngumuntu",
      title: "Umuntu Ngumuntu Ngabantu",
      summary:
        "The Ubuntu axiom 'a person is a person through other people' — and why it indicts the entire model of solitary scrolling.",
      estimatedMinutes: 7,
      body: `## A sentence with weight

In isiZulu, *umuntu ngumuntu ngabantu* — a person is a person through other people. Variants exist across Bantu languages. The basic claim: your humanity is not a private possession. It's relational, formed and maintained inside community.

Western individualism reads this as poetic. It is not poetic. It is closer to a physics statement.

## What this implies

If your humanity is something you build *through* other people, then prolonged disconnection isn't just lonely — it actually atrophies who you are. The you that exists in a social vacuum is a smaller, narrower you, no matter how many followers you have.

This is a strong claim. It's also exactly what social isolation research has been showing for decades, framed differently.

## What scrolling actually replaces

A feed is parasocial: you witness people without being witnessed. Hour after hour of one-way attention slowly trains you that this is what connection feels like. It isn't. Connection requires being seen back.

Ubuntu reframes the digital wellness question. The question isn't "how do I use less of my phone?" The question is: "where am I being seen, and where am I only watching?"

## A practical implication

Audit your week. How much of your "connection" is actually one-way watching?

- Hours scrolling through other people's lives.
- Hours of video where you cannot speak back.
- Group chats you read but never post in.

None of these are bad in themselves. But if they make up most of your social diet, you are eating without being eaten with — and Ubuntu says you cannot become a full person that way.

## The repair

Repair is small and concrete. One sit-down meal with someone you actually like, fully present. One voice note instead of a text. One vulnerable sentence instead of a meme. The repair is not viral and will never trend.`,
      reflectionPrompt:
        "Where in your week are you being seen back, not just watching others? If the honest answer is 'almost nowhere,' what is one place you could rebuild it?",
      exercise:
        "This week, send one voice note (not a text, not an emoji) to a person you actually like, simply telling them you were thinking about them. Notice your own reaction to doing it.",
      quiz: [
        {
          id: "q1",
          question: "What does 'umuntu ngumuntu ngabantu' mean?",
          choices: [
            "A man stands alone",
            "A person is a person through other people",
            "Strength comes from solitude",
            "We are what we eat",
          ],
          correctIndex: 1,
          explanation:
            "It's a foundational Ubuntu axiom: humanity is built and maintained through relationship.",
        },
        {
          id: "q2",
          question: "Why does the lesson criticize parasocial scrolling?",
          choices: [
            "Because it's illegal",
            "Because it offers witnessing without being witnessed back",
            "Because it's slower than reading",
            "Because phones are bad",
          ],
          correctIndex: 1,
          explanation:
            "The lesson's core point: connection requires reciprocity, and feeds are structurally one-way.",
        },
        {
          id: "q3",
          question: "What kind of repair does the lesson recommend?",
          choices: [
            "A 30-day social media detox",
            "Joining a megachurch",
            "Small concrete reciprocal acts of being seen and seeing",
            "Moving to a village",
          ],
          correctIndex: 2,
          explanation:
            "The lesson favors small, two-way acts (a meal, a voice note, a vulnerable sentence) over dramatic detoxes.",
        },
      ],
    },
    {
      slug: "loneliness-vs-solitude",
      title: "Loneliness vs Solitude",
      summary:
        "Phones blur the difference between being alone and being lonely. Why solitude is a skill, and how to rebuild it without doom.",
      estimatedMinutes: 8,
      body: `## Two very different states

Solitude is being alone *and at home in it*. It is generative. People do their best thinking, prayer, art, and grief in solitude.

Loneliness is being alone *and aching for connection*. It is depleting. It is the brain's smoke alarm telling you that you're under-connected, and like a smoke alarm, it's unpleasant on purpose.

A phone reliably eliminates both — but only on the surface. Underneath, the phone makes loneliness worse, because it offers proximity (lots of people on a screen) without contact (none of them in the room).

## Why we keep confusing them

Modern life trains us to treat any moment of being alone as a problem to be solved. Pick a queue, a bus stop, a quiet evening — most adults instinctively reach for the phone within seconds. The reach is protective: most of us never learned that the alone-feeling is sometimes solitude trying to start, not loneliness.

Until you can sit with five quiet minutes without instinctively reaching, you cannot tell the two states apart.

## What solitude actually does

Solitude is the only place where:

- Half-formed thoughts become whole ones.
- Grief that was running gets a chance to land.
- The boredom your nervous system needs in order to rest actually arrives.

Phones short-circuit all three. None of them are dramatic. All of them are non-negotiable for a sane life.

## How to rebuild solitude — gently

You're not training for a 10-day silent retreat. You're training for ten minutes.

- Once a day, sit somewhere quiet for 5 minutes with no phone, no podcast, no audiobook.
- The first few days will feel itchy. That's the nervous system noticing the absence of stimulation.
- Around day 4–7, most people start to notice quiet thoughts they didn't know they had. That's solitude.

If the alone-feeling becomes loneliness — sharp, painful, with a real ache for someone — *that is information*, not failure. Reach out to a real person, not a feed.`,
      reflectionPrompt:
        "Last time you reached for your phone in a quiet moment, were you fleeing loneliness or interrupting solitude? Be honest. The two often look identical from the outside.",
      exercise:
        "Once today, sit with no input — no phone, no podcast, no book — for 5 minutes. Just exist in the room. Note one thing that surfaced when nothing else was filling the space.",
      quiz: [
        {
          id: "q1",
          question: "How does the lesson distinguish loneliness from solitude?",
          choices: [
            "Loneliness is daytime, solitude is night",
            "Solitude is being alone and at home in it; loneliness is being alone and aching for connection",
            "They are the same thing",
            "Solitude requires a religious tradition",
          ],
          correctIndex: 1,
          explanation:
            "The lesson treats them as fundamentally different states, even though both can occur in physical aloneness.",
        },
        {
          id: "q2",
          question: "Why does the lesson say a phone makes loneliness worse, not better?",
          choices: [
            "Because phones cost money",
            "Because they offer proximity without real contact",
            "Because they have small screens",
            "Because they emit blue light",
          ],
          correctIndex: 1,
          explanation:
            "The lesson is explicit: a phone gives you many people on screen but no one in the room.",
        },
        {
          id: "q3",
          question: "What does the lesson say about an aloneness that becomes painfully sharp?",
          choices: [
            "Push through it",
            "Open Instagram",
            "Treat it as information and reach out to a real person",
            "Take a sleeping pill",
          ],
          correctIndex: 2,
          explanation:
            "Sharp loneliness is data, not failure — and the response is real human contact, not a feed.",
        },
      ],
    },
    {
      slug: "embodied-presence",
      title: "Embodied Presence",
      summary:
        "Why presence is a body skill, not a willpower skill — and how Ubuntu's emphasis on being-with-people maps to a phone-free meal, a real walk, a quiet hand on a shoulder.",
      estimatedMinutes: 7,
      body: `## Presence is physical

Most of us were taught presence as a mental discipline: focus harder, listen better, stop being distracted. The harder you try, the more you fail.

Older traditions, including Ubuntu, treat presence as something the body does first. You are present because your body has shown up to a place, in front of a person, without an exit hatch in your pocket.

## The exit hatch problem

A phone is an exit hatch. Even when you don't open it, you know you can. The mind knows. So during dinner with a friend, during prayer, during a meeting — a part of attention is held back, in case the exit hatch is needed.

Held-back attention is not presence.

## What full embodied presence looks like

Three small markers:

- Your hands are not on the phone, in your pocket near the phone, or planning to reach for it.
- Your eyes are oriented to the people in the room.
- Your body has agreed to stay until this moment is over, not until you get bored.

You can practice this with the smallest things: a 10-minute conversation, a meal, a walk together. Presence is not reserved for retreat weekends.

## A common slip

You'll do this for a day, feel great, then catch yourself two days later half-checked-out at lunch with someone important. The slip isn't a failure of love. It's the muscle returning to its baseline.

The repair is the same: notice, put the phone down, return your eyes.

## Where Ubuntu fits

Recall *umuntu ngumuntu ngabantu*. If you are made through others, presence with others is not a courtesy — it's literally the substrate of who you become. You cannot phone-half your way into deeper personhood.`,
      reflectionPrompt:
        "When did you last spend an hour with someone with no phone within reach? What did the conversation cost you to have that way — and what did it gain?",
      exercise:
        "Have one meal this week (with someone, or alone) with no phone within reach — not in pocket, not on the table. Note what was different.",
      quiz: [
        {
          id: "q1",
          question: "How does the lesson reframe presence?",
          choices: [
            "As an advanced meditation skill",
            "As a body skill that starts with where the body actually is",
            "As a religious discipline",
            "As a willpower problem",
          ],
          correctIndex: 1,
          explanation:
            "The lesson's central claim is that presence is something the body does first, not a mental act of will.",
        },
        {
          id: "q2",
          question: "What is the 'exit hatch problem'?",
          choices: [
            "Buildings without fire exits",
            "An emergency exit on phones",
            "The phone in your pocket holding back part of your attention even when you don't open it",
            "Apps that cannot be uninstalled",
          ],
          correctIndex: 2,
          explanation:
            "Even an unused phone keeps a portion of attention in reserve, which the lesson argues breaks full presence.",
        },
        {
          id: "q3",
          question: "Where does Ubuntu fit into this lesson?",
          choices: [
            "It says phones are forbidden",
            "It frames presence with others as the substrate of becoming a fuller person",
            "It requires meditation",
            "It is a Linux distribution",
          ],
          correctIndex: 1,
          explanation:
            "The lesson links *umuntu ngumuntu ngabantu* to the practical claim that real presence builds personhood.",
        },
      ],
    },
    {
      slug: "reciprocity-and-gifts",
      title: "Reciprocity and Gifts",
      summary:
        "Why community is built on small, costly, ongoing exchanges — and why the parasocial economy makes them feel optional when they aren't.",
      estimatedMinutes: 8,
      body: `## A community is a balance sheet of gifts

Across many traditional societies, including the African contexts that gave us Ubuntu, community is not held together by abstract goodwill. It is held together by ongoing, mutual gift-giving: time, food, help, attention, money, presence at funerals and weddings.

The gifts are small. They never balance perfectly. That imbalance is the point — it keeps the relationship in motion.

## What the parasocial economy gets wrong

Online "community" is usually frictionless. You follow, you watch, you like, you scroll past. There is no cost. There is no asymmetric debt to a specific person. There is no expectation that you'll show up for them on a hard Wednesday.

Frictionless connection is not connection. It's *content*.

## The cost is the feature

Real community involves things that don't scale: cooking too much rice for a sick neighbor; sitting through someone's grief monologue; chipping in for a wedding; staying twenty extra minutes at a hospital bed; texting back when you don't feel like it.

Each of those costs you something. That cost is what makes the relationship real. Strip the cost, and you have content again.

## Practice

Three concrete moves you can make this month:

1. Pick one person you've drifted from. Send a real message. Not "hey." A real one.
2. Show up at one event you'd ordinarily skip. Weddings, funerals, birthdays. Stay long enough to be present.
3. Help one person with one small concrete thing — a ride, a meal, an hour of help. Not announce it online. Just do it.

## A note for the introverts

This is not a recipe for becoming an extrovert. It is a recipe for keeping a small number of real relationships alive. Two close friends with whom there is real reciprocity beat two thousand follows.`,
      reflectionPrompt:
        "Who in your life have you been treating as content rather than community? What's one small, costly act of reciprocity you can make this week?",
      exercise:
        "Identify one person to whom you owe a small return gift — a thank-you, a follow-up, a visit. Make the return this week, even if it is small.",
      quiz: [
        {
          id: "q1",
          question: "What does the lesson say is the substrate of traditional community?",
          choices: [
            "Shared abstract values",
            "A balance sheet of small ongoing gifts",
            "Religious belief",
            "Geographic proximity alone",
          ],
          correctIndex: 1,
          explanation:
            "The lesson explicitly describes community as ongoing, asymmetric mutual gift-giving.",
        },
        {
          id: "q2",
          question: "What does the lesson call frictionless connection?",
          choices: [
            "Content",
            "True community",
            "Friendship",
            "Loneliness",
          ],
          correctIndex: 0,
          explanation:
            "When there's no cost or asymmetric debt, what you have is content, not community — that's the lesson's claim.",
        },
        {
          id: "q3",
          question: "What does the lesson recommend introverts do with this idea?",
          choices: [
            "Force themselves to become extroverts",
            "Use it to keep a small number of real relationships alive",
            "Move to a village",
            "Hire a community manager",
          ],
          correctIndex: 1,
          explanation:
            "The lesson is explicit: this isn't a personality overhaul, it's relationship maintenance.",
        },
      ],
    },
    {
      slug: "rebuilding-rituals",
      title: "Rebuilding Rituals",
      summary:
        "Most societies kept attention healthy with shared rituals. We've lost most of them. Why a small repeating shared act is worth more than a perfect productivity system.",
      estimatedMinutes: 7,
      body: `## What a ritual actually is

A ritual is a repeating shared act with a stable shape. Sunday lunch. Friday prayer. The morning greeting at the office. A weekly call with your mother. A standing dinner with two friends.

Rituals are unfashionable in modern productivity culture, which optimizes for novelty. But every traditional culture, including the African and global wisdom traditions this academy draws from, considered them load-bearing.

## Why rituals reduce screen reliance

A ritual creates a fixed point in the week. When you have several fixed points, the structureless weekend stops feeling like an open void to fill with scrolling.

A weekend with no rituals is a weekend the algorithm will quietly take.

## Three rituals worth (re)building

These are starter examples. Pick one and let it be small:

- **A weekly meal.** Same day, same people, same shape, every week. Phones off the table. Conversation can be small.
- **A weekly walk.** With one specific person. Same route. No performance. Just the walk.
- **A morning greeting.** Five minutes with whoever you live with, before the day grabs you. Tea, coffee, prayer, silence — the form doesn't matter; the steadiness does.

## What kills new rituals

- Trying to be too ambitious on day one.
- Rescheduling in the first month.
- Performing the ritual on social media.
- Inviting too many people.

Keep it small, fixed, low-key, and offline.

## A 90-day frame

A ritual takes about 90 days to feel real. In the first month, you'll feel awkward. In the second, you'll forget why you started. In the third, it'll feel like part of your life.

Don't quit at month two.`,
      reflectionPrompt:
        "What's one repeating shared act you could install in your week — small, low-key, with one or two specific people — that you'd be willing to honor for 90 days?",
      exercise:
        "Pick one ritual. Schedule its first instance this week. Tell the other person it's an experiment, and that you'll honor it for 90 days even on bad days.",
      quiz: [
        {
          id: "q1",
          question: "How does the lesson define a ritual?",
          choices: [
            "A religious sacrament",
            "A repeating shared act with a stable shape",
            "A daily journaling habit",
            "A formal ceremony",
          ],
          correctIndex: 1,
          explanation:
            "The lesson uses a deliberately broad, secular definition: any repeating shared act with stable shape.",
        },
        {
          id: "q2",
          question: "Why does the lesson connect rituals to screen reliance?",
          choices: [
            "Because rituals replace screen time directly",
            "Because rituals create fixed points so unstructured time isn't filled by scrolling",
            "Because rituals are religious",
            "Because rituals are easier than habits",
          ],
          correctIndex: 1,
          explanation:
            "The argument is structural: anchored time becomes harder for an algorithm to absorb.",
        },
        {
          id: "q3",
          question: "What does the lesson say tends to kill new rituals?",
          choices: [
            "Bad weather",
            "Excessive ambition, early rescheduling, performance, and overly large groups",
            "Lack of money",
            "Religious differences",
          ],
          correctIndex: 1,
          explanation:
            "Those four — over-ambition, early flakiness, social-media performance, and inviting too many — are the lesson's listed failure modes.",
        },
      ],
    },
  ],
};

const deepWork: Course = {
  slug: "deep-work-and-digital-minimalism",
  title: "Deep Work and Digital Minimalism",
  subtitle: "Cal Newport's framework, adapted for messy real lives",
  description:
    "Five lessons on the practice of focus: why fragmented work doesn't add up, how to design a 'deep work block' that survives interruptions, and what digital minimalism actually means once the buzzwords come off.",
  emoji: "⚡",
  level: "Intermediate",
  tier: "free",
  lessons: [
    {
      slug: "what-deep-work-is",
      title: "What Deep Work Actually Is",
      summary:
        "Deep work is not 'long work.' It's cognitively demanding work, done without context-switching, that produces results shallow work cannot.",
      estimatedMinutes: 8,
      body: `## A precise definition

Cal Newport defines deep work as "professional activities performed in a state of distraction-free concentration that push your cognitive capabilities to their limit."

Three things stand out:

1. *Distraction-free.* Not "less distracted." Zero interruptions inside the block.
2. *Pushes your cognitive capabilities.* You're working at the edge of what you can do — slightly uncomfortable.
3. *Produces irreplaceable value.* Whatever the output is, it could not have been produced by an interrupted, fragmented version of you.

If any of those three is missing, you have shallow work — not bad, just different.

## What shallow work is for

Shallow work — emails, scheduling, status updates, formatting — is necessary. The mistake is treating it as a substitute for deep work and feeling busy without producing.

## Why fragmentation is so destructive

Every interruption — including a 5-second glance at a notification — costs roughly 20–25 minutes to recover from, on average. You don't recover instantly. You recover in stages.

A 4-hour workday with one interruption every 15 minutes is not 4 hours of work. It is closer to 30 minutes of real work and 3.5 hours of paper-pushing while the brain tries to context-switch back.

## The implication for screens

Screens — specifically notifications and the unblocked browser — are the single biggest source of avoidable interruption in most people's day. Phones in particular act as portable interruption machines.

Removing those is not a cute productivity trick. It's the difference between fake work and real work.

## The minimum viable deep block

You don't start with 4-hour blocks. You start with 25 minutes:

- One specific task, named in advance.
- Phone in another room. Not on silent. Not face-down. Another room.
- Browser tabs unrelated to the task closed.
- Timer set for 25 minutes.
- When it rings, stop. Stand up. Walk around. Then decide whether to do another block.

That's it. The whole practice. Master 25 minutes before scaling.`,
      reflectionPrompt:
        "What is one piece of work you do regularly that requires deep work but that you currently do shallow? What does that cost you that you've been pretending not to see?",
      exercise:
        "Tomorrow, do one 25-minute deep work block on one task. Phone in another room. No browser tabs unrelated to the task. After it ends, write one line: what got done.",
      quiz: [
        {
          id: "q1",
          question: "Which of these is closest to Newport's definition of deep work?",
          choices: [
            "Long hours at a desk",
            "Distraction-free concentration that pushes cognitive limits",
            "Anything done on a computer",
            "Multitasking efficiently",
          ],
          correctIndex: 1,
          explanation:
            "The lesson cites Newport's definition directly — distraction-free concentration that pushes cognitive capabilities.",
        },
        {
          id: "q2",
          question: "Roughly how long does the lesson say it takes to recover from a single interruption?",
          choices: [
            "10 seconds",
            "1 minute",
            "20–25 minutes",
            "Several hours",
          ],
          correctIndex: 2,
          explanation:
            "The lesson cites the well-documented 20–25 minute average recovery time per interruption.",
        },
        {
          id: "q3",
          question: "What is the 'minimum viable deep block' the lesson recommends starting with?",
          choices: [
            "8 hours",
            "4 hours",
            "1 hour",
            "25 minutes",
          ],
          correctIndex: 3,
          explanation:
            "The lesson is explicit: master 25 minutes first, then scale.",
        },
      ],
    },
    {
      slug: "the-shutdown-ritual",
      title: "The Shutdown Ritual",
      summary:
        "Why ending your work day on purpose protects deep work the next morning, and how to do it in 5 minutes.",
      estimatedMinutes: 7,
      body: `## A small habit with a big effect

Most knowledge workers don't really stop. They drift out of work — close a laptop, half-think about a problem on the bus, check a message at dinner, open a browser tab at 10pm. The work bleeds into the evening, and the evening can't really fight back.

Newport's solution is small: an end-of-day shutdown ritual.

## The ritual

It takes about 5 minutes:

1. Look at your task list / inbox / calendar one last time.
2. Note any incomplete tasks. Decide what tomorrow will start with.
3. Say a phrase out loud or in your head — Newport uses "shutdown complete." Pick something that feels okay to you.
4. Close the laptop. Do not reopen it tonight.

That's it.

## Why the phrase matters

The phrase is not a magic spell. It's a marker. It tells your brain: "the work container is now closed. You can stop simulating it." Without that explicit close, the brain quietly keeps the work container open in the background — which is why work bleeds into evenings.

## Why this protects deep work tomorrow

Deep work the next morning depends on a brain that actually rested. A brain that pseudo-worked through the evening doesn't rest properly, doesn't sleep as well, and starts the next day already fragmented.

A 5-minute shutdown is one of the highest-ROI productivity habits there is, and it does its work overnight while you're asleep.

## Common objections

- *"I don't have time."* It's 5 minutes. You've spent 30 minutes scrolling about how to be more productive.
- *"What if something urgent comes up?"* Then you'll respond to it, like before. The shutdown ritual is not a vow of silence; it's a default.
- *"I work from home, my office is everywhere."* Even more reason to mark a clean ending. The phrase is doing the work the commute used to do.`,
      reflectionPrompt:
        "How do your work days currently end? Honestly — do they end at all, or do they just trail off into screens and tabs?",
      exercise:
        "Tonight, run the 5-minute shutdown ritual. Close the laptop afterward. If you reopen it for anything non-emergency, write down why — that's the data you need to fix the boundary.",
      quiz: [
        {
          id: "q1",
          question: "What problem does the shutdown ritual solve?",
          choices: [
            "Slow computers",
            "Work bleeding into the evening with no clean ending",
            "Bad email tone",
            "Long meetings",
          ],
          correctIndex: 1,
          explanation:
            "The ritual addresses the unmarked, drifting end of the work day — the brain not knowing when to actually stop.",
        },
        {
          id: "q2",
          question: "What role does the closing phrase serve?",
          choices: [
            "It's a magical incantation",
            "A signal to the brain that the work container is closed",
            "A productivity hack required by Newport",
            "A way to alert coworkers",
          ],
          correctIndex: 1,
          explanation:
            "The phrase functions as an explicit marker so the brain stops simulating work in the background.",
        },
        {
          id: "q3",
          question: "Why is the shutdown ritual described as high-ROI?",
          choices: [
            "Because it produces immediate income",
            "Because it improves deep work the next day by allowing real overnight rest",
            "Because Newport sells a course",
            "Because it counts as exercise",
          ],
          correctIndex: 1,
          explanation:
            "The lesson's claim is that the next-day cognitive payoff makes 5 minutes very leveraged.",
        },
      ],
    },
    {
      slug: "what-digital-minimalism-actually-is",
      title: "What Digital Minimalism Actually Is",
      summary:
        "Digital minimalism is not 'use less technology.' It's a deliberate practice: choose tools intentionally, then let them earn their place.",
      estimatedMinutes: 9,
      body: `## A common misunderstanding

Many people confuse digital minimalism with a kind of tech-shaming Luddism. It is not.

Newport's actual definition: digital minimalism is "a philosophy of technology use in which you focus your online time on a small number of carefully selected and optimized activities that strongly support things you value, and then happily miss out on everything else."

Two halves: focus, and happily miss out.

## The 30-day reset

The most rigorous version of the practice is a 30-day digital declutter:

1. For 30 days, step away from optional technologies. Phones, computers, and the internet are still allowed for genuinely necessary work, but social media, streaming, news scroll, and games are not.
2. During those 30 days, rediscover what activities and hobbies fill your time and feed you when the algorithms aren't.
3. After 30 days, *re-introduce* technologies one at a time, and only the ones whose value clearly outweighs their cost.

You don't return to the pre-declutter state. You return to a smaller, deliberately chosen version.

## A softer version

Not everyone can do a strict 30-day reset. A milder version works:

- Pick the three apps you suspect cost you the most.
- Delete them from your phone for two weeks. (You can use them on a laptop if you must.)
- After two weeks, reintroduce only the ones whose absence you actually missed for good reasons (real friendships, genuinely useful info), not bad ones (boredom, fear of missing out).

## The "happily miss out" part

This is the part most people skip. Digital minimalism only works if you're at peace with not seeing things — not torturing yourself about the friend's birthday post you missed, the meme everyone is referencing, the breaking news you're "behind on."

If the missing-out hurts, you haven't reset enough.

## What it looks like for a real life

A digital minimalist is not someone with a flip phone. It's someone whose phone is a power tool, not a slot machine — chosen apps, no compulsive checking, no infinite scrolling defaults, friends instead of feeds.`,
      reflectionPrompt:
        "Which apps are currently 'slot machines' for you, and which are real tools? Be honest. Some apps are both, depending on the moment.",
      exercise:
        "Pick the single app whose cost most clearly exceeds its benefit for you. Remove it from your phone for the next 14 days. At day 14, decide whether to bring it back, and on what terms.",
      quiz: [
        {
          id: "q1",
          question: "Which is closest to Newport's actual definition of digital minimalism?",
          choices: [
            "Quitting all technology",
            "A philosophy of focusing online time on a small number of high-value activities and being happy to miss the rest",
            "Using only an iPhone",
            "Avoiding social media",
          ],
          correctIndex: 1,
          explanation:
            "The lesson cites Newport's definition explicitly — focused, intentional, with peace about missing the rest.",
        },
        {
          id: "q2",
          question: "What does the 30-day digital declutter end with?",
          choices: [
            "Returning to pre-declutter habits",
            "Permanently abandoning technology",
            "Reintroducing tools one at a time, only when their value clearly justifies their cost",
            "Switching to a flip phone",
          ],
          correctIndex: 2,
          explanation:
            "The reintroduction is the point — you don't go back, you go forward to a deliberately smaller toolkit.",
        },
        {
          id: "q3",
          question: "What does 'happily miss out' mean in the lesson?",
          choices: [
            "Pretend you don't care",
            "Genuinely be at peace with not seeing things outside your chosen activities",
            "Tell people you're offline",
            "Block all news",
          ],
          correctIndex: 1,
          explanation:
            "The lesson is clear: if missing out still stings, you haven't reset enough — the inner peace is part of the practice.",
        },
      ],
    },
    {
      slug: "single-tasking",
      title: "Single-Tasking",
      summary:
        "Multitasking is a comforting myth. The brain switches; it does not parallelize. Why single-tasking is the most underrated upgrade in modern work.",
      estimatedMinutes: 7,
      body: `## What you've been told

You've been told you're a great multitasker. So have I. So has everyone in the last 20 years.

It's almost entirely wrong. The brain doesn't actually run two cognitive tasks in parallel. It rapidly switches between them, paying a small attentional tax with every switch. Over a workday, those taxes compound into significant lost time and quality.

## What single-tasking actually feels like

Single-tasking is unfashionable. It feels boring at first, because we've gotten used to a constant cognitive twitch. The first hour of single-tasking feels like withdrawal.

Then something else happens: tasks get shorter. Quality goes up. The work feels more satisfying — because you're actually finishing things instead of leaving 12 things half-done.

## Two practical rules

**Rule 1: One thing on the screen at a time.**

When you're working, only the artifact you're working on should be visible. No second browser window, no Slack peeking from the corner, no second monitor with feeds.

**Rule 2: Phone in another room during deep blocks.**

This bears repeating because most people quietly violate it. Even silent on the desk is too close — the brain keeps a thread allocated to "is the phone vibrating?" That thread costs.

## The hardest case: meetings

Meetings are where single-tasking dies. Most meetings have at least three side conversations on Slack, six tabs open, and several people half-listening. As a result, the meeting takes 60 minutes to do what 20 minutes of attention would have done.

If you can, try this: in your next meeting, close everything else and just be in the meeting. Notice how short the meeting actually is when nobody is multitasking.

## Single-tasking and identity

There's a strange thing that happens with weeks of single-tasking: people often report that their sense of being scattered eases. Not just productivity — *self*. You feel less fragmented because you've stopped fragmenting yourself for hours every day.`,
      reflectionPrompt:
        "When you 'multitask,' what do you actually do? Watch yourself for one work hour and write down every switch. The number is usually a quiet shock.",
      exercise:
        "For one full hour tomorrow, work on exactly one thing. Phone in another room. No second window. When the urge to switch comes, name it ('switch urge') and return.",
      quiz: [
        {
          id: "q1",
          question: "What does the lesson say the brain actually does in 'multitasking'?",
          choices: [
            "Runs two cognitive tasks in parallel",
            "Rapidly switches between tasks, paying an attentional tax",
            "Compresses tasks into smaller units",
            "Outsources tasks to background processing",
          ],
          correctIndex: 1,
          explanation:
            "The brain switches; it does not parallelize. The switches accumulate as a tax.",
        },
        {
          id: "q2",
          question: "Why does the lesson recommend the phone be in another room during deep work?",
          choices: [
            "Because it's tidier",
            "Because even a silent phone holds an attentional thread monitoring it",
            "Because phones emit dangerous signals",
            "Because Newport requires it",
          ],
          correctIndex: 1,
          explanation:
            "The lesson is specific: even an idle nearby phone consumes an attentional thread.",
        },
        {
          id: "q3",
          question: "What broader effect, beyond productivity, does the lesson describe from sustained single-tasking?",
          choices: [
            "Memory loss",
            "A reduction in the felt sense of being scattered as a self",
            "Faster typing",
            "Better posture",
          ],
          correctIndex: 1,
          explanation:
            "The lesson notes a self-level effect: less fragmentation in attention often coincides with feeling less fragmented as a person.",
        },
      ],
    },
    {
      slug: "designing-a-week",
      title: "Designing a Week",
      summary:
        "The block schedule, the weekly review, and the difference between a week that happens to you and a week you actually shape.",
      estimatedMinutes: 9,
      body: `## Most weeks happen by accident

Most knowledge workers' weeks are set by other people: meetings, messages, urgencies, family logistics. By Friday, they look back and can't account for half of it.

The deep work practice, taken seriously, ends here: in the design of the week itself.

## Block scheduling, in plain English

Block scheduling is exactly what it sounds like: instead of a rolling to-do list, you put your week into named blocks of time, each with a single intention.

Example:

- Monday 9–11am: deep block — finish the report.
- Monday 11am–noon: shallow block — email, slack, scheduling.
- Monday 2–3:30pm: deep block — strategic doc.
- Monday 4–5pm: meetings.
- Monday evening: family / off.

Two non-obvious things make block scheduling work:

1. **Every block has a single intention.** Not "work on the project." Specifically "finish the report."
2. **You don't have to follow it perfectly.** When something blows up, you re-block. The point isn't precision; the point is *deliberateness*.

## The 25-minute weekly review

Once a week — most people do Friday afternoon or Sunday evening — sit down for 25 minutes:

1. Look at last week's blocks. What actually happened? What got missed?
2. Look at next week. Block in the most important deep work first.
3. Block in the meetings that already exist.
4. Block in the shallow time. (You need it; pretending you don't lets it eat the rest of the week.)
5. Block in the off-time. Yes, real off-time. Pre-decide when you stop.

That's it. 25 minutes once a week is the difference between a week you shape and a week that happens to you.

## How this relates to phones

Phones thrive in unstructured time. A scheduled week is a hostile environment for compulsive scrolling, because every minute belongs to something. Not in a punitive way — in a chosen way. The chosen-ness is the protection.

## A common failure

People design beautiful first-week schedules and quit by week three. The fix: lower your ambition. A messy block schedule that survives 10 weeks beats a perfect one that survives 1.`,
      reflectionPrompt:
        "Look at your last full week honestly. How much of it did you choose, and how much happened to you? Where would a single block per day make the biggest difference?",
      exercise:
        "Spend 25 minutes designing next week as named blocks. Include at least one daily 25-minute deep block. Tell one person what's in your schedule, so it has a small social weight.",
      quiz: [
        {
          id: "q1",
          question: "What is block scheduling, in this lesson?",
          choices: [
            "A type of database",
            "Putting the week into named time blocks, each with a single intention",
            "A meditation technique",
            "Avoiding all meetings",
          ],
          correctIndex: 1,
          explanation:
            "The lesson defines block scheduling as time-by-time intentional planning, not a rolling list.",
        },
        {
          id: "q2",
          question: "What does the lesson say is the actual point of block scheduling?",
          choices: [
            "Precision",
            "Deliberateness — choosing the week even when you have to re-block on the fly",
            "Making the calendar look nice",
            "Showing busyness to others",
          ],
          correctIndex: 1,
          explanation:
            "The lesson explicitly contrasts precision (which fails) with deliberateness (which is the real point).",
        },
        {
          id: "q3",
          question: "Why does the lesson connect a structured week to lower screen reliance?",
          choices: [
            "Because phones don't work in calendars",
            "Because compulsive scrolling thrives in unstructured time, and a chosen week is hostile to it",
            "Because notifications are blocked during meetings",
            "Because phones discourage scheduling",
          ],
          correctIndex: 1,
          explanation:
            "Unstructured time is the natural habitat of compulsive scrolling; a designed week reduces that habitat.",
        },
      ],
    },
  ],
};

export const COURSES: Course[] = [stoicism, ubuntu, deepWork];

export function getCourse(slug: string): Course | null {
  return COURSES.find((c) => c.slug === slug) ?? null;
}

export function getLesson(
  courseSlug: string,
  lessonSlug: string
): { course: Course; lesson: Lesson; index: number } | null {
  const course = getCourse(courseSlug);
  if (!course) return null;
  const index = course.lessons.findIndex((l) => l.slug === lessonSlug);
  if (index < 0) return null;
  return { course, lesson: course.lessons[index], index };
}
