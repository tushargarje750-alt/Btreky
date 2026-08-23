import img from '../Assets/img.jpg'
import img1 from '../Assets/img1.jpg'
import img2 from '../Assets/img2.jpg'
import img3 from '../Assets/img3.jpg'

export const treksData = [
  {
    id: 1,
    imgSrc: img,
    destTitle: 'Kalavantin Durg',
    location: 'Maharashtra',
    grade: 'Easy',
    fees: 700,
    feesDisplay: 'Rs.700',
    duration: '1 Day',
    maxAltitude: '2,300 ft',
    bestSeason: 'October – March',
    description:
      'Kalavantin Durg is a stunning pinnacle fort located near Panvel in Maharashtra, India. Known for its steep, rock-cut steps and breathtaking views, it is a popular trekking destination that offers a thrilling climb and panoramic vistas of the Western Ghats.',
    highlights: [
      'Iconic rock-cut steps carved into the cliff face',
      'Panoramic views of Prabal Fort and Matheran',
      'Ideal beginner trek — easy day trip from Mumbai',
    ],
  },
  {
    id: 2,
    imgSrc: img1,
    destTitle: 'Anjaneri Fort Trek',
    location: 'Maharashtra',
    grade: 'Intermediate',
    fees: 1500,
    feesDisplay: 'Rs.1,500',
    duration: '2 Days',
    maxAltitude: '4,265 ft',
    bestSeason: 'October – February',
    description:
      'The Birthplace of Lord Hanuman. Located near Nashik, this scenic trek takes you to Anjaneri Fort, believed to be the birthplace of Lord Hanuman. The trail winds through dense forests and opens up to a stunning plateau.',
    highlights: [
      'Sacred site associated with Lord Hanuman',
      'Dense forest trails and open plateau grasslands',
      'Stunning panoramic views of the Nashik valley',
    ],
  },
  {
    id: 3,
    imgSrc: img2,
    destTitle: 'Gurez Valley Trek',
    location: 'Kashmir',
    grade: 'Intermediate',
    fees: 7000,
    feesDisplay: 'Rs.7,000',
    duration: '5 Days',
    maxAltitude: '11,500 ft',
    bestSeason: 'June – September',
    description:
      'A hidden gem in the Himalayas, this trek takes you through the breathtaking Gurez Valley near the Indo-Pak border. Untouched by mass tourism, Gurez offers pristine rivers, alpine meadows, and traditional Dard-Sheen villages.',
    highlights: [
      'Remote, untouched Himalayan landscapes',
      'Traditional Dard-Sheen tribal villages',
      'Snow-fed rivers and lush alpine meadows',
    ],
  },
  {
    id: 4,
    imgSrc: img3,
    destTitle: 'Everest Base Camp',
    location: 'Himalayas',
    grade: 'Hard',
    fees: 25000,
    feesDisplay: 'Rs.25,000',
    duration: '14 Days',
    maxAltitude: '17,598 ft',
    bestSeason: 'March – May, Sept – Nov',
    description:
      'Walk in the footsteps of legends on the Everest Base Camp Trek, an iconic adventure leading to the foot of the world\'s highest peak. This journey takes you through Sherpa villages, ancient monasteries, and dramatic glacial terrain.',
    highlights: [
      'Base camp of the world\'s tallest mountain',
      'Sherpa villages and Buddhist monasteries en route',
      'Stunning views of Lhotse, Nuptse, and Pumori',
    ],
  },
]
