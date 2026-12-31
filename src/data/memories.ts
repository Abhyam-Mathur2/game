export interface PersonalMemory {
  id: string
  title: string
  photoSrc: string
}

export const personalMemories: PersonalMemory[] = [
  { id: 'memory-photo-one', title: 'That smile', photoSrc: '/photos/her-1.jpg' },
  { id: 'memory-photo-two', title: 'Sunflowers and you', photoSrc: '/photos/her-2.jpg' },
  { id: 'memory-photo-three', title: 'My favourite face', photoSrc: '/photos/her-3.jpg' },
]
