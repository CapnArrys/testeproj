import './globals.css';

export const metadata = {
  title: 'CobraFácil',
  description: 'Cobranças por Pix para autônomos e pequenos prestadores'
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}