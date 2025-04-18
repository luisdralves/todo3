import { ComponentPropsWithRef } from 'react';
import styles from './styles.module.css';

type Props = ComponentPropsWithRef<'button'> & {
  hasBorder?: boolean;
};

export const Button = ({ className, hasBorder, children, ...props }: Props) => {
  if (hasBorder) {
    return (
      <button className={`${styles.button} ${styles.bordered} ${className}`} {...props}>
        <span>
          +-
          {children
            ?.toString()
            .split('')
            .map(() => '-')}
          -+
        </span>
        <span>| {children} |</span>
        <span>
          +-
          {children
            ?.toString()
            .split('')
            .map(() => '-')}
          -+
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
