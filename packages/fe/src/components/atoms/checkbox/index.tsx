import type { ComponentPropsWithRef } from 'react';
import { Button } from '../button';
import styles from './styles.module.css';

type Props = Omit<ComponentPropsWithRef<'input'>, 'onChange'> & {
  onChange: () => void;
};

export const Checkbox = ({ onChange, ...props }: Props) => {
  return (
    <>
      <input className={styles.input} type='checkbox' readOnly {...props} />
      <Button onClick={onChange} className={styles.checkButton}>
        {'[]'}
      </Button>
    </>
  );
};
