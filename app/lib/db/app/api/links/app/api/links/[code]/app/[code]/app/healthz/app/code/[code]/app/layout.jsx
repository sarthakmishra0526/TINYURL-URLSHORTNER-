// app/layout.jsx
import "./globals.css";

export const metadata = {
  title: "TinyLink",
  description: "URL shortener"
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
