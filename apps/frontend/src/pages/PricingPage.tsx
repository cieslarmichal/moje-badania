import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Check, Zap, Crown } from 'lucide-react';

export default function PricingPage() {
  const trialFeatures = ['Do 5 wyników badań', 'Podstawowe szyfrowanie danych', 'Podgląd wyników'];

  const monthlyFeatures = [
    'Nieograniczone przechowywanie wyników badań',
    'Bezpieczne szyfrowanie danych',
    'Eksport do PDF',
    'Historia zmian',
    'Powiadomienia o terminach badań',
    'Wsparcie techniczne',
  ];

  const yearlyFeatures = [
    'Nieograniczone przechowywanie wyników badań',
    'Bezpieczne szyfrowanie danych',
    'Eksport do PDF',
    'Historia zmian',
    'Powiadomienia o terminach badań',
    'Wsparcie techniczne',
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-teal-50 to-white py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-6">
            Cennik <span className="text-teal-600">Moje Badania</span>
          </h1>
          <p className="text-xl text-gray-600 leading-relaxed">
            Prosty i przejrzysty plan subskrypcji dla zarządzania Twoimi danymi medycznymi
          </p>
        </div>
      </div>

      {/* Pricing Section */}
      <div className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12 mt-8 items-stretch">
            {/* Trial Plan */}
            <Card className="border-gray-200 hover:shadow-lg transition-all duration-300 bg-white flex flex-col">
              <CardHeader className="text-center pb-4 pt-8">
                <CardTitle className="text-xl font-bold text-gray-900 mb-2">Okres Próbny</CardTitle>
                <CardDescription className="text-gray-600 mb-6">Przetestuj podstawowe funkcje</CardDescription>

                <div className="mb-6">
                  <div className="text-4xl font-bold text-gray-600 mb-2">Darmowy</div>
                  <div className="text-gray-500">7 dni</div>
                </div>
              </CardHeader>

              <CardContent className="px-6 pb-8 flex-1 flex flex-col">
                <div className="space-y-4 mb-8 flex-1">
                  {trialFeatures.map((feature, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-3"
                    >
                      <div className="h-5 w-5 rounded-full bg-gray-100 flex items-center justify-center">
                        <Check className="h-3 w-3 text-gray-600" />
                      </div>
                      <span className="text-gray-700">{feature}</span>
                    </div>
                  ))}
                </div>

                <Button
                  variant="outline"
                  className="w-full h-12 text-lg"
                >
                  Rozpocznij za darmo
                </Button>
              </CardContent>
            </Card>

            {/* Monthly Plan */}
            <Card className="border-2 border-teal-200 hover:shadow-lg transition-all duration-300 bg-white relative flex flex-col">
              {/* Popular badge */}
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 z-10">
                <div className="bg-teal-600 text-white px-4 py-1 rounded-full text-sm font-medium flex items-center gap-1 whitespace-nowrap">
                  <Zap className="h-3 w-3" />
                  Najpopularniejszy
                </div>
              </div>

              <CardHeader className="text-center pt-8 pb-4">
                <CardTitle className="text-xl font-bold text-gray-900 mb-2">Plan Miesięczny</CardTitle>
                <CardDescription className="text-gray-600 mb-6">Pełny dostęp do wszystkich funkcji</CardDescription>

                <div className="mb-6">
                  <div className="text-4xl font-bold text-teal-600 mb-2">10 zł</div>
                  <div className="text-gray-500">/ miesięcznie</div>
                </div>
              </CardHeader>

              <CardContent className="px-6 pb-8 flex-1 flex flex-col">
                <div className="space-y-4 mb-8 flex-1">
                  {monthlyFeatures.map((feature, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-3"
                    >
                      <div className="h-5 w-5 rounded-full bg-teal-100 flex items-center justify-center">
                        <Check className="h-3 w-3 text-teal-600" />
                      </div>
                      <span className="text-gray-700">{feature}</span>
                    </div>
                  ))}
                </div>

                <Button
                  className="w-full h-12 text-lg"
                  size="lg"
                >
                  Wybierz plan miesięczny
                </Button>
              </CardContent>
            </Card>

            {/* Yearly Plan */}
            <Card className="border-2 border-amber-200 hover:shadow-lg transition-all duration-300 bg-white relative flex flex-col">
              {/* Best Value badge */}
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 z-10">
                <div className="bg-amber-500 text-white px-4 py-1 rounded-full text-sm font-medium flex items-center gap-1 whitespace-nowrap">
                  <Crown className="h-3 w-3" />
                  Najlepsza wartość
                </div>
              </div>

              <CardHeader className="text-center pt-8 pb-4">
                <CardTitle className="text-xl font-bold text-gray-900 mb-2">Plan Roczny</CardTitle>
                <CardDescription className="text-gray-600 mb-6">Te same funkcje, lepszy cenowo</CardDescription>

                <div className="mb-6">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <span className="text-2xl text-gray-400 line-through">120 zł</span>
                    <span className="text-4xl font-bold text-amber-600">80 zł</span>
                  </div>
                  <div className="text-gray-500">/ rocznie</div>
                  <div className="text-sm text-amber-600 font-medium mt-1">Oszczędź 40 zł!</div>
                </div>
              </CardHeader>

              <CardContent className="px-6 pb-8 flex-1 flex flex-col">
                <div className="space-y-4 mb-8 flex-1">
                  {yearlyFeatures.map((feature, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-3"
                    >
                      <div className="h-5 w-5 rounded-full bg-amber-100 flex items-center justify-center">
                        <Check className="h-3 w-3 text-amber-600" />
                      </div>
                      <span className="text-gray-700">{feature}</span>
                    </div>
                  ))}
                </div>

                <Button
                  className="w-full h-12 text-lg bg-amber-500 hover:bg-amber-600"
                  size="lg"
                >
                  Wybierz plan roczny
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* FAQ Section */}
      <div className="py-16 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Najczęściej zadawane pytania</h2>
            <p className="text-lg text-gray-600">Masz pytania? Znajdź odpowiedzi poniżej</p>
          </div>

          <div className="space-y-6">
            <Card className="border-gray-200 bg-white">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-gray-900">
                  Czy mogę anulować subskrypcję w każdej chwili?
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-gray-600">
                  Tak, możesz anulować subskrypcję w każdej chwili bez dodatkowych opłat. Twój dostęp pozostanie aktywny
                  do końca opłaconego okresu.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="border-gray-200 bg-white">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-gray-900">
                  Co się stanie po zakończeniu okresu próbnego?
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-gray-600">
                  Po 7 dniach automatycznie rozpocznie się płatna subskrypcja zgodnie z wybranym planem. Możesz anulować
                  w każdej chwili podczas okresu próbnego.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="border-gray-200 bg-white">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-gray-900">Jaka jest różnica między planami?</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-gray-600">
                  Okres próbny pozwala przechować do 5 wyników badań z podstawowymi funkcjami. Plany miesięczny i roczny
                  oferują identyczne funkcje - nieograniczoną ilość wyników i pełne możliwości. Plan roczny to po prostu
                  oszczędność 20 zł przy dłuższym zobowiązaniu.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="border-gray-200 bg-white">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-gray-900">Czy moje dane są bezpieczne?</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-gray-600">
                  Tak, wszystkie dane są szyfrowane i przechowywane zgodnie z najwyższymi standardami bezpieczeństwa.
                  Więcej informacji znajdziesz w naszej polityce prywatności.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="border-gray-200 bg-white">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-gray-900">
                  Jakie metody płatności są dostępne?
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-gray-600">
                  Akceptujemy płatności kartą kredytową/debetową (Visa, Mastercard) oraz przelewy bankowe. Wszystkie
                  płatności są bezpieczne i szyfrowane.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="border-gray-200 bg-white">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-gray-900">
                  Ile oszczędzam wybierając plan roczny?
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-gray-600">
                  Plan roczny kosztuje 100 zł zamiast 120 zł (12 x 10 zł), co daje oszczędność 20 zł rocznie.
                  Otrzymujesz dokładnie te same funkcje co w planie miesięcznym, ale taniej.
                </CardDescription>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Contact Section */}
      <div className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Potrzebujesz pomocy?</h2>
          <p className="text-lg text-gray-600 mb-8">
            Nasz zespół wsparcia jest dostępny, aby odpowiedzieć na wszystkie Twoje pytania
          </p>
          <div className="bg-gray-50 rounded-xl p-8">
            <div className="flex flex-col sm:flex-row justify-center items-center gap-8">
              <div className="text-center">
                <h3 className="font-semibold text-gray-900 mb-2">Email wsparcia</h3>
                <a
                  href="mailto:pomoc@mojebadania.pl"
                  className="text-teal-600 hover:text-teal-700"
                >
                  pomoc@mojebadania.pl
                </a>
              </div>
              <div className="text-center">
                <h3 className="font-semibold text-gray-900 mb-2">Telefon</h3>
                <a
                  href="tel:+48123456789"
                  className="text-teal-600 hover:text-teal-700"
                >
                  +48 123 456 789
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
