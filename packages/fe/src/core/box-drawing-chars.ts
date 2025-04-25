const boxDrawingChars = import.meta.env.PUBLIC_BOX_DRAWING_CHARS!;

export const bdcHorizontal = boxDrawingChars[0];
export const bdcVertical = boxDrawingChars[1];
export const bdcTopLeft = boxDrawingChars[2];
export const bdcTopRight = boxDrawingChars[3];
export const bdcBottomLeft = boxDrawingChars[4];
export const bdcBottomRight = boxDrawingChars[5];
export const bdcIntersectionTRB = boxDrawingChars[6];
export const bdcIntersectionTLB = boxDrawingChars[7];

export const getBdcHorizontalBorder = (width: number, position: 'top' | 'middle' | 'bottom') => {
  let string = '';
  if (position === 'top') {
    string = bdcTopLeft;
  } else if (position === 'middle') {
    string = bdcIntersectionTRB;
  } else {
    string = bdcBottomLeft;
  }

  for (let i = 0; i < width - 2; i++) {
    string += bdcHorizontal;
  }

  if (position === 'top') {
    string += bdcTopRight;
  } else if (position === 'middle') {
    string += bdcIntersectionTLB;
  } else {
    string += bdcBottomRight;
  }

  return string;
};
