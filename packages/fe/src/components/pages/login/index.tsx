import { useTitles } from '../../../hooks/use-titles';
import { useWidth } from '../../../hooks/use-width';
import styles from './styles.module.css';

export const LoginPage = () => {
  const { widthCh } = useWidth();
  const title = useTitles(widthCh);
  return (
    <>
      <h1 className={styles.title}>{title}</h1>

      <h2>Login</h2>
    </>
  );
};
