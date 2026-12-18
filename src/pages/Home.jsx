import { useState } from 'react';
import { cakesData } from '../assets/cakesData';
import { CakeCard } from '../components/CakeCard';
import { CakeModal } from '../components/CakeModal';

export const Home = () => {
  const [selectedCake, setSelectedCake] = useState(null);

  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      {/* Hero Section */}
      <section className="text-center py-10 px-4 mb-10 rounded-3xl bg-gradient-to-br from-dalia-wine via-dalia-berry to-dalia-petal text-white shadow-lg">
        <h2 className="text-3xl sm:text-5xl font-serif font-bold mb-3">
          Alta Repostería Artesanal
        </h2>
        <p className="text-dalia-blush max-w-xl mx-auto text-sm sm:text-base">
          Tortas hechas con ingredientes frescos y el toque delicado de la flor Dalia.
          Precios actualizados automáticamente a la tasa del día.
        </p>
      </section>

      {/* Grid de Productos Responsive */}
      <section>
        <h3 className="text-2xl font-serif font-bold text-dalia-wine mb-6">
          Nuestro Catálogo
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {cakesData.map((cake) => (
            <CakeCard
              key={cake.id}
              cake={cake}
              onViewDetails={(c) => setSelectedCake(c)}
            />
          ))}
        </div>
      </section>

      {/* Modal de Detalles */}
      <CakeModal cake={selectedCake} onClose={() => setSelectedCake(null)} />
    </main>
  );
};