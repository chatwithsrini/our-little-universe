// The public greeting at / and #happy-birthday. Put images in public/images/birthday.
// The first picture is the cover. Each optional focus value is a CSS object-position.
export type BirthdayCard = {
  name: string;
  message: string;
  photos: { src: string; focus?: string }[];
};

export const birthday: BirthdayCard = {
  name: 'Balaji',
  message: 'May this year bring you the kind of joy that makes you forget to check your phone. More adventures, more belly laughs, and more days with the people you love.',
  photos: [
    { src: '/images/birthday/web-20251107_171807.jpg', focus: '50% 15%' },
    { src: '/images/birthday/web-20251107_171823.jpg', focus: '50% 40%' },
    { src: '/images/birthday/web-20251107_171833.jpg', focus: '66% center' },
    { src: '/images/birthday/side-stand.jpeg', focus: 'center 18%' },
  ],
};
