import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { FileText, Heart, Shield, Users, Share2 } from 'lucide-react';

const features = [
  {
    icon: FileText,
    title: 'Wszystkie badania w jednym miejscu',
    description:
      'Koniec z segregatorami i dziesiątkami portali. Wszystkie wyniki masz w jednym, uporządkowanym miejscu – dostępne w każdej chwili.',
  },
  {
    icon: Heart,
    title: 'Monitoring zdrowia w czasie rzeczywistym',
    description:
      'Obserwuj zmiany w morfologii i innych badaniach krwi na przejrzystych wykresach. Reaguj szybciej, zanim pojawią się objawy.',
  },
  {
    icon: Shield,
    title: 'Twoje dane. Twój spokój.',
    description:
      'Najwyższe standardy szyfrowania i pełna kontrola dostępu - tylko Ty decydujesz, kto zobaczy Twoje dane.',
  },
  {
    icon: Users,
    title: 'Profilaktyka dopasowana do Ciebie',
    description: 'Spersonalizowane rekomendacje badań dostosowane do Twojego wieku, płci i stylu życia.',
  },
  {
    icon: Share2,
    title: 'Udostępniaj jednym kliknięciem',
    description: 'Przekaż wyniki lekarzowi w sekundę - bez wydruków i zbędnych formalności.',
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="bg-gradient-to-br from-teal-50 to-emerald-100">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24">
            <div className="text-center">
              <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 mb-6 leading-tight">
                Twoje zdrowie.{' '}
                <span className="bg-gradient-to-r from-teal-600 to-emerald-600 bg-clip-text text-transparent">
                  Wszystko pod kontrolą
                </span>
              </h1>
              <p className="text-lg sm:text-xl text-slate-600 mb-8 max-w-2xl mx-auto leading-relaxed">
                Przechowuj, organizuj i analizuj wyniki badań w jednym bezpiecznym miejscu. Zyskaj pełen wgląd w swoje
                zdrowie – kiedykolwiek i gdziekolwiek chcesz.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-md sm:max-w-none mx-auto">
                <Button
                  asChild
                  size="lg"
                  className="px-6 sm:px-8 py-3 sm:py-4 text-base sm:text-lg w-full sm:w-auto shadow-lg hover:scale-105 transition-transform"
                >
                  <Link to="/login?tab=register">Rozpocznij za darmo</Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="px-6 sm:px-8 py-3 sm:py-4 text-base sm:text-lg w-full sm:w-auto hover:scale-105 transition-transform"
                >
                  <Link to="/about">Dowiedz się więcej</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-16 lg:py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 lg:mb-16">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-4">
              Jedna platforma. Pełna kontrola nad zdrowiem.
            </h2>
            <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto">
              Wszystkie badania, analiza trendów i profilaktyka w jednym, bezpiecznym miejscu – zawsze pod Twoją
              kontrolą.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 lg:gap-4">
            {features.map((feature) => (
              <Card
                key={feature.title}
                className="text-center border-slate-200 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 hover:border-teal-200 bg-white h-full flex flex-col"
              >
                <CardHeader className="pb-2 h-36 flex flex-col justify-start">
                  <div className="mx-auto mb-3 h-12 w-12 rounded-xl bg-gradient-to-br from-teal-50 to-emerald-100 flex items-center justify-center shadow-inner">
                    <feature.icon className="h-6 w-6 text-teal-600" />
                  </div>
                  <div className="flex-1 flex items-center justify-center">
                    <CardTitle className="text-lg font-semibold text-slate-900 leading-tight text-center">
                      {feature.title}
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="flex-1 flex items-start">
                  <CardDescription className="text-slate-600 leading-relaxed">{feature.description}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-gradient-to-r from-teal-600 to-emerald-600 py-12 lg:py-16">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-4">Zacznij dbać o zdrowie mądrzej</h2>
          <p className="text-lg sm:text-xl text-teal-100 mb-8">
            Dołącz do tysięcy użytkowników, którzy już kontrolują swoje zdrowie z naszą pomocą.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              asChild
              size="lg"
              className="bg-white text-teal-600 hover:bg-teal-50 px-6 sm:px-8 py-3 sm:py-4 text-base sm:text-lg font-semibold shadow-lg hover:scale-105 transition-transform"
            >
              <Link to="/login?tab=register">Rozpocznij teraz</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
