import {
  FluentProvider,
  makeStyles,
  tokens,
} from '@fluentui/react-components';
import { customLightTheme, customDarkTheme } from './theme/fluentTheme';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import Header from './components/Layout/Header';
import Footer from './components/Layout/Footer';
import SiteClosed from './components/SiteClosed/SiteClosed';

const useStyles = makeStyles({
  app: {
    minHeight: '100dvh',
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: tokens.colorNeutralBackground2,
  },
  main: {
    flexGrow: 1,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    width: '100%',
  },
});

/**
 * Synchronizes the Fluent UI v9 theme with ThemeContext.
 */
function ThemedFluentProvider({ children }) {
  const { isDark } = useTheme();
  return (
    <FluentProvider
      theme={isDark ? customDarkTheme : customLightTheme}
      style={{
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
      }}
    >
      {children}
    </FluentProvider>
  );
}

/**
 * Root application component rendering the Site Closed notice.
 */
function App() {
  const styles = useStyles();

  return (
    <ThemeProvider>
      <ThemedFluentProvider>
        <div className={styles.app}>
          <Header />
          <main id="main-content" className={styles.main}>
            <SiteClosed />
          </main>
          <Footer />
        </div>
      </ThemedFluentProvider>
    </ThemeProvider>
  );
}

export default App;
