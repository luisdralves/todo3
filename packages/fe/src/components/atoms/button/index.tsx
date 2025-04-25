import type { ComponentPropsWithRef, CSSProperties } from 'react';
import styles from './styles.module.css';
import {
  bdcBottomLeft,
  bdcBottomRight,
  bdcHorizontal,
  bdcTopLeft,
  bdcTopRight,
  bdcVertical,
} from '../../../core/box-drawing-chars';

type BorderedButtonProps = ComponentPropsWithRef<'button'> & {
  borderColor?: string;
};

type Props = ComponentPropsWithRef<'button'>
  & (
    | (BorderedButtonProps & {
        hasBorder: true;
      })
    | { hasBorder?: false }
  );

const BorderedButton = ({ borderColor, className, children, ...props }: BorderedButtonProps) => {
  return (
    <button
      className={`${styles.button} ${styles.bordered} ${className}`}
      style={{ ...props.style, '--border-color': borderColor } as CSSProperties}
      {...props}
    >
      <span className={styles.border}>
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
        <span className={styles.border}>{bdcVertical}</span> {children}{' '}
        <span className={styles.border}>{bdcVertical}</span>
      </span>
      <span className={styles.border}>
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
};

export const Button = ({ className, hasBorder, ...props }: Props) => {
  if (hasBorder) {
    return <BorderedButton className={className} {...props} />;
  }

  return <button className={`${styles.button} ${className}`} {...props} />;
};
