import Header from './Header';
export default function PageShell({ title, subtitle, children }) {
  return (<>
    <Header />
    <main className="wrap page">
      <header className="page-head">
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </header>
      {children}
    </main>
    <footer className="foot">© DH MEDICAL SUPPORT · Digital Healthcare &amp; Family Care Platform</footer>
  </>);
}
