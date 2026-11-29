import { Html, Head, Main, NextScript } from "next/document";

export default function Document() {
  return (
    <Html lang="en" className="overflow-x-clip">
      <Head>
        <meta name="theme-color" content="#2563EB" />
        <meta
          name="description"
          content="InternArea: Find the right job. Build your career. Discover verified jobs, internships, ATS resume builder, and community insights."
        />
      </Head>
      <body className="antialiased overflow-x-clip">
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
