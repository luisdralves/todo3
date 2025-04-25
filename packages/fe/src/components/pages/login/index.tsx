import { Button } from '../../atoms/button';
import { Input } from '../../atoms/input';

export const LoginPage = () => {
  return (
    <>
      <br />
      <br />
      <h2 style={{ textAlign: 'center' }}>Login</h2>
      <br />

      <form
        action='/api/login'
        method='POST'
        style={{ display: 'flex', alignItems: 'center', flexDirection: 'column', gap: '1rem' }}
      >
        <Input type='text' name='email' hasBorder label='Email' widthCh={32} />
        <Input type='password' name='password' hasBorder label='Password' widthCh={32} />
        <Button hasBorder type='submit'>
          Login
        </Button>
      </form>
    </>
  );
};
