// Content for the home page's "The story behind every piece".
// Workshop photos are from Wikimedia Commons (credited on the Credits page);
// brass and the mask thumbnail use the shop's own product photos.
export const CRAFTS = [
  {
    id: 'masks',
    village: 'Ambalangoda',
    craft: 'Masks',
    line: 'Carved from light kaduru wood and painted by hand for the Kolam and Sanni dances of the south coast.',
    photo: '/images/products/raksha-wooden-mask.jpg',
  },
  {
    id: 'brassware',
    village: 'Pilimatalawa',
    craft: 'Brass',
    line: 'Cast, filed and engraved in family workshops near Kandy, as for the old royal court.',
    photo: '/images/products/five-wick-pahana-oil-lamp.jpg',
  },
  {
    id: 'pottery-clay',
    village: 'Molagoda',
    craft: 'Clay',
    line: 'Shaped on the wheel beside the Kandy road and fired in wood kilns, pot by pot.',
    photo: '/images/story/clay-bowls.jpg',
  },
  {
    id: 'batik-handloom',
    village: 'Kandy & Matale',
    craft: 'Batik',
    line: 'Hot wax drawn on by hand, then dyed colour by colour, so no two pieces match.',
    photo: '/images/story/batik-drawing.jpg',
  },
  {
    id: 'batik-handloom',
    village: 'Kurunegala',
    craft: 'Handloom',
    line: 'Cotton woven thread by thread on wooden looms, in stripes and checks.',
    photo: '/images/story/handloom-weaving.jpg',
  },
]

// The big photo next to the story text
export const STORY_PHOTO = {
  src: '/images/story/mask-carving.jpg',
  alt: 'Half-carved masks, a chisel and a mallet on a carver’s bench in Ambalangoda',
  width: 900,
  height: 1125,
}

// A few lines about each craft for the product page ("Made in …" section)
export const CRAFT_NOTES = {
  masks: {
    title: 'Carved and painted in Ambalangoda',
    text: 'Mask makers on the south coast carve each face from light kaduru wood with chisels and mallets, then paint it by hand in layers. The designs come from Kolam and Sanni dances that families have performed for generations.',
    photo: '/images/story/mask-carving.jpg',
  },
  'batik-handloom': {
    title: 'Drawn in wax, woven on wooden looms',
    text: 'Batik is made by drawing hot wax onto cotton and dyeing it colour by colour, so no two pieces match. Handloom weavers work thread by thread on wooden looms, mostly around Kurunegala.',
    photo: '/images/story/batik-drawing.jpg',
  },
  brassware: {
    title: 'Cast in Pilimatalawa',
    text: 'Near Kandy, brass workers cast, file and engrave by hand in small family workshops, a craft that once served the Kandyan royal court.',
    photo: '/images/products/five-wick-pahana-oil-lamp.jpg',
  },
  'wood-lacquer': {
    title: 'Turned and lacquered by hand',
    text: 'Lacquer artists in Hapuwalana work coloured lac onto turned wood by hand, building up patterns as the piece spins. Wood carvers in Moratuwa shape jak and other local woods.',
    photo: '/images/products/kandyan-lacquerware-box.jpg',
  },
  'pottery-clay': {
    title: 'Thrown on the wheel in Molagoda',
    text: 'Potters along the Kandy road shape local clay on the wheel, dry the pieces in the shade and fire them in wood kilns, batch by batch.',
    photo: '/images/story/clay-bowls.jpg',
  },
  'gifts-spices': {
    title: 'From the hills and the spice gardens',
    text: 'Tea from the central highlands, spices from Matale, and woven palm and coconut pieces from the coast, packed for gifting.',
    photo: '/images/products/ceylon-tea-gift-pack.jpg',
  },
}
