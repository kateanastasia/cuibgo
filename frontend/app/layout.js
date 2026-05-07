import './globals.css';

export const metadata = {
  title: 'CUIBGo - CUIB Official Platform',
  description: 'A modern, real-time school communication platform.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
