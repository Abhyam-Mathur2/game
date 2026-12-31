import type { Treat } from './Treats'

export const waffles: Treat[] = [
  { name: 'White Fantasy', icon: '🧇', line: 'White chocolate, your favourite. I remembered.', favourite: true },
  { name: 'Dark Chocolate', icon: '🧇', line: 'A little bitter, so I’ll sit extra close.' },
  { name: 'Triple Chocolate', icon: '🧇', line: 'Three chocolates. We are not sharing politely.' },
]

export const snacks: Treat[] = [
  { name: 'Momos', icon: '🥟', line: "Wait! Momos! Let me check they're veg first... Okay, we're good!", after: ["Here, you have the first one.", "How is it? Good?", "I knew one plate wouldn't be enough."] },
  { name: 'Tea', icon: '🍵', line: 'Two cups, one quiet minute.' },
  { name: 'Spring rolls', icon: '🌯', line: 'The crispy one is yours.' },
  { name: 'Burger', icon: '🍔', line: 'You first. You’ve got sauce on your nose.' },
  { name: 'Pizza', icon: '🍕', line: "Corn and tomato. Our usual! We don't even need to think.", after: ["Here, take a slice.", "Hey, leave some corn for me!", "I could honestly spend hours doing this with you."] },
]
