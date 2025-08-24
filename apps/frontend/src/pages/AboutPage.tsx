import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { Heart, Shield, Users, Target } from 'lucide-react';

export default function AboutPage() {
  const values = [
    {
      icon: Heart,
      title: 'Dbałość o zdrowie',
      description: 'Wierzymy, że każdy zasługuje na łatwy dostęp do swoich danych medycznych.',
    },
    {
      icon: Shield,
      title: 'Bezpieczeństwo',
      description: 'Najwyższe standardy ochrony danych osobowych i medycznych.',
    },
    {
      icon: Users,
      title: 'Wsparcie użytkowników',
      description: 'Jesteśmy tutaj, aby pomóc Ci w zarządzaniu Twoim zdrowiem.',
    },
    {
      icon: Target,
      title: 'Innowacyjność',
      description: 'Ciągle rozwijamy naszą platformę, aby lepiej służyć naszym użytkownikom.',
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-teal-50 to-white py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-6">
            O platformie <span className="text-teal-600">Moje Badania</span>
          </h1>
          <p className="text-xl text-gray-600 leading-relaxed">
            Nasza misją jest umożliwienie każdemu łatwego zarządzania swoimi danymi medycznymi w bezpiecznym i
            intuicyjnym środowisku.
          </p>
        </div>
      </div>

      {/* Mission Section */}
      <div className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-6">Nasza misja</h2>
              <p className="text-lg text-gray-600 mb-6 leading-relaxed">
                Wierzymy, że każdy powinien mieć pełną kontrolę nad swoimi danymi medycznymi. Nasza platforma została
                stworzona, aby ułatwić przechowywanie, organizowanie i analizowanie wyników badań medycznych.
              </p>
              <p className="text-lg text-gray-600 leading-relaxed">
                Dzięki intuicyjnemu interfejsowi i zaawansowanym funkcjom bezpieczeństwa, możesz mieć pewność, że Twoje
                dane są zawsze pod ręką i odpowiednio chronione.
              </p>
            </div>
            <div className="relative">
              <div className="bg-gradient-to-br from-teal-100 to-emerald-200 rounded-2xl p-8 shadow-soft">
                <div className="bg-white rounded-xl p-6 shadow-sm">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="h-12 w-12 bg-teal-600 rounded-xl flex items-center justify-center">
                      <Heart className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">Wyniki badań</h3>
                      <p className="text-sm text-gray-600">Zawsze pod ręką</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="h-2 bg-teal-100 rounded"></div>
                    <div className="h-2 bg-teal-200 rounded w-4/5"></div>
                    <div className="h-2 bg-teal-300 rounded w-3/5"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Values Section */}
      <div className="py-16 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Nasze wartości</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Kierujemy się jasno określonymi wartościami, które wpływają na każdy aspekt naszej pracy
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value, index) => (
              <Card
                key={index}
                className="text-center border-gray-200 hover:shadow-soft transition-all duration-300 bg-white"
              >
                <CardHeader className="pb-4">
                  <div className="mx-auto mb-4 h-12 w-12 rounded-xl bg-teal-100 flex items-center justify-center">
                    <value.icon className="h-6 w-6 text-teal-600" />
                  </div>
                  <CardTitle className="text-lg font-semibold text-gray-900">{value.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-gray-600 leading-relaxed">{value.description}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* Contact Section */}
      <div className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Masz pytania?</h2>
          <p className="text-lg text-gray-600 mb-8">
            Jesteśmy tutaj, aby pomóc. Skontaktuj się z nami, jeśli masz jakiekolwiek pytania dotyczące naszej
            platformy.
          </p>
          <div className="bg-gray-50 rounded-xl p-8">
            <div className="flex flex-col sm:flex-row justify-center items-center gap-8">
              <div className="text-center">
                <h3 className="font-semibold text-gray-900 mb-2">Email</h3>
                <a
                  href="mailto:kontakt@mojebadania.com"
                  className="text-teal-600 hover:text-teal-700"
                >
                  kontakt@mojebadania.com
                </a>
              </div>
              <div className="text-center">
                <h3 className="font-semibold text-gray-900 mb-2">Telefon</h3>
                <a
                  href="tel:+48795252322"
                  className="text-teal-600 hover:text-teal-700"
                >
                  +48 795 252 322
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
