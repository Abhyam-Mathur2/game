export interface CakeChoice {
  id: string
  name: string
  description: string
  frosting: string
  decoration: string
}

export const cakeChoices: CakeChoice[] = [
  {
    id: 'vanilla-berry',
    name: 'Vanilla Berry',
    description: 'Soft vanilla with little berry swirls.',
    frosting: '#e8b8b2',
    decoration: '#ab5767',
  },
  {
    id: 'blueberry-cloud',
    name: 'Blueberry Cloud',
    description: 'A fluffy blue-tinted cream cake.',
    frosting: '#a9c7d9',
    decoration: '#557b9a',
  },
  {
    id: 'chocolate-dream',
    name: 'Chocolate Dream',
    description: 'Rich cocoa with a silky chocolate top.',
    frosting: '#8f6047',
    decoration: '#d8b27d',
  },
  {
    id: 'caramel-crunch',
    name: 'Caramel Crunch',
    description: 'Golden caramel and a gentle crunch.',
    frosting: '#d6ad70',
    decoration: '#8c603a',
  },
  {
    id: 'flower-garden',
    name: 'Flower Garden',
    description: 'Creamy frosting with tiny sugar flowers.',
    frosting: '#d9c1d9',
    decoration: '#7c9a70',
  },
]
