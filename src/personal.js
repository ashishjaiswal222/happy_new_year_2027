// Personal content for Ashish & Bhoomi. Call applyPersonal(config) once, at the end of config.js.
const p = (f) => `photos/${f}.webp`;

export function applyPersonal(c) {
  const mem = [
    ['roses', 'Roses, soft lights, and you leaning in', 'Chapter I', 'Roses'],
    ['birthday-cake', 'Eyes closed, one candle, a birthday wish', '14 November', 'Birthday'],
    ['festive-lights', 'Yellow, gold and a sky full of lights', 'Festive nights', 'Lights'],
    ['teddy', 'That smile. The teddy had no chance.', 'Café diaries', 'Teddy'],
    ['snow', 'Snow in Mumbai, warmth right beside me', 'Snow Kingdom', 'Snow'],
    ['khwaish-crown', 'Crown on. Trophy up. My showstopper.', 'Khwaish 2026', 'Crown'],
    ['library', 'Two bookworms and one round mirror', 'Between the shelves', 'Library'],
    ['christmas-candle', 'A little candle house and a Christmas wish', 'Christmas 2026', 'Christmas'],
  ];
  const tape = ['aqua', 'blush', 'gold'];
  c.memories.photos = mem.map(([f, caption, date, note], i) => ({
    id: `mem-${i + 1}`, file: p(f), caption, date, tilt: i % 2 ? 2.5 : -2.5,
    tapeColor: tape[i % 3], placeholderNote: note, placeholderEmoji: '✨',
  }));

  const t = (id, title, subtitle, color, story) => ({ id, year: '2026', title, subtitle, color, story, photo: '' });
  c.trophyShelf.trophies = [
    t('trophy-khwaish', 'Crowned at Khwaish 2026', 'Stage Showstopper', '#e6c889',
      'White saree, silver crown, golden trophy. You did not just take part, you owned that stage. I still smile every time I think of how proud you looked.'),
    t('trophy-fashion', 'College Fashion Show, 1st Place', 'First Aaye Thi', '#f3b8c8',
      'You mentioned it so simply — "Fashion show kiya tha college mai, first aaye thi" — and I heard the whole story inside it: the rehearsals, the walk, and the applause.'),
    t('trophy-freshers', 'Freshers & Mr and Mrs', 'Born Showstopper', '#8ED3D0',
      'Winning Freshers and Mr & Mrs on the ramp walk right from your early college days — grace and confidence just come naturally when you put your heart into it.'),
    t('trophy-rangoli', 'Rangoli & Doodle Artist', 'Magic in Her Fingers', '#f5cb7f',
      'Rangoli, doodles, art, and endless patience — pinches of colour and suddenly the whole floor is alive and smiling back.'),
  ];

  const b = (i, group, title, note, photo, color) => ({ id: `bubble-${i}`, group, title, note, photo: p(photo), color });
  c.memoryBubbles.items = [
    b(1, 'Cafés', 'Mirror, mirror', 'One arched mirror, one bunch of roses, and two people who did not want the evening to end.', 'cafe-mirror', '#8ED3D0'),
    b(2, 'Cafés', 'Table for two', 'No big plan. Just food, tired eyes, your head close to mine. My favourite kind of evening.', 'cafe-evening', '#e6c889'),
    b(3, 'Christmas', 'Our little candle house', 'Two hands holding one tiny home. My wish: that we keep building something this warm.', 'christmas-candle', '#f3b8c8'),
    b(4, 'Christmas', 'Snow before Christmas', 'Borrowed jackets, giant boots and snow in our gloves. We were kids again.', 'snow-selfie', '#9adbd8'),
    b(5, "Reasons I'm grateful", 'You care', 'You remember the small things, even telling me to water a plant and give it sunlight. That is how you love.', 'plant', '#f5cb7f'),
    b(6, "Reasons I'm grateful", 'You cheer for me', 'When I began something new, you said you were proud of me. I have not forgotten it.', 'bouquet', '#f4a9bd'),
    b(7, "Reasons I'm grateful", 'You push me', 'College, gym, classes, study, and still you remind me to study well. Ambition looks lovely on you.', 'library', '#c4b8f0'),
    b(8, "Reasons I'm grateful", 'You create', 'You can turn plain colours into a face that smiles back.', 'rangoli', '#8ED3D0'),
  ];
  Object.assign(c.memoryBubbles, {
    secretBody: 'Kittu, from a simple "Heyy" on 9 September to crowns, snow, cafés and a candle at Christmas. You turned a few months into a whole album. Thank you for choosing to be in it.',
    secretSignOff: 'Yours, Sinu',
  });

  Object.assign(c.patienceGate, {
    heading: 'A Little Patience, Kittu ✨',
    message:
      'Before the clock turns to 2027, I made a quiet little corner of the internet just for you — full of crowns, snow, cafés, music, and wishes. Come back at 11:55 PM tonight (just 5 minutes before New Year) and it will unlock automatically.',
    subNote: 'Drink water, rest a little, and meet me right here at 11:55 PM. — Your Sinu',
  });

  c.envelope.letterPreviewTitle = 'My dearest Kittu,';
  Object.assign(c.finalLetter, {
    salutation: 'My Bhoomi, my Kittu,',
    paragraphs: [
      'It started with a small question about a lecture. I did not know that "Heyy" would become the best part of my year.',
      'I have seen you wear a crown, and I have seen you tired after college, gym and classes, still trying. I am proud of both. The girl who keeps going is even more beautiful than the one holding the trophy.',
      'Thank you for your care, for saying you were proud of me, for your "study well", and for every café, every picture and that little Christmas candle.',
      'We will not have only perfect days. On the others, I want to listen better, be patient, and still be kind to you.',
      'For 2027, I wish you bigger stages, brighter rangolis, the career you are working for, and peace when you rest. Keep shining. I am in the front row.',
    ],
    closing: 'Happy New Year 2027, Kittu. This year is yours.',
    signature: 'Love,\nYour Sinu',
  });
  return c;
}
