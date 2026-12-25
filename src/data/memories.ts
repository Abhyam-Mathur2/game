export interface PersonalMemory {
  id: string
  title: string
  description: string
  photoPlaceholder: string
}

export const personalMemories: PersonalMemory[] = [
  {
    id: 'memory-photo-one',
    title: 'A favorite photo',
    description: 'A little place to keep one of your favorite pictures together.',
    photoPlaceholder: 'Add a personal photo here when you are ready.',
  },
  {
    id: 'memory-photo-two',
    title: 'Another little moment',
    description: 'Save a second picture or write a few words about it.',
    photoPlaceholder: 'Your second photo can go here.',
  },
  {
    id: 'memory-note',
    title: 'A note for later',
    description: 'Keep a message or a small detail you want to remember.',
    photoPlaceholder: 'Add your own words here.',
  },
]
