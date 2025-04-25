import type { ComponentPropsWithRef } from 'react';
import styles from './styles.module.css';
import {
  bdcBottomLeft,
  bdcBottomRight,
  bdcHorizontal,
  bdcTopLeft,
  bdcTopRight,
  bdcVertical,
} from '../../../core/box-drawing-chars';

type BorderedInputProps = ComponentPropsWithRef<'input'> & {
  label: string;
  widthCh: number;
};

type Props = ComponentPropsWithRef<'input'>
  & (
    | (BorderedInputProps & {
        hasBorder: true;
      })
    | { hasBorder?: false }
  );

const BorderedInput = ({ label, widthCh, ...props }: BorderedInputProps) => {
  return (
    <div className={styles.inputContainer}>
      <div>
        <span>
          {bdcTopLeft}
          {bdcHorizontal}
        </span>
        <b>
          <label htmlFor={props.name}>{label}</label>
        </b>
        <span>
          {Array.from({ length: widthCh - label.length - 3 })
            .map(() => bdcHorizontal)
            .join('')}
          {bdcTopRight}
        </span>
      </div>
      <div>
        <span>{bdcVertical} </span>
        <input
          {...props}
          className={`${styles.input} ${props.className ?? ''}`}
          style={{ ...props.style, width: `${widthCh - 4}ch` }}
        />
        <span> {bdcVertical}</span>
      </div>
      <div>
        {bdcBottomLeft}
        {Array.from({ length: widthCh - 2 })
          .map(() => bdcHorizontal)
          .join('')}
        {bdcBottomRight}
      </div>
    </div>
  );
};

export const Input = ({ hasBorder, ...props }: Props) => {
  if (hasBorder) {
    return <BorderedInput {...(props as BorderedInputProps)} />;
  }

  return <input {...props} className={`${styles.input} ${props.className ?? ''}`} />;
};
