import { Button } from '../../atoms/button';
import { Input } from '../../atoms/input';
import { useWs } from '../../../context/ws';
import { useState } from 'react';
import styles from './styles.module.css';

export const LoginPage = ({ widthCh }: { widthCh: number }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, demoLogin } = useWs();

  return (
    <>
      <h2 className={styles.title}>Login</h2>

      <div className={styles.form}>
        <Input
          type='text'
          name='email'
          hasBorder
          label='Email'
          widthCh={Math.min(widthCh, 32)}
          value={email}
          onChange={e => setEmail(e.target.value)}
        />
        <Input
          type='password'
          name='password'
          hasBorder
          label='Password'
          widthCh={Math.min(widthCh, 32)}
          value={password}
          onChange={e => setPassword(e.target.value)}
        />
        <Button hasBorder borderColor='#0f0' onClick={() => login(email, password)}>
          Login
        </Button>

        <Button hasBorder borderColor='#0ff' onClick={demoLogin}>
          Try the demo
        </Button>
      </div>
    </>
  );
};
