/*
  Question bank for Open Up.
  This is the part of the app that is most "yours": replace these with your own questions.
  Each question has a prompt and a sentence starter the user can tap to begin.
*/
const FEELING_GROUPS = [
  {
    id: "low",
    name: "Low",
    hint: "heavy, flat, hurt",
    words: ["tired", "sad", "lonely", "hurt", "rejected", "left out", "disappointed", "numb"],
    questions: [
      { q: "What's one moment from today that you keep replaying?", starter: "I keep thinking about…" },
      { q: "What would have made today even 10% easier?", starter: "It would have helped if…" },
      { q: "If this feeling could talk, what would it say?", starter: "It would say…" },
      { q: "When did you first notice feeling this way today?", starter: "I noticed it when…" },
      { q: "What do you wish someone had asked you today?", starter: "I wish someone had asked…" },
      { q: "What is something small your body needs right now?", starter: "Right now I need…" },
      { q: "If something or someone hurt you, what happened?", starter: "It hurt when…" },
      { q: "What do you wish someone understood about how you feel?", starter: "I wish they knew…" }
    ]
  },
  {
    id: "tense",
    name: "Tense",
    hint: "tight, busy, on edge",
    words: ["stressed", "anxious", "overwhelmed", "nervous", "restless"],
    questions: [
      { q: "What's taking up the most space in your head right now?", starter: "Right now I'm worried that…" },
      { q: "Which part of it is in your control, and which part isn't?", starter: "I can control… but not…" },
      { q: "What's the smallest next step you could take?", starter: "The smallest step is…" },
      { q: "Where do you notice this feeling in your body?", starter: "I feel it in my…" },
      { q: "What would you tell a friend who felt like this?", starter: "I'd tell them…" },
      { q: "What could you let go of until tomorrow?", starter: "It can wait until tomorrow that…" }
    ]
  },
  {
    id: "angry",
    name: "Angry",
    hint: "hot, frustrated, fed up",
    words: ["frustrated", "irritated", "annoyed", "resentful", "fed up"],
    questions: [
      { q: "What happened right before you started feeling this way?", starter: "It started when…" },
      { q: "What do you wish had gone differently?", starter: "I wish…" },
      { q: "What did you need that you didn't get?", starter: "I needed…" },
      { q: "If you could say anything, with no consequences, what would you say?", starter: "I'd want to say…" },
      { q: "Is it a spark or a fire right now? What makes it that size?", starter: "Right now it's… because…" },
      { q: "What would help you cool down a little?", starter: "It would help to…" }
    ]
  },
  {
    id: "calm",
    name: "Calm",
    hint: "settled, at ease, quiet",
    words: ["peaceful", "content", "rested", "safe", "relieved"],
    questions: [
      { q: "What helped you feel this settled today?", starter: "I think it was…" },
      { q: "Where were you when you noticed it?", starter: "I was…" },
      { q: "What did you not have to worry about today?", starter: "Today I didn't have to…" },
      { q: "How does this feel in your body?", starter: "My body feels…" },
      { q: "How could you make a little room for this again tomorrow?", starter: "Tomorrow I could…" },
      { q: "Who or what would you like to thank for today?", starter: "I'm thankful for…" }
    ]
  },
  {
    id: "mixed",
    name: "Mixed",
    hint: "unclear, in between",
    words: ["unsure", "mixed", "bored", "distracted", "calm-ish"],
    questions: [
      { q: "What two things are you feeling at the same time?", starter: "Part of me… and part of me…" },
      { q: "What happened today that you haven't had time to think about?", starter: "I haven't really thought about…" },
      { q: "What do you wish someone had asked you today?", starter: "I wish someone had asked…" },
      { q: "If today had a title, what would it be?", starter: "Today was called…" },
      { q: "What is one thing you're looking forward to, even a little?", starter: "I'm a bit looking forward to…" },
      { q: "What would you like more of this week?", starter: "I'd like more…" }
    ]
  },
  {
    id: "good",
    name: "Good",
    hint: "light, warm, open",
    words: ["happy", "proud", "grateful", "hopeful", "excited"],
    questions: [
      { q: "What happened today that you want to remember?", starter: "Today I…" },
      { q: "Who or what helped make it happen?", starter: "It happened because…" },
      { q: "What did you do today that you're quietly proud of?", starter: "I'm proud that I…" },
      { q: "How could you have a little more of this tomorrow?", starter: "Tomorrow I could…" },
      { q: "Who would you like to share this with?", starter: "I'd like to tell…" },
      { q: "What does this feeling remind you of?", starter: "It reminds me of…" }
    ]
  }
];

const CLOSING_PROMPTS = [
  "One thing that went okay today.",
  "One kind thing you could do for yourself tomorrow.",
  "One thing you're glad you noticed today.",
  "Something small that made you smile, even for a second."
];
