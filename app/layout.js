import "./globals.css";

export const metadata = {
  title: "Quizwell | Question Bank",
  description: "Create and manage multiple-choice questions with Quizwell.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}