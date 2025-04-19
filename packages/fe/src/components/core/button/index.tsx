import { ComponentPropsWithRef } from 'react';
import styles from './styles.module.css';
import {
  bdcBottomLeft,
  bdcBottomRight,
  bdcHorizontal,
  bdcTopLeft,
  bdcTopRight,
  bdcVertical,
} from '../../../core/box-drawing-chars';

type Props = ComponentPropsWithRef<'button'> & {
  hasBorder?: boolean;
};

export const Button = ({ className, hasBorder, children, ...props }: Props) => {
  if (hasBorder) {
    return (
      <button className={`${styles.button} ${styles.bordered} ${className}`} {...props}>
        <span>
          {bdcTopLeft}
          {bdcHorizontal}
          {children
            ?.toString()
            .split('')
            .map(() => bdcHorizontal)}
          {bdcHorizontal}
          {bdcTopRight}
        </span>
        <span>
          {bdcVertical} {children} {bdcVertical}
        </span>
        <span>
          {bdcBottomLeft}
          {bdcHorizontal}
          {children
            ?.toString()
            .split('')
            .map(() => bdcHorizontal)}
          {bdcHorizontal}
          {bdcBottomRight}
        </span>
      </button>
    );
  }

  return (
    <button className={`${styles.button} ${className}`} {...props}>
      {children}
    </button>
  );
};
