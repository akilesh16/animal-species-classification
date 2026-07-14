import { ArrowRight, Globe, Cpu, Award, Leaf } from 'lucide-react';

interface LandingProps {
  setCurrentTab: (tab: string) => void;
}

export const Landing: React.FC<LandingProps> = ({ setCurrentTab }) => {
  return (
    <div className="relative isolate overflow-hidden grid-bg">
      {/* Hero section */}
      <div className="mx-auto max-w-7xl px-6 pt-16 pb-24 sm:pt-24 lg:px-8">
        <div className="mx-auto max-w-4xl text-center space-y-8">
          <div className="inline-flex items-center space-x-2 rounded-full bg-emerald-50 px-3.5 py-1 text-xs font-semibold leading-6 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400 ring-1 ring-inset ring-emerald-600/10">
            <Cpu className="h-3.5 w-3.5" />
            <span>AI Computer Vision Species Classifier v1.0</span>
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl dark:text-white leading-[1.15]">
            Empowering Biodiversity Conservation with{' '}
            <span className="bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent dark:from-emerald-400 dark:to-teal-400">
              Automated Species Taxonomy
            </span>
          </h1>

          <p className="mx-auto max-w-2xl text-lg leading-relaxed text-slate-500 dark:text-slate-400">
            A state-of-the-art wildlife classification engine utilizing MobileNetV2 Deep Learning to instantly identify animal species, retrieve ecological data, and compile professional observation logs.
          </p>

          <div className="mt-10 flex items-center justify-center gap-x-6">
            <button
              onClick={() => setCurrentTab('dashboard')}
              className="group flex items-center space-x-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-md font-semibold text-white shadow-lg shadow-emerald-500/20 hover:bg-emerald-500 hover:shadow-emerald-500/30 transition-all duration-200"
            >
              <span>Launch Dashboard</span>
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </button>
            <button
              onClick={() => setCurrentTab('about')}
              className="rounded-xl border border-slate-200 bg-white/50 px-6 py-3.5 text-md font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white transition duration-200"
            >
              Model Performance
            </button>
          </div>
        </div>

        {/* Feature Cards Section */}
        <div className="mx-auto mt-24 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {/* Feature 1 */}
            <div className="glass-panel flex flex-col justify-between rounded-2xl p-6 transition duration-300 hover:scale-[1.02]">
              <div className="space-y-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
                  <Globe className="h-5.5 w-5.5" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Habitat & Ecological Profiling</h3>
                <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                  Every prediction is mapped to standardized IUCN Red List profiles, detailing natural habitats, typical diets, and conservation threat levels.
                </p>
              </div>
            </div>

            {/* Feature 2 */}
            <div className="glass-panel flex flex-col justify-between rounded-2xl p-6 transition duration-300 hover:scale-[1.02]">
              <div className="space-y-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-500/10 dark:text-teal-400">
                  <Cpu className="h-5.5 w-5.5" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">MobileNetV2 Neural Net</h3>
                <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                  Runs a Transfer Learning model architecture optimized for edge-device compute. Perfect for real-time local runs and low-resource deployments.
                </p>
              </div>
            </div>

            {/* Feature 3 */}
            <div className="glass-panel flex flex-col justify-between rounded-2xl p-6 transition duration-300 hover:scale-[1.02] sm:col-span-2 lg:col-span-1">
              <div className="space-y-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-600 dark:bg-green-500/10 dark:text-green-400">
                  <Award className="h-5.5 w-5.5" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Observation Report PDFs</h3>
                <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                  Compiles taxonomic diagnostics into field observation PDF reports featuring the captured scan, classifications, and researcher disclaimers.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Diagnostic Types */}
        <div className="mx-auto mt-24 max-w-5xl rounded-3xl border border-slate-200/60 bg-white/40 p-8 shadow-sm dark:border-slate-800/60 dark:bg-slate-900/40">
          <h2 className="text-center text-2xl font-bold text-slate-900 dark:text-white flex items-center justify-center space-x-2">
            <Leaf className="h-6 w-6 text-emerald-600" />
            <span>Supported Wildlife Classifications</span>
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
            <div className="space-y-1.5 p-4 border border-slate-200/50 rounded-xl dark:border-slate-800 bg-white/50 dark:bg-slate-900/50">
              <h3 className="font-bold text-slate-950 dark:text-slate-50">Panthera Cats</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Robust visual detection for apex feline predators: **Lions**, **Tigers**, and **Cheetahs**.
              </p>
            </div>

            <div className="space-y-1.5 p-4 border border-slate-200/50 rounded-xl dark:border-slate-800 bg-white/50 dark:bg-slate-900/50">
              <h3 className="font-bold text-slate-950 dark:text-slate-50">Herbivorous Giants</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Identifies morphological features of large mammals: **African Elephants** and **Giant Pandas**.
              </p>
            </div>

            <div className="space-y-1.5 p-4 border border-slate-200/50 rounded-xl dark:border-slate-800 bg-white/50 dark:bg-slate-900/50">
              <h3 className="font-bold text-slate-950 dark:text-slate-50">Australian Marsupials</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Classifies marsupial silhouettes and bounding postures: **Red Kangaroos**.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
