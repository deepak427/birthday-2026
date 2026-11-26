import { story } from './story.js';

/**
 * One letter per day, shown after the photo reveal. Placeholder text: replace with your own words.
 * { title, lines: string[] }  (each line is a paragraph)
 */
export const LETTERS = {
  1: {
    title: 'Day 1',
    lines: [
      'Hey, Moti! Hehe.',
      "You're a busy aspirant, so I know you won't have time for things like this. That's why, for this birthday, I've brought you one question every day, birthday style.",
    ],
  },
  2: {
    title: 'Day 2',
    lines: [
      'Okay, okay, no romantic talk...',
      "But you are one of the most special people in my life. You're so sweet, so beautiful, and such a lovely deer.",
    ],
  },
  3: {
    title: 'Day 3',
    lines: [
      'Phool hai gulaab ka, chameli ka mat samajhna...',
      'Wah wah, wah wah! \u{1F339}',
    ],
  },
  4: {
    title: 'Day 4',
    lines: [
      'Kal ka message padhkar soch rahi hogi ki is baar message likhne mein bada aalas kiya hai...',
      'Hehe, bilkul aalas nahi kiya! \u{1F606}',
    ],
  },
  5: {
    title: 'Day 5',
    lines: [
      'Umm, by the way, Moti...',
      'Whenever I remember how we met and how we enjoyed every moment together, I still get the biggest smile on my face.',
      "We've had some beautiful times, and we'll have many more. \u{1F496}",
    ],
  },
  6: { title: 'Day 6', lines: ['You found the plaza houses!', 'Good things take a little walking to reach, and so do dreams.', 'Do not stop now.'] },
  7: { title: 'Day 7', lines: ['A whole week of puzzles.', 'Your patience and focus amaze me.', 'One more deep breath, then back to it.'] },
  8: { title: 'Day 8', lines: ['Deep in the forest, still going strong.', 'I hope this little game made your week a bit lighter.', 'Two more to go.'] },
  9: { title: 'Day 9', lines: ['Almost at the shore.', 'Tomorrow there is a very special house, and a very special day.', 'Rest well tonight.'] },
  10: { title: 'Happy Birthday!', lines: [`Happy Birthday, ${story.her}!`, 'You found the secret house. Of course you did.', 'I will see you very soon. Write the rest of this letter in your own words.'] },
};
