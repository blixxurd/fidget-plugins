// One component per page, chosen by the address: "/" is the first page, "/<id>" the others.
const pages = {
  "/": () => <main />,
};

export default function App() {
  const Page = pages[window.location.pathname.replace(/\/$/, "") || "/"] ?? pages["/"];
  return <Page />;
}
