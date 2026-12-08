/**
 * Letters outside the game, each on its own page (client/<id>/index.html).
 * { _id, title, photo, lines: (string | { text, style: 'question' | 'answer' })[] }
 * (each line is a paragraph; a question + answer pair is shown highlighted)
 */
export const NOTES = [
  {
    _id: 'birthday',
    title: 'Happy Birthday \u{1F49B}',
    photo: '/assets/photos/day02.webp',
    lines: [
      "Hey, happy birthday to you! I wasn't able to make your special day more special, sorry for that.",
      'But I wish your coming year becomes so special that you forget all the struggle, pain, and sadness you have ever had in life. I pray to all the gods that all the negativity, the evil eye, and every problem get removed from you and your life.',
      "I know you are so, so busy that you won't even get to enjoy your birthday fully, but that's okay, we already enjoyed your birthday on the 6th, hehe. And I manifest for you that by your next birthday, you have everything you desire in your career and personal life.",
      "Also, I want you to remember that you are the best girl I have found. I will never be able to find a girl like you, and my actions confirm it: whatever I do for you, I don't do for anyone else. The reason is that you gave me a lot, and whatever I do is my way of saying thank you. You are the best of the best.",
      'Whenever you need me, I will be there for you, so never hesitate to call me for anything. I will fly from my kingdom, Majothi, for you, and I hope you get a king like me in the future.',
      "Also, forgive me for not being there at 12 AM. I know you were waiting for me. Even though I wasn't there at 12 today, I will be there for you my whole life, whenever you need me.",
      { text: 'Do you know why we are not together?', style: 'question' },
      { text: "Maybe destiny didn't want my life to vanish in a few seconds, because whenever I am with you, time flies.", style: 'answer' },
      'Now enjoy your birthday, my deer, and on your next birthday we will enjoy it even more. Hurrayyyyyy!',
      'And happy happy happy birthdayyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyy, meri pyaari bacchiii \u{1F496}',
    ],
  },
];
