export interface CakeChoice {
  id: string
  name: string
  description: string
  frosting: string
  decoration: string
}

export const cakeChoices: CakeChoice[] = [
  {
    id: 'chocolate-truffle',
    name: 'Chocolate Truffle Cake',
    description: 'Rich chocolate layers with smooth, decadent truffle ganache.',
    frosting: '#704634',
    decoration: '#d8b27d',
  },
  {
    id: 'black-forest',
    name: 'Black Forest Cake',
    description: 'Chocolate sponge layered with whipped cream and juicy cherries.',
    frosting: '#5c352b',
    decoration: '#ab3946',
  },
  {
    id: 'pineapple',
    name: 'Pineapple Cake',
    description: 'Light sponge with sweet pineapple and fluffy whipped cream.',
    frosting: '#f6d884',
    decoration: '#fff0c1',
  },
]
