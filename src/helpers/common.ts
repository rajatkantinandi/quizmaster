// import Cookies from 'js-cookie';

export const getCommaSeparatedStringWithAndBeforeTheLastItem = (arr: string[]): string => {
  return arr.reduce((acc, val, i, arr) => {
    return `${acc}${i > 0 ? (i === arr.length - 1 ? ' and ' : ', ') : ''}${val}`;
  }, '');
};

/**
 * Original code
```js
  export const isGuestUser = () => Cookies.get('userName') === 'guest';
```
  */
// Temporarily consider every user as guest
// TODO: revert this when we have a backend & login functionality
export const isGuestUser = () => true; // Cookies.get('userName') === 'guest';

export const getRandomColor = () => {
  const letters = '0123456789ABCDEF';
  let color = '#';

  for (var i = 0; i < 6; i++) {
    color += letters[Math.floor(Math.random() * 16)];
  }

  return color;
};

export const pickTextColorBasedOnBgColorSimple = (bgColor) => {
  const channels = bgColor.match(/^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i);
  if (!channels) return 'var(--on-solid)';

  const [red, green, blue] = channels.slice(1).map((hex) => {
    const channel = Number.parseInt(hex, 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  const contrastWithBlack = (luminance + 0.05) / 0.05;
  const contrastWithWhite = 1.05 / (luminance + 0.05);
  return contrastWithBlack >= contrastWithWhite ? 'var(--avatar-on-light)' : 'var(--on-solid)';
};
