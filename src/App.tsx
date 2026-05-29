import ParticleSphere from "./components/ParticleSphere";
import { TshirtProduct } from "./components/TshirtProduct";
import MarqueeTicker from "./components/Marqueeticker";
import { LinkPreviewShowcase } from "./components/Linkpreviewshowcase";

const App = () => {
  return (
    <div>
      <div className="relative w-full h-screen">
        <ParticleSphere />
      </div>
      <MarqueeTicker />
      <TshirtProduct />
      <section className="bg-white">
        <LinkPreviewShowcase />
      </section>
    </div>
  );
};

export default App;
