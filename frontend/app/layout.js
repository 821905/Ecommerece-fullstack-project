import './globals.css';
import Navbar from '../components/Navbar';
import Chatbot from '../components/Chatbot';
import { CartProvider } from '../components/CartContext';

export const metadata = {
  title: 'Haroon | Clothing Store',
  description: 'Bold clothes for men, women and kids.',
};

const themeScript = `try{document.documentElement.dataset.theme=localStorage.getItem('theme')||'light'}catch(e){}`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>
        <CartProvider>
          <Navbar />
          <main>{children}</main>
          <footer className="footer"><span className="logo">Haroon<b>.</b></span> © {new Date().getFullYear()} All rights reserved.</footer>
          <Chatbot />
        </CartProvider>
      </body>
    </html>
  );
}
