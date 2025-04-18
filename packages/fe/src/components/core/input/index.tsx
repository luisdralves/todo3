import { ComponentPropsWithRef } from 'react';
import styles from './styles.module.css';

type Props = ComponentPropsWithRef<'input'>;

export const Input = ({ className, ...props }: Props) => {
  return <input className={`${styles.input} ${className}`} {...props} />;
};
