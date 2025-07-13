import CityInput from '../components/CityInput';

export default function HomePage() {
  return (
    <div className="flex min-h-screen">
      <div className="flex-1 bg-gray-50 flex items-center justify-center px-2 py-8 mb-20">
        <div className="max-w-lg w-full">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">Szkolenia z obrony cywilnej</h1>
          <p className="text-gray-600 mb-8">Wyszukaj te dostępne w Twojej okolicy.</p>
          <CityInput />
        </div>
      </div>

      <div className="hidden md:flex flex-[1.2] relative">
        <video
          src="https://ccdskills.pl/wp-content/uploads/2025/02/nowy_film.mp4"
          autoPlay
          muted
          loop
          playsInline
          className="w-full h-full object-cover"
        ></video>

        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center text-center mb-20 text-gray-100">
          <h2 className="text-4xl mb-4">Realne sytuacje, realne umiejętności!</h2>
          <p className="text-base opacity-75">
            Zdobądź praktyczne umiejętności z samoobrony, pierwszej pomocy, przetrwania i wielu innych.
          </p>
          <p></p>
          <p className="text-base opacity-75">Nie czekaj - przygotuj się na każdą sytuację.</p>
        </div>
      </div>
    </div>
  );
}
